const test = require('node:test');
const assert = require('node:assert');
const H = require('../www/health.js');
const at = (s) => new Date(s).getTime();

test('step counter: first reading, walking, restart, midnight', () => {
  const s = H.empty();
  assert.equal(H.addCounter(s, 5000, 0, at('2026-12-01T08:00')), 0, 'old steps are not claimed');
  assert.equal(H.addCounter(s, 5200, 0, at('2026-12-01T09:00')), 200);
  assert.equal(H.addCounter(s, 30, at('2026-12-01T09:30'), at('2026-12-01T10:00')), 30, 'after restart');
  assert.equal(H.addCounter(s, 900, at('2026-12-01T09:30'), at('2026-12-02T07:00')), 0, 'gap over midnight');
  assert.equal(H.addCounter(s, 950, at('2026-12-01T09:30'), at('2026-12-02T07:10')), 50);
  assert.deepEqual(s.days, { '2026-12-01': 230, '2026-12-02': 50 });
});

test('impossible jumps are ignored', () => {
  const s = H.empty();
  H.addCounter(s, 10, 0, at('2026-12-01T08:00'));
  assert.equal(H.addCounter(s, 9e6, 0, at('2026-12-01T08:01')), 0);
});

test('calories are plausible', () => {
  const p = { kg: 70, cm: 170 };
  assert.ok(Math.abs(H.km(10000, p) - 7.04) < 0.05);
  const c = H.kcal(10000, p);
  assert.ok(c > 300 && c < 420, String(c));
});

test('blood pressure categories', () => {
  const lv = (a, b) => H.bpLevel(a, b).level;
  assert.deepEqual([lv(115, 75), lv(125, 75), lv(125, 82), lv(135, 70), lv(140, 70), lv(120, 95), lv(181, 80), lv(150, 121), lv(85, 70)], [0, 1, 2, 2, 3, 3, 4, 4, 2]);
  assert.match(H.bpLevel(190, 100).text, /emergency/);
});

test('sugar categories', () => {
  const lv = (v, w) => H.sugarLevel(v, w).level;
  assert.deepEqual([lv(53, 'other'), lv(69, 'fasting'), lv(99, 'fasting'), lv(100, 'fasting'), lv(126, 'fasting'), lv(139, 'after'), lv(199, 'after'), lv(200, 'after'), lv(300, 'other')], [4, 3, 0, 2, 3, 0, 2, 3, 4]);
});

test('readings are validated and converted', () => {
  assert.throws(() => H.makeBP('80', '120', ''));
  assert.throws(() => H.makeBP('', '80', ''));
  assert.throws(() => H.makeSugar('5.5', 'mg', 'fasting'), /unit/, 'mmol typed as mg');
  assert.throws(() => H.makeSugar('100', 'mmol', 'fasting'), /unit/, 'mg typed as mmol');
  assert.equal(H.makeSugar('5.5', 'mmol', 'fasting', 1).mg, 99);
  assert.equal(H.showSugar(99, 'mmol'), '5.5 mmol/L');
});

test('sanitize and merge', () => {
  const s = H.sanitize({ days: { '2026-12-01': 100, bad: 5, '2026-12-02': 'x' }, profile: { kg: -5 }, readings: [{ type: 'bp', t: 1, sys: 120, dia: 80 }, null, { type: 'sugar', t: 2, mg: 'x' }] });
  assert.deepEqual(s.days, { '2026-12-01': 100 });
  assert.equal(s.profile.kg, 70);
  assert.equal(s.readings.length, 1);
  assert.equal(H.merge(s, JSON.parse(JSON.stringify(s))).readings.length, 1);
  assert.ok(H.sanitize(null).profile);
  assert.ok(H.toCSV(s).includes('"120/80"'));
});

test('last days list', () => {
  const l = H.lastDays({ days: { '2026-12-01': 7 } }, 7, at('2026-12-01T23:59'));
  assert.equal(l.length, 7);
  assert.equal(l[6].steps, 7);
});
