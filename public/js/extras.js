/* Forgot password, dark mode, recently viewed, pincode check, receipt and problem reports. */

/* ---------------- theme ---------------- */
function applyTheme(theme){ document.documentElement.dataset.theme = theme; }
function toggleTheme(){
  const next = document.documentElement.dataset.theme==='dark'? 'light' : 'dark';
  applyTheme(next);
  try{ localStorage.setItem('giftcraft_theme', next); }catch{}
}
(()=>{ let t = null; try{ t = localStorage.getItem('giftcraft_theme'); }catch{} applyTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches? 'dark':'light')); })();

/* ---------------- forgot password ---------------- */
let resetEmail = '';
function ForgotPage(){
  const card = body => `${Header()}<section class="auth-section"><div class="auth-card"><div class="auth-logo">🔑</div><h1>Reset Password</h1>${body}</div></section>${Footer()}`;
  if(!resetEmail) return card(`<p class="auth-subtitle">We will email you a 6-digit code</p>
    <div class="field"><span class="field-label">Email Address</span><input type="email" id="fpEmail"></div>
    <button class="btn btn-primary btn-block" onclick="sendCode()">Send Code</button>`);
  return card(`<p class="auth-subtitle">If ${esc(resetEmail)} has an account, a code is on its way</p>
    <div class="field"><span class="field-label">6-digit code</span><input type="text" id="fpCode" inputmode="numeric" maxlength="6"></div>
    <div class="field"><span class="field-label">New password</span><input type="password" id="fpPass"></div>
    <button class="btn btn-primary btn-block" onclick="resetPassword()">Change Password</button>
    <p class="auth-switch"><button onclick="resetEmail='';render();">Use another email</button></p>`);
}
async function sendCode(){
  const email = document.getElementById('fpEmail').value.trim();
  try{ await api('/api/auth/forgot','POST',{email}); resetEmail = email; render(); }
  catch(e){ toast(esc(e.message)); }
}
async function resetPassword(){
  try{
    await api('/api/auth/reset','POST',{email:resetEmail, code:document.getElementById('fpCode').value.trim(), password:document.getElementById('fpPass').value});
    resetEmail = ''; toast('Password changed. Please login ✅'); go('#/login');
  }catch(e){ toast(esc(e.message)); }
}

/* ---------------- recently viewed ---------------- */
function recentIds(){ try{ return JSON.parse(localStorage.getItem('giftcraft_recent')) || []; }catch{ return []; } }
function rememberViewed(id){ try{ localStorage.setItem('giftcraft_recent', JSON.stringify([id, ...recentIds().filter(x=>x!==id)].slice(0,10))); }catch{} }
function recentProducts(){ return recentIds().map(findProduct).filter(Boolean); }

/* ---------------- pincode: expected delivery date ---------------- */
let pincode = '';
const dayAfter = n => new Date(Date.now()+n*864e5).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
function PincodeCheck(){
  const ok = /^[1-9]\d{5}$/.test(pincode);
  return `<div style="display:flex;gap:8px;margin-top:12px;"><input type="text" id="pinCheck" inputmode="numeric" maxlength="6" placeholder="Enter pincode" value="${esc(pincode)}" style="flex:1;min-width:0;"><button class="btn btn-outline btn-sm" onclick="checkPin()">Check</button></div>
    ${ok? `<p style="margin-top:8px;font-weight:700;">📍 ${pincode}: Standard by ${dayAfter(6)} · Express by ${dayAfter(2)}</p>`:''}`;
}
function checkPin(){
  pincode = document.getElementById('pinCheck').value.trim();
  if(!/^[1-9]\d{5}$/.test(pincode)) toast('Enter a valid 6-digit pincode');
  else if(!state.address.pin) state.address.pin = pincode;
  render();
}

