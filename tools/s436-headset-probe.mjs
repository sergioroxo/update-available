#!/usr/bin/env node
/**
 * ⚑ S436 (UiB job 41 Part B 1, 2, 14, 15, 17, 18, 20; his headset run of 28 Nov) — THE HEADSET ITEMS, MEASURED IN THE EMULATED HEADSET.
 *
 *     node tools/s436-headset-probe.mjs --port 5841 --label before|after [--out <dir>] [--only seat,table,keys,grip,plate,stick,leave,stills,draws]
 *
 * Two emulations, both headless Chrome, neither a Quest:
 *  · THE SESSION (seat, leave): tools/s430-headset-probe.mjs's mocked XRSession driving PlayCanvas's own XR loop. Its reference space
 *    is an EventTarget, so the Quest's recentre is its `reset` event; the viewer's pose (local space) is ours each frame.
 *    THE QUEST'S HEAD, AS HIS PLATE READ IT: a `reset` at the session's start (his log: `resets 1` the moment each session began),
 *    the head at the space's origin then, and SITTING BACK after it: 10:06:42, eight seconds after his Meta press, the plate read
 *    `head −0.02 −0.08 0.22` with `room shift 0.15 0.00 −0.01` (the seat taken with the head at the origin), and at 10:14 the
 *    controller lying on his table sat only 6 cm in front of the origin. So the run's head is at the origin when each re-seat begins
 *    and settles 22 cm back and 8 cm down 0.4 s later (with a 1 mm tremor). S430's model (the head stays at the origin) is run too.
 *  · THE SEATED MOCK (table, keys, grip, plate, stick, stills, draws): `app.xr.active` forced, the head posed each frame, controllers
 *    fired into `app.xr.input` (tools/s432-hands-probe.mjs's shape), so frame/xrInput.ts and frame/xrLayer.ts run their own code.
 *
 *  seat   B1 + B14: Room 1 (1997), Room 2 (2016), Room 3 (2026). The eye against the chair's own mesh (the cushion's front edge, the
 *         backrest's front face; along the seat's facing, + = toward the screen), on arrival, after the Quest's recentre and after the
 *         menu's Recentre; the head's settled facing against the room's (arrival with the head turned 40° from the space's forward).
 *  table  B2: his own pads (out/trial-2026-11-28/pads-table.jsonl, 10:14:12 → 10:14:36) replayed row by row (5 a second) as two
 *         controllers at their logged grips, buttons and head height: is the lying one taken, the held one never; what the plate says.
 *  keys   the coordinator's two: a held stick direction with 13 buttons gives ONE key over many frames; buttons 6–12 never send B.
 *  grip   B15: 2026, the right controller resting by the headset prop on the desk, the grip squeezed: the prop taken, or the menu.
 *  plate  B17: `?debug=1`'s plate, looking at the monitor, to the side and down: in view, low, never over the monitor's glass.
 *  stick  B18: each era's scrolling surfaces, the stick held down: did it move, how far a second at 30 and at 90 frames a second.
 *  leave  B20: the menu's Leave in a session: the session ends, and what the page shows then.
 * Writes <out>/probes/s436-<label>.json; stills (2560 × 1440) to <out>/<label>/.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LABEL = flag('label', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-28/job41/S436'));
const ONLY = flag('only', 'seat,table,keys,grip,plate,stick,leave,stills,draws').split(',').filter(Boolean);
const want = (k) => ONLY.includes(k);
const MODELS = flag('models', 'sitsBack,stays,turned,jump').split(',');
const SHOTS = path.join(OUT, LABEL), PROBES = path.join(OUT, 'probes');
fs.mkdirSync(SHOTS, { recursive: true }); fs.mkdirSync(PROBES, { recursive: true });
const PADS = '/Users/sergiogalvaoroxo/update-available-reinterp/out/trial-2026-11-28/pads-table.jsonl';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const REPORT = path.join(PROBES, `s436-${LABEL}.json`);
const report = fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, 'utf8')) : { label: LABEL, checks: [], out: {} };
report.checks = report.checks.filter((c) => !ONLY.includes(c.part));
report.at = new Date().toISOString();
const out = report.out ?? (report.out = {});
const check = (part, name, ok, extra = '') => { report.checks.push({ part, name, ok: !!ok, extra }); console.log(`${ok ? 'PASS' : 'FAIL'}  [${part}] ${name}${extra ? '  ' + extra : ''}`); };
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 900000,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });
const ROUTE = (era, extra = '') => `?reinterp=1&kiosk=0&era=${era}&debug=1&descent=0&home=0${extra}`;
const ROOMS = [
  { key: 'r1', era: 1, label: 'Room 1 (1997)', chair: 'chairModel', desk: 'deskModel', glass: 'desktop-screen' },
  { key: 'r2', era: 3, label: 'Room 2 (2016)', chair: 'w_chair', desk: 'w_desk', glass: 'era3-device-workstation' },
  { key: 'r3', era: 4, label: 'Room 3 (2026)', chair: 'e_chair', desk: 'e_desk', glass: 'era3-device-monitor' }
];

// ── the session mock (tools/s430-headset-probe.mjs), the viewer posed in the LOCAL space ─────────────────────────────────────────
function xrSessionMock() {
  window.__viewer = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  window.__tremor = 0;
  const quatOf = (yaw, pitch) => {
    const cy = Math.cos(yaw * Math.PI / 360), sy = Math.sin(yaw * Math.PI / 360), cp = Math.cos(pitch * Math.PI / 360), sp = Math.sin(pitch * Math.PI / 360);
    return { x: cy * sp, y: sy * cp, z: -sy * sp, w: cy * cp };
  };
  class Space extends EventTarget { getOffsetReferenceSpace() { return this; } }
  class Layer {
    static getNativeFramebufferScaleFactor() { return 1.5; }
    constructor(s, gl) {
      this.framebufferWidth = 960; this.framebufferHeight = 600; this.framebuffer = gl.createFramebuffer();
      const fb = gl.getParameter(gl.FRAMEBUFFER_BINDING), tex = gl.getParameter(gl.TEXTURE_BINDING_2D), rb = gl.getParameter(gl.RENDERBUFFER_BINDING);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 960, 600, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, 960, 600);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    }
    getViewport(view) { return { x: view.eye === 'left' ? 0 : 480, y: 0, width: 480, height: 600 }; }
  }
  class Session extends EventTarget {
    inputSources = []; renderState = { baseLayer: null }; visibilityState = 'visible'; environmentBlendMode = 'opaque'; enabledFeatures = []; supportedFrameRates = [90]; frameRate = 90;
    updateRenderState(next) { this.renderState = { ...this.renderState, ...next }; }
    requestReferenceSpace() { const s = new Space(); window.__xrSpace = s; return Promise.resolve(s); }
    requestAnimationFrame(cb) {
      return window.requestAnimationFrame((t) => {
        if (this.ended) return;
        const v = window.__viewer, j = () => (Math.random() - 0.5) * 2 * window.__tremor;
        const transform = new XRRigidTransform({ x: v.x + j(), y: v.y + j(), z: v.z + j() }, quatOf(v.yaw, v.pitch));
        const projection = new Float32Array([1, 0, 0, 0, 0, 1.25, 0, 0, 0, 0, -1.001, -1, 0, 0, -0.10005, 0]);
        const frame = { session: this, getViewerPose: () => ({ transform, views: ['left', 'right'].map((eye) => ({ eye, projectionMatrix: projection, transform })) }), getPose: () => ({ transform }) };
        cb(t, frame);
      });
    }
    cancelAnimationFrame(id) { window.cancelAnimationFrame(id); }
    end() { this.ended = true; this.dispatchEvent(new Event('end')); return Promise.resolve(); }
  }
  window.XRWebGLLayer = Layer;
  const xr = new EventTarget(); xr.isSessionSupported = async () => true; xr.requestSession = async () => new Session();
  Object.defineProperty(navigator, 'xr', { value: xr });
}

async function openPage(era, { session = false, viewport = { width: 960, height: 600 }, scale = 1, extra = '' } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ ...viewport, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  if (session) await page.evaluateOnNewDocument(xrSessionMock);
  await page.goto(`http://localhost:${PORT}/${ROUTE(era, extra)}`, { waitUntil: 'domcontentloaded', timeout: 240000 });
  if (era === 1) {
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Log in/i.test(b.textContent || '') && !b.disabled) || (window.__os && window.__app), { timeout: 240000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Log in/i.test(x.textContent || '')); b?.click(); });
  }
  await page.waitForFunction(() => window.__app && window.__os && window.__xrComfort && window.__camPose, { timeout: 240000 });
  for (let i = 0; i < 60; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (era === 3) await page.evaluate(() => { const g = window.__graceQueue?.(); if (!g) return; g.debugBeat('board'); g.seenTask = true; g.wotdSaid = true; g.waitSaid = true; g.lambLines = null; g.lambPriority = false; g.bump(); });
  await wait(1500);
  return { page, errors };
}

/** page side: the room's own furniture, measured from its meshes, along the seat's facing (+ toward the screen) */
const GEOM = (room) => {
  const app = window.__app, c = window.__xrComfort, V = app.root.findByName('camera').getPosition().constructor;
  const seat = c.authored.getLocalPosition().clone(), q = c.authored.getLocalRotation();
  const f0 = q.transformVector(new V(0, 0, -1)); const yaw = Math.atan2(-f0.x, -f0.z);
  const f = new V(-Math.sin(yaw), 0, -Math.cos(yaw)), r = new V(Math.cos(yaw), 0, -Math.sin(yaw));
  const verts = (name) => {
    const e = app.root.findByName(name); if (!e) return [];
    const out = [];
    e.forEach((n) => { const rr = n.render; if (!rr) return; for (const mi of rr.meshInstances) { const pos = []; mi.mesh.getPositions(pos); const m = n.getWorldTransform(); for (let i = 0; i < pos.length; i += 3) out.push(m.transformPoint(new V(pos[i], pos[i + 1], pos[i + 2]))); } });
    return out;
  };
  const along = (p) => p.clone().sub(seat).dot(f), side = (p) => p.clone().sub(seat).dot(r);
  const ch = verts(room.chair);
  const low = ch.filter((p) => p.y > 0.3 && p.y < 0.62);
  const cushionTop = low.length ? Math.max(...low.map((p) => p.y)) : null;
  const cushion = low.filter((p) => p.y > cushionTop - 0.06);
  const back = ch.filter((p) => cushionTop !== null && p.y > cushionTop + 0.12 && Math.abs(side(p)) < 0.15);
  const backFace = back.length ? Math.max(...back.map(along)) : null, backRear = back.length ? Math.min(...back.map(along)) : null;
  const front = cushion.length ? Math.max(...cushion.map(along)) : null;
  const dk = verts(room.desk);
  const deskTop = dk.length ? Math.max(...dk.map((p) => p.y)) : null;
  const deskEdge = dk.length ? Math.min(...dk.filter((p) => p.y > deskTop - 0.04).map(along)) : null;
  const g = app.root.findByName(room.glass);
  const glass = g ? along(g.getPosition()) : null;
  return { seat: seat.toArray().map((v) => +v.toFixed(3)), seatYaw: +(yaw * 180 / Math.PI).toFixed(1), cushionTop: cushionTop && +cushionTop.toFixed(3),
    seatFront: front && +front.toFixed(3), backFace: backFace && +backFace.toFixed(3), backRear: backRear && +backRear.toFixed(3),
    seatMiddle: front !== null && backFace !== null ? +((front + backFace) / 2).toFixed(3) : null, deskTop: deskTop && +deskTop.toFixed(3),
    deskEdge: deskEdge && +deskEdge.toFixed(3), glass: glass && +glass.toFixed(3) };
};
/** page side: where the head is in the room (logical), along the seat's facing; the room's facing against the head's */
const EYE = () => {
  const app = window.__app, c = window.__xrComfort, head = app.root.findByName('camera'), V = head.getPosition().constructor;
  const seat = c.authored.getLocalPosition(), q = c.authored.getLocalRotation();
  const f0 = q.transformVector(new V(0, 0, -1)); const yaw = Math.atan2(-f0.x, -f0.z);
  const f = new V(-Math.sin(yaw), 0, -Math.cos(yaw)), r = new V(Math.cos(yaw), 0, -Math.sin(yaw));
  const eye = c.logicalPoint(head.getPosition().clone());
  const ahead = c.logicalPoint(head.getPosition().clone().add(head.forward.clone()));
  const d = ahead.clone().sub(eye);
  const headYaw = Math.atan2(-d.x, -d.z) * 180 / Math.PI, seatYaw = yaw * 180 / Math.PI;
  const dy = Math.abs(((headYaw - seatYaw) % 360 + 540) % 360 - 180);
  const st = c.status();
  return { eye: [eye.x, eye.y, eye.z].map((v) => +v.toFixed(3)), along: +eye.clone().sub(seat).dot(f).toFixed(3), side: +eye.clone().sub(seat).dot(r).toFixed(3),
    height: +eye.y.toFixed(3), headVsRoomYaw: +dy.toFixed(1), headLocal: head.getLocalPosition().toArray().map((v) => +v.toFixed(3)),
    shift: st.shift.map((v) => +v.toFixed(3)), recentres: st.recentres, resets: st.resets, cuts: st.cuts };
};


