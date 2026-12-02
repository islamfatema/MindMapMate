/* MindMapMate core: pure logic with no DOM access, so it can be unit tested in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MMCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PRIORITIES = ['', 'low', 'medium', 'high'];
  const LAYOUTS = ['both', 'right', 'down'];
  const PALETTE = ['#38bdf8', '#a855f7', '#f472b6', '#fb923c', '#facc15', '#34d399', '#60a5fa', '#f87171'];
  const MAX_NODES = 2000;

  let seq = 0;
  function uid() {
    seq = (seq + 1) % 46656;
    return Date.now().toString(36) + seq.toString(36).padStart(3, '0') + Math.random().toString(36).slice(2, 7);
  }

  function makeNode(title, parent) {
    return { id: uid(), parent: parent || null, children: [], title: title || '', note: '', date: '', priority: '',
      budget: '', zip: '', place: '', contacts: [], img: '', color: '', done: false, collapsed: false };
  }

  function createMap(title) {
    const root = makeNode(title || 'My mind map');
    const now = Date.now();
    return { id: uid(), version: 1, created: now, updated: now, layout: 'both', root: root.id, nodes: { [root.id]: root }, images: {} };
  }

  const mapTitle = (m) => m.nodes[m.root].title || 'Untitled map';

  function addChild(m, parentId, title) {
    const p = m.nodes[parentId];
    if (!p || Object.keys(m.nodes).length >= MAX_NODES) return null;
    const n = makeNode(title, parentId);
    m.nodes[n.id] = n;
    p.children.push(n.id);
    p.collapsed = false;
    return n;
  }

  function addSibling(m, id, title) {
    const n = m.nodes[id];
    if (!n || !n.parent) return null;
    const s = addChild(m, n.parent, title);
    if (!s) return null;
    const kids = m.nodes[n.parent].children;
    kids.pop();
    kids.splice(kids.indexOf(id) + 1, 0, s.id);
    return s;
  }

  function descendants(m, id) {
    const out = [];
    const stack = [...m.nodes[id].children];
    while (stack.length) {
      const c = stack.pop();
      out.push(c);
      stack.push(...m.nodes[c].children);
    }
    return out;
  }

  function removeNode(m, id) {
    const n = m.nodes[id];
    if (!n || !n.parent) return false;
    const gone = [id, ...descendants(m, id)];
    const kids = m.nodes[n.parent].children;
    kids.splice(kids.indexOf(id), 1);
    gone.forEach((g) => delete m.nodes[g]);
    return true;
  }

  function reparent(m, id, newParent) {
    const n = m.nodes[id];
    if (!n || !n.parent || !m.nodes[newParent] || id === newParent || n.parent === newParent) return false;
    if (descendants(m, id).includes(newParent)) return false;
    const old = m.nodes[n.parent].children;
    old.splice(old.indexOf(id), 1);
    n.parent = newParent;
    m.nodes[newParent].children.push(id);
    m.nodes[newParent].collapsed = false;
    return true;
  }

  function moveNode(m, id, delta) {
    const n = m.nodes[id];
    if (!n || !n.parent) return false;
    const kids = m.nodes[n.parent].children;
    const i = kids.indexOf(id);
    const j = i + delta;
    if (j < 0 || j >= kids.length) return false;
    kids.splice(i, 1);
    kids.splice(j, 0, id);
    return true;
  }

  function clean(v, max, multi) {
    if (typeof v === 'number') v = String(v);
    if (typeof v !== 'string') return '';
    v = v.replace(multi ? /[\u0000-\u0008\u000b-\u001f]/g : /[\u0000-\u001f]+/g, multi ? '' : ' ');
    return v.trim().slice(0, max);
  }

  /* Adds [{title, note, children}] (from the AI or a template) under a node. */
  function addTree(m, parentId, items, depth) {
    let added = 0;
    if ((depth || 0) > 6 || !Array.isArray(items)) return 0;
    for (const raw of items.slice(0, 60)) {
      const it = typeof raw === 'string' ? { title: raw } : raw;
      const title = it && typeof it === 'object' ? clean(it.title || it.name || it.text, 200) : '';
      if (!title) continue;
      const n = addChild(m, parentId, title);
      if (!n) break;
      n.note = clean(it.note, 5000, true);
      added += 1 + addTree(m, n.id, it.children, (depth || 0) + 1);
    }
    return added;
  }

  const IMG_RE = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

  /* Rebuilds an untrusted (imported) map from scratch: known fields only, no orphans, no cycles. */
  function sanitizeMap(src) {
    if (!src || typeof src !== 'object' || !src.nodes || typeof src.nodes !== 'object') throw new Error('Not a MindMapMate file');
    const own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
    const srcRoot = own(src.nodes, src.root);
    if (!srcRoot || typeof srcRoot !== 'object') throw new Error('The file has no central topic');
    const m = createMap(clean(srcRoot.title, 200) || 'Imported map');
    m.layout = LAYOUTS.includes(src.layout) ? src.layout : 'both';
    if (Number.isFinite(src.created)) m.created = src.created;
    const seen = new Set();
    const srcImgs = src.images && typeof src.images === 'object' ? src.images : {};
    const fill = (dst, s) => {
      dst.note = clean(s.note, 20000, true);
      dst.date = /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : '';
      dst.priority = PRIORITIES.includes(s.priority) ? s.priority : '';
      dst.budget = s.budget !== '' && s.budget != null && Number.isFinite(Number(s.budget)) && Number(s.budget) >= 0 ? String(Number(s.budget)) : '';
      dst.zip = clean(s.zip, 20);
      dst.place = clean(s.place, 300);
      dst.color = /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '';
      dst.done = s.done === true;
      dst.contacts = (Array.isArray(s.contacts) ? s.contacts : []).slice(0, 50).filter((c) => c && typeof c === 'object').map((c) => ({
        name: clean(c.name, 120), phone: clean(c.phone, 40), address: clean(c.address, 300),
        city: clean(c.city, 100), state: clean(c.state, 100), zip: clean(c.zip, 20) }));
      const img = own(srcImgs, s.img);
      if (typeof img === 'string' && img.length < 6e6 && IMG_RE.test(img)) {
        const id = uid();
        m.images[id] = img;
        dst.img = id;
      }
    };
    const walk = (srcId, dstId, depth) => {
      seen.add(srcId);
      const s = own(src.nodes, srcId);
      fill(m.nodes[dstId], s);
      if (depth < 200 && Array.isArray(s.children)) {
        for (const cid of s.children) {
          const c = own(src.nodes, cid);
          if (!c || typeof c !== 'object' || seen.has(cid)) continue;
          const n = addChild(m, dstId, clean(c.title, 200) || 'Untitled');
          if (!n) break;
          walk(cid, n.id, depth + 1);
        }
      }
      m.nodes[dstId].collapsed = s.collapsed === true;
    };
    walk(src.root, m.root, 0);
    return m;
  }

  function parseBackup(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('This file is not a valid MindMapMate backup'); }
    const list = Array.isArray(data) ? data : data && Array.isArray(data.maps) ? data.maps : [data];
    return list.slice(0, 200).map(sanitizeMap);
  }

  function pruneImages(m) {
    const used = new Set(Object.values(m.nodes).map((n) => n.img).filter(Boolean));
    for (const k of Object.keys(m.images)) if (!used.has(k)) delete m.images[k];
  }

  function localDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function stats(m) {
    const s = { nodes: 0, done: 0, budget: 0, high: 0, overdue: 0 };
    const today = localDate(new Date());
    for (const n of Object.values(m.nodes)) {
      s.budget += Number(n.budget) || 0;
      if (n.id === m.root) continue;
      s.nodes++;
      if (n.done) s.done++;
      if (n.priority === 'high' && !n.done) s.high++;
      if (n.date && n.date < today && !n.done) s.overdue++;
    }
    return s;
  }

  function money(v) { return '$' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }

  function metaLine(n) {
    const p = [];
    if (n.priority) p.push({ low: '🟢', medium: '🟠', high: '🔴' }[n.priority]);
    if (n.date) p.push('📅 ' + n.date.slice(5).replace('-', '/'));
    if (n.budget) p.push('💰 ' + money(n.budget));
    if (n.zip) p.push('📍 ' + n.zip);
    if (n.place) p.push('🧭');
    if (n.contacts.length) p.push('👤' + n.contacts.length);
    if (n.note) p.push('📝');
    return p.join('  ');
  }

  function wrap(text, max, measure, maxLines) {
    const lines = [];
    let cur = '';
    for (const w of String(text).split(/\s+/)) {
      let word = w;
      const t = cur ? cur + ' ' + word : word;
      if (measure(t) <= max) { cur = t; continue; }
      if (cur) { lines.push(cur); cur = ''; }
      while (measure(word) > max) {
        const chars = Array.from(word);
        if (chars.length < 2) break;
        let k = chars.length - 1;
        while (k > 1 && measure(chars.slice(0, k).join('')) > max) k--;
        lines.push(chars.slice(0, k).join(''));
        word = chars.slice(k).join('');
      }
      cur = word;
    }
    if (cur || !lines.length) lines.push(cur);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = Array.from(lines[maxLines - 1]).slice(0, -1).join('') + '…';
    }
    return lines;
  }

  /* measure(text, font) -> px; imgSize(imgId) -> {w,h} | null */
  function layout(m, measure, imgSize) {
    const GAPX = 54, GAPY = 16;
    const boxes = {};
    const down = m.layout === 'down';
    const kids = (id) => (m.nodes[id].collapsed && id !== m.root ? [] : m.nodes[id].children);
    const size = (id) => {
      const n = m.nodes[id];
      const isRoot = id === m.root;
      const font = isRoot ? 'bold 20px sans-serif' : '600 15px sans-serif';
      const lines = wrap((n.done ? '✓ ' : '') + (n.title || 'Untitled'), isRoot ? 230 : 190, (t) => measure(t, font), 5);
      const lh = isRoot ? 26 : 20;
      const meta = metaLine(n);
      let w = Math.max(...lines.map((l) => measure(l, font)), meta ? measure(meta, '12px sans-serif') : 0);
      let im = null;
      const s = n.img && imgSize ? imgSize(n.img) : null;
      if (s && s.w && s.h) {
        const k = Math.min(180 / s.w, 120 / s.h, 1);
        im = { w: s.w * k, h: s.h * k };
        w = Math.max(w, im.w);
      }
      const px = isRoot ? 24 : 16, py = isRoot ? 16 : 10;
      return { id, lines, lh, font, meta, im, px, py, w: Math.max(w + px * 2, 60),
        h: lines.length * lh + py * 2 + (meta ? 20 : 0) + (im ? im.h + 8 : 0) };
    };
    const ext = {};
    const order = [];
    const stack = [m.root];
    while (stack.length) { const id = stack.pop(); order.push(id); stack.push(...kids(id)); }
    for (const id of order) boxes[id] = size(id);
    const span = (list) => list.reduce((a, c) => a + ext[c], 0) + Math.max(0, list.length - 1) * GAPY;
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i];
      ext[id] = Math.max(down ? boxes[id].w : boxes[id].h, span(kids(id)));
    }
    const place = (id, list, dir) => {
      const b = boxes[id];
      let cur = (down ? b.x + b.w / 2 : b.y + b.h / 2) - span(list) / 2;
      for (const c of list) {
        const cb = boxes[c];
        cb.dir = dir;
        if (down) { cb.x = cur + ext[c] / 2 - cb.w / 2; cb.y = b.y + b.h + GAPX; }
        else { cb.y = cur + ext[c] / 2 - cb.h / 2; cb.x = dir > 0 ? b.x + b.w + GAPX : b.x - GAPX - cb.w; }
        cur += ext[c] + GAPY;
        place(c, kids(c), dir);
      }
    };
    /* In the downward layout, every depth gets its own band so that tall nodes cannot hit a cousin's children. */
    const bands = (id, depth, acc) => {
      acc[depth] = Math.max(acc[depth] || 0, boxes[id].h);
      kids(id).forEach((c) => bands(c, depth + 1, acc));
      return acc;
    };
    const r = boxes[m.root];
    r.x = -r.w / 2; r.y = -r.h / 2; r.dir = 1;
    const rk = kids(m.root);
    if (m.layout === 'both') {
      const half = Math.ceil(rk.length / 2);
      place(m.root, rk.slice(0, half), 1);
      place(m.root, rk.slice(half), -1);
    } else place(m.root, rk, 1);
    if (down) {
      const hs = bands(m.root, 0, []);
      const setY = (id, depth, y) => {
        boxes[id].y = y;
        kids(id).forEach((c) => setY(c, depth + 1, y + hs[depth] + GAPX));
      };
      setY(m.root, 0, r.y);
    }
    rk.forEach((id, i) => {
      const st = [id];
      while (st.length) {
        const x = st.pop();
        boxes[x].branch = m.nodes[id].color || PALETTE[i % PALETTE.length];
        st.push(...kids(x));
      }
    });
    const bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const id of order) {
      const b = boxes[id];
      b.color = m.nodes[id].color || b.branch || PALETTE[0];
      bounds.x0 = Math.min(bounds.x0, b.x); bounds.y0 = Math.min(bounds.y0, b.y);
      bounds.x1 = Math.max(bounds.x1, b.x + b.w); bounds.y1 = Math.max(bounds.y1, b.y + b.h);
    }
    return { boxes, order, bounds, down };
  }

  function outline(m, withDetails) {
    const out = [];
    const walk = (id, d) => {
      const n = m.nodes[id];
      let line = d === 0 ? '# ' + n.title : '  '.repeat(d - 1) + '- ' + (n.done ? '[x] ' : '') + n.title;
      if (withDetails) {
        const x = [];
        if (n.priority) x.push(n.priority + ' priority');
        if (n.date) x.push('due ' + n.date);
        if (n.budget) x.push('budget ' + money(n.budget));
        if (n.zip) x.push('zip ' + n.zip);
        if (n.place) x.push('place ' + n.place);
        if (x.length) line += ' (' + x.join(', ') + ')';
      }
      out.push(line);
      if (withDetails) {
        const pad = '  '.repeat(d);
        for (const c of n.contacts) out.push(pad + '> Contact: ' + [c.name, c.phone, c.address, c.city, c.state, c.zip].filter(Boolean).join(', '));
        if (n.note) n.note.split('\n').forEach((l) => out.push(pad + '> ' + l));
      }
      if (d === 0) out.push('');
      n.children.forEach((c) => walk(c, d + 1));
    };
    walk(m.root, 0);
    return out.join('\n');
  }

  /* Turns a bulleted answer into a nested [{title, children}] list. */
  function parseOutline(text) {
    const root = { children: [] };
    const stack = [{ ind: -1, node: root }];
    for (const raw of String(text).split('\n')) {
      const mt = raw.match(/^(\s*)(?:[-*•+]|\d+[.)]|#{1,6})\s+(.+)$/);
      if (!mt) continue;
      const ind = mt[1].replace(/\t/g, '  ').length;
      const title = mt[2].replace(/\*\*|__|`/g, '').replace(/^\[[ x]\]\s*/i, '').trim();
      if (!title) continue;
      while (stack[stack.length - 1].ind >= ind) stack.pop();
      const node = { title: title.slice(0, 200), children: [] };
      stack[stack.length - 1].node.children.push(node);
      stack.push({ ind, node });
    }
    return root.children;
  }

  /* A pasted document: the first line is the topic when it is a heading or plain text. Plain lines count as ideas. */
  function parseDocument(text) {
    const lines = String(text).split('\n').filter((l) => l.trim());
    const bullet = /^\s*(?:[-*•+]|\d+[.)])\s+/;
    let title = '';
    if (lines.length && !bullet.test(lines[0])) title = clean(lines.shift().replace(/^\s*#{1,6}\s+/, ''), 200);
    let inHead = false;
    const norm = lines.map((l) => {
      if (/^#{1,6}\s/.test(l)) { inHead = true; return l; }
      const pad = inHead ? '  ' : '';
      return bullet.test(l) ? pad + l : pad + l.replace(/^(\s*)/, '$1- ');
    });
    return { title, items: parseOutline(norm.join('\n')) };
  }

  /* Pulls the first JSON value out of an AI answer that may include prose or code fences. */
  function extractJSON(text) {
    const s = String(text);
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== '{' && s[i] !== '[') continue;
      let depth = 0, str = false, esc = false;
      for (let j = i; j < s.length; j++) {
        const c = s[j];
        if (str) {
          if (esc) esc = false;
          else if (c === '\\') esc = true;
          else if (c === '"') str = false;
          continue;
        }
        if (c === '"') str = true;
        else if (c === '{' || c === '[') depth++;
        else if (c === '}' || c === ']') {
          if (--depth === 0) { try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { break; } }
        }
      }
    }
    return null;
  }

  /* Single-page PDF around one JPEG. jpeg is a Uint8Array. */
  function jpegToPdf(jpeg, w, h) {
    const enc = new TextEncoder();
    const k = Math.min(0.5, 14400 / Math.max(w, h));
    const pw = (w * k).toFixed(2), ph = (h * k).toFixed(2);
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;
    const parts = [];
    const offs = [];
    let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n');
    obj(1, () => push('<</Type/Catalog/Pages 2 0 R>>'));
    obj(2, () => push('<</Type/Pages/Kids[3 0 R]/Count 1>>'));
    obj(3, () => push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`));
    obj(4, () => {
      push(`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>\nstream\n`);
      push(jpeg);
      push('\nendstream');
    });
    obj(5, () => push(`<</Length ${content.length}>>\nstream\n${content}\nendstream`));
    const xref = len;
    push('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join(''));
    push(`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
    const out = new Uint8Array(len);
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }

  const TRAVEL = { walk: 'walking', bus: 'transit', car: 'driving', bike: 'bicycling' };

  /* Google Maps directions from the person's current location. Works in every country; bus routes depend on the city. */
  function directionsUrl(dest, how) {
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(String(dest).trim()) + '&travelmode=' + (TRAVEL[how] || 'driving');
  }

  const TEMPLATES = [
    { icon: '🚀', name: 'Project plan', items: [{ title: 'Goals', children: ['What success looks like', 'Deadline'] }, { title: 'Team', children: ['Owner', 'Helpers'] }, { title: 'Tasks', children: ['To do', 'Doing', 'Done'] }, { title: 'Budget', children: ['Costs', 'Income'] }, { title: 'Risks', children: ['What could go wrong', 'Plan B'] }] },
    { icon: '🎓', name: 'Study notes', items: [{ title: 'Key ideas', children: ['Idea 1', 'Idea 2'] }, { title: 'Definitions' }, { title: 'Examples' }, { title: 'Questions' }, { title: 'Summary' }] },
    { icon: '💼', name: 'Job search', items: [{ title: 'Target roles' }, { title: 'Companies', children: ['Applied', 'Interview', 'Offer'] }, { title: 'Skills to show' }, { title: 'Resume' }, { title: 'Contacts' }] },
    { icon: '🏪', name: 'Business idea', items: [{ title: 'Problem' }, { title: 'Solution' }, { title: 'Customers' }, { title: 'Marketing', children: ['Social media', 'Website'] }, { title: 'Money', children: ['Costs', 'Pricing'] }] },
    { icon: '✈️', name: 'Trip plan', items: [{ title: 'Places to see' }, { title: 'Transport' }, { title: 'Hotel' }, { title: 'Packing list' }, { title: 'Budget' }] },
    { icon: '⚖️', name: 'Pros and cons', items: [{ title: 'Pros' }, { title: 'Cons' }, { title: 'Unknowns' }, { title: 'Decision' }] }
  ];

  function fromTemplate(t) {
    const m = createMap(t.name);
    addTree(m, m.root, t.items);
    return m;
  }

  return { PALETTE, PRIORITIES, LAYOUTS, TEMPLATES, uid, createMap, mapTitle, addChild, addSibling, addTree, removeNode, descendants, reparent,
    moveNode, sanitizeMap, parseBackup, pruneImages, stats, localDate, money, metaLine, wrap, layout, outline, parseOutline, parseDocument, extractJSON,
    jpegToPdf, fromTemplate, clean, directionsUrl };
});
