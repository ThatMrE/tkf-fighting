/* TKF thermal sparring. A first-person mock-up of a bout.
   The scene is drawn as grayscale "temperature" at low resolution, then a
   second pass maps it through the same banded ramp the rest of the site uses.
   Time runs only while the player moves, looks or lunges. */
import * as THREE from '/assets/vendor/three.module.min.js';

const RING = 4.2;          // circle radius, metres
const EYE = 1.62;
const REACH = 1.9;         // player lunge reach
const ROUND_TIME = 180;    // seconds of bout time per round, from the rulebook
// Rival tuning. Checked with tools/playtest.js.
const LEVELS = {
  // First-timer: slower to close, a long clear tell, no tricks, and a long opening after a miss.
  easy: {
    want: 2.5, press: 1.7, strafe: 0.8,
    range: 3.2, wind: 0.9, recover: 1.05, maxLunge: 1.8,
    stuck: 0.6, spring: 1.8,
    readIn: 2.6, readOut: 3.0, stopHit: 0.25,
    quickWind: 0.3, quickRecover: 1.1, giveSpeed: 2.6,
    lock: 0.3, lead: 0, feint: 0, reWind: 0.34, trackMin: 0.2, trackMax: 0.8,
    wait: 0.9
  },
  // Regular: presses, reads a rush, feints and follows a sidestep.
  regular: {
    want: 2.3, press: 2.5, strafe: 1.0,        // preferred gap, chase speed, circling speed
    range: 3.4, wind: 0.62, recover: 0.7, maxLunge: 2.2,
    stuck: 0.3, spring: 2.6,                   // beat it is stuck after a miss, then how fast it backs out
    readIn: 2.6, readOut: 3.0, stopHit: 0.6,   // how it reads a rush
    quickWind: 0.2, quickRecover: 0.95, giveSpeed: 3.0,
    lock: 0.22, lead: 0.5, feint: 0.25, reWind: 0.34, trackMin: 0.6, trackMax: 1.7,   // how it deals with a sidestep
    wait: 0                                    // extra pause before each attack
  }
};
const TUNE = Object.assign({}, LEVELS.easy);
function setLevel(name) { if (LEVELS[name]) { Object.assign(TUNE, LEVELS[name]); TUNE.level = name; } }

const IDLE = 0.035;        // time scale while standing still

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ui = {
  hud: $('hud'), over: $('over'), start: $('start'), title: $('o-title'), lead: $('o-lead'), keys: $('o-keys'),
  you: $('s-you'), rival: $('s-rival'), meta: $('s-meta'), msg: $('msg'), fill: $('time-fill'), read: $('time-read'),
  flash: $('flash'), zones: $('zones')
};

// ---------------------------------------------------------------- sound
// Every sound is synthesised with Web Audio, so there are no audio files to load.
const sfx = (function () {
  let ctx = null, master = null, noiseBuf = null, hum = null, on = true;
  try { on = localStorage.getItem('tkf-sound') !== 'off'; } catch (e) { /* storage blocked */ }
  function init() {   // must run inside a tap or click
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // the room: a low hum that rises and opens up as time speeds up
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = 55; o2.frequency.value = 55.7;
    f.type = 'lowpass'; f.frequency.value = 120; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(master); o1.start(); o2.start();
    hum = { o1, o2, f, g };
  }
  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  function tone(type, f0, f1, dur, peak, delay) {
    if (!ctx) return;
    const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    env(g, t, peak, 0.008, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(kind, f0, f1, dur, peak, q, delay) {
    if (!ctx) return;
    const t = ctx.currentTime + (delay || 0), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; n.loop = true; f.type = kind; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, peak, 0.01, dur); n.connect(f); f.connect(g); g.connect(master); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.05);
  }
  // an electric crackle: a buzz chopped at mains-like rate, plus bright noise
  function zap(dur, peak, pitch) {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(pitch, t); o.frequency.exponentialRampToValueAtTime(pitch * 0.45, t + dur);
    lfo.type = 'square'; lfo.frequency.value = 58; lg.gain.value = peak * 0.5;
    env(g, t, peak * 0.5, 0.004, dur); lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    noise('highpass', 3500, 1800, dur, peak * 0.6, 0.7);
  }
  const play = {
    swish() { noise('bandpass', 2600, 500, 0.2, 0.5, 1.4); },
    windup() { tone('sawtooth', 70, 190, 0.5, 0.12); },
    commit() { tone('square', 660, 990, 0.09, 0.14); noise('highpass', 5000, 3000, 0.08, 0.2, 0.7); },
    rivalLunge() { noise('bandpass', 1800, 320, 0.24, 0.6, 1.2); },
    tagYou(body) { zap(body ? 0.5 : 0.22, body ? 0.55 : 0.4, body ? 300 : 420); tone('triangle', body ? 523 : 659, body ? 1047 : 880, 0.22, 0.25, 0.04); },
    tagRival(body) { zap(body ? 0.6 : 0.3, body ? 0.6 : 0.45, body ? 150 : 210); tone('sine', 160, 45, body ? 0.45 : 0.25, 0.6); },
    ring() { tone('square', 392, 392, 0.12, 0.22); tone('square', 294, 294, 0.2, 0.22, 0.14); },
    dq() { tone('sawtooth', 147, 139, 0.7, 0.4); tone('sawtooth', 104, 98, 0.7, 0.4); },
    bell() { tone('sine', 880, 880, 0.9, 0.3); tone('sine', 1320, 1320, 0.6, 0.15); tone('sine', 2217, 2217, 0.3, 0.07); },
    time() { tone('square', 440, 440, 0.16, 0.2); tone('square', 440, 440, 0.16, 0.2, 0.24); tone('square', 440, 440, 0.4, 0.2, 0.48); },
    win() { [392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.32, 0.3, i * 0.13)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f, 0.36, 0.3, i * 0.16)); }
  };
  return {
    init,
    play(name, arg) { if (ctx && on && play[name]) { try { play[name](arg); } catch (e) { /* never let sound break play */ } } },
    setHum(ts, live) {
      if (!hum) return;
      const t = ctx.currentTime, k = live ? Math.max(0, Math.min(1, ts)) : 0;
      hum.g.gain.setTargetAtTime(live ? 0.05 + k * 0.1 : 0, t, 0.08);
      hum.f.frequency.setTargetAtTime(110 + k * 520, t, 0.08);
      hum.o1.frequency.setTargetAtTime(48 + k * 20, t, 0.08); hum.o2.frequency.setTargetAtTime(48.6 + k * 20.4, t, 0.08);
    },
    get on() { return on; },
    set(v) {
      on = !!v; try { localStorage.setItem('tkf-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      if (master) master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.03);
    }
  };
})();

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0.055, 0.055, 0.055);
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

