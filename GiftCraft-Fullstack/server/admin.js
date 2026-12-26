// Create or reset the admin login:  node server/admin.js
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (q) => { process.stdout.write(q); return String((await lines.next()).value || '').trim(); };
  const email = (await ask('Admin email: ')).toLowerCase();
  const password = await ask('Admin password (6+ letters): ');
  rl.close();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) return console.log('❌ Sariyaana email-um 6+ letter password-um kudunga.');
  const envFile = path.join(__dirname, '..', '.env');
  let env = [];
  try { env = fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter((l) => l && !/^ADMIN_(EMAIL|PASSWORD)=/.test(l)); } catch { /* new file */ }
  const { db, hashPassword } = require('./db');
  db.prepare(`INSERT INTO users (name, email, password_hash, is_admin) VALUES ('Admin', ?, ?, 1)
    ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, is_admin = 1`).run(email, hashPassword(password));
  // The password is stored only as a hash in the database, so it is removed from .env.
  fs.writeFileSync(envFile, env.join('\n') + '\n', { mode: 0o600 });
  console.log('✅ Admin ready. Website-la indha email/password vechu login pannunga.');
}
main();
