/* Health logic with no DOM access, so it can be unit tested in Node.
   Nothing here measures blood pressure or blood sugar: phones have no sensor for that.
   People type in readings from their own cuff or glucose meter. */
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
  const empty = () => ({ days: {}, last: null, profile: { kg: 70, cm: 165, goal: 8000, units: 'us', sugar: 'mg' }, readings: [] });
  const num = (v, lo, hi) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

  /* The phone's sensor reports steps since the last restart. Adds the difference to today.
     A gap that crosses midnight is dropped, because nobody knows which day those steps belong to. */
  function addCounter(s, count, bootTime, now) {
    const l = s.last;
    const today = day(now);
    let delta = 0;
    if (l && day(l.t) === today && now >= l.t) {
      const restarted = Math.abs(bootTime - l.boot) > 120000 || count < l.count;
      delta = restarted ? count : count - l.count;
    }
    if (delta < 0 || delta > 100000) delta = 0;
    s.days[today] = (s.days[today] || 0) + delta;
    s.last = { count, boot: bootTime, t: now };
    const keep = Object.keys(s.days).sort().slice(-400);
    if (keep.length < Object.keys(s.days).length) s.days = Object.fromEntries(keep.map((k) => [k, s.days[k]]));
    return delta;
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

  /* 2017 ACC/AHA categories for adults. */
  function bpLevel(sys, dia) {
    if (sys > 180 || dia > 120) return { level: 4, text: 'Very high. Rest and measure again. With chest pain, breathing trouble, weakness or vision problems, call emergency services now.' };
    if (sys >= 140 || dia >= 90) return { level: 3, text: 'High (stage 2 range)' };
    if (sys >= 130 || dia >= 80) return { level: 2, text: 'High (stage 1 range)' };
    if (sys >= 120) return { level: 1, text: 'Elevated' };
    if (sys < 90 || dia < 60) return { level: 2, text: 'Low. If you feel dizzy or faint, talk to a doctor.' };
    return { level: 0, text: 'Normal range' };
  }

  /* mg/dL, adults. when: fasting | after (2 hours after a meal) | other. */
  function sugarLevel(mg, when) {
    if (mg < 54) return { level: 4, text: 'Very low. Take fast sugar now and get help.' };
    if (mg < 70) return { level: 3, text: 'Low. Take some fast sugar and check again in 15 minutes.' };
    if (mg >= 300) return { level: 4, text: 'Very high. Contact a doctor now. If you also vomit, breathe fast or feel confused, call emergency services.' };
    if (when === 'fasting') return mg < 100 ? { level: 0, text: 'Normal range' } : mg < 126 ? { level: 2, text: 'Above normal (prediabetes range)' } : { level: 3, text: 'High (diabetes range)' };
    if (when === 'after') return mg < 140 ? { level: 0, text: 'Normal range' } : mg < 200 ? { level: 2, text: 'Above normal (prediabetes range)' } : { level: 3, text: 'High (diabetes range)' };
    return mg >= 200 ? { level: 3, text: 'High' } : { level: 0, text: 'Saved. Use fasting or after-meal for a range.' };
  }

  function makeBP(sys, dia, pulse, t) {
    const a = num(sys, 50, 300), b = num(dia, 30, 200), c = pulse === '' || pulse == null ? 0 : num(pulse, 25, 250);
    if (a == null || b == null || c == null) throw new Error('Please check the numbers');
    if (b >= a) throw new Error('The upper number must be larger than the lower number');
    return { type: 'bp', t, sys: a, dia: b, pulse: c };
  }
  function makeSugar(value, unit, when, t) {
    const v = unit === 'mmol' ? num(value, 1, 45) : num(value, 18, 800);
    if (v == null) throw new Error('Please check the number and the unit');
    return { type: 'sugar', t, mg: unit === 'mmol' ? Math.round(v * 18.018) : Math.round(v), when: ['fasting', 'after'].includes(when) ? when : 'other' };
  }
  const showSugar = (mg, unit) => (unit === 'mmol' ? (mg / 18.018).toFixed(1) + ' mmol/L' : mg + ' mg/dL');

  function toCSV(s) {
    const rows = [['Date', 'Time', 'Type', 'Value', 'Unit', 'Pulse', 'When', 'Range']];
    for (const r of [...s.readings].sort((a, b) => a.t - b.t)) {
      const tm = new Date(r.t);
      const clock = String(tm.getHours()).padStart(2, '0') + ':' + String(tm.getMinutes()).padStart(2, '0');
      if (r.type === 'bp') rows.push([day(r.t), clock, 'Blood pressure', r.sys + '/' + r.dia, 'mmHg', r.pulse || '', '', bpLevel(r.sys, r.dia).text]);
      else rows.push([day(r.t), clock, 'Blood sugar', r.mg, 'mg/dL', '', r.when, sugarLevel(r.mg, r.when).text]);
    }
    for (const d of Object.keys(s.days).sort()) rows.push([d, '', 'Steps', s.days[d], 'steps', '', '', '']);
    return rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  }

  /* Rebuilds stored or imported data from scratch, keeping known and valid values only. */
  function sanitize(x) {
    const s = empty();
    if (!x || typeof x !== 'object') return s;
    for (const [k, v] of Object.entries(x.days || {})) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && num(v, 0, 500000) != null) s.days[k] = Math.round(Number(v));
    const p = x.profile || {};
    s.profile.kg = num(p.kg, 20, 350) || 70;
    s.profile.cm = num(p.cm, 80, 250) || 165;
    s.profile.goal = num(p.goal, 500, 100000) || 8000;
    if (p.units === 'metric') s.profile.units = 'metric';
    if (p.sugar === 'mmol') s.profile.sugar = 'mmol';
    const l = x.last;
    if (l && Number.isFinite(l.count) && Number.isFinite(l.boot) && Number.isFinite(l.t)) s.last = { count: l.count, boot: l.boot, t: l.t };
    for (const r of Array.isArray(x.readings) ? x.readings.slice(-5000) : []) {
      if (!r || !Number.isFinite(r.t)) continue;
      try { s.readings.push(r.type === 'bp' ? makeBP(r.sys, r.dia, r.pulse || '', r.t) : makeSugar(r.mg, 'mg', r.when, r.t)); } catch (e) { /* skip bad row */ }
    }
    return s;
  }

  /* Adds an imported backup to what is already here without doubling anything. */
  function merge(a, b) {
    const s = sanitize(a), o = sanitize(b);
    for (const [k, v] of Object.entries(o.days)) s.days[k] = Math.max(s.days[k] || 0, v);
    const key = (r) => JSON.stringify(r);
    const have = new Set(s.readings.map(key));
    o.readings.forEach((r) => { if (!have.has(key(r))) s.readings.push(r); });
    return s;
  }

  return { day, empty, addCounter, km, kcal, lastDays, bpLevel, sugarLevel, makeBP, makeSugar, showSugar, toCSV, sanitize, merge };
});
