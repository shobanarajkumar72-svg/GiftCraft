// Forgot password and "report a problem" (return) requests.
const crypto = require('node:crypto');
const { db, hashPassword } = require('./db');
const { sendMail, enabled } = require('./mail');

db.exec(`
CREATE TABLE IF NOT EXISTS resets (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS returns (
  order_id TEXT PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  reason TEXT NOT NULL, details TEXT NOT NULL, photo TEXT,
  status TEXT NOT NULL DEFAULT 'requested', reply TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);`);

const RETURN_DAYS = 7;
const REASONS = ['Damaged', 'Printed wrong', 'Wrong item', 'Missing item'];
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

db.exec(`CREATE TABLE IF NOT EXISTS signup_codes (
  email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0
);`);

// Email check at signup. On when mail is set up, or with VERIFY_SIGNUP=1 (code prints in the terminal).
// Returns false after sending a code, true when the given code is right.
async function verifySignup(req, email, code, { fail, limit }) {
  if (!enabled() && process.env.VERIFY_SIGNUP !== '1') return true;
  if (!code) {
    limit(req, 'signup-code', 5, 15 * 60_000);
    const fresh = String(crypto.randomInt(100000, 1000000));
    db.prepare('INSERT OR REPLACE INTO signup_codes (email, code_hash, expires_at, tries) VALUES (?, ?, ?, 0)').run(email, sha(fresh), Date.now() + 10 * 60_000);
    if (!await sendMail(email, 'Verify your GiftCraft email', `Your GiftCraft signup code is ${fresh}. It works for 10 minutes.`)) throw fail(502, 'Could not send the email. Please try again.');
    return false;
  }
  const row = db.prepare('SELECT * FROM signup_codes WHERE email = ?').get(email);
  const bad = () => fail(400, 'Wrong or expired code');
  if (!row || row.expires_at < Date.now() || row.tries >= 5) throw bad();
  if (sha(String(code).trim()) !== row.code_hash) {
    db.prepare('UPDATE signup_codes SET tries = tries + 1 WHERE email = ?').run(email);
    throw bad();
  }
  db.prepare('DELETE FROM signup_codes WHERE email = ?').run(email);
  return true;
}

// Returns true when the request was handled here.
module.exports = async function extras({ route, url, req, res, send, readBody, fail, str, limit, requireUser, requireAdmin }) {
  if (route === 'POST /api/auth/forgot') {
    limit(req, 'forgot', 5, 15 * 60_000);
    const email = str((await readBody(req)).email, 120).toLowerCase();
    const user = db.prepare('SELECT id, name FROM users WHERE email = ?').get(email);
    if (user) {
      const code = String(crypto.randomInt(100000, 1000000));
      db.prepare('INSERT OR REPLACE INTO resets (user_id, code_hash, expires_at, tries) VALUES (?, ?, ?, 0)').run(user.id, sha(code), Date.now() + 15 * 60_000);
      sendMail(email, 'Your GiftCraft password code', `Hi ${user.name},\n\nYour password reset code is ${code}. It works for 15 minutes.\nIf you did not ask for this, ignore this email.`);
    }
    send(res, 200, { ok: true });   // same answer either way, so nobody can test which emails exist
    return true;
  }
  if (route === 'POST /api/auth/reset') {
    limit(req, 'reset', 10, 15 * 60_000);
    const b = await readBody(req);
    const password = String(b.password || '');
    if (password.length < 6 || password.length > 100) throw fail(400, 'Password must be 6–100 characters');
    const row = db.prepare('SELECT r.* FROM resets r JOIN users u ON u.id = r.user_id WHERE u.email = ?').get(str(b.email, 120).toLowerCase());
    const bad = () => fail(400, 'Wrong or expired code');
    if (!row || row.expires_at < Date.now() || row.tries >= 5) throw bad();
    if (sha(str(b.code, 6)) !== row.code_hash) {
      db.prepare('UPDATE resets SET tries = tries + 1 WHERE user_id = ?').run(row.user_id);
      throw bad();
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), row.user_id);
    db.prepare('DELETE FROM resets WHERE user_id = ?').run(row.user_id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.user_id);
    send(res, 200, { ok: true });
    return true;
  }

  if (route === 'GET /api/returns') {
    const u = requireUser(req);
    send(res, 200, { returns: db.prepare('SELECT r.order_id orderId, r.reason, r.status, r.reply FROM returns r JOIN orders o ON o.id = r.order_id WHERE o.user_id = ?').all(u.id), days: RETURN_DAYS });
    return true;
  }
  const m = url.pathname.match(/^\/api\/orders\/(GC\d{6})\/problem$/);
  if (m && req.method === 'POST') {
    const u = requireUser(req);
    const b = await readBody(req);
    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(m[1], u.id);
    if (!order) throw fail(404, 'Order not found');
    if (order.stage !== 7) throw fail(400, 'You can report a problem after the order is delivered');
    const delivered = JSON.parse(order.data).deliveredAt;
    if (delivered && Date.now() - delivered > RETURN_DAYS * 864e5) throw fail(400, `Problems must be reported within ${RETURN_DAYS} days of delivery`);
    const details = str(b.details, 500);
    if (!REASONS.includes(b.reason) || !details) throw fail(400, 'Choose a reason and describe the problem');
    const photo = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.photo || '') && b.photo.length < 1_500_000 ? b.photo : null;
    if (db.prepare('SELECT 1 FROM returns WHERE order_id = ?').get(order.id)) throw fail(409, 'You have already reported this order');
    db.prepare('INSERT INTO returns (order_id, reason, details, photo) VALUES (?, ?, ?, ?)').run(order.id, b.reason, details, photo);
    send(res, 201, { ok: true });
    return true;
  }
  if (route === 'GET /api/admin/returns') {
    requireAdmin(req);
    send(res, 200, { returns: db.prepare(`SELECT r.order_id orderId, r.reason, r.details, r.photo, r.status, r.reply, u.email
      FROM returns r JOIN orders o ON o.id = r.order_id JOIN users u ON u.id = o.user_id ORDER BY r.created_at DESC LIMIT 100`).all() });
    return true;
  }
  const a = url.pathname.match(/^\/api\/admin\/returns\/(GC\d{6})$/);
  if (a && req.method === 'PATCH') {
    requireAdmin(req);
    const b = await readBody(req);
    if (!['approved', 'rejected'].includes(b.status)) throw fail(400, 'Invalid status');
    const reply = str(b.reply, 300);
    if (!db.prepare('UPDATE returns SET status = ?, reply = ? WHERE order_id = ?').run(b.status, reply, a[1]).changes) throw fail(404, 'Request not found');
    const u = db.prepare('SELECT u.email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = ?').get(a[1]);
    sendMail(u.email, `Your request for order ${a[1]} was ${b.status}`, reply || 'Open My Orders on GiftCraft for details.');
    send(res, 200, { ok: true });
    return true;
  }
  return false;
};
module.exports.verifySignup = verifySignup;
