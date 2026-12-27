/* Gifty: the logo, the steps the agent runs, and page animations. */

/* An original mascot: a little gift box with a face and a bow. */
function botLogo(cls=''){
  const s = document.createElement('span');
  s.className = 'gifty ' + cls;
  s.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <g class="g-bow" fill="#FFC857"><path d="M32 17C24 4 10 8 15 15c3 4 11 3 17 2z"/><path d="M32 17c8-13 22-9 17-2-3 4-11 3-17 2z"/><circle cx="32" cy="16" r="4" fill="#F4A621"/></g>
    <rect x="10" y="22" width="44" height="36" rx="12" fill="#fff"/>
    <rect x="15" y="29" width="34" height="21" rx="10" fill="#241A2E"/>
    <g class="g-eyes" fill="#7CF5D4"><circle cx="25" cy="38" r="3.6"/><circle cx="39" cy="38" r="3.6"/></g>
    <path d="M27 44q5 4 10 0" stroke="#7CF5D4" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path class="g-star" d="M55 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFC857"/>
  </svg>`;
  return s;
}

/* ---------------- agent steps ---------------- */
function actionLabel(a){
  const name = findProduct(a.id)?.name || '';
  return ({ add:`Add ${name} × ${a.qty} to cart`, remove:`Remove ${name} from cart`, wishlist:`Save ${name} to wishlist`, view:`Open ${name}`,
    coupon:`Apply coupon ${a.code}`, open:`Open ${a.page}`, search:`Search “${a.q}”`, theme:`Switch to ${a.mode} mode` })[a.type];
}
// Returns false when the step could not be done.
async function doAction(a){
  const p = a.id && findProduct(a.id);
  if(a.type==='add'){
    if(!p || p.stock<=0) return false;
    addToCart(p, null, a.qty); flyToCart(p);
  } else if(a.type==='remove'){
    if(!state.cart.some(l=>l.product.id===a.id)) return false;
    state.cart = state.cart.filter(l=>l.product.id!==a.id); render();
  } else if(a.type==='wishlist'){
    if(!state.wishlist.has(a.id)) toggleWishlist(a.id);
  } else if(a.type==='coupon'){
    await applyCoupon(a.code); return state.coupon?.code===a.code;
  } else if(a.type==='view'){ go('#/product/'+a.id);
  } else if(a.type==='open'){ go('#/'+a.page);
  } else if(a.type==='search'){
    Object.assign(state.shop, { search:a.q, type:null, catFilter:null, customOnly:false });
    if(state.route==='#/shop') render(); else go('#/shop');
  } else if(a.type==='theme'){
    if(document.documentElement.dataset.theme!==a.mode) toggleTheme();
  }
  return true;
}
async function runActions(actions, message, redraw, closeChat){
  const pause = ms => new Promise(r=>setTimeout(r,ms));
  message.steps = actions.map(a=>({ label:actionLabel(a), state:'wait' }));
  for(let i=0;i<actions.length;i++){
    message.steps[i].state = 'run'; redraw(); await pause(450);
    let ok = false;
    try{ ok = await doAction(actions[i]); }catch(e){ console.error(e); }
    message.steps[i].state = ok? 'ok' : 'fail'; redraw();
  }
  // On a phone the chat covers the page, so close it to show where we went.
  if(innerWidth<=500 && actions.some(a=>['open','view','search'].includes(a.type))){ await pause(700); closeChat(); }
}

/* ---------------- page animations ---------------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function flyToCart(p){
  const target = [...document.querySelectorAll('a[href="#/cart"]')].find(n=>n.offsetParent);
  if(!target || calm()) return;
  const r = target.getBoundingClientRect(), dot = document.createElement('div');
  dot.className = 'fly'; dot.textContent = '🎁'; document.body.append(dot);
  dot.animate([{ transform:`translate(${innerWidth-90}px,${innerHeight-120}px) scale(1.6)` },
    { transform:`translate(${(innerWidth+r.left)/2}px,${innerHeight/4}px) scale(1.3) rotate(180deg)` },
    { transform:`translate(${r.left+6}px,${r.top}px) scale(.4) rotate(360deg)` }], { duration:850, easing:'ease-in-out' })
    .onfinish = () => { dot.remove(); target.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}], 350); };
}
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  const id = b?.textContent.includes('Add to Cart') && state.route.match(/#\/product\/(\w+)/)?.[1];
  if(id && !b.disabled) setTimeout(()=>flyToCart(findProduct(id)), 30);
});
function confetti(){
  if(calm()) return;
  for(let i=0;i<60;i++){
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.cssText = `left:${Math.random()*100}vw;background:hsl(${Math.random()*360},85%,60%);animation-delay:${Math.random()*.6}s;`;
    document.body.append(c); setTimeout(()=>c.remove(), 3500);
  }
}
// Entrance animation only when the page changes, not on every live update.
function enterPage(){
  if(location.hash.startsWith('#/confirmation')) confetti();
  const app = document.getElementById('app');
  app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  setTimeout(()=>app.classList.remove('enter'), 1200);
}
window.addEventListener('hashchange', enterPage);
setTimeout(enterPage, 100);
