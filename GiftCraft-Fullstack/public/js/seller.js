/* Seller sign-up and dashboard, plus "install app" support. */
let sellerData = null, sellerLoading = false;
async function loadSeller(){
  if(sellerLoading) return;
  sellerLoading = true;
  try{
    const me = await api('/api/me'); currentUser = me.user;
    await refreshStore();
    sellerData = currentUser?.seller?.status==='approved'? await api('/api/seller/summary') : {};
    render();
  }catch(e){ toast(esc(e.message)); }
  finally{ sellerLoading = false; }
}
async function applySeller(){
  try{
    await api('/api/seller/apply','POST',{ shop:document.getElementById('sellShop').value, phone:document.getElementById('sellPhone').value });
    toast('Application sent ✅'); await loadSeller();
  }catch(e){ toast(esc(e.message)); }
}
window.addEventListener('hashchange', ()=>{ if(!location.hash.startsWith('#/seller')){ sellerData = null; editing = null; } });

function SellerPage(){
  const page = body => `${Header()}<section class="wrap mk-block"><div class="mk-head"><h2>🏪 Seller Hub</h2></div>${body}</section>${Footer()}`;
  const user = getCurrentUser();
  if(!user) return page(`<div style="${box}"><h3>Sell your gifts on GiftCraft</h3><p style="margin:8px 0 14px;">Create an account or login, then apply with your shop name.</p><a class="btn btn-primary" href="#/signup">Create account</a> <a class="btn btn-outline" href="#/login">Login</a></div>`);
  if(user.isAdmin) return page(`<div style="${box}"><p>You are the admin. Approve sellers in <a href="#/admin?tab=sellers"><strong>Admin → Sellers</strong></a>.</p></div>`);
  if(!sellerData){ loadSeller(); return page('<p>Loading…</p>'); }
  const s = user.seller;
  if(!s) return page(`<div style="${box}max-width:460px;"><h3 style="margin-bottom:12px;">Apply to sell</h3>
    <div class="field"><span class="field-label">Shop name</span><input type="text" id="sellShop"></div>
    <div class="field"><span class="field-label">Phone</span><input type="text" id="sellPhone"></div>
    <button class="btn btn-primary" onclick="applySeller()">Apply</button></div>`);
  if(s.status!=='approved') return page(`<div style="${box}"><h3>${esc(s.shop)}</h3><p>${s.status==='pending'? 'Your application is waiting for admin approval.' : 'This seller account is blocked. Contact support.'}</p><button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="loadSeller()">↻ Check again</button></div>`);
  const tab = parseQuery().tab || 'orders';
  const mine = PRODUCTS.filter(p=>p.sellerId===user.id);
  const d = sellerData;
  const orders = d.orders.map(o=>`<div style="${box}">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;"><div><strong class="mono">${o.id}</strong> · ${fmt(o.amount)} · ${o.payment==='cod'?'COD':'PAID'}</div>
    ${o.stage===0? '<strong>Cancelled</strong>' : o.stage===7? '<strong style="color:var(--sage);">Delivered</strong>' : `<select class="sortsel" onchange="adminCall('/api/seller/orders/${o.id}','PATCH',{stage:Number(this.value)},'Status updated')">${STAGES.map((n,i)=>i+1>=o.stage? `<option value="${i+1}" ${o.stage===i+1?'selected':''}>${n}</option>`:'').join('')}</select>`}</div>
    ${o.address? `<p style="font-size:13px;margin-top:8px;">${esc(o.address.name)} · ${esc(o.address.phone)}<br>${esc(o.address.addr)}, ${esc(o.address.city)}, ${esc(o.address.state)} - ${esc(o.address.pin)}</p>`:''}
    ${o.items.map(i=>{ const c = i.customization; return `<div style="font-size:13px;margin-top:8px;border-top:1px solid var(--line);padding-top:8px;"><strong>${esc(i.name)} × ${i.qty}</strong>
      ${c? `<div>Name: ${esc(c.name)||'-'} · Message: ${esc(c.message)||'-'} · Size: ${esc(c.size)||'-'} · Colour: ${esc(c.color)||'-'}</div>${c.photo? `<a href="${esc(c.photo)}" download="${o.id}-photo.jpg" style="color:var(--garnet);font-weight:700;">⬇ Customer photo</a>`:''}`:''}</div>`; }).join('')}
  </div>`).join('') || '<p>No orders yet.</p>';
  const products = `${editing? ProductForm() : `<button class="btn btn-primary btn-sm" style="margin-bottom:14px;" onclick="editProduct('new')">+ Add Product</button>`}
    ${mine.map(p=>`<div style="${box}display:flex;align-items:center;gap:14px;padding:12px;"><img src="${p.img}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;"><div style="flex:1;font-size:13.5px;"><strong>${p.name}</strong><div>${fmt(p.price)} · stock ${p.stock}</div></div>
      <button class="btn btn-outline btn-sm" onclick="editProduct('${p.id}')">Edit</button><button class="btn btn-sm" style="color:var(--garnet);background:none;" onclick="deleteProduct('${p.id}')">Delete</button></div>`).join('') || (editing?'':'<p>Add your first product.</p>')}`;
  return page(`<p style="margin-bottom:12px;"><strong>${esc(s.shop)}</strong></p>
    <div class="mk-trust" style="margin:0 0 14px;"><span>Products: ${mine.length}</span><span>Orders: ${d.orders.length}</span><span>Delivered sales: ${fmt(d.delivered)}</span><span>Your earnings: ${fmt(d.earnings)} (after ${d.commission}% commission)</span></div>
    <div class="mk-filters"><button class="${tab==='orders'?'on':''}" onclick="go('#/seller?tab=orders')">Orders</button><button class="${tab==='products'?'on':''}" onclick="go('#/seller?tab=products')">My Products</button></div>
    ${tab==='products'? products : orders}`);
}

/* ---------------- install as an app ---------------- */
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault();
  if(document.querySelector('.mk-install')) return;
  const b = document.createElement('button');
  b.className = 'mk-install'; b.textContent = '📲 Install app';
  b.onclick = ()=>{ b.remove(); e.prompt(); };
  document.body.append(b);
});
window.addEventListener('appinstalled', ()=>document.querySelector('.mk-install')?.remove());
