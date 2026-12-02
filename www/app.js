/* MindMapMate UI. User text is only ever written with textContent / canvas, never as HTML. */
(function () {
  'use strict';
  const C = window.MMCore;
  const VERSION = '2.4.0';
  const REPO = 'https://github.com/islamfatema/MindMapMate';
  const $app = document.getElementById('app');
  const $layers = document.getElementById('layers');
  const Cap = window.Capacitor;
  const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const plugins = (Cap && Cap.Plugins) || {};

  /* ---------- helpers ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k in e && !k.startsWith('aria')) e[k] = v;
      else e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
    return e;
  }
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'on';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.className = ''; }, 2600);
  }
  const settings = (() => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem('mm-settings')) || {}; } catch (e) { /* private mode */ }
    return s;
  })();
  function saveSettings() { try { localStorage.setItem('mm-settings', JSON.stringify(settings)); } catch (e) { /* ignore */ } }
  function applyTheme() {
    const t = ['dark', 'light', 'neon'].includes(settings.theme) ? settings.theme : 'dark';
    document.documentElement.dataset.theme = t;
    document.querySelector('meta[name=theme-color]').content = { dark: '#131a2c', light: '#ffffff', neon: '#111111' }[t];
    const bars = plugins.SystemBars;
    if (native && bars && bars.setStyle) Promise.resolve(bars.setStyle({ style: t === 'light' ? 'LIGHT' : 'DARK' })).catch(() => {});
    colors = null;
    draw();
  }

  /* ---------- storage ---------- */
  let dbp;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('mindmapmate', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('maps', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function store(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction('maps', mode);
      const rq = fn(tx.objectStore('maps'));
      tx.oncomplete = () => res(rq.result);
      tx.onerror = tx.onabort = () => rej(tx.error);
    });
  }
  const dbAll = () => store('readonly', (s) => s.getAll());
  const dbGet = (id) => store('readonly', (s) => s.get(id));
  const dbPut = (m) => store('readwrite', (s) => s.put(m));
  const dbDel = (id) => store('readwrite', (s) => s.delete(id));

  /* ---------- layers (dialogs and sheets) ---------- */
  const open = [];
  function sheet(title, body, foot, opts) {
    const prev = document.activeElement;
    const s = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'top' }, h('h3', {}, title), h('button', { class: 'icon', 'aria-label': 'Close', onclick: () => requestClose() }, '✕')),
      body, foot || null);
    body.classList.add('body');
    if (foot) foot.classList.add('foot');
    const layer = h('div', { class: 'layer', onclick: (e) => { if (e.target === layer && !(opts && opts.modal)) requestClose(); } }, s);
    const o = { layer, close() {
      const i = open.indexOf(o);
      if (i < 0) return;
      open.splice(i, 1);
      layer.remove();
      if (opts && opts.onclose) opts.onclose();
      if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    }, requestClose };
    function requestClose() { if (opts && opts.guard && !opts.guard()) return; o.close(); }
    open.push(o);
    $layers.append(layer);
    return o;
  }
  function ask(title, value, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      let result = null;
      const inp = opts.multi ? h('textarea', { value: value || '', placeholder: opts.placeholder || '', maxLength: opts.max || 4000 })
        : h('input', { type: 'text', value: value || '', placeholder: opts.placeholder || '', maxLength: 200 });
      const ok = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } result = v; s.close(); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (!opts.multi || e.ctrlKey) && !e.isComposing) { e.preventDefault(); ok(); } });
      const s = sheet(title, h('div', {}, inp, opts.hint ? h('p', { class: 'fine' }, opts.hint) : null),
        h('div', {}, h('button', { onclick: () => s.close() }, 'Cancel'), h('button', { class: 'primary', onclick: ok }, opts.ok || 'Save')),
        { onclose: () => resolve(result) });
      inp.focus();
      if (inp.select && value) inp.select();
    });
  }
  function confirmBox(title, text, ok) {
    return new Promise((resolve) => {
      let r = false;
      const s = sheet(title, h('div', {}, h('p', {}, text)),
        h('div', {}, h('button', { onclick: () => s.close() }, 'Cancel'), h('button', { class: 'danger', onclick: () => { r = true; s.close(); } }, ok)),
        { onclose: () => resolve(r) });
    });
  }
  function menu(title, items) {
    const body = h('div', { class: 'menu' });
    const s = sheet(title, body);
    items.filter(Boolean).forEach(([label, fn, cls]) => body.append(h('button', { class: cls || '', onclick: () => { s.close(); fn(); } }, label)));
  }

  /* ---------- files ---------- */
  const safeName = (t) => (t.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 60) || 'mindmap');
  function blobToBase64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.onerror = () => rej(r.error);
      r.readAsDataURL(blob);
    });
  }
  async function saveFile(name, blob) {
    try {
      if (native && plugins.Filesystem && plugins.Share) {
        const { uri } = await plugins.Filesystem.writeFile({ path: name, data: await blobToBase64(blob), directory: 'CACHE' });
        try { await plugins.Share.share({ title: name, files: [uri] }); } catch (e) { if (!/cancel/i.test(String(e && e.message))) throw e; }
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = h('a', { href: url, download: name });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast('Saved ' + name);
    } catch (e) { toast('Could not export the file'); }
  }
  function pickFile(accept, cb) {
    const i = h('input', { type: 'file', accept, hidden: true, onchange: () => { if (i.files[0]) cb(i.files[0]); i.remove(); }, oncancel: () => i.remove() });
    document.body.append(i);
    i.click();
  }
  async function shrinkImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const im = new Image();
      im.src = url;
      await im.decode();
      const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
      const cv = h('canvas', { width: Math.max(1, Math.round(im.naturalWidth * k)), height: Math.max(1, Math.round(im.naturalHeight * k)) });
      const g = cv.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(im, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/jpeg', 0.82);
    } finally { URL.revokeObjectURL(url); }
  }
  function importFile() {
    pickFile('.json,application/json,text/plain', async (f) => {
      try {
        if (f.size > 80e6) throw new Error('This file is too large');
        const text = await f.text();
        const list = C.parseBackup(text);
        for (const m of list) await dbPut(m);
        const extra = JSON.parse(text).health;
        if (extra) window.MMHealth.importData(extra);
        toast(list.length + (list.length === 1 ? ' map' : ' maps') + ' imported');
        showHome();
      } catch (e) { toast(e.message || 'Import failed'); }
    });
  }
  async function backupAll() {
    const maps = await dbAll();
    if (!maps.length && !window.MMHealth.hasData()) return toast('Nothing to back up yet');
    saveFile('MindMapMate-backup-' + C.localDate(new Date()) + '.json', new Blob([JSON.stringify({ app: 'MindMapMate', maps, health: window.MMHealth.data() })], { type: 'application/json' }));
  }

  /* ---------- AI (free public service, no key) ---------- */
  /* The free service allows about one answer every 45 seconds per connection, so wait and retry when it says so.
     ui.status(text) shows progress, ui.alive() is false once the user closed the dialog. */
  async function callAI(messages, ui) {
    const body = JSON.stringify({ messages });
    for (let attempt = 0; ; attempt++) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 60000);
      try {
        const r = await fetch('https://text.pollinations.ai/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: ctl.signal });
        if (!r.ok) {
          clearTimeout(timer);
          const limited = r.status === 402 || r.status === 429;
          if ((limited || r.status >= 500) && attempt < 2) {
            const said = limited && (await r.text().catch(() => '')).match(/wait (\d+) second/i);
            for (let left = said ? Math.min(Number(said[1]) + 2, 60) : limited ? 20 : 4; left > 0; left--) {
              ui.status('The free AI is busy. Trying again in ' + left + ' s…');
              await new Promise((ok) => setTimeout(ok, 1000));
              if (!ui.alive()) throw new Error('Cancelled');
            }
            ui.status('Thinking…');
            continue;
          }
          throw new Error(limited ? 'The free AI is busy. Please try again in a minute.' : r.status === 403 && !native ? 'The free AI works only in the Android app. You can still use “Paste a list”.' : 'The free AI is not available right now. You can still use “Paste a list”.');
        }
        const text = (await r.text()).replace(/\n-{3,}\s*\n[\s\S]*pollinations[\s\S]*$/i, '').trim();
        if (!text) throw new Error('The AI sent an empty answer. Please try again.');
        return text;
      } catch (e) {
        if (e.name === 'AbortError') throw new Error('The AI took too long. Please try again.');
        if (e instanceof TypeError) throw new Error(navigator.onLine === false ? 'You are offline. Everything except AI still works.' : 'Could not reach the AI service. Check your internet.');
        throw e;
      } finally { clearTimeout(timer); }
    }
  }
  async function aiAllowed() {
    if (settings.aiOk) return true;
    const ok = await confirmBox('Use the free AI?', 'What you type to the AI is sent over the internet to Pollinations.ai, a free public service. Do not send passwords or private details. Contacts, notes and photos in your maps are never sent. AI answers can be wrong.', 'Continue');
    if (ok) { settings.aiOk = true; saveSettings(); }
    return ok;
  }
  function busy(text) {
    const p = h('p', { class: 'fine' }, 'This usually takes 5 to 20 seconds. Please keep the app open.');
    const s = sheet(text, h('div', {}, p), h('div', {}, h('button', { onclick: () => s.close() }, 'Cancel')), { modal: true });
    s.ui = { status: (t) => { p.textContent = t; }, alive: () => open.includes(s) };
    return s;
  }
  function aiFailed(msg, retry) {
    const s = sheet('AI did not answer', h('div', {}, h('p', {}, msg), h('p', { class: 'fine' }, 'The free AI is shared by many people. Waiting a minute usually helps.' + (/Paste a list/.test(msg) ? '' : ' You can also use “Paste a list”.'))),
      h('div', {}, h('button', { onclick: () => s.close() }, 'Close'), h('button', { class: 'primary', onclick: () => { s.close(); retry(); } }, 'Try again')));
  }
  async function aiNewMap(again) {
    if (!(await aiAllowed())) return;
    const topic = typeof again === 'string' ? again : await ask('AI mind map', '', { placeholder: 'e.g. Start a home bakery', hint: 'Write any topic, in any language.', ok: 'Create' });
    if (!topic) return;
    const b = busy('✨ AI is drawing your map…');
    try {
      const txt = await callAI([{ role: 'system', content: 'You create mind maps. Reply with JSON only, no other text: {"title": string, "children": [{"title": string, "children": [{"title": string}]}]}. Use 5 to 7 main branches with 2 to 4 short sub-branches each. Titles have at most 6 words. Use the same language as the topic.' }, { role: 'user', content: 'Topic: ' + topic }], b.ui);
      if (!open.includes(b)) return;
      const j = C.extractJSON(txt);
      const items = Array.isArray(j) ? j : (j && j.children) || C.parseOutline(txt);
      const m = portrait(C.createMap(C.clean(j && j.title, 200) || topic));
      if (!C.addTree(m, m.root, items)) throw new Error('The AI answer could not be used.');
      await dbPut(m);
      b.close();
      openMap(m.id);
    } catch (e) { if (open.includes(b)) { b.close(); aiFailed(e.message, () => aiNewMap(topic)); } }
  }
  async function aiExpand(id) {
    if (!(await aiAllowed())) return;
    const m = map, n = m.nodes[id];
    if (!n) return;
    const path = [];
    for (let x = n; x; x = m.nodes[x.parent]) path.unshift(x.title);
    const b = busy('✨ Finding ideas…');
    try {
      const msgs = [{ role: 'system', content: 'You suggest sub-topics for a mind map node. Reply with a JSON array of 4 to 6 short strings (at most 7 words each) and no other text. Use the same language as the node.' }, { role: 'user', content: 'Path: ' + path.join(' > ') + '\nAlready there: ' + n.children.map((c) => m.nodes[c].title).join('; ') }];
      const txt = await callAI(msgs, b.ui);
      if (!open.includes(b) || map !== m || !m.nodes[id]) return;
      const usable = (t) => { const j = C.extractJSON(t); const x = Array.isArray(j) ? j : (j && j.children) || C.parseOutline(t); return x && x.length ? x : null; };
      let items = usable(txt);
      if (!items) items = usable(await callAI(msgs, b.ui));
      if (!open.includes(b) || map !== m || !m.nodes[id]) return;
      let added = 0;
      change(() => { added = C.addTree(m, id, items); });
      b.close();
      if (added) toast(added + ' ideas added');
      else aiFailed('The AI answer could not be used.', () => aiExpand(id));
    } catch (e) { if (open.includes(b)) { b.close(); aiFailed(e.message, () => aiExpand(id)); } }
  }
  async function pasteList() {
    const v = await ask('Paste a list', '', { multi: true, placeholder: 'My topic\n- First idea\n  - Detail\n- Second idea', hint: 'Paste a bulleted list from your notes, ChatGPT, Claude or Gemini. It becomes a mind map.', ok: 'Create', max: 20000 });
    if (!v) return;
    const { title, items } = C.parseDocument(v);
    const m = portrait(C.createMap(title || 'My list'));
    C.addTree(m, m.root, items);
    if (await put(m)) openMap(m.id);
  }
  const chats = {};
  async function chat() {
    if (!(await aiAllowed())) return;
    const key = map ? map.id : 'home';
    const log = chats[key] || (chats[key] = []);
    const box = h('div', { class: 'chat' });
    const inp = h('input', { type: 'text', placeholder: 'Ask AI anything…', maxLength: 2000 });
    const ctx = h('input', { type: 'checkbox' });
    const target = map;
    const bubble = (m) => {
      const e = h('div', { class: 'msg' + (m.role === 'user' ? ' me' : '') }, m.content.replace(/\*\*(.+?)\*\*/g, '$1'));
      if (m.role === 'assistant' && target && map === target) {
        const items = C.parseOutline(m.content);
        if (items.length) e.append(h('button', { onclick: () => {
          const id = sel && target.nodes[sel] ? sel : target.root;
          change(() => C.addTree(target, id, items));
          toast('Added to “' + target.nodes[id].title + '”');
        } }, '➕ Add list to map'));
      }
      return e;
    };
    const hello = h('div', { class: 'msg' }, 'Hello! I am MindMapMate AI. Ask me to brainstorm, explain, plan or write something.');
    box.append(hello, ...log.map(bubble));
    let waiting = false;
    const send = async () => {
      const q = inp.value.trim();
      if (!q || waiting) return;
      waiting = true;
      inp.value = '';
      const mine = { role: 'user', content: q };
      log.push(mine);
      box.append(bubble(mine));
      const wait = h('div', { class: 'msg' }, 'Thinking…');
      box.append(wait);
      wait.scrollIntoView({ block: 'end' });
      let sys = 'You are MindMapMate AI, a friendly assistant inside a mind map app. Answer clearly and briefly in the language of the user. Use "- " bullet lists when listing ideas.';
      if (target && ctx.checked) sys += '\nThe user is working on this mind map:\n' + C.outline(target, false).slice(0, 6000);
      try {
        const a = { role: 'assistant', content: await callAI([{ role: 'system', content: sys }, ...log.slice(-9)], { status: (t) => { wait.textContent = t; }, alive: () => wait.isConnected }) };
        log.push(a);
        const e = bubble(a);
        wait.replaceWith(e);
        e.scrollIntoView({ block: 'nearest' });
      } catch (e) {
        log.splice(log.indexOf(mine), 1);
        wait.textContent = e.message;
        if (!inp.value) inp.value = q;
      }
      waiting = false;
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) send(); });
    sheet('🤖 MindMapMate AI', h('div', {}, box, target ? h('label', { class: 'check fine' }, ctx, 'Let AI read this map’s titles') : null),
      h('div', {}, inp, h('button', { class: 'primary', style: 'flex:0 0 76px', onclick: send }, 'Ask')));
    inp.focus();
    box.lastChild.scrollIntoView({ block: 'end' });
  }

  /* ---------- home ---------- */
  let clock, inHealth = false;
  async function showHealth() {
    await flush();
    map = null; sel = null; cv = null; inHealth = true;
    clearInterval(clock);
    window.MMHealth.show();
  }
  async function showHome() {
    await flush();
    map = null; sel = null; cv = null; inHealth = false;
    clearInterval(clock);
    const now = h('span');
    const tick = () => { now.textContent = '📅 ' + new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + '  ⏰ ' + new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); };
    tick();
    clock = setInterval(tick, 5000);
    const weather = h('button', { onclick: () => getWeather(weather, false) }, (settings.wx && settings.wx.text) || '🌤️ Weather');
    const pin = h('button', { hidden: true, onclick: pinWidget }, '📌 Weather on home screen');
    if (native && plugins.Place && plugins.Place.widgetState) plugins.Place.widgetState().then((w) => { pin.hidden = w.added || !w.canPin; }).catch(() => {});
    const grid = h('div', { class: 'maps' });
    const search = h('input', { type: 'search', placeholder: '🔍 Search all maps', 'aria-label': 'Search all maps', oninput: () => fill() });
    let maps = [];
    const fill = () => {
      const q = search.value.trim().toLowerCase();
      const hit = (m) => !q || Object.values(m.nodes).some((n) => (n.title + '\n' + n.note + '\n' + n.contacts.map((c) => c.name + ' ' + c.phone).join(' ')).toLowerCase().includes(q));
      const shown = maps.filter(hit);
      grid.replaceChildren(...shown.map((m) => {
        const s = C.stats(m);
        return h('div', { class: 'mapcard' },
          h('button', { class: 'open', onclick: () => openMap(m.id) }, h('b', {}, C.mapTitle(m)),
            h('small', {}, s.nodes + (s.nodes === 1 ? ' idea' : ' ideas') + (s.done ? ' · ' + s.done + ' done' : '') + ' · ' + new Date(m.updated).toLocaleDateString()),
            h('div', { class: 'bar' }, h('i', { style: 'width:' + (s.nodes ? Math.round(s.done / s.nodes * 100) : 0) + '%' }))),
          h('button', { class: 'icon', 'aria-label': 'Options for ' + C.mapTitle(m), onclick: () => mapMenu(m) }, '⋮'));
      }));
      if (!shown.length) grid.replaceChildren(h('div', { class: 'empty' }, q ? 'Nothing found.' : 'No maps yet. Create one, use a template, or let AI draw one for you.'));
    };
    $app.replaceChildren(
      h('header', {}, h('h1', {}, 'MindMapMate 🧠💼'),
        h('button', { class: 'icon', 'aria-label': 'AI chat', onclick: chat }, '🤖'),
        h('button', { class: 'icon', 'aria-label': 'Settings', onclick: showSettings }, '⚙️')),
      h('div', { class: 'home' }, h('div', { class: 'inner' },
        h('div', { class: 'widgets' }, now, weather, pin),
        h('div', { class: 'actions' },
          h('button', { class: 'primary', onclick: newMap }, '➕ New map'),
          h('button', { onclick: () => aiNewMap() }, '✨ AI mind map'),
          h('button', { onclick: pasteList }, '📋 Paste a list'),
          h('button', { onclick: importFile }, '📂 Import')),
        h('button', { class: 'wide', onclick: () => directions('') }, '🧭 Directions: walk, bus or car'),
        h('button', { class: 'wide', onclick: showHealth }, '👟 Steps and calories'),
        h('h2', {}, 'Templates'),
        h('div', { class: 'chips' }, C.TEMPLATES.map((t) => h('button', { onclick: async () => { const m = portrait(C.fromTemplate(t)); if (await put(m)) openMap(m.id); } }, t.icon + ' ' + t.name))),
        h('h2', {}, 'My maps'), search, h('div', { style: 'height:12px' }), grid,
        h('p', { class: 'credit' }, 'Free, no ads, no account. Made by Fatema Islam'))));
    getWeather(weather, true);
    try { maps = (await dbAll()).sort((a, b) => b.updated - a.updated); } catch (e) { toast('Storage is not available in this browser mode'); }
    fill();
  }
  /* A tall phone screen fits a one-sided map at a much more readable size. */
  function portrait(m) { if (window.innerWidth < window.innerHeight) m.layout = 'right'; return m; }
  async function put(m) {
    try { await dbPut(m); return true; } catch (e) { toast('Could not save. Your device storage may be full.'); return false; }
  }
  async function newMap() {
    const t = await ask('New mind map', '', { placeholder: 'Central topic', ok: 'Create' });
    if (!t) return;
    const m = portrait(C.createMap(t));
    if (await put(m)) openMap(m.id);
  }
  function mapMenu(m) {
    menu(C.mapTitle(m), [
      ['📄 Duplicate', async () => {
        const c = C.sanitizeMap(m);
        c.nodes[c.root].title = (C.mapTitle(m) + ' (copy)').slice(0, 200);
        if (await put(c)) showHome();
      }],
      ['💾 Back up this map', () => saveFile(safeName(C.mapTitle(m)) + '.json', new Blob([JSON.stringify(m)], { type: 'application/json' }))],
      ['🗑️ Delete', async () => {
        if (!(await confirmBox('Delete map?', '“' + C.mapTitle(m) + '” will be deleted from this device. This cannot be undone.', 'Delete'))) return;
        await dbDel(m.id);
        showHome();
      }, 'danger']
    ]);
  }
  /* Weather shows by itself on the home screen. Android asks for location once; after that it is automatic. */
  const WX = { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌦️', 61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️', 71: '🌨️', 73: '🌨️', 75: '❄️', 77: '🌨️', 80: '🌦️', 81: '🌧️', 82: '⛈️', 85: '🌨️', 86: '❄️', 95: '⛈️', 96: '⛈️', 99: '⛈️' };
  function position(ask) {
    if (native && plugins.Place) return plugins.Place.locate({ ask }).catch((e) => { throw new Error(String(e && e.message) || 'timeout'); });
    return new Promise((ok, no) => {
      if (!navigator.geolocation) return no(new Error('off'));
      navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude }),
        (e) => no(new Error(e.code === 1 ? 'denied' : 'timeout')), { timeout: 15000, maximumAge: 1800000 });
    });
  }
  async function getWeather(btn, auto) {
    const w = settings.wx;
    /* On the web a fresh reading is reused; on Android it is refreshed quietly so the home screen widget follows you. */
    if (auto && w && Date.now() - w.t < 20 * 60000 && !native) { btn.textContent = w.text; return; }
    if (auto && w) btn.textContent = w.text;
    /* Ask for permission by itself only the first time; later a tap asks again. */
    const ask = !auto || !settings.wxAsked;
    if (auto && !ask && settings.wxDenied) { btn.textContent = '🌤️ Tap for weather'; return; }
    if (!w || !auto) btn.textContent = '🌤️ Finding weather…';
    if (ask) { settings.wxAsked = true; saveSettings(); }
    try {
      const p = await position(ask);
      settings.wxDenied = false;
      const lat = Number(p.lat).toFixed(2), lon = Number(p.lon).toFixed(2);
      const [wx, pl] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`).then((r) => r.json()),
        fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&limit=1`).then((r) => r.json()).catch(() => null)
      ]);
      const c = wx.current.temperature_2m;
      if (!Number.isFinite(c)) throw new Error('offline');
      const pr = pl && pl.features && pl.features[0] && pl.features[0].properties;
      const place = pr ? pr.city || pr.town || pr.village || pr.district || pr.county || pr.state || '' : '';
      const text = `${WX[wx.current.weather_code] || '🌡️'} ${Math.round(c)}°C / ${Math.round(c * 9 / 5 + 32)}°F` + (place ? ' · ' + place : '');
      settings.wx = { text, t: Date.now() };
      if (native && plugins.Place && plugins.Place.widget) plugins.Place.widget({ temp: c, code: wx.current.weather_code, name: place }).catch(() => {});
      saveSettings();
      if (btn.isConnected) btn.textContent = text;
    } catch (e) {
      const m = e.message;
      if (m === 'denied') { settings.wxDenied = true; saveSettings(); }
      if (!btn.isConnected) return;
      if (w && auto) return;
      btn.textContent = m === 'denied' ? '🌤️ Tap to allow location' : m === 'off' ? '🌤️ Turn on location, then tap' : '🌤️ No weather, tap to retry';
      if (!auto && m === 'denied') toast('Allow location for MindMapMate in the phone settings to see the weather');
    }
  }
  async function pinWidget() {
    try {
      const r = await plugins.Place.pinWidget();
      if (!r.asked) throw new Error('no');
      toast('Tap “Add” to put the weather on your home screen');
      setTimeout(() => { if (!map && !inHealth && !open.length) showHome(); }, 5000);
    } catch (e) { toast('Hold an empty spot on your home screen, tap Widgets, then find MindMapMate'); }
  }
  function showSettings() {
    const th = h('select', { onchange: () => { settings.theme = th.value; saveSettings(); applyTheme(); } },
      ...[['dark', '🌌 Dark'], ['light', '☀️ Light'], ['neon', '⚡ Neon']].map(([v, l]) => h('option', { value: v, selected: (settings.theme || 'dark') === v }, l)));
    sheet('Settings', h('div', { class: 'menu' },
      h('label', { class: 'f' }, 'Theme'), th,
      native && plugins.Place && plugins.Place.pinWidget ? h('button', { onclick: pinWidget }, '📌 Put the weather on my home screen') : null,
      h('label', { class: 'f' }, 'Your data'),
      h('button', { onclick: backupAll }, '💾 Back up maps and steps'),
      h('button', { onclick: () => { open.slice().forEach((o) => o.close()); importFile(); } }, '📂 Import a backup'),
      h('p', { class: 'fine' }, 'Maps and steps are saved only on this device. Make a backup before you uninstall the app or clear its data.'),
      h('label', { class: 'f' }, 'Privacy'),
      h('p', { class: 'fine' }, 'No account, no ads, no tracking. Internet is used only for AI (Pollinations.ai), address suggestions (Photon by Komoot) and weather (Open-Meteo, with the town name from Photon). Weather uses your location rounded to about 1 km.'),
      h('label', { class: 'f' }, 'About'),
      h('p', { class: 'fine' }, 'MindMapMate ' + VERSION + ', designed and developed by Fatema Islam. ', h('a', { href: 'https://github.com/islamfatema', target: '_blank', rel: 'noopener' }, 'GitHub'), ' · ', h('a', { href: REPO, target: '_blank', rel: 'noopener' }, 'Source code'))));
  }

  /* ---------- editor state ---------- */
  let map = null, sel = null, lay = null, cv = null, view = { x: 0, y: 0, k: 1 }, mode = 'map';
  let undo = [], redo = [], saveTimer = null, dirty = false;
  const imgs = {};
  function imgEl(id) {
    const src = map && map.images[id];
    if (!src) return null;
    if (!imgs[id]) {
      const im = new Image();
      im.onload = () => { relayout(); };
      im.src = src;
      imgs[id] = im;
    }
    return imgs[id].complete && imgs[id].naturalWidth ? imgs[id] : null;
  }
  const meas = document.createElement('canvas').getContext('2d');
  const mcache = new Map();
  function measure(t, font) {
    const k = font + '|' + t;
    if (!mcache.has(k)) { if (mcache.size > 8000) mcache.clear(); meas.font = font; mcache.set(k, meas.measureText(t).width); }
    return mcache.get(k);
  }
  const snap = () => JSON.stringify({ nodes: map.nodes, root: map.root, layout: map.layout });
  function change(fn) {
    const before = snap();
    fn();
    if (snap() === before) return;
    undo.push(before);
    if (undo.length > 60) undo.shift();
    redo = [];
    touched();
  }
  function touched() {
    map.updated = Date.now();
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 300);
    if (sel && !map.nodes[sel]) sel = null;
    refresh();
  }
  async function flush() {
    clearTimeout(saveTimer);
    if (!map || !dirty) return;
    dirty = false;
    try { await dbPut(map); } catch (e) { dirty = true; toast('Could not save. Your device storage may be full.'); }
  }
  function step(from, to) {
    if (!from.length) return;
    to.push(snap());
    Object.assign(map, JSON.parse(from.pop()));
    touched();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);

  async function openMap(id) {
    await flush();
    clearInterval(clock);
    const m = await dbGet(id);
    if (!m) return showHome();
    map = m; sel = null; undo = []; redo = []; mode = 'map'; dirty = false;
    C.pruneImages(map);
    for (const k of Object.keys(imgs)) delete imgs[k];
    renderEditor();
    fit();
  }
  let ui = {};
  function renderEditor() {
    cv = h('canvas', { 'aria-label': 'Mind map. Use the list view for a text version.' });
    ui = {
      title: h('h1', {}),
      undo: h('button', { class: 'icon', 'aria-label': 'Undo', onclick: () => step(undo, redo) }, '↩️'),
      redo: h('button', { class: 'icon', 'aria-label': 'Redo', onclick: () => step(redo, undo) }, '↪️'),
      mode: h('button', { class: 'icon', onclick: () => { mode = mode === 'map' ? 'list' : 'map'; refresh(); } }),
      hint: h('div', { class: 'hint' }, 'Tap an idea to select it, double tap to edit, hold and drag to move it.'),
      list: h('div', { class: 'list' }),
      tools: h('nav', { class: 'tools', 'aria-label': 'Idea tools' }),
      float: h('div', { class: 'float' },
        h('button', { 'aria-label': 'Zoom in', onclick: () => zoomBy(1.25) }, '+'),
        h('button', { 'aria-label': 'Zoom out', onclick: () => zoomBy(0.8) }, '−'),
        h('button', { 'aria-label': 'Fit map to screen', onclick: fit }, '⛶'))
    };
    $app.replaceChildren(
      h('header', {}, h('button', { class: 'icon', 'aria-label': 'Back to all maps', onclick: showHome }, '←'), ui.title, ui.undo, ui.redo, ui.mode,
        h('button', { class: 'icon', 'aria-label': 'Map menu', onclick: editorMenu }, '⋮')),
      h('div', { class: 'stage' }, cv, ui.hint, ui.float, ui.list), ui.tools);
    bindCanvas();
    refresh();
  }
  function refresh() {
    if (!cv || !map) return;
    ui.title.textContent = C.mapTitle(map);
    ui.undo.disabled = !undo.length;
    ui.redo.disabled = !redo.length;
    ui.mode.textContent = mode === 'map' ? '📋' : '🧠';
    ui.mode.setAttribute('aria-label', mode === 'map' ? 'Show as list' : 'Show as map');
    ui.list.hidden = mode === 'map';
    ui.float.hidden = cv.hidden = mode !== 'map';
    ui.hint.hidden = mode !== 'map' || Object.keys(map.nodes).length > 6;
    renderTools();
    if (mode === 'list') renderList();
    relayout();
  }
  function renderTools() {
    const n = sel && map.nodes[sel];
    const t = (icon, label, fn, dis) => h('button', { onclick: fn, disabled: !!dis }, h('span', {}, icon), label);
    const keep = ui.tools.scrollLeft;
    if (!n) ui.tools.replaceChildren(t('➕', 'Add idea', () => addIdeas(map.root)), t('✨', 'AI ideas', () => aiExpand(map.root)), t('🤖', 'Ask AI', chat), t('📤', 'Export', exportMenu));
    else {
      const root = n.id === map.root;
      ui.tools.replaceChildren(...[
        t('➕', 'Add idea', () => addIdeas(n.id)),
        t('✏️', 'Edit', () => editNode(n.id)),
        t('✨', 'AI ideas', () => aiExpand(n.id)),
        !root && t(n.done ? '↺' : '✅', n.done ? 'Not done' : 'Done', () => change(() => { n.done = !n.done; })),
        !root && t('🗑️', 'Delete', () => delNode(n.id)),
        !root && t('↔️', 'Beside', () => addIdeas(n.id, true)),
        !root && n.children.length > 0 && t(n.collapsed ? '📂' : '📁', n.collapsed ? 'Open' : 'Fold', () => change(() => { n.collapsed = !n.collapsed; })),
        !root && t('⬆️', 'Up', () => change(() => C.moveNode(map, n.id, -1))),
        !root && t('⬇️', 'Down', () => change(() => C.moveNode(map, n.id, 1)))
      ].filter(Boolean));
    }
    ui.tools.scrollLeft = keep;
  }
  async function addIdeas(id, beside) {
    const m = map;
    const v = await ask(beside ? 'Add beside “' + m.nodes[id].title + '”' : 'Add under “' + m.nodes[id].title + '”', '', { multi: true, placeholder: 'One idea per line', hint: 'Write several lines to add several ideas at once.', ok: 'Add' });
    if (!v || map !== m || !m.nodes[id]) return;
    const lines = v.split('\n').map((l) => C.clean(l, 200)).filter(Boolean);
    let last = null;
    change(() => {
      let at = id;
      for (const l of lines) {
        const n = beside ? C.addSibling(m, at, l) : C.addChild(m, id, l);
        if (!n) { toast('This map is full (2000 ideas)'); break; }
        last = n;
        at = n.id;
      }
    });
    if (last) { sel = lines.length === 1 || beside ? last.id : id; refresh(); if (Object.keys(map.nodes).length <= 15) fit(); else reveal(last.id); }
  }
  function delNode(id) {
    const n = map.nodes[id];
    if (!n || !n.parent) return;
    const count = C.descendants(map, id).length;
    const p = n.parent;
    change(() => C.removeNode(map, id));
    sel = p;
    refresh();
    toast(count ? 'Deleted with ' + count + ' inside. Tap ↩️ to undo.' : 'Deleted. Tap ↩️ to undo.');
  }
  function editorMenu() {
    menu(C.mapTitle(map), [
      ['✏️ Rename map', async () => { const m = map, v = await ask('Rename map', C.mapTitle(m)); if (v && map === m) change(() => { m.nodes[m.root].title = v; }); }],
      ['🤖 Ask AI', chat],
      ['🧭 Layout: ' + { both: 'both sides', right: 'to the right', down: 'top to bottom' }[map.layout], () => menu('Layout', [['both', '↔️ Both sides'], ['right', '➡️ To the right'], ['down', '⬇️ Top to bottom']].map(([v, l]) => [l, () => { change(() => { map.layout = v; }); fit(); }]))],
      ['📂 Open all branches', () => change(() => { Object.values(map.nodes).forEach((n) => { n.collapsed = false; }); })],
      ['📁 Fold all branches', () => { change(() => { Object.values(map.nodes).forEach((n) => { if (n.parent && n.children.length) n.collapsed = true; }); }); fit(); }],
      ['📤 Export and share', exportMenu],
      ['⚙️ Settings', showSettings]
    ]);
  }
  /* toDataURL instead of toBlob: Android WebView can delay toBlob by many seconds. */
  function exportImage(type, done) {
    toast('Preparing…');
    setTimeout(() => {
      try {
        const c = exportCanvas();
        const raw = atob(c.toDataURL(type, 0.92).split(',')[1]);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        done(new Blob([bytes], { type }), c);
      } catch (e) { toast('Could not export the image'); }
    }, 50);
  }
  function exportMenu() {
    const name = safeName(C.mapTitle(map));
    menu('Export and share', [
      ['🖼️ Image (PNG)', () => { exportImage('image/png', (b) => saveFile(name + '.png', b)); }],
      ['📕 PDF', () => { exportImage('image/jpeg', async (b, c) => {
        saveFile(name + '.pdf', new Blob([C.jpegToPdf(new Uint8Array(await b.arrayBuffer()), c.width, c.height)], { type: 'application/pdf' }));
      }); }],
      ['📝 Text outline (includes notes and contacts)', () => saveFile(name + '.md', new Blob([C.outline(map, true)], { type: 'text/markdown' }))],
      ['💾 Backup file (JSON)', () => saveFile(name + '.json', new Blob([JSON.stringify(map)], { type: 'application/json' }))]
    ]);
  }

  /* ---------- list view ---------- */
  function renderList() {
    const s = C.stats(map);
    const keep = ui.list.scrollTop;
    const rows = [];
    const walk = (id, d) => {
      const n = map.nodes[id];
      const root = id === map.root;
      const src = n.img && map.images[n.img];
      rows.push(h('div', { class: 'item' + (n.done ? ' done' : ''), style: 'margin-left:' + Math.min(d, 6) * 16 + 'px;border-left-color:' + ((lay && lay.boxes[id] && lay.boxes[id].color) || n.color || 'var(--accent)') },
        root ? null : h('input', { type: 'checkbox', checked: n.done, 'aria-label': 'Done: ' + n.title, onchange: () => change(() => { n.done = !n.done; }) }),
        h('div', { class: 'txt', role: 'button', tabIndex: 0, style: root ? 'padding-left:10px' : '', onclick: () => editNode(id), onkeydown: (e) => { if (e.key === 'Enter') editNode(id); } },
          h('span', { class: 't', style: root ? 'font-weight:700' : '' }, n.title || 'Untitled'),
          C.metaLine(n) ? h('small', {}, C.metaLine(n)) : null,
          n.place ? h('small', {}, '🧭 ' + n.place) : null,
          n.note ? h('div', { class: 'note' }, n.note) : null,
          src ? h('img', { src, alt: '' }) : null)));
      n.children.forEach((c) => walk(c, d + 1));
    };
    walk(map.root, 0);
    const chip = (t) => h('span', {}, t);
    ui.list.replaceChildren(h('div', { class: 'inner' },
      h('div', { class: 'summary' }, chip('🧠 ' + s.nodes + (s.nodes === 1 ? ' idea' : ' ideas')), chip('✅ ' + s.done + ' done'), s.budget ? chip('💰 ' + C.money(s.budget)) : null, s.high ? chip('🔴 ' + s.high + ' high priority') : null, s.overdue ? chip('⏰ ' + s.overdue + ' overdue') : null), rows));
    ui.list.scrollTop = keep;
  }

  /* ---------- addresses and directions ---------- */
  /* Address suggestions from Photon (OpenStreetMap), for any country. onPick(props, streetLine, fullLabel). */
  function suggest(input, onPick) {
    const box = h('div', { class: 'ac', hidden: true });
    let timer, tok = 0;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim(), mine = ++tok;
      if (q.length < 4) { box.hidden = true; return; }
      timer = setTimeout(async () => {
        try {
          const d = await (await fetch('https://photon.komoot.io/api/?limit=5&q=' + encodeURIComponent(q))).json();
          if (mine !== tok) return;
          const list = (d.features || []).map((x) => x.properties || {});
          box.replaceChildren(...list.map((p) => {
            const city = p.city || p.town || p.district || '';
            let line = [p.housenumber, p.street || p.name].filter(Boolean).join(' ');
            /* Keep a house or flat number the user typed when the service does not know it. */
            const typed = q.match(/^\s*((?:house|flat|apt|unit|road|h-)?\s*#?\d+[a-z]?)\b/i);
            if (!p.housenumber && typed && !line.startsWith(typed[1])) line = typed[1].trim() + ' ' + line;
            const label = [p.street && p.name && p.name !== p.street ? p.name : '', line, city, p.state, p.postcode, p.country].filter(Boolean).join(', ');
            return h('button', { onclick: () => { box.hidden = true; onPick(p, line, label); } }, label);
          }));
          box.hidden = !list.length;
        } catch (e) { box.hidden = true; }
      }, 500);
    });
    return box;
  }
  function directions(dest) {
    const inp = h('input', { type: 'text', value: dest || '', maxLength: 300, placeholder: 'Address or place, any country', 'aria-label': 'Where to?' });
    const sug = suggest(inp, (p, line, label) => { inp.value = label; });
    const go = (how) => {
      const v = inp.value.trim();
      if (!v) { toast('Please write where you want to go'); inp.focus(); return; }
      settings.lastPlace = v.slice(0, 300);
      saveSettings();
      const a = h('a', { href: C.directionsUrl(v, how), target: '_blank', rel: 'noopener' });
      document.body.append(a);
      a.click();
      a.remove();
    };
    const last = !dest && settings.lastPlace ? settings.lastPlace : '';
    sheet('🧭 Directions', h('div', {},
      h('label', { class: 'f' }, 'Where to?'), inp, sug,
      last ? h('button', { class: 'chip', onclick: (e) => { inp.value = last; e.currentTarget.remove(); } }, '🕘 ' + last) : null,
      h('div', { class: 'modes' },
        h('button', { onclick: () => go('walk') }, h('span', {}, '🚶'), 'Walk'),
        h('button', { onclick: () => go('bus') }, h('span', {}, '🚌'), 'Bus / train'),
        h('button', { onclick: () => go('car') }, h('span', {}, '🚗'), 'Car'),
        h('button', { onclick: () => go('bike') }, h('span', {}, '🚲'), 'Bike')),
      h('p', { class: 'fine' }, 'Type the address in any language. You do not have to pick a suggestion: Google Maps finds the place and shows the route from where you are now. Tap 🎤 on the keyboard to say it. Bus and train routes exist only where the city shares them with Google.')));
    if (!dest) inp.focus();
  }

  /* ---------- idea editor ---------- */
  function editNode(id) {
    const m = map, n = m.nodes[id];
    if (!n) return;
    const title = h('input', { type: 'text', value: n.title, maxLength: 200 });
    const date = h('input', { type: 'date', value: n.date });
    const prio = h('select', {}, ...[['', 'None'], ['low', '🟢 Low'], ['medium', '🟠 Medium'], ['high', '🔴 High']].map(([v, l]) => h('option', { value: v, selected: n.priority === v }, l)));
    const budget = h('input', { type: 'number', inputMode: 'decimal', min: '0', step: 'any', value: n.budget, placeholder: '0' });
    const zip = h('input', { type: 'text', value: n.zip, maxLength: 20, placeholder: 'e.g. 11432' });
    const place = h('input', { type: 'text', value: n.place || '', maxLength: 300, placeholder: 'Address or place, any country' });
    const placeSug = suggest(place, (p, line, label) => { place.value = label; });
    const note = h('textarea', { value: n.note, maxLength: 20000, placeholder: 'Notes, tasks, strategy…' });
    let color = n.color, pic = n.img ? m.images[n.img] : '', picNew = false;
    const colors = h('div', { class: 'colors' });
    const drawColors = () => colors.replaceChildren(
      h('button', { 'aria-label': 'Automatic color', 'aria-pressed': String(!color), onclick: () => { color = ''; drawColors(); } }, 'A'),
      ...C.PALETTE.map((c, i) => h('button', { style: 'background:' + c, 'aria-label': 'Color ' + (i + 1), 'aria-pressed': String(color === c), onclick: () => { color = c; drawColors(); } })));
    drawColors();
    const pics = h('div');
    const drawPic = () => pics.replaceChildren(...[pic && h('img', { class: 'preview', src: pic, alt: 'Attached photo' }), h('div', { class: 'row' },
      h('button', { onclick: () => pickFile('image/*', async (f) => { try { pic = await shrinkImage(f); picNew = true; drawPic(); } catch (e) { toast('This image could not be opened'); } }) }, pic ? '📁 Change photo' : '📁 Add photo'),
      pic ? h('button', { class: 'danger', onclick: () => { pic = ''; picNew = true; drawPic(); } }, 'Remove') : null)].filter(Boolean));
    drawPic();
    const people = h('div');
    const rows = [];
    const addPerson = (c) => {
      c = c || {};
      const f = (k, ph, type) => h('input', { type: type || 'text', value: c[k] || '', placeholder: ph, 'aria-label': ph, maxLength: 300 });
      const r = { name: f('name', 'Name'), phone: f('phone', 'Phone', 'tel'), address: f('address', 'Address'), city: f('city', 'City'), state: f('state', 'State'), zip: f('zip', 'Zip code') };
      const sug = suggest(r.address, (p, line) => {
        r.address.value = line;
        r.city.value = p.city || p.town || p.district || ''; r.state.value = p.state || ''; r.zip.value = p.postcode || '';
      });
      const links = h('div', { class: 'row' });
      const tel = (c.phone || '').replace(/[^\d+]/g, '');
      if (tel) links.append(h('a', { href: 'tel:' + tel }, '📞 Call'));
      const adr = [c.address, c.city, c.state, c.zip].filter(Boolean).join(', ');
      if (adr) links.append(h('button', { onclick: () => directions(adr) }, '🧭 Directions'));
      const el = h('div', { class: 'contact' }, h('div', { class: 'g2' }, r.name, r.phone), r.address, sug, h('div', { class: 'g2' }, r.city, r.state), h('div', { class: 'g2' }, r.zip,
        h('button', { class: 'danger', onclick: () => { rows.splice(rows.indexOf(r), 1); el.remove(); } }, 'Remove')), links);
      rows.push(r);
      people.append(el);
    };
    n.contacts.forEach(addPerson);
    const save = () => {
      const t = C.clean(title.value, 200);
      if (!t) { toast('Please write a title'); title.focus(); return; }
      const b = budget.value.trim();
      if (budget.validity.badInput || (b && !(Number(b) >= 0))) { toast('Budget must be a positive number'); budget.focus(); return; }
      if (m.nodes[id] && map === m) change(() => {
        const x = m.nodes[id];
        let img = x.img;
        if (picNew) { img = ''; if (pic) { img = C.uid(); m.images[img] = pic; } }
        Object.assign(x, { title: t, date: date.value, priority: prio.value, budget: b ? String(Number(b)) : '', zip: C.clean(zip.value, 20), place: C.clean(place.value, 300), note: C.clean(note.value, 20000, true), color, img,
          contacts: rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, e]) => [k, C.clean(e.value, 300)]))).filter((c) => Object.values(c).some(Boolean)) });
      });
      s.close();
    };
    const s = sheet('Edit idea', h('div', {},
      h('label', { class: 'f' }, 'Title'), title,
      h('div', { class: 'g2' },
        h('div', {}, h('label', { class: 'f' }, 'Target date'), date), h('div', {}, h('label', { class: 'f' }, 'Priority'), prio),
        h('div', {}, h('label', { class: 'f' }, 'Budget ($)'), budget), h('div', {}, h('label', { class: 'f' }, 'Zip code'), zip)),
      h('label', { class: 'f' }, 'Place'), place, placeSug,
      h('button', { style: 'margin-top:8px', onclick: () => directions(place.value.trim()) }, '🧭 Directions'),
      h('label', { class: 'f' }, 'Notes'), note,
      h('label', { class: 'f' }, 'Color'), colors,
      h('label', { class: 'f' }, 'Photo'), pics,
      h('label', { class: 'f' }, 'People and contacts'), people, h('button', { onclick: () => addPerson() }, '➕ Add person')),
      h('div', {}, h('button', { onclick: () => s.close() }, 'Cancel'), h('button', { class: 'primary', onclick: save }, 'Save')));
  }

  /* ---------- canvas ---------- */
  let colors = null, drag = null, raf = 0;
  function pal() {
    if (!colors) {
      const g = getComputedStyle(document.documentElement);
      const v = (k) => g.getPropertyValue(k).trim();
      colors = { bg: v('--bg'), card: v('--card'), text: v('--text'), muted: v('--muted'), accent: v('--accent') };
    }
    return colors;
  }
  function relayout() {
    if (!map) return;
    lay = C.layout(map, measure, (id) => { const im = imgEl(id); return im && { w: im.naturalWidth, h: im.naturalHeight }; });
    draw();
  }
  function rr(g, x, y, w, hh, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r);
    g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function paint(g, full) {
    const p = pal();
    g.lineCap = 'round';
    for (const id of lay.order) {
      const n = map.nodes[id];
      if (!n.parent) continue;
      const a = lay.boxes[n.parent], b = lay.boxes[id];
      g.strokeStyle = b.color;
      g.lineWidth = n.parent === map.root ? 3 : 2;
      g.beginPath();
      if (lay.down) {
        const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y, my = (y1 + y2) / 2;
        g.moveTo(x1, y1); g.bezierCurveTo(x1, my, x2, my, x2, y2);
      } else {
        const x1 = b.dir > 0 ? a.x + a.w : a.x, x2 = b.dir > 0 ? b.x : b.x + b.w, y1 = a.y + a.h / 2, y2 = b.y + b.h / 2, mx = (x1 + x2) / 2;
        g.moveTo(x1, y1); g.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      }
      g.stroke();
    }
    for (const id of lay.order) {
      const n = map.nodes[id], b = lay.boxes[id], root = id === map.root;
      g.save();
      if (n.done && !root) g.globalAlpha = 0.6;
      rr(g, b.x, b.y, b.w, b.h, root ? 20 : 12);
      if (root) {
        if (n.color) g.fillStyle = n.color;
        else { const gr = g.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#e879f9'); g.fillStyle = gr; }
        g.fill();
      } else {
        g.fillStyle = p.card; g.fill();
        g.strokeStyle = b.color; g.lineWidth = 2; g.stroke();
      }
      if (!full && (id === sel || (drag && drag.over === id))) {
        rr(g, b.x - 4, b.y - 4, b.w + 8, b.h + 8, root ? 24 : 16);
        g.strokeStyle = drag && drag.over === id ? '#34d399' : p.accent; g.lineWidth = 3; g.stroke();
      }
      let y = b.y + b.py;
      if (b.im) {
        const im = imgEl(n.img);
        if (im) g.drawImage(im, b.x + (b.w - b.im.w) / 2, y, b.im.w, b.im.h);
        y += b.im.h + 8;
      }
      g.fillStyle = root ? '#04121d' : p.text;
      g.font = b.font; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const l of b.lines) { g.fillText(l, b.x + b.w / 2, y + b.lh / 2); y += b.lh; }
      if (b.meta) { g.font = '12px sans-serif'; g.fillStyle = root ? '#04121d' : p.muted; g.fillText(b.meta, b.x + b.w / 2, y + 11); }
      g.restore();
      if (n.collapsed && n.children.length && !root) {
        const c = foldSpot(b);
        g.beginPath(); g.arc(c.x, c.y, 12, 0, 7); g.fillStyle = b.color; g.fill();
        g.fillStyle = '#04121d'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(C.descendants(map, id).length), c.x, c.y);
      }
    }
  }
  const foldSpot = (b) => (lay.down ? { x: b.x + b.w / 2, y: b.y + b.h + 14 } : { x: b.dir > 0 ? b.x + b.w + 14 : b.x - 14, y: b.y + b.h / 2 });
  function draw() {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; drawNow(); });
  }
  function drawNow() {
    if (!cv || !map || !lay || cv.hidden) return;
    const d = window.devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight;
    if (!w || !hh) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(hh * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(d * view.k, 0, 0, d * view.k, d * view.x, d * view.y);
    paint(g, false);
    if (drag && drag.node) {
      const n = map.nodes[drag.node], b = lay.boxes[drag.node];
      g.globalAlpha = 0.85;
      rr(g, drag.wx - b.w / 2, drag.wy - b.h / 2, b.w, b.h, 12);
      g.fillStyle = b.color; g.fill();
      g.fillStyle = '#04121d'; g.font = b.font; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(b.lines[0], drag.wx, drag.wy);
      g.globalAlpha = 1;
    }
  }
  function exportCanvas() {
    const b = lay.bounds, pad = 40, foot = 30;
    const w = b.x1 - b.x0 + pad * 2, hh = b.y1 - b.y0 + pad * 2 + foot;
    /* Phones refuse very large canvases, so stay under about 16 megapixels. */
    const k = Math.min(2, 8000 / w, 8000 / hh, Math.sqrt(16e6 / (w * hh)));
    const c = h('canvas', { width: Math.ceil(w * k), height: Math.ceil(hh * k) });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = pal().bg;
    g.fillRect(0, 0, c.width, c.height);
    g.setTransform(k, 0, 0, k, (pad - b.x0) * k, (pad - b.y0) * k);
    paint(g, true);
    g.font = '12px sans-serif'; g.fillStyle = pal().muted; g.textAlign = 'right';
    g.fillText('Made with MindMapMate', b.x1 + pad - 12, b.y1 + pad + foot - 14);
    return c;
  }
  function fit() {
    if (!cv || !lay) return;
    const go = () => {
      if (!cv) return;
      const w = cv.clientWidth, hh = cv.clientHeight, b = lay.bounds;
      if (!w || !hh) return;
      const k = Math.max(0.2, Math.min(1.2, (w - 40) / (b.x1 - b.x0), (hh - 60) / (b.y1 - b.y0)));
      view = { k, x: w / 2 - k * (b.x0 + b.x1) / 2, y: hh / 2 - k * (b.y0 + b.y1) / 2 };
      draw();
    };
    go();
    requestAnimationFrame(go);
  }
  function zoomAt(px, py, f) {
    const k = Math.max(0.15, Math.min(3, view.k * f));
    view.x = px - (px - view.x) * k / view.k;
    view.y = py - (py - view.y) * k / view.k;
    view.k = k;
    draw();
  }
  function zoomBy(f) { zoomAt(cv.clientWidth / 2, cv.clientHeight / 2, f); }
  function reveal(id) {
    const b = lay && lay.boxes[id];
    if (!b || !cv || cv.hidden) return;
    const pad = 24, x0 = b.x * view.k + view.x, y0 = b.y * view.k + view.y, x1 = x0 + b.w * view.k, y1 = y0 + b.h * view.k;
    if (x0 < pad) view.x += pad - x0; else if (x1 > cv.clientWidth - pad) view.x -= x1 - cv.clientWidth + pad;
    if (y0 < pad) view.y += pad - y0; else if (y1 > cv.clientHeight - pad) view.y -= y1 - cv.clientHeight + pad;
    draw();
  }
  function hit(px, py) {
    const x = (px - view.x) / view.k, y = (py - view.y) / view.k;
    for (let i = lay.order.length - 1; i >= 0; i--) {
      const id = lay.order[i], b = lay.boxes[id], n = map.nodes[id];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return { id };
      if (n.collapsed && n.children.length && id !== map.root) { const c = foldSpot(b); if (Math.hypot(x - c.x, y - c.y) < 18) return { id, fold: true }; }
    }
    return null;
  }
  function bindCanvas() {
    const pts = new Map();
    let start = null, pinch = null, hold = 0, lastTap = { t: 0, id: null };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const beginDrag = (id, p) => {
      if (id === map.root || !map.nodes[id]) return;
      drag = { node: id, over: null, wx: (p.x - view.x) / view.k, wy: (p.y - view.y) / view.k, bad: new Set([id, ...C.descendants(map, id)]) };
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) { /* unsupported */ } }
      draw();
    };
    cv.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ }
      const p = pos(e);
      pts.set(e.pointerId, p);
      clearTimeout(hold);
      if (pts.size === 1) {
        start = { ...p, vx: view.x, vy: view.y, hit: hit(p.x, p.y), moved: false };
        if (start.hit && !start.hit.fold) hold = setTimeout(() => { if (start && !start.moved) { start.moved = true; beginDrag(start.hit.id, p); } }, 380);
      } else if (pts.size === 2) {
        drag = null; start = null;
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const p = pos(e);
      pts.set(e.pointerId, p);
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        view.x += x - pinch.x; view.y += y - pinch.y;
        zoomAt(x, y, d / (pinch.d || 1));
        pinch = { d, x, y };
        return;
      }
      if (drag) {
        drag.wx = (p.x - view.x) / view.k; drag.wy = (p.y - view.y) / view.k;
        const t = hit(p.x, p.y);
        drag.over = t && !drag.bad.has(t.id) ? t.id : null;
        draw();
        return;
      }
      if (!start) return;
      if (!start.moved && Math.hypot(p.x - start.x, p.y - start.y) < 8) return;
      if (!start.moved) {
        start.moved = true;
        clearTimeout(hold);
        if (e.pointerType === 'mouse' && start.hit && start.hit.id !== map.root) { beginDrag(start.hit.id, p); return; }
      }
      view.x = start.vx + p.x - start.x; view.y = start.vy + p.y - start.y;
      draw();
    });
    const end = (e) => {
      if (!pts.delete(e.pointerId)) return;
      clearTimeout(hold);
      if (drag) {
        const d = drag;
        drag = null;
        if (d.over && e.type === 'pointerup') { sel = d.node; change(() => C.reparent(map, d.node, d.over)); }
        draw();
      } else if (start && !start.moved && e.type === 'pointerup') {
        const t = start.hit;
        if (t && t.fold) change(() => { map.nodes[t.id].collapsed = false; });
        else {
          const now = Date.now();
          sel = t ? t.id : null;
          refresh();
          if (t && lastTap.id === t.id && now - lastTap.t < 380) { lastTap = { t: 0, id: null }; editNode(t.id); }
          else lastTap = { t: now, id: t && t.id };
        }
      }
      if (pts.size < 2) pinch = null;
      start = null;
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const p = pos(e);
      if (e.ctrlKey || !e.shiftKey) zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0015)); else { view.x -= e.deltaY; draw(); }
    }, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    new ResizeObserver(draw).observe(cv);
  }

  /* ---------- keyboard and back button ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open.length) { open[open.length - 1].requestClose(); return; }
    if (open.length || !map || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); step(undo, redo); return; }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); step(redo, undo); return; }
    if (!sel || e.target.tagName === 'BUTTON') return;
    if (e.key === 'Tab' || e.key === 'Insert') { e.preventDefault(); addIdeas(sel); }
    else if (e.key === 'Enter') { e.preventDefault(); if (sel === map.root) addIdeas(sel); else addIdeas(sel, true); }
    else if (e.key === 'F2') { e.preventDefault(); editNode(sel); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delNode(sel); }
  });
  function back() {
    if (open.length) open[open.length - 1].requestClose();
    else if (map && mode === 'list') { mode = 'map'; refresh(); }
    else if (map && sel) { sel = null; refresh(); }
    else if (map || inHealth) showHome();
    else return false;
    return true;
  }
  if (native && plugins.App && plugins.App.addListener) {
    plugins.App.addListener('backButton', async () => { if (!back()) { await flush(); plugins.App.exitApp(); } });
  } else if (!native) {
    history.replaceState({ mm: 0 }, '');
    history.pushState({ mm: 1 }, '');
    window.addEventListener('popstate', () => { if (back()) history.pushState({ mm: 1 }, ''); else history.back(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  window.MM = { h, sheet, confirmBox, toast, saveFile, showHome, native, plugins, $app };
  applyTheme();
  showHome();
})();