const HEAT_VERT = `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
// Core runs hotter than skin: surfaces facing the camera read warmer than edges.
const HEAT_FRAG = `
  uniform float uT; uniform float uH;
  varying vec3 vN; varying vec3 vV;
  void main() {
    float f = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 0.7);
    float t = uT * mix(0.58, 1.0, f) + uH;
    gl_FragColor = vec4(vec3(clamp(t, 0.0, 1.0)), 1.0);
  }`;
function heatMat(temp) {
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: temp }, uH: { value: 0 } }, vertexShader: HEAT_VERT, fragmentShader: HEAT_FRAG });
}

// Floor: a metre grid, with the circle as tape.
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(160, 160),
  new THREE.ShaderMaterial({
    uniforms: { uR: { value: RING }, uCam: { value: new THREE.Vector3() } },
    vertexShader: `varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uR; uniform vec3 uCam; varying vec3 vP;
      void main() {
        vec2 p = vP.xz;
        vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
        float line = 1.0 - clamp(min(g.x, g.y), 0.0, 1.0);
        float d = distance(p, uCam.xz);
        float r = length(p);
        float t = 0.075 + line * 0.24 * exp(-d * 0.045);
        if (r < uR) t += 0.025;
        float tape = 1.0 - smoothstep(0.035, 0.07, abs(r - uR));
        t = max(t, tape * 0.56);
        gl_FragColor = vec4(vec3(t), 1.0);
      }`
  })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Post pass: temperature -> banded false colour.
const rt = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMat = new THREE.ShaderMaterial({
  uniforms: { tMap: { value: rt.texture }, uTime: { value: 0 }, uFlash: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tMap; uniform float uTime; uniform float uFlash; varying vec2 vUv;
    vec3 ramp(float t) {
      vec3 c[9]; float p[9];
      c[0] = vec3(7., 4., 26.); p[0] = 0.0;
      c[1] = vec3(20., 9., 70.); p[1] = 0.13;
      c[2] = vec3(58., 13., 138.); p[2] = 0.28;
      c[3] = vec3(140., 19., 150.); p[3] = 0.44;
      c[4] = vec3(209., 31., 92.); p[4] = 0.58;
      c[5] = vec3(238., 59., 36.); p[5] = 0.70;
      c[6] = vec3(245., 133., 28.); p[6] = 0.82;
      c[7] = vec3(245., 197., 24.); p[7] = 0.92;
      c[8] = vec3(255., 247., 207.); p[8] = 1.0;
      vec3 o = c[8];
      for (int i = 0; i < 8; i++) {
        if (t >= p[i] && t <= p[i + 1]) o = mix(c[i], c[i + 1], (t - p[i]) / (p[i + 1] - p[i]));
      }
      return o / 255.0;
    }
    float hash(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      float t = texture2D(tMap, vUv).r;
      t += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.02 + uFlash * 0.5;
      t = floor(clamp(t, 0.0, 1.0) * 22.0 + 0.5) / 22.0;
      gl_FragColor = vec4(ramp(t), 1.0);
    }`,
  depthTest: false, depthWrite: false
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  const rh = Math.min(420, h), rw = Math.round(rh * w / h);
  rt.setSize(rw, rh);
  camera.aspect = w / h;
  // hold the horizontal view on a tall phone screen, so the rival does not slip off the sides
  camera.fov = w >= h ? 72 : Math.min(100, 2 * Math.atan(Math.tan(36 * Math.PI / 180) * Math.min(1.5, h / w)) * 180 / Math.PI);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------------------------------------------------------------- figures
function capsule(r, len) { return new THREE.CapsuleGeometry(r, len, 4, 10); }

