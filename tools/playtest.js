// Automated playtests for play.html. Needs Playwright and the site served on localhost:8765.
// node tools/playtest.js 20 results.json '{"level":"easy"}'   (20 matches per play style; level is easy or regular), then: python3 tools/playtest_report.py results.json
const { chromium } = require('playwright');
const fs = require('fs');
const PER = +(process.argv[2] || 20);

function harness([PER, OVR]) {
  const T = window.__tkf; T.setLevel((OVR && OVR.level) || 'regular'); Object.assign(T.TUNE, OVR || {});
  const { G, P, R, keys, RING, EYE } = T;
  let seed = 20261225;
  Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = Math.random, DT = 1 / 60;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const part = (lx, ly, lz) => { const c = Math.cos(R.face), s = Math.sin(R.face); return [R.x + lx * c + lz * s, ly, R.z - lx * s + lz * c]; };
  // turn toward a world point at a human turn rate; looking runs the clock, as the mouse does
  function aim(pt, rate, noise) {
    const dx = pt[0] - P.x, dz = pt[2] - P.z, h = Math.hypot(dx, dz) || 0.001;
    const wy = Math.atan2(-dx, -dz) + noise * gauss() * 0.3, wp = Math.atan2(pt[1] - EYE, h) + noise * gauss() * 0.3;
    const dy = wrap(wy - P.yaw), dp = wp - P.pitch, m = rate * DT;
    const sy = Math.max(-m, Math.min(m, dy)), sp = Math.max(-m, Math.min(m, dp));
    P.yaw += sy; P.pitch = Math.max(-0.9, Math.min(0.9, P.pitch + sp));
    G.look = Math.min(1, G.look + (Math.abs(sy) + Math.abs(sp)) * 2.6);
    return Math.abs(dy - sy) + Math.abs(dp - sp);
  }
  // press the keys that best match a world-space direction
  function walk(wx, wz) {
    keys.clear();
    const l = Math.hypot(wx, wz); if (l < 0.01) return;
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
    const f = (wx * -s + wz * -c) / l, r = (wx * c + wz * -s) / l;
    if (f > 0.38) keys.add('KeyW'); else if (f < -0.38) keys.add('KeyS');
    if (r > 0.38) keys.add('KeyD'); else if (r < -0.38) keys.add('KeyA');
  }
  const toR = () => { const dx = R.x - P.x, dz = R.z - P.z, d = Math.hypot(dx, dz) || 0.001; return { dx: dx / d, dz: dz / d, d }; };
  const inward = (wx, wz) => { const pr = Math.hypot(P.x, P.z); if (pr > RING - 0.9) { wx -= P.x / pr * 2; wz -= P.z / pr * 2; } return [wx, wz]; };

  const BOTS = {
    // never touches the controls
    statue() { keys.clear(); },
    // walks straight in and thrusts at the torso
    rusher() {
      const v = toR(), err = aim(part(0, 1.24, 0), 5, 0.05);
      if (v.d > 1.45) walk(v.dx, v.dz); else keys.clear();
      if (v.d < 1.75 && err < 0.06) T.strike();
    },
    // holds range, sidesteps the committed lunge, tags the body during recovery
    counter(st) {
      const v = toR(), err = aim(part(0, 1.24, 0), 5, 0.04);
      if (R.state === 'recover') { if (v.d > 1.45) walk(v.dx, v.dz); else keys.clear(); if (v.d < 1.75 && err < 0.06) T.strike(); }
      else if ((R.state === 'windup' && R.t < 0.3) || R.state === 'lunge') { const w = inward(-R.dirZ * st.side - R.dirX * 0.4, R.dirX * st.side - R.dirZ * 0.4); walk(w[0], w[1]); }
      else if (v.d < 2.3) { const w = inward(-v.dx, -v.dz); walk(w[0], w[1]); }
      else if (v.d > 3.0) walk(v.dx, v.dz);
      else keys.clear();
    },
    // like counter, but only moves once the rival's arm goes white-hot (the committed line)
    reader(st) {
      const T2 = T.TUNE, v = toR(), err = aim(part(0, 1.24, 0), 5, 0.04);
      const committed = (R.state === 'windup' && R.t <= (R.quick ? 0.08 : T2.lock)) || R.state === 'lunge';
      if (R.state === 'recover') { if (v.d > 1.45) walk(v.dx, v.dz); else keys.clear(); if (v.d < 1.75 && err < 0.06) T.strike(); }
      else if (committed) { const w = inward(-R.dirZ * st.side, R.dirX * st.side); walk(w[0], w[1]); }
      else if (v.d < 2.0) { const w = inward(-v.dx, -v.dz); walk(w[0], w[1]); }
      else keys.clear();
    },
    // never strikes: keeps away and tries to stay inside the tape
    evader(st) {
      const v = toR(); aim(part(0, 1.24, 0), 4, 0.05);
      let wx = 0, wz = 0;
      if (v.d < 2.9) { wx = -v.dx - v.dz * st.side * 0.8; wz = -v.dz + v.dx * st.side * 0.8; }
      const w = inward(wx, wz); walk(w[0], w[1]);
    },
    // random keys, random aim, random lunges
    flailer(st) {
      st.t -= DT;
      if (st.t <= 0) { st.t = 0.25 + rnd() * 0.5; st.k = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyW', null][(rnd() * 6) | 0]; st.vy = (rnd() - 0.5) * 3; st.vp = (rnd() - 0.5) * 1.2; }
      keys.clear(); if (st.k) keys.add(st.k);
      const v = toR(); const toward = wrap(Math.atan2(-v.dx, -v.dz) - P.yaw);
      const sy = (st.vy + toward * 2.5) * DT, sp = (st.vp - P.pitch * 1.5) * DT;
      P.yaw += sy; P.pitch = Math.max(-0.9, Math.min(0.9, P.pitch + sp));
      G.look = Math.min(1, G.look + (Math.abs(sy) + Math.abs(sp)) * 2.6);
      if (rnd() < 1.6 * DT) T.strike();
    }
  };

  const out = [];
  G.manual = true;
  for (const mode of Object.keys(BOTS)) {
    for (let i = 0; i < PER; i++) {
      const m = { mode, i, pts: [], sim: 0, game: 0, timeout: false, anomalies: [], stillFrac: 0 };
      G.onPoint = (who, zone, pts, dq) => m.pts.push({ who, zone, pts, dq, round: G.round, sim: +m.sim.toFixed(2) });
      m.rounds = []; G.onRound = (who, how) => m.rounds.push({ who, how });
      T.startMatch();
      const g0 = G.clock, st = { side: rnd() < 0.5 ? -1 : 1, t: 0 };
      let still = 0, plays = 0;
      while (true) {
        if (G.mode === 'play') { BOTS[mode](st); plays++; if (G.ts < 0.12) still++; } else keys.clear();
        T.step(DT); m.sim += DT;
        if (!isFinite(P.x + P.z + R.x + R.z + P.yaw + P.pitch + G.ts)) { m.anomalies.push('NaN state'); break; }
        if (G.mode === 'play' && (Math.hypot(P.x, P.z) > RING + 0.3 || Math.hypot(R.x, R.z) > RING + 0.6)) m.anomalies.push('outside ring while live');
        if (G.you > 5 || G.rival > 5) m.anomalies.push('score above 5');
        if (G.mode === 'menu') break;
        if (m.sim > 900) { m.timeout = true; break; }
      }
      keys.clear();
      m.game = +(G.clock - g0).toFixed(2); m.sim = +m.sim.toFixed(1);
      m.wonYou = G.wonYou; m.wonRival = G.wonRival; m.winner = m.timeout ? 'none' : (G.wonYou === 2 ? 'you' : 'rival');
      m.stillFrac = plays ? +(still / plays).toFixed(3) : 0;
      m.anomalies = [...new Set(m.anomalies)];
      out.push(m);
    }
  }
  G.manual = false; G.onPoint = null; G.onRound = null;
  return out;
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/play.html'); await p.waitForFunction(() => window.__tkf);
  const t0 = Date.now();
  const res = await p.evaluate(harness, [PER, JSON.parse(process.argv[4] || '{}')]);
  fs.writeFileSync(process.argv[3] || 'results.json', JSON.stringify(res));
  console.log('matches', res.length, 'wall s', ((Date.now() - t0) / 1000).toFixed(1), 'page errors', errs.length ? errs.join('|') : 'none');
  await b.close();
})();
