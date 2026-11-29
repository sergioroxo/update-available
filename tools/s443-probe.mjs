#!/usr/bin/env node
/**
 * ⚑ S443 (UiB job 42 Part C) — SHEPHERD'S SESSION, SLOWER AND FULLER: PHOTOGRAPHED AND MEASURED.
 *
 *     node tools/s443-probe.mjs --port 5855 --run stills --look desktop|phone|xr --build before|after [--only c01,c02]
 *     node tools/s443-probe.mjs --port 5855 --run seq --look desktop|phone|xr --door here|vr --build <folder> [--only s20,s22]   # one visit, its stills in order
 *     node tools/s443-probe.mjs --port 5855 --run note --look desktop|phone|xr --build before|after   # the content note (the setup's window)
 *     node tools/s443-probe.mjs --port 5855 --run notexr --build <folder>    # the setup's content note in the headset (two eyes)
 *     node tools/s443-probe.mjs --port 5855 --run doors --look desktop|phone --build <folder>   # LambyOS Home's notice card; the short door's card
 *     node tools/s443-probe.mjs --port 5855 --run chips                      # (after) every chip at every beat files and moves on; 120 s waits; the count
 *     node tools/s443-probe.mjs --port 5855 --run times                      # (after) the session's first frame to its close, the notes, the booking
 *     node tools/s443-probe.mjs --port 5855 --run voice                      # (after) one voice at a time; each spoken line held for its clip + a breath
 *     node tools/s443-probe.mjs --port 5855 --run ring                       # (after) the ring absent in every frame before 9l
 *     node tools/s443-probe.mjs --port 5855 --run frame --build before|after # the headset (two eyes) at the session: draws per eye, frame cost
 *     node tools/s443-probe.mjs --port 5855 --run wear  --build before|after --look desktop|xr   # Join in VR: the headset to her face, no fade
 *
 * ⚑ S444a (UiB job 42, his Part C answers of 29 Nov) — ONE SESSION: the shorter cut with the Plan in the readback's place (9m and
 * `?session=short` are gone; the full session is kept in git at 2af7b0a9 as a research state), so `--cut` is gone too. The `seq`,
 * `doors` and `notexr` runs are S444a's: the stills of one visit in order, and the content note at each door.
 *
 * `?era=4`, Act III by its review jumps (a still is not a reachability claim: the walker proves the path), then the visitor's
 * own presses on the published rects (`__os.e4.pressBrowser` on the monitor; the glass's `visorHits` through `handleClick`), and
 * the fiction's own time run faster where a still waits on a long beat (`ff`: the app's own update loop in 0.1 s frames, nothing
 * skipped). The two-eye session mock is tools/s441-probe.mjs's (tools/s437-frame-probe.mjs's shape).
 *
 * Writes <out>/probes/s443-<run>-<…>.json and the stills to <out>/<build>/<look>/ (and the monitor itself at 2× to <out>/<build>/close/).
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const RUN = flag('run', 'stills');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const ONLY = flag('only', '') ? new Set(flag('only', '').split(',')) : null;
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S443'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const urlFor = () => `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 900000, args: ARGS });
const report = { run: RUN, look: LOOK, build: BUILD, at: new Date().toISOString(), checks: [], shots: [] };
const save = (name) => fs.writeFileSync(path.join(PROBES, name), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, unchanged) ───────────────────────────────────────────────
function xrTwoEyes(cfg) {
  window.__viewer = { x: 0, y: 1.2, z: 0, yaw: 0, pitch: 0 };
  window.__eyes = { outer: cfg.outer, total: 94, up: 47, down: 52, ipd: 0.064 };
  const rad = Math.PI / 180;
  const quatOf = (yaw, pitch) => {
    const cy = Math.cos(yaw * rad / 2), sy = Math.sin(yaw * rad / 2), cp = Math.cos(pitch * rad / 2), sp = Math.sin(pitch * rad / 2);
    return { x: cy * sp, y: sy * cp, z: -sy * sp, w: cy * cp };
  };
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
        const t0 = performance.now(); cb(t, frame); (window.__cbMs ??= []).push(performance.now() - t0);
        if (window.__dcOn && window.__app) { const a = window.__app, pl = a.root.findByName('xr-debug')?.render?.meshInstances?.[0]; (window.__dc ??= []).push(Math.round(a.stats.drawCalls.total / 2) - (pl?.visibleThisFrame ? 1 : 0)); }
        if (window.__grab && window.__eyeLayer) {
          const done = window.__grab; window.__grab = null;
          const gl = window.__app.graphicsDevice.gl, L = window.__eyeLayer, px = new Uint8Array(W * H * 4);
          const old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, L.framebuffer); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old);
          const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H);
          for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
          for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
          g.putImageData(img, 0, 0); done(c.toDataURL('image/png'));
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

// ── a page at Maya's seat, in a look ─────────────────────────────────────────────────────────────────────────────────────────────
async function openPage(look, { url = null } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument(() => {
    window.__sounds = [];
    const A = window.Audio;
    window.Audio = function (src) { const a = new A(src); const name = String(src || '').split('/').pop(); const play = a.play.bind(a);
      const rec = { name, t: performance.now(), dur: null };
      a.addEventListener('loadedmetadata', () => { rec.dur = a.duration; });
      a.play = () => { rec.t = performance.now(); window.__sounds.push(rec); return play(); }; return a; };
    window.Audio.prototype = A.prototype;
  });
  await page.goto(url ?? urlFor(), { waitUntil: 'load', timeout: 240000 });
  if (url) return { page, errors };
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose, { timeout: 240000 });
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
  await wait(4000);
  for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (look === 'xr') {
    await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
    await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
    await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -8 }); const d = window.__app.root.findByName('xr-debug'); if (d) d.enabled = false; window.__app.on('update', () => { const p = window.__app.root.findByName('xr-debug'); if (p) p.enabled = false; }); });
    await wait(1500);
  }
  return { page, errors };
}
const A = 'window.__os.e4.browser.acts';
const S = `${A}.screen`;
const SH = `${A}.shepherd`;
const HIT = (id) => `(window.__os.e4.browser.hits.some((h) => h.id === '${id}') || window.__os.e4.visorHits.some((h) => h.id === '${id}'))`;
const HITP = (prefix) => `(window.__os.e4.browser.hits.some((h) => h.id.startsWith('${prefix}')) || window.__os.e4.visorHits.some((h) => h.id.startsWith('${prefix}')))`;
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
/** a press on a published control: the monitor's rects, or the glass's (through the shell's own handleClick) */
const pressId = (page, id) => page.evaluate((id) => {
  const e4 = window.__os.e4, b = e4.browser;
  const h = b.hits.find((r) => r.id === id);
  if (h) return e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2);
  const v = e4.visorHits.find((r) => r.id === id);
  if (v) { e4.handleClick(v.x + v.w / 2, v.y + v.h / 2); return true; }
  return false;
}, id);
async function until(page, src, ms = 60000) { return page.waitForFunction(src, { timeout: ms, polling: 200 }).then(() => true).catch(() => false); }
async function untilFf(page, src, maxSec = 300, step = 2) {
  for (let t = 0; t < maxSec; t += step) { if (await page.evaluate(`!!(${src})`)) return true; await ff(page, step); await wait(30); }
  return page.evaluate(`!!(${src})`);
}
async function grabEyes(page) { return page.evaluate(() => new Promise((res) => { window.__grab = res; })); }
async function monitorClose(page) {
  return page.evaluate(() => {
    const sh = window.__os.e4, W = 710, H = 384;
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); x.scale(2, 2);
    sh.drawBrowser(x, W, H);
    return c.toDataURL('image/png');
  });
}
/** the glass itself (the headset's 512 × 384 surface) at 2×, when the session is on it */
async function glassClose(page) {
  return page.evaluate(() => {
    const sh = window.__os.e4.browser.acts.shepherd; if (!sh.on || sh.door !== 'vr') return null;
    const W = 512, H = 384, c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); x.scale(2, 2);
    sh.draw(x, { x: 0, y: 0, w: W, h: H }, null);
    return c.toDataURL('image/png');
  });
}
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
/** freeze the fiction's clock (the room and the acts stand still; a still is taken of exactly this state) */
const freeze = (page, on) => page.evaluate((on) => { window.__app.timeScale = on ? 0 : 1; }, on);