// The TKF blade as game art: tip along -Z, cutting side down (-Y), guard at the origin.
// Cold parts are the grip and spine panel, the steel is cool, and the live edge runs hot.
function makeBlade() {
  const g = new THREE.Group();
  const add = (geo, temp, x, y, z) => { const m = new THREE.Mesh(geo, heatMat(temp)); m.position.set(x, y, z); g.add(m); return m; };
  // steel: one flat profile, straight spine, belly sweeping up to a rounded tip
  const p = new THREE.Shape();
  p.moveTo(0, 0.022); p.lineTo(0.3, 0.022); p.quadraticCurveTo(0.345, 0.02, 0.35, 0.004);
  p.quadraticCurveTo(0.335, -0.02, 0.27, -0.024); p.lineTo(0, -0.024); p.lineTo(0, 0.022);
  const steelGeo = new THREE.ExtrudeGeometry(p, { depth: 0.006, bevelEnabled: false, curveSegments: 6 });
  steelGeo.translate(0, 0, -0.003); steelGeo.rotateY(Math.PI / 2);   // profile x -> -Z
  add(steelGeo, 0.44, 0, 0, 0);
  add(new THREE.BoxGeometry(0.014, 0.026, 0.235), 0.24, 0, 0.012, -0.12);              // dark spine panel
  const edge = add(new THREE.BoxGeometry(0.009, 0.007, 0.27), 0.86, 0, -0.025, -0.135); // live edge
  add(new THREE.BoxGeometry(0.02, 0.118, 0.022), 0.26, 0, -0.004, 0.011);              // crossguard
  const grip = add(new THREE.BoxGeometry(0.03, 0.046, 0.15), 0.28, 0, -0.004, 0.097);
  add(new THREE.BoxGeometry(0.032, 0.058, 0.03), 0.28, 0, -0.008, 0.172);              // flared butt
  add(new THREE.BoxGeometry(0.016, 0.03, 0.02), 0.5, 0, -0.04, 0.036);                 // trigger
  return { group: g, edge, grip };
}

function buildRival() {
  const root = new THREE.Group();
  const parts = [];
  function part(geo, temp, zone, parent, x, y, z) {
    const m = new THREE.Mesh(geo, heatMat(temp));
    m.position.set(x, y, z); m.userData.zone = zone; m.userData.base = temp;
    (parent || root).add(m);
    if (zone) parts.push(m);
    return m;
  }
  part(capsule(0.17, 0.4), 0.9, 'body', null, 0, 1.24, 0);
  part(capsule(0.12, 0.1), 0.86, 'body', null, 0, 0.94, 0).rotation.z = Math.PI / 2;
  part(new THREE.SphereGeometry(0.125, 16, 12), 0.96, 'head', null, 0, 1.69, 0.01);
  part(capsule(0.055, 0.05), 0.9, 'head', null, 0, 1.53, 0);
  [-1, 1].forEach((s) => {
    part(capsule(0.088, 0.34), 0.76, 'limb', null, s * 0.11, 0.7, s * 0.05);
    part(capsule(0.07, 0.36), 0.64, 'limb', null, s * 0.12, 0.24, s * 0.06);
    part(capsule(0.06, 0.1), 0.5, 'limb', null, s * 0.12, 0.04, s * 0.06 + 0.07).rotation.x = Math.PI / 2;
  });
  // off arm, tucked
  const off = new THREE.Group(); off.position.set(-0.25, 1.45, 0); off.rotation.x = -0.35; root.add(off);
  part(capsule(0.06, 0.24), 0.7, 'limb', off, 0, -0.17, 0);
  part(capsule(0.05, 0.24), 0.62, 'limb', off, 0, -0.47, 0.06).rotation.x = -0.5;
  // blade arm: points along -Y of its group, rotated forward
  const arm = new THREE.Group(); arm.position.set(0.25, 1.45, 0.02); root.add(arm);
  const upper = part(capsule(0.062, 0.24), 0.72, 'limb', arm, 0, -0.17, 0);
  const fore = part(capsule(0.052, 0.26), 0.66, 'limb', arm, 0, -0.48, 0);
  part(new THREE.SphereGeometry(0.06, 10, 8), 0.7, 'limb', arm, 0, -0.66, 0);
  const held = makeBlade();
  held.group.rotation.x = -Math.PI / 2;   // tip along the arm, cutting side toward the player
  held.group.position.set(0, -0.8, 0.004);
  arm.add(held.group);
  return { root, parts, arm, upper, fore, blade: held.group, edge: held.edge };
}
const rival = buildRival();
rival.root.rotation.order = 'YXZ';
scene.add(rival.root);

// The player's own blade, in the lower right of the view.
const hand = new THREE.Group();
hand.position.set(0.3, -0.3, -0.5);
camera.add(hand);
(function buildHand() {
  hand.add(makeBlade().group);
  // the fist wraps the grip, with a thumb over the top
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), heatMat(0.78)); fist.scale.set(1, 1.05, 1.5); fist.position.set(0.012, -0.012, 0.1); hand.add(fist);
  const wrist = new THREE.Mesh(capsule(0.036, 0.2), heatMat(0.7)); wrist.rotation.x = Math.PI / 2.4; wrist.position.set(0.02, -0.07, 0.27); hand.add(wrist);
  hand.rotation.set(0.12, 0.2, 0);
})();

// ---------------------------------------------------------------- state
const keys = new Set();
const P = { x: 0, z: 0, yaw: 0, pitch: 0, strike: 0, cool: 0, hitDone: false };
const R = { x: 0, z: 0, face: 0, state: 'circle', t: 0, attack: 1.6, side: 1, sideT: 2, dirX: 0, dirZ: 1, recoil: 0, rx: 0, rz: 0, pd: 3.4, read: false, quick: false, giveT: 0, reach: 2.3, ld: 1.4, lt: 0.17, lead: false, feint: false, track: 1, pvx: 0, pvz: 0, ppx: 0, ppz: 0 };
const G = { mode: 'menu', you: 0, rival: 0, round: 1, wonYou: 0, wonRival: 0, ts: IDLE, look: 0, hold: 0, flash: 0, clock: 0, locked: false, lookAfter: 0, left: ROUND_TIME, sudden: false, roundTo: null };

