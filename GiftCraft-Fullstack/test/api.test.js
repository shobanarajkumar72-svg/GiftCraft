const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');

const PORT = 3999, BASE = `http://localhost:${PORT}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gc-'));
let server;

test.before(async () => {
  server = spawn(process.execPath, ['server/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT, DB_FILE: path.join(tmp, 't.db'), ADMIN_EMAIL: 'admin@test.in', ADMIN_PASSWORD: 'adminpass1', GEMINI_API_KEY: '', ANTHROPIC_API_KEY: '', RAZORPAY_KEY_ID: '', RAZORPAY_KEY_SECRET: '' },
  });
  await new Promise((ok) => server.stdout.once('data', ok));
});
test.after(() => { server.kill(); fs.rmSync(tmp, { recursive: true, force: true }); });

async function call(url, method = 'GET', body, cookie) {
  const res = await fetch(BASE + url, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => null), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
const address = { name: 'Anu', phone: '9876543210', addr: '1 Main St', city: 'Chennai', state: 'TN', pin: '600001' };
let user, other, admin, orderId;

test('signup, login, duplicate and wrong password', async () => {
  const r = await call('/api/auth/signup', 'POST', { name: 'Sasi', email: 'sasi@test.in', password: 'secret1' });
  assert.equal(r.status, 201); user = r.cookie;
  assert.equal((await call('/api/auth/signup', 'POST', { name: 'S', email: 'sasi@test.in', password: 'secret1' })).status, 409);
  assert.equal((await call('/api/auth/login', 'POST', { email: 'sasi@test.in', password: 'nope' })).status, 401);
  other = (await call('/api/auth/signup', 'POST', { name: 'B', email: 'b@test.in', password: 'secret1' })).cookie;
  admin = (await call('/api/auth/login', 'POST', { email: 'admin@test.in', password: 'adminpass1' })).cookie;
});

test('order price is calculated by the server', async () => {
  assert.equal((await call('/api/orders', 'POST', { items: [{ productId: 'p1', qty: 1 }], address })).status, 401);
  const r = await call('/api/orders', 'POST', { items: [{ productId: 'p1', qty: 1, unit: 1, customization: { photo: 'data:image/jpeg;base64,AAAA', finalPrice: 1 } }], address, delivery: 'express' }, user);
  assert.equal(r.status, 201);
  assert.equal(r.data.order.total, 799 + 149 + 40);
  orderId = r.data.order.id;
  assert.equal((await call('/api/orders', 'POST', { items: [{ productId: 'zz' }], address }, user)).status, 400);
});

test('users only see their own orders; admin can update stage', async () => {
  assert.equal((await call('/api/orders', 'GET', null, other)).data.orders.length, 0);
  assert.equal((await call('/api/admin/summary', 'GET', null, user)).status, 403);
  assert.equal((await call(`/api/admin/orders/${orderId}`, 'PATCH', { stage: 5 }, admin)).status, 200);
  assert.equal((await call('/api/orders', 'GET', null, user)).data.orders[0].stage, 5);
});

test('server files are not downloadable', async () => {
  for (const u of ['/.env', '/server/db.js', '/..%2fserver%2fdb.js', '/data/giftcraft.db']) assert.equal((await fetch(BASE + u)).status, 404);
});

test('chatbot: Tanglish, Tamil, memory, budget, order privacy', async () => {
  const chat = async (message, context, cookie) => (await call('/api/chat', 'POST', { message, context }, cookie)).data;
  const a = await chat('amma ku birthday gift venum');
  assert.equal(a.context.lang, 'tg'); assert.equal(a.context.recipient, 'mom'); assert.ok(a.products.length);
  const b = await chat('700 kulla', a.context);
  assert.equal(b.context.recipient, 'mom'); assert.equal(b.context.max, 700);
  const price = Object.fromEntries((await call('/api/products')).data.products.map((p) => [p.id, p.price]));
  assert.ok(b.products.every((id) => price[id] <= 700));
  assert.equal((await chat('அம்மாவுக்கு பரிசு')).context.lang, 'ta');
  assert.match((await chat(`track ${orderId}`, {}, user)).reply, /Shipped/);
  assert.doesNotMatch((await chat(`track ${orderId}`, {}, other)).reply, /Shipped/);
  assert.match((await chat('where is my order')).reply, /log in/i);
});

const products = async () => (await call('/api/products')).data.products;
const stockOf = async (id) => (await products()).find((p) => p.id === id)?.stock;

test('stock goes down on order and comes back on cancel', async () => {
  const before = await stockOf('p2');
  const r = await call('/api/orders', 'POST', { items: [{ productId: 'p2', qty: 3 }], address }, user);
  assert.equal(await stockOf('p2'), before - 3);
  assert.equal((await call(`/api/orders/${r.data.order.id}/cancel`, 'POST', {}, other)).status, 404);
  assert.equal((await call(`/api/orders/${r.data.order.id}/cancel`, 'POST', {}, user)).status, 200);
  assert.equal(await stockOf('p2'), before);
  assert.equal((await call('/api/orders', 'POST', { items: [{ productId: 'p2', qty: 50 }, { productId: 'p2', qty: 1 }], address }, user)).status, 400);
});

test('coupons are checked by the server', async () => {
  const items = [{ productId: 'p2', qty: 2 }];
  assert.equal((await call('/api/quote', 'POST', { items, coupon: 'FESTIVE10' })).data.discount, 180);
  assert.equal((await call('/api/quote', 'POST', { items, coupon: 'NOPE' })).status, 400);
  assert.equal((await call('/api/quote', 'POST', { items, coupon: 'WELCOME15' }, user)).status, 400);
  assert.equal((await call('/api/quote', 'POST', { items, coupon: 'WELCOME15' }, other)).status, 200);
});

test('only a buyer can review, after delivery', async () => {
  const review = { rating: 4, body: 'Nice' };
  assert.equal((await call('/api/products/p1/reviews', 'POST', review, user)).status, 403);
  await call(`/api/admin/orders/${orderId}`, 'PATCH', { stage: 7 }, admin);
  assert.equal((await call('/api/products/p1/reviews', 'POST', review, user)).status, 201);
  assert.equal((await call('/api/products/p1/reviews', 'POST', review, other)).status, 403);
  const p1 = (await products()).find((p) => p.id === 'p1');
  assert.deepEqual([p1.rating, p1.reviews], [4, 1]);
});

test('admin can add and remove products; customers cannot', async () => {
  const body = { name: 'My <img> Gift', price: 250, stock: 4, image: 'data:image/png;base64,iVBORw0KGgo=' };
  assert.equal((await call('/api/admin/products', 'POST', body, user)).status, 403);
  assert.equal((await call('/api/admin/products', 'POST', body, admin)).status, 201);
  const added = (await products()).find((p) => p.price === 250);
  assert.equal(added.name, 'My img Gift');
  assert.equal((await fetch(`${BASE}/${added.img}`)).status, 200);
  assert.equal((await call(`/api/admin/products/${added.id}`, 'DELETE', null, admin)).status, 200);
  assert.equal(await stockOf(added.id), undefined);
});

test('online payment is refused when not set up, and a forged verify fails', async () => {
  assert.equal((await call('/api/orders', 'POST', { items: [{ productId: 'p1' }], address, payment: 'online' }, user)).status, 400);
  assert.equal((await call(`/api/orders/${orderId}/verify`, 'POST', { razorpay_signature: 'x' }, user)).status, 400);
});

test('multi-seller: approval, ownership, privacy and split shipments', async () => {
  const s = (await call('/api/auth/signup', 'POST', { name: 'Sel', email: 'sel@test.in', password: 'secret1' })).cookie;
  const body = { name: 'Seller Gift', price: 300, stock: 5, image: 'data:image/png;base64,iVBORw0KGgo=' };
  assert.equal((await call('/api/seller/apply', 'POST', { shop: 'Sel Crafts', phone: '9876543210' }, s)).status, 201);
  assert.equal((await call('/api/seller/products', 'POST', body, s)).status, 403);
  const id = (await call('/api/admin/summary', 'GET', null, admin)).data.sellers[0].id;
  assert.equal((await call(`/api/admin/sellers/${id}`, 'PATCH', { status: 'approved' }, s)).status, 403);
  assert.equal((await call(`/api/admin/sellers/${id}`, 'PATCH', { status: 'approved' }, admin)).status, 200);
  assert.equal((await call('/api/seller/products', 'POST', body, s)).status, 201);
  const mine = (await products()).find((p) => p.seller === 'Sel Crafts');
  assert.equal((await call('/api/seller/products/p2', 'PUT', body, s)).status, 404);
  assert.equal((await call('/api/seller/products/p2', 'DELETE', null, s)).status, 404);

  const oid = (await call('/api/orders', 'POST', { items: [{ productId: mine.id }, { productId: 'p2' }], address }, user)).data.order.id;
  const seen = (await call('/api/seller/summary', 'GET', null, s)).data.orders;
  assert.deepEqual(seen.map((o) => [o.id, o.items.length, o.amount]), [[oid, 1, 300]]);
  assert.equal((await call(`/api/seller/orders/${oid}`, 'PATCH', { stage: 5 }, s)).status, 200);
  assert.equal((await call(`/api/seller/orders/${oid}`, 'PATCH', { stage: 2 }, s)).status, 400);
  const order = (await call('/api/orders', 'GET', null, user)).data.orders.find((o) => o.id === oid);
  assert.equal(order.stage, 1);                       // the other shipment has not moved
  assert.equal(order.shipments[id], 5);
  assert.equal((await call(`/api/orders/${oid}/cancel`, 'POST', {}, user)).status, 400);

  await call(`/api/admin/sellers/${id}`, 'PATCH', { status: 'blocked' }, admin);
  assert.equal(await stockOf(mine.id), undefined);
});

test('phone number is saved at signup and can be changed', async () => {
  const c = (await call('/api/auth/signup', 'POST', { name: 'Ph', email: 'ph@test.in', password: 'secret1', phone: '9876543210' })).cookie;
  assert.equal((await call('/api/me', 'GET', null, c)).data.user.phone, '9876543210');
  assert.equal((await call('/api/profile', 'POST', { phone: 'abc' }, c)).status, 400);
  assert.equal((await call('/api/profile', 'POST', { phone: '9123456780' }, c)).status, 200);
  assert.equal((await call('/api/me', 'GET', null, c)).data.user.phone, '9123456780');
});

test('forgot password: code by mail, wrong code refused, old sessions end', async () => {
  let log = '';
  server.stdout.on('data', (d) => { log += d; });
  const old = (await call('/api/auth/signup', 'POST', { name: 'Fp', email: 'fp@test.in', password: 'secret1' })).cookie;
  assert.equal((await call('/api/auth/forgot', 'POST', { email: 'nobody@test.in' })).status, 200);
  assert.equal((await call('/api/auth/forgot', 'POST', { email: 'fp@test.in' })).status, 200);
  await new Promise((ok) => setTimeout(ok, 100));
  const code = log.match(/code is (\d{6})/)[1];
  const reset = (c) => call('/api/auth/reset', 'POST', { email: 'fp@test.in', code: c, password: 'newpass1' });
  assert.equal((await reset(code === '111111' ? '222222' : '111111')).status, 400);
  assert.equal((await reset(code)).status, 200);
  assert.equal((await reset(code)).status, 400);
  assert.equal((await call('/api/me', 'GET', null, old)).data.user, null);
  assert.equal((await call('/api/auth/login', 'POST', { email: 'fp@test.in', password: 'newpass1' })).status, 200);
});

test('problem report only for own delivered orders; admin answers', async () => {
  const body = { reason: 'Damaged', details: 'Cracked' };
  const orderId = (await call('/api/orders', 'POST', { items: [{ productId: 'p2' }], address }, user)).data.order.id;
  assert.equal((await call(`/api/orders/${orderId}/problem`, 'POST', body, user)).status, 400);
  await call(`/api/admin/orders/${orderId}`, 'PATCH', { stage: 7 }, admin);
  assert.equal((await call(`/api/orders/${orderId}/problem`, 'POST', body, other)).status, 404);
  assert.equal((await call(`/api/orders/${orderId}/problem`, 'POST', body, user)).status, 201);
  assert.equal((await call(`/api/orders/${orderId}/problem`, 'POST', body, user)).status, 409);
  assert.equal((await call('/api/admin/returns', 'GET', null, user)).status, 403);
  assert.equal((await call(`/api/admin/returns/${orderId}`, 'PATCH', { status: 'approved', reply: 'Reprinting' }, admin)).status, 200);
  assert.equal((await call('/api/returns', 'GET', null, user)).data.returns[0].status, 'approved');
  assert.equal((await call('/api/returns', 'GET', null, other)).data.returns.length, 0);
});

test('chatbot cancel only offers a button, never cancels by itself', async () => {
  const id = (await call('/api/orders', 'POST', { items: [{ productId: 'p2' }], address }, user)).data.order.id;
  const chat = async (message, cookie) => (await call('/api/chat', 'POST', { message }, cookie)).data;
  assert.equal((await chat('cancel my order', user)).cancel, id);
  assert.equal((await chat(`order ${id} cancel pannu`, other)).cancel, undefined);
  assert.equal((await chat('how to cancel an order', user)).cancel, undefined);
  assert.equal((await call('/api/orders', 'GET', null, user)).data.orders.find((o) => o.id === id).stage, 1);
});

test('agent: direct commands become checked actions; markers are validated', async () => {
  const chat = async (message, extra) => (await call('/api/chat', 'POST', { message, ...extra })).data;
  const a = await chat('add it to cart and apply festive10 then open checkout', { suggested: ['p2'] });
  assert.deepEqual(a.actions.map((x) => x.type), ['add', 'coupon', 'open']);
  assert.equal(a.actions[0].id, 'p2');
  assert.equal((await chat('how to add to cart', { suggested: ['p2'] })).actions.length, 0);
  const { splitActions } = require('../server/agent');
  const r = splitActions('ok [[do:add p2 99; open admin; pay now; add zz 1; theme dark]]');
  assert.deepEqual(r.actions, [{ type: 'add', id: 'p2', qty: 10 }, { type: 'theme', mode: 'dark' }]);
});