// ── THE SHOTS ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// [name, jump, steps, looks?]: steps are ['until', src, ms] · ['ff', src, maxSec, step] · ['press', id] · ['wait', ms] · ['tick', sec]
//   · ['wear', sec] (the headset pressed — the shell's one touch — then the fiction's clock run `sec` and frozen: mid-journey)
const LOOKS_ALL = ['desktop', 'phone', 'xr'];
const BEFORE = [
  ['c01-doors', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['wait', 600]]],
  ['c02-title', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.on && ${SH}.intro`, 20, 0.1], ['tick', 1.6]]],
  ['c03-hello', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.line.startsWith('Hello')`, 40, 0.2], ['tick', 0.6]]],
  ['c04-underneath', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.line.includes('underneath')`, 60, 0.2], ['tick', 0.6]]],
  ['c05-mum', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.line.includes('mum')`, 60, 0.2], ['tick', 0.6]]],
  ['c06-photos', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.photos === 1`, 90, 0.2], ['tick', 1.6]]],
  ['c07-altering', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.photos === 2 && ${SH}.becoming >= 45`, 120, 0.2]]],
  ['c08-notes', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.notes.length >= 2`, 120, 0.2], ['tick', 0.4]]],
  ['c09-booked', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.booked && ${SH}.becoming >= 99`, 150, 0.2], ['tick', 0.8]]],
  ['c10-junie', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.junie.length > 0`, 200, 0.2], ['tick', 1.0]]],
  // the VR door
  ['v01-headset-lit', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2]], ['desktop', 'xr']],
  ['v02-wear-a', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 0.2]], ['desktop', 'xr']],
  ['v03-wear-b', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 0.4]], ['desktop', 'xr']],
  ['v04-hello', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['ff', `${SH}.line.startsWith('Hello')`, 40, 0.2], ['tick', 0.6]], ['desktop', 'xr']],
  ['v05-altering', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['ff', `${SH}.photos === 2 && ${SH}.becoming >= 45`, 120, 0.2]], ['desktop', 'xr']],
  ['v06-booked', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['ff', `${SH}.booked && ${SH}.becoming >= 99`, 150, 0.2], ['tick', 0.8]], ['desktop', 'xr']]
];
// (after: her press moves it on — `answer` presses her answer `k` (0: the first) whenever a card waits, until the state comes)
const H = (cond) => [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['answer', cond, 400, 0]];
const V = (cond) => [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['answer', cond, 400, 0]];
const CARD = (beat, kind = 'ask') => `${SH}.beatId === '${beat}' && ${SH}.card?.kind === '${kind}' && ${SH}.pressed < 0`;
const AFTER = [
  ['a02-title', 'e4Act3', [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['ff', `${SH}.on && ${SH}.intro`, 20, 0.1], ['tick', 1.6]]],
  ['a03-hello', 'e4Act3', H(`${SH}.line.startsWith('Hello')`).concat([['tick', 0.6]])],
  ['a04-checkin', 'e4Act3', H(CARD('9b')).concat([['tick', 0.3]])],
  ['a05-agreement', 'e4Act3', H(`${SH}.beatId.startsWith('9c') && ${SH}.card?.kind === 'agree'`).concat([['tick', 0.3]])],
  ['a06-agreement-no', 'e4Act3', H(`${SH}.beatId.startsWith('9c') && ${SH}.card?.kind === 'agree'`).concat([['ff', HIT('a3-ans:1'), 5, 0.1], ['press', 'a3-ans:1'], ['ff', `${SH}.line.startsWith("You're here")`, 20, 0.2], ['tick', 0.6]])],
  ['a07-underneath', 'e4Act3', H(`${SH}.line.includes('underneath')`).concat([['tick', 0.6]])],
  ['a08-when', 'e4Act3', H(`${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask' && ${SH}.pressed < 0`).concat([['tick', 0.3]])],
  ['a08b-when-pressed', 'e4Act3', H(`${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask' && ${SH}.pressed < 0`).concat([['ff', HIT('a3-ans:2'), 5, 0.1], ['press', 'a3-ans:2'], ['tick', 0.2]])],
  ['a10-underneath-q', 'e4Act3', H(CARD('9g')).concat([['tick', 0.3]])],
  ['a11-justgay', 'e4Act3', H(CARD('9i')).concat([['tick', 0.3]])],
  ['a12-mum', 'e4Act3', H(CARD('9j')).concat([['tick', 0.3]])],
  ['a13-body', 'e4Act3', H(CARD('9k')).concat([['tick', 0.3]])],
  ['a14-photos', 'e4Act3', H(`${SH}.photos === 1 && !${SH}.view`).concat([['tick', 1.8]])],
  ['a15-photo1', 'e4Act3', H(`!!${SH}.view && ${SH}.card?.kind === 'ask' && !${SH}.view.last && ${SH}.view.variant === 2`).concat([['tick', 0.3]])],
  ['a16-photo2', 'e4Act3', H(`!!${SH}.view && ${SH}.card?.kind === 'ask' && ${SH}.view.variant === 0`).concat([['tick', 0.3]]), ['desktop']],
  ['a17-photo3', 'e4Act3', H(`!!${SH}.view && ${SH}.card?.kind === 'ask' && ${SH}.view.last`).concat([['tick', 0.3]])],
  ['a18-edit-flag', 'e4Act3', H(`${SH}.photos === 2 && ${SH}.line.includes('distraction')`).concat([['tick', 1.4]])],
  ['a19-edit-hair', 'e4Act3', H(`${SH}.photos === 2 && ${SH}.line.includes('simpler')`).concat([['tick', 0.4]])],
  ['a20-edit-99', 'e4Act3', H(`${SH}.photos === 2 && ${SH}.becoming >= 99 && !${SH}.line`).concat([['tick', 0.6]])],
  // ⚑ S444a — the Plan follows the photographs directly (no readback): its line over the picture at 99, then its card
  ['a21-plan-line', 'e4Act3', H(`${SH}.line.startsWith('Before Monday')`).concat([['tick', 0.6]])],
  ['a22-plan', 'e4Act3', H(CARD('9n', 'plan')).concat([['tick', 0.3]])],
  ['a22b-plan-no', 'e4Act3', H(CARD('9n', 'plan')).concat([['ff', HIT('a3-ans:1'), 5, 0.1], ['press', 'a3-ans:1'], ['ff', `${SH}.line.startsWith("I'll keep")`, 20, 0.2], ['tick', 0.6]])],
  ['a23-goodbye', 'e4Act3', H(`${SH}.line.startsWith("That's all")`).concat([['tick', 0.6]])],
  ['a24-closed', 'e4Act3', H(`!!${SH}.closed && ${SH}.notes.length === 0`).concat([['tick', 0.4]])],
  ['a25-note1', 'e4Act3', H(`${SH}.notes.length === 1`).concat([['tick', 0.6]])],
  ['a26-booked', 'e4Act3', H(`${SH}.booked`).concat([['tick', 0.8]])],
  ['a27-junie', 'e4Act3', H(`!!${SH}.msg`).concat([['tick', 1.0]])],   // ⚑ S444a — Junie's message is `msg` since S444 (was `junie`)
  // the VR door: the headset comes to her face (no fade), then the session on the glass
  ['v01-headset-lit', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2]], ['desktop', 'xr']],
  ['v02-journey-a', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 0.2]], ['desktop', 'xr']],
  ['v03-journey-b', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 0.5]], ['desktop', 'xr']],
  ['v04-journey-c', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 0.8]], ['desktop', 'xr']],
  ['v05-hello', 'e4Act3', V(`${SH}.line.startsWith('Hello')`).concat([['tick', 0.6]]), ['desktop', 'xr']],
  ['v06-when', 'e4Act3', V(`${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask' && ${SH}.pressed < 0`).concat([['tick', 0.3]]), ['desktop', 'xr']],
  ['v07-photo1', 'e4Act3', V(`!!${SH}.view && ${SH}.card?.kind === 'ask' && ${SH}.view.variant === 2`).concat([['tick', 0.3]]), ['desktop', 'xr']],
  ['v08-edit-99', 'e4Act3', V(`${SH}.photos === 2 && ${SH}.becoming >= 99 && !${SH}.line`).concat([['tick', 0.6]]), ['desktop', 'xr']],
  ['v09-plan-line', 'e4Act3', V(`${SH}.line.startsWith('Before Monday')`).concat([['tick', 0.6]]), ['desktop', 'xr']],
  ['v09b-plan', 'e4Act3', V(CARD('9n', 'plan')).concat([['tick', 0.3]]), ['desktop', 'xr']],
  ['v10-booked', 'e4Act3', V(`${SH}.booked`).concat([['tick', 0.8]]), ['desktop', 'xr']]
];

