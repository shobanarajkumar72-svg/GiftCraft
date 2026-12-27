// GiftCraft backend — Node built-ins only (no npm install needed). Node 22.13+.
const path = require('node:path');
const fs = require('node:fs');
try { process.loadEnvFile(path.join(__dirname, '..', '.env')); } catch { /* .env is optional */ }

const http = require('node:http');
const crypto = require('node:crypto');
const { db, hashPassword, verifyPassword } = require('./db');
const store = require('./store');
const payments = require('./payments');
const extras = require('./extras');
const { sendMail } = require('./mail');
const { chat, provider } = require('./chat');
const { CATEGORIES } = require('../public/js/catalog.js');

const PUBLIC = path.join(__dirname, '..', 'public');
const SESSION_DAYS = 7;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };

const fail = (status, message) => Object.assign(new Error(message), { status });
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    if (!(req.headers['content-type'] || '').startsWith('application/json')) return reject(fail(415, 'JSON required'));
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 5_000_000) { reject(fail(413, 'Request too large')); req.pause(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const v = JSON.parse(Buffer.concat(chunks).toString() || '{}');
        if (!v || typeof v !== 'object') throw new Error();
        resolve(v);
      } catch { reject(fail(400, 'Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

// Simple in-memory rate limit (per IP + bucket).
const hits = new Map();
function limit(req, bucket, max, windowMs = 60_000) {
  const forwarded = process.env.TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  const key = `${bucket}:${forwarded || req.socket.remoteAddress}`, now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) throw fail(429, 'Too many requests, please wait a minute');
  recent.push(now); hits.set(key, recent);
}

const cookieToken = (req) => /(?:^|;\s*)gc_session=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1];
function currentUser(req) {
  const token = cookieToken(req);
  if (!token) return null;
  return db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?`).get(sha(token), Date.now()) || null;
}
function requireUser(req) { const u = currentUser(req); if (!u) throw fail(401, 'Please login first'); return u; }
function requireAdmin(req) { const u = requireUser(req); if (!u.is_admin) throw fail(403, 'Admin access only'); return u; }

const cookie = (value, maxAge) => `gc_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${process.env.COOKIE_SECURE ? '; Secure' : ''}`;
function startSession(res, user, status) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(sha(token), user.id, Date.now() + SESSION_DAYS * 864e5);
  send(res, status, { user: publicUser(user) }, { 'Set-Cookie': cookie(token, SESSION_DAYS * 86400) });
}
const sellerOf = (userId) => db.prepare('SELECT shop, phone, status FROM sellers WHERE user_id = ?').get(userId) || null;
function requireSeller(req) {
  const u = requireUser(req);
  if (sellerOf(u.id)?.status !== 'approved') throw fail(403, 'Your seller account is not approved yet');
  return u;
}
// An order can hold items from several shops; each shop has its own shipment status (0 = GiftCraft).
const shopsIn = (data) => [...new Set(data.items.map((i) => i.sellerId || 0))];
function shipmentsOf(row) {
  const data = JSON.parse(row.data);
  return Object.fromEntries(shopsIn(data).map((s) => [s, data.shipments?.[s] ?? row.stage]));
}
const validPhone = (p) => /^\+?[\d\s-]{10,15}$/.test(p);
const publicUser = (u) => u && ({ phone: u.phone, seller: sellerOf(u.id), id: u.id, name: u.name, email: u.email, isAdmin: !!u.is_admin, memberSince: u.created_at.slice(0, 4) });
const orderOut = (r) => ({ ...JSON.parse(r.data), id: r.id, total: r.total, stage: r.stage, paymentStatus: r.payment_status, date: r.created_at });
const getOrder = (id) => db.prepare('SELECT * FROM orders WHERE id = ?').get(id);

/* ---- live updates (Server-Sent Events) ---- */
const listeners = new Set();
function notify(userId, message) {
  for (const l of listeners) if (l.userId === userId || l.isAdmin) l.res.write(`data: ${JSON.stringify(message)}\n\n`);
}
setInterval(() => { for (const l of listeners) l.res.write(': ping\n\n'); }, 25000).unref();

function tellSellers(row, message) {
  for (const s of shopsIn(JSON.parse(row.data))) if (s) for (const l of listeners) if (l.userId === s && !l.isAdmin) l.res.write(`data: ${JSON.stringify(message)}\n\n`);
}
// Email the customer when an order reaches a step they care about.
function mailStatus(row, stage) {
  if (stage === row.stage || ![0, 5, 7].includes(stage)) return;
  const u = db.prepare('SELECT email, name FROM users WHERE id = ?').get(row.user_id);
  const word = { 0: 'cancelled', 5: 'shipped', 7: 'delivered' }[stage];
  sendMail(u.email, `Order ${row.id} ${word}`, `Hi ${u.name},\n\nYour GiftCraft order ${row.id} has been ${word}.`);
}
function mailPlaced(row) {
  const u = db.prepare('SELECT email, name FROM users WHERE id = ?').get(row.user_id);
  const data = JSON.parse(row.data);
  sendMail(u.email, `Order ${row.id} placed`, `Hi ${u.name},\n\nThank you! We received your order ${row.id}.\n${data.items.map((i) => `- ${i.name} x ${i.qty}`).join('\n')}\nTotal: Rs. ${row.total}\nExpected by ${data.eta}.`);
}
function setStatus(row, stage, paymentStatus = row.payment_status) {
  const data = JSON.parse(row.data);
  if (stage === 7 && row.stage !== 7) data.deliveredAt = Date.now();
  mailStatus(row, stage);
  // A status set for the whole order applies to every shipment in it.
  if (stage > 0) data.shipments = Object.fromEntries(shopsIn(data).map((s) => [s, stage]));
  db.prepare('UPDATE orders SET stage = ?, payment_status = ?, data = ? WHERE id = ?').run(stage, paymentStatus, JSON.stringify(data), row.id);
  notify(row.user_id, { type: 'order', id: row.id, stage, paymentStatus });
  tellSellers(row, { type: 'seller-order', id: row.id });
}
function setShipment(row, sellerId, stage) {
  const data = JSON.parse(row.data);
  data.shipments = { ...shipmentsOf(row), [sellerId]: stage };
  const overall = Math.min(...Object.values(data.shipments));
  if (overall === 7 && row.stage !== 7) data.deliveredAt = Date.now();
  mailStatus(row, overall);
  db.prepare('UPDATE orders SET stage = ?, data = ? WHERE id = ?').run(overall, JSON.stringify(data), row.id);
  notify(row.user_id, { type: 'order', id: row.id, stage: overall, paymentStatus: row.payment_status });
}
function cancelOrder(row) {
  if (row.stage === 0) return;
  store.moveStock(JSON.parse(row.data).items, 1);
  setStatus(row, 0, row.payment_status === 'paid' ? 'refund due' : row.payment_status);
}
function markPaid(row) {
  // If money arrives after the order was cancelled, the shop owner has to refund it.
  if (row.stage === 0) return setStatus(row, 0, 'refund due');
  setStatus(row, Math.max(row.stage, 2), 'paid');
  mailPlaced(row);
  notify(null, { type: 'new-order', id: row.id });
  tellSellers(row, { type: 'seller-order', id: row.id });
}
// Unpaid online orders release their stock after 30 minutes (after asking Razorpay once).
async function expireUnpaid() {
  const rows = db.prepare("SELECT * FROM orders WHERE payment_status = 'pending' AND stage > 0 AND created_at < datetime('now', '-30 minutes')").all();
  for (const row of rows) {
    try {
      const paid = payments.enabled() && row.gateway_id && (await payments.fetchOrder(row.gateway_id)).status === 'paid';
      const fresh = getOrder(row.id);
      if (fresh.payment_status !== 'pending') continue;
      if (paid) markPaid(fresh); else cancelOrder(fresh);
    } catch (e) { console.error('Payment check failed:', e.message); }
  }
}
setInterval(expireUnpaid, 5 * 60_000).unref();

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  if (await extras({ route, url, req, res, send, readBody, fail, str, limit, requireUser, requireAdmin })) return;

  if (route === 'GET /api/products') return send(res, 200, { products: store.PRODUCTS, categories: CATEGORIES });
  if (route === 'GET /api/store') return send(res, 200, { coupons: store.publicCoupons(), onlinePayment: payments.enabled() });
  if (route === 'GET /api/events') {
    const u = requireUser(req);
    if ([...listeners].filter((l) => l.userId === u.id).length >= 6) throw fail(429, 'Too many open tabs');
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    res.write('retry: 4000\n\n');
    const me = { res, userId: u.id, isAdmin: !!u.is_admin };
    listeners.add(me);
    res.on('close', () => listeners.delete(me));
    return;
  }
  if (route === 'POST /api/auth/signup') {
    limit(req, 'auth', 10);
    const b = await readBody(req);
    const name = str(b.name, 60), email = str(b.email, 120).toLowerCase(), password = String(b.password || '');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail(400, 'Enter a valid name and email');
    if (password.length < 6 || password.length > 100) throw fail(400, 'Password must be 6–100 characters');
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw fail(409, 'Email already registered');
    const phone = str(b.phone, 15);
    if (phone && !validPhone(phone)) throw fail(400, 'Enter a valid phone number');
    if (!await extras.verifySignup(req, email, str(b.code, 6), { fail, limit })) return send(res, 202, { needCode: true });
    const user = db.prepare('INSERT INTO users (name, email, password_hash, phone) VALUES (?, ?, ?, ?) RETURNING *')
      .get(name, email, hashPassword(password), phone);
    return startSession(res, user, 201);
  }
  if (route === 'POST /api/auth/login') {
    limit(req, 'auth', 10);
    const b = await readBody(req);
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(str(b.email, 120).toLowerCase());
    if (!user || !verifyPassword(String(b.password || '').slice(0, 100), user.password_hash)) throw fail(401, 'Invalid email or password');
    return startSession(res, user, 200);
  }
  if (route === 'POST /api/auth/logout') {
    await readBody(req);
    const token = cookieToken(req);
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha(token));
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
  }
  if (route === 'GET /api/me') {
    const u = currentUser(req);
    return send(res, 200, { user: publicUser(u), state: u ? JSON.parse(u.state) : null });
  }

  if (route === 'PUT /api/state') {
    const u = requireUser(req);
    const b = await readBody(req);
    const state = {
      cart: Array.isArray(b.cart) ? b.cart.slice(0, 50) : [],
      wishlist: Array.isArray(b.wishlist) ? b.wishlist.slice(0, 100) : [],
      savedDesigns: Array.isArray(b.savedDesigns) ? b.savedDesigns.slice(-20) : [],
      address: b.address && typeof b.address === 'object' ? b.address : {},
    };
    db.prepare('UPDATE users SET state = ? WHERE id = ?').run(JSON.stringify(state), u.id);
    return send(res, 200, { ok: true });
  }

  if (route === 'POST /api/quote') {
    const b = await readBody(req);
    const { items, ...quote } = store.priceOrder(b.items, b.delivery, b.coupon, currentUser(req)?.id);
    return send(res, 200, quote);
  }
  if (route === 'POST /api/orders') {
    const u = requireUser(req);
    limit(req, 'order', 10);
    const b = await readBody(req);
    const address = {};
    for (const k of ['name', 'phone', 'email', 'addr', 'city', 'state', 'pin']) address[k] = str(b.address?.[k]);
    if (!address.name || !address.addr || !address.city) throw fail(400, 'Name, address and city are required');
    if (!/^\+?[\d\s-]{10,15}$/.test(address.phone)) throw fail(400, 'Enter a valid phone number');
    if (!/^\d{6}$/.test(address.pin)) throw fail(400, 'Pincode must be 6 digits');
    const delivery = b.delivery === 'express' ? 'express' : 'standard';
    const payment = b.payment === 'online' ? 'online' : 'cod';
    if (payment === 'online' && !payments.enabled()) throw fail(400, 'Online payment is not set up. Choose Cash on Delivery.');
    const priced = store.priceOrder(b.items, delivery, b.coupon, u.id);
    const eta = new Date(Date.now() + (delivery === 'express' ? 2 : 6) * 864e5)
      .toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
    let id;
    do id = 'GC' + crypto.randomInt(100000, 1000000); while (getOrder(id));
    const data = { ...priced, address, delivery, payment, eta };
    db.prepare('INSERT INTO orders (id, user_id, data, total, payment_status) VALUES (?, ?, ?, ?, ?)')
      .run(id, u.id, JSON.stringify(data), priced.total, payment === 'online' ? 'pending' : 'cod');
    store.moveStock(priced.items, -1);
    if (payment === 'cod') {
      notify(null, { type: 'new-order', id });
      tellSellers(getOrder(id), { type: 'seller-order', id });
      mailPlaced(getOrder(id));
      return send(res, 201, { order: orderOut(getOrder(id)) });
    }
    try {
      const g = await payments.createOrder(priced.total, id);
      db.prepare('UPDATE orders SET gateway_id = ? WHERE id = ?').run(g.id, id);
      return send(res, 201, { order: orderOut(getOrder(id)), pay: { key: process.env.RAZORPAY_KEY_ID, orderId: g.id, amount: g.amount } });
    } catch (e) {
      console.error(e.message);
      cancelOrder(getOrder(id));
      throw fail(502, 'Payment service is not reachable. Try again or choose Cash on Delivery.');
    }
  }
  if (route === 'GET /api/orders') {
    const u = requireUser(req);
    const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, rowid DESC').all(u.id);
    return send(res, 200, { orders: rows.map(orderOut) });
  }
  const own = url.pathname.match(/^\/api\/orders\/(GC\d{6})\/(verify|cancel)$/);
  if (own && req.method === 'POST') {
    const u = requireUser(req);
    const b = await readBody(req);
    const row = getOrder(own[1]);
    if (!row || row.user_id !== u.id) throw fail(404, 'Order not found');
    if (own[2] === 'cancel') {
      if (row.stage > 0 && Math.max(...Object.values(shipmentsOf(row))) > 3) throw fail(400, 'Part of this order is already packed or shipped');
      cancelOrder(row);
    } else {
      // The gateway order id comes from our database, never from the browser.
      if (!payments.enabled() || !row.gateway_id || !payments.validSignature(row.gateway_id, b.razorpay_payment_id, b.razorpay_signature)) throw fail(400, 'Payment could not be verified');
      if (row.payment_status === 'pending') markPaid(row);
    }
    return send(res, 200, { order: orderOut(getOrder(row.id)) });
  }

  if (route === 'POST /api/profile') {
    const u = requireUser(req);
    const phone = str((await readBody(req)).phone, 15);
    if (!validPhone(phone)) throw fail(400, 'Enter a valid phone number');
    db.prepare('UPDATE users SET phone = ? WHERE id = ?').run(phone, u.id);
    return send(res, 200, { ok: true });
  }
  if (route === 'POST /api/password') {
    const u = requireUser(req);
    limit(req, 'auth', 10);
    const b = await readBody(req);
    const next = String(b.next || '');
    if (!verifyPassword(String(b.current || '').slice(0, 100), u.password_hash)) throw fail(400, 'Current password is wrong');
    if (next.length < 6 || next.length > 100) throw fail(400, 'New password must be 6–100 characters');
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(next), u.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(u.id, sha(cookieToken(req)));
    return send(res, 200, { ok: true });
  }

  /* ---- reviews: only customers who received the product ---- */
  const rv = url.pathname.match(/^\/api\/products\/(p[0-9a-f]+)\/reviews$/);
  if (rv) {
    const pid = rv[1], u = currentUser(req);
    const bought = () => !!u && db.prepare('SELECT data FROM orders WHERE user_id = ? AND stage = 7').all(u.id)
      .some((o) => JSON.parse(o.data).items.some((i) => i.productId === pid));
    if (req.method === 'GET') {
      const reviews = db.prepare(`SELECT u.name, r.rating, r.body, substr(r.created_at, 1, 10) date FROM reviews r
        JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.id DESC LIMIT 50`).all(pid);
      return send(res, 200, { reviews, canReview: bought() });
    }
    if (req.method === 'POST') {
      requireUser(req);
      const b = await readBody(req);
      const rating = Number(b.rating), body = str(b.body, 500);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !body) throw fail(400, 'Give a rating and write a few words');
      if (!bought()) throw fail(403, 'You can review a product after it is delivered to you');
      db.prepare(`INSERT INTO reviews (product_id, user_id, rating, body) VALUES (?, ?, ?, ?)
        ON CONFLICT(product_id, user_id) DO UPDATE SET rating = excluded.rating, body = excluded.body`).run(pid, u.id, rating, body);
      store.reload();
      return send(res, 201, { ok: true });
    }
  }

  if (route === 'POST /api/contact') {
    limit(req, 'contact', 5);
    const b = await readBody(req);
    const message = str(b.message, 2000);
    if (!message) throw fail(400, 'Please type a message');
    db.prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
      .run(str(b.name, 60), str(b.email, 120), str(b.subject, 120), message);
    return send(res, 201, { ok: true });
  }

  if (route === 'GET /api/chat/status') return send(res, 200, { provider: provider() || 'offline' });
  if (route === 'POST /api/chat') {
    limit(req, 'chat', 20);
    const b = await readBody(req);
    const message = str(b.message, 4000);
    if (!message) throw fail(400, 'Empty message');
    const image = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.image || '')?.[1];
    if (b.image && (!image || image.length > 1_500_000)) throw fail(400, 'That photo could not be used');
    const args = { cart: b.cart, suggested: b.suggested, image, message, history: b.history, context: b.context, user: currentUser(req), db };
    if (!b.stream) return send(res, 200, await chat(args));
    // Streamed reply: one JSON object per line ("delta" pieces, then the final "done").
    const abort = new AbortController();
    res.on('close', () => abort.abort());
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
    const write = (o) => res.writableEnded || res.destroyed || res.write(JSON.stringify(o) + '\n');
    const result = await chat({ ...args, signal: abort.signal, onDelta: (text) => write({ type: 'delta', text }) });
    write({ type: 'done', ...result });
    return res.end();
  }

  if (route === 'POST /api/seller/apply') {
    const u = requireUser(req);
    const b = await readBody(req);
    const shop = str(b.shop, 40).replace(/[<>"'`\\]/g, ''), phone = str(b.phone, 15);
    if (shop.length < 3 || !/^\+?[\d\s-]{10,15}$/.test(phone)) throw fail(400, 'Enter a shop name (3+ letters) and a valid phone number');
    if (sellerOf(u.id)) throw fail(409, 'You have already applied');
    db.prepare('INSERT INTO sellers (user_id, shop, phone) VALUES (?, ?, ?)').run(u.id, shop, phone);
    notify(null, { type: 'new-seller' });
    return send(res, 201, { ok: true });
  }
  if (url.pathname.startsWith('/api/seller/')) {
    const u = requireSeller(req);
    const commission = Math.min(90, Math.max(0, Number(process.env.COMMISSION_PERCENT ?? 10) || 0));
    if (route === 'GET /api/seller/summary') {
      let delivered = 0;
      const orders = db.prepare("SELECT * FROM orders WHERE payment_status != 'pending' ORDER BY created_at DESC, rowid DESC").all().flatMap((row) => {
        const data = JSON.parse(row.data);
        const items = data.items.filter((i) => i.sellerId === u.id);
        if (!items.length) return [];
        const stage = row.stage === 0 ? 0 : shipmentsOf(row)[u.id];
        const amount = items.reduce((s, i) => s + i.unit * i.qty, 0);
        if (stage === 7) delivered += amount;
        // A seller sees only their own items, plus what is needed to ship them.
        return [{ id: row.id, date: row.created_at, stage, amount, items, address: row.stage === 0 ? null : data.address, payment: data.payment }];
      });
      return send(res, 200, { orders: orders.slice(0, 100), delivered, commission, earnings: Math.round(delivered * (100 - commission) / 100) });
    }
    let m = url.pathname.match(/^\/api\/seller\/orders\/(GC\d{6})$/);
    if (m && req.method === 'PATCH') {
      const stage = Number((await readBody(req)).stage);
      const row = getOrder(m[1]);
      if (!row || !JSON.parse(row.data).items.some((i) => i.sellerId === u.id)) throw fail(404, 'Order not found');
      if (row.stage === 0 || row.payment_status === 'pending') throw fail(400, 'This order cannot be updated');
      if (!Number.isInteger(stage) || stage <= shipmentsOf(row)[u.id] || stage > 7) throw fail(400, 'Status can only move forward');
      setShipment(row, u.id, stage);
      return send(res, 200, { ok: true });
    }
    if (route === 'POST /api/seller/products') { store.saveProduct(await readBody(req), undefined, u.id); return send(res, 201, { ok: true }); }
    m = url.pathname.match(/^\/api\/seller\/products\/(p[0-9a-f]+)$/);
    if (m && req.method === 'PUT') { store.saveProduct(await readBody(req), m[1], u.id); return send(res, 200, { ok: true }); }
    if (m && req.method === 'DELETE') { store.removeProduct(m[1], u.id); return send(res, 200, { ok: true }); }
  }

  if (url.pathname.startsWith('/api/admin/')) {
    requireAdmin(req);
    if (route === 'GET /api/admin/summary') {
      const totals = db.prepare(`SELECT COUNT(*) orders, COALESCE(SUM(total), 0) revenue, COALESCE(SUM(stage < 7), 0) pending
        FROM orders WHERE stage > 0 AND payment_status != 'pending'`).get();
      return send(res, 200, {
        ...totals,
        customers: db.prepare('SELECT COUNT(*) n FROM users WHERE is_admin = 0').get().n,
        orderList: db.prepare('SELECT * FROM orders ORDER BY created_at DESC, rowid DESC LIMIT 100').all().map(orderOut),
        customerList: db.prepare('SELECT name, email, phone, created_at FROM users WHERE is_admin = 0 ORDER BY id DESC LIMIT 100').all(),
        messages: db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 50').all(),
        sellers: db.prepare('SELECT s.user_id id, s.shop, s.phone, s.status, u.email FROM sellers s JOIN users u ON u.id = s.user_id ORDER BY s.created_at DESC').all(),
        coupons: db.prepare('SELECT code, type, value, min_total minTotal, first_order firstOrder, description FROM coupons WHERE active = 1').all(),
      });
    }
    let m = url.pathname.match(/^\/api\/admin\/orders\/(GC\d{6})$/);
    if (m && req.method === 'PATCH') {
      const stage = Number((await readBody(req)).stage);
      if (!Number.isInteger(stage) || stage < 0 || stage > 7) throw fail(400, 'Invalid status');
      const row = getOrder(m[1]);
      if (!row) throw fail(404, 'Order not found');
      if (row.stage === 0) throw fail(400, 'Cancelled orders cannot be changed');
      if (stage === 0) cancelOrder(row);
      else if (row.payment_status === 'pending') throw fail(400, 'Payment is not received yet');
      else setStatus(row, stage);
      return send(res, 200, { ok: true });
    }
    const sm = url.pathname.match(/^\/api\/admin\/sellers\/(\d+)$/);
    if (sm && req.method === 'PATCH') {
      const status = (await readBody(req)).status;
      if (!['approved', 'blocked'].includes(status)) throw fail(400, 'Invalid status');
      if (!db.prepare('UPDATE sellers SET status = ? WHERE user_id = ?').run(status, Number(sm[1])).changes) throw fail(404, 'Seller not found');
      store.reload();
      return send(res, 200, { ok: true });
    }
    if (route === 'POST /api/admin/products') { store.saveProduct(await readBody(req)); return send(res, 201, { ok: true }); }
    m = url.pathname.match(/^\/api\/admin\/products\/(p[0-9a-f]+)$/);
    if (m && req.method === 'PUT') { store.saveProduct(await readBody(req), m[1]); return send(res, 200, { ok: true }); }
    if (m && req.method === 'DELETE') { store.removeProduct(m[1]); return send(res, 200, { ok: true }); }
    if (route === 'POST /api/admin/coupons') {
      const b = await readBody(req);
      const code = str(b.code, 20).toUpperCase(), type = b.type, value = Math.round(Number(b.value) || 0);
      if (!/^[A-Z0-9]{3,20}$/.test(code) || !['percent', 'flat', 'freeship'].includes(type)) throw fail(400, 'Code must be 3–20 letters or numbers');
      if (type !== 'freeship' && !(value > 0 && value <= (type === 'percent' ? 90 : 100000))) throw fail(400, 'Enter a valid discount value');
      const minTotal = Math.max(0, Math.round(Number(b.minTotal) || 0));
      const label = type === 'percent' ? `${value}% off` : type === 'flat' ? `₹${value} off` : 'Free standard delivery';
      const description = `${label}${minTotal ? ` on orders of ₹${minTotal} or more` : ''}${b.firstOrder ? ' (first order only)' : ''}`;
      db.prepare(`INSERT INTO coupons (code, type, value, min_total, first_order, description, active) VALUES (?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(code) DO UPDATE SET type = excluded.type, value = excluded.value, min_total = excluded.min_total,
        first_order = excluded.first_order, description = excluded.description, active = 1`).run(code, type, value, minTotal, b.firstOrder ? 1 : 0, description);
      return send(res, 201, { ok: true });
    }
    m = url.pathname.match(/^\/api\/admin\/coupons\/([A-Z0-9]{3,20})$/);
    if (m && req.method === 'DELETE') { db.prepare('UPDATE coupons SET active = 0 WHERE code = ?').run(m[1]); return send(res, 200, { ok: true }); }
  }
  throw fail(404, 'Not found');
}

function serveStatic(req, res, url) {
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  // Admin-uploaded product photos live in data/uploads; nothing else in data/ is served.
  const upload = /^uploads\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(rel);
  const file = upload ? path.join(store.UPLOADS, upload[1]) : path.resolve(PUBLIC, rel);
  if ((!upload && !file.startsWith(PUBLIC + path.sep)) || !MIME[path.extname(file)]) return send(res, 404, { error: 'Not found' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)], 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else serveStatic(req, res, url);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) send(res, e.status || 500, { error: e.status ? e.message : 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`GiftCraft running at http://localhost:${PORT}  (chatbot: ${provider() || 'offline mode'}, online payment: ${payments.enabled() ? 'on' : 'off'})`);
  expireUnpaid();
});
