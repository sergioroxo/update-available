#!/usr/bin/env node
/**
 * ⚑ S453 (UiB job 43 Part B4; his 2 Dec: "I still dont want any fades, not jump cuts", asked whether that covers the other moves:
 * "should be everywhere. does it appear elsewhere?", and "We can keep the jumps for the Less-motion setting, because there it makes
 * sense.") — WHAT B4 CHANGED, MEASURED STEP BY STEP.
 *
 *     node tools/s453-probe.mjs --port 5872 --part marker --look desktop|phone|xr [--era 3|4] [--node r1-desk] [--reduced]
 *          [--build before|after] [--out <dir>] [--no-frames]
 *     node tools/s453-probe.mjs --port 5872 --part line [--era 3|4] [--build after] [--out <dir>]
 *
 * --part marker · a FLOOR MARKER'S MOVE, pressed as the look presses it, in the room: on a computer the view is dragged round
 *     with the mouse until the marker is on the screen, then clicked; on a phone dragged with a finger, then tapped; in a headset
 *     the head is turned to it and the controller's ray aimed at it, then the trigger. From the press the app's own clock is
 *     stepped by hand, 0.1 s a step (`app.update(0.1)`, the page's clock paused), to the landing + 2 s; every step is sampled:
 *       MOVE   · the seconds, the turn's peak °/s (the curve's yaw), the view's peak °/s, the peak speed (m/s), and "backwards":
 *                the horizontal velocity against the horizontal facing (s452's definition);
 *       CUTS   · a step in which the eye moves > 1 cm or turns > 0.5° AND > 4× its neighbouring steps, and the code's own flags at
 *                every step: the blink, the view morph (a cover), the headset's re-form (its dissolve, its cut counter);
 *       FADES  · the view's frames, 10 a second: the largest step of the mean luminance and the largest mean absolute difference
 *                between neighbouring frames (0–255);
 *       DRAWS  · (headset) draws per eye at every step (≤ 75);
 *       LANDED · the seat taken (the markers offered from there), the look kept.
 * --part line · (headset) LAMBY'S TAKE-ME-THERE: nothing moves the view. 2016 (`--era 3`): Lambient's Take me there on a press of the
 *     workstation (os.onGuideFocus, the guide's own act); 2026 (`--era 4`): the return to the monitor (browser.onFace). (a) the head
 *     facing the glass: no line (the glass's pointer shows it); (b) the head turned away: Lamby in view, the line from him to the
 *     thing; the head then follows the line back, 10° a step, and the line goes once the thing has been in view; frames of each
 *     (the left eye), the authored seat and the comfort layer's cuts unchanged throughout, draws per eye.
 * Writes <out>/probes/s453-<part>-<…>.json and frames under <out>/frames/. Every Chrome it starts is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const has = (n) => argv.includes(`--${n}`);
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const PART = flag('part', 'marker');
const LOOK = PART === 'line' ? 'xr' : flag('look', 'desktop');
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const ERA = flag('era', '3');
const NODE = flag('node', 'r1-desk');
const REDUCED = has('reduced');
/** ⚑ S453b — the headset's head at the press: turned to the marker (`marker`, as a visitor who has turned round to it) or at the
 *  seat's own facing (`0`: the ray pointed back at it, the head ahead) */
const HEAD = flag('head', 'marker');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/B4'));
const NAME = PART === 'line' ? `line-e${ERA}-${BUILD}` : `marker-e${ERA}-${NODE}-${LOOK}${XR && HEAD === '0' ? '-head0' : ''}${REDUCED ? '-reduced' : ''}-${BUILD}`;
const FRAMES = !has('no-frames');
/** ⚑ S453c — `--video`: the marker's flight stepped at 30 a second with a frame each (an mp4, muted); the line part adds a short
 *  video of the line appearing from Lamby and the head following it round to the thing (also 30 a second) */
