/* ============================= STATE ============================= */
const state = {
  route: '#/home',
  params: {},
  cart: [],
  wishlist: new Set(),
  orders: [],
  savedDesigns: [],
  currentProduct: null,
  customizer: { photo:null, name:'', message:'Happy Birthday! ❤️', color:'#ffffff', font:'Fraunces', textColor:'#241A2E', position:'bottom', design:'d1', size:null },
  shop: { search:'', sort:'popular', catFilter:null, type:null, priceMax:0, customOnly:false },
  finder: { who:null, occasion:null, budget:null, results:null },
  checkoutStep: 1,
  address: {},
  deliveryOpt: 'standard',
  paymentOpt: 'upi',
  lastOrder: null,
  mobileMenuOpen: false,
};

function fmt(n){ return '₹' + n.toLocaleString('en-IN'); }
function stars(r){ const full = Math.round(r); return '★★★★★☆☆☆☆☆'.slice(5-full,10-full); }
function toast(msg){
  const el = document.createElement('div');
  el.className='toast';
  el.innerHTML = `<span>🎁</span><span>${msg}</span>`;
  document.getElementById('toastWrap').appendChild(el);
  setTimeout(()=>el.remove(),2800);
}
function findProduct(id){ return PRODUCTS.find(p=>p.id===id); }
function esc(v){ return String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function newCustomizer(p){
  return { photo:null, name:'', message:'Happy Birthday! ❤️', color:p.colors[0]||'#ffffff', font:'Fraunces', textColor:'#241A2E', position:'bottom', design:'d1', size:p.sizes[0]||null, activeThumb:0 };
}
async function api(path, method='GET', body){
  let res;
  try{ res = await fetch(path, { method, headers: body? {'Content-Type':'application/json'} : {}, body: body? JSON.stringify(body) : undefined }); }
  catch{ throw new Error('Server not reachable. Is "node server/server.js" running?'); }
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), {status:res.status});
  return data;
}

/* ============================= ROUTER ============================= */
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', async ()=>{
  if(!location.hash) location.hash = '#/home';
  await boot();
  route();
});
function go(hash){ location.hash = hash; }
function route(){
  state.route = location.hash || '#/home';
  state.mobileMenuOpen = false;
  window.scrollTo(0,0);
  render();
}

/* ============================= CART / WISHLIST LOGIC ============================= */
function addToCart(product, customization=null, qty=1){
  if(product.stock<=0){ toast('Sorry, this is out of stock'); return; }
  state.cart.push({ uid: Date.now()+Math.random(), product, customization, qty });
  toast(`${product.name} added to cart`);
  render();
}
function removeFromCart(uid){ state.cart = state.cart.filter(l=>l.uid!==uid); render(); }
function changeQty(uid, delta){
  const line = state.cart.find(l=>l.uid===uid);
  if(!line) return;
  line.qty = Math.max(1, line.qty+delta);
  render();
}
function toggleWishlist(id){
  if(state.wishlist.has(id)){ state.wishlist.delete(id); toast('Removed from wishlist'); }
  else { state.wishlist.add(id); toast('Added to wishlist ❤'); }
  render();
}
function cartCount(){ return state.cart.reduce((s,l)=>s+l.qty,0); }
/* ============================= BACKEND: SESSION + SYNC ============================= */
let currentUser = null, lastSynced = '', syncTimer = null;
const GUEST_KEY = 'giftcraft_guest';
function getCurrentUser(){ return currentUser; }
function isLoggedIn(){ return !!currentUser; }

