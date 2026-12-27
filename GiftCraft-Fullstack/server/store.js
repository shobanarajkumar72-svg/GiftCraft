// Products, stock, coupons, reviews and pricing. The database is the source of truth.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { db, DATA_DIR } = require('./db');
const seed = require('../public/js/catalog.js');

const UPLOADS = path.join(DATA_DIR, 'uploads');
const EXPRESS_FEE = 149, STANDARD_FEE = 79, FREE_DELIVERY_ABOVE = 999, PHOTO_FEE = 100;
const fail = (status, message) => Object.assign(new Error(message), { status });

// First run only: copy the sample catalog and a few coupons into the database.
if (!db.prepare('SELECT 1 FROM products').get()) {
  const add = db.prepare('INSERT INTO products (id, data, stock) VALUES (?, ?, 50)');
  for (const { id, rating, reviews, ...p } of seed.PRODUCTS) add.run(id, JSON.stringify(p));
}
if (!db.prepare('SELECT 1 FROM coupons').get()) {
  const add = db.prepare('INSERT INTO coupons (code, type, value, min_total, first_order, description) VALUES (?, ?, ?, ?, ?, ?)');
  add.run('WELCOME15', 'percent', 15, 0, 1, '15% off your first order');
  add.run('FESTIVE10', 'percent', 10, 999, 0, '10% off on orders of ₹999 or more');
  add.run('FREESHIP', 'freeship', 0, 499, 0, 'Free standard delivery on orders of ₹499 or more');
}

// Sample keychain and hamper: swap the broken link or the drawing for a real photo (CC0, WordPress Photo Directory).
// A photo uploaded by the admin is left alone.
for (const [id, old, fixed] of [
  ['p4', ['photo-1622560481156', 'images/keychain.png'], 'https://pd.w.org/2026/06/696a1ee85011e426.59363227.jpeg'],
  ['p11', ['photo-1607344645866', 'images/hamper.png'], 'https://pd.w.org/2023/01/18263b1d6ec25fe71.69141949.jpg'],
]) {
  const row = db.prepare('SELECT data FROM products WHERE id = ?').get(id);
  const data = row && JSON.parse(row.data);
  if (data && old.some((o) => data.img.includes(o))) db.prepare('UPDATE products SET data = ? WHERE id = ?').run(JSON.stringify({ ...data, img: fixed, thumbs: [fixed] }), id);
}

// One shared array, refilled in place, so the chatbot always sees current products.
const PRODUCTS = [];
function reload() {
  const rows = db.prepare(`SELECT p.*, s.shop, COUNT(r.id) reviews, ROUND(AVG(r.rating), 1) rating FROM products p
    LEFT JOIN reviews r ON r.product_id = p.id LEFT JOIN sellers s ON s.user_id = p.seller_id
    WHERE p.active = 1 AND (p.seller_id IS NULL OR s.status = 'approved') GROUP BY p.id ORDER BY p.rowid`).all();
  PRODUCTS.splice(0, PRODUCTS.length, ...rows.map((r) => ({ ...JSON.parse(r.data), id: r.id, stock: r.stock, rating: r.rating || 0, reviews: r.reviews, sellerId: r.seller_id || 0, seller: r.shop || 'GiftCraft' })));
}
reload();
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

