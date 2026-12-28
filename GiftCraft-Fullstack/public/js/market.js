/* Marketplace-style storefront: header, home, listing, product card and product page. */
const ICONS = { Mugs:'☕', Frames:'🖼️', Apparel:'👕', Accessories:'🔑', Home:'🛋️', Stationery:'📔', Jewellery:'💍', Drinkware:'🍶', Hampers:'🧺', Festival:'🎄' };
const discountOf = p => p.was>p.price? Math.round((1-p.price/p.was)*100) : 0;
const productTypes = () => [...new Set(PRODUCTS.map(p=>p.cat))];
const typeLink = t => `#/shop?type=${encodeURIComponent(t)}`;

/* ---------------- header + bottom bar ---------------- */
function Header(){
  const route = state.route.split('?')[0];
  const badge = n => n? `<i>${n}</i>` : '';
  const tab = (href,icon,label,n) => `<a href="${href}" class="${route===href?'on':''}"><span>${icon}${badge(n)}</span>${label}</a>`;
  return `<header class="mk-header">
    <div class="wrap mk-top">
      <a href="#/home" class="mk-logo">🎁 GiftCraft</a>
      <form class="mk-search" onsubmit="searchStore(event)" role="search">
        <span>🔍</span><input id="mkq" type="search" placeholder="Search gifts, mugs, frames…" value="${esc(state.shop.search)}">
      </form>
      <button class="mk-theme" type="button" onclick="toggleTheme()" aria-label="Dark mode" title="Dark mode">🌓</button>
      <nav class="mk-actions">
        ${tab(isLoggedIn()?'#/account':'#/login','👤', isLoggedIn()? esc(getCurrentUser().name.split(' ')[0]) : 'Login')}
        ${tab('#/wishlist','🤍','Wishlist',state.wishlist.size)}
        ${tab('#/cart','🛒','Cart',cartCount())}
      </nav>
    </div>
    <div class="wrap mk-types">
      <a href="#/shop" class="${route==='#/shop'&&!state.shop.type?'on':''}">All</a>
      ${productTypes().map(t=>`<a href="${typeLink(t)}" class="${route==='#/shop'&&state.shop.type===t?'on':''}">${t}</a>`).join('')}
      <a href="#/offers">Offers</a>
      <a href="#/seller">🏪 Sell on GiftCraft</a>
      ${getCurrentUser()?.isAdmin? '<a href="#/admin">Admin</a>':''}
    </div>
  </header>
  <nav class="mk-bottom">
    ${tab('#/home','🏠','Home')}${tab('#/categories','🗂️','Categories')}${tab('#/account','📦','Orders')}${tab('#/cart','🛒','Cart',cartCount())}
  </nav>`;
}
function searchStore(e){
  e.preventDefault();
  const q = document.getElementById('mkq').value.trim();
  document.activeElement.blur();
  Object.assign(state.shop, { search:q, type:null, catFilter:null, customOnly:false });
  if(state.route==='#/shop') render(); else go('#/shop');
}

/* ---------------- product card ---------------- */
function ProductCard(p){
  const off = discountOf(p), wished = state.wishlist.has(p.id);
  return `<article class="mk-card ${p.stock<=0?'sold':''}" onclick="go('#/product/${p.id}')">
    <div class="mk-img"><img src="${p.img}" alt="${p.name}" loading="lazy">
      <button class="mk-heart" aria-label="Wishlist" onclick="event.stopPropagation();toggleWishlist('${p.id}')">${wished?'❤️':'🤍'}</button>
      ${p.stock<=0? '<b>Out of stock</b>' : p.stock<=5? `<b>Only ${p.stock} left</b>`:''}
    </div>
    <div class="mk-info">
      <h4>${p.name}</h4>
      <div class="mk-price"><strong>${fmt(p.price)}</strong>${off? `<s>${fmt(p.was)}</s><em>${off}% off</em>`:''}</div>
      <span class="mk-pill">${p.price>999? 'Free delivery' : 'Cash on Delivery'}</span>
      <div class="mk-rate">${p.reviews? `<span>${p.rating} ★</span> ${p.reviews} reviews` : '<span class="new">New</span>'}</div>
    </div>
  </article>`;
}
const grid = list => `<div class="mk-grid">${list.map(p=>ProductCard(p)).join('')}</div>`;
const rail = (title,list,link) => list.length? `<section class="wrap mk-block"><div class="mk-head"><h2>${title}</h2><a href="${link}">View all</a></div><div class="mk-rail">${list.slice(0,10).map(p=>ProductCard(p)).join('')}</div></section>` : '';

