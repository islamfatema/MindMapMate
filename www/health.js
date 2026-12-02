/* Step logic with no DOM access, so it can be unit tested in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MMHealthCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const day = (t) => {
    const d = new Date(t);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const empty = () => ({ days: {}, profile: { kg: 70, cm: 165, goal: 8000, units: 'us' } });
  const num = (v, lo, hi) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

  /* The Android step service owns the counts. Never lower a day, since an imported backup may hold more. */
  function takeDays(s, days) {
    for (const [k, v] of Object.entries(days || {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && num(v, 0, 500000) != null) s.days[k] = Math.max(s.days[k] || 0, Math.round(Number(v)));
    }
  }

  /* Estimates: stride is about 41.4% of height; walking burns about 0.73 kcal per kg per km. */
  const km = (steps, p) => steps * p.cm * 0.414 / 100000;
  const kcal = (steps, p) => km(steps, p) * p.kg * 0.73;

  function lastDays(s, n, now) {
    const out = [];
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    for (let i = n - 1; i >= 0; i--) {
      const x = new Date(d);
      x.setDate(d.getDate() - i);
      const k = day(x);
      out.push({ day: k, steps: s.days[k] || 0 });
    }
    return out;
  }

  /* Rebuilds stored or imported data from scratch, keeping known and valid values only. */
  function sanitize(x) {
    const s = empty();
    if (!x || typeof x !== 'object') return s;
    takeDays(s, x.days);
    const p = x.profile || {};
    s.profile.kg = num(p.kg, 20, 350) || 70;
    s.profile.cm = num(p.cm, 80, 250) || 165;
    s.profile.goal = num(p.goal, 500, 100000) || 8000;
    if (p.units === 'metric') s.profile.units = 'metric';
    return s;
  }

  /* Adds an imported backup to what is already here without doubling anything. */
  function merge(a, b) {
    const s = sanitize(a);
    takeDays(s, sanitize(b).days);
    return s;
  }

  return { day, empty, takeDays, km, kcal, lastDays, sanitize, merge };
});
