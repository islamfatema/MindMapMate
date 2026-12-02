const test = require('node:test');
const assert = require('node:assert');
const C = require('../www/core.js');
const measure = (t) => Array.from(t).length * 8;

test('add, sibling order, move, reparent, remove', () => {
  const m = C.createMap('R');
  const a = C.addChild(m, m.root, 'A'), b = C.addChild(m, m.root, 'B');
  const s = C.addSibling(m, a.id, 'S');
  assert.deepEqual(m.nodes[m.root].children, [a.id, s.id, b.id]);
  assert.ok(C.moveNode(m, b.id, -1));
  assert.deepEqual(m.nodes[m.root].children, [a.id, b.id, s.id]);
  assert.ok(!C.moveNode(m, a.id, -1));
  assert.ok(C.reparent(m, b.id, a.id));
  assert.ok(!C.reparent(m, a.id, b.id), 'no cycles');
  assert.ok(!C.removeNode(m, m.root), 'root stays');
  assert.ok(C.removeNode(m, a.id));
  assert.deepEqual(Object.keys(m.nodes).sort(), [m.root, s.id].sort());
});

test('layouts never overlap', () => {
  for (const mode of C.LAYOUTS) for (const t of C.TEMPLATES) {
    const m = C.fromTemplate(t);
    m.layout = mode;
    const first = m.nodes[m.nodes[m.root].children[0]];
    first.title = 'A very long title that has to wrap over several different lines in the box';
    first.note = 'n';
    const { boxes, order } = C.layout(m, measure);
    for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
      const a = boxes[order[i]], b = boxes[order[j]];
      assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${mode} ${t.name} overlap`);
    }
  }
});

test('collapsed children are hidden', () => {
  const m = C.createMap('R');
  const a = C.addChild(m, m.root, 'A');
  C.addChild(m, a.id, 'B');
  a.collapsed = true;
  assert.equal(C.layout(m, measure).order.length, 2);
});

test('wrap handles long words, Bangla and emoji', () => {
  for (const l of C.wrap('x'.repeat(100), 80, measure, 99)) assert.ok(measure(l) <= 80);
  assert.ok(C.wrap('আমার প্রজেক্ট', 190, measure, 5).length >= 1);
  assert.equal(C.wrap('a b c d e f g h', 8, measure, 3).length, 3);
  C.wrap('W', 1, measure, 3);
});

test('backup round trip keeps data', () => {
  const m = C.createMap('Trip');
  const a = C.addChild(m, m.root, 'Hotel <b>');
  C.addChild(m, a.id, 'kid');
  Object.assign(a, { note: 'l1\nl2', date: '2026-12-31', priority: 'high', budget: '500', zip: '11432', done: true, collapsed: true,
    contacts: [{ name: 'Ann', phone: '1', address: 'x', city: 'NY', state: 'NY', zip: '1' }], img: 'i' });
  m.images.i = 'data:image/png;base64,AAAA';
  const [r] = C.parseBackup(JSON.stringify({ maps: [m] }));
  const n = Object.values(r.nodes).find((x) => x.title === 'Hotel <b>');
  assert.equal(n.note, 'l1\nl2'); assert.equal(n.budget, '500'); assert.equal(n.collapsed, true); assert.equal(n.done, true);
  assert.equal(n.contacts[0].name, 'Ann'); assert.equal(r.images[n.img], 'data:image/png;base64,AAAA');
  assert.notEqual(r.id, m.id);
});

test('hostile imports are refused or cleaned', () => {
  assert.throws(() => C.parseBackup('hello'));
  assert.throws(() => C.parseBackup('{}'));
  assert.throws(() => C.parseBackup('null'));
  assert.throws(() => C.parseBackup('{"nodes":{},"root":"constructor"}'));
  const [r] = C.parseBackup(JSON.stringify({ root: 'a', images: { i: 'javascript:alert(1)' }, nodes: {
    a: { title: 'A', children: ['b', 'b', 'a', 'toString', 'zz'] }, b: { title: 'B', children: ['a'], img: 'i', color: 'red;}', budget: 'NaN', date: '"x' } } }));
  assert.equal(Object.keys(r.nodes).length, 2);
  const b = Object.values(r.nodes).find((x) => x.title === 'B');
  assert.deepEqual([b.img, b.color, b.budget, b.date], ['', '', '', '']);
});

test('AI answers are parsed', () => {
  assert.deepEqual(C.extractJSON('Sure!\n```json\n[{"title":"a } b"}]\n``` ok'), [{ title: 'a } b' }]);
  assert.equal(C.extractJSON('no json'), null);
  const o = C.parseOutline('Intro\n- **One**\n  - Two\n1. Three');
  assert.equal(o.length, 2);
  assert.equal(o[0].children[0].title, 'Two');
});

test('addTree tolerates junk', () => {
  const m = C.createMap('R');
  assert.equal(C.addTree(m, m.root, ['a', null, 5, {}, { title: 'b', children: ['c', { name: 'd' }] }]), 4);
  assert.equal(C.addTree(m, m.root, 'nope'), 0);
});

test('outline and stats', () => {
  const m = C.createMap('R');
  const a = C.addChild(m, m.root, 'A');
  Object.assign(a, { done: true, budget: '10.5', contacts: [{ name: 'Secret' }] });
  Object.assign(C.addChild(m, a.id, 'B'), { date: '2000-01-01', priority: 'high' });
  assert.ok(C.outline(m, true).includes('Secret'));
  assert.ok(!C.outline(m, false).includes('Secret'), 'AI context must not contain contacts');
  assert.deepEqual(C.stats(m), { nodes: 2, done: 1, budget: 10.5, high: 1, overdue: 1 });
});

test('pdf structure', () => {
  const pdf = Buffer.from(C.jpegToPdf(new Uint8Array([255, 216, 255, 217]), 100, 50)).toString('latin1');
  const x = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(x, x + 4), 'xref');
  const off3 = Number(pdf.slice(x).split('\n')[5].slice(0, 10));
  assert.ok(pdf.slice(off3).startsWith('3 0 obj'));
});

test('pasted lists become maps', () => {
  let d = C.parseDocument('My topic\n- A\n  - A1\n- B');
  assert.equal(d.title, 'My topic');
  assert.deepEqual(d.items.map((i) => [i.title, i.children.length]), [['A', 1], ['B', 0]]);
  d = C.parseDocument('# Top\n## One\n- a\n## Two\n- b\n- c');
  assert.deepEqual(d.items.map((i) => [i.title, i.children.length]), [['One', 1], ['Two', 2]]);
  assert.deepEqual(C.parseDocument('Shop\nmilk\neggs').items.map((i) => i.title), ['milk', 'eggs']);
  assert.equal(C.parseDocument('- x').title, '');
  const m = C.createMap('R');
  C.addTree(m, m.root, C.parseDocument(C.outline(m, false)).items);
});

test('directions links', () => {
  assert.equal(C.directionsUrl(' 10 Downing St, London ', 'bus'), 'https://www.google.com/maps/dir/?api=1&destination=10%20Downing%20St%2C%20London&travelmode=transit');
  assert.ok(C.directionsUrl('ঢাকা', 'walk').endsWith('&travelmode=walking'));
  assert.ok(C.directionsUrl('a&travelmode=x', 'nope').endsWith('a%26travelmode%3Dx&travelmode=driving'));
  const m = C.createMap('R');
  const a = C.addChild(m, m.root, 'Cafe');
  a.place = 'Gulshan 2, Dhaka';
  const [r] = C.parseBackup(JSON.stringify(m));
  assert.equal(Object.values(r.nodes).find((n) => n.title === 'Cafe').place, 'Gulshan 2, Dhaka');
  assert.ok(C.outline(m, true).includes('place Gulshan 2, Dhaka'));
});