function resetPositions() {
  P.x = 0; P.z = 1.7; P.yaw = 0; P.pitch = -0.04; P.strike = 0; P.cool = 0.3;
  R.x = 0; R.z = -1.7; R.state = 'circle'; R.t = 0; R.attack = 1.0 + TUNE.wait + Math.random() * 0.8; R.recoil = 0; R.pd = 3.4; R.read = false; R.quick = false; R.giveT = 0; R.lead = false; R.feint = false; R.pvx = 0; R.pvz = 0; R.ppx = P.x; R.ppz = P.z;
  rival.parts.forEach((m) => { m.material.uniforms.uH.value = 0; });
}
function setMsg(big, small) {
  ui.msg.innerHTML = '';
  if (!big) { ui.msg.classList.remove('is-on'); return; }
  ui.msg.append(big);
  if (small) { const s = document.createElement('small'); s.textContent = small; ui.msg.append(s); }
  ui.msg.classList.add('is-on');
}
function markZone(zone, dq) {
  ui.zones.querySelectorAll('li').forEach((li) => {
    li.classList.toggle('is-hit', !dq && li.dataset.zone === zone);
    li.classList.toggle('is-dq', !!dq && li.dataset.zone === zone);
  });
}
function hud() {
  ui.you.textContent = G.you; ui.rival.textContent = G.rival;
  const t = Math.ceil(G.left), clock = G.sudden ? 'Next tag wins' : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  ui.meta.textContent = touch.on
    ? 'Round ' + G.round + '. ' + clock + '. Rounds ' + G.wonYou + ' to ' + G.wonRival + '.'
    : 'Round ' + G.round + ' of 3. ' + clock + '. First to 3. Rounds ' + G.wonYou + ' to ' + G.wonRival + '.';
  G.shown = t;
}

const ZONE_NAME = { body: 'Body', limb: 'Limb', ring: 'Ring-out', head: 'Head' };
// who: 'you' or 'rival' scores. dq: the player tagged the head.
function award(who, zone, pts, dq) {
  if (G.mode !== 'play') return;
  G.mode = 'point'; G.hold = 1.5;
  if (G.onPoint) G.onPoint(who, zone, pts, !!dq);
  if (!G.manual) sfx.play(dq ? 'dq' : zone === 'ring' ? 'ring' : who === 'you' ? 'tagYou' : 'tagRival', zone === 'body');
  if (dq) {
    G.rival = 3; markZone('head', true);
    setMsg('Disqualified.', 'Head contact. The round goes to your rival.');
  } else {
    if (who === 'you') G.you += pts; else G.rival += pts;
    if (G.sudden) G.roundTo = who;
    markZone(zone, false);
    const pt = pts === 1 ? '1 point' : pts + ' points';
    setMsg(ZONE_NAME[zone] + (zone === 'ring' ? '.' : ' tag.'), pt + (who === 'you' ? ' to you.' : ' to your rival.'));
  }
  if (who === 'rival' || dq) G.flash = 1;
  hud();
}
// The round clock ran out: the leader takes it. Level means the next tag decides.
function timeUp() {
  if (!G.manual) sfx.play('time');
  if (G.you === G.rival) {
    G.sudden = true; G.mode = 'point'; G.hold = 1.5; G.nextIsPlay = true;
    setMsg('Time.', 'Level on points. The next tag takes the round.');
    return;
  }
  G.roundTo = G.you > G.rival ? 'you' : 'rival';
  G.mode = 'point'; G.hold = 1.6;
  setMsg('Time.', G.roundTo === 'you' ? 'You lead. The round is yours.' : 'Your rival leads and takes the round.');
}
function afterPoint() {
  if (G.you >= 3 || G.rival >= 3 || G.roundTo) {
    const toYou = G.roundTo ? G.roundTo === 'you' : (G.you >= 3 && G.rival < 3);
    if (G.onRound) G.onRound(toYou ? 'you' : 'rival', G.roundTo ? (G.sudden ? 'sudden' : 'time') : 'points');
    G.roundTo = null; G.sudden = false; G.left = ROUND_TIME;
    if (toYou) G.wonYou++; else G.wonRival++;
    if (G.wonYou === 2 || G.wonRival === 2) { endMatch(); return; }
    G.round++; G.you = 0; G.rival = 0;
    G.mode = 'point'; G.hold = 1.3; hud(); resetPositions(); markZone(null);
    setMsg('Round ' + G.round + '.', 'Blade check. Salute. Return to center.');
    sfx.play('bell');
    G.nextIsPlay = true;
    return;
  }
  resetPositions(); markZone(null); setMsg(null); G.mode = 'play';
}
function endMatch() {
  G.mode = 'menu';
  const won = G.wonYou === 2;
  if (!G.manual) sfx.play(won ? 'win' : 'lose');
  ui.title.innerHTML = won ? 'You take <span>the bout.</span>' : 'Your rival takes <span>the bout.</span>';
  ui.lead.textContent = (won ? 'Rounds ' + G.wonYou + ' to ' + G.wonRival + '. ' : 'Rounds ' + G.wonRival + ' to ' + G.wonYou + '. ') + 'The real thing has a referee, a crowd and a blade in your hand.';
  ui.start.textContent = 'Fight again';
  ui.keys.hidden = true;
  ui.over.hidden = false; ui.hud.hidden = true; setMsg(null);
  if (document.pointerLockElement) document.exitPointerLock();
  ui.start.focus();
}
function startMatch() {
  G.you = 0; G.rival = 0; G.round = 1; G.wonYou = 0; G.wonRival = 0; G.nextIsPlay = false;
  G.left = ROUND_TIME; G.sudden = false; G.roundTo = null;
  resetPositions(); markZone(null); hud();
  ui.over.hidden = true; ui.hud.hidden = false;
  G.mode = 'point'; G.hold = 1.3; G.nextIsPlay = true;
  setMsg('Round 1.', 'Blade check. Salute.');
  sfx.init(); sfx.play('bell');
  if (canvas.requestPointerLock && !touch.on) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* no lock: mouse still looks */ } }
}
function resume() {
  sfx.init();
  ui.over.hidden = true; ui.hud.hidden = false; G.mode = G.paused || 'play'; G.paused = null;
  if (canvas.requestPointerLock && !touch.on) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ } }
}