/* ---------------- receipt ---------------- */
function printReceipt(id){
  const o = state.orders.find(x=>x.id===id);
  if(!o) return;
  document.getElementById('receipt')?.remove();
  const div = document.createElement('div'); div.id = 'receipt';
  const row = (a,b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  div.innerHTML = `<h2>GiftCraft — Order Receipt</h2><p>Order ${o.id} · ${esc(o.date.slice(0,10))}</p>
    <p>${esc(o.address.name)}<br>${esc(o.address.addr)}, ${esc(o.address.city)}, ${esc(o.address.state)} - ${esc(o.address.pin)}<br>${esc(o.address.phone)}</p>
    <table>${o.items.map(i=>row(`${esc(i.name)} × ${i.qty}`, fmt(i.unit*i.qty))).join('')}
    ${row('Discount', '−'+fmt(o.discount||0))}${row('Delivery', fmt(o.deliveryFee||0))}${row('Tax', fmt(o.tax||0))}${row('<strong>Total</strong>', `<strong>${fmt(o.total)}</strong>`)}</table>
    <p>Payment: ${o.paymentStatus==='paid'?'Paid online':'Cash on Delivery'}. This is an order receipt, not a tax invoice.</p>`;
  document.body.append(div);
  window.print();
}

/* ---------------- report a problem ---------------- */
let returnInfo = null, returnsLoading = false;
async function loadReturns(){
  if(returnsLoading) return;
  returnsLoading = true;
  try{ returnInfo = await api('/api/returns'); }catch{ returnInfo = { returns:[] }; }
  returnsLoading = false; render();
}
window.addEventListener('hashchange', ()=>{ returnInfo = null; });
function ProblemBox(o){
  if(o.stage!==7) return '';
  if(!returnInfo){ loadReturns(); return ''; }
  const r = returnInfo.returns.find(x=>x.orderId===o.id);
  if(r) return `<p style="margin-top:12px;"><strong>Problem report: ${esc(r.status.toUpperCase())}</strong><br>${esc(r.reply)}</p>`;
  if(o.deliveredAt && Date.now()-o.deliveredAt > returnInfo.days*864e5) return '';
  return `<details style="margin-top:14px;"><summary style="cursor:pointer;font-weight:700;">⚠️ Report a problem</summary>
    <select id="rtReason" class="sortsel" style="margin:10px 0;">${['Damaged','Printed wrong','Wrong item','Missing item'].map(x=>`<option>${x}</option>`).join('')}</select>
    <textarea id="rtDetails" maxlength="500" placeholder="What is wrong?" style="width:100%;"></textarea>
    <input type="file" id="rtPhoto" accept="image/*" style="margin:8px 0;">
    <button class="btn btn-primary btn-sm" onclick="sendProblem('${o.id}')">Send</button></details>`;
}
async function sendProblem(id){
  try{
    const file = document.getElementById('rtPhoto').files[0];
    await api(`/api/orders/${id}/problem`,'POST',{ reason:document.getElementById('rtReason').value, details:document.getElementById('rtDetails').value, photo:file? await resizeImage(file) : null });
    toast('Sent. We will reply soon.'); returnInfo = null; render();
  }catch(e){ toast(esc(e.message)); }
}
function answerReturn(id,status){
  adminCall('/api/admin/returns/'+id,'PATCH',{status, reply:document.getElementById('reply_'+id).value},'Reply saved');
}

/* ---------------- email check at signup ---------------- */
const plainApi = api;
api = async function(path, method, body){
  const first = await plainApi(path, method, body);
  if(path!=='/api/auth/signup' || !first?.needCode) return first;
  return askCode(body.email, code => plainApi(path, method, { ...body, code }));
};
function askCode(email, submit){
  return new Promise((resolve, reject)=>{
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:600;background:rgba(0,0,0,.55);display:grid;place-items:center;padding:16px;';
    box.innerHTML = `<form style="background:#fff;color:#241A2E;border-radius:14px;padding:24px;width:100%;max-width:340px;text-align:center;">
      <h3 style="margin:0 0 8px;">Verify your email</h3><p style="font-size:14px;margin:0 0 14px;">We sent a 6-digit code to <strong>${esc(email)}</strong></p>
      <input inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="width:100%;font-size:24px;letter-spacing:8px;text-align:center;padding:10px;border:2px solid #ccc;border-radius:10px;background:#fff;color:#241A2E;">
      <p data-error style="color:#B00020;font-size:13px;min-height:18px;margin:8px 0;"></p>
      <button class="btn btn-primary btn-block">Verify</button>
      <button type="button" data-cancel style="background:none;margin-top:10px;color:#555;">Cancel</button></form>`;
    document.body.append(box);
    const input = box.querySelector('input'); input.focus();
    box.querySelector('[data-cancel]').onclick = ()=>{ box.remove(); reject(new Error('Signup cancelled')); };
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      try{ const result = await submit(input.value.trim()); box.remove(); resolve(result); }
      catch(err){ box.querySelector('[data-error]').textContent = err.message; }
    };
  });
}
