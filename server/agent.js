// The chat agent's actions. The server only proposes them; the browser runs them.
// Nothing here can pay, place an order or cancel one.
const { PRODUCTS } = require('./store');

const PAGES = ['home', 'shop', 'cart', 'checkout', 'offers', 'wishlist', 'account', 'track'];

// One command such as "add p2 1" -> a checked action, or null.
function parse(cmd) {
  const [verb, ...rest] = cmd.trim().split(/\s+/);
  const arg = rest.join(' ').trim();
  const known = (id) => PRODUCTS.some((p) => p.id === id);
  if ((verb === 'add' || verb === 'remove' || verb === 'wishlist') && known(rest[0])) return { type: verb, id: rest[0], qty: Math.min(10, Math.max(1, parseInt(rest[1], 10) || 1)) };
  if (verb === 'coupon' && /^[A-Z0-9]{3,20}$/i.test(arg)) return { type: verb, code: arg.toUpperCase() };
  if (verb === 'open' && PAGES.includes(arg)) return { type: verb, page: arg };
  if (verb === 'view' && known(arg)) return { type: verb, id: arg };
  if (verb === 'search' && arg) return { type: verb, q: arg.slice(0, 60) };
  if (verb === 'theme' && (arg === 'dark' || arg === 'light')) return { type: verb, mode: arg };
  return null;
}

function splitActions(full) {
  const actions = [...full.matchAll(/\[\[do:([^\]]*)\]\]/g)].flatMap((m) => m[1].split(';')).map(parse).filter(Boolean).slice(0, 6);
  return { text: full.replace(/\[\[do:[^\]]*\]\]/g, ''), actions };
}

// Without an AI key: understand direct commands only.
function plan(message, suggested = []) {
  const t = ` ${message.toLowerCase()} `;
  if (/\b(how|epdi|eppadi|why|can i)\b/.test(t)) return [];
  const out = [];
  const add = /\b(add|podu|podunga|poduga)\b/.test(t) && /\bcart\b/.test(t);
  if (add) {
    const named = PRODUCTS.filter((p) => t.includes(p.name.toLowerCase()) || t.includes(p.name.toLowerCase().replace(/^(personalized|custom) /, '')));
    const id = named[0]?.id || suggested.find((i) => PRODUCTS.some((p) => p.id === i && p.stock > 0));
    if (id) out.push(`add ${id} 1`);
  }
  const code = t.match(/\b(welcome15|festive10|freeship)\b/);
  if (code && /\b(apply|use|podu)\b/.test(t)) out.push(`coupon ${code[1]}`);
  if (/\bdark (mode|theme)\b/.test(t)) out.push('theme dark');
  if (/\blight (mode|theme)\b/.test(t)) out.push('theme light');
  const go = /\b(open|go to|show|kaattu|kaatu|po|ponga)\b/.test(t);
  const page = ['checkout', 'cart', 'offers', 'wishlist'].find((p) => new RegExp(`\\b${p}\\b`).test(t));
  if (go && page && !(page === 'cart' && add && !/\b(open|go to|show)\b/.test(t))) out.push(`open ${page}`);
  const q = t.match(/\bsearch (?:for )?([a-z0-9 ]{2,40}?) $/);
  if (q) out.push(`search ${q[1]}`);
  return out.map(parse).filter(Boolean);
}

module.exports = { splitActions, plan };