async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'thaw') { await freeze(page, false); continue; }
    if (kind === 'wear') {
      // the shell's one touch (what a press on the headset, the guide's offer and the frame's call all do), then the clock frozen
      // `a` seconds into the journey: a still of the device on its way to her face
      await freeze(page, true);
      await page.evaluate(() => window.__os.e4.wear());
      await ff(page, a);
      await wait(400);
      log.push(`wear +${a}s`);
      continue;
    }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'answer') {
      // her press moves it on: whenever a card waits for her, her answer `st` (or the last there is) is pressed; else time runs
      let pressed = 0, ok = false;
      for (let t = 0; t < (ms ?? 300); t += 0.25) {
        if (await page.evaluate(`!!(${a})`)) { ok = true; break; }
        const n = await page.evaluate(() => { const sh = window.__os.e4.browser.acts.shepherd; return sh.card?.chips?.length && sh.pressed < 0 ? sh.card.chips.length : 0; });
        if (n) { await pressId(page, `a3-ans:${Math.min(st ?? 0, n - 1)}`); pressed++; await ff(page, 0.1); continue; }
        await ff(page, 0.25);
      }
      log.push(`answer-until ${a.slice(0, 60)}: ${ok} (${pressed} answers)`);
      continue;
    }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120, st ?? 2); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
    const ok = await until(page, a, ms ?? 60000);
    log.push(`until ${a.slice(0, 80)}: ${ok}`);
  }
}

if (RUN === 'stills') {
  const list = (BUILD === 'before' ? BEFORE : AFTER).filter(([n, , , looks]) => (!ONLY || ONLY.has(n)) && (looks ?? LOOKS_ALL).includes(LOOK));
  const sub = BUILD;
  const dir = path.join(OUT, sub, LOOK), close = path.join(OUT, sub, 'close');
  for (const [name, jump, steps] of list) {
    const { page, errors } = await openPage(LOOK);
    const log = [];
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await runSteps(page, steps, log);
    await freeze(page, true);
    let draws = null;
    if (LOOK === 'xr') {
      await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
      await wait(700);
      draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
      png(path.join(dir, `${name}_xr_${sub}.png`), await grabEyes(page));
    } else {
      await wait(500);
      draws = await page.evaluate(() => window.__drawCalls ?? null);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}_${LOOK}_${sub}.png`) });
    }
    if (LOOK === 'desktop') {
      png(path.join(close, `${name}_monitor_${sub}.png`), await monitorClose(page));
      const g = await glassClose(page); if (g) png(path.join(close, `${name}_glass_${sub}.png`), g);
    }
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts, sh = a.shepherd; return { beat: a.beat, on: sh.on, door: sh.door, line: sh.line, photos: sh.photos, becoming: sh.becoming,
      hits: window.__os.e4.browser.hits.map((h) => h.id).slice(0, 30), visor: window.__os.e4.visorHits.map((h) => h.id), stage: window.__os.e4.stage }; });
    report.shots.push({ name, jump, draws, log, ...st, errors: errors.slice(0, 4) });
    console.log(`${name} (${jump}) draws ${draws} beat ${st.beat} stage ${st.stage} line "${st.line}" · ${log.join(' · ')} · errors ${errors.length}`);
    await page.close();
    save(`s443-stills-${sub}-${LOOK}.json`);
  }
}

// ── NOTE: the content note at the entrance (the setup's own window) ─────────────────────────────────────────────────────────────────
if (RUN === 'note') {
  const sub = BUILD;
  const { page, errors } = await openPage(LOOK, { url: `http://127.0.0.1:${PORT}/?reinterp=1&debug=1&setup=1&home=0&kiosk=0&descent=0` });
  await page.waitForFunction(() => window.__os?.setup, { timeout: 120000 });
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
  const pressS = async (id) => {
    await page.waitForFunction((id) => window.__os.setup?.hits.some((h) => h.id === id), { timeout: 20000 }, id);
    await page.evaluate((id) => { const h = window.__os.setup.hits.find((h) => h.id === id); window.__os.handleClick(h.x + h.w / 2, h.y + h.h / 2); }, id);
    await wait(150);
  };
  await page.waitForFunction(() => window.__os.setup.stage === 'balloon-1', { timeout: 60000 });
  // the greeting's second answer goes straight to the note (setup.ts: greet, n === 1 → the note), which opens after its 0.8 s
  await pressS('setup-choice-1');
  const ok = await page.waitForFunction(() => window.__os.setup.stage === 'note', { timeout: 20000 }).then(() => true).catch(() => false);
  await wait(800);
  const dir = path.join(OUT, sub, LOOK);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `n01-content-note_${LOOK}_${sub}.png`) });
  const canvas = await page.evaluate(() => window.__os.canvas.toDataURL('image/png'));
  png(path.join(OUT, sub, 'close', `n01-content-note_canvas_${LOOK}_${sub}.png`), canvas);
  report.note = { reached: ok, errors };
  console.log(`content note (${LOOK}, ${sub}): reached ${ok}, errors ${errors.length}`);
  save(`s443-note-${sub}-${LOOK}.json`);
}

// ── THE SESSION DRIVEN (chips, wait, ring, voice, times) ───────────────────────────────────────────────────────────────────────────
// The fiction's clock is frozen (the app's own frames add nothing) and run only by `ff` in 0.1 s frames, so every time below is the
// session's own clock (acts.t). Her answers are pressed on the published rects, the visitor's way (pressId → pressBrowser).
const INSTR = () => {
  const a = window.__os.e4.browser.acts, sh = a.shepherd, scr = a.screen;
  const R = window.__s443 = { draws: [], speaks: [], last: null };
  const d0 = sh.draw.bind(sh);
  sh.draw = (ctx, r, publish) => { d0(ctx, r, publish); const k = `${sh.beatId}|${sh.ringDrawn}|${sh.show}|${sh.photos}`; if (k !== R.last) { R.last = k; R.draws.push({ t: +a.t.toFixed(2), beat: sh.beatId, ring: sh.ringDrawn, show: sh.show, photos: sh.photos }); } };
  const s0 = scr.speak.bind(scr);
  scr.speak = (audio, seconds, force) => { const n = s0(audio, seconds, force); R.speaks.push({ t: +a.t.toFixed(2), audio, seconds, played: n }); return n; };
};
const SNAP = () => {
  const b = window.__os.e4.browser, a = b.acts, sh = a.shepherd;
  const card = sh.card ? { kind: sh.card.kind, text: sh.card.text ?? sh.card.title ?? '', count: sh.card.count ?? '', chips: (sh.card.chips ?? []).map((c) => c.label), rows: (sh.card.rows ?? []).slice() } : null;
  return { t: +a.t.toFixed(2), beat: a.beat, id: sh.beatId, on: sh.on, intro: sh.intro, line: sh.line, speaking: sh.speaking, card, pressed: sh.pressed, kept: sh.kept.length,
    keptLast: sh.kept.slice(-1)[0] ?? null, photos: sh.photos, view: sh.view ? sh.view.file : null, photoAt: sh.photoAt, show: sh.show, notes: sh.notes.length, booked: sh.booked,
    closed: !!sh.closed, junie: sh.msg ? 1 : 0, version: sh.version, ledger: window.__ledger().e4Space.length,
    q: window.__ledger().e4Space.filter((e) => e.id.startsWith('a3:q:')).length, summary: window.__ledger().e4Space.some((e) => e.id === 'a3:summary'), hits: b.hits.filter((h) => h.id.startsWith('a3-ans:')).map((h) => h.id),
    visor: window.__os.e4.visorHits.filter((h) => h.id.startsWith('a3-ans:')).map((h) => h.id), floor: a.floor, felt: a.feltNow };
};
const stillOf = (x) => JSON.stringify({ t: 0, id: x.id, line: x.line, card: x.card, pressed: x.pressed, kept: x.kept, photos: x.photos, view: x.view, photoAt: x.photoAt, show: x.show, notes: x.notes, booked: x.booked, closed: x.closed, version: x.version, ledger: x.ledger });
const readHoldOf = (text) => { const n = String(text).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; return n ? 2 + 0.4 * n : 0; };
/**
 * run the session from the doors (Join here, or Join in VR with the headset put on) to `stop`; at each card with her answers:
 * `wait120` (snapshot, 120 s of the fiction, snapshot: nothing may move), `read` (a reader reads the card at the reading rule's pace
 * before she presses), then her answer `pick(card)` pressed; after each press, whether the session took its note and moved on.
 */
