/* Floating gift assistant. Lives outside #app so page re-renders don't reset it.
   All chat text is inserted with textContent (never innerHTML). */
(() => {
  const KEY = 'giftcraft_chat';
  let saved = { log: [], context: {} };
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || saved; } catch {}
  const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };

  const fab = button('gc-fab', '', () => toggle(true));
  fab.append(el('span', 'gc-fab-icon', '✨'), el('span', 'gc-fab-label', 'Chat with AI'));
  fab.setAttribute('aria-label', 'Open gift assistant');
  const panel = el('div', 'gc-chat'); panel.hidden = true;
  const head = el('div', 'gc-head');
  const title = el('div'); const mode = el('small', '', 'Online');
  title.className = 'gc-title';
  const name = el('div'); name.append(el('strong', '', 'GiftCraft AI'), mode);
  title.append(el('span', 'gc-avatar', '🎁'), name);
  const actions = el('div');
  actions.append(
    button('gc-x', '↺', () => { saved = { log: [], context: {} }; persist(); draw(); }),
    button('gc-x', '⛶', () => panel.classList.toggle('big')),
    button('gc-x', '✕', () => toggle(false)),
  );
  actions.children[0].title = 'New chat';
  head.append(title, actions);
  const body = el('div', 'gc-body'); body.setAttribute('aria-live', 'polite');
  const form = el('form', 'gc-form');
  const input = el('textarea'); input.rows = 1;
  input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
  input.oninput = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; }; input.placeholder = 'English / Tanglish / தமிழ்…'; input.maxLength = 4000;
  const sendBtn = el('button', 'gc-send', '➤'); sendBtn.type = 'submit'; sendBtn.title = 'Send';
  const mic = button('gc-mic', '🎤', listen); mic.title = 'Speak';
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  form.append(input, ...(Speech ? [mic] : []), sendBtn);
  form.onsubmit = (e) => { e.preventDefault(); if (busy) controller?.abort(); else send(input.value); };
  panel.append(head, body, form);
  document.body.append(fab, panel);

  function toggle(open) {
    panel.hidden = !open; fab.hidden = open;
    if (open) {
      draw(); input.focus();
      api('/api/chat/status').then((r) => { mode.textContent = r.provider === 'offline' ? 'Smart mode — add an AI key for full chat' : 'AI powered · ask anything'; }).catch(() => { mode.textContent = 'Offline'; });
    }
  }

  function listen() {
    const rec = new Speech(); rec.lang = 'en-IN';
    mic.classList.add('on');
    rec.onresult = (e) => { input.value = e.results[0][0].transcript; input.focus(); };
    rec.onend = () => mic.classList.remove('on');
    rec.start();
  }

  function useMessage(text) {
    const last = [...saved.log].reverse().find((m) => m.products?.some((id) => findProduct(id)?.customizable));
    const id = state.route.match(/#\/(?:customize|product)\/(p\d+)/)?.[1] || last?.products.find((i) => findProduct(i).customizable) || 'p1';
    const p = findProduct(id);
    if (!p.customizable) return toast('This product cannot be customized');
    if (state.currentProduct !== id) { state.currentProduct = id; state.customizer = newCustomizer(p); }
    state.customizer.message = text;
    toggle(false);
    if (state.route === `#/customize/${id}`) render(); else go(`#/customize/${id}`);
  }

  function inline(node, text) {
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) node.append(el('strong', '', part.slice(2, -2)));
      else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) node.append(el('code', '', part.slice(1, -1)));
      else if (part) node.append(part);
    });
    return node;
  }
  function markdown(node, text) {
    let list = null, code = null;
    text.replace(/\[\[[^\]]*(\]\]|$)/g, '').split('\n').forEach((line) => {
      if (line.trim().startsWith('```')) {
        if (code) code = null; else { const pre = el('pre'); code = el('code'); pre.append(code); node.append(pre); list = null; }
        return;
      }
      if (code) { code.append(line + '\n'); return; }
      const item = line.match(/^\s*(?:([-*•])|(\d+)\.)\s+(.*)/);
      if (item) {
        const tag = item[2] ? 'ol' : 'ul';
        if (!list || list.tagName.toLowerCase() !== tag) { list = el(tag); if (item[2]) list.start = +item[2]; node.append(list); }
        list.append(inline(el('li'), item[3]));
        return;
      }
      list = null;
      const heading = line.match(/^#{1,4}\s+(.*)/);
      if (line.trim()) node.append(inline(el(heading ? 'h4' : 'p'), heading ? heading[1] : line));
    });
    return node;
  }

  function productCard(id) {
    const p = findProduct(id); if (!p) return null;
    const card = el('div', 'gc-card');
    const img = el('img'); img.src = p.img; img.alt = p.name;
    const info = el('div');
    info.append(el('strong', '', p.name), el('span', '', `${fmt(p.price)} · ★ ${p.rating}`));
    const row = el('div', 'gc-row');
    row.append(button('gc-chip', 'View', () => { toggle(false); go(`#/product/${p.id}`); }),
      button('gc-chip', p.customizable ? 'Customize' : 'Add to cart', () => {
        if (p.customizable) { toggle(false); go(`#/customize/${p.id}`); } else quickAdd(p.id);
      }));
    info.append(row); card.append(img, info);
    return card;
  }

  function draw(typing) {
    body.replaceChildren();
    const log = saved.log.length ? saved.log : [{ role: 'bot', text: 'Vanakkam! 👋 English, Tanglish, தமிழ் — edhula venaalum pesalaam.', chips: ['Amma ku birthday gift', 'Gift under ₹500', 'Christmas gift ideas', 'Track my order'] }];
    if (!saved.log.length) {
      const hero = el('div', 'gc-hero');
      hero.append(el('span', 'gc-hero-icon', '🎁'), el('strong', '', 'Hi, naan GiftCraft AI'), el('span', '', 'Gift ideas, wishes, doubts — enna venum-naalum kelunga'));
      body.append(hero);
    }
    log.forEach((m, i) => {
      if (m.role === 'user') body.append(el('div', 'gc-msg user', m.text));
      else body.append(markdown(el('div', 'gc-msg bot'), m.text));
      if (m.role === 'bot' && saved.log.length) body.append(button('gc-copy', '⧉ Copy', () => navigator.clipboard?.writeText(m.text).then(() => toast('Copied'), () => toast('Could not copy'))));
      (m.products || []).forEach((id) => { const c = productCard(id); if (c) body.append(c); });
      (m.suggestions || []).forEach((s) => body.append(button('gc-suggest', `${s}  — use this`, () => useMessage(s))));
      if (m.link) body.append(button('gc-chip', `${m.link.label} →`, () => { toggle(false); go(m.link.href); }));
      if (i === log.length - 1 && m.chips?.length) {
        const row = el('div', 'gc-row'); m.chips.forEach((c) => row.append(button('gc-chip', c, () => send(c)))); body.append(row);
      }
    });
    if (typing) {
      const dots = el('div', 'gc-msg bot gc-typing'); dots.setAttribute('aria-label', 'typing');
      dots.append(el('i'), el('i'), el('i')); body.append(dots);
    }
    body.scrollTop = body.scrollHeight;
  }

  let busy = false, controller = null;
  async function send(raw) {
    const message = String(raw).trim();
    if (!message || busy) return;
    busy = true; controller = new AbortController(); sendBtn.textContent = '■'; sendBtn.title = 'Stop';
    input.value = ''; input.style.height = 'auto';
    const history = saved.log.slice(-20).map((m) => ({ role: m.role, text: m.text }));
    saved.log.push({ role: 'user', text: message }); draw(true);
    const session = saved;
    let text = '', live = null;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, context: session.context, stream: true }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Request failed');
      const reader = res.body.getReader(), decoder = new TextDecoder();
      let buffer = '', done = null;
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const lines = buffer.split('\n'); buffer = lines.pop();
        for (const line of lines) {
          const e = JSON.parse(line);
          if (e.type === 'done') { done = e; continue; }
          text += e.text;
          if (session !== saved) continue;
          if (!live?.isConnected) { body.querySelector('.gc-typing')?.remove(); live = el('div', 'gc-msg bot'); body.append(live); }
          const atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 60;
          live.replaceChildren(); markdown(live, text);
          if (atBottom) body.scrollTop = body.scrollHeight;
        }
      }
      if (!done) throw new Error('Connection lost');
      session.context = done.context;
      session.log.push({ role: 'bot', text: done.reply, products: done.products, suggestions: done.suggestions, chips: done.chips, link: done.link });
    } catch (e) {
      const note = e.name === 'AbortError' ? '⏹ Stopped' : `⚠️ ${e.message}`;
      session.log.push({ role: 'bot', text: text ? `${text}\n\n${note}` : note });
    }
    session.log = session.log.slice(-60);
    busy = false; sendBtn.textContent = '➤'; sendBtn.title = 'Send'; persist(); draw(); input.focus();
  }

  window.clearChat = () => { saved = { log: [], context: {} }; persist(); if (!panel.hidden) draw(); };
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
})();