const VIDEO = has('video');
const PROBES = path.join(OUT, 'probes');
const FRAMEDIR = path.join(OUT, VIDEO ? 'video' : 'frames', NAME);
fs.mkdirSync(PROBES, { recursive: true });
if (FRAMES) { fs.rmSync(FRAMEDIR, { recursive: true, force: true }); fs.mkdirSync(FRAMEDIR, { recursive: true }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFILE = path.join(OUT, `.chrome-${NAME}`);
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output', `--user-data-dir=${PROFILE}`];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const report = { part: PART, look: LOOK, era: ERA, node: NODE, reduced: REDUCED, build: BUILD, at: new Date().toISOString(), checks: [] };
const OUTFILE = path.join(PROBES, `s453-${NAME}.json`);
const save = () => fs.writeFileSync(OUTFILE, JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 3600000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); fs.rmSync(PROFILE, { recursive: true, force: true }); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s452-probe.mjs, unchanged); the grab is the LEFT eye alone ──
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
/** open the page for this look (`reduced`: ?motion=reduced), seated, and in a headset the session and the controller */
async function openPage(reduced) {
  const pg = await browser.newPage();
  pg.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (PHONE) await pg.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (XR) { await pg.setViewport({ width: 960, height: 600 }); await pg.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 1280, height: 720 }); }
  else await pg.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await pg.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=${ERA}&debug=1&descent=0&home=0${reduced ? '&motion=reduced' : ''}`, { waitUntil: 'load', timeout: 240000 });
  await pg.waitForFunction(() => window.__app && window.__os && window.__camPose && window.__movementNodes, { timeout: 240000 });
  await pg.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
  await wait(6000);
  for (let i = 0; i < 40; i++) { const p = await pg.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (XR) {
    await pg.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
    await pg.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
    await pg.evaluate(() => {
      Object.assign(window.__viewer, { yaw: 0, pitch: 0 });
      const app = window.__app;
      app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
      const h = app.root.findByName('camera'), V = h.getPosition().constructor;
      const hand = () => h.getPosition().clone().add(h.right.clone().mulScalar(0.18)).add(h.up.clone().mulScalar(-0.35)).add(h.forward.clone().mulScalar(0.25));
      window.__aim = null;   // a physical point the ray is aimed at (null: down)
      const src = { targetRayMode: 'tracked-pointer', getOrigin: () => hand(), getDirection: () => (window.__aim ? window.__aim.clone().sub(hand()).normalize() : new V(0, -1, 0)), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
      window.__controller = src; app.xr.input.fire('add', src);
      window.__dc = []; window.__dcOn = true;
    });
    await wait(2500);
  }
  return pg;
}
let page = await openPage(REDUCED);
report.reducedOnPage = await page.evaluate(() => document.documentElement.dataset.reducedMotion ?? null);
const raf = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
let frameNo = 0;
async function grab(file) {
  if (XR) { const url = await page.evaluate(() => new Promise((res) => { window.__grab = res; })); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); return; }
  const v = page.viewport();
  await page.screenshot({ path: file, type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: v.width, height: v.height, scale: PHONE ? 1 / 3 : 0.5 } });
}
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
const SAMPLE = () => {
  const app = window.__app, head = app.root.findByName('camera'), xr = !!app.xr?.active, c = window.__xrComfort;
  const cp = window.__camPose();
  const hp = head.getPosition().clone(), fw = head.forward.clone();
  const eye = xr ? c.logicalPoint(hp.clone()) : hp;
  const ah = xr ? c.logicalPoint(hp.clone().add(fw)) : hp.clone().add(fw);
  const f = ah.clone().sub(eye);
  const xs = xr ? c.status() : null;
  const dc = window.__dc ?? []; const draws = dc.length ? Math.max(...dc) : null; if (window.__dc) window.__dc = [];
  const r = (v, k = 4) => +v.toFixed(k);
  return { cam: [r(cp.x), r(cp.y), r(cp.z)], yaw: r(cp.yaw, 3), pitch: r(cp.pitch, 3), driven: !!cp.driven, seq: cp.seq, blink: cp.blink ?? null, morph: !!cp.morph,
    xrBusy: !!cp.xrBusy, xrFollow: !!cp.xrFollow, lookYaw: r(cp.lookYaw ?? 0, 3),
    eye: [r(eye.x), r(eye.y), r(eye.z)], eyeYaw: r(Math.atan2(-f.x, -f.z) * 180 / Math.PI, 3), eyePitch: r(Math.asin(Math.max(-1, Math.min(1, f.y / (f.length() || 1)))) * 180 / Math.PI, 3),
    cuts: xs ? xs.cuts : null, xrElapsed: xs ? r(xs.elapsed, 2) : null, lean: xs ? r(xs.lean, 4) : null, draws,
    offered: window.__movementNodes(), pointing: window.__xrLayer?.pointing ?? null };
};

/** the frames' luminance: the mean's steps and neighbouring differences (decoded in a page of their own) */
async function frameSteps(files) {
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
    steps.push({ frame: files[k], dMean: +(out[k].mean - out[k - 1].mean).toFixed(2), mad: +(mad / out[k].L.length).toFixed(2), mean: +out[k].mean.toFixed(1) });
  }
  return steps;
}

try {
  if (PART === 'marker') await markerPart();
  else await linePart();
  report.errors = errors;
  check('ERRORS', 'no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
  save();
} catch (e) {
  report.fatal = String(e?.stack ?? e).slice(0, 800); console.error(e);
  save();
} finally {
  await done();
}

/** turn the look to the marker as each look turns, and press it there (false when it never came on to the screen) */
async function pressMarker(markerAt) {
  if (XR) {
    const aim = await page.evaluate((m, head) => {
      const app = window.__app, c = window.__xrComfort, P = app.root.findByName('camera').getPosition().constructor;
      const cam = app.root.findByName('camera'), phys = c.physicalPoint(new P(m[0], m[1], m[2])), at = cam.getPosition();
      const d = phys.clone().sub(at);
      // the tracked head hangs from the rig (the seat, turned to its facing): the mock's yaw is the head's turn within it
      const rf = cam.parent.forward, rigYaw = Math.atan2(-rf.x, -rf.z) * 180 / Math.PI;
      const yaw = Math.atan2(-d.x, -d.z) * 180 / Math.PI, pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI;
      // S453b: the head turned round to the marker, or left at the seat's own facing (the ray alone pointed back at it)
      if (head === '0') { window.__viewer.yaw = 0; window.__viewer.pitch = -10; }
      else { window.__viewer.yaw = ((yaw - rigYaw) % 360 + 540) % 360 - 180; window.__viewer.pitch = Math.max(-40, pitch * 0.6); }
      return { yaw: +yaw.toFixed(1), headTurn: +window.__viewer.yaw.toFixed(1), pitch: +pitch.toFixed(1), phys: phys.toArray() };
    }, markerAt, HEAD);
    await wait(800);
    await page.evaluate((a) => { const P = window.__app.root.findByName('camera').getPosition().constructor; window.__aim = new P(a[0], a[1], a[2]); }, aim.phys);
    await wait(400);
    report.turnedTo = aim;
    await page.evaluate(() => { window.__app.timeScale = 0; });
    await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
    return true;
  }
  // drag the view round, a part of the viewport at a time, until the marker is on the screen (a press that travels is a look)
  const v = page.viewport();
  let seen = null;
  for (let k = 0; k < 12 && !seen; k++) {
    seen = await page.evaluate((m) => {
      const cam = window.__app.root.findByName('camera'), P = cam.getPosition().constructor;
      const s = cam.camera.worldToScreen(new P(m[0], m[1], m[2])), f = cam.forward, d = new P(m[0] - cam.getPosition().x, m[1] - cam.getPosition().y, m[2] - cam.getPosition().z);
      const r = window.__app.graphicsDevice.canvas.getBoundingClientRect();
      return d.dot(f) > 0 && s.x > r.width * 0.15 && s.x < r.width * 0.85 && s.y > r.height * 0.15 && s.y < r.height * 0.9 ? { x: Math.round(s.x), y: Math.round(s.y) } : null;
    }, markerAt);
    if (seen) break;
    const x0 = Math.round(v.width * 0.3), y0 = Math.round(v.height * 0.5), dx = Math.round(v.width * 0.4);
    if (PHONE) {
      await page.touchscreen.touchStart(x0, y0);
      for (let s = 1; s <= 10; s++) await page.touchscreen.touchMove(x0 + (dx * s) / 10, y0 - (k === 0 ? 20 * s / 10 : 0));
      await page.touchscreen.touchEnd();
    } else {
      await page.mouse.move(x0, y0); await page.mouse.down();
      for (let s = 1; s <= 10; s++) await page.mouse.move(x0 + (dx * s) / 10, y0 - (k === 0 ? 20 * s / 10 : 0));
      await page.mouse.up();
    }
    await wait(500);
  }
  if (!seen) { check('TURNED', 'the marker came on to the screen by dragging', false); return false; }
  report.turnedTo = { screen: seen, yaw: (await page.evaluate(() => window.__camPose().yaw)) };
  await page.evaluate(() => { window.__app.timeScale = 0; });
  if (PHONE) await page.touchscreen.tap(seen.x, seen.y); else await page.mouse.click(seen.x, seen.y);
  return true;
}
/** step the app's own clock, 0.1 s a step, from the press to the landing + 2 s; every step sampled (and photographed) */
async function flyToLanding(frames) {
  await raf();
  const trace = [];
  let t = 0;
  const sample = async () => {
    await raf();
    const s = await page.evaluate(SAMPLE);
    s.t = +t.toFixed(4);   // S453c: 4 places (at 30 a second, 2 places made the steps 0.03 and 0.04 s and the rates 11 % too high)
    if (frames) { const f = `f${String(frameNo++).padStart(5, '0')}.jpg`; await grab(path.join(FRAMEDIR, f)); s.frame = f; }
    trace.push(s); return s;
  };
  const s0 = await sample();
  s0.seatWay = await page.evaluate(() => window.__seatWay ?? null);
  let landedAt = null;
  const DT = VIDEO && frames ? 1 / 30 : 0.1;
  for (let k = 0; k < 900 / (DT * 10); k++) {
    await page.evaluate((d) => window.__app.update(d), DT); t += DT;
    const s = await sample();
    if (landedAt === null && !s.driven && s.blink === null && !s.morph && !s.xrBusy && k > 2) landedAt = t;
    if (landedAt !== null && t - landedAt >= 2) break;
    if (k % 50 === 0) console.log(`  ${t.toFixed(1)} s · driven ${s.driven} · blink ${s.blink} · morph ${s.morph}`);
  }
  trace.landedAt = landedAt;
  return trace;
}

// ── a floor marker's move ──
async function markerPart() {
  const before = await page.evaluate(SAMPLE);
  report.start = { cam: before.cam, yaw: before.yaw, offered: before.offered };
  if (!before.offered.includes(NODE)) { check('OFFERED', `${NODE} is offered here`, false, before.offered); return; }
  check('OFFERED', `${NODE} is offered at this seat (and its disc is shown)`, await page.evaluate((id) => !!window.__app.root.findByName('node-' + id)?.enabled, NODE), before.offered);
  const markerAt = await page.evaluate((id) => window.__app.root.findByName('node-' + id).getPosition().toArray(), NODE);
  // ── turn to it, as the look turns, and press it; then the app's clock, 0.1 s a step, to the landing + 2 s ──
  if (!(await pressMarker(markerAt))) return;
  const trace = await flyToLanding(FRAMES);
  const s0 = trace[0];
  report.pressed = { driven: s0.driven, blink: s0.blink, morph: s0.morph, seatWay: s0.seatWay };
  check('PRESSED', 'the press started the move', s0.driven || s0.blink !== null || s0.morph, report.pressed);
  const landedAt = trace.landedAt;
  report.trace = trace;
  const last = trace[trace.length - 1];
  report.landed = { t: landedAt, cam: last.cam, yaw: last.yaw, offered: last.offered, seatWay: await page.evaluate(() => window.__seatWay ?? null) };
  // ── the measures ──
  const moving = trace.filter((s) => s.driven);
  const rate = (key) => { let peak = 0; for (let k = 1; k < trace.length; k++) { const dt = trace[k].t - trace[k - 1].t; if (dt > 0) peak = Math.max(peak, Math.abs(wrap(trace[k][key] - trace[k - 1][key])) / dt); } return +peak.toFixed(2); };
  let speed = 0, back = 0, eyeSpeed = 0;
  for (let k = 1; k < trace.length; k++) {
    const a = trace[k - 1], b = trace[k], dt = b.t - a.t; if (dt <= 0) continue;
    speed = Math.max(speed, Math.hypot(b.cam[0] - a.cam[0], b.cam[1] - a.cam[1], b.cam[2] - a.cam[2]) / dt);
    // (the eye's own place and facing: in a headset the head may be turned within the seat, and the seat's lean moves the eye; on a
    //  screen the eye is the camera)
    const vx = (b.eye[0] - a.eye[0]) / dt, vz = (b.eye[2] - a.eye[2]) / dt;
    eyeSpeed = Math.max(eyeSpeed, Math.hypot(vx, (b.eye[1] - a.eye[1]) / dt, vz));
    const yaw = (a.eyeYaw + wrap(b.eyeYaw - a.eyeYaw) / 2) * Math.PI / 180;
    back = Math.max(back, -(vx * -Math.sin(yaw) + vz * -Math.cos(yaw)));
  }
  const cuts = [];
  for (let k = 1; k < trace.length; k++) {
    const a = trace[k - 1], b = trace[k];
    const dp = (x, y) => Math.hypot(x.eye[0] - y.eye[0], x.eye[1] - y.eye[1], x.eye[2] - y.eye[2]);
    const dy = (x, y) => Math.abs(wrap(x.eyeYaw - y.eyeYaw)) + Math.abs(x.eyePitch - y.eyePitch);
    const m = dp(b, a), r = dy(b, a);
    const pm = k >= 2 ? dp(a, trace[k - 2]) : 0, nm = k + 1 < trace.length ? dp(trace[k + 1], b) : 0;
    const pr = k >= 2 ? dy(a, trace[k - 2]) : 0, nr = k + 1 < trace.length ? dy(trace[k + 1], b) : 0;
    if ((m > 0.01 && m > 4 * Math.max(pm, nm)) || (r > 0.5 && r > 4 * Math.max(pr, nr))) cuts.push({ t: b.t, moveCm: +(m * 100).toFixed(2), turnDeg: +r.toFixed(2) });
  }
  const flags = { blink: trace.filter((s) => s.blink !== null).length, morph: trace.filter((s) => s.morph).length,
    xrDissolve: trace.filter((s) => s.xrBusy || (s.xrElapsed !== null && s.xrElapsed >= 0)).length,
    xrCuts: XR ? [trace[0].cuts, last.cuts] : null, followSteps: trace.filter((s) => s.xrFollow).length, steps: trace.length };
  report.move = { seconds: moving.length ? +(moving[moving.length - 1].t - (moving[0].t - 0.1)).toFixed(1) : 0, turnPeakDegS: rate('yaw'), viewPeakDegS: rate('eyeYaw'),
    peakSpeedMps: +speed.toFixed(3), eyePeakSpeedMps: +eyeSpeed.toFixed(3), maxBackwardsMps: +back.toFixed(4), maxY: Math.max(...trace.map((s) => s.cam[1])), cuts, flags };
  if (XR) {
    const dm = moving.filter((s) => s.draws !== null).map((s) => s.draws), dr = trace.filter((s) => !s.driven && s.t >= (landedAt ?? 1e9) && s.draws !== null).map((s) => s.draws);
    report.draws = { max: Math.max(...trace.filter((s) => s.draws !== null).map((s) => s.draws)), flightMax: dm.length ? Math.max(...dm) : null, restAfter: dr.length ? Math.max(...dr) : null, during: [...new Set(dm)].sort((a, b) => a - b) };
  }
  console.log(`move ${JSON.stringify(report.move)}`);
  if (FRAMES) {
    const files = trace.filter((s) => s.frame).map((s) => s.frame);
    const steps = await frameSteps(files);
    const worst = (key) => steps.reduce((a, x) => (Math.abs(x[key]) > Math.abs(a?.[key] ?? 0) ? x : a), null);
    report.frames = { dir: FRAMEDIR, count: files.length, worstLuminanceStep: worst('dMean'), worstDifference: worst('mad') };
    report.frameSeries = steps.map((x, k) => [trace[k + 1].t, x.mean, x.dMean, x.mad]);
    console.log(`frames ${JSON.stringify({ worstLuminanceStep: report.frames.worstLuminanceStep, worstDifference: report.frames.worstDifference })}`);
  }
  if (VIDEO && FRAMES) {
    const mp4 = path.join(OUT, 'video', `${NAME}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(FRAMEDIR, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
    report.mp4 = mp4;
  }
  const target = await page.evaluate((id) => { const n = window.__app.root.findByName('node-' + id); return n ? n.getPosition().toArray() : null; }, NODE);
  const atSeat = target && Math.hypot(last.cam[0] - target[0], last.cam[2] - target[2]) < 0.01;
  check('LANDED', `landed in ${NODE}'s seat`, atSeat, { cam: last.cam, marker: target });
  if (!REDUCED) {
    check('NO-CUT', 'no step of the eye jumps against its neighbours', cuts.length === 0, cuts.slice(0, 6));
    check('NO-COVER', 'no blink, no view morph, no headset re-form', flags.blink === 0 && flags.morph === 0 && flags.xrDissolve === 0 && (!XR || flags.xrCuts[0] === flags.xrCuts[1]), flags);
    // (the eye's turn: in a headset the seat's own yaw also turns under the head's anchor, which the eye does not see — S453b)
    check('PACE', 'the eye\'s turn ≤ 9.1 °/s at its crest, the speed ≤ 0.45 m/s (the curve and the eye)', report.move.viewPeakDegS <= 9.1 && report.move.peakSpeedMps <= 0.45 && report.move.eyePeakSpeedMps <= 0.45,
      { eye: report.move.viewPeakDegS, seat: report.move.turnPeakDegS, speed: report.move.peakSpeedMps, eyeSpeed: report.move.eyePeakSpeedMps });
    check('FORWARD', 'never flowing backwards (≤ 0.02 m/s against the facing)', report.move.maxBackwardsMps <= 0.02, report.move.maxBackwardsMps);
    if (XR) check('DRAWS', 'draws per eye ≤ 75 through the flight', report.draws.max <= 75, report.draws);
  } else {
    check('REDUCED', 'reduced motion keeps its blink (the cover and the cut, as before)', flags.blink > 0 || flags.xrDissolve > 0 || (XR && flags.xrCuts[1] > flags.xrCuts[0]), flags);
  }
  // ── ⚑ S453b — where the EYE lands, against the reduced-motion blink's landing for the same press and the same head pose ──
  report.finalEye = { yaw: last.eyeYaw, pitch: last.eyePitch, seatYaw: last.yaw };
  if (FRAMES && trace.length) fs.copyFileSync(path.join(FRAMEDIR, last.frame), path.join(FRAMEDIR, REDUCED ? 'landing_blink.jpg' : 'landing_flight.jpg'));
  if (!REDUCED) {
    await page.close();
    page = await openPage(true);
    const markerAt2 = await page.evaluate((id) => window.__app.root.findByName('node-' + id).getPosition().toArray(), NODE);
    if (await pressMarker(markerAt2)) {
      const bt = await flyToLanding(false);
      const bl = bt[bt.length - 1];
      if (FRAMES) await grab(path.join(FRAMEDIR, 'landing_blink.jpg'));
      const apart = Math.abs(wrap(last.eyeYaw - bl.eyeYaw));
      report.blink = { finalEye: { yaw: bl.eyeYaw, pitch: bl.eyePitch, seatYaw: bl.yaw }, cam: bl.cam, blinked: bt.some((x) => x.blink !== null), apartDeg: +apart.toFixed(2) };
      check('FACING', 'the eye lands where the reduced-motion blink leaves it (same press, same head pose), within 3°', apart <= 3 && report.blink.blinked,
        { flight: last.eyeYaw, blink: bl.eyeYaw, apart: +apart.toFixed(2) });
    } else check('FACING', 'the blink\'s press for the comparison', false);
  }
}