async function drive(page, { door = 'here', pick = () => 0, wait120 = false, read = false, stop = (s) => s.booked && s.id === '9p', maxSec = 2400 } = {}) {
  await page.evaluate(() => window.__os.debugJump('e4Act3'));
  await untilFf(page, HIT(door === 'vr' ? 'a3-vr' : 'a3-here'), 60, 0.5);
  await page.evaluate(INSTR);
  await freeze(page, true);
  await pressId(page, door === 'vr' ? 'a3-vr' : 'a3-here');
  if (door === 'vr') { await untilFf(page, 'window.__os.e4.deviceReady', 20, 0.1); await page.evaluate(() => window.__os.e4.wear()); }
  const tl = [], presses = [], waits = [];
  let prev = null, t0 = null, cards = 0;
  for (let n = 0; n < maxSec * 10; n++) {
    const st = await page.evaluate(SNAP);
    if (st.on && t0 === null) t0 = st.t;
    if (!prev || st.id !== prev.id || st.line !== prev.line || JSON.stringify(st.card) !== JSON.stringify(prev.card) || st.notes !== prev.notes || st.booked !== prev.booked || st.closed !== prev.closed || st.view !== prev.view || st.show !== prev.show)
      tl.push({ t: st.t, id: st.id, line: st.line, speaking: st.speaking, card: st.card ? `${st.card.kind}: ${st.card.text}` : null, notes: st.notes, booked: st.booked, closed: st.closed, view: st.view, show: st.show, ledger: st.ledger, kept: st.kept, q: st.q, summary: st.summary });
    prev = st;
    if (stop(st)) break;
    const ids = door === 'vr' ? st.visor : st.hits;
    if (st.card?.chips?.length && st.pressed < 0 && ids.length === st.card.chips.length) {
      cards++;
      if (wait120) {
        const a = await page.evaluate(SNAP);
        await ff(page, 120);
        const b = await page.evaluate(SNAP);
        waits.push({ id: st.id, card: st.card.text, still: stillOf(a) === stillOf(b), before: a.t, after: b.t });
      }
      if (read) await ff(page, readHoldOf([st.card.text, ...st.card.rows, ...st.card.chips].join(' ')));
      const i = Math.min(pick(st.card, cards), st.card.chips.length - 1);
      const before = await page.evaluate(SNAP);
      await pressId(page, `a3-ans:${i}`);
      await ff(page, 0.1);
      const mid = await page.evaluate(SNAP);
      // it moves on: the card goes and something new comes (a line, a card, a picture) within 60 s of the fiction
      let moved = null;
      for (let s2 = 0; s2 < 600; s2++) {
        const x = await page.evaluate(SNAP);
        if (!x.card || x.card.text !== st.card.text) { moved = +(x.t - mid.t).toFixed(1); break; }
        await ff(page, 0.1);
      }
      presses.push({ id: st.id, kind: st.card.kind, question: st.card.text, count: st.card.count, chips: st.card.chips, pressed: st.card.chips[i], index: i,
        taken: mid.kept === before.kept + 1 && mid.keptLast?.said === st.card.chips[i], note: mid.keptLast, movedAfter: moved, at: +(before.t - (t0 ?? 0)).toFixed(1) });
      continue;
    }
    await ff(page, 0.1);
  }
  const end = await page.evaluate(SNAP);
  const R = await page.evaluate(() => window.__s443);
  const ledger = await page.evaluate(() => window.__ledger().e4Space.filter((e) => e.id.startsWith('a3:')).map((e) => `${e.id} · ${e.witness}`));
  return { tl, presses, waits, t0, end, draws: R.draws, speaks: R.speaks, ledger };
}