// ---------------------------------------------------------------- input
// difficulty: first-timer by default, remembered between visits
(function levels() {
  let saved = 'easy';
  try { saved = localStorage.getItem('tkf-level') || 'easy'; } catch (e) { /* storage blocked */ }
  setLevel(LEVELS[saved] ? saved : 'easy');
  document.querySelectorAll('input[name="level"]').forEach((el) => {
    el.checked = el.value === TUNE.level;
    el.addEventListener('change', () => { if (!el.checked) return; setLevel(el.value); try { localStorage.setItem('tkf-level', el.value); } catch (e) { /* ignore */ } });
  });
})();
// sound toggle: button on the start and pause screen, or the M key
const soundBtn = $('sound');
function showSound() { soundBtn.textContent = sfx.on ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', String(sfx.on)); }
soundBtn.addEventListener('click', () => { sfx.init(); sfx.set(!sfx.on); showSound(); if (sfx.on) sfx.play('commit'); });
window.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat) { sfx.set(!sfx.on); showSound(); } });
showSound();
ui.start.addEventListener('click', () => { if (G.paused) resume(); else startMatch(); });
window.addEventListener('keydown', (e) => { keys.add(e.code); if (G.mode === 'play' && e.code === 'Space') { e.preventDefault(); strike(); } });
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
document.addEventListener('pointerlockchange', () => {
  const now = document.pointerLockElement === canvas;
  if (G.locked && !now && (G.mode === 'play' || G.mode === 'point')) {
    pause();
  }
  G.locked = now; G.lookAfter = performance.now() + 180;
});
window.addEventListener('mousemove', (e) => {
  if ((G.mode !== 'play' && G.mode !== 'point') || fromTouch()) return;
  const dx = e.movementX || 0, dy = e.movementY || 0;
  // browsers can report one huge jump when the pointer is captured; drop it
  if (performance.now() < G.lookAfter || Math.abs(dx) > 160 || Math.abs(dy) > 160) return;
  P.yaw -= dx * 0.0023; P.pitch = Math.max(-0.9, Math.min(0.9, P.pitch - dy * 0.0023));
  G.look = Math.min(1, G.look + (Math.abs(dx) + Math.abs(dy)) * 0.006);
});
canvas.addEventListener('mousedown', (e) => { if (e.button === 0 && G.mode === 'play' && !fromTouch()) strike(); });

// ---------------------------------------------------------------- touch
// Left half of the screen is a thumb stick, the right half looks, the button lunges.
const touch = { mx: 0, mz: 0, stickId: null, lookId: null, sx: 0, sy: 0, lx: 0, ly: 0, last: -1e9, on: false };
const pad = { root: $('pad'), base: $('stick'), nub: $('nub'), lunge: $('lunge'), pause: $('pause') };
const STICK_R = 56;
function fromTouch() { return performance.now() - touch.last < 900; }   // skip the mouse events a tap also fires
function useTouch() {
  if (touch.on) return;
  touch.on = true; document.documentElement.classList.add('is-touch');
}
function stickEnd() { touch.stickId = null; touch.mx = 0; touch.mz = 0; pad.base.classList.remove('is-on'); }
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') return;
  touch.last = performance.now(); useTouch(); e.preventDefault();
  if (G.mode !== 'play' && G.mode !== 'point') return;
  if (e.clientX < window.innerWidth / 2 && touch.stickId === null) {
    touch.stickId = e.pointerId; touch.sx = e.clientX; touch.sy = e.clientY;
    pad.base.style.left = e.clientX + 'px'; pad.base.style.top = e.clientY + 'px';
    pad.nub.style.transform = 'translate(0, 0)'; pad.base.classList.add('is-on');
  } else if (touch.lookId === null) {
    touch.lookId = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY;
  }
});
window.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') return;
  touch.last = performance.now();
  if (e.pointerId === touch.stickId) {
    let dx = e.clientX - touch.sx, dy = e.clientY - touch.sy; const d = Math.hypot(dx, dy);
    if (d > STICK_R) { dx *= STICK_R / d; dy *= STICK_R / d; }
    pad.nub.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
    const dead = 0.18, m = Math.min(1, d / STICK_R);
    if (m < dead) { touch.mx = 0; touch.mz = 0; } else { touch.mx = dx / STICK_R; touch.mz = dy / STICK_R; }
  } else if (e.pointerId === touch.lookId) {
    const dx = e.clientX - touch.lx, dy = e.clientY - touch.ly; touch.lx = e.clientX; touch.ly = e.clientY;
    if (G.mode !== 'play' && G.mode !== 'point') return;
    P.yaw -= dx * 0.0055; P.pitch = Math.max(-0.9, Math.min(0.9, P.pitch - dy * 0.0055));
    G.look = Math.min(1, G.look + (Math.abs(dx) + Math.abs(dy)) * 0.012);
  }
});
function touchEnd(e) {
  if (e.pointerType !== 'touch') return;
  touch.last = performance.now();
  if (e.pointerId === touch.stickId) stickEnd();
  if (e.pointerId === touch.lookId) touch.lookId = null;
}
window.addEventListener('pointerup', touchEnd);
window.addEventListener('pointercancel', touchEnd);
pad.lunge.addEventListener('pointerdown', (e) => { touch.last = performance.now(); e.preventDefault(); if (G.mode === 'play') strike(); });
function pause() {
  if (G.mode !== 'play' && G.mode !== 'point') return;
  G.paused = G.mode; G.mode = 'menu'; stickEnd(); touch.lookId = null; keys.clear();
  ui.title.innerHTML = 'Paused. <span>Hold.</span>';
  ui.lead.textContent = 'The clock is stopped. Step back in when ready.';
  ui.start.textContent = 'Resume the bout'; ui.keys.hidden = false; ui.over.hidden = false; ui.hud.hidden = true; ui.start.focus();
}
pad.pause.addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
if (window.matchMedia('(pointer: coarse)').matches) useTouch();