/** page side: press the open menu's plane at its canvas pixel (cx, cy) (1024 × 768), with a ray from the head, as a trigger does */
const PRESS_MENU = ([cx, cy]) => {
  const app = window.__app, head = app.root.findByName('camera'), plane = app.root.findByName('xr-frame-menu'), V = head.getPosition().constructor;
  if (!plane?.enabled) return 'menu shut';
  const P = plane.getWorldTransform().transformPoint(new V(cx / 1024 - 0.5, 0, cy / 768 - 0.5));
  const p0 = head.getPosition(), d = P.clone().sub(p0).normalize(), p1 = p0.clone().add(d.mulScalar(4));
  return window.__xrFrame.press(p0.toArray(), p1.toArray()) ? 'pressed' : 'missed';
};
/** the menu's rows (xrFrame draw: from y 84, 64 px each; the map's row is there while a map source is) */
const ROW = (k) => [512, 84 + k * 64 + 26];
const out0 = (k) => (out[k] ??= {});
try {
  // ═══ SEAT (B1, B14) ══════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (want('seat')) {
    const S = out.seat = MODELS.length < 4 ? (out.seat ?? {}) : {};
    for (const room of ROOMS) {
      for (const model of ['sitsBack', 'stays', 'turned'].filter((m) => MODELS.includes(m))) {
        if (model !== 'sitsBack' && room.key === 'r1' && model === 'stays') continue;
        const { page, errors } = await openPage(room.era, { session: true });
        const R = S[`${room.key}-${model}`] = { room: room.label, model };
        const rest = model === 'stays' ? { x: 0, y: 0, z: 0, yaw: 0, pitch: -8 } : { x: -0.02, y: -0.08, z: 0.22, yaw: model === 'turned' ? 40 : 0, pitch: -8 };
        // the session begins with the head at the space's origin (the turned run: facing 40° from the space's forward)
        await page.evaluate((y) => Object.assign(window.__viewer, { x: 0, y: 0, z: 0, yaw: y, pitch: -8 }), model === 'turned' ? 40 : 0);
        await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
        await wait(100);
        await page.evaluate(() => window.__xrSpace?.dispatchEvent(new Event('reset')));   // the Quest's own reset as the session begins
        await wait(400);
        await page.evaluate((p) => { Object.assign(window.__viewer, p); window.__tremor = 0.001; }, rest);
        await wait(6000);
        R.geom = await page.evaluate(GEOM, room);
        R.arrival = await page.evaluate(EYE);
        // the Quest's long press: the space re-origined at the head, facing where it faces; then he sits back again
        await page.evaluate(() => { Object.assign(window.__viewer, { x: 0, y: 0, z: 0, yaw: 0, pitch: -8 }); window.__xrSpace?.dispatchEvent(new Event('reset')); });
        await wait(400);
        await page.evaluate((p) => Object.assign(window.__viewer, { ...p, yaw: 0 }), rest);
        await wait(6000);
        R.meta = await page.evaluate(EYE);
        // the menu's Recentre: the head turned to the left wrist and leaning when the menu opens; the row; back to sitting
        await page.evaluate((p) => Object.assign(window.__viewer, { ...p, x: p.x - 0.05, y: p.y - 0.03, z: p.z - 0.05, yaw: 35, pitch: -35 }), { ...rest, yaw: 0 });
        await wait(400);
        await page.evaluate(() => window.__xrFrame.open()); await wait(500);
        await page.evaluate(() => { window.__xrComfort.calibrate(); window.__xrFrame.close(); });
        await page.evaluate((p) => Object.assign(window.__viewer, { ...p, yaw: 0 }), rest);
        await wait(3000);
        R.menu = await page.evaluate(EYE);
        const g = R.geom, cm = (v) => v === null ? null : +(v * 100).toFixed(1);
        for (const k of ['arrival', 'meta', 'menu']) {
          const e = R[k];
          e.fromMiddleCm = cm(g.seatMiddle === null ? null : e.along - g.seatMiddle);
          e.fromBackFaceCm = cm(g.backFace === null ? null : e.along - g.backFace);
          e.toDeskEdgeCm = cm(g.deskEdge === null ? null : g.deskEdge - e.along);
          e.toGlassCm = cm(g.glass === null ? null : g.glass - e.along);
        }
        R.errors = errors;
        console.log(room.key, model, JSON.stringify({ geom: g, arrival: R.arrival, meta: R.meta, menu: R.menu }));
        await page.close();
      }
    }
    // the era jump in the headset (the menu's Go here): 2016 → 2026 with the head turned 35° to the menu when it takes the press
    if (MODELS.includes('jump')) {
      const { page, errors } = await openPage(3, { session: true });
      const R = S['jump'] = { room: 'Room 2 → Room 3 (the menu\'s era jump)', model: 'jump' };
      await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
      await wait(100); await page.evaluate(() => window.__xrSpace?.dispatchEvent(new Event('reset'))); await wait(400);
      await page.evaluate(() => { Object.assign(window.__viewer, { x: -0.02, y: -0.08, z: 0.22, yaw: 0, pitch: -8 }); window.__tremor = 0.001; });
      await wait(5000);
      await page.evaluate(() => Object.assign(window.__viewer, { yaw: 35, pitch: -20 }));
      await wait(300);
      await page.evaluate(async () => { const bus = (await import('/src/state/gameMenuBus.ts')).gameMenuBus; window.__xrFrame.open(); bus.jumpToEra('e4'); });
      await wait(600);
      await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: -8 }));
      await wait(4000);
      R.geom = await page.evaluate(GEOM, ROOMS[2]);
      R.after = await page.evaluate(EYE);
      R.after.fromMiddleCm = +((R.after.along - R.geom.seatMiddle) * 100).toFixed(1);
      R.errors = errors;
      await page.close();
      check('seat', 'an era jump from the menu (2016 → 2026, the head turned 35° at the press): the new room faces the way the head sits (≤ 3°)', R.after.headVsRoomYaw <= 3, `${R.after.headVsRoomYaw}° · eye ${R.after.fromMiddleCm} cm from the middle`);
    }
    const rows = Object.values(S).filter((R) => R.model !== 'jump');
    for (const R of rows) for (const k of ['arrival', 'meta', 'menu']) {
      const e = R[k]; if (!e) continue;
      // the middle of the seat, a little toward the screen: from the middle +0 … +8 cm, never behind it
      check('seat', `${R.room} · ${R.model} · ${k}: the eye over the middle of the seat, a little toward the screen (0…+8 cm)`, e.fromMiddleCm !== null && e.fromMiddleCm >= -0.5 && e.fromMiddleCm <= 8, `${e.fromMiddleCm} cm from the middle · ${e.fromBackFaceCm} cm from the backrest · ${e.toDeskEdgeCm} cm to the desk's edge · side ${(e.side * 100).toFixed(1)} cm`);
      check('seat', `${R.room} · ${R.model} · ${k}: the room faces the way the head sits (≤ 3°)`, e.headVsRoomYaw <= 3, `${e.headVsRoomYaw}°`);
    }
  }

  // ═══ THE SEATED MOCK (table, keys, grip, plate, stick, stills) ═══════════════════════════════════════════════════════════════
  const MOCK = () => {
    const app = window.__app, head = app.root.findByName('camera');
    Object.defineProperty(app.xr, 'active', { configurable: true, get: () => true });
    head.camera.fov = 75;
    window.__headLocal = { x: 0, y: 0, z: 0, pitch: -8, yaw: 0 };
    app.on('prerender', () => { const h = window.__headLocal; head.setLocalPosition(h.x, h.y, h.z); head.setLocalEulerAngles(h.pitch, h.yaw, 0); });
    window.__plateOn = false;
    app.on('update', () => { const d = app.root.findByName('xr-debug'); if (d && !window.__plateOn) d.enabled = false; });
    const V = head.getPosition().constructor;
    const S = window.__s436 = { pads: {} };
    /** a controller: grip at `at` (physical) when given, else held before the eye; buttons as a string ('.', 'T', 'P' each) */
    S.addPad = (name, n = 13) => {
      const p = { at: null, dir: null, buttons: Array.from({ length: n }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] };
      const src = { targetRayMode: 'tracked-pointer', handedness: name === 'L' ? 'left' : 'right', hand: null,
        gamepad: { buttons: p.buttons, axes: p.axes },
        getOrigin: () => (p.at ? p.at.clone() : head.getPosition().clone()),
        getDirection: () => (p.dir ? p.dir.clone() : head.forward.clone()),
        getPosition: () => (p.at ? p.at.clone() : head.getPosition().clone().add(head.forward.clone().mulScalar(0.3)).add(new V(0, -0.3, 0))),
        getRotation: () => head.getRotation().clone() };
      p.src = src; S.pads[name] = p; app.xr.input.fire('add', src); return true;
    };
    S.set = (name, at, b, axes) => {
      const p = S.pads[name]; if (!p) return;
      if (at) p.at = new V(...at);
      if (b) for (let i = 0; i < p.buttons.length; i++) { const c = b[i] ?? '.'; p.buttons[i].touched = c !== '.'; p.buttons[i].pressed = c === 'P'; p.buttons[i].value = c === 'P' ? 1 : 0; }
      if (axes) for (let i = 0; i < 4; i++) p.axes[i] = axes[i] ?? 0;
    };
    S.aim = (name, from, to) => { const p = S.pads[name]; p.at = new V(...from); p.dir = new V(...to).sub(p.at).normalize(); };
  };
  async function seated(era, opts = {}) {
    const { page, errors } = await openPage(era, opts);
    await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
    await page.evaluate(MOCK);
    await page.waitForFunction(() => window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 30000 }).catch(() => {});
    await wait(1500);
    return { page, errors };
  }
  const shot = async (page, name) => { const p = path.join(SHOTS, `${name}.png`); await page.screenshot({ path: p }); (out0('stills'))[name] = p; console.log('still', p); };

  // ═══ TABLE (B2): his pads replayed ═══════════════════════════════════════════════════════════════════════════════════════════
  if (want('table')) {
    const T = out.table = {};
    const rows = fs.readFileSync(PADS, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    // the run's own window: Match my table asked at 10:14:12.4 (the plate's line), its 24 s
    const i0 = rows.findIndex((r) => r.hint && /Lay one controller/.test(r.hint));
    const slice = rows.slice(i0, i0 + 125);
    T.window = { from: i0, rows: slice.length, firstT: slice[0].t, lastT: slice.at(-1).t };
    for (const variant of ['his', 'heldOnly']) {
      const { page, errors } = await seated(3, { viewport: { width: 1280, height: 720 }, scale: 2 });
      const V = await page.evaluate(() => {
        const S = window.__s436; S.addPad('L'); S.addPad('R', 12);
        // the head's height as the run logged it: the rig sits at the seat, the head's local y is the rest
        const rig = window.__app.root.findByName('camera').parent; return rig.getPosition().toArray();
      });
      await page.evaluate(() => window.__xrLayer.matchTable());
      const log = [];
      let lastHint = null;
      for (let k = 0; k < slice.length; k++) {
        const r = slice[k], L = r.src.find((s) => s.side === 'left'), Rr = r.src.find((s) => s.side === 'right');
        await page.evaluate((hy, rigY, L, R, held) => {
          window.__headLocal.y = hy - rigY;
          const S = window.__s436;
          if (L) S.set('L', held ? [L.p[0], L.p[1] + (Math.random() - 0.5) * 0.02, L.p[2]] : L.p, L.b);
          if (R) S.set('R', R.p, R.b);
        }, r.headY, V[1], L ?? null, Rr ?? null, variant === 'heldOnly');
        await wait(200);
        const now = await page.evaluate(() => ({ hint: window.__xrFrame.hintNow?.() ?? null, lift: window.__xrComfort.deskLift, tables: window.__xrComfort.status().tables }));
        if (now.hint !== lastHint) { log.push({ row: k, t: +((r.t - slice[0].t) / 1000).toFixed(1), hint: now.hint }); lastHint = now.hint; }
        if (variant === 'his' && !T.waitShot && (k === 40 || (now.hint && /^A controller is down/.test(now.hint)))) { T.waitShot = true; await shot(page, 'table-waiting'); }
        if (variant === 'his' && !T.countShot && now.hint && /Measuring/.test(now.hint)) { T.countShot = true; await shot(page, 'table-counting'); }
        if (now.tables > 0 && !T[variant]?.takenAt) { (T[variant] ??= {}).takenAt = +((r.t - slice[0].t) / 1000).toFixed(1); T[variant].lift = +now.lift.toFixed(4); }
        if (now.tables > 0 && k > 3 && variant === 'his' && !T.shotDone) { T.shotDone = true; await wait(300); await shot(page, 'table-done'); }
        if (now.tables > 0) break;
      }
      // the counting line, if this build has one: photograph it at its moment (the lying controller, still, just before its take)
      (T[variant] ??= {}).lines = log;
      T[variant].errors = errors;
      await page.close();
    }
    T.his.desk = T.his.lift !== undefined ? { tableFromGrip: +(0.7608 - 0.03).toFixed(4) } : null;
    check('table', 'his left controller lying on the table (button 7 touched, nothing else, still) is taken', T.his.takenAt !== undefined, `taken at ${T.his.takenAt ?? '—'} s · lift ${T.his.lift ?? '—'} m`);
    check('table', 'his right controller, held (and the left made unsteady), is never taken', T.heldOnly.takenAt === undefined, `taken at ${T.heldOnly.takenAt ?? 'never'}`);
    const said = T.his.lines.map((l) => l.hint).filter(Boolean);
    check('table', 'while it waits the plate says what it reads (a line other than the ask, before the take)', said.some((h) => !/^Lay one controller/.test(h) && !/^Done/.test(h) && !/^No controller/.test(h)), JSON.stringify(T.his.lines));
  }

  // ═══ KEYS (the coordinator's latch; back from buttons 6–12) ══════════════════════════════════════════════════════════════════
  if (want('keys')) {
    const K = out.keys = {};
    const { page, errors } = await seated(3);
    await page.evaluate(() => {
      const S = window.__s436; S.addPad('L', 13);
      // every key the controller sends reaches the held devices' `key` (the handheld games): count them there
      S.keys = []; const d = window.__heldDevices; if (d?.key) { const k = d.key.bind(d); d.key = (key, era) => { S.keys.push(key); return k(key, era); }; }
    });
    K.spy = await page.evaluate(() => !!window.__heldDevices?.key);
    // the stick held down for 2 s (~120 frames), with 13 buttons (7–9 touched, as the Quest reports)
    await page.evaluate(() => window.__s436.set('L', null, '.......TTT...', [0, 0, 0, 0.95]));
    await wait(2000);
    await page.evaluate(() => window.__s436.set('L', null, '.......TTT...', [0, 0, 0, 0]));
    await wait(300);
    K.heldDown = await page.evaluate(() => window.__s436.keys.filter((k) => k === 'down').length);
    await page.evaluate(() => { window.__s436.keys = []; });
    // buttons 6–12 pressed one after another: none may send B (the back)
    for (const i of [6, 7, 8, 9, 10, 11, 12]) {
      await page.evaluate((i) => window.__s436.set('L', null, '.'.repeat(i) + 'P', [0, 0, 0, 0]), i); await wait(150);
      await page.evaluate(() => window.__s436.set('L', null, '.............', [0, 0, 0, 0])); await wait(150);
    }
    K.extraButtons = await page.evaluate(() => window.__s436.keys.slice());
    await page.evaluate(() => { window.__s436.keys = []; });
    await page.evaluate(() => window.__s436.set('L', null, '.....P', [0, 0, 0, 0])); await wait(150);
    await page.evaluate(() => window.__s436.set('L', null, '....P.', [0, 0, 0, 0])); await wait(150);
    await page.evaluate(() => window.__s436.set('L', null, '......', [0, 0, 0, 0])); await wait(150);
    K.faceButtons = await page.evaluate(() => window.__s436.keys.slice());
    K.errors = errors;
    await page.close();
    check('keys', 'a stick held down for 2 s with 13 buttons gives ONE down key', K.heldDown === 1, `${K.heldDown} down keys (spy ${K.spy})`);
    check('keys', 'buttons 6–12 pressed send no key', K.extraButtons.length === 0, JSON.stringify(K.extraButtons));
    check('keys', 'B/Y (5) sends b and A/X (4) sends a', JSON.stringify(K.faceButtons) === '["b","a"]', JSON.stringify(K.faceButtons));
  }

  // ═══ GRIP (B15): 2026, the right controller resting by the headset prop ═════════════════════════════════════════════════════
  if (want('grip')) {
    const G = out.grip = {};
    const { page, errors } = await seated(4, { viewport: { width: 1280, height: 720 }, scale: 2 });
    await wait(2500);
    G.rest = await page.evaluate(() => { const r = window.__era3Devices && window.__app.root.findByName('camera'); const c = window.__xrComfort; const app = window.__app; let v = null; app.root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; }); return { visor: v?.name ?? null, at: v ? c.physicalPoint(v.getPosition().clone()).toArray().map((x) => +x.toFixed(3)) : null }; });
    // the right hand resting on the desk 25 cm from the prop toward the visitor, its ray pointing at the monitor
    const squeeze = async (label, offset, aimAt) => page.evaluate((offset, aimAt, label) => {
      const app = window.__app, c = window.__xrComfort, head = app.root.findByName('camera'), V = head.getPosition().constructor, S = window.__s436;
      let v = null; app.root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; });
      const glass = app.root.findByName('era3-device-monitor');
      const P = c.physicalPoint(v.getPosition().clone());
      const from = [P.x + offset[0], P.y + offset[1], P.z + offset[2]];
      const T = aimAt === 'prop' ? P : c.physicalPoint(glass.getPosition().clone());
      if (!S.pads.R) S.addPad('R', 12);
      S.aim('R', from, [T.x, T.y, T.z]);
      app.update(0.016);
      const menuBefore = window.__xrFrameOpen?.() ?? null;
      app.xr.input.fire('squeezestart', S.pads.R.src);
      app.update(0.016); app.update(0.016);
      const after = { label, from: from.map((x) => +x.toFixed(3)), distToProp: +new V(...from).distance(P).toFixed(3), menu: !!document.querySelector('#reinterp-game-menu') && false };
      return after;
    }, offset, aimAt, label);
    const state = () => page.evaluate(() => {
      const app = window.__app; let v = null; app.root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; });
      return { menuOpen: !!window.__gameMenuOpen?.() || (window.__xrFrame && window.__xrFrameIsOpen?.()), propAt: v ? v.getPosition().toArray().map((x) => +x.toFixed(3)) : null };
    });
    await page.evaluate(() => { const b = window.__gmb; });
    const menuOpen = () => page.evaluate(() => { const p = window.__app.root.findByName('xr-frame-menu'); return !!p?.enabled; });
    const propPos = () => page.evaluate(() => { const app = window.__app; let v = null; app.root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; }); return v ? v.getPosition().toArray() : null; });
    const p0 = await propPos();
    G.restingHand = await squeeze('resting by the prop, pointing at the monitor', [-0.25, 0.03, 0.1], 'monitor');
    await wait(400);
    G.restingHand.menuOpen = await menuOpen();
    const p1 = await propPos();
    G.restingHand.propMovedCm = p0 && p1 ? +(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 100).toFixed(1) : null;
    await shot(page, 'grip-resting');
    await page.evaluate(() => { const S = window.__s436; window.__app.xr.input.fire('squeezeend', S.pads.R.src); });
    await wait(300);
    await page.evaluate(() => { const p = window.__app.root.findByName('xr-frame-menu'); if (p?.enabled) window.__xrFrame.close(); });
    await wait(600);
    // a hand that reaches the prop (its grip on it) and squeezes: that one takes it
    const q0 = await propPos();
    G.reach = await squeeze('reaching the prop', [0, 0.04, 0], 'prop');
    await page.evaluate(() => { const S = window.__s436; S.pads.R.at.y += 0.15; window.__app.update(0.016); window.__app.update(0.016); });
    await wait(300);
    G.reach.menuOpen = await menuOpen();
    const q1 = await propPos();
    G.reach.propMovedCm = q0 && q1 ? +(Math.hypot(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]) * 100).toFixed(1) : null;
    await page.evaluate(() => { const S = window.__s436; window.__app.xr.input.fire('squeezeend', S.pads.R.src); });
    G.prop = G.rest; G.errors = errors;
    await page.close();
    check('grip', '2026: a grip with the hand resting by the headset prop opens the menu and leaves the prop', G.restingHand.menuOpen && (G.restingHand.propMovedCm ?? 0) < 1, JSON.stringify(G.restingHand));
    check('grip', '2026: a grip that reaches the prop takes it (and opens no menu)', !G.reach.menuOpen && (G.reach.propMovedCm ?? 0) > 3, JSON.stringify(G.reach));
  }

  // ═══ PLATE (B17) ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (want('plate')) {
    const P = out.plate = {};
    for (const room of ROOMS) {
      const { page, errors } = await seated(room.era, { viewport: { width: 1280, height: 720 }, scale: 2 });
      // a Quest 3's eye reaches ~48° up and down (96° tall); the still's 16:9 is then wider than the Quest's ~104°
      await page.evaluate(() => { window.__plateOn = true; window.__app.root.findByName('camera').camera.fov = 96; });
      const R = P[room.key] = {};
      const measure = () => page.evaluate((glassName) => {
        const app = window.__app, cam = app.root.findByName('camera'), plate = app.root.findByName('xr-debug'), glass = app.root.findByName(glassName);
        const V = cam.getPosition().constructor;
        let stage = null; app.root.forEach((n) => { if (n.name === 'xr-world') stage = n; });
        const under = (e) => { for (let p = e.parent; p; p = p.parent) if (p === stage) return true; return false; };
        const corners = (e) => [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => { const w = e.getWorldTransform().transformPoint(new V(u, 0, v)); return under(e) ? window.__xrComfort.physicalPoint(w) : w; });
        const toScreen = (p) => { const s = new V(); cam.camera.worldToScreen(p, s); return [s.x, s.y, s.z]; };
        const box = (pts) => { const s = pts.map(toScreen); if (s.some((q) => q[2] < 0)) return null; return { x0: Math.min(...s.map((q) => q[0])), x1: Math.max(...s.map((q) => q[0])), y0: Math.min(...s.map((q) => q[1])), y1: Math.max(...s.map((q) => q[1])) }; };
        const W = app.graphicsDevice.canvas.clientWidth, H = app.graphicsDevice.canvas.clientHeight;
        const a = plate?.enabled ? box(corners(plate)) : null, b = glass ? box(corners(glass)) : null;
        const ov = a && b ? Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) : 0;
        const inView = !!a && a.x0 >= 0 && a.x1 <= W && a.y0 >= 0 && a.y1 <= H;
        return { plateOn: !!plate?.enabled, plate: a, glass: b, overlapPx: Math.round(ov), inView, lowerHalf: !!a && a.y0 > H * 0.5, W, H };
      }, room.glass);
      // the frame's own plate (the hint: Match my table's lines, the hands' line, notices) against the glass, from the seat
      await page.evaluate(() => Object.assign(window.__headLocal, { yaw: 0, pitch: -8 }));
      await wait(800);
      await page.evaluate(() => window.__xrFrame.notice('A controller is lying still. Measuring your table in 2.', 9));
      await wait(900);
      R.hint = await page.evaluate((glassName) => {
        const app = window.__app, cam = app.root.findByName('camera'), glass = app.root.findByName(glassName), V = cam.getPosition().constructor;
        const sh = window.__xrFrame.hintShown?.(); if (!sh || !glass) return { up: !!sh };
        const toScreen = (p) => { const s = new V(); cam.camera.worldToScreen(p, s); return [s.x, s.y]; };
        const box = (pts) => { const s = pts.map(toScreen); return { x0: Math.min(...s.map((q) => q[0])), x1: Math.max(...s.map((q) => q[0])), y0: Math.min(...s.map((q) => q[1])), y1: Math.max(...s.map((q) => q[1])) }; };
        const a = box(sh.corners.map((c) => new V(...c)));
        const g = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => window.__xrComfort.physicalPoint(glass.getWorldTransform().transformPoint(new V(u, 0, v))));
        const b = box(g);
        // the glass's lowest edge, sampled along it (a box would overstate a quad seen in perspective)
        const m = glass.getWorldTransform(); let low = -1e9;
        for (let k = 0; k <= 20; k++) for (const v of [-0.5, 0.5]) { const q = toScreen(window.__xrComfort.physicalPoint(m.transformPoint(new V(-0.5 + k / 20, 0, v)))); if (q[0] >= a.x0 && q[0] <= a.x1) low = Math.max(low, q[1]); }
        return { up: true, plateTop: Math.round(a.y0), glassBottomOverPlate: Math.round(low), clearPx: Math.round(a.y0 - low) };
      }, room.glass);
      await wait(1200);
      R.hintVsDebug = await page.evaluate(() => {
        const app = window.__app, cam = app.root.findByName('camera'), plate = app.root.findByName('xr-debug'), V = cam.getPosition().constructor;
        const sh = window.__xrFrame.hintShown?.(); if (!sh || !plate?.enabled) return { hint: !!sh, debug: !!plate?.enabled };
        const toScreen = (p) => { const s = new V(); cam.camera.worldToScreen(p, s); return [s.x, s.y]; };
        const box = (pts) => { const s = pts.map(toScreen); return { x0: Math.min(...s.map((q) => q[0])), x1: Math.max(...s.map((q) => q[0])), y0: Math.min(...s.map((q) => q[1])), y1: Math.max(...s.map((q) => q[1])) }; };
        const a = box(sh.corners.map((c) => new V(...c)));
        const b = box([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => plate.getWorldTransform().transformPoint(new V(u, 0, v))));
        const ov = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
        return { hint: true, debug: true, overlapPx: Math.round(ov), gapPx: Math.round(b.y0 - a.y1) };
      });
      check('plate', `${room.label}: with a hint up, the debug plate is under it, not over it`, R.hintVsDebug.overlapPx === 0, JSON.stringify(R.hintVsDebug));
      await page.evaluate(() => window.__xrFrame.notice(null));
      await wait(1200);
      check('plate', `${room.label}: the frame's hint plate lies under the monitor's glass`, R.hint.up && R.hint.clearPx >= 0, JSON.stringify(R.hint));
      if (room.key === 'r2') await page.evaluate(() => window.__xrFrame.notice('A controller is lying still. Measuring your table in 2.', 9)).then(() => wait(900)).then(() => shot(page, 'hint-r2')).then(() => page.evaluate(() => window.__xrFrame.notice(null)));
      for (const [name, look] of [['monitor', { yaw: 0, pitch: -8 }], ['monitorTop', { yaw: 0, pitch: 6 }], ['side', { yaw: 50, pitch: -8 }], ['down', { yaw: 0, pitch: -40 }]]) {
        await page.evaluate((l) => Object.assign(window.__headLocal, l), look);
        await wait(1300);
        R[name] = await measure();
        if (room.key === 'r2' || name === 'monitor') await shot(page, `plate-${room.key}-${name}`);
      }
      R.errors = errors;
      await page.close();
      check('plate', `${room.label}: looking at the monitor, the plate is in view, low, and off the glass`, R.monitor.inView && R.monitor.lowerHalf && R.monitor.overlapPx === 0, JSON.stringify({ inView: R.monitor.inView, low: R.monitor.lowerHalf, overlap: R.monitor.overlapPx }));
      check('plate', `${room.label}: looking at the monitor's top, the plate is off the glass`, R.monitorTop.overlapPx === 0, `overlap ${R.monitorTop.overlapPx} px`);
      check('plate', `${room.label}: turned 50° to the side, the plate is in view (it follows the head)`, R.side.inView, JSON.stringify(R.side.plate));
    }
  }

  // ═══ STICK (B18) ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (want('stick')) {
    const K = out.stick = {};
    // 1997: Rob's DM (the IRC window) with more lines than it shows; 2003: Caleb's transcript; 2026: Kettle's thread / L's chat
    const runs = [
      { key: 'e1-irc', era: 1, open: () => { const o = window.__os; o.debugJump('desktop'); o.fileFirstProfileTouch?.(); o.insertKit(); o.kit.open = false; o.kit.onConnect(); o.web.onJoin(); o.irc.debugHook(); o.dirty = true; return !!o.irc?.dmOpen; },
        read: () => { const i = window.__os.irc; return i ? { rowsUp: i.dmScroll, total: i.dmRowsTotal, shown: i.dmRowsShown } : null; } },
      { key: 'e2-caleb', era: 2, open: () => { const os = window.__os; os.openCaleb?.(); os.caleb?.debugFastForwardToCommit?.(); os.dirty = true; return !!os.caleb?.open; },
        read: () => { const c = window.__os.caleb; return c ? { y: Math.round(c.scrollY), max: c.maxScroll } : null; } },
      { key: 'e4-mail', era: 4, open: () => { const b = window.__os.e4?.browser; if (!b) return false; b.debugFinishProgram(); b.openTab?.('mail'); b.mailOpen = 'mum'; b.version++; return true; },
        read: () => { const b = window.__os.e4?.browser; return b ? { mum: Math.round(b.mailScroll?.mum ?? -1), max: b.mailMax, tab: b.liveTab } : null; } }
    ];
    for (const r of runs) {
      const { page, errors } = await seated(r.era);
      const R = K[r.key] = {};
      R.open = await page.evaluate(r.open).catch((e) => String(e).slice(0, 120));
      R.before = await page.evaluate(r.read).catch(() => null);
      await wait(4000);
      R.mid = await page.evaluate(r.read).catch(() => null);
      // stick UP first (back through the thread: the transcripts sit at their newest line), then down
      await page.evaluate(() => { const S = window.__s436; S.addPad('L', 13); S.set('L', null, '.......TTT...', [0, 0, 0, -0.9]); });
      await wait(1500);
      R.up = await page.evaluate(r.read).catch(() => null);
      await page.evaluate(() => window.__s436.set('L', null, '.......TTT...', [0, 0, 0, 0.9]));
      await wait(800);
      await page.evaluate(() => window.__s436.set('L', null, '.......TTT...', [0, 0, 0, 0]));
      R.after = await page.evaluate(r.read).catch(() => null);
      R.errors = errors;
      await page.close();
    }
    const I = K['e1-irc'], C = K['e2-caleb'], M = K['e4-mail'];
    check('stick', '1997: the stick scrolls Rob\'s DM (up reads back, down returns)', I.open && I.up?.rowsUp > (I.mid?.rowsUp ?? 0) && I.after?.rowsUp < I.up?.rowsUp, JSON.stringify({ mid: I.mid, up: I.up, after: I.after }));
    check('stick', '2003: the stick scrolls Caleb\'s thread', C.open && C.up?.y < (C.mid?.y ?? 0) && C.after?.y > C.up?.y, JSON.stringify({ mid: C.mid, up: C.up, after: C.after }));
    check('stick', '2026: the stick scrolls the mail (by the second)', M.open && M.after?.mum > (M.mid?.mum ?? 0), JSON.stringify({ mid: M.mid, after: M.after }));
  }

  // ═══ LEAVE (B20) ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (want('leave')) {
    const L = out.leave = {};
    const { page, errors } = await openPage(3, { session: true, viewport: { width: 1280, height: 720 }, scale: 2 });
    await page.evaluate(() => Object.assign(window.__viewer, { x: 0, y: 0, z: 0, yaw: 0, pitch: -8 }));
    await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
    await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated, { timeout: 30000 }).catch(() => {});
    await wait(1500);
    // the menu's Leave row, as the frame presses it (xrFrame act('leave'))
    L.row = await page.evaluate(() => {
      const f = window.__xrFrame; f.open();
      return true;
    });
    await wait(600);
    // the Leave row (the ninth: Resume, the map, the Lexicon, Recentre, Match my table, Sources, Controls, Restart, Leave), pressed
    L.pressed = await page.evaluate(PRESS_MENU, ROW(8));
    await wait(2500);
    L.session = await page.evaluate(() => ({ xrActive: !!window.__app.xr.active, leavePage: !!document.getElementById('reinterp-leave-page'), title: document.title, phase: window.__os.phase ?? null }));
    await page.addStyleTag({ content: '#reinterp-leave-page { visibility: visible !important; }' });
    await shot(page, 'leave-after');
    L.errors = errors;
    await page.close();
    check('leave', 'the menu\'s Leave ends the session', !L.session.xrActive, JSON.stringify(L.session));
    check('leave', 'and the page shows the Leave page (the plain article), as the browser\'s Leave does', L.session.leavePage, JSON.stringify(L.session));
  }

  // ═══ STILLS: the seat in each room, the menu's Controls ══════════════════════════════════════════════════════════════════════
  if (want('stills')) {
    for (const room of ROOMS) {
      const { page } = await openPage(room.era, { session: true, viewport: { width: 1280, height: 720 }, scale: 2 });
      await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
      await page.evaluate(() => Object.assign(window.__viewer, { x: 0, y: 0, z: 0, yaw: 0, pitch: -8 }));
      await page.evaluate(() => { const a = window.__app; a.on('update', () => { const d = a.root.findByName('xr-debug'); if (d) d.enabled = false; }); return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
      await wait(100);
      await page.evaluate(() => window.__xrSpace?.dispatchEvent(new Event('reset')));
      await wait(400);
      await page.evaluate(() => { Object.assign(window.__viewer, { x: -0.02, y: -0.08, z: 0.22, yaw: 0, pitch: -8 }); window.__tremor = 0.001; });
      await wait(6000);
      // the mock's canvas is the session's 960 × 600 frame buffer, both eyes: the stills come from a seated mock at the same eye
      const eye = await page.evaluate(() => { const c = window.__xrComfort, h = window.__app.root.findByName('camera'); return c.logicalPoint(h.getPosition().clone()).toArray(); });
      await page.close();
      const { page: p2 } = await seated(room.era, { viewport: { width: 1280, height: 720 }, scale: 2 });
      // put the seated mock's head where the session's logical eye was: the same view
      await p2.evaluate((eye) => {
        const c = window.__xrComfort, app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor;
        const want = c.physicalPoint(new V(...eye)), rig = head.parent.getWorldTransform().clone().invert();
        const local = rig.transformPoint(want); Object.assign(window.__headLocal, { x: local.x, y: local.y, z: local.z });
      }, eye);
      await wait(1200);
      await shot(p2, `seat-${room.key}-monitor`);
      await p2.evaluate(() => Object.assign(window.__headLocal, { pitch: -62, yaw: 0 }));
      await wait(1200);
      await shot(p2, `seat-${room.key}-down`);
      if (room.key === 'r2') {
        await p2.evaluate(() => Object.assign(window.__headLocal, { pitch: -8, yaw: 0 }));
        await p2.evaluate(() => window.__xrFrame.open()); await wait(800);
        // the Controls view: the menu's own row
        await p2.evaluate(PRESS_MENU, ROW(6)); await wait(900);
        await shot(p2, 'menu-controls');
      }
      await p2.close();
    }
  }

  // ═══ DRAWS: every look, each era touched (the seated mock, mono: raw = the scene's) ══════════════════════════════════════════
  if (want('draws')) {
    const D = out.draws = {};
    for (const era of [1, 2, 3, 4]) {
      const { page } = await seated(era);
      const rows = [];
      for (const pitch of [-30, 0, 25]) for (let yaw = 0; yaw < 360; yaw += 30) {
        await page.evaluate((p, y) => Object.assign(window.__headLocal, { pitch: p, yaw: y }), pitch, yaw);
        await wait(140);
        rows.push(await page.evaluate(() => window.__app.stats.drawCalls.total));
      }
      D[`e${era}`] = { max: Math.max(...rows), min: Math.min(...rows) };
      await page.close();
    }
    for (const [k, v] of Object.entries(D)) check('draws', `${k}: draw calls every look ≤ 75`, v.max <= 75, `${v.min}–${v.max}`);
  }
} finally {
  report.out = out;
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 1));
  await browser.close();
}
const fails = report.checks.filter((c) => !c.ok).length;
console.log(`\n${report.checks.length - fails}/${report.checks.length} checks pass (${LABEL})`);