if (RUN === 'chips') {
  const out = {};
  for (const k of [0, 1, 2]) {
    const { page, errors } = await openPage('desktop');
    const r = await drive(page, { pick: () => k, wait120: k === 0 });
    out[`answer${k}`] = { presses: r.presses, waits: r.waits, ledger: r.ledger, tl: r.tl, kept: await page.evaluate(() => window.__os.e4.browser.acts.shepherd.kept), errors };
    console.log(`\n— her answer ${k} at every card —`);
    for (const p2 of r.presses) console.log(`  ${p2.id.padEnd(6)} ${p2.kind.padEnd(6)} "${p2.pressed}" of [${p2.chips.join(' | ')}] → taken ${p2.taken} (${p2.note?.finding ?? ''}), moved on after ${p2.movedAfter} s`);
    if (k === 0) for (const w of r.waits) console.log(`  wait 120 s at ${w.id} "${w.card.slice(0, 50)}": ${w.still ? 'nothing moved' : 'MOVED'}`);
    await page.close();
  }
  report.chips = out;
  // every chip at every card pressed in one of the three runs?
  const seen = new Map();
  for (const k of [0, 1, 2]) for (const p2 of out[`answer${k}`].presses) { const key = `${p2.id}|${p2.question}`; if (!seen.has(key)) seen.set(key, { chips: p2.chips, pressed: new Set() }); seen.get(key).pressed.add(p2.pressed); }
  const all = [...seen.entries()].map(([key, v]) => ({ card: key, chips: v.chips.length, pressed: v.pressed.size, every: v.pressed.size === v.chips.length }));
  report.enumeration = all;
  const presses = [0, 1, 2].flatMap((k) => out[`answer${k}`].presses);
  check('every-chip', `every answer at every card was pressed in one of the three runs (${all.length} cards, ${all.reduce((n, x) => n + x.chips, 0)} answers)`, all.every((x) => x.every), all.filter((x) => !x.every));
  check('filed', `every press was taken down at once (${presses.length} presses, refusals included)`, presses.every((p2) => p2.taken), presses.filter((p2) => !p2.taken).map((p2) => `${p2.id}:${p2.pressed}`));
  check('moves-on', 'every press moved it on (the card went and the next thing came)', presses.every((p2) => p2.movedAfter !== null), presses.filter((p2) => p2.movedAfter === null).map((p2) => p2.id));
  const ref = presses.filter((p2) => /^(?:I'm Maya\.|I don't want to answer that\.|I'd rather not\.?|I'd rather not say\.|I didn't agree to this\.|No\.)$/.test(p2.pressed));
  check('refusals', `her refusals are filed and move it on too (${ref.length} refusal presses)`, ref.length > 0 && ref.every((p2) => p2.taken && p2.movedAfter !== null), ref.map((p2) => `${p2.id}:${p2.pressed}`));
  const w = out.answer0.waits;
  check('wait-120', `at every card (${w.length}), 120 s of the fiction without her press: nothing moves (the surface's version, its line, card, notes, record)`, w.length > 0 && w.every((x) => x.still), w.filter((x) => !x.still).map((x) => x.id));
  for (const k of [0, 1, 2]) {
    const L = out[`answer${k}`].ledger, kept = out[`answer${k}`].kept, tl = out[`answer${k}`].tl;
    // ⚑ S444a — the notes reach her file AT THE CLOSE (no readback now): none on the record before it, all of them with it, and the
    //   machine's own line, the summary shared with HEDGE™, on the record at the close
    const before = tl.filter((e) => !e.closed), first = tl.find((e) => e.closed);
    check(`record-${k}`, `run ${k}: every note the session took reached her file at the close (${kept.length} answers, ${L.filter((x) => x.startsWith('a3:q:')).length} on the record; none before the close, ${first?.q ?? '?'} with it)`,
      kept.length > 0 && kept.every((x) => L.some((l) => l.startsWith(x.id + ' '))) && before.every((e) => e.q === 0 && !e.summary) && first?.q === kept.length && first?.summary === true);
  }
  // ⚑ S444a — the card's count counts this session's questions ("1 of 9" … "9 of 9", never the agreement or the plan), and the Plan
  //   follows the photographs directly (no readback in between)
  for (const k of [0, 1, 2]) {
    const asks = out[`answer${k}`].presses.filter((p2) => p2.kind === 'ask'), N = asks.length;
    const counts = asks.map((p2) => p2.count), want = asks.map((_, i) => `${i + 1} of ${N}`);
    check(`count-${k}`, `run ${k}: the card counts this session's questions in order (${counts.join(', ')})`, N === 9 && counts.join('|') === want.join('|'));
    const kinds = out[`answer${k}`].presses.map((p2) => `${p2.id}:${p2.kind}`), i9l = kinds.map((x) => x.startsWith('9l:')).lastIndexOf(true);
    check(`plan-after-photos-${k}`, `run ${k}: the Plan is the next card after the last photograph (${kinds.slice(i9l, i9l + 2).join(' → ')}); no readback`, kinds[i9l + 1] === '9n:plan' && !kinds.some((x) => x.endsWith(':readback')));
  }
  const order = [...new Set(out.answer0.tl.map((e) => e.id).filter(Boolean))];
  report.order = order;
  check('order', `the one session's order: ${order.join(', ')}`, order.join(',') === '9b,9c+9d,9e+9f,9g,9i,9j,9k,9l,9n,close,9o,9p');
  save('s443-chips.json');
}

if (RUN === 'ring' || RUN === 'voice' || RUN === 'times') {
  const doors = RUN === 'ring' ? ['here', 'vr'] : ['here'];
  for (const door of doors) {
    const { page, errors } = await openPage('desktop');
    const r = await drive(page, { door, read: RUN === 'times', stop: (s) => s.junie > 0 });
    const order = (await page.evaluate(() => window.__s443)).draws;
    if (RUN === 'ring') {
      const i9l = r.draws.findIndex((d) => d.beat === '9l');
      const before = i9l < 0 ? r.draws : r.draws.slice(0, i9l);
      const firstRing = r.draws.find((d) => d.ring);
      report[`ring_${door}`] = { draws: r.draws.length, firstRing, before: before.length, beatsBefore: [...new Set(before.map((d) => d.beat))] };
      check(`ring-${door}`, `(${door}) the ring is in no picture of the session before 9l (${before.length} distinct pictures, beats ${[...new Set(before.map((d) => d.beat))].join(' ')})`, before.length > 0 && before.every((d) => !d.ring), before.filter((d) => d.ring));
      check(`show-${door}`, `(${door}) nor the show's ticker before 9l; the ring first comes at ${firstRing ? `${firstRing.beat}, ${firstRing.t} s` : 'never'}`, before.every((d) => !d.show) && firstRing?.beat === '9l');
    }
    if (RUN === 'voice') {
      // each spoken line: from when its words came to when the next thing came (line, card, picture); its clip's real length
      const durs = await page.evaluate(() => Object.fromEntries((window.__sounds ?? []).filter((x) => x.dur).map((x) => [x.name, +x.dur.toFixed(2)])));
      const lines = [];
      for (let i = 0; i < r.tl.length; i++) {
        const e = r.tl[i];
        if (!e.line) continue;
        const prev = r.tl[i - 1];
        if (prev && prev.line === e.line) continue;
        const next = r.tl.slice(i + 1).find((x) => x.line !== e.line || x.card !== e.card);
        const sp = r.speaks.find((x) => Math.abs(x.t - e.t) < 0.05 && x.played);
        lines.push({ at: e.t, line: e.line, held: next ? +(next.t - e.t).toFixed(2) : null, clip: sp?.audio ?? null, clipSeconds: sp ? (durs[sp.audio] ?? sp.seconds) : null });
      }
      // overlaps: a card or a note while a line is up; two lines at once cannot happen (one band), so: no line changes while a clip still plays
      const overlap = lines.filter((l) => l.clip && l.held !== null && l.held < l.clipSeconds + 0.5);
      const notesDuring = r.tl.filter((e) => e.notes > 0 && !e.closed);
      report.voice = { lines, speaks: r.speaks, durations: durs, overlap, notesBeforeClose: notesDuring };
      for (const l of lines) console.log(`  ${String(l.at).padStart(6)} s  held ${String(l.held).padStart(5)} s  ${l.clip ? `clip ${l.clip} ${l.clipSeconds} s` : 'written only'} · ${l.line}`);
      check('one-voice', `every spoken line is held for its clip's real length and a breath (${lines.filter((l) => l.clip).length} spoken lines; ${lines.length} lines in all, one at a time)`, overlap.length === 0, overlap);
      check('notes-after-close', `the "Sent as Maya" notes come only after the session has closed, one at a time`, notesDuring.length === 0 && r.tl.filter((e) => e.notes > 0).map((e) => e.notes).every((n, i, a) => i === 0 || n - a[i - 1] <= 1));
      const floorOff = await page.evaluate(() => window.__os.e4.browser.acts.floor);
      report.voice.floorAfter = floorOff;
    }
    if (RUN === 'times') {
      const T = r.tl, t0 = r.t0;
      const at = (pred) => { const e = T.find(pred); return e ? +(e.t - t0).toFixed(1) : null; };
      report.times = {
        reader: true,
        firstFrame: 0, closed: at((e) => e.closed), notes: T.filter((e) => e.notes > 0 && (T[T.indexOf(e) - 1]?.notes ?? 0) < e.notes).map((e) => ({ n: e.notes, at: +(e.t - t0).toFixed(1) })),
        booked: at((e) => e.booked), friends: at((e) => e.id === '9p' && false) ?? +(r.end.t - t0).toFixed(1),
        beats: [...new Set(T.map((e) => e.id))].map((id) => ({ id, at: at((e) => e.id === id) })), presses: r.presses.length
      };
      console.log(`times (a reader who reads each card before pressing): closed ${report.times.closed} s, booked ${report.times.booked} s; notes ${JSON.stringify(report.times.notes)}`);
      // and a visitor who answers at once (the floor)
      await page.close();
      const p2 = await openPage('desktop');
      const r2 = await drive(p2.page, { door, read: false, stop: (s) => s.junie > 0 });
      const at2 = (pred) => { const e = r2.tl.find(pred); return e ? +(e.t - r2.t0).toFixed(1) : null; };
      report.times.atOnce = { closed: at2((e) => e.closed), booked: at2((e) => e.booked), notes: r2.tl.filter((e, i) => e.notes > (r2.tl[i - 1]?.notes ?? 0)).map((e) => ({ n: e.notes, at: +(e.t - r2.t0).toFixed(1) })) };
      console.log(`times (answering at once): closed ${report.times.atOnce.closed} s, booked ${report.times.atOnce.booked} s`);
      report.times.timeline = T.map((e) => ({ t: +(e.t - t0).toFixed(1), id: e.id, line: e.line, card: e.card }));
      await p2.page.close();
      save('s443-times.json');
      continue;
    }
    report.errors = errors;
    await page.close();
  }
  if (RUN !== 'times') save(`s443-${RUN}.json`);
}

// ── WEAR: Join in VR — the headset itself to her face from where it lies, no fade; and back down when the session dies in it ──────
const WEARSNAP = () => {
  const app = window.__app, root = app.root, e4 = window.__os.e4;
  const m = root.findByName('e_headset');
  let cam = null; root.forEach((n) => { if (n.camera && n.enabled) cam = n; });
  const head = window.__xrComfort && app.xr?.active ? null : cam;
  let v = null; root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; });
  const mis = []; m?.forEach((n) => { if (n.render) mis.push(...n.render.meshInstances); });
  const box = mis.length ? mis.reduce((b, mi) => { const a = mi.aabb; const mn = a.getMin(), mx = a.getMax(); return { min: [Math.min(b.min[0], mn.x), Math.min(b.min[1], mn.y), Math.min(b.min[2], mn.z)], max: [Math.max(b.max[0], mx.x), Math.max(b.max[1], mx.y), Math.max(b.max[2], mx.z)] }; }, { min: [9, 9, 9], max: [-9, -9, -9] }) : null;
  const c = box ? box.min.map((x, i) => (x + box.max[i]) / 2) : null;
  // the eye in the room's own coordinates (the visor is placed from it)
  const eyeE = window.__era3Devices?.eye?.() ?? null;
  // in a headset the tracked camera is in the headset's own space; the room (and the headset prop) in the room's: its logical eye
  const eye = cam ? (app.xr?.active && window.__xrComfort?.logicalPoint ? window.__xrComfort.logicalPoint(cam.getPosition().clone()) : cam.getPosition()) : null;
  const opacities = [...new Set(mis.map((mi) => `${mi.material?.opacity ?? 1}/${mi.material?.blendType ?? 0}`))];
  return { worn: e4.worn, stage: e4.stage, model: m ? { enabled: m.enabled, pos: m.getPosition().toArray().map((x) => +x.toFixed(3)), centre: c?.map((x) => +x.toFixed(3)) ?? null } : null,
    glass: v ? { enabled: v.enabled, pos: v.getPosition().toArray().map((x) => +x.toFixed(3)) } : null,
    eye: eye ? eye.toArray().map((x) => +x.toFixed(3)) : null, opacities, session: window.__os.e4.browser.acts.shepherd.on };
};
if (RUN === 'wear') {
  const { page, errors } = await openPage(LOOK);
  await page.evaluate(() => window.__os.debugJump('e4Act3'));
  await untilFf(page, HIT('a3-vr'), 60, 0.5);
  await pressId(page, 'a3-vr');
  await untilFf(page, 'window.__os.e4.deviceReady', 20, 0.1);
  await ff(page, 1.2);
  await freeze(page, true);
  const rest = await page.evaluate(WEARSNAP);
  // the one touch (what a press on it, the guide's offer and the frame's call do: the real presses are proved by --run pressxr and
  // tools/s442-desk-probe.mjs --run press); then the fiction's clock in 1/60 s frames
  await page.evaluate(() => window.__os.e4.wear());
  const up = [];
  for (let i = 0; i < 80; i++) { await page.evaluate(() => window.__app.update(1 / 60)); up.push({ f: i + 1, ...(await page.evaluate(WEARSNAP)) }); }
  const dist = (a, b) => (a && b ? +Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]).toFixed(3) : null);
  const travel = up.filter((x) => x.model?.enabled);
  const firstGlass = up.find((x) => x.glass?.enabled);
  const lastModel = travel.slice(-1)[0];
  const ds = travel.map((x) => dist(x.model.centre, x.eye));
  const monotonic = ds.every((d, i) => i === 0 || d <= ds[i - 1] + 0.002);
  report.wear = { look: LOOK, rest, up: up.filter((_, i) => i % 6 === 0 || i < 3), arrivalFrame: firstGlass?.f ?? null, travelFrames: travel.length, distances: ds,
    endDistance: lastModel ? dist(lastModel.model.centre, lastModel.eye) : null, opacities: [...new Set(up.flatMap((x) => x.opacities))] };
  console.log(`rest: model at ${JSON.stringify(rest.model?.pos)} (centre ${JSON.stringify(rest.model?.centre)}), ${dist(rest.model?.centre, rest.eye)} m from the eye; glass on: ${rest.glass?.enabled}`);
  console.log(`journey: ${travel.length} frames with the model on its way; the glass first on at frame ${firstGlass?.f} (${((firstGlass?.f ?? 0) / 60).toFixed(2)} s); distance ${ds[0]} → ${ds.slice(-1)[0]} m; worn ${up.slice(-1)[0].worn}; materials ${report.wear.opacities.join(', ')}`);
  check('wear-from-desk', 'it starts where it lies: the model on the desk at its nudged place (5.35, 0.76, 0.26)', rest.model && Math.abs(rest.model.pos[0] - 5.35) < 0.01 && Math.abs(rest.model.pos[2] - 0.26) < 0.01, rest.model?.pos);
  check('wear-travels', 'the headset itself travels to her face: visible on every frame of the journey, nearer the eye every frame', travel.length >= 30 && monotonic && travel[0].model.enabled, { frames: travel.length, monotonic });
  check('wear-face', 'it ends in front of her eyes (its middle within 0.35 m), then the glass is there and the model is gone: a cut', report.wear.endDistance !== null && report.wear.endDistance < 0.35 && !!firstGlass && !up.slice(-1)[0].model.enabled, { end: report.wear.endDistance, glassAt: firstGlass?.f });
  check('wear-no-glass-in-flight', 'no flat glass flies: the glass is off for the whole journey', up.filter((x) => x.model?.enabled && x.glass?.enabled).length === 0);
  check('wear-no-fade', 'no fade: no material on the model changes its opacity or blending on the way', report.wear.opacities.length === 1, report.wear.opacities);
  // a still at a third and two thirds of the way (reshot from the rest)
  // ── and back down: the session dies in it (beat 10's set-down, the shell's own call) ──
  await page.evaluate(() => window.__os.e4.setDownFromActs());
  const down = [];
  for (let i = 0; i < 80; i++) { await page.evaluate(() => window.__app.update(1 / 60)); down.push({ f: i + 1, ...(await page.evaluate(WEARSNAP)) }); }
  const back = down.slice(-1)[0];
  report.wear.down = { first: down[0], last: back, travelFrames: down.filter((x) => x.model?.enabled).length };
  check('setdown', 'set down, it makes the same journey back and lies where it lay (within 1 mm)', back.model?.enabled && dist(back.model.pos, rest.model.pos) < 0.001, { last: back.model?.pos, rest: rest.model?.pos });
  report.errors = errors;
  save(`s443-wear-${LOOK}.json`);
}

