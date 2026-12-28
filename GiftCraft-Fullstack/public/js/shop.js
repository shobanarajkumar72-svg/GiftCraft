/* Cart, checkout, payments, orders, reviews, account, offers and live updates. */
const STAGES = ['Order Placed','Confirmed','Customization in Progress','Packed','Shipped','Out for Delivery','Delivered'];
const statusText = o => o.stage===0? 'Cancelled' : o.paymentStatus==='pending'? 'Payment pending' : STAGES[o.stage-1];
const box = 'border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;background:var(--paper-2);';

/* ---------------- live updates ---------------- */
let live = null;
function connectLive(){
  disconnectLive();
  if(!currentUser || !window.EventSource) return;
  live = new EventSource('/api/events');
  live.onmessage = async e => {
    const m = JSON.parse(e.data);
    if(m.type==='new-order' && currentUser?.isAdmin) toast(`New order ${esc(m.id)} 🛎️`);
    if(m.type==='seller-order'){ toast(`Order ${esc(m.id)} updated 📦`); if(state.route.startsWith('#/seller') && !document.getElementById('productForm')) await loadSeller(); return; }
    if(currentUser?.isAdmin){ if(state.route.startsWith('#/admin') && !document.getElementById('productForm')) await loadAdmin(); return; }
    await loadOrders();
    if(state.lastOrder) state.lastOrder = state.orders.find(o=>o.id===state.lastOrder.id);
    const o = state.orders.find(o=>o.id===m.id);
    if(o && m.type==='order') toast(`Order ${o.id}: ${statusText(o)}`);
    if(/^#\/(track|account|confirmation)/.test(state.route)) render();
  };
}
function disconnectLive(){ live?.close(); live = null; }

/* ---------------- totals & coupon ---------------- */
function cartTotals(){
  const subtotal = state.cart.reduce((s,l)=> s + (l.customization? l.customization.finalPrice : l.product.price) * l.qty, 0);
  const c = state.coupon && subtotal >= state.coupon.minTotal ? state.coupon : null;
  const discount = !c? 0 : c.type==='percent'? Math.round(subtotal*c.value/100) : c.type==='flat'? Math.min(subtotal,c.value) : 0;
  const delivery = subtotal===0? 0 : state.deliveryOpt==='express'? 149 : (c?.type==='freeship' || subtotal > 999) ? 0 : 79;
  const tax = Math.round((subtotal-discount) * 0.05);
  return {subtotal,discount,delivery,tax,total:subtotal-discount+delivery+tax, coupon:c?.code||null};
}
async function applyCoupon(code){
  code = String(code ?? document.getElementById('couponInput')?.value ?? '').trim().toUpperCase();
  if(!code){ toast('Enter a coupon code'); return; }
  if(!state.cart.length){ toast('Add something to your cart first'); return; }
  try{
    await api('/api/quote','POST',{items:snapshot().cart, delivery:state.deliveryOpt, coupon:code});
    state.coupon = state.store.coupons.find(c=>c.code===code) || null;
    toast(`${esc(code)} applied 🎉`); render();
  }catch(e){ toast(esc(e.message)); }
}
function removeCoupon(){ state.coupon = null; render(); }

function SummaryBox(button=''){
  const t = cartTotals();
  return `<div class="summary-box">
    <h4 style="font-size:17px;">Order Summary</h4>
    <div class="sum-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
    ${t.discount? `<div class="sum-row"><span>Discount (${esc(t.coupon)})</span><span>−${fmt(t.discount)}</span></div>`:''}
    <div class="sum-row"><span>Delivery</span><span>${t.delivery===0?'Free':fmt(t.delivery)}</span></div>
    <div class="sum-row"><span>Tax</span><span>${fmt(t.tax)}</span></div>
    <div class="sum-row total"><span>Total</span><span>${fmt(t.total)}</span></div>
    <div style="display:flex;gap:8px;margin-top:16px;">
      <input type="text" id="couponInput" placeholder="Coupon code" style="flex:1;min-width:0;" value="${esc(t.coupon||'')}">
      ${t.coupon? `<button class="btn btn-outline btn-sm" onclick="removeCoupon()">Remove</button>` : `<button class="btn btn-outline btn-sm" onclick="applyCoupon()">Apply</button>`}
    </div>
    ${button}
  </div>`;
}

/* ---------------- cart ---------------- */
function CartPage(){
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">${cartCount()} items</span><h1 style="font-size:32px;">Shopping Cart</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${state.cart.length? `
    <div class="grid-2" style="grid-template-columns:1.7fr 1fr;">
      <div>
        ${state.cart.map(l=>`
        <div class="cart-line">
          <img src="${l.product.img}">
          <div>
            <h4 style="font-size:15px;">${l.product.name}</h4>
            <div style="font-size:13px;color:var(--ink-soft);">${fmt(l.customization?l.customization.finalPrice:l.product.price)} each</div>
            ${l.qty>l.product.stock? `<div style="color:var(--garnet);font-size:12.5px;font-weight:700;">Only ${l.product.stock} in stock</div>`:''}
            ${l.customization? `<div style="margin-top:6px;">
              ${l.customization.photo? `<span class="cust-chip">📷 Photo added</span>`:''}
              ${l.customization.name? `<span class="cust-chip">Name: ${esc(l.customization.name)}</span>`:''}
              ${l.customization.message? `<span class="cust-chip">"${esc(l.customization.message.slice(0,20))}${l.customization.message.length>20?'…':''}"</span>`:''}
            </div>`:''}
            <div class="qty-box" style="margin-top:12px;">
              <button onclick="changeQty(${l.uid},-1)">−</button><span>${l.qty}</span><button onclick="changeQty(${l.uid},1)">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;">${fmt((l.customization?l.customization.finalPrice:l.product.price)*l.qty)}</div>
            <button style="margin-top:30px;color:var(--garnet);font-size:12.5px;font-weight:700;background:none;" onclick="removeFromCart(${l.uid})">Remove</button>
          </div>
        </div>`).join('')}
      </div>
      ${SummaryBox('<a href="#/checkout" class="btn btn-primary btn-block" style="margin-top:14px;">Proceed to Checkout</a>')}
    </div>` : `
    <div class="badge-empty"><div class="ico">🛒</div><h3>Your cart is empty.</h3>
      <a href="#/shop" class="btn btn-primary" style="margin-top:20px;">Start Shopping</a></div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- checkout ---------------- */
function CheckoutPage(){
  if(!state.cart.length) return CartPage();
  const step = state.checkoutStep, a = state.address;
  if(!a.phone && currentUser?.phone) a.phone = currentUser.phone;
  const online = state.store?.onlinePayment;
  if(!online) state.paymentOpt = 'cod';
  else if(state.paymentOpt!=='cod') state.paymentOpt = 'online';
  const field = (k,label,full) => `<div class="field ${full?'full':''}"><span class="field-label">${label}</span><input type="text" id="ad_${k}" value="${esc(a[k])}"></div>`;
  const choice = (sel, click, title, sub) => `<div class="pay-opt ${sel?'sel':''}" onclick="${click}"><input type="radio" ${sel?'checked':''}><div><strong>${title}</strong><div style="font-size:12.5px;color:var(--ink-soft);">${sub}</div></div></div>`;
  const nav = (back,label,fn) => `<div style="display:flex;gap:10px;margin-top:10px;"><button class="btn btn-outline" onclick="state.checkoutStep=${back};render();">← Back</button><button class="btn btn-primary" onclick="${fn}">${label}</button></div>`;
  const pages = {
    1: () => `<h3 style="margin-bottom:18px;">Delivery Address</h3><div class="form-grid">
      ${field('name','Full Name')}${field('phone','Phone')}${field('email','Email',1)}${field('addr','Address',1)}${field('city','City')}${field('state','State')}${field('pin','Pincode')}
      </div><button class="btn btn-primary" onclick="saveAddressAndNext()">Continue to Delivery →</button>`,
    2: () => `<h3 style="margin-bottom:18px;">Delivery Options</h3>
      ${choice(state.deliveryOpt==='standard',"state.deliveryOpt='standard';render();",'Standard Delivery','4–6 days · ₹79, free above ₹999')}
      ${choice(state.deliveryOpt==='express',"state.deliveryOpt='express';render();",'Express Delivery','1–2 days · ₹149')}
      ${nav(1,'Continue to Payment →','state.checkoutStep=3;render();')}`,
    3: () => `<h3 style="margin-bottom:18px;">Payment Method</h3>
      ${online? choice(state.paymentOpt==='online',"state.paymentOpt='online';render();",'Pay Online','UPI, cards, net banking — secured by Razorpay'):''}
      ${choice(state.paymentOpt==='cod',"state.paymentOpt='cod';render();",'Cash on Delivery','Pay when your gift arrives')}
      ${nav(2,'Review Order →','state.checkoutStep=4;render();')}`,
    4: () => `<h3 style="margin-bottom:18px;">Order Review</h3>
      <div style="${box}">${state.cart.map(l=>`<div class="sum-row"><span>${l.product.name} × ${l.qty}${l.customization?' (customized)':''}</span><span>${fmt((l.customization?l.customization.finalPrice:l.product.price)*l.qty)}</span></div>`).join('')}</div>
      <div style="${box}"><p style="font-size:13.5px;">${esc(a.name)}, ${esc(a.addr)}, ${esc(a.city)}, ${esc(a.state)} - ${esc(a.pin)}<br>${esc(a.phone)}</p></div>
      ${nav(3, state.paymentOpt==='online'? 'Pay & Place Order' : 'Place Order', 'placeOrder()')}`,
  };
  return `${Header()}
  <div class="wrap page-hero"><h1 style="font-size:30px;">Checkout</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="steps-row">${['Address','Delivery','Payment','Review'].map((n,i)=>`<div class="step-pill ${step===i+1?'active':''} ${step>i+1?'done':''}"><span class="num">${step>i+1?'✓':i+1}</span>${n}</div>${i<3?'<div class="step-line"></div>':''}`).join('')}</div>
    <div class="grid-2" style="grid-template-columns:1.6fr 1fr;"><div>${pages[step]()}</div>${SummaryBox()}</div>
  </section>
  ${Footer()}`;
}
function saveAddressAndNext(){
  state.address = Object.fromEntries(['name','phone','email','addr','city','state','pin'].map(k=>[k, document.getElementById('ad_'+k).value.trim()]));
  const a = state.address;
  if(!a.name || !a.addr || !a.city){ toast('Name, address and city are required'); return; }
  if(!/^\+?[\d\s-]{10,15}$/.test(a.phone)){ toast('Enter a valid phone number'); return; }
  if(!/^\d{6}$/.test(a.pin)){ toast('Pincode must be 6 digits'); return; }
  state.checkoutStep = 2; render();
}

/* ---------------- place order & pay ---------------- */
function loadScript(src){
  return new Promise((ok,no)=>{
    if(window.Razorpay) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = () => no(new Error('Could not load the payment window. Check your internet.'));
    document.head.append(s);
  });
}
// Resolves with the gateway's response, or null if the customer closes the window.
function openGateway(pay, order){
  return new Promise(ok=>{
    new window.Razorpay({
      key: pay.key, order_id: pay.orderId, amount: pay.amount, currency: 'INR',
      name: 'GiftCraft', description: 'Order '+order.id,
      prefill: { name: order.address.name, email: order.address.email, contact: order.address.phone },
      theme: { color: '#A8233B' }, handler: ok, modal: { ondismiss: () => ok(null) },
    }).open();
  });
}
async function placeOrder(){
  if(state.placing) return;
  if(!isLoggedIn()){ toast('Please login to place your order'); go('#/login'); return; }
  state.placing = true;
  try{
    if(state.paymentOpt==='online') await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    const { order, pay } = await api('/api/orders','POST',{ items:snapshot().cart, address:state.address, delivery:state.deliveryOpt, payment:state.paymentOpt, coupon:cartTotals().coupon });
    if(pay){
      const paid = await openGateway(pay, order);
      if(!paid){
        await api(`/api/orders/${order.id}/cancel`,'POST',{});
        await refreshStore();
        toast('Payment cancelled. Your cart is safe.');
        return;
      }
      await api(`/api/orders/${order.id}/verify`,'POST',paid);
    }
    state.cart = []; state.coupon = null; state.checkoutStep = 1; state.deliveryOpt = 'standard';
    await syncNow(); await refreshStore(); await loadOrders();
    state.lastOrder = state.orders.find(o=>o.id===order.id);
    go('#/confirmation');
  }catch(e){
    toast(esc(e.message));
    await refreshStore().catch(()=>{});
    render();
  }finally{ state.placing = false; }
}
async function cancelMyOrder(id){
  if(!confirm(`Cancel order ${id}?`)) return;
  try{ await api(`/api/orders/${id}/cancel`,'POST',{}); await refreshStore(); await loadOrders(); state.lastOrder = null; toast('Order cancelled'); render(); }
  catch(e){ toast(esc(e.message)); }
}

/* ---------------- confirmation & tracking ---------------- */
function ConfirmationPage(){
  const o = state.lastOrder || state.orders[0];
  if(!o) return `${Header()}<div class="wrap page-hero"><h1>No recent orders</h1><a class="btn btn-primary" href="#/shop">Shop now</a></div>${Footer()}`;
  return `${Header()}
  <section class="wrap" style="padding:70px 0;text-align:center;">
    <div style="font-size:60px;">🎉</div>
    <h1 style="margin-top:16px;">Your personalized gift is on its way!</h1>
    <div style="max-width:480px;margin:34px auto 0;text-align:left;${box}">
      <div class="sum-row"><span>Order ID</span><span class="mono">${o.id}</span></div>
      <div class="sum-row"><span>Status</span><span>${statusText(o)}</span></div>
      <div class="sum-row"><span>Payment</span><span>${o.paymentStatus==='paid'?'Paid online':'Cash on Delivery'}</span></div>
      <div class="sum-row"><span>Expected Delivery</span><span>${o.eta}</span></div>
      <div class="sum-row total"><span>Total</span><span>${fmt(o.total)}</span></div>
    </div>
    <div style="display:flex;gap:14px;justify-content:center;margin-top:30px;">
      <a href="#/track?id=${o.id}" class="btn btn-primary">Track Order</a><a href="#/shop" class="btn btn-outline">Continue Shopping</a>
    </div>
  </section>
  ${Footer()}`;
}
function TrackingPage(){
  const o = state.orders.find(x=>x.id===parseQuery().id) || state.orders[0];
  const current = o? o.stage-1 : -1;
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Live Order Tracking</span><h1 style="font-size:30px;">${o? 'Order '+o.id : 'Track your order'}</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${o? `<div class="grid-2" style="grid-template-columns:1fr 1.3fr;">
      <div style="${box}">
        <div class="sum-row"><span>Status</span><strong>${statusText(o)}</strong></div>
        ${o.items.map(i=>`<div class="sum-row"><span>${esc(i.name)} × ${i.qty}</span><span>${fmt(i.unit*i.qty)}</span></div>`).join('')}
        <div class="sum-row total"><span>Total</span><span>${fmt(o.total)}</span></div>
        ${o.stage>0 && Object.keys(o.shipments||{}).length>1? Object.entries(o.shipments).map(([id,stage])=>`<div class="sum-row"><span>${esc(o.items.find(i=>(i.sellerId||0)==id)?.seller||'GiftCraft')} shipment</span><span>${STAGES[stage-1]}</span></div>`).join(''):''}
        <div class="sum-row"><span>Delivery by</span><span>${o.eta}</span></div>
        <div class="sum-row"><span>Ship to</span><span style="text-align:right;max-width:200px;">${esc(o.address.addr)}, ${esc(o.address.city)}</span></div>
        ${o.stage>0 && o.stage<=3? `<button class="btn btn-outline btn-sm" style="margin-top:12px;" onclick="cancelMyOrder('${o.id}')">Cancel Order</button>`:''}
        ${o.stage>0 && o.paymentStatus!=='pending'? `<button class="btn btn-outline btn-sm" style="margin-top:12px;" onclick="printReceipt('${o.id}')">🧾 Receipt</button>`:''}
        ${ProblemBox(o)}
      </div>
      <div class="timeline">${o.stage===0? '<p>This order was cancelled.</p>' : STAGES.map((s,i)=>`
        <div class="tl-item"><div class="tl-dot-col"><div class="tl-dot ${i<current?'done':i===current?'active':''}"></div>${i<6?`<div class="tl-line ${i<current?'done':''}"></div>`:''}</div>
          <div class="tl-body"><h4>${s}</h4><span>${i<current||current===6? 'Completed' : i===current? 'In progress' : 'Pending'}</span></div></div>`).join('')}</div>
    </div>` : `<div class="badge-empty"><div class="ico">📦</div><h3>${isLoggedIn()?'No orders to track yet.':'Login to track your orders.'}</h3><a href="${isLoggedIn()?'#/shop':'#/login'}" class="btn btn-primary" style="margin-top:16px;">${isLoggedIn()?'Shop Now':'Login'}</a></div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- reviews (real ones only) ---------------- */
const reviewCache = {};
async function loadReviews(id){
  reviewCache[id] = { loading:true };
  try{ reviewCache[id] = await api(`/api/products/${id}/reviews`); }
  catch{ reviewCache[id] = { reviews:[], canReview:false }; }
  render();
}
window.addEventListener('hashchange', ()=>{ for(const k in reviewCache) delete reviewCache[k]; });
function ReviewsSection(p){
  const data = reviewCache[p.id];
  if(!data){ loadReviews(p.id); return ''; }
  if(data.loading) return '';
  return `<section class="wrap">
    <div class="section-head"><h2>Reviews & Ratings</h2></div>
    ${data.canReview? `<div style="${box}max-width:560px;">
      <select id="rvRating" class="sortsel">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>
      <textarea id="rvBody" placeholder="How was the gift?" maxlength="500" style="width:100%;margin:10px 0;"></textarea>
      <button class="btn btn-primary btn-sm" onclick="submitReview('${p.id}')">Submit Review</button></div>`
      : '<p style="margin-bottom:14px;">You can write a review after this product is delivered to you.</p>'}
    ${data.reviews.map(r=>`<div class="review-card"><div style="display:flex;justify-content:space-between;"><strong style="font-size:13.5px;">${esc(r.name)}</strong><span class="stars" style="color:var(--gold);">${stars(r.rating)}</span></div><p style="margin-top:6px;font-size:13.5px;">${esc(r.body)}</p><span style="font-size:11.5px;color:var(--ink-soft);">Verified buyer · ${r.date}</span></div>`).join('') || '<p>No reviews yet.</p>'}
  </section>`;
}
async function submitReview(id){
  try{
    await api(`/api/products/${id}/reviews`,'POST',{rating:Number(document.getElementById('rvRating').value), body:document.getElementById('rvBody').value});
    await refreshStore(); toast('Thank you for the review ❤'); loadReviews(id);
  }catch(e){ toast(esc(e.message)); }
}

/* ---------------- account ---------------- */
function AccountPage(){
  const user = getCurrentUser();
  if(!user){ go('#/login'); return ''; }
  const tab = parseQuery().tab || 'profile';
  const tabs = [['profile','My Profile'],['orders','My Orders'],['wishlist','Wishlist'],['addresses','Saved Address'],['designs','Saved Designs'],['settings','Password']];
  const views = {
    profile: () => `<h3>My Profile</h3><div class="form-grid" style="margin-top:16px;">
      <div class="field"><span class="field-label">Phone Number</span><div style="display:flex;gap:8px;"><input type="tel" id="profilePhone" maxlength="15" placeholder="Add your mobile number" value="${esc(user.phone||state.address.phone)}" style="flex:1;min-width:0;"><button class="btn btn-primary btn-sm" onclick="savePhone()">Save</button></div></div>
      ${[['Full Name',user.name],['Email',user.email],['Member Since',user.memberSince]].map(([l,v])=>`<div class="field"><span class="field-label">${l}</span><input type="text" value="${esc(v)}" disabled></div>`).join('')}
      </div>${user.isAdmin? '<a class="btn btn-primary" href="#/admin" style="margin-right:10px;">Open Admin</a>':'<a class="btn btn-primary" href="#/seller" style="margin-right:10px;">🏪 Seller Dashboard</a>'}<button class="btn btn-outline" onclick="logoutUser()">Logout</button>`,
    orders: () => `<h3>My Orders</h3><div style="margin-top:16px;">${state.orders.map(o=>`<div style="${box}display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><div><strong class="mono">${o.id}</strong><div style="font-size:12.5px;color:var(--ink-soft);">${o.items.length} item(s) · ${fmt(o.total)} · ${statusText(o)}</div></div><a class="btn btn-outline btn-sm" href="#/track?id=${o.id}">Track</a></div>`).join('') || '<p>No orders yet.</p>'}</div>`,
    wishlist: () => `<h3>Wishlist</h3><div class="prod-grid" style="margin-top:16px;">${PRODUCTS.filter(p=>state.wishlist.has(p.id)).map(p=>ProductCard(p)).join('') || '<p>Nothing saved yet.</p>'}</div>`,
    addresses: () => { const a = state.address; return `<h3>Saved Address</h3><div style="margin-top:16px;">${a.name? `<div style="${box}"><strong>${esc(a.name)}</strong><p>${esc(a.addr)}, ${esc(a.city)}, ${esc(a.state)} - ${esc(a.pin)}</p></div>` : '<p>Your address is saved here at checkout.</p>'}</div>`; },
    designs: () => `<h3>Saved Designs</h3><div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:14px;">${state.savedDesigns.map(d=>`<div style="${box}text-align:center;"><strong style="font-size:13px;">${findProduct(d.productId)?.name||'Gift Design'}</strong><p style="font-size:12px;">"${esc((d.message||'').slice(0,30))}"</p><button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="openDesign(${Number(d.id)})">Reopen</button></div>`).join('') || '<p>Save a design from the customizer to see it here.</p>'}</div>`,
    settings: () => `<h3>Change Password</h3><div style="margin-top:16px;max-width:360px;">
      <div class="field"><span class="field-label">Current password</span><input type="password" id="pwCurrent"></div>
      <div class="field"><span class="field-label">New password</span><input type="password" id="pwNext"></div>
      <button class="btn btn-primary" onclick="changePassword()">Update Password</button></div>`,
  };
  return `${Header()}<div class="wrap page-hero"><h1 style="font-size:30px;">My Account</h1></div><section class="wrap" style="padding-top:10px;"><div class="acc-layout"><div class="acc-tabs">${tabs.map(([k,l])=>`<a class="acc-tab ${tab===k?'active':''}" href="#/account?tab=${k}">${l}</a>`).join('')}</div><div>${(views[tab]||views.profile)()}</div></div></section>${Footer()}`;
}
async function savePhone(){
  const phone = document.getElementById('profilePhone').value.trim();
  try{ await api('/api/profile','POST',{phone}); currentUser.phone = phone; toast('Phone number saved ✅'); render(); }
  catch(e){ toast(esc(e.message)); }
}
async function changePassword(){
  try{ await api('/api/password','POST',{current:document.getElementById('pwCurrent').value, next:document.getElementById('pwNext').value}); toast('Password updated'); render(); }
  catch(e){ toast(esc(e.message)); }
}

/* ---------------- offers ---------------- */
function OffersPage(){
  const colors = ['#A8233B,#7E1A2D','#241A2E,#3a2740','#C9A15A,#a9803c','#4F6F52,#38513a'];
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Live offers</span><h1 style="font-size:34px;">Offers & Coupons</h1></div>
  <section class="wrap" style="padding-top:10px;"><div class="offer-strip" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));">
    ${(state.store?.coupons||[]).map((c,i)=>`<div class="offer-card" style="background:linear-gradient(155deg,${colors[i%4]});min-height:150px;">
      <div><h4>${esc(c.code)}</h4><p style="color:rgba(255,255,255,.85);font-size:13px;margin-top:6px;">${esc(c.description)}</p></div>
      <button class="btn btn-gold btn-sm" onclick="applyCoupon('${esc(c.code)}')">Apply to cart</button></div>`).join('') || '<p>No offers right now.</p>'}
  </div></section>
  ${Footer()}`;
}
