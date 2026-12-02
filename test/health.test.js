const test = require('node:test');
const assert = require('node:assert');
const H = require('../www/health.js');
const at = (s) => new Date(s).getTime();

test('service counts are merged and checked', () => {
  const s = H.empty();
  H.takeDays(s, { '2026-12-01': 120, x: 5, '2026-12-02': 'bad' });
  H.takeDays(s, { '2026-12-01': 100 });
  assert.deepEqual(s.days, { '2026-12-01': 120 });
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
