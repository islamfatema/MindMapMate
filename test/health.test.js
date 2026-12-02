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

test('sanitize and merge', () => {
  const s = H.sanitize({ days: { '2026-12-01': 100, bad: 5, '2026-12-02': 'x' }, profile: { kg: -5 }, readings: [{ type: 'bp', t: 1, sys: 120, dia: 80 }] });
  assert.deepEqual(s.days, { '2026-12-01': 100 });
  assert.equal(s.profile.kg, 70);
  assert.equal(s.readings, undefined, 'old blood pressure data is dropped');
  assert.deepEqual(H.merge(s, { days: { '2026-12-01': 50, '2026-12-03': 9 } }).days, { '2026-12-01': 100, '2026-12-03': 9 });
  assert.ok(H.sanitize(null).profile);
});

test('last days list', () => {
  const l = H.lastDays({ days: { '2026-12-01': 7 } }, 7, at('2026-12-01T23:59'));
  assert.equal(l.length, 7);
  assert.equal(l[6].steps, 7);
});
