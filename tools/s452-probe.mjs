#!/usr/bin/env node
/**
 * ⚑ S452 (UiB job 43 Part B3; his 2 Dec: "YEs i agree to do the turn should be faster so it makes sense to use the motion to start
 * flying", then "I still dont want any fades, not jump cuts. lets just make the leving maya desk at 24 seconds, to be sure. We can
 * check later if we need to acelerate it.") — THE WAY INTO THE CLOSE AS ONE MOVE, MEASURED IN EACH LOOK.
 *
 *     node tools/s452-probe.mjs --port 5820 --look desktop|phone|xr [--reduced] [--build before|after] [--out <dir>]
 *          [--video] [--no-frames] [--no-end]
 *
 * One page per look, `?era=4`, 2026's end played into the Close as the visit plays it (`e4Act4End`: the acts' end, the update's
 * report on her monitor, the Close from the acts). From the lead's first step ("Your update has failed." on her monitor) the
 * fiction is stepped by hand, 0.1 s of the app's own clock a step (`app.update(0.1)`; the page's own clock paused between), to the
 * first card; then through the cards (each pressed as the look presses: a click, a tap, the trigger), the panels, and on a screen
 * the arrow's way down to Daniel's CRT. `--reduced` asks for reduced motion (`?motion=reduced`). Every step is sampled:
 *   TIMING    · from the lead's end: the landing (`line` begins), the lines' clock (the camera at rest in `line`), the first line on
 *               the glass, the first card.
 *   TURN      · the facing's rate (the curve's own yaw, `__camPose`), °/s over each 100 ms step: the peak over the way in (lead's end
 *               → the lines' clock) and over the move from her seat (lead's end → landing) alone.
 *   BACKWARDS · "flowing backwards": the camera's horizontal velocity has a component AGAINST its own horizontal facing (v·f < 0:
 *               the room streams toward the eye from behind it). Reported: the largest such component (m/s) over the way in, and
 *               the largest horizontal speed while the facing is more than 90° (and more than 45°) away from the way's bearing
 *               (her seat → his).
 *   CUTS      · a cut: one step in which the eye (the camera; in a headset the head mapped into the room) moves more than 1 cm or
 *               turns more than 0.5°, AND more than 4× the larger of the steps before and after it (a jump against the move's own
 *               speed); plus the code's own flags at every step: the blink, the view morph (reduced motion's cover), the headset's
 *               re-form (its dissolve running, and its cut counter).
 *   FADES     · the view's frames, one a step (10 a second): the mean luminance's largest step and the largest mean absolute
 *               difference between neighbouring frames (0–255), and where.
 *   DRAWS     · (headset) draws per eye, the worst of each stage (the session mock of tools/s451-probe.mjs).
 *   ARROW     · (screens) the arrow's way down to the CRT: its seconds and its peak °/s (the view's direction, yaw and pitch).
 *   VIDEO     · (--video) frames at 30 a second from the lead's first step to the lines on the CRT (+2 s), an mp4 (ffmpeg) and a
 *               contact sheet of a frame a second across the move.
 * Writes <out>/probes/s452-<look>[-reduced]-<build>.json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const has = (n) => argv.includes(`--${n}`);
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const REDUCED = has('reduced');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/B3'));
const NAME = `${LOOK}${REDUCED ? '-reduced' : ''}-${BUILD}`;
const VIDEO = has('video');
/** ⚑ S453c — `--close-video`: from the lights' going (`lookUp`) to 4 s after the room has gone (`descend`), 30 a second (an mp4,
 *  muted): the lights go, Daniel's CRT case dims with them, its tube switches off, the room goes when it is dark */