// ── Lamby's line (headset) ──
async function linePart() {
  // the thing: 2016 — a press on the workstation Lambient's Take me there would name; 2026 — the monitor (the return to it)
  const setup = await page.evaluate((era) => {
    if (era === '3') {
      const q = window.__graceQueue();
      // (a build before S453 has no guideTargetRect: its rects are read as they are)
      const rectOf = (id) => (q.guideTargetRect ? q.guideTargetRect(id) : (q.rects ?? []).find((h) => h.id === id) ?? null);
      for (const id of ['signin', 'start-menu', 'task-0', 'task-1', 'whattodo', 'account-activity', 'welcome-next', 'consent-allow']) {
        const r = rectOf(id);
        if (r) return { id, rect: r, silent: q.guideSilent, voice: q.guideVoice };
      }
      return { id: null };
    }
    return { id: 'monitor', rect: window.__os.e4?.browser.guideTargetRect?.() ?? null };
  }, ERA);
  report.setup = setup;
  if (!setup.id) { check('THING', 'a press to show on the glass', false); return; }
  const call = () => page.evaluate((era, id) => {
    if (era === '3') { window.__os.onGuideFocus(id); return; }
    window.__os.e4.browser.onFace('monitor');
  }, ERA, setup.id);
  const snap = () => page.evaluate(SAMPLE);
  const shot = async (name) => { await raf(); await raf(); const f = `${VIDEO ? 'still_' : ''}${String(frameNo++).padStart(2, '0')}_${name}.jpg`; await grab(path.join(FRAMEDIR, f)); return f; };
  const base = await snap();
  report.base = { cam: base.cam, yaw: base.yaw, cuts: base.cuts };
  // (a) facing the glass: nothing added
  await page.evaluate(() => { window.__viewer.yaw = 0; window.__viewer.pitch = -6; });
  await wait(600);
  await call();
  await wait(300);
  const a = await snap();
  report.inView = { pointing: a.pointing, frame: await shot('in_view_glass_pointer') };
  check('IN-VIEW', 'the thing in view: no line (the glass\'s own pointer shows it), the view not moved', !a.pointing && a.yaw === base.yaw && a.cuts === base.cuts && !a.driven, { pointing: a.pointing, yaw: a.yaw, cuts: a.cuts });
  await wait(6500);   // 2016's ring on the glass goes after 6 s
  // (b) turned away: the line
  const away = ERA === '3' ? 105 : -110;
  await page.evaluate((y) => { window.__viewer.yaw = y; window.__viewer.pitch = -4; }, away);
  await wait(800);
  await call();
  await wait(300);
  const b = await snap();
  const geometry = await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera'), c = window.__xrComfort, P = head.getPosition().constructor;
    const p = window.__xrLayer.pointing; if (!p) return null;
    const eye = c.logicalPoint(head.getPosition().clone()), fwd = c.logicalPoint(head.getPosition().clone().add(head.forward)).sub(eye);
    const ang = (v) => { const d = new P(v[0], v[1], v[2]).sub(eye); const b = Math.atan2(-d.x, -d.z) - Math.atan2(-fwd.x, -fwd.z); const db = ((b * 180 / Math.PI) % 360 + 540) % 360 - 180;
      const de = (Math.atan2(d.y, Math.hypot(d.x, d.z)) - Math.atan2(fwd.y, Math.hypot(fwd.x, fwd.z))) * 180 / Math.PI; return { across: +db.toFixed(1), up: +de.toFixed(1), dist: +d.length().toFixed(3) }; };
    const lamby = app.root.findByName('vr-lamby'), line = app.root.findByName('vr-lamby-line');
    return { lambyFromView: ang(p.from), thingFromView: ang(p.to), lambyShown: !!lamby?.enabled, lineShown: !!line?.enabled };
  });
  report.outOfView = { pointing: b.pointing, geometry, frame: await shot('out_of_view_line_from_lamby'), draws: b.draws };
  check('OUT-OF-VIEW', 'the thing out of view: Lamby in view (≤ 28° across, ≤ 22° up or down) and the line drawn from him', !!b.pointing && !!geometry && geometry.lambyShown && geometry.lineShown
    && Math.abs(geometry.lambyFromView.across) <= 28 && Math.abs(geometry.lambyFromView.up) <= 22, geometry);
  check('NO-MOVE', 'the view not moved (the seat\'s pose and the comfort layer\'s cuts as before; no re-form running)', b.yaw === base.yaw && b.cuts === base.cuts && !b.xrBusy && !b.driven, { yaw: b.yaw, cuts: b.cuts, xrBusy: b.xrBusy });
  // the thing: where the line ends, against the glass's own point of the press (the plane's own columns; its logical pixels)
  const thing = await page.evaluate((era, rect) => {
    const name = era === '3' ? 'workstation' : 'monitor', size = era === '3' ? [676, 390] : [710, 384];
    const e = window.__app.root.findByName(`era3-device-${name}`); if (!e) return null;
    const m = e.getWorldTransform().data, u = (rect ? (rect.x + rect.w / 2) / size[0] : 0.5) - 0.5, v = (rect ? (rect.y + rect.h / 2) / size[1] : 0.5) - 0.5;
    return [m[12] + m[0] * u + m[8] * v, m[13] + m[1] * u + m[9] * v, m[14] + m[2] * u + m[10] * v];
  }, ERA, setup.rect);
  const miss = b.pointing && thing ? Math.hypot(b.pointing.to[0] - thing[0], b.pointing.to[1] - thing[1], b.pointing.to[2] - thing[2]) : null;
  report.outOfView.thing = { glassPoint: thing, lineEnd: b.pointing?.to ?? null, missCm: miss === null ? null : +(miss * 100).toFixed(2) };
  check('ENDS-ON-IT', 'the line ends on the thing (the press\'s point on the glass, ≤ 1 cm)', miss !== null && miss <= 0.01, report.outOfView.thing);
  // follow the line back: 10° a step (the head turning, as a visitor would follow it)
  const follow = [];
  const dir = away > 0 ? -1 : 1;
  for (let y = away; Math.abs(y) > 0.5; y += dir * 10) {
    const yy = Math.abs(y) < 10 ? 0 : y;
    await page.evaluate((v) => { window.__viewer.yaw = v; }, yy);
    await wait(250);
    const s = await snap();
    const f = ((Math.abs(away) - Math.abs(yy)) % 30 === 0 || yy === 0) ? await shot(`follow_${String(Math.round(Math.abs(yy))).padStart(3, '0')}`) : null;
    follow.push({ headYaw: yy, pointing: !!s.pointing, seen: s.pointing?.seen ?? null, draws: s.draws, yaw: s.yaw, cuts: s.cuts, frame: f });
    if (yy === 0) break;
  }
  await wait(1500);
  const end = await snap();
  report.follow = follow;
  report.after = { pointing: end.pointing, frame: await shot('thing_in_view_line_gone') };
  check('GONE', 'once the thing has been in view the line is taken down', !end.pointing, end.pointing);
  check('STILL', 'the seat never moved while he showed it', follow.every((s) => s.yaw === base.yaw && s.cuts === base.cuts) && end.yaw === base.yaw, follow.map((s) => [s.headYaw, s.yaw, s.cuts]));
  const draws = [b.draws, ...follow.map((s) => s.draws)].filter((x) => x !== null);
  report.draws = { max: Math.max(...draws), all: draws };
  check('DRAWS', 'draws per eye ≤ 75 with the line up', report.draws.max <= 75, report.draws);
  if (VIDEO) await lineVideo(call, away);
}
/** ⚑ S453c — the line as a short video, 30 a second, the app's clock stepped: the head turned away, the press (the line appears from
 *  Lamby round the view to the thing), a breath, then the head follows the line round to the thing at 30 °/s, and holds until the
 *  line goes (0.8 s after the thing is in front) and a breath after */
