/* Admin panel: orders, products, coupons, customers, messages. The server checks admin rights on every call. */
let adminData = null, adminLoading = false, editing = null;
async function loadAdmin(){
  if(adminLoading) return;
  adminLoading = true;
  try{ await refreshStore(); adminData = await api('/api/admin/summary'); adminData.returns = (await api('/api/admin/returns')).returns; render(); }
  catch(e){ toast(esc(e.message)); }
  finally{ adminLoading = false; }
}
async function adminCall(path, method, body, done){
  try{ await api(path, method, body); toast(done); editing = null; }
  catch(e){ toast(esc(e.message)); }
  await reloadDashboard();
}
function setStage(id, stage){
  if(Number(stage)===0 && !confirm(`Cancel order ${id}?`)) return render();
  adminCall('/api/admin/orders/'+id, 'PATCH', {stage:Number(stage)}, 'Order updated');
}
// The product form is shared by the admin and seller dashboards.
const onSellerPage = () => state.route.startsWith('#/seller');
const productApi = () => onSellerPage()? '/api/seller/products' : '/api/admin/products';
const reloadDashboard = () => onSellerPage()? loadSeller() : loadAdmin();
function editProduct(id){ editing = id; render(); window.scrollTo(0,0); }
function deleteProduct(id){
  if(confirm(`Remove "${findProduct(id).name}" from the store?`)) adminCall(productApi()+'/'+id, 'DELETE', undefined, 'Product removed');
}
function resizeImage(file){
  return new Promise((ok,no)=>{
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = ()=>{
      const k = Math.min(1, 900/Math.max(img.width,img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg',0.85));
    };
    img.onerror = ()=>no(new Error('Could not read that image'));
    img.src = url;
  });
}
async function submitProduct(event){
  event.preventDefault();
  const f = event.target, body = Object.fromEntries(new FormData(f));
  body.customizable = f.customizable.checked;
  delete body.photo;
  try{ if(f.photo.files[0]) body.image = await resizeImage(f.photo.files[0]); }
  catch(e){ toast(esc(e.message)); return; }
  try{
    await api(productApi()+(editing==='new'?'':'/'+editing), editing==='new'?'POST':'PUT', body);
    toast('Product saved'); editing = null; await reloadDashboard();
  }catch(e){ toast(esc(e.message)); }
}
function submitCoupon(event){
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.target));
  body.firstOrder = event.target.firstOrder.checked;
  adminCall('/api/admin/coupons', 'POST', body, 'Coupon saved');
}