// ── FRAME: the headset (two eyes) at the session: draws per eye and frame cost (tools/s441-probe.mjs's method) ──────────────────────
const GLWRAP = () => {
  const gl = window.__app.graphicsDevice.gl, M = window.__gl = { tex: 0, bytes: 0, ms: 0, mips: 0, mipMs: 0, big: 0, sizes: {} };
  const wrap = (name, dims) => { const f = gl[name].bind(gl); gl[name] = (...a) => {
    const t0 = performance.now(); const r = f(...a); M.ms += performance.now() - t0;
    if (a[1] !== 0) return r;
    const [w, h] = dims(a); M.tex++; M.bytes += w * h * 4; if (w * h * 4 > 4e6) M.big++;
    const k = `${w}x${h}`; M.sizes[k] = (M.sizes[k] ?? 0) + 1; return r; }; };
  const src = (x) => (x && x.width ? [x.width, x.height] : [0, 0]);
  wrap('texImage2D', (a) => (a.length >= 9 ? [a[3], a[4]] : src(a[5])));
  wrap('texSubImage2D', (a) => (a.length >= 9 ? [a[4], a[5]] : src(a[6])));
  const gm = gl.generateMipmap.bind(gl); gl.generateMipmap = (t) => { const t0 = performance.now(); gm(t); M.mipMs += performance.now() - t0; M.mips++; };
};
async function measureXr(page, secs) {
  await page.evaluate(() => { const M = window.__gl; Object.assign(M, { tex: 0, bytes: 0, ms: 0, mips: 0, mipMs: 0, big: 0, sizes: {} }); window.__cbMs = []; window.__dc = []; window.__dcOn = true; });
  await wait(secs * 1000);
  return page.evaluate((secs) => {
    window.__dcOn = false;
    const M = window.__gl, f = window.__cbMs.slice(), n = Math.max(1, f.length), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
    const per = (x) => +(x / n).toFixed(3), dc = (window.__dc ?? []).slice(2);
    return { seconds: secs, frames: f.length, fps: +(f.length / secs).toFixed(1), frameMsMedian: q(0.5), frameMsP95: q(0.95), frameMsMax: +(s[s.length - 1] ?? 0).toFixed(1),
      uploadsPerFrame: per(M.tex), uploadsPerSecond: +(M.tex / secs).toFixed(2), mbPerFrame: +(M.bytes / n / 1e6).toFixed(3), bigUploadsPerFrame: per(M.big),
      sizes: Object.fromEntries(Object.entries(M.sizes).sort((a, b) => b[1] - a[1]).slice(0, 6)), drawsPerEye: dc.length ? Math.max(...dc) : null };
  }, secs);
}
if (RUN === 'frame') {
  report.frame = {};
  const points = BUILD === 'before'
    ? [['vr-hello', 'vr', `${SH}.line.startsWith('Hello')`], ['vr-photo', 'vr', `${SH}.photos === 2 && ${SH}.becoming >= 50`], ['vr-booked', 'vr', `${SH}.booked`],
       ['here-hello', 'here', `${SH}.line.startsWith('Hello')`], ['here-booked', 'here', `${SH}.booked`]]
    : [['vr-hello', 'vr', `${SH}.line.startsWith('Hello')`], ['vr-question', 'vr', `${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask'`],
       ['vr-photo-view', 'vr', `!!${SH}.view && ${SH}.card?.kind === 'ask'`], ['vr-edit', 'vr', `${SH}.photos === 2 && ${SH}.photoAt >= 6 && ${SH}.photoAt < 14`],
       ['vr-99', 'vr', `${SH}.photos === 2 && ${SH}.becoming >= 99 && !${SH}.line`], ['vr-plan', 'vr', `${SH}.card?.kind === 'plan'`], ['vr-booked', 'vr', `${SH}.booked`],
       ['here-question', 'here', `${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask'`], ['here-edit', 'here', `${SH}.photos === 2 && ${SH}.photoAt >= 6 && ${SH}.photoAt < 14`],
       ['here-plan', 'here', `${SH}.card?.kind === 'plan'`]];
  for (const [name, door, cond] of points) {
    const { page, errors } = await openPage('xr');
    await page.evaluate(GLWRAP);
    await page.evaluate(() => window.__os.debugJump('e4Act3'));
    const steps = door === 'vr'
      ? [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['answer', cond, 400, 0]]
      : [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['answer', cond, 400, 0]];
    const log = []; await runSteps(page, steps, log);
    await freeze(page, false);
    const m = await measureXr(page, 5);
    report.frame[name] = { ...m, log, errors: errors.slice(0, 3) };
    console.log(`${name}: draws per eye ${m.drawsPerEye}, frame median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms (headless), ${m.uploadsPerSecond} uploads/s, ${m.mbPerFrame} MB/frame ${JSON.stringify(m.sizes)}`);
    await page.close();
    save(`s443-frame-${BUILD}.json`);
  }
  // the journey itself, in the headset: draws per eye while the headset travels
  {
    const { page } = await openPage('xr');
    await page.evaluate(() => window.__os.debugJump('e4Act3'));
    await untilFf(page, HIT('a3-vr'), 60, 0.5); await pressId(page, 'a3-vr'); await untilFf(page, 'window.__os.e4.deviceReady', 20, 0.1);
    await page.evaluate(() => { window.__dc = []; window.__dcOn = true; window.__os.e4.wear(); });
    await wait(2500);
    const dc = await page.evaluate(() => { window.__dcOn = false; return (window.__dc ?? []).slice(1); });
    report.frame.journey = { drawsPerEye: dc.length ? Math.max(...dc) : null, frames: dc.length };
    console.log(`journey: draws per eye at most ${report.frame.journey.drawsPerEye} over ${dc.length} frames`);
    await page.close();
  }
  const worst = Math.max(...Object.values(report.frame).map((x) => x.drawsPerEye ?? 0));
  check('draws', `the headset at the session: at most ${worst} draws per eye (≤ 75)`, worst <= 75);
  save(`s443-frame-${BUILD}.json`);
  await browser.close();
}

