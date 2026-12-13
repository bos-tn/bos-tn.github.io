{
  const P = window.MercyhurstPlates;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const STORE = 'mercyhurst-show-v1';
  const LOOK_STORE = 'mercyhurst-options-v1';
  const W = 1920, H = 1080, WL = P.waterline || 620;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---------- Stream look picks from the other page, if this browser has them ----------
  const LOOK_DEFAULT = { detail: 60, smooth: 65, energy: 50, mood: 50, reflect: 55, lead: 'navy', accent: 'amber', type: 'condensed', logo: 'esports',
    bg: { starting: 'plate-04', matchup: 'plate-03', rosters: 'plate-01', brb: 'plate-02', post: 'plate-06' } };
  let look = clone(LOOK_DEFAULT), lookFound = false;
  try {
    const s = JSON.parse(localStorage.getItem(LOOK_STORE) || 'null');
    if (s && typeof s === 'object') { look = Object.assign(look, s, { bg: Object.assign({}, look.bg, s.bg || {}) }); lookFound = true; }
  } catch (e) { /* storage unavailable */ }

  const ACCENTS = { amber: '#F4B43A', shoal: '#3FBFA0', gold: '#C9A44A', white: '#FFFFFF' };
  const LOGOS = {
    esports: { t: 'Esports M', img: 'assets/leagueos-avatar-preview.png', pad: 0.077 },
    athletics: { t: 'Athletics M', img: 'assets/athletics-logo-main.svg', pad: 0 },
    shield: { t: 'Shield', img: 'assets/university-footer-logo.svg', pad: 0 }
  };
  const TYPES = {
    condensed: { face: "'Big Shoulders'", w: 900, s: 1 },
    varsity: { face: "'Graduate'", w: 400, s: 0.62 },
    heritage: { face: "'Instrument Serif'", w: 400, s: 0.9 }
  };
  const marks = {};
  Object.keys(LOGOS).forEach((k) => { const im = new Image(); im.src = LOGOS[k].img; marks[k] = im; });
  const plateOpts = () => ({
    style: { detail: look.detail / 100, smooth: look.smooth / 100, energy: look.energy / 100, mood: look.mood / 100, lead: look.lead, accent: ACCENTS[look.accent] || ACCENTS.amber },
    mark: marks[look.logo] || marks.esports, markPad: (LOGOS[look.logo] || LOGOS.esports).pad, reflect: look.reflect / 100 * 0.6
  });
  const isLight = (id) => { const p = P.list.find((x) => x.id === id); return !!p && p.tone === 'light'; };

  // ======================================================================
  // Part 1: the show
  // ======================================================================
  const GAMES = [
    { v: 'lol', t: 'League of Legends', unit: 'Game', game: 32, brk: 8, series: 3 },
    { v: 'rivals', t: 'Marvel Rivals', unit: 'Map', game: 18, brk: 4, series: 3 },
    { v: 'ow', t: 'Overwatch', unit: 'Map', game: 20, brk: 4, series: 3 },
    { v: 'rl', t: 'Rocket League', unit: 'Game', game: 7, brk: 2, series: 5 },
    { v: 'val', t: 'VALORANT', unit: 'Map', game: 40, brk: 5, series: 3 }
  ];

  const SCENES = [
    { id: 'starting', name: 'Starting Soon', line: 'Countdown to the first game.', plate: () => look.bg.starting, lock: true },
    { id: 'thisweek', name: 'This Week', line: "The week's NECC matches and results.", plate: () => 'plate-01' },
    { id: 'matchup', name: 'Matchup', line: 'Both teams with logos and players.', plate: () => look.bg.matchup },
    { id: 'rosters', name: 'Rosters', line: 'Numbered player lists for both teams.', plate: () => look.bg.rosters },
    { id: 'scoreboard', name: 'Scoreboard', line: 'Score bar over the game.', kind: 'game', lock: true },
    { id: 'stats', name: 'Rocket League Stats', line: 'Player stats after each game. The stream cuts to it on its own.', plate: () => 'plate-07', only: 'rl' },
    { id: 'playercams', name: 'Player cams', line: 'A window with the spectated player on camera.', kind: 'cam', need: 'Three player cameras', only: 'rl' },
    { id: 'castercam', name: 'Caster cam', line: 'The casters on camera between games.', kind: 'cam', need: 'A webcam on the casters' },
    { id: 'comproom', name: 'Comp room', line: 'The team at their PCs.', kind: 'cam', need: 'A camera in the room' },
    { id: 'crowd', name: 'Crowd cam', line: 'Fans watching in the room.', kind: 'cam', need: 'A camera on the audience' },
    { id: 'brb', name: 'Be Right Back', line: 'Breaks and technical pauses.', plate: () => look.bg.brb },
    { id: 'post', name: 'Post-match', line: 'Final score and a sign-off countdown.', plate: () => look.bg.post, lock: true }
  ];

  const BETWEEN = [
    { v: 'brb', t: 'Be Right Back' },
    { v: 'stats', t: 'Rocket League Stats', only: 'rl' },
    { v: 'castercam', t: 'Caster cam' },
    { v: 'comproom', t: 'Comp room' }
  ];

  const MATCH = [
    { key: 'game', label: 'Game to plan for', opts: GAMES.map((g) => ({ v: g.v, t: g.t })) },
    { key: 'series', label: 'Series length', opts: [1, 3, 5, 7].map((n) => ({ v: n, t: 'Best of ' + n })) },
    { key: 'pre', label: 'Starting Soon countdown', opts: [5, 10, 15, 20].map((n) => ({ v: n, t: n + ' min' })) },
    { key: 'between', label: 'Between games', opts: BETWEEN },
    { key: 'post', label: 'Post-match countdown', opts: [1, 2, 5].map((n) => ({ v: n, t: n + ' min' })) }
  ];
  const EXTRAS = [
    { key: 'casters', label: 'Casters', opts: [{ v: 0, t: 'None' }, { v: 1, t: 'One' }, { v: 2, t: 'Two' }] },
    { key: 'ticker', label: 'Ticker at the bottom', opts: [{ v: 'league', t: 'League scores' }, { v: 'social', t: 'Social handle' }, { v: 'off', t: 'Off' }] },
    { key: 'popups', label: 'Score pop-ups from other matches', opts: [{ v: 'on', t: 'On' }, { v: 'off', t: 'Off' }] },
    { key: 'lower', label: 'Name captions for casters and players', opts: [{ v: 'on', t: 'On' }, { v: 'off', t: 'Off' }] },
    { key: 'music', label: 'Music on breaks', opts: [{ v: 'on', t: 'On' }, { v: 'off', t: 'Off' }] },
    { key: 'video', label: 'Highlight video on Starting Soon', opts: [{ v: 'yes', t: 'Yes, we send clips' }, { v: 'no', t: 'No' }] },
    { key: 'win', label: 'After a Mercyhurst win', opts: [{ v: 'bell', t: 'Spirit Bell, "Lakers win"' }, { v: 'plain', t: 'Same as a loss' }] }
  ];

  const SHOW_PRESETS = [
    { id: 'standard', name: 'Recommended', sub: 'Full pre-show, casters, scores',
      v: { scenes: { thisweek: true, matchup: true, rosters: true, stats: true, playercams: false, castercam: false, comproom: false, crowd: false, brb: true },
        pre: 10, between: 'brb', post: 2, casters: 2, ticker: 'league', popups: 'on', lower: 'on', music: 'on', video: 'yes', win: 'bell' } },
    { id: 'lean', name: 'Lean', sub: 'Fewest scenes, no casters',
      v: { scenes: { thisweek: false, matchup: false, rosters: false, stats: false, playercams: false, castercam: false, comproom: false, crowd: false, brb: true },
        pre: 5, between: 'brb', post: 1, casters: 0, ticker: 'social', popups: 'off', lower: 'off', music: 'on', video: 'no', win: 'bell' } },
    { id: 'full', name: 'Full production', sub: 'Every scene and camera',
      v: { scenes: { thisweek: true, matchup: true, rosters: true, stats: true, playercams: true, castercam: true, comproom: true, crowd: true, brb: true },
        pre: 15, between: 'castercam', post: 2, casters: 2, ticker: 'league', popups: 'on', lower: 'on', music: 'on', video: 'yes', win: 'bell' } },
    { id: 'cams', name: 'Room cameras', sub: 'Lean, plus the team on camera',
      v: { scenes: { thisweek: false, matchup: true, rosters: false, stats: true, playercams: false, castercam: false, comproom: true, crowd: true, brb: true },
        pre: 10, between: 'comproom', post: 2, casters: 0, ticker: 'league', popups: 'on', lower: 'on', music: 'on', video: 'no', win: 'bell' } }
  ];

  // ======================================================================
  // Part 2: stingers
  // ======================================================================
  const LENGTHS = { quick: 0.8, standard: 1.2, long: 1.6 };
  const LEADS = {
    navy: { main: '#002554', alt: '#00594E', deep: '#011A2E' },
    green: { main: '#00594E', alt: '#002554', deep: '#00332D' }
  };
  const CUT = 0.5; // every concept is fully covered from 0.42 to 0.58 of its length
  const inT = (p, a = 0, d = 0.42) => io(clamp((p - a) / d));
  const outT = (p, a = 0.58, d = 0.42) => io(clamp((p - a) / d));
  const markIn = (p) => clamp((p - 0.3) / 0.1) * clamp((0.7 - p) / 0.1);

  function drawMark(g, o, cx, baseY, size, alpha, reflect) {
    const im = o.mark;
    if (!im || alpha <= 0 || !im.complete) return;
    const iw = im.naturalWidth || 512, ih = im.naturalHeight || 512;
    const s = size / Math.max(iw, ih), w = iw * s, h = ih * s;
    const y = baseY - h + h * o.markPad;
    g.save();
    g.globalAlpha = alpha * 0.55;
    const halo = g.createRadialGradient(cx, baseY - h / 2, 0, cx, baseY - h / 2, size * 0.9);
    halo.addColorStop(0, 'rgba(233,242,238,.28)');
    halo.addColorStop(1, 'rgba(233,242,238,0)');
    g.fillStyle = halo;
    g.fillRect(cx - size, baseY - h / 2 - size, size * 2, size * 2);
    g.globalAlpha = alpha;
    g.drawImage(im, cx - w / 2, y, w, h);
    if (reflect) {
      g.globalAlpha = alpha * 0.22;
      g.translate(0, baseY * 2);
      g.scale(1, -1);
      g.drawImage(im, cx - w / 2, y, w, h);
    }
    g.restore();
  }
  function waveY(x, y, p, amp) {
    return y + Math.sin(x * 0.0062 + p * 15) * amp + Math.sin(x * 0.0147 - p * 22) * amp * 0.45;
  }
  function wobbleCircle(g, cx, cy, r, p, amp, n) {
    for (let i = 0; i <= 96; i++) {
      const a = i / 96 * Math.PI * 2, rr = Math.max(0, r + Math.sin(a * n + p * 18) * amp);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.closePath();
  }
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  const SNOW = (() => { const r = rng(42), out = []; for (let i = 0; i < 170; i++) out.push({ y: r() * H, x: r(), len: 60 + r() * 220, sp: 0.6 + r() * 1.2, w: 1 + r() * 3.5, a: 0.35 + r() * 0.55 }); return out; })();

  const CONCEPTS = [
    { id: 'rise', thumb: 0.22, name: 'Waterline Rise', feel: 'Calm', sfx: 'water', sound: 'Low swell of water',
      idea: 'Lake water rises over the screen and the logo surfaces on the waterline. The water drains away to show the next scene.',
      draw(g, p, o) {
        const y = p < CUT ? lerp(H + 90, -90, inT(p)) : lerp(-90, H + 90, outT(p));
        if (y >= H + 80) return;
        const amp = 22 + 14 * Math.sin(p * Math.PI);
        g.save();
        g.beginPath();
        g.moveTo(0, H + 200);
        for (let x = 0; x <= W; x += 24) g.lineTo(x, waveY(x, y, p, amp));
        g.lineTo(W, H + 200);
        g.closePath();
        const gr = g.createLinearGradient(0, y, 0, y + H);
        gr.addColorStop(0, o.c.main); gr.addColorStop(0.6, o.c.deep); gr.addColorStop(1, o.c.deep);
        g.fillStyle = gr;
        g.fill();
        g.clip();
        const m = markIn(p);
        if (m > 0) {
          g.globalAlpha = m * 0.5;
          g.fillStyle = o.shoal;
          g.fillRect(0, WL - 1, W, 3);
          g.globalAlpha = 1;
          drawMark(g, o, W / 2, WL, 330, m, true);
        }
        g.restore();
        g.save();
        g.beginPath();
        for (let x = 0; x <= W; x += 24) { const yy = waveY(x, y, p, amp); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
        g.strokeStyle = o.shoal; g.lineWidth = 6; g.stroke();
        g.globalAlpha = 0.35; g.strokeStyle = '#E9F2EE'; g.lineWidth = 2;
        g.translate(0, 16); g.stroke();
        g.restore();
      } },

    { id: 'split', thumb: 0.2, name: 'Horizon Split', feel: 'Clean', sfx: 'whoosh', sound: 'Short whoosh',
      idea: 'A line draws across the waterline, then two panels close on it from above and below. They part again on the new scene.',
      draw(g, p, o) {
        const line = p < CUT ? io(clamp(p / 0.16)) : 1 - io(clamp((p - 0.84) / 0.16));
        const top = p < CUT ? inT(p, 0.1, 0.32) : 1 - outT(p, 0.58, 0.3);
        const bot = p < CUT ? inT(p, 0.14, 0.28) : 1 - outT(p, 0.62, 0.3);
        g.save();
        if (top > 0) {
          const gt = g.createLinearGradient(0, 0, 0, WL);
          gt.addColorStop(0, o.c.main); gt.addColorStop(1, o.c.alt);
          g.fillStyle = gt;
          g.fillRect(0, WL - WL * top, W, WL * top);
        }
        if (bot > 0) {
          const gb = g.createLinearGradient(0, WL, 0, H);
          gb.addColorStop(0, o.c.alt); gb.addColorStop(1, o.c.deep);
          g.fillStyle = gb;
          g.fillRect(0, WL, W, (H - WL) * bot);
        }
        const m = markIn(p);
        if (m > 0) drawMark(g, o, W / 2, WL - 6, 330, m, true);
        if (line > 0) {
          const half = W / 2 * line;
          g.fillStyle = o.acc;
          g.shadowColor = o.acc; g.shadowBlur = 24;
          g.fillRect(W / 2 - half, WL - 3, half * 2, 6);
        }
        g.restore();
      } },

    { id: 'ripple', thumb: 0.2, name: 'Ripple', feel: 'Calm', sfx: 'drop', sound: 'Water drop, then a soft swell',
      idea: 'A drop lands on the waterline and its ring of water fills the screen. The next scene opens from the center of the ring.',
      draw(g, p, o) {
        const cx = W / 2, cy = WL, R = 1250;
        g.save();
        if (p < CUT) {
          const r = inT(p, 0.04, 0.38) * R;
          if (p < 0.06) { g.fillStyle = o.shoal; g.beginPath(); g.arc(cx, cy - 300 + p / 0.06 * 300, 10, 0, Math.PI * 2); g.fill(); }
          [1, 2].forEach((k) => {
            const rr = r + k * 70 * (1 - inT(p));
            if (r <= 0) return;
            g.globalAlpha = 0.45 / k; g.strokeStyle = o.shoal; g.lineWidth = 5;
            g.beginPath(); wobbleCircle(g, cx, cy, rr, p, 12, 7); g.stroke();
          });
          g.globalAlpha = 1;
          if (r > 0) {
            g.beginPath(); wobbleCircle(g, cx, cy, r, p, 16, 8);
            g.fillStyle = o.c.main; g.fill();
            g.strokeStyle = o.shoal; g.lineWidth = 6; g.stroke();
          }
        } else {
          const hole = outT(p, 0.58, 0.4) * R;
          g.beginPath();
          g.rect(-50, -50, W + 100, H + 100);
          if (hole > 0) wobbleCircle(g, cx, cy, hole, p, 16, 8);
          g.fillStyle = o.c.main; g.fill('evenodd');
          if (hole > 0) {
            g.beginPath(); wobbleCircle(g, cx, cy, hole, p, 16, 8);
            g.strokeStyle = o.shoal; g.lineWidth = 6; g.stroke();
          }
        }
        g.restore();
        const m = markIn(p);
        if (m > 0) drawMark(g, o, cx, cy, 330, m, true);
      } },

    { id: 'squall', thumb: 0.17, name: 'Squall', feel: 'Energetic', sfx: 'wind', sound: 'Gust of wind',
      idea: 'A band of lake-effect snow blows across the screen to a whiteout, then clears on the next scene.',
      draw(g, p, o) {
        const cx = p < CUT ? lerp(-1700, W / 2, inT(p)) : lerp(W / 2, W + 1700, outT(p));
        g.save();
        const gr = g.createLinearGradient(cx - 1500, 0, cx + 1500, 0);
        gr.addColorStop(0, 'rgba(233,242,238,0)');
        gr.addColorStop(0.1, 'rgba(233,242,238,1)');
        gr.addColorStop(0.9, 'rgba(233,242,238,1)');
        gr.addColorStop(1, 'rgba(233,242,238,0)');
        g.fillStyle = gr;
        g.fillRect(cx - 1500, 0, 3000, H);
        g.lineCap = 'round';
        SNOW.forEach((s) => {
          const x = cx - 1800 + ((s.x * 3600 + p * s.sp * 5200) % 3600);
          g.globalAlpha = s.a;
          g.strokeStyle = s.w > 3 ? o.c.alt : '#FFFFFF';
          g.lineWidth = s.w;
          g.beginPath(); g.moveTo(x, s.y); g.lineTo(x + s.len, s.y - s.len * 0.18); g.stroke();
        });
        g.restore();
        const m = markIn(p);
        if (m > 0) drawMark(g, o, W / 2, WL, 330, m, false);
      } },

    { id: 'beacon', thumb: 0.24, name: 'Beacon Sweep', feel: 'Medium', sfx: 'horn', sound: 'Low foghorn note under a whoosh',
      idea: 'A lighthouse beam sweeps across like a clock hand and paints the screen behind it. A second sweep uncovers the next scene.',
      draw(g, p, o) {
        const ox = W / 2, oy = H + 300, R = 3200;
        const ang = p < CUT ? -Math.PI + Math.PI * inT(p) : -Math.PI + Math.PI * outT(p);
        const from = p < CUT ? -Math.PI : ang, to = p < CUT ? ang : 0;
        g.save();
        if (to - from > 0.001) {
          g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, R, from, to); g.closePath();
          const gr = g.createLinearGradient(0, 0, 0, H);
          gr.addColorStop(0, o.c.main); gr.addColorStop(1, o.c.deep);
          g.fillStyle = gr; g.fill();
        }
        const live = p > 0.005 && p < 0.995 && !(p > 0.42 && p < 0.58);
        if (live) {
          const lead = p < CUT ? ang : ang;
          const fan = 0.16;
          const beam = g.createRadialGradient(ox, oy, 0, ox, oy, 2400);
          beam.addColorStop(0, o.acc); beam.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 0.55;
          g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, R, lead - fan, lead + 0.02); g.closePath();
          g.fillStyle = beam; g.fill();
          g.globalAlpha = 1;
          g.strokeStyle = o.acc; g.lineWidth = 7; g.shadowColor = o.acc; g.shadowBlur = 30;
          g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(lead) * R, oy + Math.sin(lead) * R); g.stroke();
        }
        g.restore();
        const m = markIn(p);
        if (m > 0) {
          g.save();
          g.globalAlpha = m * 0.35;
          const f = g.createRadialGradient(W / 2, WL - 160, 0, W / 2, WL - 160, 700);
          f.addColorStop(0, o.acc); f.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = f; g.fillRect(0, 0, W, H);
          g.restore();
          drawMark(g, o, W / 2, WL, 330, m, true);
        }
      } },

    { id: 'markers', thumb: 0.22, name: 'Channel Markers', feel: 'Energetic', sfx: 'slam', sound: 'Whoosh into a heavy slam',
      idea: 'A green can buoy and a navy nun buoy close like doors and lock on a pointed seam, then open on the next scene.',
      draw(g, p, o) {
        const k = p < CUT ? inT(p, 0.02, 0.38) : 1 - outT(p, 0.6, 0.38);
        const kR = p < CUT ? inT(p, 0.06, 0.36) : 1 - outT(p, 0.58, 0.38);
        if (k <= 0 && kR <= 0) return;
        const xL = lerp(-200, W / 2, k), xR = lerp(W + 200, W / 2, kR), d = 90;
        g.save();
        g.beginPath();
        g.moveTo(-10, 0); g.lineTo(xL - d, 0); g.lineTo(xL + d, H / 2); g.lineTo(xL - d, H); g.lineTo(-10, H); g.closePath();
        g.fillStyle = '#00594E'; g.fill();
        g.strokeStyle = o.shoal; g.lineWidth = 6;
        g.beginPath(); g.moveTo(xL - d, 0); g.lineTo(xL + d, H / 2); g.lineTo(xL - d, H); g.stroke();
        g.beginPath();
        g.moveTo(W + 10, 0); g.lineTo(xR - d, 0); g.lineTo(xR + d, H / 2); g.lineTo(xR - d, H); g.lineTo(W + 10, H); g.closePath();
        g.fillStyle = '#002554'; g.fill();
        const tip = Math.min(k, kR);
        if (tip > 0.96) {
          g.fillStyle = o.acc; g.shadowColor = o.acc; g.shadowBlur = 40;
          g.beginPath(); g.arc(xL + d, H / 2, 14, 0, Math.PI * 2); g.fill();
        }
        g.restore();
        const m = markIn(p);
        if (m > 0) drawMark(g, o, W / 2 - 220, WL, 300, m, false);
      } },

    { id: 'rails', thumb: 0.2, name: 'Shield Rails', feel: 'Medium', sfx: 'ticks', sound: 'Quick ticks into a whoosh',
      idea: 'The stripes from the base of the university shield drop in one after another, then fall away to show the next scene.',
      draw(g, p, o) {
        const N = 8, bw = W / N, slant = 70, order = [3, 4, 2, 5, 1, 6, 0, 7];
        g.save();
        order.forEach((i, n) => {
          const bot = lerp(-slant - 20, H + slant + 20, inT(p, n * 0.025, 0.24));
          const topY = lerp(-slant - 20, H + slant + 20, outT(p, 0.58 + n * 0.025, 0.24));
          if (bot <= topY) return;
          const x0 = i * bw - 1, x1 = (i + 1) * bw + 1;
          g.beginPath();
          g.moveTo(x0, topY); g.lineTo(x1, topY - slant);
          g.lineTo(x1, bot - slant); g.lineTo(x0, bot);
          g.closePath();
          g.fillStyle = i % 2 ? o.c.alt : o.c.main; g.fill();
          g.strokeStyle = o.acc; g.lineWidth = 5;
          g.beginPath(); g.moveTo(x0, bot); g.lineTo(x1, bot - slant); g.stroke();
        });
        g.restore();
        const m = markIn(p);
        if (m > 0) drawMark(g, o, W / 2, WL, 330, m, false);
      } },

    { id: 'bell', thumb: 0.18, name: 'Spirit Bell', feel: 'Celebration', sfx: 'bell', sound: 'Bell strike that rings out', win: true,
      idea: 'Made for wins. The bell rings: rings of light burst from the center and green floods the screen, then closes to a point.',
      draw(g, p, o) {
        const cx = W / 2, cy = WL - 120, R = 1300;
        g.save();
        [0, 0.07, 0.14].forEach((s) => {
          const t = clamp((p - s) / 0.4);
          if (t <= 0 || t >= 1) return;
          g.globalAlpha = (1 - t) * 0.9;
          g.strokeStyle = o.acc; g.lineWidth = 14 * (1 - t) + 2;
          g.shadowColor = o.acc; g.shadowBlur = 30;
          g.beginPath(); g.arc(cx, cy, io(t) * R * 1.1, 0, Math.PI * 2); g.stroke();
        });
        g.shadowBlur = 0; g.globalAlpha = 1;
        const r = p < CUT ? inT(p, 0.06, 0.36) * R : (1 - outT(p, 0.58, 0.38)) * R;
        if (r > 0) {
          const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
          gr.addColorStop(0, '#00705F'); gr.addColorStop(1, '#00473F');
          g.fillStyle = gr;
          g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
          g.strokeStyle = o.acc; g.lineWidth = 6;
          g.stroke();
        }
        if (p > 0.48 && p < 0.62) {
          const t = (p - 0.48) / 0.14;
          g.globalAlpha = (1 - t) * 0.8; g.strokeStyle = '#FFFFFF'; g.lineWidth = 4;
          for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(cx, cy, 200 + k * 90 + t * 260, 0, Math.PI * 2); g.stroke(); }
        }
        g.restore();
        const m = markIn(p);
        if (m > 0) drawMark(g, o, cx, WL, 330, m, false);
      } }
  ];

  const PAIRS = [
    { v: 'starting>matchup', t: 'Starting Soon and Matchup' },
    { v: 'brb>scoreboard', t: 'Be Right Back and the game' },
    { v: 'scoreboard>post', t: 'The game and a win' }
  ];
  const ASSIGN = [
    { key: 'every', label: 'Every scene change', first: { v: '', t: 'Not picked yet' } },
    { key: 'game', label: 'Into the game', first: { v: 'same', t: 'Same as every scene change' } },
    { key: 'win', label: 'After a Mercyhurst win', first: { v: 'same', t: 'Same as every scene change' } }
  ];
  const ST_CHOICES = [
    { key: 'len', label: 'Length', opts: [{ v: 'quick', t: 'Quick', s: '0.8 s' }, { v: 'standard', t: 'Standard', s: '1.2 s' }, { v: 'long', t: 'Long', s: '1.6 s' }] },
    { key: 'lead', label: 'Main color', opts: [{ v: 'navy', t: 'Navy', dot: '#002554' }, { v: 'green', t: 'Green', dot: '#00594E' }] },
    { key: 'acc', label: 'Light and edges', opts: [{ v: 'amber', t: 'Beacon amber', dot: ACCENTS.amber }, { v: 'shoal', t: 'Lake teal', dot: ACCENTS.shoal }, { v: 'gold', t: 'Jersey gold', dot: ACCENTS.gold }, { v: 'white', t: 'Ice white', dot: ACCENTS.white }] },
    { key: 'mark', label: 'Logo on the cover', opts: [{ v: 'esports', t: 'Esports M', img: LOGOS.esports.img }, { v: 'athletics', t: 'Athletics M', img: LOGOS.athletics.img }, { v: 'shield', t: 'Shield', img: LOGOS.shield.img }, { v: 'none', t: 'None' }] }
  ];
  const RATES = [{ v: 'love', t: 'Love it' }, { v: 'maybe', t: 'Maybe' }, { v: 'pass', t: 'Pass' }];

  // ---------- State ----------
  const DEFAULT = Object.assign(clone(SHOW_PRESETS[0].v), {
    preset: 'standard', base: 'standard', game: 'lol', series: 3,
    concept: 'split', rate: {}, every: '', gameSt: 'same', winSt: 'bell',
    len: 'standard', lead: look.lead === 'green' ? 'green' : 'navy', acc: ACCENTS[look.accent] ? look.accent : 'amber',
    mark: LOGOS[look.logo] ? look.logo : 'esports', idea: '', who: '', notes: '',
    pair: 'starting>matchup', loop: !reduce, slow: false, sound: false
  });
  let state = clone(DEFAULT);
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && typeof saved === 'object') state = Object.assign(state, saved, { scenes: Object.assign({}, state.scenes, saved.scenes || {}), rate: Object.assign({}, saved.rate || {}) });
  } catch (e) { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } };

  const gameOf = () => GAMES.find((g) => g.v === state.game) || GAMES[0];
  const avail = (sc) => !sc.only || sc.only === state.game;
  const isOn = (id) => { const sc = SCENES.find((s) => s.id === id); return !!sc && avail(sc) && (sc.lock || !!state.scenes[id]); };
  const optT = (list, v) => { const o = list.find((x) => String(x.v) === String(v)); return o ? o.t : String(v); };
  const conceptName = (id) => (CONCEPTS.find((c) => c.id === id) || {}).name || '';

  // ---------- Build show controls ----------
  function segHTML(c, cls = '') {
    return `<fieldset class="ch ${cls}"><legend>${c.label}</legend><div class="seg">${c.opts.map((o) => `
      <label${o.only ? ` data-only="${o.only}"` : ''}><input type="radio" name="${c.key}" value="${o.v}">
        ${o.dot ? `<span class="dot" style="background:${o.dot}"></span>` : ''}
        ${o.img ? `<img src="${o.img}" alt="">` : ''}
        <small>${esc(o.t)}${o.s ? `<br>${esc(o.s)}` : ''}</small></label>`).join('')}</div></fieldset>`;
  }
  $('#show-presets').innerHTML = SHOW_PRESETS.map((p) =>
    `<button type="button" data-preset="${p.id}" aria-pressed="false"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></button>`).join('');
  $('#match-choices').innerHTML = MATCH.map((c) => segHTML(c)).join('');
  $('#extra-choices').innerHTML = EXTRAS.map((c) => segHTML(c)).join('');

  $('#scenes').innerHTML = SCENES.map((s) => `
    <label class="sc${s.lock ? ' locked' : ''}" data-scene="${s.id}">
      <canvas width="320" height="180" aria-hidden="true"></canvas>
      <span class="sc-body">
        <span class="sc-top"><input type="checkbox" value="${s.id}"${s.lock ? ' checked disabled' : ''}><b>${esc(s.name)}</b></span>
        <small>${esc(s.line)}</small>
        <span class="need" data-need>${s.lock ? 'Always on' : s.need ? 'Needs: ' + esc(s.need) : ''}</span>
      </span>
    </label>`).join('');
  $$('#scenes .need').forEach((n) => { if (!n.textContent) n.remove(); });

  $('#look-note').textContent = lookFound
    ? 'Backgrounds and logo follow your picks on the Stream look page.'
    : 'Backgrounds and logo are the recommended look. Picks you make on the Stream look page show up here.';

  // ---------- Build stinger controls ----------
  $('#pair').innerHTML = PAIRS.map((p) => `<option value="${p.v}">${esc(p.t)}</option>`).join('');
  $('#assign').innerHTML = ASSIGN.map((a) => `
    <label class="field"><span>${a.label}</span>
      <select data-assign="${a.key}">
        <option value="${a.first.v}">${esc(a.first.t)}</option>
        ${CONCEPTS.map((c) => `<option value="${c.id}">${esc(c.name)}${c.win ? ' (made for wins)' : ''}</option>`).join('')}
      </select></label>`).join('');
  $('#st-choices').innerHTML = ST_CHOICES.map((c) => segHTML(c)).join('');
  $('#concepts').innerHTML = CONCEPTS.map((c) => `
    <article class="cn" data-id="${c.id}">
      <button type="button" class="cn-pick" aria-pressed="false" aria-label="Preview ${esc(c.name)}">
        <canvas width="384" height="216" aria-hidden="true"></canvas>
        <span>${esc(c.name)}<small>${esc(c.feel)}</small></span>
      </button>
      <p>${esc(c.idea)}</p>
      <fieldset class="rate"><legend class="sr">Rate ${esc(c.name)}</legend><div class="seg">
        ${RATES.map((r) => `<label><input type="radio" name="rate-${c.id}" value="${r.v}"><small>${r.t}</small></label>`).join('')}
      </div></fieldset>
    </article>`).join('');

  // ---------- Scene thumbnails and stinger scene stills ----------
  function stripes(g) {
    g.fillStyle = '#16212A'; g.fillRect(0, 0, W, H);
    g.save(); g.strokeStyle = '#1B2731'; g.lineWidth = 22;
    for (let x = -H; x < W + H; x += 62) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x - H, H); g.stroke(); }
    g.restore();
  }
  function cameraArt(g, label) {
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, '#22303B'); gr.addColorStop(1, '#121B23');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6;
    const c = [[160, 140], [W - 160, 140], [160, H - 140], [W - 160, H - 140]];
    c.forEach(([x, y]) => { const sx = x < W / 2 ? 1 : -1, sy = y < H / 2 ? 1 : -1; g.beginPath(); g.moveTo(x, y + sy * 90); g.lineTo(x, y); g.lineTo(x + sx * 90, y); g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,.28)'; g.font = "600 64px 'Plex Mono', monospace"; g.textAlign = 'center';
    g.fillText('CAMERA', W / 2, H / 2 + 20);
    g.textAlign = 'left';
    g.fillStyle = 'rgba(0,37,84,.95)'; g.fillRect(120, H - 250, 620, 96);
    g.fillStyle = '#00594E'; g.fillRect(120, H - 250, 14, 96);
    g.fillStyle = '#fff'; g.font = "800 52px 'Big Shoulders'"; g.fillText(label, 160, H - 184);
  }
  function bug(g) {
    const y = 26, h = 84, x = W / 2 - 420;
    g.fillStyle = '#00594E'; g.fillRect(x, y, 300, h);
    g.fillStyle = '#3FBFA0'; g.fillRect(x, y, 300, 5);
    g.fillStyle = '#002554'; g.fillRect(x + 300, y, 240, h);
    g.fillStyle = '#2A3A4C';
    g.beginPath(); g.moveTo(x + 540, y); g.lineTo(x + 820, y); g.lineTo(x + 840, y + h / 2); g.lineTo(x + 820, y + h); g.lineTo(x + 540, y + h); g.closePath(); g.fill();
    g.fillStyle = '#fff';
    g.font = "800 40px 'Big Shoulders'"; g.fillText('MERCY', x + 26, y + 56); g.fillText('OPP', x + 730, y + 56);
    g.font = "900 70px 'Big Shoulders'"; g.fillText('1', x + 250, y + 68); g.fillText('1', x + 566, y + 68);
    g.font = "700 26px 'Big Shoulders'"; g.textAlign = 'center'; g.fillText(gameOf().unit + ' 2 of 3', x + 420, y + 52); g.textAlign = 'left';
  }
  function mast(g, ink) {
    const im = marks[look.logo] || marks.esports;
    if (im.complete && im.naturalWidth) { const s = 92 / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, 72, 56, im.naturalWidth * s, im.naturalHeight * s); }
    g.fillStyle = ink; g.font = "800 38px 'Big Shoulders'"; g.fillText('Mercyhurst Esports', 182, 112);
  }
  function title(g, text, ink, sizeScale = 1) {
    const t = TYPES[look.type] || TYPES.condensed;
    g.fillStyle = ink;
    const size = Math.round(210 * t.s * sizeScale), up = text.toUpperCase();
    g.font = `${t.w} ${size}px ${t.face}`;
    // Same 1100 px column as the options page: wrap the last word onto the waterline.
    const words = up.split(' ');
    if (g.measureText(up).width > 1100 && words.length > 1) {
      g.fillText(words.slice(0, -1).join(' '), 120, WL - 14 - size * 0.82);
      g.fillText(words[words.length - 1], 120, WL - 14);
    } else g.fillText(up, 120, WL - 14);
  }
  function teamPlates(g) {
    const t = TYPES[look.type] || TYPES.condensed, top = WL - 250;
    g.fillStyle = '#00594E'; g.fillRect(120, top, 760, 250);
    g.fillStyle = '#2A3A4C'; g.fillRect(1040, top, 760, 250);
    const im = marks[look.logo] || marks.esports;
    if (im.complete && im.naturalWidth) { const s = 190 / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, 150, top + 30, im.naturalWidth * s, im.naturalHeight * s); }
    g.fillStyle = '#fff'; g.font = `${t.w} ${Math.round(84 * t.s)}px ${t.face}`;
    g.fillText('MERCYHURST', 370, top + 150);
    g.textAlign = 'right'; g.fillText('OPPONENT', 1770, top + 150); g.textAlign = 'left';
    g.fillStyle = '#3FBFA0'; g.font = "400 72px 'Graduate'"; g.textAlign = 'center'; g.fillText('vs', 960, top + 150); g.textAlign = 'left';
  }
  function paintScene(g, id) {
    const sc = SCENES.find((s) => s.id === id) || {};
    if (id === 'scoreboard') { stripes(g); g.fillStyle = 'rgba(255,255,255,.26)'; g.font = "600 46px 'Plex Mono', monospace"; g.textAlign = 'center'; g.fillText('Game feed', W / 2, H / 2 + 16); g.textAlign = 'left'; bug(g); return; }
    if (sc.kind === 'cam') { cameraArt(g, sc.name); if (id === 'playercams') { stripes(g); bug(g); g.fillStyle = '#0B1F33'; g.fillRect(72, H - 380, 480, 270); g.save(); g.translate(72, H - 380); g.scale(0.25, 0.25); cameraArt(g, 'Player 1'); g.restore(); } return; }
    const plate = sc.plate ? sc.plate() : 'plate-01';
    P.draw(g, plate, 1.6, plateOpts());
    const ink = isLight(plate) ? '#002554' : '#FFFFFF';
    mast(g, ink);
    if (id === 'matchup') { teamPlates(g); return; }
    const titles = { starting: 'Starting soon', thisweek: 'This week', rosters: 'Rosters', stats: 'Game stats', brb: 'Be right back', post: look.bg.post === 'plate-06' ? 'Lakers win' : 'Final' };
    title(g, titles[id] || sc.name, ink);
    if (id === 'post') { g.fillStyle = ink; g.textAlign = 'right'; g.font = `900 190px 'Big Shoulders'`; g.fillText('2–1', W - 72, 860); g.textAlign = 'left'; }
  }
  function sceneThumbs() {
    $$('#scenes .sc').forEach((el) => {
      const c = $('canvas', el), g = c.getContext('2d', { alpha: false });
      g.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0);
      paintScene(g, el.dataset.scene);
    });
  }

  const stills = {};
  function buildStills() {
    ['starting', 'matchup', 'brb', 'scoreboard', 'post'].forEach((id) => {
      const c = stills[id] || (stills[id] = document.createElement('canvas'));
      c.width = W; c.height = H;
      paintScene(c.getContext('2d', { alpha: false }), id);
    });
    if (look.bg.post !== 'plate-06') {
      // the win pair always shows the win plate
      const g = stills.post.getContext('2d', { alpha: false });
      const keep = look.bg.post; look.bg.post = 'plate-06'; paintScene(g, 'post'); look.bg.post = keep;
    }
  }

  // ---------- Stinger preview ----------
  const stCanvas = $('#st'), stx = stCanvas.getContext('2d', { alpha: false });
  const scrub = $('#scrub');
  const concept = () => CONCEPTS.find((c) => c.id === state.concept) || CONCEPTS[0];
  const dur = () => LENGTHS[state.len] || 1.2;
  const stOpts = () => ({
    c: LEADS[state.lead] || LEADS.navy, acc: ACCENTS[state.acc] || ACCENTS.amber, shoal: '#3FBFA0',
    mark: state.mark === 'none' ? null : marks[state.mark], markPad: state.mark === 'none' ? 0 : LOGOS[state.mark].pad
  });
  function paintStinger(g, cn, p, pair) {
    const [a, b] = pair.split('>');
    g.drawImage(p < CUT ? stills[a] : stills[b], 0, 0);
    cn.draw(g, p, stOpts());
  }
  let pPos = reduce ? 0.3 : 0, playing = !reduce, t0 = performance.now(), dirty = true;
  function drawPreview() { paintStinger(stx, concept(), pPos, state.pair); scrub.value = Math.round(pPos * 1000); }
  function conceptThumb(el, p) {
    const c = $('canvas', el), g = c.getContext('2d', { alpha: false });
    g.setTransform(0.2, 0, 0, 0.2, 0, 0);
    paintStinger(g, CONCEPTS.find((x) => x.id === el.dataset.id), p, 'starting>matchup');
  }
  const thumbP = (el) => (CONCEPTS.find((x) => x.id === el.dataset.id) || {}).thumb || 0.3;
  function conceptThumbs() { $$('#concepts .cn').forEach((el) => conceptThumb(el, thumbP(el))); }

  let hoverCard = null, hoverT0 = 0;
  $('#concepts').addEventListener('pointerover', (e) => { const el = e.target.closest('.cn'); if (el && el !== hoverCard && !reduce) { if (hoverCard) conceptThumb(hoverCard, thumbP(hoverCard)); hoverCard = el; hoverT0 = performance.now(); } });
  $('#concepts').addEventListener('pointerleave', () => { if (hoverCard) conceptThumb(hoverCard, thumbP(hoverCard)); hoverCard = null; });

  function loop(now) {
    requestAnimationFrame(loop);
    if (playing) {
      const slow = state.slow ? 4 : 1, d = dur() * 1000 * slow, pre = 450, post = 900;
      const el = now - t0;
      if (el < pre) pPos = 0;
      else if (el < pre + d) pPos = (el - pre) / d;
      else if (el < pre + d + post) pPos = 1;
      else if (state.loop) { t0 = now; pPos = 0; sfxSoon(); }
      else { playing = false; pPos = 1; syncTransport(); }
      drawPreview();
    } else if (dirty) { drawPreview(); dirty = false; }
    if (hoverCard) {
      const cyc = (dur() * 1000 + 700), e2 = (now - hoverT0) % cyc;
      conceptThumb(hoverCard, Math.min(1, Math.max(0, (e2 - 200) / (dur() * 1000))));
    }
  }
  function play() { playing = true; t0 = performance.now(); pPos = 0; sfxSoon(); syncTransport(); }
  let sfxTimer = 0;
  function sfxSoon() { if (!state.sound || state.slow) return; clearTimeout(sfxTimer); sfxTimer = setTimeout(() => sfx(concept().sfx, dur()), 450); }

  // ---------- Sound sketch (Web Audio, drawn from noise and sine tones) ----------
  let ac = null, noise = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function sfx(kind, len) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + 0.02, cut = t + len * CUT, end = t + len;
    const out = a.createGain(); out.gain.value = 0.45; out.connect(a.destination);
    const nz = (type, f0, f1, f2, peak, s = t, e = end) => {
      const src = a.createBufferSource(); src.buffer = noise; src.loop = true;
      const f = a.createBiquadFilter(); f.type = type; f.Q.value = 0.8;
      f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(f1, cut); f.frequency.exponentialRampToValueAtTime(f2, e);
      const gn = a.createGain(); gn.gain.setValueAtTime(0.0001, s); gn.gain.exponentialRampToValueAtTime(peak, cut); gn.gain.exponentialRampToValueAtTime(0.0001, e);
      src.connect(f).connect(gn).connect(out); src.start(s); src.stop(e + 0.05);
    };
    const tone = (type, f0, f1, peak, at, decay, attack = 0.008) => {
      const o = a.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + decay);
      const gn = a.createGain(); gn.gain.setValueAtTime(0.0001, at); gn.gain.exponentialRampToValueAtTime(peak, at + attack); gn.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      o.connect(gn).connect(out); o.start(at); o.stop(at + decay + 0.05);
    };
    switch (kind) {
      case 'water': nz('lowpass', 220, 1300, 200, 0.7); tone('sine', 140, 90, 0.25, t, len, len * 0.45); break;
      case 'drop': tone('sine', 1400, 320, 0.35, t, 0.14); nz('lowpass', 180, 1100, 180, 0.55, t + 0.08); break;
      case 'wind': nz('highpass', 700, 2800, 1000, 0.45); nz('bandpass', 180, 900, 260, 0.35); break;
      case 'horn': tone('triangle', 98, 94, 0.4, t + len * 0.1, len * 1.1, len * 0.35); nz('bandpass', 300, 1800, 300, 0.3); break;
      case 'slam': nz('bandpass', 350, 2200, 500, 0.4); tone('sine', 110, 38, 0.8, cut - 0.03, 0.4); nz('lowpass', 900, 400, 120, 0.4, cut - 0.03, cut + 0.25); break;
      case 'ticks': for (let i = 0; i < 8; i++) tone('square', 2100, 1900, 0.06, t + i * len * 0.025 + len * 0.15, 0.03); nz('bandpass', 400, 2400, 400, 0.4); break;
      case 'bell': [1, 2, 2.76, 5.4].forEach((m, i) => tone('sine', 523 * m, 523 * m * 0.998, 0.32 / (i + 1), t + len * 0.18, 2.6 / (i * 0.6 + 1))); nz('highpass', 3000, 6000, 3000, 0.08); break;
      default: nz('bandpass', 300, 2400, 400, 0.6);
    }
  }

  // ---------- Apply state ----------
  function syncShow() {
    $$('#show-presets button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === state.preset)));
    [...MATCH, ...EXTRAS].forEach((c) => $$(`input[name="${c.key}"]`).forEach((i) => { i.checked = String(state[c.key]) === i.value; }));
    $$('#match-choices label[data-only]').forEach((l) => {
      const ok = l.dataset.only === state.game, i = $('input', l);
      l.classList.toggle('na', !ok); i.disabled = !ok;
      l.title = ok ? '' : 'Rocket League only';
    });
    $$('#scenes .sc').forEach((el) => {
      const sc = SCENES.find((s) => s.id === el.dataset.scene), i = $('input', el), ok = avail(sc);
      el.classList.toggle('off', !ok);
      if (!sc.lock) { i.disabled = !ok; i.checked = ok && !!state.scenes[sc.id]; }
      let tag = $('.need', el);
      if (!ok) { if (!tag) { tag = document.createElement('span'); tag.className = 'need'; $('.sc-body', el).append(tag); } tag.textContent = 'Rocket League only'; }
      else if (tag && !sc.lock) { if (sc.need) tag.textContent = 'Needs: ' + sc.need; else tag.remove(); }
    });
    renderRun();
  }

  function fmt(min) {
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
  }
  function clock(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return h + ':' + String(m).padStart(2, '0'); }
  function runOfShow() {
    const g = gameOf(), out = [];
    out.push({ t: 'Starting Soon', min: state.pre, kind: 'pre' });
    if (isOn('thisweek')) out.push({ t: 'This Week', min: 2, kind: 'pre' });
    if (isOn('matchup')) out.push({ t: 'Matchup', min: 1, kind: 'pre' });
    if (isOn('rosters')) out.push({ t: 'Rosters', min: 1, kind: 'pre' });
    const need = Math.ceil(state.series / 2);
    const betweenName = optT(BETWEEN, state.between);
    for (let i = 1; i <= state.series; i++) {
      out.push({ t: `${g.unit} ${i}`, min: g.game, kind: 'game', maybe: i > need });
      if (i < state.series) out.push({ t: betweenName, min: g.brk, kind: 'break', maybe: i + 1 > need });
    }
    out.push({ t: 'Post-match', min: state.post, kind: 'post' });
    return out;
  }
  function renderRun() {
    const r = runOfShow();
    const lo = r.filter((x) => !x.maybe).reduce((s, x) => s + x.min, 0), hi = r.reduce((s, x) => s + x.min, 0);
    $('#runbar').innerHTML = r.map((x) => `<li class="${x.kind}${x.maybe ? ' maybe' : ''}" style="flex-grow:${x.min}">${esc(x.t)}</li>`).join('');
    let at = 0;
    $('#runlist').innerHTML = r.map((x) => { const row = `<tr class="${x.maybe ? 'maybe' : ''}"><td>${clock(at)}</td><td>${esc(x.t)}</td><td>${fmt(x.min)}</td></tr>`; at += x.min; return row; }).join('');
    $('#run-est').innerHTML = lo === hi
      ? `About <b>${fmt(hi)}</b> on air.`
      : `About <b>${fmt(lo)}</b> on air if the series ends early, <b>${fmt(hi)}</b> if it goes the distance.`;
  }

  function syncStinger() {
    const cn = concept();
    $('#pair').value = state.pair;
    $$('#assign select').forEach((s) => { const k = s.dataset.assign; s.value = k === 'every' ? state.every : k === 'game' ? state.gameSt : state.winSt; });
    ST_CHOICES.forEach((c) => $$(`input[name="${c.key}"]`).forEach((i) => { i.checked = state[c.key] === i.value; }));
    $$('#concepts .cn').forEach((el) => {
      const id = el.dataset.id, sel = id === state.concept;
      el.classList.toggle('sel', sel);
      el.classList.toggle('pass', state.rate[id] === 'pass');
      $('.cn-pick', el).setAttribute('aria-pressed', String(sel));
      $$('input', el).forEach((i) => { i.checked = state.rate[id] === i.value; });
    });
    const d = dur(), uses = [];
    if (state.every === cn.id) uses.push('every scene change');
    if (state.gameSt === cn.id) uses.push('into the game');
    if (state.winSt === cn.id) uses.push('after a win');
    $('#st-info').innerHTML = `
      <h3>${esc(cn.name)}<small>${d.toFixed(1)} s, switches at ${(d * CUT).toFixed(2)} s</small></h3>
      <p>${esc(cn.idea)}</p>
      <dl><dt>Feel</dt><dd>${esc(cn.feel)}</dd><dt>Sound idea</dt><dd>${esc(cn.sound)}</dd><dt>Plays</dt><dd>${uses.length ? esc(uses.join(', ')) : 'Not assigned yet'}</dd></dl>`;
    $('#st-len').textContent = (d * (state.slow ? 4 : 1)).toFixed(1) + ' s' + (state.slow ? ' (slowed 4x)' : '');
    $('#st-idea').value = state.idea || '';
    syncTransport();
  }
  function syncTransport() {
    $('#st-play').textContent = playing ? 'Replay' : 'Play';
    $('#st-loop').setAttribute('aria-pressed', String(state.loop));
    $('#st-slow').setAttribute('aria-pressed', String(state.slow));
    $('#st-sound').setAttribute('aria-pressed', String(state.sound));
  }

  function applyAll(stills = false) {
    syncShow();
    syncStinger();
    if (stills) { buildStills(); sceneThumbs(); }
    conceptThumbs();
    dirty = true;
    renderSummary();
    $('#who').value = state.who || '';
    $('#notes').value = state.notes || '';
    save();
  }

  // ---------- Events ----------
  function showChanged(mut) {
    mut();
    if (state.preset !== 'custom') { state.base = state.preset; state.preset = 'custom'; }
    syncShow(); renderSummary(); save();
  }
  $('#show-presets').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const p = SHOW_PRESETS.find((x) => x.id === b.dataset.preset);
    Object.assign(state, clone(p.v), { preset: p.id, base: p.id });
    if (state.between === 'stats' && state.game !== 'rl') state.between = 'brb';
    syncShow(); renderSummary(); save();
  });
  $('#match-choices').addEventListener('change', (e) => {
    const k = e.target.name; if (!k) return;
    const v = e.target.value;
    // Match settings describe the night, not the show style, so they do not mark the preset as adjusted.
    if (k === 'game') {
      state.game = v;
      state.series = gameOf().series;
      if (state.between === 'stats' && v !== 'rl') state.between = 'brb';
      if (v === 'rl' && state.scenes.stats && state.between === 'brb' && state.preset === 'standard') state.between = 'stats';
      sceneThumbs(); buildStills(); dirty = true; conceptThumbs();
    } else if (k === 'between') {
      state.between = v;
      if (v !== 'brb' && v in state.scenes) state.scenes[v] = true;
    } else {
      state[k] = Number(v);
    }
    syncShow(); renderSummary(); save();
  });
  $('#extra-choices').addEventListener('change', (e) => {
    const k = e.target.name; if (!k) return;
    showChanged(() => { state[k] = k === 'casters' ? Number(e.target.value) : e.target.value; });
  });
  $('#scenes').addEventListener('change', (e) => {
    const i = e.target; if (i.type !== 'checkbox') return;
    showChanged(() => {
      state.scenes[i.value] = i.checked;
      if (!i.checked && state.between === i.value) state.between = 'brb';
      if (i.value === 'brb' && !i.checked && state.between === 'brb') state.scenes.brb = true; // breaks need a scene
    });
  });

  $('#pair').addEventListener('change', (e) => { state.pair = e.target.value; save(); play(); });
  $('#st-play').addEventListener('click', play);
  $('#st-loop').addEventListener('click', () => { state.loop = !state.loop; if (state.loop && !playing) play(); syncTransport(); save(); });
  $('#st-slow').addEventListener('click', () => { state.slow = !state.slow; syncStinger(); save(); play(); });
  $('#st-sound').addEventListener('click', () => { state.sound = !state.sound; if (state.sound) audio(); syncTransport(); save(); if (state.sound) play(); });
  scrub.addEventListener('input', () => { playing = false; pPos = scrub.value / 1000; dirty = true; syncTransport(); });
  $('#concepts').addEventListener('click', (e) => {
    const b = e.target.closest('.cn-pick'); if (!b) return;
    state.concept = b.closest('.cn').dataset.id;
    syncStinger(); save(); play();
    if (matchMedia('(max-width:1100px)').matches) $('.st-stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('#concepts').addEventListener('change', (e) => {
    const i = e.target; if (i.type !== 'radio') return;
    state.rate[i.closest('.cn').dataset.id] = i.value;
    syncStinger(); renderSummary(); save();
  });
  $('#assign').addEventListener('change', (e) => {
    const k = e.target.dataset.assign; if (!k) return;
    if (k === 'every') state.every = e.target.value; else if (k === 'game') state.gameSt = e.target.value; else state.winSt = e.target.value;
    if (e.target.value && e.target.value !== 'same') { state.concept = e.target.value; play(); }
    syncStinger(); renderSummary(); save();
  });
  $('#st-choices').addEventListener('change', (e) => {
    const k = e.target.name; if (!k) return;
    state[k] = e.target.value;
    syncStinger(); conceptThumbs(); dirty = true; renderSummary(); save();
    if (k === 'len') play();
  });
  $('#st-idea').addEventListener('input', (e) => { state.idea = e.target.value; renderSummary(); save(); });
  $('#who').addEventListener('input', (e) => { state.who = e.target.value; renderSummary(); save(); });
  $('#notes').addEventListener('input', (e) => { state.notes = e.target.value; renderSummary(); save(); });
  $('#reset').addEventListener('click', () => {
    state = clone(DEFAULT);
    applyAll(true);
    play();
  });
  $('#copy').addEventListener('click', async () => {
    const text = summaryText();
    try { await navigator.clipboard.writeText(text); $('#copied').textContent = 'Copied. Send it to me.'; }
    catch (e) {
      const r = $('#sum-raw'); r.focus(); r.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* unsupported */ }
      $('#copied').textContent = ok ? 'Copied. Send it to me.' : 'Press Ctrl+C (or Cmd+C) to copy the selected text.';
    }
  });

  // ---------- Summary ----------
  function rows() {
    const presetName = (id) => (SHOW_PRESETS.find((p) => p.id === id) || {}).name || id;
    const r = runOfShow();
    const lo = r.filter((x) => !x.maybe).reduce((s, x) => s + x.min, 0), hi = r.reduce((s, x) => s + x.min, 0);
    const out = [['Show started from', state.preset === 'custom' ? presetName(state.base) + ', adjusted' : presetName(state.preset)]];
    MATCH.forEach((c) => out.push([c.label, optT(c.opts, state[c.key])]));
    out.push(['Scenes', SCENES.filter((s) => isOn(s.id)).map((s) => s.name).join(', ')]);
    EXTRAS.forEach((c) => out.push([c.label, optT(c.opts, state[c.key])]));
    out.push(['Estimated length', lo === hi ? fmt(hi) : fmt(lo) + ' to ' + fmt(hi)]);
    const by = (v) => CONCEPTS.filter((c) => state.rate[c.id] === v).map((c) => c.name).join(', ') || 'none';
    out.push(['Stingers loved', by('love')], ['Stingers maybe', by('maybe')], ['Stingers passed', by('pass')]);
    const pick = (v) => (v === 'same' ? 'Same as every scene change' : conceptName(v) || 'Not picked yet');
    out.push(['Stinger, every scene change', pick(state.every)], ['Stinger, into the game', pick(state.gameSt)], ['Stinger, after a win', pick(state.winSt)]);
    ST_CHOICES.forEach((c) => out.push(['Stinger ' + c.label.toLowerCase(), optT(c.opts, state[c.key]) + (c.key === 'len' ? ', ' + LENGTHS[state.len] + ' s' : '')]));
    if (state.idea) out.push(['Stinger idea', state.idea]);
    if (state.who) out.push(['Name', state.who]);
    if (state.notes) out.push(['Notes', state.notes]);
    return out;
  }
  function summaryText() { return 'Mercyhurst Esports show and transition picks\n' + rows().map(([k, v]) => k + ': ' + v).join('\n'); }
  function renderSummary() {
    $('#sum-list').innerHTML = rows().map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    $('#sum-raw').value = summaryText();
  }

  // ---------- Start ----------
  Promise.all([
    document.fonts.load('900 40px "Big Shoulders"'),
    document.fonts.load('400 40px "Graduate"'),
    document.fonts.load('400 40px "Instrument Serif"'),
    document.fonts.load('500 16px "Plex Mono"'),
    document.fonts.load('600 16px "Plex Mono"'),
    ...Object.values(marks).map((im) => new Promise((r) => { if (im.complete) r(); else { im.onload = r; im.onerror = r; } }))
  ]).then(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('stinger') && CONCEPTS.some((c) => c.id === q.get('stinger'))) state.concept = q.get('stinger');
    applyAll(true);
    if (q.get('p')) { playing = false; pPos = clamp(Number(q.get('p'))); }
    else if (playing) play();
    dirty = true;
    syncTransport();
    requestAnimationFrame(loop);
  });
}