function ProductForm(){
  const p = editing==='new'? { stock:10, customizable:true, colors:[], sizes:[], recipients:[], occasion:[] } : findProduct(editing);
  if(!p) return '';
  const input = (name,label,value,type='text',full) => `<div class="field ${full?'full':''}"><span class="field-label">${label}</span><input type="${type}" name="${name}" value="${esc(value??'')}"></div>`;
  return `<form id="productForm" onsubmit="submitProduct(event)" style="${box}">
    <h4 style="margin-bottom:12px;">${editing==='new'?'Add Product':'Edit Product'}</h4>
    <div class="form-grid">
      ${input('name','Name',p.name)}${input('cat','Category',p.cat)}${input('price','Price (₹)',p.price,'number')}${input('was','Old price (optional)',p.was,'number')}
      ${input('stock','Stock',p.stock,'number')}
      <div class="field"><span class="field-label">Photo ${p.img?'(leave empty to keep)':''}</span><input type="file" name="photo" accept="image/*"></div>
      <div class="field full"><span class="field-label">Description</span><textarea name="desc">${esc(p.desc)}</textarea></div>
      ${input('occasion','Occasions (birthday, anniversary…)',p.occasion.join(', '))}${input('recipients','For (mom, dad, friend…)',p.recipients.join(', '))}
      ${input('colors','Colours (#ffffff, #A8233B)',p.colors.join(', '))}${input('sizes','Sizes (S, M, L)',p.sizes.join(', '))}
    </div>
    <label class="filt-opt"><input type="checkbox" name="customizable" ${p.customizable?'checked':''}> Customer can add photo / name</label>
    <div style="display:flex;gap:10px;margin-top:12px;"><button class="btn btn-primary btn-sm">Save</button><button type="button" class="btn btn-outline btn-sm" onclick="editing=null;render();">Cancel</button></div>
  </form>`;
}
function AdminOrder(o){
  const a = o.address;
  return `<div style="${box}">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;">
      <div><strong class="mono">${o.id}</strong> · ${fmt(o.total)} · <span style="color:var(--sage);font-weight:700;">${esc(o.paymentStatus.toUpperCase())}</span></div>
      ${o.stage===0? '<strong>Cancelled</strong>' : `<select class="sortsel" onchange="setStage('${o.id}',this.value)">${STAGES.map((n,i)=>`<option value="${i+1}" ${o.stage===i+1?'selected':''}>${n}</option>`).join('')}<option value="0">Cancel order</option></select>`}
    </div>
    <p style="font-size:13px;margin-top:8px;">${esc(a.name)} · ${esc(a.phone)}<br>${esc(a.addr)}, ${esc(a.city)}, ${esc(a.state)} - ${esc(a.pin)}</p>
    ${o.items.map(i=>{ const c = i.customization; return `<div style="font-size:13px;margin-top:8px;border-top:1px solid var(--line);padding-top:8px;">
      <strong>${esc(i.name)} × ${i.qty}</strong>
      ${c? `<div>Name: ${esc(c.name)||'-'} · Message: ${esc(c.message)||'-'} · Size: ${esc(c.size)||'-'} · Colour: ${esc(c.color)||'-'} · Font: ${esc(c.font)} · Text: ${esc(c.position)}</div>
      ${c.photo? `<a href="${esc(c.photo)}" download="${o.id}-photo.jpg" style="color:var(--garnet);font-weight:700;">⬇ Download customer photo</a>`:''}`:''}
    </div>`; }).join('')}
  </div>`;
}
function AdminPage(){
  if(!getCurrentUser()?.isAdmin){
    return `${Header()}<div class="wrap page-hero" style="padding:80px 32px;"><h1 style="font-size:30px;">Admin only</h1><p style="margin:12px 0 20px;">Login with the admin account to view this page.</p><a class="btn btn-primary" href="#/login">Login</a></div>${Footer()}`;
  }
  if(!adminData){ loadAdmin(); return `${Header()}<div class="wrap page-hero"><p>Loading…</p></div>`; }
  const tab = parseQuery().tab || 'dashboard';
  const d = adminData;
  const tabs = [['dashboard','Dashboard'],['orders','Orders'],['returns','Problems'],['products','Products'],['sellers','Sellers'],['coupons','Coupons'],['customers','Customers'],['messages','Messages']];
  const views = {
    dashboard: () => {
      const low = PRODUCTS.filter(p=>p.stock<=5);
      return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;">
      ${[['Total Sales',fmt(d.revenue)],['Orders',d.orders],['Customers',d.customers],['Open Orders',d.pending]].map(([l,v])=>`<div style="${box}"><div style="font-size:12px;color:var(--ink-soft);text-transform:uppercase;">${l}</div><div style="font-size:26px;font-weight:800;font-family:'Fraunces',serif;">${v}</div></div>`).join('')}
      </div><div style="${box}"><h4>Low stock</h4>${low.map(p=>`<p>${p.name} — <strong>${p.stock}</strong> left</p>`).join('') || '<p>All products have enough stock.</p>'}</div>`;
    },
    sellers: () => d.sellers.map(s=>`<div style="${box}display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <div><strong>${esc(s.shop)}</strong> · ${esc(s.status.toUpperCase())}<p>${esc(s.email)} · ${esc(s.phone)}</p></div>
      <div style="display:flex;gap:8px;">${s.status!=='approved'? `<button class="btn btn-primary btn-sm" onclick="adminCall('/api/admin/sellers/${s.id}','PATCH',{status:'approved'},'Seller approved')">Approve</button>`:''}
      ${s.status!=='blocked'? `<button class="btn btn-outline btn-sm" onclick="adminCall('/api/admin/sellers/${s.id}','PATCH',{status:'blocked'},'Seller blocked')">Block</button>`:''}</div></div>`).join('') || '<p>No seller applications yet.</p>',
    returns: () => d.returns.map(r=>`<div style="${box}"><strong class="mono">${r.orderId}</strong> · ${esc(r.reason)} · <strong>${esc(r.status.toUpperCase())}</strong><p>${esc(r.email)}</p><p>${esc(r.details)}</p>
      ${r.photo? `<img src="${esc(r.photo)}" alt="Customer photo" style="max-width:180px;border-radius:8px;margin-top:8px;">`:''}
      ${r.status==='requested'? `<input type="text" id="reply_${r.orderId}" placeholder="Message to customer" style="width:100%;margin:10px 0;">
      <button class="btn btn-primary btn-sm" onclick="answerReturn('${r.orderId}','approved')">Approve</button> <button class="btn btn-outline btn-sm" onclick="answerReturn('${r.orderId}','rejected')">Reject</button>` : `<p>Reply: ${esc(r.reply)||'-'}</p>`}</div>`).join('') || '<p>No problems reported.</p>',
    orders: () => d.orderList.map(AdminOrder).join('') || '<p>No orders yet.</p>',
    products: () => `${editing? ProductForm() : `<button class="btn btn-primary btn-sm" style="margin-bottom:14px;" onclick="editProduct('new')">+ Add Product</button>`}
      ${PRODUCTS.map(p=>`<div style="${box}display:flex;align-items:center;gap:14px;padding:12px;">
        <img src="${p.img}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;">
        <div style="flex:1;font-size:13.5px;"><strong>${p.name}</strong><div>${fmt(p.price)} · stock ${p.stock} · ${p.seller}</div></div>
        <button class="btn btn-outline btn-sm" onclick="editProduct('${p.id}')">Edit</button>
        <button class="btn btn-sm" style="color:var(--garnet);background:none;" onclick="deleteProduct('${p.id}')">Delete</button></div>`).join('')}`,
    coupons: () => `<form onsubmit="submitCoupon(event)" style="${box}"><div class="form-grid">
        <div class="field"><span class="field-label">Code</span><input type="text" name="code" required></div>
        <div class="field"><span class="field-label">Type</span><select name="type" class="sortsel"><option value="percent">Percent off</option><option value="flat">₹ off</option><option value="freeship">Free delivery</option></select></div>
        <div class="field"><span class="field-label">Value</span><input type="number" name="value"></div>
        <div class="field"><span class="field-label">Minimum order ₹</span><input type="number" name="minTotal"></div></div>
        <label class="filt-opt"><input type="checkbox" name="firstOrder"> First order only</label><button class="btn btn-primary btn-sm">Save Coupon</button></form>
      ${d.coupons.map(c=>`<div style="${box}display:flex;justify-content:space-between;gap:10px;"><span><strong>${esc(c.code)}</strong> — ${esc(c.description)}</span><button class="btn btn-sm" style="color:var(--garnet);background:none;" onclick="adminCall('/api/admin/coupons/${esc(c.code)}','DELETE',undefined,'Coupon removed')">Delete</button></div>`).join('')}`,
    customers: () => d.customerList.map(c=>`<p><strong>${esc(c.name)}</strong> · ${esc(c.email)} · ${esc(c.phone||'-')}</p>`).join('') || '<p>No customers yet.</p>',
    messages: () => d.messages.map(m=>`<div style="${box}"><strong>${esc(m.subject||'(no subject)')}</strong><p>${esc(m.name)} · ${esc(m.email)}</p><p>${esc(m.message)}</p></div>`).join('') || '<p>No messages yet.</p>',
  };
  return `${Header()}
  <div class="wrap page-hero"><h1 style="font-size:30px;">Admin</h1></div>
  <section class="wrap" style="padding-top:10px;"><div class="acc-layout">
    <div class="acc-tabs">${tabs.map(([k,l])=>`<a class="acc-tab ${tab===k?'active':''}" href="#/admin?tab=${k}">${l}</a>`).join('')}<button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="loadAdmin()">↻ Refresh</button></div>
    <div>${(views[tab]||views.dashboard)()}</div>
  </div></section>
  ${Footer()}`;
}