// Product text is shown in many places, so markup characters are removed on the way in.
const clean = (v, max) => String(v ?? '').replace(/[<>"'`\\]/g, '').trim().slice(0, max);
const list = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => clean(x, 20).replace(/"/g, '')).filter(Boolean).slice(0, 8);

function saveImage(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!m) throw fail(400, 'Upload a JPG, PNG or WEBP image');
  fs.mkdirSync(UPLOADS, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  fs.writeFileSync(path.join(UPLOADS, name), Buffer.from(m[2], 'base64'));
  return `uploads/${name}`;
}

// sellerId is set when a seller is saving: they can only touch their own products.
function saveProduct(body, id, sellerId) {
  const old = id ? db.prepare('SELECT data, seller_id FROM products WHERE id = ? AND active = 1').get(id) : null;
  if (id && (!old || (sellerId && old.seller_id !== sellerId))) throw fail(404, 'Product not found');
  const prev = old ? JSON.parse(old.data) : {};
  const name = clean(body.name, 80), price = Math.round(Number(body.price)), stock = Math.round(Number(body.stock));
  if (!name || !(price >= 1 && price <= 100000)) throw fail(400, 'Name and a valid price are required');
  if (!(stock >= 0 && stock <= 100000)) throw fail(400, 'Enter the stock count');
  const img = body.image ? saveImage(body.image) : prev.img;
  if (!img) throw fail(400, 'Add a product photo');
  const data = {
    ...prev, name, price, was: Math.max(price, Math.round(Number(body.was)) || price),
    cat: clean(body.cat, 30) || 'Gifts', desc: clean(body.desc, 300), customizable: !!body.customizable,
    img, thumbs: body.image ? [img] : prev.thumbs || [img],
    colors: list(body.colors).filter((c) => /^#[0-9a-fA-F]{6}$/.test(c)), sizes: list(body.sizes),
    recipients: list(body.recipients).map((x) => x.toLowerCase()), occasion: list(body.occasion).map((x) => x.toLowerCase()),
  };
  if (id) db.prepare('UPDATE products SET data = ?, stock = ? WHERE id = ?').run(JSON.stringify(data), stock, id);
  else db.prepare('INSERT INTO products (id, data, stock, seller_id) VALUES (?, ?, ?, ?)').run(`p${crypto.randomBytes(4).toString('hex')}`, JSON.stringify(data), stock, sellerId || null);
  reload();
}
function removeProduct(id, sellerId) {
  const done = sellerId ? db.prepare('UPDATE products SET active = 0 WHERE id = ? AND seller_id = ?').run(id, sellerId)
    : db.prepare('UPDATE products SET active = 0 WHERE id = ?').run(id);   // kept for old orders
  if (!done.changes) throw fail(404, 'Product not found');
  reload();
}

// Only known fields with safe shapes are kept, because the admin screen displays them.
function cleanCustomization(c) {
  if (!c || typeof c !== 'object') return null;
  const color = (v) => (/^#[0-9a-fA-F]{6}$/.test(v) ? v : null);
  return {
    photo: /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(c.photo) && c.photo.length < 1_500_000 ? c.photo : null,
    name: String(c.name || '').slice(0, 60), message: String(c.message || '').slice(0, 200),
    color: color(c.color), textColor: color(c.textColor), font: clean(c.font, 30),
    position: clean(c.position, 10), design: clean(c.design, 10), size: clean(c.size, 20) || null,
  };
}

const publicCoupons = () => db.prepare('SELECT code, type, value, min_total minTotal, first_order firstOrder, description FROM coupons WHERE active = 1 ORDER BY code').all();

function priceOrder(lines, delivery, code, userId) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 50) throw fail(400, 'Cart is empty');
  const wanted = {};
  const items = lines.map((l) => {
    const product = findProduct(l?.productId);
    if (!product) throw fail(400, 'A product in your cart is no longer available. Please remove it.');
    const qty = Math.min(50, Math.max(1, parseInt(l.qty, 10) || 1));
    wanted[product.id] = (wanted[product.id] || 0) + qty;
    if (wanted[product.id] > product.stock) throw fail(400, product.stock ? `Only ${product.stock} left of ${product.name}` : `${product.name} is out of stock`);
    const custom = product.customizable ? cleanCustomization(l.customization) : null;
    const unit = product.price + (custom?.photo ? PHOTO_FEE : 0);
    return { productId: product.id, name: product.name, img: product.img, sellerId: product.sellerId, seller: product.seller, qty, unit, customization: custom && { ...custom, finalPrice: unit } };
  });
  const subtotal = items.reduce((s, i) => s + i.unit * i.qty, 0);
  let discount = 0, coupon = null, freeShip = false;
  if (code) {
    coupon = publicCoupons().find((c) => c.code === String(code).trim().toUpperCase());
    if (!coupon) throw fail(400, 'Invalid coupon code');
    if (subtotal < coupon.minTotal) throw fail(400, `This coupon needs a minimum of ₹${coupon.minTotal}`);
    if (coupon.firstOrder) {
      if (!userId) throw fail(400, 'Login to use this coupon');
      if (db.prepare('SELECT 1 FROM orders WHERE user_id = ? AND stage > 0').get(userId)) throw fail(400, 'This coupon is for the first order only');
    }
    if (coupon.type === 'percent') discount = Math.round(subtotal * coupon.value / 100);
    else if (coupon.type === 'flat') discount = Math.min(subtotal, coupon.value);
    else freeShip = true;
  }
  const deliveryFee = delivery === 'express' ? EXPRESS_FEE : freeShip || subtotal > FREE_DELIVERY_ABOVE ? 0 : STANDARD_FEE;
  const tax = Math.round((subtotal - discount) * 0.05);
  return { items, subtotal, discount, coupon: coupon?.code || null, deliveryFee, tax, total: subtotal - discount + deliveryFee + tax };
}

function moveStock(items, sign) {
  const q = db.prepare('UPDATE products SET stock = MAX(0, stock + ?) WHERE id = ?');
  for (const i of items) q.run(sign * i.qty, i.productId);
  reload();
}

module.exports = { PRODUCTS, UPLOADS, findProduct, reload, saveProduct, removeProduct, publicCoupons, priceOrder, moveStock };