function snapshot(){
  return {
    cart: state.cart.map(l=>({uid:l.uid, productId:l.product.id, qty:l.qty, customization:l.customization})),
    wishlist: [...state.wishlist], savedDesigns: state.savedDesigns, address: state.address,
  };
}
function applySnapshot(d={}){
  state.cart = (d.cart||[]).filter(l=>findProduct(l.productId)).map(l=>({uid:Number(l.uid)||Math.random(), product:findProduct(l.productId), qty:Number(l.qty)||1, customization:l.customization||null}));
  state.wishlist = new Set((d.wishlist||[]).filter(findProduct));
  state.savedDesigns = d.savedDesigns||[];
  state.address = d.address||{};
}
function scheduleSync(){ clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 600); }
async function syncNow(){
  clearTimeout(syncTimer);
  const data = snapshot(), json = JSON.stringify(data);
  if(json===lastSynced) return;
  if(!currentUser){
    try{ localStorage.setItem(GUEST_KEY, json); lastSynced = json; }catch{}
    return;
  }
  try{ await api('/api/state','PUT',data); lastSynced = json; }
  catch(e){ toast('Could not save: '+esc(e.message)); }
}
function readGuest(){ try{ return JSON.parse(localStorage.getItem(GUEST_KEY)) || {}; }catch{ return {}; } }

async function loadOrders(){
  if(!currentUser) return;
  const { orders } = await api('/api/orders');
  state.orders = orders.map(o=>({...o, items:o.items.map(i=>({...i, product:findProduct(i.productId) || {name:i.name}}))}));
}
// After login/signup (and on page load): load saved data and merge anything added as a guest.
async function onSignedIn(user, saved){
  const guest = readGuest();
  currentUser = user;
  applySnapshot({
    cart: [...(saved?.cart||[]), ...(guest.cart||[])],
    wishlist: [...(saved?.wishlist||[]), ...(guest.wishlist||[])],
    savedDesigns: [...(saved?.savedDesigns||[]), ...(guest.savedDesigns||[])],
    address: saved?.address?.name ? saved.address : guest.address,
  });
  lastSynced = '';   // the account copy must be written even if it equals the guest copy
  await syncNow();
  if(lastSynced) try{ localStorage.removeItem(GUEST_KEY); }catch{}
  await loadOrders();
  connectLive();
}
async function refreshStore(){
  const [{ products }, store] = await Promise.all([api('/api/products'), api('/api/store')]);
  PRODUCTS.splice(0, PRODUCTS.length, ...products);
  state.store = store;
}
async function boot(){
  try{
    await refreshStore();
    const { user, state: saved } = await api('/api/me');
    if(user) await onSignedIn(user, saved);
    else applySnapshot(readGuest());
  }catch(e){ toast(esc(e.message)); }
}