function strike() {
  if (P.cool > 0 || P.strike > 0) return;
  P.strike = 0.3; P.cool = 0.62; P.hitDone = false;
  if (!G.manual) sfx.play('swish');
}

const snd = { state: 'circle', committed: false };
const ray = new THREE.Raycaster();
function resolveStrike() {
  rival.root.updateMatrixWorld(true);
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  ray.far = REACH;
  const hit = ray.intersectObjects(rival.parts, false)[0];
  if (!hit) return;
  const zone = hit.object.userData.zone;
  hit.object.material.uniforms.uH.value = 0.6;
  // a landed tag knocks the rival back a step
  const dx = R.x - P.x, dz = R.z - P.z, d = Math.hypot(dx, dz) || 1;
  R.recoil = 0.22; R.rx = dx / d; R.rz = dz / d;
  if (zone === 'head') award('rival', 'head', 0, true);
  else award('you', zone, zone === 'body' ? 3 : 1);
}

// ---------------------------------------------------------------- rival AI
// Once committed the rival can only bend its line a little toward the player.
function bend(nx, nz, dt) {
  const cur = Math.atan2(R.dirX, R.dirZ), want = Math.atan2(nx, nz);
  const d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)), m = R.track * dt;
  const a = cur + Math.max(-m, Math.min(m, d));
  R.dirX = Math.sin(a); R.dirZ = Math.cos(a); R.face = a;
}
function rivalStep(dt) {
  const dx = P.x - R.x, dz = P.z - R.z, dist = Math.hypot(dx, dz) || 0.001;
  const nx = dx / dist, nz = dz / dist;
  const closing = dt > 1e-6 ? (R.pd - dist) / dt : 0;   // m/s the gap is shrinking, in rival time
  R.pd = dist;
  // the player's velocity as the rival sees it, for leading a moving target
  if (dt > 1e-6) {
    let px = (P.x - R.ppx) / dt, pz = (P.z - R.ppz) / dt; const pl = Math.hypot(px, pz);
    if (pl > 3.4) { px *= 3.4 / pl; pz *= 3.4 / pl; }
    const a = Math.min(1, dt * 18); R.pvx += (px - R.pvx) * a; R.pvz += (pz - R.pvz) * a;
  }
  R.ppx = P.x; R.ppz = P.z;
  if (R.recoil > 0) { const k = Math.min(dt, R.recoil); R.x += R.rx * 3.4 * k; R.z += R.rz * 3.4 * k; R.recoil -= k; }
  if (R.state === 'circle') {
    R.face = Math.atan2(nx, nz);
    // Hold the centre side of the player, so backing off walks them into the tape.
    const pr = Math.hypot(P.x, P.z), w = Math.min(1, pr / 1.5);
    let ux = -nx * (1 - w) + (pr > 0.01 ? -P.x / pr : 0) * w, uz = -nz * (1 - w) + (pr > 0.01 ? -P.z / pr : 0) * w;
    const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const tx = P.x + ux * TUNE.want, tz = P.z + uz * TUNE.want;
    const gx = tx - R.x, gz = tz - R.z, gl = Math.hypot(gx, gz) || 0.001;
    const sp = Math.min(R.giveT > 0 ? TUNE.giveSpeed : TUNE.press, gl * 2.2);
    let vx = (gx / gl) * sp + -nz * R.side * TUNE.strafe, vz = (gz / gl) * sp + nx * R.side * TUNE.strafe;
    if (R.giveT > 0) { vx = -nx * TUNE.giveSpeed + -nz * R.side * 1.4; vz = -nz * TUNE.giveSpeed + nx * R.side * 1.4; R.giveT -= dt; }
    const rr = Math.hypot(R.x, R.z);
    if (rr > RING - 1.1) { const push = (rr - (RING - 1.1)) * 4; vx -= (R.x / rr) * push; vz -= (R.z / rr) * push; }
    R.x += vx * dt; R.z += vz * dt;
    R.sideT -= dt; if (R.sideT <= 0) { R.side *= -1; R.sideT = 1.2 + Math.random() * 2.2; }
    // Read a rush: when the player closes fast, either stop-hit or give ground. One read per approach.
    if (dist > TUNE.readOut) R.read = false;
    if (!R.read && dist < TUNE.readIn && closing > 1.5) {
      R.read = true;
      if (Math.random() < TUNE.stopHit) { R.state = 'windup'; R.t = TUNE.quickWind; R.quick = true; R.dirX = nx; R.dirZ = nz; R.track = TUNE.trackMin; }
      else { R.giveT = 0.45; R.attack = Math.min(R.attack, 0.35); }
    }
    if (dist < TUNE.range) R.attack -= dt;
    if (R.state === 'circle' && R.attack <= 0 && R.giveT <= 0) {
      R.state = 'windup'; R.t = TUNE.wind; R.quick = false;
      R.lead = Math.random() < TUNE.lead; R.feint = Math.random() < TUNE.feint;
      R.track = TUNE.trackMin + Math.random() * (TUNE.trackMax - TUNE.trackMin);   // some thrusts follow better than others
    }
  } else if (R.state === 'windup') {
    R.t -= dt;
    const lock = R.quick ? 0.08 : TUNE.lock;
    if (R.t > lock) {   // tracks, then commits
      let ax = dx, az = dz;
      if (R.lead && !R.quick) { const lt = lock + 0.17; ax += R.pvx * lt; az += R.pvz * lt; }
      const al = Math.hypot(ax, az) || 0.001;
      R.dirX = ax / al; R.dirZ = az / al; R.reach = al; R.face = Math.atan2(R.dirX, R.dirZ);
    }
    else bend(nx, nz, dt);
    if (R.t <= 0 && R.feint && !R.quick) {
      // a feint: pull the thrust, then go again at once on a fresh line
      R.feint = false; R.lead = true; R.t = TUNE.reWind;
    } else if (R.t <= 0) {
      R.state = 'lunge'; R.t = R.quick ? 0.12 : 0.17; R.lt = R.t;
      R.ld = R.quick ? Math.max(0.2, Math.min(0.9, R.reach - 1.0)) : Math.max(1.4, Math.min(TUNE.maxLunge, R.reach - 0.9));
    }
  } else if (R.state === 'lunge') {
    const k = Math.min(dt, R.t);
    bend(nx, nz, k);
    R.x += R.dirX * (R.ld / R.lt) * k; R.z += R.dirZ * (R.ld / R.lt) * k; R.t -= k;
    const ex = P.x - R.x, ez = P.z - R.z, ed = Math.hypot(ex, ez) || 0.001;
    const ang = Math.acos(Math.max(-1, Math.min(1, (ex * R.dirX + ez * R.dirZ) / ed)));
    // the blade reaches about 1.3 m along the committed line; dead centre is a body tag
    const lands = (R.t <= 0 && ed < 1.3 && ang < 0.45) || (ed < 0.85 && ang < 0.6);
    const rec = R.quick ? TUNE.quickRecover : TUNE.recover;
    if (lands) { award('rival', ang < 0.17 ? 'body' : 'limb', ang < 0.17 ? 3 : 1); R.state = 'recover'; R.t = rec; }
    else if (R.t <= 0) { R.state = 'recover'; R.t = rec; }
  } else if (R.state === 'recover') {
    R.t -= dt;
    R.face = Math.atan2(nx, nz);
    // after the first beat of a miss it springs back out of reach, so the reply has to be quick
    if (R.t < (R.quick ? TUNE.quickRecover : TUNE.recover) - TUNE.stuck) {
      let vx = -nx * TUNE.spring, vz = -nz * TUNE.spring; const rr = Math.hypot(R.x, R.z);
      if (rr > RING - 0.8) { vx = -nz * R.side * TUNE.spring; vz = nx * R.side * TUNE.spring; const push = (rr - (RING - 0.8)) * 4; vx -= (R.x / rr) * push; vz -= (R.z / rr) * push; }
      R.x += vx * dt; R.z += vz * dt;
    }
    if (R.t <= 0) { R.state = 'circle'; R.attack = 0.9 + TUNE.wait + Math.random() * 1.3; R.read = false; }
  }
}

