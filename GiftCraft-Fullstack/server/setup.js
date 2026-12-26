// One-time AI setup:  node server/setup.js
// Asks for an API key, tests it, and saves it in .env on this computer only.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');

const envFile = path.join(__dirname, '..', '.env');

function save(values) {
  let lines = [];
  try { lines = fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(Boolean); } catch { /* new file */ }
  for (const [k, v] of Object.entries(values)) {
    lines = lines.filter((l) => !l.startsWith(`${k}=`));
    lines.push(`${k}=${v}`);
  }
  fs.writeFileSync(envFile, lines.join('\n') + '\n', { mode: 0o600 });
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('\nFree Gemini key: https://aistudio.google.com/apikey  (Claude keys start with "sk-ant-")\n');
  const key = (await rl.question('API key-ah inga paste pannunga: ')).trim();
  rl.close();
  if (!key) return console.log('Key kudukala. Onnum maathala.');

  const claude = key.startsWith('sk-ant-');
  process.env.ANTHROPIC_API_KEY = claude ? key : '';
  process.env.GEMINI_API_KEY = claude ? '' : key;
  const { chat } = require('./chat');

  console.log('Key test panren...');
  const r = await chat({ message: 'Say hello in one short line.', db: null });
  if (r.source === 'offline') {
    console.log('\n❌ Key velai seiyala. Mela irukkura error-ah paarunga.');
    if (!claude) {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', { headers: { 'x-goog-api-key': key } }).catch(() => null);
      if (res?.ok) {
        const names = (await res.json()).models.map((m) => m.name.replace('models/', '')).filter((n) => n.includes('flash'));
        console.log(`Unga key-ku irukkura models: ${names.join(', ')}\nAdhula onna .env-la GEMINI_MODEL=... nu podunga.`);
        save({ GEMINI_API_KEY: key });
      }
    }
    process.exitCode = 1;
    return;
  }
  save(claude ? { ANTHROPIC_API_KEY: key } : { GEMINI_API_KEY: key, ANTHROPIC_API_KEY: '' });
  console.log(`\n✅ AI ready: "${r.reply}"\nIppo run pannunga:  node server/server.js`);
}
main();