async function lineVideo(call, away) {
  await page.evaluate(() => { window.__app.timeScale = 0; });
  await page.evaluate((y) => { window.__viewer.yaw = y; window.__viewer.pitch = -4; }, away);
  for (let k = 0; k < 10; k++) await page.evaluate(() => window.__app.update(1 / 30));
  await raf();
  let n = 0;
  const step = async () => { await page.evaluate(() => window.__app.update(1 / 30)); await raf(); await grab(path.join(FRAMEDIR, `f${String(n++).padStart(5, '0')}.jpg`)); };
  for (let k = 0; k < 15; k++) await step();   // the head away, the room as it is
  await call();
  const shown = [];
  for (let k = 0; k < 45; k++) { await step(); if (k === 0) shown.push(await page.evaluate(() => window.__xrLayer.pointing)); }   // the line appears; a breath
  const dir = away > 0 ? -1 : 1, steps = Math.round(Math.abs(away) / 1);   // 1° a frame: 30 °/s
  for (let k = 1; k <= steps; k++) { await page.evaluate((v) => { window.__viewer.yaw = v; }, away + dir * k); await step(); }
  let goneAt = null;
  for (let k = 0; k < 120; k++) { await step(); const p = await page.evaluate(() => window.__xrLayer.pointing); if (!p && goneAt === null) goneAt = n; if (goneAt !== null && n - goneAt >= 30) break; }
  const mp4 = path.join(OUT, 'video', `${NAME}-line.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(FRAMEDIR, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
  report.lineVideo = { mp4, frames: n, lineAtPress: shown[0] ?? null, goneAtFrame: goneAt };
  check('LINE-VIDEO', 'the line appeared at the press and went once the thing was in front', !!shown[0] && goneAt !== null, report.lineVideo);
}