function poseRival(dt) {
  rival.root.position.set(R.x, 0, R.z);
  rival.root.rotation.y = R.face;
  let aim = -1.05, lean = 0, glow = 0;
  if (R.state === 'windup') { const k = Math.max(0, 1 - R.t / (R.quick ? TUNE.quickWind : TUNE.wind)); aim = -1.05 + 0.35 * k; lean = -0.1 * k; glow = R.t <= (R.quick ? 0.08 : TUNE.lock) ? 1.4 : k * 0.75; }   // white-hot arm: the line is committed
  else if (R.state === 'lunge') { aim = -1.5; lean = 0.32; glow = 1; }
  else if (R.state === 'recover') { const k = Math.min(1, R.t / TUNE.recover); aim = -1.05 - 0.45 * k; lean = 0.32 * k; }
  rival.arm.rotation.x += (aim - rival.arm.rotation.x) * Math.min(1, dt * 22);
  rival.root.rotation.x += (lean - rival.root.rotation.x) * Math.min(1, dt * 18);
  rival.edge.material.uniforms.uT.value = 0.8 + 0.2 * glow;
  rival.fore.material.uniforms.uT.value = rival.fore.userData.base + 0.28 * glow;
  rival.upper.material.uniforms.uT.value = rival.upper.userData.base + 0.2 * glow;
  rival.parts.forEach((m) => { const u = m.material.uniforms.uH; if (u.value > 0) u.value = Math.max(0, u.value - dt * 0.45); });
}

