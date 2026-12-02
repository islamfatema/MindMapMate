/* Steps screen: step counter with estimated calories and distance. */
(function () {
  'use strict';
  const H = window.MMHealthCore;
  const { h, sheet, confirmBox, toast, showHome, native, plugins, $app } = window.MM;
  const KEY = 'mm-health';
  let s = load();
  let counting = false, listener = null, ui = null;

  function load() {
    try { return H.sanitize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return H.empty(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { toast('Could not save. Your device storage may be full.'); }
  }
  const hasSensor = () => native && plugins.Steps;

  function take(st) {
    counting = !!st.on;
    H.takeDays(s, st.days);
    save();
    if (ui && ui.today.isConnected) drawToday();
  }
  async function startCounting(ask) {
    if (!hasSensor()) return;
    try {
      const st = await plugins.Steps.getState();
      if (!st.available) { if (ask) toast('This phone has no step sensor'); return; }
      if (!listener) listener = await plugins.Steps.addListener('steps', take);
      if (!ask && !st.on) { take(st); return; }
      take(await plugins.Steps.start({ ask }));
      if (ask) plugins.Steps.askNotifications().catch(() => {});
    } catch (e) {
      if (ask) toast(/denied/.test(String(e && e.message)) ? 'Please allow “Physical activity” for MindMapMate in the phone settings' : 'Could not start the step counter');
    }
  }
  async function stopCounting() {
    if (!(await confirmBox('Stop counting?', 'Steps you walk after this will not be counted. The steps so far stay saved.', 'Stop'))) return;
    try { take(await plugins.Steps.stop()); } catch (e) { toast('Could not stop the step counter'); }
  }
  /* Pick up steps walked while the app was in the background. */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && counting) startCounting(false); });

  function drawToday() {
    const p = s.profile;
    const steps = s.days[H.day(Date.now())] || 0;
    const dist = H.km(steps, p);
    const pct = Math.min(100, Math.round(steps / p.goal * 100));
    const week = H.lastDays(s, 7, Date.now());
    const max = Math.max(p.goal, ...week.map((d) => d.steps));
    ui.today.replaceChildren(
      h('div', { class: 'big' }, steps.toLocaleString(), h('small', {}, ' / ' + p.goal.toLocaleString() + ' steps')),
      h('div', { class: 'bar' }, h('i', { style: 'width:' + pct + '%' })),
      h('div', { class: 'summary', style: 'margin-top:12px' },
        h('span', {}, '🔥 ' + Math.round(H.kcal(steps, p)) + ' kcal'),
        h('span', {}, '📏 ' + (p.units === 'us' ? (dist / 1.609344).toFixed(2) + ' mi' : dist.toFixed(2) + ' km')),
        h('span', {}, '🎯 ' + pct + '%')),
      h('div', { class: 'week', role: 'img', 'aria-label': 'Steps in the last 7 days: ' + week.map((d) => d.day + ' ' + d.steps).join(', ') },
        week.map((d) => h('div', {}, h('i', { style: 'height:' + Math.max(2, Math.round(d.steps / max * 70)) + 'px' + (d.steps >= p.goal ? ';background:#34d399' : '') }),
          h('small', {}, d.steps >= 1000 ? (d.steps / 1000).toFixed(1) + 'k' : String(d.steps)),
          h('small', {}, new Date(d.day + 'T12:00').toLocaleDateString(undefined, { weekday: 'short' }))))),
      hasSensor()
        ? (counting ? h('p', { class: 'live' }, '🟢 Counting now. It continues when the screen is locked.') : h('button', { class: 'primary', onclick: () => startCounting(true) }, '👟 Start counting my steps'))
        : h('p', { class: 'fine' }, 'Step counting works in the Android app.'),
      h('p', { class: 'fine' }, (counting ? 'Walk at least 10 steps with the phone. The sensor may wait a few seconds before it shows them. ' : '') + 'Calories and distance are estimates from your steps, height and weight.'),
      ...(counting ? [h('button', { class: 'small', onclick: stopCounting }, 'Stop counting')] : []));
  }

  const field = (label, ph, value) => {
    const i = h('input', { type: 'number', inputMode: 'decimal', step: 'any', min: '0', placeholder: ph || '', value: value == null ? '' : String(value), 'aria-label': label });
    return [h('div', {}, h('label', { class: 'f' }, label), i), i];
  };
  function form(title, body, onSave, note) {
    const o = sheet(title, h('div', {}, body, note ? h('p', { class: 'fine' }, note) : null),
      h('div', {}, h('button', { onclick: () => o.close() }, 'Cancel'), h('button', { class: 'primary', onclick: () => {
        try { onSave(); save(); o.close(); } catch (e) { toast(e.message); }
      } }, 'Save')));
  }
  function profile() {
    const p = s.profile;
    const us = p.units === 'us';
    const [a, w] = field(us ? 'Weight (lb)' : 'Weight (kg)', '', us ? Math.round(p.kg * 2.20462) : p.kg);
    const [b, ht] = field(us ? 'Height (inches)' : 'Height (cm)', '', us ? Math.round(p.cm / 2.54) : p.cm);
    const [c, g] = field('Daily step goal', '', p.goal);
    const units = h('select', {}, h('option', { value: 'us', selected: us }, 'lb, inches, miles'), h('option', { value: 'metric', selected: !us }, 'kg, cm, km'));
    const sync = () => { const m = units.value === 'metric'; a.firstChild.textContent = m ? 'Weight (kg)' : 'Weight (lb)'; b.firstChild.textContent = m ? 'Height (cm)' : 'Height (inches)'; };
    let was = p.units;
    units.addEventListener('change', () => {
      if (units.value !== was) {
        const k = units.value === 'metric' ? [1 / 2.20462, 2.54] : [2.20462, 1 / 2.54];
        w.value = String(Math.round(Number(w.value) * k[0]));
        ht.value = String(Math.round(Number(ht.value) * k[1]));
        was = units.value;
      }
      sync();
    });
    form('My details', h('div', { class: 'g2' }, a, b, c, h('div', {}, h('label', { class: 'f' }, 'Units'), units)), () => {
      const m = units.value === 'metric';
      const kg = m ? Number(w.value) : Number(w.value) / 2.20462, cm = m ? Number(ht.value) : Number(ht.value) * 2.54, goal = Number(g.value);
      if (!(kg >= 20 && kg <= 350) || !(cm >= 80 && cm <= 250)) throw new Error('Please check weight and height');
      if (!(goal >= 500 && goal <= 100000)) throw new Error('The goal must be between 500 and 100,000 steps');
      s.profile = { kg, cm, goal: Math.round(goal), units: units.value };
      drawToday();
    }, 'Used only on this phone to estimate calories and distance.');
  }

  function show() {
    ui = { today: h('div', { class: 'panel' }) };
    $app.replaceChildren(
      h('header', {}, h('button', { class: 'icon', 'aria-label': 'Back to all maps', onclick: showHome }, '←'), h('h1', {}, 'Steps 👟'),
        h('button', { class: 'icon', 'aria-label': 'My details', onclick: profile }, '👤'),
),
      h('div', { class: 'home' }, h('div', { class: 'inner' },
        h('h2', {}, 'Today'), ui.today,
        h('p', { class: 'fine' }, 'Tap 👤 to set your height, weight and daily goal. Your step data stays on this phone.'))));
    drawToday();
  }

  window.MMHealth = { show, data: () => ({ days: s.days, profile: s.profile }), hasData: () => Object.values(s.days).some(Boolean), importData: (x) => { s = H.merge(s, x); save(); } };
  startCounting(false);
})();