async function signupUser(){
  const name = document.getElementById('signupName')?.value.trim();
  const email = document.getElementById('signupEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('signupPassword')?.value || '';
  const confirmPassword = document.getElementById('signupConfirmPassword')?.value || '';
  if(!name || !email || !password || !confirmPassword){ toast('Please fill all fields'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ toast('Please enter a valid email'); return; }
  const phone = document.getElementById('signupPhone')?.value.trim();
  if(!/^\+?[\d\s-]{10,15}$/.test(phone)){ toast('Please enter a valid phone number'); return; }
  if(password.length < 6){ toast('Password must be at least 6 characters'); return; }
  if(password !== confirmPassword){ toast('Passwords do not match'); return; }
  try{
    const { user } = await api('/api/auth/signup','POST',{name,email,password,phone});
    await onSignedIn(user);
    toast('Account created successfully 🎉');
    go('#/account');
  }catch(e){ toast(esc(e.message)); }
}
async function loginUser(){
  const email = document.getElementById('loginEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('loginPassword')?.value || '';
  if(!email || !password){ toast('Please enter email and password'); return; }
  try{
    await api('/api/auth/login','POST',{email,password});
    const { user, state: saved } = await api('/api/me');
    await onSignedIn(user, saved);
    toast(`Welcome back, ${esc(user.name)}! 👋`);
    go(user.isAdmin? '#/admin' : state.cart.length? '#/cart' : '#/account');
  }catch(e){ toast(esc(e.message)); }
}
async function logoutUser(){
  try{ await syncNow(); await api('/api/auth/logout','POST',{}); }
  catch(e){ toast(esc(e.message)); return; }
  currentUser = null; lastSynced = ''; adminData = null; sellerData = null; editing = null; disconnectLive(); state.coupon = null;
  applySnapshot({}); state.orders = []; state.lastOrder = null;
  window.clearChat?.();
  toast('Logged out successfully');
  go('#/home'); render();
}
function showLogin(){ go('#/login'); }
function showSignup(){ go('#/signup'); }

/* ============================= SHARED COMPONENTS ============================= */
function toggleMobileMenu(){ state.mobileMenuOpen = !state.mobileMenuOpen; render(); }

function Footer(){
  return `
  <footer>
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <div class="logo" style="color:#fff;">
            <span class="mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 8v13M3 8h18v4H3V8zm0 4h18v9H3v-9zM12 8c-2 0-3.5-1.5-3.5-3.2C8.5 3.3 9.6 2 11 2c1.4 0 2.6 1.6 1 3.5C13.6 3.6 14.8 2 16.2 2c1.4 0 2.5 1.3 2.5 2.8C18.7 6.5 17 8 15 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            GiftCraft
          </div>
          <p style="margin-top:14px;font-size:13.5px;max-width:260px;">Personalized gifts, designed live and delivered with care. Make every gift personal.</p>
        </div>
        <div><h4>Shop</h4>
          <a href="#/shop">All Products</a><a href="#/categories">Categories</a><a href="#/offers">Offers</a><a href="#/shop?custom=1">Personalized Gifts</a>
        </div>
        <div><h4>Company</h4>
          <a href="#/about">About Us</a><a href="#/contact">Contact</a><a href="#/account">My Account</a><a href="#/admin">Admin</a>
        </div>
        <div><h4>Support</h4>
          <a href="#/contact">Help Center</a><a href="#/track">Track Order</a><a href="#/contact">Returns</a>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© 2026 GiftCraft. All rights reserved.</span>
        <span>Made with 🎁 for people who remember the details.</span>
      </div>
    </div>
  </footer>`;
}

function quickAdd(id){ addToCart(findProduct(id)); }

/* ============================= PAGES ============================= */
function CategoriesPage(){
  return `${Header()}
  <div class="wrap page-hero">
    <span class="eyebrow">All Categories</span>
    <h1 style="font-size:36px;">Shop by Occasion</h1>
  </div>
  <section class="wrap" style="padding-top:0;">
    <div class="cat-grid">
      ${CATEGORIES.map(c=>`
      <a href="#/shop?cat=${c.id}" class="cat-card">
        <div class="cat-emoji">${c.emoji}</div>
        <h4>${c.name}</h4><p>${c.desc}</p>
        <div class="see">Explore →</div>
      </a>`).join('')}
    </div>
  </section>
  ${Footer()}`;
}

function parseQuery(){
  const q = state.route.split('?')[1] || '';
  const out = {};
  q.split('&').forEach(pair=>{ if(!pair) return; const [k,v]=pair.split('='); out[k]=decodeURIComponent(v||''); });
  return out;
}

/* ---------------- product detail + customizer ---------------- */
function handlePhotoUpload(evt){
  const file = evt.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 800/Math.max(img.width,img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
      const g = c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height);
      state.customizer.photo = c.toDataURL('image/jpeg',0.8);
      render();
    };
    img.onerror = () => toast('Could not read that image');
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* ---------------- live customizer studio ---------------- */
function CustomizerPage(id){
  const p = findProduct(id) || PRODUCTS[0];
  if(state.currentProduct !== p.id || !state.customizer){
    state.customizer = newCustomizer(p);
    state.currentProduct = p.id;
  }
  const cz = state.customizer;
  const finalPrice = p.price + (cz.photo?100:0);
  setTimeout(drawMug, 30);
  return `${Header()}
  <div class="wrap page-hero" style="padding-bottom:14px;">
    <div class="crumb"><a href="#/home">Home</a> / <a href="#/product/${p.id}">${p.name}</a> / Customize</div>
    <h1 style="font-size:30px;">Live Gift Customizer</h1>
    <p style="margin-top:6px;">Design your ${p.name.toLowerCase()} and watch it update in real time.</p>
  </div>
  <section class="wrap" style="padding-top:10px;">
    <div class="customizer">
      <div class="cz-controls">
        <div class="cz-tabs">
          <div class="cz-tab active">Photo</div><div class="cz-tab active">Text</div><div class="cz-tab active">Style</div>
        </div>

        <div class="field">
          <span class="field-label">Upload Photo</span>
          <label class="upload-zone">
            <input type="file" accept="image/*" onchange="handlePhotoUpload(event)">
            ${cz.photo? `<img src="${cz.photo}" style="max-height:80px;border-radius:10px;margin:0 auto;">` : `<div>📷 Click to upload</div>`}
          </label>
        </div>
        <div class="field">
          <span class="field-label">Name</span>
          <input type="text" placeholder="e.g. Anu" id="czName" value="${esc(cz.name)}" oninput="state.customizer.name=this.value;drawMug();">
        </div>
        <div class="field">
          <span class="field-label">Message</span>
          <textarea id="czMsg" oninput="state.customizer.message=this.value;drawMug();">${esc(cz.message)}</textarea>
        </div>
        <div class="field">
          <span class="field-label">Text Position</span>
          <div class="pos-set">
            ${['top','center','bottom'].map(pos=>`<div class="pos-opt ${cz.position===pos?'sel':''}" onclick="state.customizer.position='${pos}';render();">${pos.toUpperCase()}</div>`).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">Font</span>
          <div class="font-set">
            ${FONT_OPTIONS.map(f=>`<div class="font-opt ${cz.font===f?'sel':''}" style="font-family:${f};" onclick="state.customizer.font='${f}';render();">Aa</div>`).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">Text Color</span>
          <input type="color" value="${cz.textColor}" oninput="state.customizer.textColor=this.value;drawMug();">
        </div>
        ${p.colors.length? `<div class="field"><span class="field-label">Product Color</span><div class="swatches">
          ${p.colors.map(c=>`<div class="swatch ${cz.color===c?'sel':''}" style="background:${c};" onclick="state.customizer.color='${c}';render();"></div>`).join('')}
        </div></div>`:''}
        <div class="field">
          <span class="field-label">Design Template</span>
          <div class="design-set">
            ${DESIGN_TEMPLATES.map(d=>`<div class="design-opt ${cz.design===d.id?'sel':''}" onclick="state.customizer.design='${d.id}';render();">${d.label}</div>`).join('')}
          </div>
        </div>
      </div>

      <div class="cz-preview">
        <div class="mug-wrap"><canvas id="mugCanvas" width="560" height="560"></canvas></div>
        <p style="margin-top:16px;font-size:12.5px;text-align:center;">Live preview — updates as you type</p>
      </div>

      <div class="cz-summary">
        <h4 style="font-size:17px;">Order Summary</h4>
        <div class="sum-row"><span>Base price</span><span>${fmt(p.price)}</span></div>
        <div class="sum-row"><span>Customization</span><span>${cz.photo?fmt(100):'Free'}</span></div>
        <div class="sum-row total"><span>Total</span><span>${fmt(finalPrice)}</span></div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button class="btn btn-outline btn-block" onclick="resetCustomizer('${p.id}')">Reset</button>
          <button class="btn btn-gold btn-block" onclick="saveDesign('${p.id}')">💾 Save Design</button>
          <button class="btn btn-primary btn-block" onclick="addCustomToCart('${p.id}')">Add Customized Product to Cart</button>
        </div>
      </div>
    </div>
  </section>
  ${Footer()}`;
}

function resetCustomizer(id){
  const p = findProduct(id);
  state.customizer = { photo:null, name:'', message:'', color:p.colors[0]||'#ffffff', font:'Fraunces', textColor:'#241A2E', position:'bottom', design:'d1', size:p.sizes[0]||null };
  render(); setTimeout(drawMug,30);
}
function saveDesign(id){
  state.savedDesigns.push({id:Date.now(), productId:id, ...state.customizer});
  scheduleSync();
  toast(isLoggedIn()? 'Design saved to your account' : 'Design saved on this device');
}
function openDesign(designId){
  const d = state.savedDesigns.find(x=>x.id===designId);
  const p = d && findProduct(d.productId);
  if(!p) return;
  const { id, productId, ...cz } = d;
  state.currentProduct = p.id;
  state.customizer = { ...newCustomizer(p), ...cz };
  go('#/customize/'+p.id);
}
function addCustomToCart(id){
  const p = findProduct(id);
  const cz = {...state.customizer, finalPrice: p.price + (state.customizer.photo?100:0)};
  addToCart(p, cz, 1);
  go('#/cart');
}

function drawMug(){
  const canvas = document.getElementById('mugCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const cz = state.customizer;
  const W=canvas.width, H=canvas.height;
  ctx.clearRect(0,0,W,H);
  // mug body
  ctx.fillStyle = cz.color || '#ffffff';
  roundRect(ctx, 90, 90, 340, 380, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth=2; ctx.stroke();
  // handle
  ctx.beginPath();
  ctx.strokeStyle = cz.color || '#ffffff'; ctx.lineWidth=34;
  ctx.arc(452,290,80,-1.0,1.0); ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.08)'; ctx.lineWidth=2; ctx.stroke();
  // photo area
  const drawRest = () => {
    // message text
    if(cz.message){
      ctx.save();
      ctx.fillStyle = cz.textColor || '#241A2E';
      const fontFam = cz.font==='cursive'? 'cursive' : (cz.font+", sans-serif");
      ctx.font = `600 26px ${fontFam}`;
      ctx.textAlign='center';
      let ty = cz.position==='top'? 150 : cz.position==='center'? 280 : 420;
      wrapText(ctx, cz.message, 260, ty, 260, 30);
      ctx.restore();
    }
    if(cz.name){
      ctx.save();
      ctx.fillStyle = cz.textColor || '#241A2E';
      ctx.font = `700 20px ${cz.font==='cursive'?'cursive':cz.font+", sans-serif"}`;
      ctx.textAlign='center';
      ctx.fillText(cz.name, 260, cz.position==='top'? 190 : cz.position==='center'? 320 : 458);
      ctx.restore();
    }
    // design border accent
    ctx.save();
    ctx.strokeStyle = '#C9A15A'; ctx.lineWidth=3;
    if(cz.design==='d2'){ ctx.setLineDash([2,6]); }
    if(cz.design!=='d4'){ roundRect(ctx,102,102,316,356,18); ctx.stroke(); }
    ctx.restore();
  };
  if(cz.photo){
    const img = new Image();
    img.onload = ()=>{
      ctx.save();
      roundRect(ctx,130,130,260,180,12); ctx.clip();
      ctx.drawImage(img,130,130,260,180);
      ctx.restore();
      drawRest();
    };
    img.src = cz.photo;
  } else {
    ctx.save();
    ctx.fillStyle='#eee';
    roundRect(ctx,130,130,260,180,12); ctx.fill();
    ctx.fillStyle='#999'; ctx.font='14px Inter'; ctx.textAlign='center';
    ctx.fillText('Your photo here', 260, 224);
    ctx.restore();
    drawRest();
  }
}
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function wrapText(ctx,text,x,y,maxW,lineH){
  const words = text.split(' ');
  let line='', lines=[];
  for(let w of words){
    const test = line+w+' ';
    if(ctx.measureText(test).width > maxW && line){ lines.push(line); line = w+' '; }
    else line = test;
  }
  lines.push(line);
  const startY = y - (lines.length-1)*lineH/2;
  lines.forEach((l,i)=> ctx.fillText(l.trim(), x, startY+i*lineH));
}

/* ---------------- wishlist ---------------- */
function WishlistPage(){
  const items = PRODUCTS.filter(p=>state.wishlist.has(p.id));
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Saved for later</span><h1 style="font-size:32px;">Your Wishlist</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${items.length? `<div class="prod-grid">${items.map(p=>ProductCard(p)).join('')}</div>` : `
    <div class="badge-empty">
      <div class="ico">💌</div>
      <h3>Your wishlist is waiting for something special.</h3>
      <p style="margin-top:10px;">Save gifts you love and come back anytime.</p>
      <a href="#/shop" class="btn btn-primary" style="margin-top:20px;">Browse Gifts</a>
    </div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- authentication ---------------- */
function LoginPage(){
  if(isLoggedIn()){ go('#/account'); return ''; }
  return `${Header()}
  <section class="auth-section">
    <div class="auth-card">
      <div class="auth-logo">🎁</div>
      <h1>Welcome Back</h1>
      <p class="auth-subtitle">Login to continue your GiftCraft journey</p>
      <div class="field"><span class="field-label">Email Address</span><input type="email" id="loginEmail" placeholder="Enter your email"></div>
      <div class="field"><span class="field-label">Password</span><input type="password" id="loginPassword" placeholder="Enter your password" onkeydown="if(event.key==='Enter') loginUser()"></div>
      <button class="btn btn-primary btn-block" onclick="loginUser()">Login</button>
      <p class="auth-switch" style="margin-top:12px;"><button onclick="go('#/forgot')">Forgot password?</button></p>
      <div class="auth-divider"><span>OR</span></div>
      <p class="auth-switch">Don't have an account? <button onclick="showSignup()">Create Account</button></p>
    </div>
  </section>
  ${Footer()}`;
}
function SignupPage(){
  if(isLoggedIn()){ go('#/account'); return ''; }
  return `${Header()}
  <section class="auth-section">
    <div class="auth-card">
      <div class="auth-logo">🎁</div>
      <h1>Create Account</h1>
      <p class="auth-subtitle">Join GiftCraft and make every gift personal</p>
      <div class="field"><span class="field-label">Full Name</span><input type="text" id="signupName" placeholder="Enter your full name"></div>
      <div class="field"><span class="field-label">Email Address</span><input type="email" id="signupEmail" placeholder="Enter your email"></div>
      <div class="field"><span class="field-label">Phone Number</span><input type="tel" id="signupPhone" placeholder="10-digit mobile number" maxlength="15"></div>
      <div class="field"><span class="field-label">Password</span><input type="password" id="signupPassword" placeholder="Create a password"></div>
      <div class="field"><span class="field-label">Confirm Password</span><input type="password" id="signupConfirmPassword" placeholder="Confirm your password" onkeydown="if(event.key==='Enter') signupUser()"></div>
      <button class="btn btn-primary btn-block" onclick="signupUser()">Create Account</button>
      <div class="auth-divider"><span>OR</span></div>
      <p class="auth-switch">Already have an account? <button onclick="showLogin()">Login</button></p>
    </div>
  </section>
  ${Footer()}`;
}

function AboutPage(){
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Our Story</span><h1 style="font-size:38px;max-width:640px;">Gifts That Tell Your Story.</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="grid-2">
      <div>
        <h3 style="font-size:20px;">Our Story</h3>
        <p style="margin-top:10px;">GiftCraft started with a simple frustration: most "personalized" gifts online were just a name slapped on a generic product. We set out to build a place where the customization is the product — where you can see exactly what you're sending before it's made.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Our Mission</h3>
        <p style="margin-top:10px;">To make thoughtful, personal gifting effortless — from the first idea to the moment it's unwrapped — with tools that make the process feel as considered as the gift itself.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Why Personalized Gifts</h3>
        <p style="margin-top:10px;">A personalized gift says you paid attention. It's proof of memory, not just money. Our live preview means the sentiment is never a guess.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Quality Promise</h3>
        <p style="margin-top:10px;">Every order is proofed before print, packed by hand, and backed by a reprint guarantee if anything arrives less than perfect.</p>
      </div>
    </div>
  </section>
  ${Footer()}`;
}

function ContactPage(){
  const faqs = [
    ['How long does customization take?','Most personalized orders are proofed within 24 hours and shipped within 2–3 business days.'],
    ['Can I change my design after ordering?','You can request changes within 2 hours of placing your order by contacting support.'],
    ['What if I\'m not happy with the print?','We offer a free reprint or full refund if your order arrives damaged or misprinted.'],
  ];
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">We're here to help</span><h1 style="font-size:32px;">Contact Us</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="grid-2">
      <div>
        <div class="form-grid">
          <div class="field"><span class="field-label">Name</span><input type="text" id="ct_name"></div>
          <div class="field"><span class="field-label">Email</span><input type="text" id="ct_email"></div>
          <div class="field full"><span class="field-label">Subject</span><input type="text" id="ct_subject"></div>
          <div class="field full"><span class="field-label">Message</span><textarea id="ct_message"></textarea></div>
        </div>
        <button class="btn btn-primary" onclick="sendContact()">Send Message</button>
        <div style="margin-top:32px;">
          <p><strong style="color:var(--ink);">Customer Support</strong></p>
          <p>Email: support@giftcraft.com</p>
          <p>Phone: +91 98765 43210</p>
          <p>Business Hours: Mon–Sat, 9am–7pm IST</p>
        </div>
      </div>
      <div>
        <h3 style="font-size:18px;margin-bottom:10px;">Frequently Asked Questions</h3>
        ${faqs.map(([q,a],i)=>`
        <div class="faq-item" onclick="toggleFaq(${i})">
          <strong style="font-size:14px;">${q}</strong>
          <p id="faq-${i}" style="margin-top:8px;display:${state[`faq_${i}`]?'block':'none'};font-size:13.5px;">${a}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>
  ${Footer()}`;
}
async function sendContact(){
  const body = Object.fromEntries(['name','email','subject','message'].map(k=>[k, document.getElementById('ct_'+k).value]));
  try{ await api('/api/contact','POST',body); toast('Message received — thank you!'); render(); }
  catch(e){ toast(esc(e.message)); }
}
function toggleFaq(i){ state[`faq_${i}`] = !state[`faq_${i}`]; render(); }

function TrendingPage(){
  const list = PRODUCTS.slice().sort((a,b)=>b.reviews-a.reviews);
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">What everyone's buying</span><h1 style="font-size:32px;">Trending Now</h1></div>
  <section class="wrap" style="padding-top:10px;"><div class="prod-grid">${list.map(p=>ProductCard(p)).join('')}</div></section>
  ${Footer()}`;
}

/* ============================= RENDER ============================= */
function render(){
  const [path, query] = state.route.replace('#/','').split('?');
  const segs = path.split('/');
  let html = '';
  switch(segs[0]){
    case 'home': case '': html = HomePage(); break;
    case 'categories': html = CategoriesPage(); break;
    case 'shop': html = ShopPage(); break;
    case 'trending': html = TrendingPage(); break;
    case 'product': html = ProductPage(segs[1]); break;
    case 'customize': html = CustomizerPage(segs[1]); break;
    case 'wishlist': html = WishlistPage(); break;
    case 'cart': html = CartPage(); break;
    case 'checkout': html = CheckoutPage(); break;
    case 'confirmation': html = ConfirmationPage(); break;
    case 'track': html = TrackingPage(); break;
    case 'login': html = LoginPage(); break;
    case 'forgot': html = ForgotPage(); break;
    case 'signup': html = SignupPage(); break;
    case 'account': html = AccountPage(); break;
    case 'offers': html = OffersPage(); break;
    case 'about': html = AboutPage(); break;
    case 'contact': html = ContactPage(); break;
    case 'admin': html = AdminPage(); break;
    case 'seller': html = SellerPage(); break;
    default: html = HomePage();
  }
  const a = document.activeElement;
  const keep = a && a.id && a.closest('#app') ? {id:a.id, start:a.selectionStart, end:a.selectionEnd} : null;
  document.getElementById('app').innerHTML = html;
  if(keep){
    const n = document.getElementById(keep.id);
    if(n){ n.focus({preventScroll:true}); try{ n.setSelectionRange(keep.start, keep.end); }catch{} }
  }
  scheduleSync();
  if(segs[0]==='customize') setTimeout(drawMug, 40);
}