// ── PRESSXR: in the headset, Join in VR, then a REAL trigger press with the controller's ray aimed at the headset from the seat ──────
//   (the controller held at the right hand, below and in front of the eye; the ray to the light on the headset's top; the room's own
//    `select` path: xrComfort's logical ray, the room's picking, the shell's `wear`)
if (RUN === 'pressxr') {
  const { page, errors } = await openPage('xr');
  await page.evaluate(() => window.__os.debugJump('e4Act3'));
  await untilFf(page, HIT('a3-vr'), 60, 0.5);
  await pressId(page, 'a3-vr');
  await untilFf(page, 'window.__os.e4.deviceReady', 20, 0.1);
  await ff(page, 1.2);
  const tries = [];
  for (const [name, hand] of [['right hand, low', [0.18, -0.35, -0.25]], ['right hand, lap', [0.15, -0.45, -0.1]]]) {
    const r = await page.evaluate((hand) => {
      const app = window.__app, c = window.__xrComfort, head = app.root.findByName('camera'), V = head.getPosition().constructor;
      let v = null; app.root.forEach((n) => { if (!v && n.name === 'era4-visor') v = n; });
      if (!v) return { error: 'no visor' };
      const P = c.physicalPoint(v.getPosition().clone());
      const H = head.getPosition().clone(), R = head.getRotation().clone();
      const off = R.transformVector(new V(...hand));
      const from = H.clone().add(off), dir = P.clone().sub(from).normalize();
      const src = { targetRayMode: 'tracked-pointer', handedness: 'right', hand: null, gamepad: { buttons: Array.from({ length: 7 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] },
        getOrigin: () => from.clone(), getDirection: () => dir.clone(), getPosition: () => from.clone(), getRotation: () => R.clone() };
      app.xr.input.fire('add', src);
      app.update(0.016);
      app.xr.input.fire('selectstart', src); app.xr.input.fire('select', src); app.xr.input.fire('selectend', src);
      app.update(0.016);
      return { from: from.toArray().map((x) => +x.toFixed(3)), to: P.toArray().map((x) => +x.toFixed(3)), dist: +from.distance(P).toFixed(3), stage: window.__os.e4.stage };
    }, hand);
    await ff(page, 0.3);
    r.wornAfter = await page.evaluate(() => window.__os.e4.worn);
    tries.push({ name, ...r });
    console.log(`press in the headset (${name}): ${JSON.stringify(r)}`);
    if (r.wornAfter) break;
  }
  report.pressXr = { tries, errors };
  check('press-xr', 'in the headset, a real trigger press with the controller\'s ray on the lit headset from the seat puts it on', tries.some((t) => t.wornAfter), tries.map((t) => `${t.name}: ${t.wornAfter}`));
  save(`s443-pressxr-${BUILD}.json`);
}

// ── SEQ (⚑ S444a): one visit through the session per look and door, the stills taken along it in order ───────────────────────────
//   her first answer at every card (as the walker does), the clock frozen for each still; `--door here|vr`; the 99 % frame, then the
//   Plan (its line, its card), the goodbye, the end plate, the notes and the booking. Stills to <out>/<build>/<look>[-vr]/ (the
//   headset: xr-glass for Join in VR, xr-monitor for Join here) and, on the computer, the monitor and the glass at 2× to close/.
const SEQ = [
  ['s04-checkin', CARD('9b'), 0.3],
  ['s05-agreement', `${SH}.beatId.startsWith('9c') && ${SH}.card?.kind === 'agree' && ${SH}.pressed < 0`, 0.3],
  ['s08-when', `${SH}.beatId.startsWith('9e') && ${SH}.card?.kind === 'ask' && ${SH}.pressed < 0`, 0.3],
  ['s11-justgay', CARD('9i'), 0.3],
  ['s15-photo1', `!!${SH}.view && ${SH}.card?.kind === 'ask' && !${SH}.view.last && ${SH}.view.variant === 2`, 0.3],
  ['s17-photo3', `!!${SH}.view && ${SH}.card?.kind === 'ask' && ${SH}.view.last`, 0.3],
  ['s20-edit-99', `${SH}.photos === 2 && ${SH}.becoming >= 99 && !${SH}.line && !${SH}.card`, 0.6],
  ['s22-plan-line', `${SH}.line.startsWith('Before Monday')`, 0.6],
  ['s22b-plan', CARD('9n', 'plan'), 0.3],
  ['s23-goodbye', `${SH}.line.startsWith("That's all")`, 0.6],
  ['s24-closed', `!!${SH}.closed && ${SH}.notes.length === 0`, 0.4],
  ['s25-note1', `${SH}.notes.length === 1`, 0.6],
  ['s25b-note2', `${SH}.notes.length === 2`, 0.6],
  ['s26-booked', `${SH}.booked`, 0.8]
];
if (RUN === 'seq') {
  const DOOR = flag('door', 'here');
  const sub = BUILD;
  const tag = LOOK === 'xr' ? (DOOR === 'vr' ? 'xr-glass' : 'xr-monitor') : `${LOOK}${DOOR === 'vr' ? '-vr' : ''}`;
  const dir = path.join(OUT, sub, tag), close = path.join(OUT, sub, 'close');
  fs.mkdirSync(dir, { recursive: true });
  const { page, errors } = await openPage(LOOK);
  await page.evaluate(() => window.__os.debugJump('e4Act3'));
  const log = [];
  const pre = DOOR === 'vr'
    ? [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw']]
    : [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here']];
  await runSteps(page, pre, log);
  report.door = DOOR;
  for (const [name, cond, tick] of SEQ.filter(([n]) => !ONLY || ONLY.has(n))) {
    const l2 = [];
    await runSteps(page, [['answer', cond, 600, 0]], l2);
    const reached = l2[0]?.includes(': true');
    if (!reached) { report.shots.push({ name, reached: false, log: l2 }); console.log(`${name}: not reached (${l2.join(' · ')})`); continue; }
    await ff(page, tick);
    await freeze(page, true);
    let draws = null;
    if (LOOK === 'xr') {
      await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
      await wait(700);
      draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
      png(path.join(dir, `${name}_${tag}_${sub}.png`), await grabEyes(page));
    } else {
      await wait(500);
      draws = await page.evaluate(() => window.__drawCalls ?? null);
      await page.screenshot({ path: path.join(dir, `${name}_${tag}_${sub}.png`) });
    }
    if (LOOK === 'desktop') {
      png(path.join(close, `${name}_monitor${DOOR === 'vr' ? '-vr' : ''}_${sub}.png`), await monitorClose(page));
      const g = await glassClose(page); if (g) png(path.join(close, `${name}_glass_${sub}.png`), g);
    }
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts, sh = a.shepherd; return { beat: a.beat, id: sh.beatId, line: sh.line, card: sh.card ? { kind: sh.card.kind, count: sh.card.count ?? null, title: sh.card.title ?? null, text: sh.card.text ?? null, rows: sh.card.rows ?? null } : null, photos: sh.photos, becoming: sh.becoming, notes: sh.notes.length, booked: sh.booked, closed: !!sh.closed,
      hits: window.__os.e4.browser.hits.map((h) => h.id).filter((id) => id.startsWith('a3')), visor: window.__os.e4.visorHits.map((h) => h.id), stage: window.__os.e4.stage }; });
    report.shots.push({ name, reached: true, draws, ...st, errors: errors.slice(0, 4) });
    console.log(`${name} (${tag}) draws ${draws} beat ${st.id} card ${st.card ? `${st.card.kind} ${st.card.count ?? ''}` : '-'} line "${st.line}" · errors ${errors.length}`);
    await freeze(page, false);
    save(`seq-${sub}-${tag}.json`);
  }
  report.errors = errors;
  save(`seq-${sub}-${tag}.json`);
}

// ── DOORS (S444a): the content note at LambyOS Home (its notice card) and at the short door (`?home=0`, the orienting card) ────────
if (RUN === 'doors') {
  const sub = BUILD, dir = path.join(OUT, sub, LOOK);
  fs.mkdirSync(dir, { recursive: true });
  // LambyOS Home: the notice on its wall, pressed
  {
    const { page, errors } = await openPage(LOOK, { url: `http://127.0.0.1:${PORT}/?reinterp=1&entrance=home&kiosk=0&descent=0` });
    await page.waitForSelector('[data-home="notice"]', { timeout: 120000 });
    await wait(3000);
    await page.evaluate(() => document.querySelector('[data-home="notice"]').click());
    await wait(5500);
    await page.screenshot({ path: path.join(dir, `h01-home-notice_${LOOK}_${sub}.png`) });
    const txt = await page.evaluate(() => document.body.innerText);
    report.home = { errors, hasSession: txt.includes('an AI runs a session'), hasNote: txt.includes('conversion') };
    console.log(`home notice (${LOOK}): note ${report.home.hasNote}, session line ${report.home.hasSession}, errors ${errors.length}`);
    await page.close();
  }
  // the short door: the orienting card
  {
    const { page, errors } = await openPage(LOOK, { url: `http://127.0.0.1:${PORT}/?reinterp=1&home=0&kiosk=0&descent=0` });
    await wait(6000);
    await page.screenshot({ path: path.join(dir, `o01-short-door_${LOOK}_${sub}.png`) });
    // and with the content note scrolled into view (if the card is taller than the screen)
    const moved = await page.evaluate(() => {
      const all = [...document.querySelectorAll('div, p')].filter((e) => e.childElementCount === 0 && e.textContent.includes('This depicts how organised'));
      const el = all[0]; if (!el) return null;
      const r0 = el.getBoundingClientRect(); el.scrollIntoView({ block: 'center' }); const r1 = el.getBoundingClientRect();
      return { before: Math.round(r0.top), after: Math.round(r1.top), vh: innerHeight };
    });
    await wait(600);
    if (moved && moved.before !== moved.after) await page.screenshot({ path: path.join(dir, `o02-short-door-note_${LOOK}_${sub}.png`) });
    const txt = await page.evaluate(() => document.body.innerText);
    report.short = { errors, moved, hasSession: txt.includes('an AI runs a session'), hasNote: txt.includes('conversion') };
    console.log(`short door (${LOOK}): note ${report.short.hasNote}, session line ${report.short.hasSession}, scrolled ${JSON.stringify(moved)}, errors ${errors.length}`);
    await page.close();
  }
  save(`doors-${sub}-${LOOK}.json`);
}

// ── NOTEXR (S444a): the setup's content note in the headset (two eyes): the restore entrance in an emulated session, the seat set and
//   the setup woken by the controller's select, its second greeting answer pressed by the controller's ray (tools/cx4-xr-check.mjs's
//   path), then both eyes grabbed
if (RUN === 'notexr') {
  const sub = BUILD, dir = path.join(OUT, sub, 'xr');
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  await page.setViewport({ width: 960, height: 600 });
  await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&debug=1&descent=0&kiosk=0`, { waitUntil: 'domcontentloaded', timeout: 240000 });
  await page.waitForSelector('#restore-entrance[data-phase="wake"]', { timeout: 240000 });
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await wait(1500);
  await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera');
    const src = { targetRayMode: 'tracked-pointer', handedness: 'right', hand: null, gamepad: { buttons: Array.from({ length: 7 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0] },
      getOrigin: () => head.getPosition().clone(), getDirection: () => head.forward.clone(), getPosition: () => head.getPosition().clone(), getRotation: () => head.getRotation().clone() };
    window.__setupController = src; app.xr.input.fire('add', src); app.xr.input.fire('select', src);
  });
  const cal = await page.waitForFunction(() => window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 30000 }).then(() => true).catch(() => false);
  await page.evaluate(() => window.__app.xr.input.fire('select', window.__setupController));
  const up = await page.waitForFunction(() => window.__os.setup?.hits.some((h) => h.id === 'setup-choice-1') && window.__app.root.findByName('setup-in-stars')?.render.material.opacity === 1, { timeout: 30000 }).then(() => true).catch(() => false);
  await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera'), plane = app.root.findByName('setup-in-stars'), h = window.__os.setup.hits.find((x) => x.id === 'setup-choice-1');
    const target = plane.getWorldTransform().transformPoint(head.getLocalPosition().clone().set((h.x + h.w / 2) / 512 - 0.5, 0, (h.y + h.h / 2) / 384 - 0.5));
    const origin = head.getPosition().clone(), direction = target.sub(origin).normalize(), src = window.__setupController;
    src.getOrigin = () => origin; src.getDirection = () => direction; app.xr.input.fire('select', src);
  });
  const note = await page.waitForFunction(() => window.__os.setup?.stage === 'note', { timeout: 30000 }).then(() => true).catch(() => false);
  // the controller put down (its ray off the window) and the review panel hidden, as in the session's stills
  await page.evaluate(() => { const app = window.__app; app.xr.input.fire('remove', window.__setupController);
    const off = () => { const d = app.root.findByName('xr-debug'); if (d) d.enabled = false; }; off(); app.on('update', off); });
  await wait(1500);
  png(path.join(dir, `n02-content-note-headset_xr_${sub}.png`), await grabEyes(page));
  report.notexr = { calibrated: cal, setupUp: up, note, errors };
  console.log(`setup note in the headset: calibrated ${cal}, setup up ${up}, note ${note}, errors ${errors.length}`);
  save(`notexr-${sub}.json`);
}

if (RUN !== 'frame') await browser.close();