const CLOSE_VIDEO = has('close-video');
const FRAMES = !VIDEO && !CLOSE_VIDEO && !has('no-frames');
const END = !VIDEO && !has('no-end');
const PROBES = path.join(OUT, 'probes');
const FRAMEDIR = CLOSE_VIDEO ? path.join(OUT, 'video', `close-${NAME}`) : path.join(OUT, VIDEO ? 'video' : 'frames', NAME);
fs.mkdirSync(PROBES, { recursive: true });
if (FRAMES || VIDEO || CLOSE_VIDEO) { fs.rmSync(FRAMEDIR, { recursive: true, force: true }); fs.mkdirSync(FRAMEDIR, { recursive: true }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const report = { look: LOOK, reduced: REDUCED, build: BUILD, video: VIDEO, at: new Date().toISOString(), checks: [] };
const OUTFILE = path.join(PROBES, `s452-${CLOSE_VIDEO ? 'close-' : ''}${NAME}${VIDEO ? '-video' : ''}.json`);   // S453c: the close video's own
const save = () => fs.writeFileSync(OUTFILE, JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 3600000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s451-probe.mjs `xrTwoEyes`); the grab here is the LEFT eye alone, as a JPEG ──
function xrTwoEyes(cfg) {
  window.__viewer = { x: 0, y: 1.2, z: 0, yaw: 0, pitch: 0 };
  window.__eyes = { outer: cfg.outer, total: 94, up: 47, down: 52, ipd: 0.064 };
  const rad = Math.PI / 180;
  const quatOf = (yaw, pitch) => { const cy = Math.cos(yaw * rad / 2), sy = Math.sin(yaw * rad / 2), cp = Math.cos(pitch * rad / 2), sp = Math.sin(pitch * rad / 2); return { x: cy * sp, y: sy * cp, z: -sy * sp, w: cy * cp }; };
  const rotate = (q, v) => {
    const { x, y, z, w } = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
  };
  const projection = (left, right, up, down, n, f) => {
    const l = Math.tan(left * rad), r = Math.tan(right * rad), u = Math.tan(up * rad), d = Math.tan(down * rad);
    return new Float32Array([2 / (l + r), 0, 0, 0, 0, 2 / (u + d), 0, 0, (r - l) / (l + r), (u - d) / (u + d), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
  };
  const W = cfg.width, H = cfg.height;
  class Space extends EventTarget { getOffsetReferenceSpace() { return this; } }
  class Layer {
    static getNativeFramebufferScaleFactor() { return 1; }
    constructor(s, gl, options) {
      this.options = options; this.framebufferWidth = W; this.framebufferHeight = H; this.framebuffer = gl.createFramebuffer();
      const fb = gl.getParameter(gl.FRAMEBUFFER_BINDING), tex = gl.getParameter(gl.TEXTURE_BINDING_2D), rb = gl.getParameter(gl.RENDERBUFFER_BINDING);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      window.__eyeLayer = this;
    }
    getViewport(view) { return { x: view.eye === 'left' ? 0 : W / 2, y: 0, width: W / 2, height: H }; }
  }
  class Session extends EventTarget {
    inputSources = []; renderState = { baseLayer: null, depthNear: 0.1, depthFar: 1000 }; visibilityState = 'visible'; environmentBlendMode = 'opaque'; enabledFeatures = []; supportedFrameRates = [72, 90]; frameRate = 72;
    updateRenderState(next) { this.renderState = { ...this.renderState, ...next }; }
    requestReferenceSpace() { const s = new Space(); window.__xrSpace = s; return Promise.resolve(s); }
    requestAnimationFrame(cb) {
      return window.requestAnimationFrame((t) => {
        if (this.ended) return;
        const v = window.__viewer, E = window.__eyes, q = quatOf(v.yaw, v.pitch), inner = E.total - E.outer;
        const head = new XRRigidTransform({ x: v.x, y: v.y, z: v.z }, q);
        const n = this.renderState.depthNear ?? 0.1, f = this.renderState.depthFar ?? 1000;
        const views = [['left', -1], ['right', 1]].map(([eye, side]) => {
          const o = rotate(q, [side * E.ipd / 2, 0, 0]);
          const left = side < 0 ? E.outer : inner, right = side < 0 ? inner : E.outer;
          return { eye, projectionMatrix: projection(left, right, E.up, E.down, n, f), transform: new XRRigidTransform({ x: v.x + o[0], y: v.y + o[1], z: v.z + o[2] }, q) };
        });
        const frame = { session: this, getViewerPose: () => ({ transform: head, views }), getPose: () => ({ transform: head }) };
        cb(t, frame);
        if (window.__dcOn && window.__app) { const a = window.__app, pl = a.root.findByName('xr-debug')?.render?.meshInstances?.[0]; (window.__dc ??= []).push(Math.round(a.stats.drawCalls.total / 2) - (pl?.visibleThisFrame ? 1 : 0)); }
        if (window.__grab && window.__eyeLayer) {
          const done = window.__grab; window.__grab = null;
          const gl = window.__app.graphicsDevice.gl, L = window.__eyeLayer, w = W / 2, px = new Uint8Array(w * H * 4);
          const old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, L.framebuffer); gl.readPixels(0, 0, w, H, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old);
          const c = document.createElement('canvas'); c.width = w; c.height = H; const g = c.getContext('2d'), img = g.createImageData(w, H);
          for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * w * 4, (H - y) * w * 4), y * w * 4);
          for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
          g.putImageData(img, 0, 0); done(c.toDataURL('image/jpeg', 0.88));
        }
      });
    }
    cancelAnimationFrame(id) { window.cancelAnimationFrame(id); }
    end() { this.ended = true; this.dispatchEvent(new Event('end')); return Promise.resolve(); }
  }
  window.XRWebGLLayer = Layer;
  const xr = new EventTarget(); xr.isSessionSupported = async () => true; xr.requestSession = async () => new Session();
  Object.defineProperty(navigator, 'xr', { value: xr });
}

const errors = [];
const page = await browser.newPage();
page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: VIDEO ? 1920 : 1280, height: VIDEO ? 1080 : 720 }); }
else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0${REDUCED ? '&motion=reduced' : ''}`, { waitUntil: 'load', timeout: 240000 });
await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__danielLine, { timeout: 240000 });
await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
await wait(4000);
for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
if (XR) {
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
  await page.evaluate(() => {
    Object.assign(window.__viewer, { yaw: 0, pitch: 0 });
    const app = window.__app;
    app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
    const h = app.root.findByName('camera'), V = h.getPosition().constructor;
    const hand = () => h.getPosition().clone().add(h.right.clone().mulScalar(0.18)).add(h.up.clone().mulScalar(-0.35)).add(h.forward.clone().mulScalar(0.25));
    const src = { targetRayMode: 'tracked-pointer', getOrigin: () => hand(), getDirection: () => new V(0, -1, 0), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
    window.__controller = src; app.xr.input.fire('add', src);
    window.__dc = []; window.__dcOn = true;
  });
  await wait(1500);
}
report.reducedOnPage = await page.evaluate(() => document.documentElement.dataset.reducedMotion ?? null);
// ⚑ S452c — WHAT THE WAY OUT OF HER ROOM SHOWS (his "Yes, turn right", over her bed): per sample while the eye is in her room, how
//   much of her bed's top is in the view (a 6 × 6 grid on it: the share of its points inside the view's frustum — the page's camera,
//   or the headset's left eye: 52° out, 42° in, 47° up, 52° down), and how much of the view's middle (a 5 × 5 grid of rays over its
//   central 60 %) meets only a plain surface of her room (a wall, the floor, the rug, the ceiling) before any of its things or the
//   doorway. Things: every prop of her room but its shell, as the union of its meshes' own bounds (2026's room as it stands).
await page.evaluate(() => {
  const app = window.__app, V = app.root.getPosition().constructor;
  const SHELL = new Set(['e_floor', 'e_ceil', 'e_wallDesk', 'e_wallL', 'e_wallR', 'e_rug', 'floor', 'ceiling', 'wallNorth', 'e1doorFront', 'e1doorBack', 'e1doorLintel', 'e1doorCap']);
  const BED = new Set(['e_bed', 'e_console', 'e_throw', 'e_pillow2', 'e_cushion']);
  let boxes = null, bedTop = null;
  const read = () => {
    boxes = [];
    for (const id of Object.keys(window.__roomAppearance())) {
      if (SHELL.has(id)) continue;
      const e = app.root.findByName(id); if (!e || !e.enabled) continue;
      const sc = e.getLocalScale(); if (sc.x < 1e-4 || sc.y < 1e-4 || sc.z < 1e-4) continue;
      let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], n = 0;
      e.forEach((c) => { for (const mi of c.render?.meshInstances ?? []) { const lo = mi.aabb.getMin(), hi = mi.aabb.getMax(); if (hi.x - lo.x > 8) continue;
        mn = [Math.min(mn[0], lo.x), Math.min(mn[1], lo.y), Math.min(mn[2], lo.z)]; mx = [Math.max(mx[0], hi.x), Math.max(mx[1], hi.y), Math.max(mx[2], hi.z)]; n++; } });
      if (!n || mx[0] < 2.1 || mn[0] > 5.8 || mn[2] > 2.5 || mx[2] < -1.1) continue;
      boxes.push({ name: BED.has(id) ? 'bed' : id, id, min: mn, max: mx });
    }
    const bed = boxes.find((b) => b.id === 'e_bed'); bedTop = bed ? { x0: bed.min[0], x1: bed.max[0], z0: bed.min[2], z1: bed.max[2], y: bed.max[1] } : null;
  };
  const ROOM = { min: [2.13, 0, -1.02], max: [5.68, 2.68, 2.42] }, DOOR = { x: 2.13, z0: -0.12, z1: 2.42, y1: 2.14 };
  const slab = (o, d, b) => { let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < b.min[i] || o[i] > b.max[i]) return null; continue; }
    let a = (b.min[i] - o[i]) / d[i], c = (b.max[i] - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return null; } return t0; };
  const exitRoom = (o, d) => { let t = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) continue; const w = d[i] > 0 ? ROOM.max[i] : ROOM.min[i]; const tt = (w - o[i]) / d[i]; if (tt > 0) t = Math.min(t, tt); } return t; };
  window.__s452cView = () => {
    if (!boxes) read();
    const xr = !!app.xr?.active, c = window.__xrComfort, head = app.root.findByName('camera');
    const hp = head.getPosition().clone();
    const L = (v) => (xr ? c.logicalPoint(v) : v);
    const eye = L(hp.clone()), fwd = L(hp.clone().add(head.forward)).sub(eye), right = L(hp.clone().add(head.right)).sub(eye), up = L(hp.clone().add(head.up)).sub(eye);
    if (eye.x < ROOM.min[0] + 0.05) return null;   // out of her room
    // the view's frustum, as angles: across (− left) and up
    const rad = Math.PI / 180;
    let FOV;
    if (xr) FOV = { l: 52, r: 42, d: 52, u: 47 };
    else { const cam = head.camera, rc = app.graphicsDevice.canvas.getBoundingClientRect(), v = cam.fov / 2, h = Math.atan(Math.tan(v * rad) * rc.width / rc.height) / rad; FOV = { l: h, r: h, d: v, u: v }; }
    const inView = (p) => { const d = p.clone().sub(eye), z = d.dot(fwd); if (z <= 0.05) return false; const a = Math.atan2(d.dot(right), z) / rad, b = Math.atan2(d.dot(up), z) / rad; return a >= -FOV.l && a <= FOV.r && b >= -FOV.d && b <= FOV.u; };
    let bed = 0, bedCentre = false;
    if (bedTop) { let n = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const p = new V(bedTop.x0 + (bedTop.x1 - bedTop.x0) * (i + 0.5) / 6, bedTop.y, bedTop.z0 + (bedTop.z1 - bedTop.z0) * (j + 0.5) / 6); if (inView(p)) n++; } bed = n / 36;
      bedCentre = inView(new V((bedTop.x0 + bedTop.x1) / 2, bedTop.y, (bedTop.z0 + bedTop.z1) / 2)); }
    // the view's middle: 5 × 5 rays over the central 60 % of each angle range
    const hits = {}; let plain = 0;
    const o = [eye.x, eye.y, eye.z];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const a = (-FOV.l + (FOV.l + FOV.r) * (0.2 + 0.6 * (i / 4))) * rad, b = (-FOV.d + (FOV.d + FOV.u) * (0.2 + 0.6 * (j / 4))) * rad;
      const dv = fwd.clone().add(right.clone().mulScalar(Math.tan(a))).add(up.clone().mulScalar(Math.tan(b))).normalize(), d = [dv.x, dv.y, dv.z];
      const tw = exitRoom(o, d);
      let best = tw, what = 'wall';
      const pw = [o[0] + d[0] * tw, o[1] + d[1] * tw, o[2] + d[2] * tw];
      if (Math.abs(pw[0] - DOOR.x) < 1e-3 && pw[2] > DOOR.z0 && pw[2] < DOOR.z1 && pw[1] < DOOR.y1) what = 'doorway';
      for (const bx of boxes) { const t = slab(o, d, bx); if (t !== null && t < best) { best = t; what = bx.name; } }
      hits[what] = (hits[what] ?? 0) + 1; if (what === 'wall') plain++;
    }
    return { bed: +bed.toFixed(3), bedCentre, wall: plain / 25, hits };
  };
});

// ── page-side: one sample of the eye, the curve and the flags ──
const SAMPLE = () => {
  const app = window.__app, head = app.root.findByName('camera'), xr = !!app.xr?.active, c = window.__xrComfort;
  const cp = window.__camPose(), st = window.__closeState(), dl = window.__danielLine;
  const hp = head.getPosition().clone(), fw = head.forward.clone();
  const eye = xr ? c.logicalPoint(hp.clone()) : hp;
  const ah = xr ? c.logicalPoint(hp.clone().add(fw)) : hp.clone().add(fw);
  const f = ah.clone().sub(eye);
  const xs = xr ? c.status() : null;
  const dc = window.__dc ?? []; const draws = dc.length ? Math.max(...dc) : null; if (window.__dc) window.__dc = [];
  const r = (v, k = 4) => +v.toFixed(k);
  return { stage: st.stage, card: st.card, atSky: !!st.atSky, ended: !!st.ended, phase: dl?.phase ?? null, shown: dl?.shown ?? null, drawn: dl?.drawn ?? null,
    cam: [r(cp.x), r(cp.y), r(cp.z)], yaw: r(cp.yaw, 3), pitch: r(cp.pitch, 3), driven: !!cp.driven, seq: cp.seq, blink: cp.blink ?? null, morph: !!cp.morph,
    xrBusy: !!cp.xrBusy, xrFollow: !!cp.xrFollow,
    eye: [r(eye.x), r(eye.y), r(eye.z)], eyeYaw: r(Math.atan2(-f.x, -f.z) * 180 / Math.PI, 3), eyePitch: r(Math.asin(Math.max(-1, Math.min(1, f.y / (f.length() || 1)))) * 180 / Math.PI, 3),
    cuts: xs ? xs.cuts : null, xrElapsed: xs ? r(xs.elapsed, 2) : null, lean: xs ? r(xs.lean, 4) : null, draws,
    arrow: !!window.__closeArrow?.shown, atCrt: !!window.__closeArrow?.atCrt, way: st.way ?? null,
    view: (st.stage === 'lead' || st.stage === 'travel' || st.stage === 'turn') && window.__s452cView ? window.__s452cView() : null };
};
const raf = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
let frameNo = 0;
/** the view as the visitor has it: the page (computer, phone: a quarter / a third of its pixels for the 10-a-second frames), the left
 *  eye in a headset */
async function grab(file, small) {
  if (XR) { const url = await page.evaluate(() => new Promise((res) => { window.__grab = res; })); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); return; }
  const v = page.viewport();
  const scale = small ? (PHONE ? 1 / 3 : 0.5) : (PHONE ? 2 / 3 : 1);
  await page.screenshot({ path: file, type: 'jpeg', quality: small ? 80 : 90, clip: { x: 0, y: 0, width: v.width, height: v.height, scale } });
}
const press = async () => {
  if (XR) { await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); return; }
  const v = page.viewport();
  if (PHONE) await page.touchscreen.tap(Math.round(v.width * 0.5), Math.round(v.height * 0.62));
  else await page.mouse.click(Math.round(v.width * 0.5), Math.round(v.height * 0.62));
};
const wrap = (a) => ((a % 360) + 540) % 360 - 180;

try {
  await page.evaluate(() => window.__os.debugJump('e4Act4End'));
  await page.evaluate(() => { window.__app.timeScale = 0; });
  // ── to the lead's first step (the acts' end and the update's report play on, unrecorded) ──
  let pre = 0;
  for (; pre < 3000; pre++) {
    const s = await page.evaluate(() => { window.__app.update(0.1); return window.__closeState().stage; });
    if (s === 'lead') break;
  }
  report.toLeadSeconds = +(pre * 0.1).toFixed(1);
  const fromActs = await page.evaluate(() => !!window.__os.e4.endedFromActs);
  report.fromActs = fromActs;
  console.log(`${NAME}: the lead after ${report.toLeadSeconds} s of the acts' end · from the acts ${fromActs}`);
  if (CLOSE_VIDEO) {
    // ⚑ S453c — to the lights' going at the app's 0.1 s a step, then 30 a second to 4 s after `descend` began
    let st = null;
    for (let k = 0; k < 2000; k++) { st = await page.evaluate(() => { window.__app.update(0.1); return window.__closeState().stage; }); if (st === 'lookUp') break; }
    let n = 0, descendAt = null; const stages = [];
    for (let k = 0; k < 30 * 30; k++) {
      await page.evaluate(() => window.__app.update(1 / 30));
      await raf();
      await grab(path.join(FRAMEDIR, `f${String(n).padStart(5, '0')}.jpg`), false);
      const s2 = await page.evaluate(() => ({ stage: window.__closeState().stage, phase: window.__danielLine?.phase ?? null }));
      stages.push([+(n / 30).toFixed(2), s2.stage, s2.phase]); n++;
      if (s2.stage === 'descend' && descendAt === null) descendAt = n;
      if (descendAt !== null && n - descendAt >= 120) break;
    }
    const mp4 = path.join(OUT, 'video', `close-${NAME}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(FRAMEDIR, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
    report.closeVideo = { mp4, frames: n, stages: stages.filter((x, i) => i === 0 || x[1] !== stages[i - 1][1] || x[2] !== stages[i - 1][2]) };
    report.errors = errors;
    check('ERRORS', 'no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
    save();
    throw Object.assign(new Error('close-video done'), { quiet: true });
  }
  const DT = VIDEO ? 1 / 30 : 0.1;
  const trace = [];
  let t = 0, i = 0, linesAt = null;
  const sample = async () => {
    if (XR || FRAMES || VIDEO) await raf();
    const s = await page.evaluate(SAMPLE);
    s.t = +t.toFixed(3); s.i = i;
    if (FRAMES || VIDEO) { const f = path.join(FRAMEDIR, `f${String(frameNo++).padStart(5, '0')}.jpg`); await grab(f, FRAMES); s.frame = path.basename(f); }
    trace.push(s);
    return s;
  };
  const stepAndSample = async () => { await page.evaluate((d) => window.__app.update(d), DT); t += DT; i++; return sample(); };
  await sample();
  // ── the way in: from the lead to the first card (or, for the video, to the lines on the CRT + 2 s) ──
  for (let k = 0; k < (VIDEO ? 30 * 200 : 3000); k++) {
    const s = await stepAndSample();
    if (VIDEO) {
      if (linesAt === null && s.stage === 'line' && s.shown === 4 && s.drawn) linesAt = t;
      if (linesAt !== null && t - linesAt >= 3) break;   // S452c: 3 s, so a frame a second gives 50 from the lead
      if (s.stage === 'lookUp') break;
      if (k % 150 === 0) console.log(`  video ${t.toFixed(1)} s · ${s.stage} · frame ${frameNo}`);
    } else if (s.stage === 'message') break;
    else if (k % 100 === 0) console.log(`  ${t.toFixed(1)} s · ${s.stage}`);
  }
  // ── the cards, the panels and (a screen) the arrow's way down: on to the end ──
  if (END) {
    let pressed = 0, sinceCard = 0, arrowPressed = false, arrowAt = null, endedAt = null;
    for (let k = 0; k < 4000; k++) {
      const s = await stepAndSample();
      if (s.stage === 'message') {
        if (++sinceCard >= 30) { sinceCard = 0; await press(); pressed++; }
      } else sinceCard = 0;
      if (!XR && !arrowPressed && s.arrow) {
        const r = await page.evaluate(() => window.__closeArrow?.rect ?? null);
        if (r) {
          const x = Math.round(r.x + r.w / 2), y = Math.round(r.y + r.h / 2);
          // (the arrow is page furniture; this page hides the page's furniture from its frames, so it is shown for the press)
          await page.evaluate(() => { const el = document.querySelector('[data-close-arrow]'); if (el) el.style.setProperty('visibility', 'visible', 'important'); });
          if (PHONE) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
          await page.evaluate(() => { const el = document.querySelector('[data-close-arrow]'); if (el) el.style.removeProperty('visibility'); });
          arrowPressed = true; arrowAt = t;
        }
      }
      if (s.ended && !s.driven) { endedAt ??= t; if (t - endedAt >= 2) break; }
      if (k % 100 === 0) console.log(`  end ${t.toFixed(1)} s · ${s.stage} · card ${s.card} · pressed ${pressed}${arrowPressed ? ' · arrow' : ''}`);
    }
    report.end = { cardsPressed: pressed, arrowAt, endedAt };
  }
  report.trace = trace;
  report.errors = errors;

  // ── the measures ──
  const at = (pred) => trace.find(pred) ?? null;
  const lead0 = trace[0];
  const leadEnd = at((s) => s.stage !== 'lead');
  const landing = at((s) => s.stage === 'line');
  const lineClock = at((s) => s.stage === 'line' && !s.driven);
  const firstLine = at((s) => s.stage === 'line' && (s.shown ?? 0) >= 1);
  const linesDrawn = at((s) => s.stage === 'line' && s.shown === 4 && s.drawn);
  const firstCard = at((s) => s.stage === 'message');
  const rel = (s) => (s && leadEnd ? +(s.t - leadEnd.t).toFixed(2) : null);
  report.timing = {
    leadSeconds: leadEnd ? +(leadEnd.t - lead0.t).toFixed(2) : null,
    stages: trace.filter((s, k) => k === 0 || s.stage !== trace[k - 1].stage).map((s) => ({ stage: s.stage, t: s.t })),
    fromLeadEnd: { landing: rel(landing), linesClock: rel(lineClock), firstLine: rel(firstLine), linesDrawn: rel(linesDrawn), firstCard: rel(firstCard) }
  };
  console.log(`timing ${JSON.stringify(report.timing)}`);
  // the way in: from the lead's end to the lines' clock (the move from her seat: to the landing)
  const iA = leadEnd ? trace.indexOf(leadEnd) : 0, iL = landing ? trace.indexOf(landing) : trace.length - 1, iC = lineClock ? trace.indexOf(lineClock) : iL;
  const rate = (a, b, key) => { let peak = 0, where = null; for (let k = Math.max(1, a); k <= b && k < trace.length; k++) { const dt = trace[k].t - trace[k - 1].t; if (dt <= 0) continue; const r = Math.abs(wrap(trace[k][key] - trace[k - 1][key])) / dt; if (r > peak) { peak = r; where = { t: trace[k].t, stage: trace[k].stage }; } } return { peak: +peak.toFixed(2), where }; };
  // the view's own direction (yaw and pitch together): the angle between neighbouring forward vectors
  const fwd = (s) => { const y = s.yaw * Math.PI / 180, p = s.pitch * Math.PI / 180; return [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)]; };
  const angRate = (a, b) => { let peak = 0, where = null; for (let k = Math.max(1, a); k <= b && k < trace.length; k++) { const dt = trace[k].t - trace[k - 1].t; if (dt <= 0) continue; const u = fwd(trace[k]), v = fwd(trace[k - 1]); const d = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * 180 / Math.PI / dt; if (d > peak) { peak = d; where = { t: trace[k].t, stage: trace[k].stage }; } } return { peak: +peak.toFixed(2), where }; };
  report.turn = { sample: `${DT * 1000} ms of the app's own clock a step`, wayIn: rate(iA, iC, 'yaw'), fromHerSeat: rate(iA, iL, 'yaw'), landingTurn: rate(iL, iC, 'yaw'),
    viewWayIn: angRate(iA, iC),
    // ⚑ S452c — the pitch (the dip over her bed): its fastest, and the steps in which it moved faster than the yaw
    pitchWayIn: rate(iA, iC, 'pitch'),
    pitchOverYaw: (() => { let n = 0; for (let k = Math.max(1, iA); k <= iC && k < trace.length; k++) { const dp = Math.abs(trace[k].pitch - trace[k - 1].pitch), dy = Math.abs(wrap(trace[k].yaw - trace[k - 1].yaw)); if (dp > 0.01 && dp > dy + 0.005) n++; } return n; })(),
    lowestPitch: Math.min(...trace.slice(iA, iC + 1).map((s) => s.pitch)), totalTurned: (() => { let s = 0; for (let k = iA + 1; k <= iC && k < trace.length; k++) s += Math.abs(wrap(trace[k].yaw - trace[k - 1].yaw)); return +s.toFixed(1); })() };
  // backwards: the horizontal velocity against the horizontal facing
  const P0 = trace[iA]?.cam, P1 = trace[iC]?.cam;
  const bearing = P0 && P1 ? Math.atan2(P0[0] - P1[0], P0[2] - P1[2]) * 180 / Math.PI : 0;   // the facing (yaw) that looks from her seat to his
  let back = 0, backAt = null, speedOff90 = 0, speedOff45 = 0, off90At = null, maxSpeed = 0, maxSpeedAt = null;
  const series = [];
  for (let k = iA + 1; k <= iC && k < trace.length; k++) {
    const a = trace[k - 1], b = trace[k], dt = b.t - a.t; if (dt <= 0) continue;
    const vx = (b.cam[0] - a.cam[0]) / dt, vz = (b.cam[2] - a.cam[2]) / dt, vh = Math.hypot(vx, vz);
    const yaw = a.yaw + wrap(b.yaw - a.yaw) / 2, yr = yaw * Math.PI / 180, fx = -Math.sin(yr), fz = -Math.cos(yr);
    const along = vx * fx + vz * fz;
    if (-along > back) { back = -along; backAt = { t: b.t, stage: b.stage, yaw: +yaw.toFixed(1) }; }
    const off = Math.abs(wrap(yaw - bearing));
    if (off > 90 && vh > speedOff90) { speedOff90 = vh; off90At = { t: b.t, off: +off.toFixed(1) }; }
    if (off > 45 && vh > speedOff45) speedOff45 = vh;
    if (vh > maxSpeed) { maxSpeed = vh; maxSpeedAt = { t: b.t, off: +off.toFixed(1) }; }
    const v3 = Math.hypot(vx, (b.cam[1] - a.cam[1]) / dt, vz);
    series.push({ t: +(b.t - leadEnd.t).toFixed(2), stage: b.stage, speedH: +vh.toFixed(3), speed3: +v3.toFixed(3), along: +along.toFixed(3), offDeg: +off.toFixed(1), y: b.cam[1] });
  }
  // ⚑ S452c — her bed in view and plain wall filling the view's middle, over the way (lead's end → landing), in seconds of the app clock
  {
    const way = trace.slice(iA, iL + 1).filter((s) => s.view);
    const dtOf = (k) => (k > 0 ? way[k].t - way[k - 1].t : 0);
    let bedAny = 0, bedQuarter = 0, bedCentre = 0, wall90 = 0, wallAll = 0; const wallAt = [];
    way.forEach((s, k) => { const dt = dtOf(k); if (s.view.bed > 0) bedAny += dt; if (s.view.bed >= 0.25) bedQuarter += dt; if (s.view.bedCentre) bedCentre += dt;
      if (s.view.wall >= 0.9) { wall90 += dt; wallAt.push(+(s.t - leadEnd.t).toFixed(1)); } if (s.view.wall >= 1) wallAll += dt; });
    report.view = { definition: 'bed: share of a 6×6 grid on her bed top inside the view frustum; wall: share of 5×5 rays over the view\'s central 60% that meet only a plain wall, floor or ceiling of her room first',
      seconds: { bedAnyPart: +bedAny.toFixed(1), bedQuarterOrMore: +bedQuarter.toFixed(1), bedCentre: +bedCentre.toFixed(1), plainWall90: +wall90.toFixed(1), plainWallAll: +wallAll.toFixed(1) },
      wallFrom: wallAt.length ? [wallAt[0], wallAt[wallAt.length - 1]] : null,
      perSecond: way.filter((s, k) => k === 0 || Math.floor(s.t - leadEnd.t) !== Math.floor(way[k - 1].t - leadEnd.t)).map((s) => [+(s.t - leadEnd.t).toFixed(1), s.view.bed, s.view.wall, s.view.hits]) };
    console.log(`view ${JSON.stringify(report.view.seconds)}`);
  }
  report.backwards = { definition: 'the camera\'s horizontal velocity has a component against its own horizontal facing (v·f < 0); off: the facing\'s angle from the way\'s bearing (her seat → his)',
    bearingYaw: +bearing.toFixed(2), maxBackwardsMps: +back.toFixed(4), backAt, maxSpeedWhileOff90: +speedOff90.toFixed(4), off90At, maxSpeedWhileOff45: +speedOff45.toFixed(4),
    maxHorizontalSpeed: +maxSpeed.toFixed(3), maxSpeedAt, peak3d: +Math.max(0, ...series.map((x) => x.speed3)).toFixed(3) };
  report.flow = series.filter((x, k) => k % (VIDEO ? 15 : 5) === 0);
  // cuts: a step that jumps against its neighbours; and the flags
  const cuts = [];
  for (let k = 1; k < trace.length; k++) {
    const a = trace[k - 1], b = trace[k];
    if (b.t - a.t <= 0) continue;
    const dp = (x, y) => Math.hypot(x.eye[0] - y.eye[0], x.eye[1] - y.eye[1], x.eye[2] - y.eye[2]);
    const dy = (x, y) => Math.abs(wrap(x.eyeYaw - y.eyeYaw)) + Math.abs(x.eyePitch - y.eyePitch);
    const m = dp(b, a), r = dy(b, a);
    const pm = k >= 2 ? dp(a, trace[k - 2]) : 0, nm = k + 1 < trace.length ? dp(trace[k + 1], b) : 0;
    const pr = k >= 2 ? dy(a, trace[k - 2]) : 0, nr = k + 1 < trace.length ? dy(trace[k + 1], b) : 0;
    const jumpM = m > 0.01 && m > 4 * Math.max(pm, nm), jumpR = r > 0.5 && r > 4 * Math.max(pr, nr);
    if (jumpM || jumpR) cuts.push({ t: b.t, stage: b.stage, from: a.stage, moveCm: +(m * 100).toFixed(2), turnDeg: +r.toFixed(2), neighboursCm: [+(pm * 100).toFixed(2), +(nm * 100).toFixed(2)], neighboursDeg: [+pr.toFixed(2), +nr.toFixed(2)] });
  }
  const flags = { blink: trace.filter((s) => s.blink !== null).length, morph: trace.filter((s) => s.morph).length, xrDissolve: trace.filter((s) => s.xrBusy || (s.xrElapsed !== null && s.xrElapsed >= 0)).length,
    xrCutsFirst: trace[0].cuts, xrCutsLast: trace[trace.length - 1].cuts, followSteps: trace.filter((s) => s.xrFollow).length, steps: trace.length };
  report.cuts = { definition: 'one step: the eye moves > 1 cm or turns > 0.5° AND > 4× the larger of its neighbouring steps; flags: blink, view morph, headset re-form', found: cuts, flags };
  report.lean = XR ? [...new Set(trace.map((s) => s.lean))].slice(0, 40) : null;
  // draws (headset): the worst of each stage
  if (XR) { const by = {}; for (const s of trace) if (s.draws !== null) by[s.stage ?? 'none'] = Math.max(by[s.stage ?? 'none'] ?? 0, s.draws); report.draws = by; }
  // the arrow's way down (screens): its seconds and peak °/s
  if (END && !XR && report.end?.arrowAt !== null) {
    const a0 = trace.findIndex((s) => s.t >= report.end.arrowAt && s.driven);
    let a1 = a0; while (a1 + 1 < trace.length && trace[a1 + 1].driven) a1++;
    report.arrow = a0 >= 0 ? { seconds: +(trace[a1].t - trace[a0 - 1].t).toFixed(2), view: angRate(a0, a1 + 1), yaw: rate(a0, a1 + 1, 'yaw'), pitch: rate(a0, a1 + 1, 'pitch'),
      from: { yaw: trace[a0 - 1].yaw, pitch: trace[a0 - 1].pitch }, to: { yaw: trace[a1 + 1]?.yaw, pitch: trace[a1 + 1]?.pitch }, atCrt: trace[a1 + 1]?.atCrt ?? null } : null;
  }
  save();

  // ── the frames: luminance steps and neighbouring differences (decoded in a page of their own) ──
  if (FRAMES || VIDEO) {
    const files = trace.filter((s) => s.frame).map((s) => s.frame);
    const pg = await browser.newPage();
    const out = [];
    for (let k = 0; k < files.length; k += 40) {
      const chunk = files.slice(k, k + 40).map((f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(FRAMEDIR, f)).toString('base64'));
      const res = await pg.evaluate(async (urls) => {
        const load = (s) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
        const c = document.createElement('canvas'); c.width = 160; c.height = 120; const g = c.getContext('2d', { willReadFrequently: true });
        const o = [];
        for (const u of urls) { const im = await load(u); g.drawImage(im, 0, 0, 160, 120); const d = g.getImageData(0, 0, 160, 120).data; const L = new Uint8Array(160 * 120);
          let sum = 0; for (let p = 0, q = 0; p < d.length; p += 4, q++) { const l = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]; L[q] = l; sum += l; }
          o.push({ mean: sum / L.length, L: Array.from(L) }); }
        return o;
      }, chunk);
      out.push(...res);
    }
    await pg.close();
    const steps = [];
    for (let k = 1; k < out.length; k++) {
      let mad = 0; for (let q = 0; q < out[k].L.length; q++) mad += Math.abs(out[k].L[q] - out[k - 1].L[q]);
      mad /= out[k].L.length;
      const s = trace.filter((x) => x.frame)[k];
      steps.push({ frame: files[k], t: s.t, stage: s.stage, dMean: +(out[k].mean - out[k - 1].mean).toFixed(2), mad: +mad.toFixed(2), mean: +out[k].mean.toFixed(1) });
    }
    const worst = (key) => steps.reduce((a, x) => (Math.abs(x[key]) > Math.abs(a?.[key] ?? 0) ? x : a), null);
    const byStage = {};
    for (const x of steps) { const k = x.stage ?? 'none'; byStage[k] ??= { frames: 0, maxAbsDMean: 0, maxMad: 0 }; byStage[k].frames++; byStage[k].maxAbsDMean = Math.max(byStage[k].maxAbsDMean, Math.abs(x.dMean)); byStage[k].maxMad = Math.max(byStage[k].maxMad, x.mad); }
    for (const v of Object.values(byStage)) { v.maxAbsDMean = +v.maxAbsDMean.toFixed(2); v.maxMad = +v.maxMad.toFixed(2); }
    report.frames = { dir: FRAMEDIR, count: files.length, perSecond: Math.round(1 / DT), worstLuminanceStep: worst('dMean'), worstDifference: worst('mad'), byStage,
      top: steps.slice().sort((a, b) => b.mad - a.mad).slice(0, 8) };
    report.frameSeries = steps.map((x) => [x.t, x.stage, x.mean, x.dMean, x.mad]);
    console.log(`frames ${JSON.stringify({ count: files.length, worstLuminanceStep: report.frames.worstLuminanceStep, worstDifference: report.frames.worstDifference })}`);
  }
  // ── the video: an mp4 and a contact sheet of a frame a second across the move (lead's end → the lines on the CRT) ──
  if (VIDEO) {
    const mp4 = path.join(OUT, 'video', `way-in-${NAME}.mp4`);
    const vf = PHONE ? 'scale=trunc(iw/2)*2:trunc(ih/2)*2' : 'scale=trunc(iw/2)*2:trunc(ih/2)*2';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(FRAMEDIR, 'f%05d.jpg'), '-vf', vf, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
    report.mp4 = mp4;
    const sheetFrames = trace.filter((s) => s.frame && leadEnd && s.t >= lead0.t && Math.abs((s.t - lead0.t) - Math.round(s.t - lead0.t)) < DT / 2).map((s) => path.join(FRAMEDIR, s.frame));
    report.sheetFrames = sheetFrames.map((f) => path.basename(f));
    console.log(`mp4 ${mp4} · ${sheetFrames.length} frames for the sheet`);
  }
  check('ERRORS', 'no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
  save();
} catch (e) {
  if (!e?.quiet) { report.fatal = String(e?.stack ?? e).slice(0, 800); console.error(e); }
  save();
} finally {
  await done();
}