// ---------------------------------------------------------------- loop
let last = performance.now();
function tick(now) {
  const real = Math.min(0.05, (now - last) / 1000); last = now;
  if (!G.manual) {
    step(real);   // playtests drive step() themselves
    // rival tells, heard as well as seen
    const live = G.mode === 'play', committed = R.state === 'windup' && R.t <= (R.quick ? 0.08 : TUNE.lock);
    if (live && R.state !== snd.state) { if (R.state === 'windup') sfx.play('windup'); else if (R.state === 'lunge') sfx.play('rivalLunge'); }
    if (live && committed && !snd.committed) sfx.play('commit');
    snd.state = R.state; snd.committed = committed;
    sfx.setHum(G.ts, live || G.mode === 'point');
  }
  if (Math.ceil(G.left) !== G.shown) hud();
  postMat.uniforms.uTime.value = (now % 1000) / 10;
  ui.fill.style.width = Math.round(Math.max(0.04, G.ts) * 100) + '%';
  ui.read.textContent = G.ts > 0.6 ? 'Live' : G.ts > 0.12 ? 'Slow' : 'Still';
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  requestAnimationFrame(tick);
}

// One step of game logic, with no drawing. real: seconds of wall time.
function step(real) {
  camera.position.set(P.x, EYE, P.z);
  camera.rotation.set(P.pitch, P.yaw, 0);
  camera.updateMatrixWorld(true);

  if (G.mode === 'play') {
    // player moves in real time; everything else moves in scaled time
    let mx = 0, mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    let amount = mx || mz ? 1 : 0;
    if (!amount && (touch.mx || touch.mz)) { mx = touch.mx; mz = touch.mz; amount = Math.min(1, Math.hypot(mx, mz)); }   // thumb stick: analog
    const moving = amount > 0.5 ? 1 : amount;
    if (amount) {
      const l = Math.hypot(mx, mz), s = Math.sin(P.yaw), c = Math.cos(P.yaw), sp = 3.1 * amount * real / l;
      P.x += (mx * c + mz * s) * sp; P.z += (-mx * s + mz * c) * sp;
    }
    if (P.strike > 0) {
      P.strike -= real;
      if (!P.hitDone && P.strike < 0.17) { P.hitDone = true; resolveStrike(); }
    }
    if (P.cool > 0) P.cool -= real;
    const target = Math.max(IDLE, moving, G.look * 0.7, P.strike > 0 ? 1 : 0);
    G.ts += (target - G.ts) * Math.min(1, real * 14);
    G.look = Math.max(0, G.look - real * 5);
    const dt = real * G.ts;
    G.clock += dt;
    if (!G.sudden) { G.left -= dt; if (G.left <= 0) { G.left = 0; timeUp(); } }
    if (G.mode === 'play') rivalStep(dt);
    poseRival(dt);
    // keep the two bodies from overlapping
    const ox = P.x - R.x, oz = P.z - R.z, od = Math.hypot(ox, oz);
    if (od < 0.6 && od > 0.001) { P.x += (ox / od) * (0.6 - od); P.z += (oz / od) * (0.6 - od); }
    if (G.mode === 'play') {
      if (Math.hypot(P.x, P.z) > RING) award('rival', 'ring', 1);
      else if (Math.hypot(R.x, R.z) > RING) award('you', 'ring', 1);
    }
  } else if (G.mode === 'point') {
    G.ts += (IDLE - G.ts) * Math.min(1, real * 8);
    poseRival(real * 0.25);
    G.hold -= real;
    if (G.hold <= 0) {
      if (G.nextIsPlay) { G.nextIsPlay = false; setMsg(null); G.mode = 'play'; }
      else afterPoint();
    }
  } else {
    // menu: slow orbit of the circle
    G.clock += real * 0.2;
    if (!G.paused) {
      R.x = 0; R.z = 0; R.face = G.clock * 0.6; R.state = 'circle';
      poseRival(real);
      P.x = Math.sin(G.clock * 0.35) * 3.4; P.z = Math.cos(G.clock * 0.35) * 3.4;
      P.yaw = Math.atan2(P.x, P.z); P.pitch = -0.08;
    }
  }

  camera.position.set(P.x, EYE, P.z);
  camera.rotation.set(P.pitch, P.yaw, 0);
  const sk = P.strike > 0 ? Math.sin((1 - P.strike / 0.3) * Math.PI) : 0;
  hand.position.set(0.3 - sk * 0.2, -0.3 + sk * 0.12, -0.5 - sk * 0.5);
  hand.visible = G.mode !== 'menu' || !!G.paused;
  floor.material.uniforms.uCam.value.copy(camera.position);

  if (G.flash > 0) G.flash = Math.max(0, G.flash - real * 2.4);
  postMat.uniforms.uFlash.value = G.flash;
}

resize();
resetPositions();
requestAnimationFrame(tick);

// For automated checks.
window.__tkf = { G, P, R, TUNE, sfx, touch, pause, LEVELS, setLevel, keys, step, startMatch, strike, award, RING, REACH, EYE };