/* ---------------- home ---------------- */
function HomePage(){
  const banners = [
    ['Gifts made by you','Add a photo, name and message','🎁','#/shop?custom=1','#A8233B,#E0527A'],
    ...(state.store?.coupons||[]).map((c,i)=>[esc(c.code), esc(c.description), '🏷️', '#/offers', ['#4B2A7B,#8A55C9','#B5651D,#E8A23D','#146C5C,#2FA98C'][i%3]]),
  ];
  const under = PRODUCTS.filter(p=>p.price<=499);
  const deals = PRODUCTS.filter(discountOf).sort((a,b)=>discountOf(b)-discountOf(a));
  return `${Header()}
  <section class="wrap mk-block">
    <div class="mk-circles">${productTypes().map(t=>`<a href="${typeLink(t)}"><span>${ICONS[t]||'🎁'}</span>${t}</a>`).join('')}</div>
  </section>
  <section class="wrap mk-block">
    <div class="mk-banners" id="banners">${banners.map(([t,s,icon,href,c])=>`<a href="${href}" style="background:linear-gradient(120deg,${c})"><div><h3>${t}</h3><p>${s}</p><span>Shop now →</span></div><b>${icon}</b></a>`).join('')}</div>
    <div class="mk-trust"><span>💵 Cash on Delivery</span><span>↩️ Cancel before packing</span><span>🖨️ Free reprint if damaged</span></div>
  </section>
  ${rail('👀 Recently Viewed', recentProducts(), '#/shop')}
  ${rail('🔥 Top Deals', deals, '#/shop?sort=discount')}
  <section class="wrap mk-block"><div class="mk-head"><h2>Shop by Occasion</h2><a href="#/categories">View all</a></div>
    <div class="mk-tiles">${CATEGORIES.slice(0,8).map(c=>`<a href="#/shop?cat=${c.id}"><span>${c.emoji}</span>${c.name.replace(' Gifts','')}</a>`).join('')}</div></section>
  ${rail('💰 Under ₹499', under, '#/shop?max=499')}
  <section class="wrap mk-block"><div class="mk-head"><h2>Products For You</h2></div>${grid(PRODUCTS)}</section>
  ${Footer()}`;
}
// Slide the banners every few seconds (paused while the pointer is over them).
setInterval(()=>{
  const el = document.getElementById('banners');
  if(!el || el.matches(':hover') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const step = el.firstElementChild.offsetWidth + 12;
  el.scrollTo({ left: el.scrollLeft + step >= el.scrollWidth - el.clientWidth + step/2 ? 0 : el.scrollLeft + step, behavior:'smooth' });
}, 3500);

/* ---------------- listing with filters ---------------- */
// Links such as #/shop?type=Mugs set the filters once, when the address changes.
let appliedLink = '';
window.addEventListener('hashchange', ()=>{ if(!location.hash.startsWith('#/shop')) appliedLink = ''; });
function applyShopLink(){
  if(appliedLink===state.route) return;
  appliedLink = state.route;
  const q = new URLSearchParams(state.route.split('?')[1]||'');
  if([...q.keys()].length) Object.assign(state.shop, { search:'', type:q.get('type'), catFilter:q.get('cat'), customOnly:!!q.get('custom'), priceMax:Number(q.get('max'))||0, sort:q.get('sort')||'popular' });
}
function setShop(key,value){ state.shop[key] = value; render(); }
function clearShop(){ Object.assign(state.shop, { search:'', type:null, catFilter:null, priceMax:0, customOnly:false, sort:'popular' }); if(state.route==='#/shop') render(); else go('#/shop'); }
function ShopPage(){
  applyShopLink();
  const f = state.shop, q = f.search.toLowerCase();
  const list = PRODUCTS.filter(p=> (!f.type || p.cat===f.type) && (!f.catFilter || p.occasion.includes(f.catFilter))
    && (!f.customOnly || p.customizable) && (!f.priceMax || p.price<=f.priceMax)
    && (!q || [p.name,p.cat,p.desc,...p.occasion,...p.recipients].join(' ').toLowerCase().includes(q)));
  const by = { 'price-low':(a,b)=>a.price-b.price, 'price-high':(a,b)=>b.price-a.price, rating:(a,b)=>b.rating-a.rating, discount:(a,b)=>discountOf(b)-discountOf(a), popular:(a,b)=>b.reviews-a.reviews };
  list.sort(by[f.sort]||by.popular);
  const occasion = CATEGORIES.find(c=>c.id===f.catFilter);
  const title = q? `Results for “${esc(f.search)}”` : f.type? esc(f.type) : occasion? occasion.name : 'All Gifts';
  const select = (key,options) => `<select onchange="setShop('${key}', ${key==='priceMax'?'Number(this.value)':'this.value||null'})">${options.map(([v,l])=>`<option value="${v}" ${String(f[key]||'')===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
  return `${Header()}
  <section class="wrap mk-block">
    <div class="mk-head"><h2>${title} <small>${list.length} items</small></h2></div>
    <div class="mk-filters">
      ${select('sort',[['popular','Sort: Popular'],['discount','Biggest discount'],['price-low','Price: low to high'],['price-high','Price: high to low'],['rating','Best rated']])}
      ${select('priceMax',[[0,'Any price'],[499,'Under ₹499'],[999,'Under ₹999'],[1999,'Under ₹1999']])}
      ${select('catFilter',[['','Any occasion'],...CATEGORIES.map(c=>[c.id,c.name])])}
      <button class="${f.customOnly?'on':''}" onclick="setShop('customOnly',${!f.customOnly})">✏️ Customizable</button>
      <button onclick="clearShop()">Clear</button>
    </div>
    ${list.length? grid(list) : '<div class="badge-empty"><div class="ico">🔍</div><h3>No gifts match.</h3><button class="btn btn-primary" style="margin-top:16px;" onclick="clearShop()">Show all gifts</button></div>'}
  </section>
  ${Footer()}`;
}

/* ---------------- product page ---------------- */
function pickOption(key,value){ state.customizer[key] = value; render(); }
function buyNow(id, custom){
  const p = findProduct(id);
  if(p.stock<=0) return;
  const cz = state.customizer;
  addToCart(p, custom? { ...cz, finalPrice: p.price + (cz.photo?100:0) } : null);
  if(!custom) go('#/cart'); else go('#/checkout');
}
function addFromPage(id){
  const p = findProduct(id), cz = state.customizer;
  addToCart(p, p.customizable? { ...cz, finalPrice: p.price + (cz.photo?100:0) } : null);
}
function ProductPage(id){
  const p = findProduct(id);
  if(!p) return `${Header()}<div class="wrap badge-empty"><h3>This product is not available.</h3><a class="btn btn-primary" href="#/shop">Browse gifts</a></div>`;
  rememberViewed(p.id);
  if(state.currentProduct !== p.id){ state.currentProduct = p.id; state.customizer = { ...newCustomizer(p), message:'' }; }
  const cz = state.customizer, off = discountOf(p), price = p.price + (cz.photo?100:0);
  const related = PRODUCTS.filter(r=>r.id!==p.id && (r.cat===p.cat || r.occasion.some(o=>p.occasion.includes(o))));
  const chips = (label,values,key,style) => values.length? `<div class="mk-panel"><h3>${label}</h3><div class="mk-options">${values.map(v=>`<button class="${cz[key]===v?'on':''} ${style?'dot':''}" ${style?`style="background:${v}" aria-label="${v}"`:''} onclick="pickOption('${key}','${v}')">${style?'':v}</button>`).join('')}</div></div>` : '';
  return `${Header()}
  <section class="wrap mk-block mk-product">
    <div class="mk-gallery">
      <img src="${p.thumbs[cz.activeThumb]||p.img}" alt="${p.name}">
      ${p.thumbs.length>1? `<div>${p.thumbs.map((t,i)=>`<img src="${t}" class="${i===cz.activeThumb?'on':''}" onclick="pickOption('activeThumb',${i})">`).join('')}</div>`:''}
    </div>
    <div>
      <div class="mk-panel">
        <h1>${p.name}</h1>
        <p style="font-size:12.5px;">Sold by <strong>${p.seller}</strong></p>
        <div class="mk-price big"><strong>${fmt(price)}</strong>${off? `<s>${fmt(p.was)}</s><em>${off}% off</em>`:''}</div>
        <div class="mk-rate">${p.reviews? `<span>${p.rating} ★</span> ${p.reviews} reviews` : '<span class="new">New</span> No reviews yet'}</div>
        <p class="mk-stock">${p.stock<=0? '❌ Out of stock' : p.stock<=5? `⚡ Only ${p.stock} left` : '✅ In stock'}</p>
      </div>
      ${chips('Select size', p.sizes, 'size')}
      ${chips('Select colour', p.colors, 'color', true)}
      ${p.customizable? `<div class="mk-panel"><h3>Personalize it</h3>
        <div class="field"><label class="upload-zone"><input type="file" accept="image/*" onchange="handlePhotoUpload(event)">${cz.photo? `<img src="${cz.photo}" style="max-height:90px;margin:0 auto;">` : '<div>📷 Upload a photo (+₹100)</div>'}</label></div>
        <div class="field"><input type="text" id="czName" placeholder="Name (optional)" value="${esc(cz.name)}" oninput="state.customizer.name=this.value"></div>
        <div class="field"><textarea id="czMsg" placeholder="Message (optional)" oninput="state.customizer.message=this.value">${esc(cz.message)}</textarea></div>
        <a href="#/customize/${p.id}" style="color:var(--garnet);font-weight:700;">👁️ Live preview →</a></div>`:''}
      <div class="mk-panel"><h3>Product details</h3><p>${p.desc}</p></div>
      <div class="mk-panel"><h3>Delivery</h3><p>🚚 Standard 4–6 days: ₹79, free above ₹999<br>⚡ Express 1–2 days: ₹149<br>💵 Cash on Delivery available</p>${PincodeCheck()}</div>
      <div class="mk-buy">
        <button class="btn btn-outline" ${p.stock<=0?'disabled':''} onclick="addFromPage('${p.id}')">🛒 Add to Cart</button>
        <button class="btn btn-primary" ${p.stock<=0?'disabled':''} onclick="buyNow('${p.id}',${!!p.customizable})">⚡ Buy Now</button>
      </div>
    </div>
  </section>
  ${ReviewsSection(p)}
  ${rail('Similar Products', related, typeLink(p.cat))}
  ${Footer()}`;
}
