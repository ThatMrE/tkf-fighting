/* TKF thermal feed.
   Draws scenes as grayscale "temperature", softens them at low resolution,
   then maps every pixel through a banded false-colour ramp, the way a
   thermal camera does. Every figure is drawn here; nothing is loaded. */
(function () {
  'use strict';

  // Ramp stops: position, r, g, b. Amber (#F5C518) sits near the hot end.
  var STOPS = [
    [0.00, 7, 4, 26],
    [0.13, 20, 9, 70],
    [0.28, 58, 13, 138],
    [0.44, 140, 19, 150],
    [0.58, 209, 31, 92],
    [0.70, 238, 59, 36],
    [0.82, 245, 133, 28],
    [0.92, 245, 197, 24],
    [1.00, 255, 247, 207]
  ];
  var BANDS = 22;
  var LUT = new Uint8ClampedArray(256 * 3);
  (function buildLut() {
    for (var i = 0; i < 256; i++) {
      var t = Math.round((i / 255) * BANDS) / BANDS;
      var a = STOPS[0], b = STOPS[STOPS.length - 1];
      for (var s = 0; s < STOPS.length - 1; s++) {
        if (t >= STOPS[s][0] && t <= STOPS[s + 1][0]) { a = STOPS[s]; b = STOPS[s + 1]; break; }
      }
      var k = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
      LUT[i * 3] = a[1] + (b[1] - a[1]) * k;
      LUT[i * 3 + 1] = a[2] + (b[2] - a[2]) * k;
      LUT[i * 3 + 2] = a[3] + (b[3] - a[3]) * k;
    }
  })();

  function gray(t) {
    var v = Math.max(0, Math.min(255, Math.round(t * 255)));
    return 'rgb(' + v + ',' + v + ',' + v + ')';
  }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 4); }

  // ---- Figure drawing -------------------------------------------------
  // Joints are in figure units: x forward, y up, height roughly 1.
  var GUARD = {
    head: [0.085, 0.925], neck: [0.05, 0.82], hip: [0, 0.47],
    fKnee: [0.17, 0.26], fFoot: [0.25, 0.0], fToe: [0.34, 0.0],
    bKnee: [-0.15, 0.25], bFoot: [-0.24, 0.0], bToe: [-0.31, 0.0],
    fElbow: [0.19, 0.64], fHand: [0.35, 0.69], tip: [0.55, 0.74],
    bElbow: [-0.11, 0.66], bHand: [-0.05, 0.55]
  };
  var LUNGE = {
    head: [0.27, 0.80], neck: [0.21, 0.71], hip: [0.07, 0.39],
    fKnee: [0.36, 0.25], fFoot: [0.43, 0.0], fToe: [0.53, 0.0],
    bKnee: [-0.14, 0.2], bFoot: [-0.33, 0.0], bToe: [-0.4, 0.0],
    fElbow: [0.41, 0.69], fHand: [0.6, 0.69], tip: [0.8, 0.69],
    bElbow: [0.02, 0.6], bHand: [-0.14, 0.5]
  };
  var RECOIL = {
    head: [0.0, 0.93], neck: [-0.02, 0.83], hip: [-0.03, 0.48],
    fKnee: [0.13, 0.27], fFoot: [0.2, 0.0], fToe: [0.29, 0.0],
    bKnee: [-0.19, 0.25], bFoot: [-0.3, 0.0], bToe: [-0.37, 0.0],
    fElbow: [0.1, 0.63], fHand: [0.24, 0.74], tip: [0.4, 0.86],
    bElbow: [-0.16, 0.68], bHand: [-0.12, 0.56]
  };
  function mixPose(a, b, k) {
    var out = {};
    for (var j in a) out[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)];
    return out;
  }

  // zone -> joint the blade aims at, on the opponent
  var ZONE_JOINT = { body: 'chest', limb: 'fElbow', head: 'head', ring: 'bFoot' };

  function figure(ctx, pose, ox, oy, size, dir, heat) {
    function P(j) { return [ox + pose[j][0] * size * dir, oy - pose[j][1] * size]; }
    function limb(a, b, w, t) {
      var p = P(a), q = P(b);
      ctx.lineCap = 'round';
      ctx.strokeStyle = gray(w < 0.03 ? t : t - 0.2); ctx.lineWidth = w * size;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      if (w < 0.03) return;
      // core runs hotter than skin, so the ramp bands read as contours
      ctx.strokeStyle = gray(t); ctx.lineWidth = w * size * 0.46;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    }
    var h = heat || {};
    var body = 0.9 + (h.body || 0), arm = 0.7 + (h.limb || 0), headT = 0.95 + (h.head || 0);
    // back limbs first, slightly cooler so the near side reads in front
    limb('hip', 'bKnee', 0.1, 0.66); limb('bKnee', 'bFoot', 0.075, 0.54); limb('bFoot', 'bToe', 0.05, 0.42);
    limb('neck', 'bElbow', 0.065, 0.6); limb('bElbow', 'bHand', 0.052, 0.5);
    limb('hip', 'neck', 0.185, body);
    limb('hip', 'fKnee', 0.105, 0.78); limb('fKnee', 'fFoot', 0.078, 0.62); limb('fFoot', 'fToe', 0.052, 0.46);
    limb('neck', 'fElbow', 0.07, arm); limb('fElbow', 'fHand', 0.056, arm - 0.1);
    var hd = P('head');
    ctx.fillStyle = gray(headT - 0.2); ctx.beginPath(); ctx.arc(hd[0], hd[1], 0.072 * size, 0, 7); ctx.fill();
    ctx.fillStyle = gray(headT); ctx.beginPath(); ctx.arc(hd[0], hd[1], 0.04 * size, 0, 7); ctx.fill();
    // the blade: thin, charged, cooler than skin
    limb('fHand', 'tip', 0.02, 0.46);
    var nk = P('neck'), hp = P('hip');
    return {
      head: hd, chest: [lerp(hp[0], nk[0], 0.62), lerp(hp[1], nk[1], 0.62)],
      fElbow: P('fElbow'), bFoot: P('bFoot'), tip: P('tip'), fHand: P('fHand')
    };
  }

  function bloom(ctx, x, y, r, t) {
    if (t <= 0.01) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, t) + ')');
    g.addColorStop(0.45, 'rgba(255,255,255,' + Math.min(1, t) * 0.55 + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  // ---- Scenes ---------------------------------------------------------
  // Each scene returns { grid(ctx,w,h), heat(ctx,w,h,now,state) }.
  var SCENES = {};

  SCENES.duel = function (opts) {
    var cx = opts.cx, floorY = opts.floor, horizon = opts.horizon;
    return {
      grid: function (ctx, w, h) {
        var vx = cx * w, hy = horizon * h, fy = h * 1.02;
        ctx.strokeStyle = gray(0.3); ctx.lineWidth = Math.max(1, w / 520);
        ctx.beginPath();
        for (var i = -14; i <= 14; i++) { ctx.moveTo(vx + i * w * 0.012, hy); ctx.lineTo(vx + i * w * 0.2, fy); }
        for (var r = 0; r < 12; r++) { var y = hy + (fy - hy) * Math.pow(r / 11, 2.1); ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();
        // the circle, as tape on the floor
        ctx.strokeStyle = gray(0.5); ctx.lineWidth = Math.max(1.5, w / 300);
        var sz = Math.min(h * opts.size, w * opts.maxW), rx = Math.min(sz * 1.12, w * 0.47);
        ctx.beginPath(); ctx.ellipse(vx, floorY * h, rx, rx * 0.2, 0, 0, 7); ctx.stroke();
      },
      heat: function (ctx, w, h, now, st) {
        var size = Math.min(h * opts.size, w * opts.maxW), fy = floorY * h, gap = size * 0.63;
        var advA = 0, advB = 0;
        var breathe = Math.sin(now / 900) * 0.012;
        var poseA = GUARD, poseB = GUARD, heatA = {}, heatB = {}, marks = [];
        var tag = st.tag;
        if (tag) {
          var age = (now - tag.t0) / 1000;
          var strike = age < 0.22 ? easeOut(age / 0.22) : Math.max(0, 1 - (age - 0.22) / 0.9);
          var decay = age < 0.2 ? 0 : Math.exp(-(age - 0.2) / 1.1);
          var hitPose = mixPose(GUARD, LUNGE, strike), struck = mixPose(GUARD, RECOIL, decay * 0.9);
          if (tag.by === 'A') { poseA = hitPose; poseB = struck; advA = strike * size * 0.46; } else { poseB = hitPose; poseA = struck; advB = strike * size * 0.46; }
          var victimHeat = tag.by === 'A' ? heatB : heatA;
          if (tag.zone !== 'ring') victimHeat[tag.zone] = 0.2 * decay;
          marks.push({ on: tag.by === 'A' ? 'B' : 'A', joint: ZONE_JOINT[tag.zone], t: decay });
          if (age > 3.4) st.tag = null;
        }
        var a = figure(ctx, poseA, cx * w - gap + advA, fy, size * (1 + breathe), 1, heatA);
        var b = figure(ctx, poseB, cx * w + gap - advB, fy, size * (1 - breathe), -1, heatB);
        marks.forEach(function (m) {
          var p = (m.on === 'A' ? a : b)[m.joint];
          bloom(ctx, p[0], p[1], size * 0.2, m.t * 1.25);
        });
      }
    };
  };

  // The circle seen from directly above: two bodies as heat, the tape as a ring.
  SCENES.circle = function () {
    return {
      grid: function (ctx, w, h) {
        var s = Math.min(w, h);
        ctx.strokeStyle = gray(0.24); ctx.lineWidth = Math.max(1, s / 420);
        ctx.beginPath();
        for (var i = 0; i <= 12; i++) { ctx.moveTo(w * i / 12, 0); ctx.lineTo(w * i / 12, h); ctx.moveTo(0, h * i / 12); ctx.lineTo(w, h * i / 12); }
        ctx.stroke();
        ctx.strokeStyle = gray(0.56); ctx.lineWidth = Math.max(2, s / 130);
        ctx.beginPath(); ctx.arc(w / 2, h / 2, s * 0.4, 0, 7); ctx.stroke();
      },
      heat: function (ctx, w, h, now) {
        var s = Math.min(w, h), t = now / 2600;
        var orbit = s * 0.15, ang = t;
        for (var i = 0; i < 2; i++) {
          var a = ang + i * Math.PI, x = w / 2 + Math.cos(a) * orbit, y = h / 2 + Math.sin(a) * orbit * 0.8;
          var face = a + Math.PI; // each faces the centre
          var nx = Math.cos(face + Math.PI / 2), ny = Math.sin(face + Math.PI / 2);
          ctx.strokeStyle = gray(0.74); ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x - nx * s * 0.055, y - ny * s * 0.055); ctx.lineTo(x + nx * s * 0.055, y + ny * s * 0.055); ctx.stroke();
          ctx.fillStyle = gray(0.9); ctx.beginPath(); ctx.arc(x, y, s * 0.036, 0, 7); ctx.fill();
          var hx = x + nx * s * 0.06 + Math.cos(face) * s * 0.07, hy = y + ny * s * 0.06 + Math.sin(face) * s * 0.07;
          ctx.strokeStyle = gray(0.6); ctx.lineWidth = s * 0.028;
          ctx.beginPath(); ctx.moveTo(x + nx * s * 0.06, y + ny * s * 0.06); ctx.lineTo(hx, hy); ctx.stroke();
          ctx.strokeStyle = gray(0.46); ctx.lineWidth = s * 0.012;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(face) * s * 0.085, hy + Math.sin(face) * s * 0.085); ctx.stroke();
        }
      }
    };
  };

  // One body, front on, for the scoring map. st.zone heats the chosen zone.
  SCENES.body = function () {
    return {
      grid: function (ctx, w, h) {
        ctx.strokeStyle = gray(0.22); ctx.lineWidth = Math.max(1, w / 360);
        ctx.beginPath();
        for (var i = 0; i <= 8; i++) { ctx.moveTo(w * i / 8, 0); ctx.lineTo(w * i / 8, h); }
        for (var j = 0; j <= 12; j++) { ctx.moveTo(0, h * j / 12); ctx.lineTo(w, h * j / 12); }
        ctx.stroke();
      },
      heat: function (ctx, w, h, now, st) {
        var s = h * 0.86, x = w / 2, top = h * 0.07, z = st.zone;
        function Y(v) { return top + v * s; }
        function seg(x1, y1, x2, y2, wd, t) {
          ctx.lineCap = 'round';
          ctx.strokeStyle = gray(t - 0.2); ctx.lineWidth = wd * s;
          ctx.beginPath(); ctx.moveTo(x + x1 * s, Y(y1)); ctx.lineTo(x + x2 * s, Y(y2)); ctx.stroke();
          ctx.strokeStyle = gray(t); ctx.lineWidth = wd * s * 0.46;
          ctx.beginPath(); ctx.moveTo(x + x1 * s, Y(y1)); ctx.lineTo(x + x2 * s, Y(y2)); ctx.stroke();
        }
        var limbT = z === 'limb' ? 1 : (z ? 0.46 : 0.7);
        var bodyT = z === 'body' ? 1 : (z ? 0.5 : 0.9);
        var headT = z === 'head' ? 1 : (z ? 0.52 : 0.95);
        [-1, 1].forEach(function (d) {
          seg(d * 0.07, 0.53, d * 0.085, 0.75, 0.085, limbT); seg(d * 0.085, 0.75, d * 0.09, 0.97, 0.065, limbT - 0.12);
          seg(d * 0.135, 0.2, d * 0.19, 0.38, 0.06, limbT); seg(d * 0.19, 0.38, d * 0.215, 0.55, 0.05, limbT - 0.12);
        });
        seg(0, 0.2, 0, 0.5, 0.2, bodyT);
        seg(-0.055, 0.19, 0.055, 0.19, 0.11, bodyT);
        ctx.fillStyle = gray(headT - 0.2); ctx.beginPath(); ctx.arc(x, Y(0.07), 0.066 * s, 0, 7); ctx.fill();
        ctx.fillStyle = gray(headT); ctx.beginPath(); ctx.arc(x, Y(0.07), 0.036 * s, 0, 7); ctx.fill();
      }
    };
  };

  // The blade, lying flat. Cold polymer, warm grip, a live contact strip.
  SCENES.blade = function () {
    return {
      grid: function (ctx, w, h) {
        ctx.strokeStyle = gray(0.2); ctx.lineWidth = Math.max(1, w / 500);
        ctx.beginPath();
        for (var i = 0; i <= 16; i++) { ctx.moveTo(w * i / 16, 0); ctx.lineTo(w * i / 16, h); }
        for (var j = 0; j <= 6; j++) { ctx.moveTo(0, h * j / 6); ctx.lineTo(w, h * j / 6); }
        ctx.stroke();
      },
      heat: function (ctx, w, h, now) {
        var y = h * 0.52, pulse = 0.5 + 0.5 * Math.sin(now / 520);
        ctx.lineCap = 'round';
        ctx.strokeStyle = gray(0.62); ctx.lineWidth = h * 0.2;
        ctx.beginPath(); ctx.moveTo(w * 0.13, y); ctx.lineTo(w * 0.36, y); ctx.stroke();
        ctx.strokeStyle = gray(0.9); ctx.lineWidth = h * 0.08;
        ctx.beginPath(); ctx.moveTo(w * 0.15, y); ctx.lineTo(w * 0.34, y); ctx.stroke();
        ctx.strokeStyle = gray(0.56); ctx.lineWidth = h * 0.36;
        ctx.beginPath(); ctx.moveTo(w * 0.405, y - h * 0.02); ctx.lineTo(w * 0.405, y + h * 0.02); ctx.stroke();
        ctx.fillStyle = gray(0.4);
        ctx.beginPath(); ctx.moveTo(w * 0.43, y - h * 0.085); ctx.lineTo(w * 0.83, y - h * 0.085);
        ctx.quadraticCurveTo(w * 0.9, y - h * 0.07, w * 0.9, y + h * 0.02);
        ctx.quadraticCurveTo(w * 0.9, y + h * 0.085, w * 0.83, y + h * 0.085); ctx.lineTo(w * 0.43, y + h * 0.085); ctx.fill();
        ctx.strokeStyle = gray(0.72 + 0.26 * pulse); ctx.lineWidth = h * 0.03;
        ctx.beginPath(); ctx.moveTo(w * 0.46, y + h * 0.085); ctx.lineTo(w * 0.84, y + h * 0.085); ctx.stroke();
      }
    };
  };

  // ---- Renderer -------------------------------------------------------
  function mount(canvas) {
    var name = canvas.getAttribute('data-thermal');
    if (!SCENES[name]) return null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = function () { return canvas.clientWidth < canvas.clientHeight * 1.5; };
    var state = { tag: null, zone: null };
    var out = canvas.getContext('2d', { willReadFrequently: true });
    var small = document.createElement('canvas'), sctx = small.getContext('2d');
    var mid = document.createElement('canvas'), mctx = mid.getContext('2d', { willReadFrequently: true });
    var scene, W = 0, H = 0, raf = 0, visible = true, last = 0;

    function build() {
      if (name === 'duel') {
        scene = narrow()
          ? SCENES.duel({ cx: 0.5, floor: 0.8, horizon: 0.5, size: 0.6, maxW: 0.47 })
          : SCENES.duel({ cx: +(canvas.getAttribute('data-cx') || 0.525), floor: 0.76, horizon: 0.46, size: 0.45, maxW: 0.27 });
      } else scene = SCENES[name]();
    }
    function resize() {
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return;
      var res = +(canvas.getAttribute('data-res') || 560);
      W = Math.min(res, Math.round(cw)); H = Math.max(2, Math.round(W * ch / cw));
      if (H > 620) { W = Math.round(W * 620 / H); H = 620; }
      canvas.width = W; canvas.height = H; mid.width = W; mid.height = H;
      small.width = Math.max(2, Math.round(W / 2.5)); small.height = Math.max(2, Math.round(H / 2.5));
      build(); frame(performance.now(), true);
    }
    function frame(now, force) {
      raf = 0;
      if (!force && now - last < 40) { schedule(); return; }
      last = now;
      sctx.fillStyle = '#000'; sctx.fillRect(0, 0, small.width, small.height);
      sctx.save(); sctx.scale(small.width / W, small.height / H);
      scene.heat(sctx, W, H, now, state); sctx.restore();
      mctx.globalCompositeOperation = 'source-over';
      mctx.fillStyle = gray(0.07); mctx.fillRect(0, 0, W, H);
      scene.grid(mctx, W, H);
      mctx.globalCompositeOperation = 'lighten';
      mctx.imageSmoothingEnabled = true; mctx.imageSmoothingQuality = 'high';
      mctx.drawImage(small, 0, 0, W, H);
      var img = mctx.getImageData(0, 0, W, H), d = img.data, n = d.length;
      for (var i = 0; i < n; i += 4) {
        var v = d[i] + ((Math.random() * 5) | 0) - 2;
        v = v < 0 ? 0 : v > 255 ? 255 : v;
        d[i] = LUT[v * 3]; d[i + 1] = LUT[v * 3 + 1]; d[i + 2] = LUT[v * 3 + 2]; d[i + 3] = 255;
      }
      out.putImageData(img, 0, 0);
      schedule();
    }
    function schedule() {
      if (raf || !visible || document.hidden) return;
      if (reduce && !state.tag) return;
      raf = requestAnimationFrame(function (t) { frame(t); });
    }

    var api = {
      tag: function (zone, by) {
        state.tag = { zone: zone, by: by || 'A', t0: performance.now() - (reduce ? 700 : 0) };
        if (reduce) { frame(performance.now(), true); state.tag = null; } else schedule();
      },
      zone: function (z) { state.zone = z; frame(performance.now(), true); },
      busy: function () { return !!state.tag; }
    };
    canvas.thermal = api;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; schedule(); }).observe(canvas);
    }
    document.addEventListener('visibilitychange', schedule);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
    resize();
    canvas.classList.add('is-live');
    return api;
  }

  function init() {
    var nodes = document.querySelectorAll('canvas[data-thermal]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
    document.dispatchEvent(new CustomEvent('thermal:ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
