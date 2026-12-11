// Mercyhurst Esports "Lake-Effect" background plates.
// 1920 x 1080 Canvas drawings. Every plate is a pure function of time and
// repeats exactly every eight seconds, so a profile theme.js can copy this
// file unchanged and draw only the plate a scene selects.
//
// draw(ctx, id, t, opts)
//   opts.mark      HTMLImageElement drawn by the Waterline plate
//   opts.markPad   transparent share at the bottom of the mark (0..0.2)
//   opts.reflect   reflection strength, 0..0.6 (default 0.32)
//   opts.style     { detail, smooth, energy, mood: 0..1, lead: 'navy'|'green'|'even', accent: '#rrggbb' }
//                  Omitted values give the proposed look.
(function (global) {
  'use strict';

  var W = 1920, H = 1080, LOOP = 8, TAU = Math.PI * 2;
  var WATERLINE = 620; // shared horizon: overlay titles stand on this line

  var C = {
    green: '#00594E', navy: '#002554', blue: '#003B71', white: '#FFFFFF',
    deep: '#011A2E', snow: '#E9F2EE', shoal: '#3FBFA0', beacon: '#F4B43A'
  };

  var LEADS = {
    navy:  { a: '#002554', b: '#003B71', mid: '#012B4E', sea: '#02355A', deep: '#011A2E', haze: '#0A3A5C', streak: '#04335B' },
    even:  { a: '#002554', b: '#00594E', mid: '#01323F', sea: '#023A45', deep: '#011A2E', haze: '#0B4352', streak: '#02424F' },
    green: { a: '#00473F', b: '#00594E', mid: '#003A35', sea: '#003A34', deep: '#011E1B', haze: '#0B4A43', streak: '#03514A' }
  };

  var DEFAULT_STYLE = { detail: 0.6, smooth: 0.65, energy: 0.5, mood: 0.5, lead: 'navy', accent: C.beacon };

  function hexRgb(hex) {
    var n = parseInt(String(hex || C.beacon).replace('#', ''), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgbA(rgb, a) { return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')'; }
  function mixWhite(rgb, k) { return [rgb[0] + (255 - rgb[0]) * k | 0, rgb[1] + (255 - rgb[1]) * k | 0, rgb[2] + (255 - rgb[2]) * k | 0]; }
  function rgba(hex, a) { return rgbA(hexRgb(hex), a); }

  function resolve(style) {
    var s = {}, k;
    for (k in DEFAULT_STYLE) s[k] = DEFAULT_STYLE[k];
    if (style) for (k in style) if (style[k] !== undefined && style[k] !== null) s[k] = style[k];
    s.pal = LEADS[s.lead] || LEADS.navy;
    s.acc = hexRgb(s.accent);
    s.amp = 0.5 + s.energy; // wave and ripple amplitude
    return s;
  }

  function phase(t) { return ((t % LOOP) + LOOP) % LOOP / LOOP * TAU; }
  function frac(t) { return ((t % LOOP) + LOOP) % LOOP / LOOP; }
  function rng(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function gauss(r) { return (r() + r() + r() - 1.5) / 1.5; }

  // ---------- Shared: marching-squares contours ----------
  var grids = {};
  function gridFor(step) {
    if (!grids[step]) {
      var cols = Math.ceil(W / step) + 1, rows = Math.ceil(H / step) + 1;
      grids[step] = { step: step, cols: cols, rows: rows, v: new Float32Array(cols * rows) };
    }
    return grids[step];
  }

  function sampleField(g, fn, p, amp) {
    for (var j = 0; j < g.rows; j++) for (var i = 0; i < g.cols; i++) g.v[j * g.cols + i] = fn(i * g.step, j * g.step, p, amp);
  }

  function traceLevel(ctx, g, L) {
    var S = g.step, cols = g.cols, v = g.v;
    ctx.beginPath();
    for (var j = 0; j < g.rows - 1; j++) {
      for (var i = 0; i < cols - 1; i++) {
        var a = v[j * cols + i], b = v[j * cols + i + 1];
        var c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
        var idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var x = i * S, y = j * S;
        var T = [x + S * (L - a) / (b - a), y], R = [x + S, y + S * (L - b) / (c - b)];
        var B = [x + S * (L - d) / (c - d), y + S], Lf = [x, y + S * (L - a) / (d - a)];
        var segs;
        switch (idx) {
          case 1: case 14: segs = [Lf, B]; break;
          case 2: case 13: segs = [B, R]; break;
          case 3: case 12: segs = [Lf, R]; break;
          case 4: case 11: segs = [T, R]; break;
          case 6: case 9: segs = [T, B]; break;
          case 7: case 8: segs = [T, Lf]; break;
          case 5: segs = [T, R, Lf, B]; break;
          case 10: segs = [T, Lf, B, R]; break;
        }
        for (var s = 0; s < segs.length; s += 2) {
          ctx.moveTo(segs[s][0], segs[s][1]);
          ctx.lineTo(segs[s + 1][0], segs[s + 1][1]);
        }
      }
    }
    ctx.stroke();
  }

  // Elongated basin tilted like Lake Erie's WSW-ENE axis, with slow swells.
  function lakeField(x, y, p, amp) {
    var u = (x - 960) / 960, v = (y - 560) / 540;
    var cr = 0.978, sr = -0.208;
    var ru = u * cr - v * sr, rv = u * sr + v * cr;
    var bowl = -(ru * ru * 0.9 + rv * rv * 2.6);
    var k = amp || 1;
    return bowl + k * (
      0.32 * Math.sin(3.1 * u + 1.7 * v - p) +
      0.26 * Math.sin(-2.3 * u + 4.1 * v + p + 1.7) +
      0.16 * Math.sin(5.7 * u - 1.3 * v + 2 * p + 0.4));
  }

  function drawContours(ctx, p, st, minor, major, widthMinor, widthMajor) {
    // Sharp edges sample a coarse grid (faceted lines); smooth ones a fine grid.
    var step = Math.round(48 - st.smooth * 36);
    var g = gridFor(step);
    sampleField(g, lakeField, p, st.amp);
    var levelStep = 0.5 - st.detail * 0.36;
    ctx.lineJoin = st.smooth > 0.5 ? 'round' : 'miter';
    ctx.lineCap = st.smooth > 0.5 ? 'round' : 'butt';
    var k = 0;
    for (var L = -4.2; L <= 0.45; L += levelStep, k++) {
      var isMajor = k % 5 === 0;
      ctx.strokeStyle = isMajor ? major : minor;
      ctx.lineWidth = isMajor ? widthMajor : widthMinor;
      traceLevel(ctx, g, L);
    }
  }

  // Graticule with campus coordinates (42.1035 N, 80.0532 W) on the edges.
  function drawGraticule(ctx, line, label) {
    ctx.save();
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0; x <= W; x += 160) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (var y = 60; y <= H; y += 160) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
    ctx.fillStyle = label;
    ctx.font = '500 15px "Plex Mono", monospace';
    ctx.textBaseline = 'top';
    for (var i = 1; i < 12; i++) {
      var m = 9 - i;
      var lon = m >= 0 ? '80°0' + m + '′W' : '79°' + (60 + m) + '′W';
      ctx.fillText(lon, i * 160 + 8, 10);
    }
    for (var j = 0; j < 7; j++) ctx.fillText('42°0' + (9 - j) + '′N', 10, 60 + j * 160 + 8);
    ctx.restore();
  }

  var soundings = (function () {
    var r = rng(1926), out = [];
    for (var i = 0; i < 46; i++) {
      var x = 120 + r() * 1680, y = 120 + r() * 860;
      var depth = Math.max(2, Math.round(-lakeField(x, y, 0, 1) * 14 + 6));
      out.push([x, y, String(depth)]);
    }
    return out;
  })();

  function drawSoundings(ctx, color, st) {
    var n = Math.round(soundings.length * Math.min(1, (st.detail - 0.45) * 2.2));
    if (n <= 0) return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = '500 17px "Plex Mono", monospace';
    ctx.textAlign = 'center';
    for (var i = 0; i < n; i++) ctx.fillText(soundings[i][2], soundings[i][0], soundings[i][1]);
    ctx.restore();
  }

  // Ellipse, or a faceted polygon when edges are sharp.
  function ring(ctx, cx, cy, rx, ry, st) {
    var sides = Math.round(6 + st.smooth * st.smooth * 90);
    ctx.beginPath();
    if (sides > 48) { ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); return; }
    for (var i = 0; i <= sides; i++) {
      var a = i / sides * TAU + Math.PI / sides;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
      else ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
    }
  }

  // ---------- 01 Chart ----------
  function chart(ctx, t, o, st) {
    var p = phase(t), P = st.pal;
    var g = ctx.createRadialGradient(980, 560, 60, 960, 540, 1150);
    g.addColorStop(0, P.b); g.addColorStop(0.55, P.mid); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (st.detail >= 0.35) drawGraticule(ctx, 'rgba(160,214,200,.07)', 'rgba(190,228,218,.38)');
    drawContours(ctx, p, st, rgba(C.shoal, 0.2), rgba(C.shoal, 0.55), 1.3, 2.2);
    drawSoundings(ctx, 'rgba(214,240,232,.3)', st);
  }

  // ---------- 02 Lake-Effect ----------
  var flakes = (function () {
    var r = rng(4021), out = [];
    var bands = [-430, -170, 80, 320, 560];
    for (var i = 0; i < 1800; i++) {
      var band = bands[i % bands.length];
      out.push({ a0: r(), across: band + gauss(r) * 70, k: r() < 0.65 ? 1 : 2, size: 0.8 + r() * 2.4, alpha: 0.18 + r() * 0.6 });
    }
    return { list: out, bands: bands };
  })();

  function lakeEffect(ctx, t, o, st) {
    var p = phase(t), f = frac(t), P = st.pal;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, P.streak); g.addColorStop(0.5, P.a); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var ang = -0.38, ca = Math.cos(ang), sa = Math.sin(ang), Lr = 2700;
    ctx.save();
    ctx.translate(960, 540); ctx.rotate(ang);
    for (var b = 0; b < flakes.bands.length; b++) {
      var by = flakes.bands[b];
      var gb = ctx.createLinearGradient(0, by - 110, 0, by + 110);
      var a = 0.05 + 0.035 * Math.sin(p + b * 1.3);
      gb.addColorStop(0, 'rgba(233,242,238,0)'); gb.addColorStop(0.5, 'rgba(233,242,238,' + a + ')'); gb.addColorStop(1, 'rgba(233,242,238,0)');
      ctx.fillStyle = gb; ctx.fillRect(-Lr / 2, by - 110, Lr, 220);
    }
    ctx.restore();
    ctx.lineCap = st.smooth > 0.5 ? 'round' : 'butt';
    var n = Math.round(260 + st.detail * 1500);
    for (var i = 0; i < n; i++) {
      var fl = flakes.list[i];
      var s = ((fl.a0 + fl.k * f) % 1) * Lr - Lr / 2;
      var x = 960 + s * ca - fl.across * sa, y = 540 + s * sa + fl.across * ca;
      if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      var len = (8 + fl.k * 16) * (0.6 + st.energy * 0.8);
      ctx.strokeStyle = 'rgba(240,248,246,' + fl.alpha + ')';
      ctx.lineWidth = fl.size;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ca * len, y - sa * len); ctx.stroke();
    }
  }

  // ---------- 03 Beacon ----------
  var fog = (function () {
    var r = rng(77), out = [];
    for (var i = 0; i < 9; i++) out.push({ x0: r(), y: 380 + r() * 260, w: 500 + r() * 600, h: 60 + r() * 70, a: 0.05 + r() * 0.06, k: r() < 0.5 ? 1 : -1 });
    return out;
  })();

  function beacon(ctx, t, o, st) {
    var p = phase(t), f = frac(t), P = st.pal, A = st.acc, hot = mixWhite(A, 0.45);
    var sky = ctx.createLinearGradient(0, 0, 0, WATERLINE);
    sky.addColorStop(0, P.deep); sky.addColorStop(1, P.haze);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATERLINE);
    var sea = ctx.createLinearGradient(0, WATERLINE, 0, H);
    sea.addColorStop(0, P.sea); sea.addColorStop(1, P.deep);
    ctx.fillStyle = sea; ctx.fillRect(0, WATERLINE, W, H - WATERLINE);

    var lx = 960, ly = 330; // tower rises in the matchup's centre gap
    var dirX = Math.cos(p), facing = Math.sin(p);
    var flare = Math.pow(Math.max(0, facing), 6);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (facing > -0.4) {
      var len = 2300 * Math.abs(dirX) + 120;
      var half = 34 + 170 * Math.max(0, facing);
      var ex = lx + (dirX < 0 ? -1 : 1) * len;
      var bg = ctx.createLinearGradient(lx, ly, ex, ly);
      var strength = (0.16 + 0.34 * Math.max(0, facing)) * (0.7 + st.energy * 0.6);
      bg.addColorStop(0, rgbA(hot, strength));
      bg.addColorStop(1, rgbA(A, 0));
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(lx, ly - 6); ctx.lineTo(ex, ly - half); ctx.lineTo(ex, ly + half); ctx.lineTo(lx, ly + 6); ctx.closePath(); ctx.fill();
    }
    var hr = 60 + 420 * flare;
    var halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, hr);
    halo.addColorStop(0, rgbA(mixWhite(A, 0.7), 0.55 + 0.45 * flare));
    halo.addColorStop(1, rgbA(A, 0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(lx, ly, hr, 0, TAU); ctx.fill();
    for (var i = 0; i < 46; i++) {
      var yy = WATERLINE + 6 + i * 10;
      var wob = Math.sin(p * 2 + i * 0.9) * (8 + i * 0.8) * st.amp;
      var w = (18 + i * 2.2) * (0.75 + 0.25 * Math.sin(p * 3 + i * 1.7));
      ctx.fillStyle = rgbA(A, (0.1 + 0.4 * flare) * (1 - i / 46));
      ctx.fillRect(lx - w / 2 + wob, yy, w, 3);
    }
    ctx.restore();

    ctx.fillStyle = '#010F1C';
    ctx.beginPath(); ctx.moveTo(620, WATERLINE);
    ctx.bezierCurveTo(760, WATERLINE - 30, 860, WATERLINE - 40, 960, WATERLINE - 40);
    ctx.bezierCurveTo(1080, WATERLINE - 40, 1220, WATERLINE - 22, 1340, WATERLINE);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(lx - 22, WATERLINE - 30); ctx.lineTo(lx - 14, ly + 18); ctx.lineTo(lx + 14, ly + 18); ctx.lineTo(lx + 22, WATERLINE - 30); ctx.closePath(); ctx.fill();
    ctx.fillRect(lx - 20, ly + 10, 40, 8);
    ctx.fillRect(lx - 3, ly - 30, 6, 12);
    ctx.fillStyle = rgbA(mixWhite(A, 0.55), 0.95); ctx.fillRect(lx - 10, ly - 12, 20, 22);

    var nf = Math.round(3 + st.detail * 6);
    for (var k = 0; k < nf; k++) {
      var fg = fog[k];
      var x = ((fg.x0 + fg.k * f) % 1 + 1) % 1 * (W + 1400) - 700;
      var rg = ctx.createRadialGradient(x, fg.y, 0, x, fg.y, fg.w / 2);
      rg.addColorStop(0, 'rgba(200,222,230,' + fg.a + ')'); rg.addColorStop(1, 'rgba(200,222,230,0)');
      ctx.save(); ctx.translate(x, fg.y); ctx.scale(1, fg.h / fg.w); ctx.translate(-x, -fg.y);
      ctx.fillStyle = rg; ctx.fillRect(x - fg.w / 2, fg.y - fg.w / 2, fg.w, fg.w); ctx.restore();
    }
    drawWaterGlints(ctx, p, 'rgba(170,210,225,', 0.16, st);
  }

  // ---------- 04 Waterline ----------
  var glints = (function () {
    var r = rng(338), out = [];
    for (var i = 0; i < 220; i++) out.push({ x: r() * W, y: WATERLINE + 8 + Math.pow(r(), 1.6) * (H - WATERLINE - 8), w: 20 + r() * 90, s: r() * TAU, k: 1 + Math.floor(r() * 3) });
    return out;
  })();

  function drawWaterGlints(ctx, p, rgbaPrefix, maxA, st) {
    var n = Math.round(30 + st.detail * 190);
    for (var i = 0; i < n; i++) {
      var g = glints[i];
      var a = maxA * (0.5 + 0.5 * Math.sin(p * g.k + g.s));
      var depth = (g.y - WATERLINE) / (H - WATERLINE);
      ctx.fillStyle = rgbaPrefix + a + ')';
      ctx.fillRect(g.x + Math.sin(p + g.s) * 14 * st.amp, g.y, g.w * (0.4 + depth), 2);
    }
  }

  function waterline(ctx, t, o, st) {
    var p = phase(t), P = st.pal;
    var sky = ctx.createLinearGradient(0, 0, 0, WATERLINE);
    sky.addColorStop(0, P.a); sky.addColorStop(1, P.b);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATERLINE);
    var sea = ctx.createLinearGradient(0, WATERLINE, 0, H);
    sea.addColorStop(0, P.sea); sea.addColorStop(1, P.deep);
    ctx.fillStyle = sea; ctx.fillRect(0, WATERLINE, W, H - WATERLINE);
    var mark = o.mark;
    if (mark && mark.complete && mark.naturalWidth) {
      var hgt = 440, wid = hgt * mark.naturalWidth / mark.naturalHeight;
      if (wid > 520) { wid = 520; hgt = wid * mark.naturalHeight / mark.naturalWidth; }
      var pad = hgt * (o.markPad || 0);
      var mx = 1510 - wid / 2, my = WATERLINE - hgt + pad;
      ctx.drawImage(mark, mx, my, wid, hgt);
      var reflect = o.reflect === undefined ? 0.32 : o.reflect;
      var sw = mark.naturalWidth, sh = mark.naturalHeight, strip = 3, vis = hgt - pad;
      if (reflect > 0) {
        for (var j = 0; j < vis; j += strip) {
          var srcY = (vis - j) / hgt * sh;
          var off = (Math.sin(j * 0.055 + p * 2) * (2 + j * 0.05) + Math.sin(j * 0.13 - p) * 2) * st.amp;
          if (st.smooth < 0.4) off = Math.round(off / 6) * 6;
          ctx.globalAlpha = Math.min(1, 1.3 * reflect * Math.pow(1 - j / vis, 1.4));
          ctx.drawImage(mark, 0, srcY, sw, strip / hgt * sh, mx + off, WATERLINE + j * 0.92, wid, strip * 0.92);
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(233,242,238,.55)'; ctx.fillRect(0, WATERLINE, W, 2);
    drawWaterGlints(ctx, p, 'rgba(200,236,228,', 0.22, st);
  }

  // ---------- 05 Shield Rails ----------
  function shieldPath(ctx, inset, st) {
    var top = 380 + inset, l = -40 + inset, r = W + 40 - inset;
    ctx.beginPath();
    ctx.moveTo(l, top); ctx.lineTo(r, top); ctx.lineTo(r, 640);
    if (st.smooth < 0.4) {
      ctx.lineTo(960, 1480 - inset * 1.6); ctx.lineTo(l, 640);
    } else {
      ctx.bezierCurveTo(r, 1080 - inset * 0.4, 1380, 1330 - inset, 960, 1480 - inset * 1.6);
      ctx.bezierCurveTo(540, 1330 - inset, l, 1080 - inset * 0.4, l, 640);
    }
    ctx.closePath();
  }

  function shieldRails(ctx, t, o, st) {
    var f = frac(t), p = phase(t), P = st.pal;
    ctx.fillStyle = P.deep; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,89,78,.55)'; ctx.fillRect(0, 0, W / 2, 380);
    ctx.fillStyle = 'rgba(0,59,113,.6)'; ctx.fillRect(W / 2, 0, W / 2, 380);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W / 2 - 5, 0, 10, 380);
    shieldPath(ctx, 0, st); ctx.fillStyle = C.green; ctx.fill();
    shieldPath(ctx, 22, st); ctx.fillStyle = C.white; ctx.fill();
    ctx.save();
    shieldPath(ctx, 36, st); ctx.clip();
    var period = st.detail < 0.3 ? 264 : 132, wide = period / 2 - 10, off = f * period;
    for (var x = -period; x < W + period; x += period) {
      var bx = x + off;
      ctx.fillStyle = C.navy; ctx.fillRect(bx, 380, wide, 1200);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(bx + wide, 380, 10, 1200);
      ctx.fillStyle = C.green; ctx.fillRect(bx + wide + 10, 380, wide, 1200);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(bx + period - 10, 380, 10, 1200);
    }
    var sheen = ctx.createLinearGradient(0, 380, 0, H);
    sheen.addColorStop(0, 'rgba(1,26,46,.3)');
    sheen.addColorStop(1, 'rgba(1,26,46,' + (0.68 + 0.06 * Math.sin(p)) + ')');
    ctx.fillStyle = sheen; ctx.fillRect(0, 380, W, H);
    ctx.restore();
  }

  // ---------- 06 Spirit Bell ----------
  function spiritBell(ctx, t, o, st) {
    var f = frac(t), P = st.pal;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, P.a); g.addColorStop(0.32, P.sea); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var cx = 900, cy = 900, rings = 4, echoes = st.detail < 0.35 ? 1 : st.detail < 0.7 ? 2 : 3;
    ctx.lineJoin = st.smooth > 0.5 ? 'round' : 'miter';
    for (var k = 0; k < rings; k++) {
      var q = (f + k / rings) % 1;
      var r = 20 + q * 1700;
      var a = Math.pow(1 - q, 1.6);
      for (var e = 0; e < echoes; e++) {
        var rr = r - e * 26;
        if (rr <= 4) continue;
        ctx.strokeStyle = 'rgba(214,240,232,' + (a * (0.55 - e * 0.16)) + ')';
        ctx.lineWidth = (2 + 6 * (1 - q)) * (1 - e * 0.3) * (0.6 + st.energy * 0.8);
        ring(ctx, cx, cy, rr, rr * 0.3, st); ctx.stroke();
      }
    }
    var since = (f * rings) % 1;
    var flash = Math.pow(1 - since, 5) * (0.5 + st.energy);
    var fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 260);
    fg.addColorStop(0, rgbA(st.acc, Math.min(1, 0.75 * flash))); fg.addColorStop(1, rgbA(st.acc, 0));
    ctx.fillStyle = fg; ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.42); ctx.translate(-cx, -cy);
    ctx.beginPath(); ctx.arc(cx, cy, 260, 0, TAU); ctx.fill(); ctx.restore();
  }

  // ---------- 07 Whiteout (light plate) ----------
  var snowfall = (function () {
    var r = rng(1950), out = [];
    for (var i = 0; i < 360; i++) out.push({ x0: r(), y0: r(), k: 1 + Math.floor(r() * 2), size: 1.5 + r() * 3.5, sway: r() * TAU });
    return out;
  })();

  function whiteout(ctx, t, o, st) {
    var p = phase(t), f = frac(t);
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#F3F8F6'); g.addColorStop(1, '#DCE9E4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (st.detail >= 0.35) drawGraticule(ctx, 'rgba(0,37,84,.07)', 'rgba(0,37,84,.42)');
    drawContours(ctx, p, st, 'rgba(0,89,78,.22)', 'rgba(0,37,84,.45)', 1.3, 2.2);
    drawSoundings(ctx, 'rgba(0,37,84,.32)', st);
    var n = Math.round(60 + st.detail * 300);
    ctx.fillStyle = 'rgba(120,152,170,.45)';
    for (var i = 0; i < n; i++) {
      var s = snowfall[i];
      var y = ((s.y0 + s.k * f) % 1) * (H + 40) - 20;
      var x = s.x0 * W + Math.sin(p * s.k + s.sway) * 26 * st.amp + ((s.y0 + s.k * f) % 1) * 60;
      if (st.smooth < 0.4) ctx.fillRect(x - s.size, y - s.size, s.size * 2, s.size * 2);
      else { ctx.beginPath(); ctx.arc(x, y, s.size, 0, TAU); ctx.fill(); }
    }
  }

  // ---------- 08 Varsity Field ----------
  function varsityField(ctx, t, o, st) {
    var f = frac(t), P = st.pal;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, C.green); g.addColorStop(0.55, P.mid); g.addColorStop(1, P.a);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.font = '400 150px "Graduate", serif';
    var word = 'LAKERS', gap = 70;
    var unit = ctx.measureText(word).width + gap;
    var rows = st.detail < 0.35 ? 3 : 7, pitch = rows === 3 ? 330 : 160, y0 = rows === 3 ? 250 : 150;
    ctx.lineWidth = 2;
    ctx.lineJoin = st.smooth > 0.5 ? 'round' : 'miter';
    for (var row = 0; row < rows; row++) {
      var y = y0 + row * pitch;
      var dir = row % 2 ? -1 : 1;
      var off = ((dir * f * unit) % unit + unit) % unit - unit;
      ctx.strokeStyle = 'rgba(233,242,238,' + (row % 3 === 1 ? 0.16 : 0.08) + ')';
      for (var x = off; x < W + unit; x += unit) ctx.strokeText(word, x, y);
    }
    ctx.restore();
    var v = ctx.createRadialGradient(960, 540, 300, 960, 540, 1150);
    v.addColorStop(0, 'rgba(1,26,46,0)'); v.addColorStop(1, 'rgba(1,26,46,.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // Brightness: darken below the midpoint, lift with a pale wash above it.
  function applyMood(ctx, st) {
    var m = st.mood;
    if (m < 0.48) { ctx.fillStyle = 'rgba(0,6,14,' + ((0.5 - m) * 1.1) + ')'; ctx.fillRect(0, 0, W, H); }
    else if (m > 0.52) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(150,200,215,' + ((m - 0.5) * 0.55) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  var PLATES = [
    { id: 'plate-01', name: 'Chart', draw: chart, tone: 'dark', motion: 'calm', note: 'Depth contours of a lake basin drift on a chart grid with the campus coordinates and scattered soundings.' },
    { id: 'plate-02', name: 'Lake-Effect', draw: lakeEffect, tone: 'dark', motion: 'medium', note: 'Snow streams off the lake in five bands, the way squalls hit Erie each winter.' },
    { id: 'plate-03', name: 'Beacon', draw: beacon, tone: 'dark', motion: 'medium', note: 'A peninsula light sweeps the horizon once per loop and flares when it faces the viewer.' },
    { id: 'plate-04', name: 'Waterline', draw: waterline, tone: 'dark', motion: 'calm', note: 'The logo stands on the shared waterline with its reflection rippling below.' },
    { id: 'plate-05', name: 'Shield Rails', draw: shieldRails, tone: 'dark', motion: 'calm', note: 'The striped base of the university shield, enlarged past the frame, with rails sliding one stripe per loop.' },
    { id: 'plate-06', name: 'Spirit Bell', draw: spiritBell, tone: 'dark', motion: 'high', note: 'A bell strike every two seconds sends rings across the water, after the team bell rung on each win.' },
    { id: 'plate-07', name: 'Whiteout', draw: whiteout, tone: 'light', motion: 'calm', note: 'The chart printed on snow-white paper with falling snow; the only light background in the set.' },
    { id: 'plate-08', name: 'Varsity Field', draw: varsityField, tone: 'dark', motion: 'medium', note: 'Outlined block-letter rows slide in alternating directions over a green-to-navy field.' }
  ];

  var byId = {};
  PLATES.forEach(function (pl) { byId[pl.id] = pl; });

  global.MercyhurstPlates = {
    width: W, height: H, loopSeconds: LOOP, waterline: WATERLINE, colors: C, leads: LEADS, list: PLATES,
    defaultStyle: DEFAULT_STYLE,
    draw: function (ctx, id, t, opts) {
      var pl = byId[id] || PLATES[0];
      var o = opts || {};
      var st = resolve(o.style);
      ctx.save(); pl.draw(ctx, t, o, st); applyMood(ctx, st); ctx.restore();
    }
  };
})(typeof window !== 'undefined' ? window : this);
