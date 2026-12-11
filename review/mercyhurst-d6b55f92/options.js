{
  const P = window.MercyhurstPlates;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const STORE = 'mercyhurst-options-v1';

  const SCENES = [
    { id: 'starting', name: 'Starting Soon' },
    { id: 'matchup', name: 'Matchup' },
    { id: 'rosters', name: 'Rosters' },
    { id: 'gameplay', name: 'Gameplay', noBg: true },
    { id: 'brb', name: 'Be Right Back' },
    { id: 'post', name: 'Post-match' }
  ];

  const SLIDERS = [
    { key: 'detail', label: 'Detail', lo: 'Minimal', hi: 'Complex' },
    { key: 'smooth', label: 'Edges', lo: 'Sharp', hi: 'Smooth' },
    { key: 'energy', label: 'Motion', lo: 'Calm', hi: 'Energetic' },
    { key: 'mood', label: 'Brightness', lo: 'Darker', hi: 'Brighter' },
    { key: 'reflect', label: 'Reflection', lo: 'None', hi: 'Deep' }
  ];

  const CHOICES = [
    { key: 'lead', label: 'Lead color', opts: [
      { v: 'navy', t: 'Navy', dot: '#002554' },
      { v: 'even', t: 'Even', dot: 'linear-gradient(90deg,#002554 50%,#00594E 50%)' },
      { v: 'green', t: 'Green', dot: '#00594E' }] },
    { key: 'accent', label: 'Accent', opts: [
      { v: 'amber', t: 'Beacon amber', dot: '#F4B43A', hex: '#F4B43A' },
      { v: 'shoal', t: 'Lake teal', dot: '#3FBFA0', hex: '#3FBFA0' },
      { v: 'gold', t: 'Jersey gold', dot: '#C9A44A', hex: '#C9A44A' },
      { v: 'white', t: 'Ice white', dot: '#FFFFFF', hex: '#FFFFFF' }] },
    { key: 'type', label: 'Headline type', opts: [
      { v: 'condensed', t: 'Condensed', face: "'Big Shoulders'", w: 900, sample: 'LAKERS' },
      { v: 'varsity', t: 'Varsity', face: "'Graduate'", w: 400, sample: 'LAKERS' },
      { v: 'heritage', t: 'Heritage', face: "'Instrument Serif'", w: 400, sample: 'LAKERS' }] },
    { key: 'logo', label: 'Logo', opts: [
      { v: 'esports', t: 'Esports M', img: 'assets/leagueos-avatar-preview.png', pad: 0.077 },
      { v: 'athletics', t: 'Athletics M', img: 'assets/athletics-logo-main.svg', pad: 0 },
      { v: 'shield', t: 'Shield', img: 'assets/university-footer-logo.svg', pad: 0 }] }
  ];

  const TYPES = {
    condensed: { head: "'Big Shoulders',sans-serif", hw: 900, hs: 1, hcase: 'uppercase', hls: '-.01em' },
    varsity: { head: "'Graduate',serif", hw: 400, hs: 0.62, hcase: 'uppercase', hls: '0' },
    heritage: { head: "'Instrument Serif',serif", hw: 400, hs: 0.9, hcase: 'uppercase', hls: '.01em' }
  };
  const LEADS = {
    navy: { panel: '#002554', tag: '#00594E' },
    even: { panel: '#0B2A40', tag: '#00594E' },
    green: { panel: '#003F38', tag: '#002554' }
  };

  const PRESETS = [
    { id: 'proposed', name: 'Proposed', sub: 'Our recommendation',
      v: { detail: 60, smooth: 65, energy: 50, mood: 50, reflect: 55, lead: 'navy', accent: 'amber', type: 'condensed', logo: 'esports',
        bg: { starting: 'plate-04', matchup: 'plate-03', rosters: 'plate-01', brb: 'plate-02', post: 'plate-06' } } },
    { id: 'clean', name: 'Clean and modern', sub: 'Quiet, sharp, flat',
      v: { detail: 15, smooth: 25, energy: 25, mood: 45, reflect: 30, lead: 'navy', accent: 'shoal', type: 'condensed', logo: 'esports',
        bg: { starting: 'plate-04', matchup: 'plate-01', rosters: 'plate-01', brb: 'plate-07', post: 'plate-05' } } },
    { id: 'gamenight', name: 'Big game night', sub: 'Busy, bright, loud',
      v: { detail: 92, smooth: 20, energy: 92, mood: 42, reflect: 80, lead: 'even', accent: 'amber', type: 'condensed', logo: 'esports',
        bg: { starting: 'plate-08', matchup: 'plate-03', rosters: 'plate-02', brb: 'plate-02', post: 'plate-06' } } },
    { id: 'heritage', name: 'Heritage', sub: 'Shield, serif, calm',
      v: { detail: 45, smooth: 90, energy: 22, mood: 56, reflect: 50, lead: 'navy', accent: 'white', type: 'heritage', logo: 'shield',
        bg: { starting: 'plate-05', matchup: 'plate-01', rosters: 'plate-07', brb: 'plate-05', post: 'plate-06' } } }
  ];

  const clone = (o) => JSON.parse(JSON.stringify(o));
  let state = Object.assign(clone(PRESETS[0].v), { preset: 'proposed', base: 'proposed', who: '', notes: '' });
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && typeof saved === 'object') state = Object.assign(state, saved, { bg: Object.assign({}, state.bg, saved.bg || {}) });
  } catch (e) { /* storage unavailable */ }
  let scene = 'starting';
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const opt = (key, v) => CHOICES.find((c) => c.key === key).opts.find((o) => o.v === v) || CHOICES.find((c) => c.key === key).opts[0];
  const plateName = (id) => (P.list.find((p) => p.id === id) || {}).name || id;
  const word = (v, lo, hi) => v < 20 ? 'very ' + lo.toLowerCase() : v < 40 ? lo.toLowerCase() : v <= 60 ? 'balanced' : v <= 80 ? hi.toLowerCase() : 'very ' + hi.toLowerCase();

  // ---------- Build controls ----------
  $('#presets').innerHTML = PRESETS.map((p) =>
    `<button type="button" data-preset="${p.id}" aria-pressed="false"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></button>`).join('');

  $('#sliders').innerHTML = SLIDERS.map((s) => `
    <div class="sl">
      <div class="sl-top"><label for="sl-${s.key}">${s.label}</label><output id="out-${s.key}" for="sl-${s.key}"></output></div>
      <input type="range" id="sl-${s.key}" data-key="${s.key}" min="0" max="100" step="1" aria-describedby="ends-${s.key}">
      <div class="sl-ends" id="ends-${s.key}"><span>${s.lo}</span><span>${s.hi}</span></div>
    </div>`).join('');

  $('#choices').innerHTML = CHOICES.map((c) => `
    <fieldset class="ch"><legend>${c.label}</legend><div class="seg">${c.opts.map((o) => `
      <label><input type="radio" name="${c.key}" value="${o.v}">
        ${o.dot ? `<span class="dot" style="background:${o.dot}"></span>` : ''}
        ${o.face ? `<span class="face" style="font-family:${o.face};font-weight:${o.w}">${o.sample}</span>` : ''}
        ${o.img ? `<img src="${o.img}" alt="">` : ''}
        <small>${o.t}</small></label>`).join('')}</div></fieldset>`).join('');

  const tabs = $('#tabs');
  tabs.innerHTML = SCENES.map((s) => `<button type="button" role="tab" data-scene="${s.id}" aria-selected="false">${s.name}</button>`).join('') +
    '<button type="button" id="pause" aria-pressed="false">Pause</button>';

  const strip = $('#strip');
  strip.innerHTML = P.list.map((p) =>
    `<button type="button" role="radio" aria-checked="false" data-plate="${p.id}"><canvas width="320" height="180"></canvas><span>${esc(p.name)}</span></button>`).join('');

  // ---------- Stage ----------
  const stage = $('#stage'), wrap = $('#stage-wrap'), canvas = $('#plate');
  const ctx = canvas.getContext('2d', { alpha: false });
  const fit = new ResizeObserver(() => { stage.style.transform = `scale(${wrap.clientWidth / 1920})`; });
  fit.observe(wrap);
  const marks = {};
  CHOICES.find((c) => c.key === 'logo').opts.forEach((o) => { const im = new Image(); im.src = o.img; marks[o.v] = im; });

  const style = () => ({
    detail: state.detail / 100, smooth: state.smooth / 100, energy: state.energy / 100, mood: state.mood / 100,
    lead: state.lead, accent: opt('accent', state.accent).hex
  });
  const drawOpts = () => ({ style: style(), mark: marks[state.logo], markPad: opt('logo', state.logo).pad, reflect: state.reflect / 100 * 0.6 });

  function reflect() {
    $$('.below', stage).forEach((n) => n.remove());
    $$('.scene .above', stage).forEach((el) => {
      const copy = el.cloneNode(true);
      copy.className = 'below';
      copy.setAttribute('aria-hidden', 'true');
      el.after(copy);
    });
  }

  function apply() {
    const root = document.documentElement.style;
    const t = TYPES[state.type] || TYPES.condensed, l = LEADS[state.lead] || LEADS.navy;
    root.setProperty('--r', Math.round(state.smooth * 0.28) + 'px');
    root.setProperty('--pt', Math.round((100 - state.smooth) * 0.36) + 'px');
    root.setProperty('--panel', l.panel);
    root.setProperty('--tag', l.tag);
    root.setProperty('--accent', opt('accent', state.accent).hex);
    root.setProperty('--head', t.head);
    root.setProperty('--hw', t.hw);
    root.setProperty('--hs', t.hs);
    root.setProperty('--hcase', t.hcase);
    root.setProperty('--hls', t.hls);
    root.setProperty('--refl', (state.reflect / 100 * 0.6).toFixed(3));
    root.setProperty('--crawl', Math.round(60 - state.energy * 0.4) + 's');
    $('#ripple-map').setAttribute('scale', String(Math.round(6 + state.energy * 0.32)));
    $('#ripple-anim').setAttribute('dur', (12 - state.energy * 0.08).toFixed(1) + 's');
    const d = state.detail / 100;
    $$('[data-detail]', stage).forEach((el) => {
      if (d < parseFloat(el.dataset.detail)) el.setAttribute('data-off', ''); else el.removeAttribute('data-off');
    });
    const items = d < 0.35
      ? ['Rocket League: Mercyhurst 4, Opponent 1', 'Valorant: Mercyhurst 2, Opponent 1']
      : ['Rocket League: Mercyhurst 4, Opponent 1', 'Marvel Rivals: Mercyhurst 2, Opponent 0', 'League of Legends: Thursday 8:00 PM', 'Valorant: Mercyhurst 2, Opponent 1'];
    const line = items.join('  ') + '  ';
    $('#mq-track').textContent = line + line;
    $$('.logo', stage).forEach((img) => { img.src = opt('logo', state.logo).img; });
    reflect();
    syncControls();
    renderSummary();
    thumbsSoon();
    if (!playing) drawFrame(1.6);
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function syncControls() {
    SLIDERS.forEach((s) => {
      $('#sl-' + s.key).value = state[s.key];
      $('#out-' + s.key).textContent = word(state[s.key], s.lo, s.hi);
    });
    CHOICES.forEach((c) => { $$(`input[name="${c.key}"]`).forEach((i) => { i.checked = i.value === state[c.key]; }); });
    $$('#presets button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === state.preset)));
    $('#who').value = state.who || '';
    $('#notes').value = state.notes || '';
    syncScene();
  }

  function syncScene() {
    const sc = SCENES.find((s) => s.id === scene);
    $$('#tabs [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.scene === scene)));
    $$('.scene', stage).forEach((s) => s.classList.toggle('on', s.dataset.scene === scene));
    $('#gamefeed').hidden = !sc.noBg;
    $('#marquee').classList.toggle('hide', !!sc.noBg);
    $('#bg-title').textContent = sc.noBg ? 'Gameplay background' : 'Background for ' + sc.name;
    strip.classList.toggle('none', !!sc.noBg);
    strip.hidden = !!sc.noBg;
    const cur = state.bg[scene];
    $('#bg-note').textContent = sc.noBg
      ? 'Gameplay has no background: the scoreboard sits over the game itself.'
      : (P.list.find((p) => p.id === cur) || {}).note || '';
    $$('button', strip).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.plate === cur)));
    const pl = P.list.find((p) => p.id === cur);
    stage.classList.toggle('on-light', !sc.noBg && !!pl && pl.tone === 'light');
    $('#pause').textContent = playing ? 'Pause' : 'Play';
    $('#pause').setAttribute('aria-pressed', String(!playing));
  }

  // ---------- Drawing ----------
  let start = performance.now(), last = -1e9, thumbTimer = 0;
  function drawFrame(t) { const sc = SCENES.find((s) => s.id === scene); if (!sc.noBg) P.draw(ctx, state.bg[scene], t, drawOpts()); }
  function speed() { return 0.35 + state.energy / 100 * 1.3; }
  let clockT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!playing || now - last < 1000 / 30) return;
    clockT += (now - last > 200 ? 33 : now - last) / 1000 * speed();
    last = now;
    drawFrame(clockT);
  }
  function thumbsSoon() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => {
      $$('canvas', strip).forEach((c) => {
        const g = c.getContext('2d', { alpha: false });
        g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0);
        P.draw(g, c.parentNode.dataset.plate, 1.6, drawOpts());
      });
    }, 160);
  }

  // ---------- Events ----------
  function changed(mut) {
    mut();
    if (state.preset !== 'custom') { state.base = state.preset; state.preset = 'custom'; }
    apply();
  }
  $('#presets').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const p = PRESETS.find((x) => x.id === b.dataset.preset);
    Object.assign(state, clone(p.v), { preset: p.id, base: p.id });
    apply();
  });
  $('#sliders').addEventListener('input', (e) => {
    const k = e.target.dataset.key; if (!k) return;
    changed(() => { state[k] = Number(e.target.value); });
  });
  $('#choices').addEventListener('change', (e) => {
    if (e.target.type !== 'radio') return;
    changed(() => { state[e.target.name] = e.target.value; });
  });
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'pause') { playing = !playing; document.body.classList.toggle('paused', !playing); syncScene(); if (!playing) drawFrame(clockT); return; }
    scene = b.dataset.scene; syncScene(); drawFrame(clockT);
  });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const list = $$('#tabs [role=tab]'), i = list.findIndex((b) => b.dataset.scene === scene);
    const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
    scene = next.dataset.scene; next.focus(); syncScene(); drawFrame(clockT);
  });
  strip.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    changed(() => { state.bg[scene] = b.dataset.plate; });
  });
  $('#who').addEventListener('input', (e) => { state.who = e.target.value; renderSummary(); try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (x) { /* ignore */ } });
  $('#notes').addEventListener('input', (e) => { state.notes = e.target.value; renderSummary(); try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (x) { /* ignore */ } });
  $('#reset').addEventListener('click', () => {
    Object.assign(state, clone(PRESETS[0].v), { preset: 'proposed', base: 'proposed' });
    apply();
  });
  $('#copy').addEventListener('click', async () => {
    const text = summaryText();
    try { await navigator.clipboard.writeText(text); $('#copied').textContent = 'Copied. Paste it into your reply.'; }
    catch (e) {
      const r = $('#sum-raw'); r.focus(); r.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* unsupported */ }
      $('#copied').textContent = ok ? 'Copied. Paste it into your reply.' : 'Press Ctrl+C (or Cmd+C) to copy the selected text.';
    }
  });
  setInterval(() => {
    if (!playing) return;
    const el = $('[data-countdown]'); const [m, s] = el.textContent.split(':').map(Number);
    let left = m * 60 + s; left = left > 0 ? left - 1 : 299;
    el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }, 1000);

  // ---------- Summary ----------
  function rows() {
    const presetName = (id) => (PRESETS.find((p) => p.id === id) || {}).name || id;
    const out = [['Starting point', state.preset === 'custom' ? 'Custom, adjusted from ' + presetName(state.base) : presetName(state.preset)]];
    SLIDERS.forEach((s) => out.push([s.label, `${state[s.key]} of 100 (${word(state[s.key], s.lo, s.hi)}; ${s.lo} to ${s.hi})`]));
    CHOICES.forEach((c) => out.push([c.label, opt(c.key, state[c.key]).t]));
    SCENES.filter((s) => !s.noBg).forEach((s) => out.push([s.name + ' background', plateName(state.bg[s.id])]));
    if (state.who) out.push(['Name', state.who]);
    if (state.notes) out.push(['Notes', state.notes]);
    return out;
  }
  function summaryText() {
    return 'Mercyhurst Esports broadcast design selections\n' + rows().map(([k, v]) => k + ': ' + v).join('\n');
  }
  function renderSummary() {
    $('#sum-list').innerHTML = rows().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    $('#sum-raw').value = summaryText();
  }

  Promise.all([
    document.fonts.load('900 40px "Big Shoulders"'),
    document.fonts.load('400 40px "Graduate"'),
    document.fonts.load('400 40px "Instrument Serif"'),
    document.fonts.load('500 16px "Plex Mono"'),
    ...Object.values(marks).map((im) => new Promise((r) => { if (im.complete) r(); else { im.onload = r; im.onerror = r; } }))
  ]).then(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('scene') && SCENES.some((s) => s.id === q.get('scene'))) scene = q.get('scene');
    if (q.get('preset')) { const p = PRESETS.find((x) => x.id === q.get('preset')); if (p) Object.assign(state, clone(p.v), { preset: p.id, base: p.id }); }
    apply();
    drawFrame(1.6);
    clockT = 1.6;
    requestAnimationFrame(loop);
  });
}
