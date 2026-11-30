#!/usr/bin/env node
/**
 * ⚑ S444 (UiB job 42 Part D) — JUNIE AND RAE, THEIR SCREENS AND HER BUTTONS: PHOTOGRAPHED AND MEASURED.
 *
 *     node tools/s444-probe.mjs --port 5856 --run stills --look desktop|phone|xr --build before|after [--list before|after] [--only d01,d02]
 *     (⚑ S444c: `--list` picks the shot list apart from the folder: `--build before --list after` shoots S444's own frames into before/)
 *
 * `?era=4`, beat 10 by its review jumps (`e4Act3Friends`, `e4Act3FriendsVR`: the session laid in as 9p leaves it), then the
 * visitor's own presses on the published rects (`__os.e4.pressBrowser` on the monitor; the glass's `visorHits` through
 * `handleClick`), and the fiction's own time run in 0.1 s frames (`ff`: the app's own update loop, nothing skipped). The machinery
 * (the two-eye session mock, the presses, the frozen clock) is tools/s443-probe.mjs's, unchanged.
 *
 * Writes <out>/probes/s444-<run>-<…>.json and the stills to <out>/<build>/<look>/ (the monitor and the glass at 2× to <out>/<build>/close/).
 *
 * ⚑ S447 (his answer D2 of 30 Nov: "its 2 rounds? let is just be one?") — the fight is ONE ROUND now: `presses` checks exactly one
 * request (it reaches her glass once, is dragged, held by Rae, and stays: no second request, no "asking her again…" on Junie's screen);
 * a press on the Yes while it is dragged is tried at drag ≥ 0.2 (the drag now stops at a quarter of the way); `times` also gives the
 * friends' act from Junie's message to her Yes. The headset's angles are measured by tools/s447-probe.mjs --run angles (the `frame`
 * run's `angles` below still assume S444's 12 px terminal in its small tile).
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
const LIST = flag('list', BUILD === 'before' ? 'before' : 'after');
const ONLY = flag('only', '') ? new Set(flag('only', '').split(',')) : null;
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S444'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
// ⚑ S444a — one session now (no `?session=short`, no `--cut`)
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
const ST = `${A}.stream`;
const PAGE = `${S}.page`;

// ── THE SHOTS ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// [name, jump, steps, looks?]: steps are ['until', src, ms] · ['ff', src, maxSec, step] · ['press', id] · ['wait', ms] · ['tick', sec]
const LOOKS_ALL = ['desktop', 'phone', 'xr'];
// the review jumps `e4Act3Friends` / `e4Act3FriendsVR` never began the session on f7c69104 (actThree's 'friends' laid in the photo
//   without `layInSession`: the monitor showed Act II), so the BEFORE frames take the real path: from the photographs (here: the
//   `e4Act3Photo` jump) or from the doors with the headset put on (VR), her first answer pressed at every card until the state comes
const HP = (cond, tick) => [['answer', cond, 900, 0], ['tick', tick]];
const VP = (cond, tick) => [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2], ['wear', 1.0], ['thaw'], ['answer', cond, 1500, 0], ['tick', tick]];
const YES = `${SH}.ask && ${SH}.hasAnchor('yes')`;
// BEFORE (f7c69104): the friends as built — the tell, two sign-ins and two cursors on her glass in 4 s, the fight, the Yes (pressed
// with her at 40 s), what breaks, her words to Junie, "i know. come in.", Junie's cursor opening the link, the stream
const BEFORE = [
  ['d01-tell', 'e4Act3Photo', HP(`${SH}.junie.length > 0`, 1.0)],
  ['d02-signin-junie', 'e4Act3Photo', HP(`${SH}.tiles === 1`, 0.6)],
  ['d03-signins', 'e4Act3Photo', HP(`${SH}.tiles === 2 && ${SH}.signins.length === 2`, 0.4)],
  ['d04-settings', 'e4Act3Photo', HP(`${SH}.settings && !${SH}.securing && ${SH}.hasAnchor('remove')`, 1.0)],
  ['d05-securing', 'e4Act3Photo', HP(`${SH}.securing`, 0.8)],
  ['d06-yes', 'e4Act3Photo', HP(YES, 1.4)],
  ['d07-yes-ring', 'e4Act3Photo', HP(`${SH}.ask && ${SH}.yesRing`, 0.4)],
  ['d08-breaks', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['tick', 0.5]])],
  ['d09-restored', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${PAGE}?.kind === 'junie' && ${PAGE}.sent`, 60, 0.2], ['tick', 1.0]])],
  ['d10-answer', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${PAGE}?.kind === 'junie' && ${PAGE}.answered`, 60, 0.2], ['tick', 1.0]])],
  ['d11-link', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${PAGE}?.kind === 'junieLink'`, 90, 0.1], ['tick', 1.9]])],
  ['d12-grow', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${ST}.grow > 0.45`, 90, 0.05]])],
  ['d13-stream', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${ST}.on && ${ST}.candles`, 120, 0.2], ['tick', 6]])],
  ['d14-stream-ask', 'e4Act3Photo', HP(YES, 1.4).concat([['press', 'a3-yes'], ['ff', `${ST}.asking`, 160, 0.2], ['tick', 1]])],
  // the VR door: the friends on the glass
  ['v01-tell', 'e4Act3', VP(`${SH}.junie.length > 0`, 1.0), ['desktop', 'xr']],
  ['v02-signins', 'e4Act3', VP(`${SH}.tiles === 2 && ${SH}.signins.length === 2`, 0.4), ['desktop', 'xr']],
  ['v03-securing', 'e4Act3', VP(`${SH}.securing`, 0.8), ['desktop', 'xr']],
  ['v04-yes', 'e4Act3', VP(YES, 1.4), ['desktop', 'xr']],
  ['v05-breaks', 'e4Act3', VP(YES, 1.4).concat([['press', 'a3-yes'], ['tick', 0.5]]), ['desktop', 'xr']]
];
// AFTER (S444): their screens, her buttons. From the friends' review jump (fixed in S444: it begins the session first); her presses
//   are hers: the link, the Yes, Join as maya — pressed on the published rects, the visitor's way
const FR = (cond, tick, max = 260) => [['ff', cond, max, 0.1], ['tick', tick]];
const LINK = [['ff', HIT('a3-link'), 120, 0.1], ['tick', 0.4], ['press', 'a3-link']];
const YESP = [['ff', `${SH}.said.length >= 1`, 400, 0.1], ['tick', 0.4], ['press', 'a3-yes']];
const JOIN = [['ff', HIT('a4-join'), 300, 0.1], ['tick', 0.4], ['press', 'a4-join']];
const AFTER = [
  ['e01-freeze', 'e4Act3Friends', FR(`${SH}.frozen && !${SH}.msg`, 0.6)],
  ['e02-tell', 'e4Act3Friends', FR(`!!${SH}.msg && !${SH}.msg.link`, 1.5)],
  ['e03-link', 'e4Act3Friends', FR(HIT('a3-link'), 1.5)],
  ['e04-link-wait', 'e4Act3Friends', FR(HIT('a3-link'), 21)],
  ['e05-alert', 'e4Act3Friends', LINK.concat(FR(`${SH}.sheet?.state === 'busy'`, 1.0))],
  ['e06-alert-fail', 'e4Act3Friends', LINK.concat(FR(`${SH}.sheet?.state === 'fail'`, 1.0))],
  ['e07-tile-junie', 'e4Act3Friends', LINK.concat(FR(`${SH}.tile.junie.on && !${SH}.tile.junie.sharing`, 1.2))],
  ['e08-junie-screen', 'e4Act3Friends', LINK.concat(FR(`${SH}.caption?.who === 'junie'`, 1.0))],
  ['e09-alert-rae', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.sheet && ${SH}.sheet.title.includes('Rae')`, 1.0))],
  ['e10-rae-screen', 'e4Act3Friends', LINK.concat(FR(`${SH}.caption?.who === 'rae'`, 1.0))],
  ['e11-removing', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.caption && ${SH}.caption.text.startsWith('removing')`, 1.0))],
  ['e12-request', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.request && !${SH}.held`, 1.5))],
  ['e13-drag', 'e4Act3Friends', LINK.concat(FR(`(${SH}.request?.drag ?? 0) > 0.3`, 0))],
  ['e14-securing', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith('Securing')`, 1.0))],
  ['e15-stay', 'e4Act3Friends', LINK.concat(FR(`${SH}.line.startsWith('Stay')`, 0.6))],
  ['e16-held', 'e4Act3Friends', LINK.concat(FR(`${SH}.held && ${SH}.caption?.who === 'rae'`, 1.5))],
  ['e17-paused', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.sheet && ${SH}.sheet.title.includes('paused')`, 1.0))],
  ['e18-yes', 'e4Act3Friends', LINK.concat(FR(`${SH}.said.length === 1`, 1.5))],
  ['e19-yes-wait', 'e4Act3Friends', LINK.concat(FR(`${SH}.said.length === 2`, 1.0))],
  ['e20-breaks', 'e4Act3Friends', LINK.concat(YESP, [['tick', 0.9]])],
  ['e20b-tearing', 'e4Act3Friends', LINK.concat(YESP, FR(`${SH}.broken`, 0.4))],   // ⚑ S444c — the picture tearing, the ring with it
  ['e21-removed', 'e4Act3Friends', LINK.concat(YESP, FR(`${SH}.dark && ${SH}.tile.junie.lines.some((l) => l.includes('removed'))`, 0.6))],
  ['e22-signout-junie', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Junie's laptop signed")`, 1.0))],
  ['e23-signout-rae', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Rae's phone signed")`, 1.0))],
  ['e24-restored', 'e4Act3Friends', LINK.concat(YESP, FR(`${PAGE}?.kind === 'junie' && ${PAGE}.sent && !${PAGE}.answered`, 2.0))],
  ['e25-iknow', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.answered && !${PAGE}.invite`, 1.5))],
  ['e26-invite', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.invite && ${HIT('a4-join')}`, 1.5))],
  ['e27-invite-rae', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.rae`, 1.0))],
  ['e28-grow', 'e4Act3Friends', LINK.concat(YESP, JOIN, [['ff', `${ST}.grow > 0.45`, 30, 0.05]])],
  ['e29-stream', 'e4Act3Friends', LINK.concat(YESP, JOIN, FR(`${ST}.on && ${ST}.candles >= 3`, 3))],
  ['e30-candles', 'e4Act3Friends', LINK.concat(YESP, JOIN, FR(`${ST}.candles >= 5`, 1))],
  ['e31-ask', 'e4Act3Friends', LINK.concat(YESP, JOIN, FR(`${ST}.asking`, 1))],
  ['e32-missed-band', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.band`, 0.6, 420))],
  ['e33-missed-terminated', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.terminated`, 1.0, 420))],
  ['e34-missed-dark', 'e4Act3Friends', LINK.concat(YESP, FR(`${ST}.dark && !!${ST}.junie`, 1.0, 460))],
  // the VR door: the friends on the headset's glass (the invitation is on the monitor, once the headset is set down)
  ['v01-freeze', 'e4Act3FriendsVR', FR(`${SH}.frozen && !${SH}.msg`, 0.6), ['desktop', 'phone', 'xr']],
  ['v02-link', 'e4Act3FriendsVR', FR(HIT('a3-link'), 1.5), ['desktop', 'phone', 'xr']],
  ['v03-alert', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.sheet?.state === 'fail'`, 1.0)), ['desktop', 'phone', 'xr']],
  ['v04-tiles', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.caption?.who === 'rae'`, 1.0)), ['desktop', 'phone', 'xr']],
  ['v05-request', 'e4Act3FriendsVR', LINK.concat(FR(`!!${SH}.request && !${SH}.held`, 1.5)), ['desktop', 'phone', 'xr']],
  ['v06-held', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.held && ${SH}.caption?.who === 'rae'`, 1.5)), ['desktop', 'phone', 'xr']],
  ['v07-yes', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.said.length === 1`, 1.5)), ['desktop', 'phone', 'xr']],
  ['v07b-tearing', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`${SH}.broken`, 0.4)), ['desktop', 'phone', 'xr']],   // ⚑ S444c
  ['v08-signout', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Junie's laptop signed")`, 1.0)), ['desktop', 'phone', 'xr']],
  ['v09-invite', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`!!${PAGE}?.invite && ${HIT('a4-join')}`, 1.5)), ['desktop', 'phone', 'xr']]
];

async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'thaw') { await freeze(page, false); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'wear') {
      // the shell's one touch (what a press on the headset, the guide's offer and the frame's call all do), the journey run `a` s
      await freeze(page, true);
      await page.evaluate(() => window.__os.e4.wear());
      await ff(page, a);
      await wait(400);
      log.push(`wear +${a}s`);
      continue;
    }
    if (kind === 'answer') {
      // her press moves the session on: whenever a card waits for her, her answer `st` is pressed; else the fiction's time runs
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

// the upright phone shows the same monitor (and glass) the computer does: it is shot at one frame of each distinct screen
const PHONE_AFTER = new Set(['e02-tell', 'e03-link', 'e05-alert', 'e08-junie-screen', 'e10-rae-screen', 'e12-request', 'e16-held', 'e18-yes', 'e19-yes-wait',
  'e22-signout-junie', 'e25-iknow', 'e27-invite-rae', 'e29-stream', 'e33-missed-terminated', 'v02-link', 'v05-request', 'v07-yes']);
if (RUN === 'stills') {
  const list = (LIST === 'before' ? BEFORE : AFTER).filter(([n, , , looks]) => (!ONLY || ONLY.has(n)) && (looks ?? LOOKS_ALL).includes(LOOK)
    && (LOOK !== 'phone' || LIST === 'before' || ONLY || PHONE_AFTER.has(n)));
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
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts, sh = a.shepherd; return { beat: a.beat, on: sh.on, door: sh.door, line: sh.line,
      page: a.screen.page?.kind ?? null, stream: a.stream.on, hits: window.__os.e4.browser.hits.map((h) => h.id).slice(0, 30), visor: window.__os.e4.visorHits.map((h) => h.id), stage: window.__os.e4.stage }; });
    report.shots.push({ name, jump, draws, log, ...st, errors: errors.slice(0, 4) });
    console.log(`${name} (${jump}) draws ${draws} beat ${st.beat} page ${st.page} line "${st.line}" · ${log.join(' · ')} · errors ${errors.length}`);
    await page.close();
    save(`s444-stills-${sub}-${LOOK}${ONLY ? '-only-' + [...ONLY].join('_').slice(0, 60) : ''}.json`);
  }
}

// ── THE ACT DRIVEN (presses, waits, voice, sign-out, card, times) ───────────────────────────────────────────────────────────────
// The fiction's clock is frozen (the app's own frames add nothing) and run only by `ff` in 0.1 s frames, so every time below is the
// act's own clock (acts.t). Her presses are on the published rects, the visitor's way (pressId → pressBrowser / the glass's own).
const readHoldOf = (text) => { const n = String(text).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; return n ? 2 + 0.4 * n : 0; };
const INSTR4 = () => {
  const a = window.__os.e4.browser.acts, sh = a.shepherd, scr = a.screen;
  const R = window.__s444 = { presses: [], clicks: [], screenClicks: [] };
  const p0 = a.press.bind(a);
  a.press = (id) => { R.presses.push({ t: +a.t.toFixed(2), id, beat: a.beat }); return p0(id); };
  const c0 = sh.click.bind(sh);
  sh.click = (who) => {
    // what lies under the cursor as it presses (the anchors as last drawn, the surface's 0…1 units)
    const c = sh.cur[who], under = [];
    for (const [id, r] of sh.anchors) if (c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h) under.push(id);
    R.clicks.push({ t: +a.t.toFixed(2), who, beat: a.beat, under });
    return c0(who);
  };
  const k0 = scr.clickCursor.bind(scr);
  scr.clickCursor = () => { R.screenClicks.push({ t: +a.t.toFixed(2), beat: a.beat }); return k0(); };
};
/** everything said now, by whom: the session's surface (Shepherd, Junie, the system, the call's caption, the request, her friends
 *  beside it), L's newest row, Junie's thread (her words, "i know.", the invitation, Rae's line in the card) */
const VOICES = () => {
  const a = window.__os.e4.browser.acts, sh = a.shepherd, s = a.screen, pg = s.page;
  const v = sh.on ? sh.voices() : [];
  const last = s.rows[s.rows.length - 1];
  if (last && (last.who === 'ai' || last.who === 'note')) v.push({ who: last.who === 'ai' ? 'L' : 'system', text: last.text });
  if (pg && (pg.kind === 'junie' || pg.kind === 'junieInvite')) {
    if (pg.sent) v.push({ who: 'maya', text: 'her words (sent to Junie)' });
    if (pg.answered) v.push({ who: 'junie', text: 'i know.' });
    if (pg.invite) v.push({ who: 'junie', text: "we're on. come whenever." });
    if (pg.rae) v.push({ who: 'rae', text: "no rush. we'll keep you a spot." });
  }
  return v;
};
const SNAP4 = () => {
  const b = window.__os.e4.browser, a = b.acts, sh = a.shepherd, st = a.stream, pg = a.screen.page;
  return { t: +a.t.toFixed(2), beat: a.beat, felt: a.feltNow, floor: a.floor, booked: sh.booked, frozen: sh.frozen, msg: sh.msg ? { link: sh.msg.link, opened: sh.msg.opened, wait: sh.msg.wait } : null,
    sheet: sh.sheet ? `${sh.sheet.title} | ${sh.sheet.status ?? ''}` : null, request: sh.request ? { from: sh.request.from, drag: sh.request.drag } : null, held: sh.held,
    said: sh.said.map((x) => x.text), tiles: { junie: { ...sh.tile.junie, lines: sh.tile.junie.lines.length, text: sh.tile.junie.lines.join(' | ') }, rae: { ...sh.tile.rae, lines: undefined } }, dark: sh.dark, on: sh.on,
    page: pg ? { kind: pg.kind, sent: !!pg.sent, answered: !!pg.answered, invite: !!pg.invite, rae: !!pg.rae, joined: !!pg.joined, band: pg.band ?? null, terminated: !!pg.terminated } : null,
    stream: { on: st.on, grow: st.grow, count: st.count, candles: st.candles, dark: st.dark, terminated: st.terminated },
    hits: b.hits.map((h) => h.id).filter((id) => /^a[34]-/.test(id)), visor: window.__os.e4.visorHits.map((h) => h.id), menu: null };
};
async function menuOpen(page) { return page.evaluate(async () => (await import('/src/state/gameMenuBus.ts')).gameMenuBus.isOpen); }
/**
 * from the friends' review jump (or the photographs', for the times), run the act; at each of her presses `policy(id, snap)` says
 * how long to wait before pressing (null: never press); `wait120` at an id: 120 s of the fiction first with nothing pressed, the
 * game menu opened and closed in the middle. Stops at `stop(snap)`.
 */
async function drive4(page, { door = 'here', jump = null, policy = () => 0, wait120 = [], stop = (x) => x.stream.on && x.stream.candles >= 5, maxSec = 900, during = null } = {}) {
  await page.evaluate((j) => window.__os.debugJump(j), jump ?? (door === 'vr' ? 'e4Act3FriendsVR' : 'e4Act3Friends'));
  await wait(1500);
  await page.evaluate(INSTR4);
  await freeze(page, true);
  const tl = [], voices = [], hitsSeen = new Set(), waits = [], pressedAt = {};
  let prevKey = '', seen = new Map();
  const due = {};
  for (let n = 0; n < maxSec * 10; n++) {
    const x = await page.evaluate(SNAP4);
    for (const id of [...x.hits, ...x.visor]) hitsSeen.add(id);
    const key = JSON.stringify({ ...x, t: 0, hits: 0, visor: 0 });
    if (key !== prevKey) { tl.push(x); prevKey = key; }
    // voices: each line as it arrives (there now, not a moment ago: a line said twice is logged twice)
    const vs = await page.evaluate(VOICES), now = new Set();
    for (const v of vs) { const k = `${v.who}|${v.text}`; now.add(k); if (!seen.has(k)) voices.push({ t: x.t, ...v }); }
    seen = new Map([...now].map((k) => [k, x.t]));
    if (during) await during(page, x);
    if (stop(x)) break;
    // her presses
    const ids = [...new Set([...x.hits, ...x.visor])].filter((id) => /^a3-link$|^a3-yes$|^a4-join$|^a4-(?:dance|stay)$/.test(id));
    for (const k of Object.keys(due)) if (!ids.includes(k)) delete due[k];   // gone (dragged away): a new one starts its own clock
    let pressed = false;
    for (const id of ids) {
      if (pressedAt[id] !== undefined && id !== 'a3-yes') continue;
      if (id === 'a3-yes' && wait120.includes(id) && x.said.length < 1) continue;   // (the wait run lets the fight play to the Yes)
      if (due[id] === undefined) {
        due[id] = x.t;
        // (the Yes's wait is measured from the Yes moment itself: the request has stayed and Junie has asked)
        if (wait120.includes(id) && !waits.some((w) => w.id === id) && (id !== 'a3-yes' || x.said.length >= 1)) {
          const a0 = await page.evaluate(SNAP4), p0 = (await page.evaluate(() => window.__s444.presses.length));
          const lines = [];
          let menu = null;
          for (let k = 0; k < 120; k++) {
            if (k === 60) {
              await page.keyboard.press('Escape'); await wait(300);
              const open = await menuOpen(page), t0 = (await page.evaluate(SNAP4)).t;
              await ff(page, 10);
              const t1 = (await page.evaluate(SNAP4)).t;
              await page.keyboard.press('Escape'); await wait(300);
              menu = { opened: open, clockWhileOpen: +(t1 - t0).toFixed(2), closed: !(await menuOpen(page)) };
            }
            await ff(page, 1);
            for (const v of await page.evaluate(VOICES)) { const kk = `${v.who}|${v.text}`; if (!seen.has(kk)) { const tt = (await page.evaluate(SNAP4)).t; seen.set(kk, tt); voices.push({ t: tt, ...v }); lines.push({ at: +(tt - a0.t).toFixed(1), who: v.who, text: v.text }); } }
          }
          const a1 = await page.evaluate(SNAP4), p1 = (await page.evaluate(() => window.__s444.presses.length));
          waits.push({ id, from: a0.t, to: a1.t, pressedForHer: p1 !== p0, stillThere: [...a1.hits, ...a1.visor].includes(id), lines, menu,
            beatBefore: a0.beat, beatAfter: a1.beat, joined: a1.stream.on, removed: a1.dark || !a1.on });
        }
      }
      const d = policy(id, x);
      if (d === null || d === undefined) continue;
      if (x.t - due[id] >= d) {
        await pressId(page, id); pressedAt[id] = x.t; pressed = true;
        await ff(page, 0.1);
        break;
      }
    }
    if (!pressed) await ff(page, 0.1);
  }
  const R = await page.evaluate(() => window.__s444);
  const cursorLog = await page.evaluate(() => window.__os.e4.browser.acts.cursorLog.slice());
  const ledger = await page.evaluate(() => window.__ledger().e4Space.filter((e) => /^a3:|^commons$|^laptop$|^terminated$/.test(e.id)).map((e) => `${e.id} · ${e.witness}`));
  const end = await page.evaluate(SNAP4);
  return { tl, voices, hitsSeen: [...hitsSeen], waits, pressedAt, R, cursorLog, ledger, end };
}
/** a reader: before each press, the reading time of what is in front of her. ⚑ S447 — the Yes: the request stays on her glass through
 *  the one round (it is no longer dragged away and asked again, which restarted S444's clock at the second request), so a reader
 *  presses once Rae holds it and Junie's "maya. press yes." has had its reading time (counted from when that line came) */
let pressYesAt = null;
const READER = (id, x) => {
  if (!x.said.length) pressYesAt = null;
  if (id === 'a3-yes') {
    if (!(x.held && x.said.length >= 1)) return 999;
    if (pressYesAt === null) pressYesAt = x.t;
    return x.t - pressYesAt >= readHoldOf('maya. press yes.') + 0.4 ? 0 : 999;
  }
  return id === 'a3-link' ? readHoldOf("open this. it gets us into that session, nothing else. Shepherd Live™ · your session")
    : id === 'a4-join' ? readHoldOf("we're on. come whenever. rae is live · transjesus.str · 41 here Join as maya") : id.startsWith('a4-') ? 2 : 0;
};
/** someone who answers at once */
const AT_ONCE = () => 0;

if (RUN === 'presses') {
  const out = {};
  for (const [name, door, policy] of [['reader-here', 'here', READER], ['atonce-here', 'here', AT_ONCE], ['reader-vr', 'vr', READER]]) {
    const { page, errors } = await openPage(door === 'vr' ? 'desktop' : 'desktop');
    const r = await drive4(page, { door, policy });
    // ⚑ S447 — the one round, read off the act's own timeline: how many times a request reached her glass, how far it was dragged,
    //   whether Rae held it, and what Junie's screen ever said
    const requests = r.tl.filter((x, i) => x.request && !(r.tl[i - 1]?.request)).length;
    const maxDrag = Math.max(0, ...r.tl.map((x) => x.request?.drag ?? 0));
    const heldEver = r.tl.some((x) => x.held && x.request), junieSaid = [...new Set(r.tl.map((x) => x.tiles.junie.text))].join(' || ');
    out[name] = { presses: r.R.presses, sessionClicks: r.R.clicks, screenCursorClicks: r.R.screenClicks.filter((c) => /friends|restored|invite|stream/.test(c.beat)), cursorLog: r.cursorLog.filter((c) => /friends|restored|invite|stream/.test(c.beat)),
      hitsSeen: r.hitsSeen, ledger: r.ledger, end: r.end, errors, requests, maxDrag: +maxDrag.toFixed(2), heldEver, junieSaid };
    console.log(`  requests that reached her glass: ${requests}; dragged to ${out[name].maxDrag}; held by Rae: ${heldEver}`);
    console.log(`\n— ${name} —`);
    for (const p2 of r.R.presses) console.log(`  her press ${p2.id} at ${p2.t} s (${p2.beat})`);
    for (const c of r.R.clicks) console.log(`  session cursor "${c.who}" pressed at ${c.t} s (${c.beat}) on [${c.under.join(', ')}]`);
    console.log(`  screen (L's) cursor presses in the act: ${out[name].screenCursorClicks.length}; controls published: ${r.hitsSeen.join(', ')}`);
    await page.close();
  }
  // a press on the Yes while the system's cursor drags the request: it is taken (the lost-press lesson)
  {
    const { page } = await openPage('desktop');
    let tried = false;
    const r = await drive4(page, { door: 'here', policy: (id) => (id === 'a3-yes' ? null : 0), stop: (x) => x.dark || x.t > 200,
      during: async (pg, x) => { if (!tried && x.request && x.request.drag >= 0.2 && !x.held) { tried = await pressId(pg, 'a3-yes'); await ff(pg, 0.1); } } });
    out.duringDrag = { tried, presses: r.R.presses, darkened: r.end.dark || !r.end.on, removed: r.ledger.filter((l) => l.startsWith('a3:removed')) };
    console.log(`\n— a press on the Yes while it is dragged — pressed ${tried}; taken: ${r.R.presses.some((p2) => p2.id === 'a3-yes')}; the session broke: ${out.duringDrag.darkened}`);
    await page.close();
  }
  report.presses = out;
  const all = ['reader-here', 'atonce-here', 'reader-vr'];
  const foreign = all.flatMap((k) => out[k].sessionClicks);
  check('friends-never-press', 'her friends never press on her glass: no cursor of theirs exists or presses (every press on the surface in the act is the system\'s or hers)', foreign.every((c) => c.who === 'system'), foreign);
  check('system-never-decides', 'the system\'s cursor never presses a decision of hers: its presses land on the request\'s title only, never on the Yes, the link or Join', foreign.every((c) => c.under.includes('request') && !c.under.includes('yes') && !c.under.includes('link')), foreign);
  check('no-l-cursor', 'no other cursor (L\'s, Second Thoughts\' own on the desktop) presses anything in beats 10–11', all.every((k) => out[k].screenCursorClicks.length === 0));
  check('her-presses', 'every press in the act is hers and is one of: the link, the Yes, Join as maya, dance · stay', all.every((k) => out[k].presses.every((p2) => /^a3-link$|^a3-yes$|^a4-join$|^a4-(?:dance|stay)$/.test(p2.id))), all.map((k) => out[k].presses.map((p2) => p2.id)));
  check('fight-reader', 'a reader sees the fight in turns: the system drags the first request once, then is held', out['reader-here'].sessionClicks.length === 1 && out['reader-vr'].sessionClicks.length === 1);
  // ⚑ S447 — one round
  check('one-request', `ONE ROUND: the request reaches her glass exactly once (${['reader-here', 'atonce-here', 'reader-vr'].map((k) => `${k} ${out[k].requests}`).join(', ')})`,
    ['reader-here', 'atonce-here', 'reader-vr'].every((k) => out[k].requests === 1));
  check('drag-held', `the reader's round: the system's cursor drags it (to ${out['reader-here'].maxDrag} / ${out['reader-vr'].maxDrag} of the way) and Rae holds it there, the request still on her glass`,
    ['reader-here', 'reader-vr'].every((k) => out[k].maxDrag > 0.1 && out[k].heldEver));
  check('no-again', `Junie never asks again: her screen never says "asking her again…" nor that it was taken back (${out['reader-here'].junieSaid.slice(-160)})`,
    ['reader-here', 'atonce-here', 'reader-vr'].every((k) => !/again|taken back/.test(out[k].junieSaid)));
  check('at-once-no-drag', 'someone who presses at once on the request is never dragged (the quick press works, as before)', out['atonce-here'].maxDrag === 0 && out['atonce-here'].sessionClicks.length === 0);
  check('drag-press-taken', 'a press on the Yes while it is being dragged is taken (never lost)', out.duringDrag.tried && out.duringDrag.presses.some((p2) => p2.id === 'a3-yes') && out.duringDrag.removed.length === 1);
  save('s444-presses.json');
}

if (RUN === 'waits') {
  const { page, errors } = await openPage('desktop');
  const r = await drive4(page, { door: 'here', policy: () => 0, wait120: ['a3-link', 'a3-yes', 'a4-join'] });
  report.waits = r.waits;
  for (const w of r.waits) console.log(`wait at ${w.id}: 120 s — pressed for her: ${w.pressedForHer}; still there: ${w.stillThere}; lines: ${JSON.stringify(w.lines)}; menu: ${JSON.stringify(w.menu)}`);
  for (const w of r.waits) {
    check(`wait-${w.id}`, `${w.id}: 120 s with no press — nothing pressed for her, it is still there`, !w.pressedForHer && w.stillThere && !w.joined === (w.id === 'a4-join' ? true : !w.joined));
    const line = w.lines[0];
    check(`why-${w.id}`, `${w.id}: they wait and say why, at about 20 s (${line ? `${line.who} at ${line.at} s: "${line.text}"` : 'none'})`, !!line && line.at >= 19 && line.at <= 22 && w.lines.length === 1);
    check(`menu-${w.id}`, `${w.id}: the game menu opens and closes during the wait, and the act's clock stops while it is open (${JSON.stringify(w.menu)})`, w.menu?.opened && w.menu?.closed && w.menu?.clockWhileOpen === 0);
  }
  report.errors = errors;
  await page.close();
  // never pressed: at the Join, beat 12 comes as built, drawn over the card
  {
    const p2 = await openPage('desktop');
    const r2 = await drive4(p2.page, { door: 'here', policy: (id) => (id === 'a4-join' ? null : 0), stop: (x) => x.stream.dark, maxSec: 700 });
    const inv = r2.tl.find((x) => x.page?.invite), band = r2.tl.find((x) => x.page?.band), term = r2.tl.find((x) => x.page?.terminated), dark = r2.tl.find((x) => x.stream.dark);
    report.missed = { invite: inv?.t, band: band?.t, bandAfter: band && inv ? +(band.t - inv.t).toFixed(1) : null, terminated: term?.t, dark: dark?.t, joinedEver: r2.tl.some((x) => x.stream.on && !x.stream.dark), presses: r2.R.presses };
    console.log(`never pressed: the card at ${inv?.t} s, the system's band over it ${report.missed.bandAfter} s later, terminated at ${term?.t} s, dark at ${dark?.t} s; the stream never on: ${!report.missed.joinedEver}`);
    check('missed', 'never pressed: nothing joins for her; after the cap beat 12 comes over the card (its band, then SESSION TERMINATED), then dark', !report.missed.joinedEver && band && term && dark && r2.R.presses.every((p3) => p3.id !== 'a4-join'));
    await p2.page.close();
  }
  save('s444-waits.json');
}

if (RUN === 'voice') {
  const { page, errors } = await openPage('desktop');
  const r = await drive4(page, { door: 'here', policy: READER, stop: (x) => x.stream.on });
  // one utterance = a voice's lines arriving at the same instant (a card's title and its line); each arrival must come after the one
  //   before has been held for its reading time (a different voice) — the same voice replacing its own line is noted, not failed
  const utt = [];
  for (const v of r.voices) { const u = utt[utt.length - 1]; if (u && u.who === v.who && Math.abs(u.t - v.t) < 0.05) u.text += ` · ${v.text}`; else utt.push({ ...v }); }
  const rows = utt.map((u, i) => { const n = utt[i + 1]; const gap = n ? +(n.t - u.t).toFixed(2) : null; const need = +readHoldOf(u.text).toFixed(2); return { ...u, next: n ? n.who : null, gap, need, ok: gap === null || gap >= need - 0.25 || (n && n.who === u.who) }; });
  report.voice = { utterances: rows, errors };
  for (const u of rows) console.log(`  ${String(u.t).padStart(6)} s  ${u.who.padEnd(8)} held ${String(u.gap).padStart(5)} s (reads in ${u.need} s)${u.ok ? '' : '  ← OVERLAP'} · ${u.text}`);
  const bad = rows.filter((u) => !u.ok);
  check('one-voice', `no two voices overlap: each line is held for its reading time before another voice comes (${rows.length} lines, beat 10 to her Join)`, bad.length === 0, bad);
  const same = rows.filter((u) => u.next === u.who && u.gap !== null && u.gap < u.need - 0.25);
  check('same-voice', `where one voice says two lines in a row faster than their reading time (named, not failed): ${same.map((u) => `${u.who} "${u.text}" ${u.gap}/${u.need} s`).join('; ') || 'none'}`, null);
  // the sign-out
  const so = rows.filter((u) => /signed out/.test(u.text));
  const s0 = r.tl.find((x) => /signed out/.test(x.sheet ?? '')), s1 = s0 ? r.tl.find((x) => x.t > s0.t && !/signed out/.test(x.sheet ?? '')) : null;
  const span = s0 && s1 ? +(s1.t - s0.t).toFixed(2) : null;
  const each = so.map((u, i) => ({ text: u.text, at: u.t, shown: i < so.length - 1 ? +(so[i + 1].t - u.t).toFixed(2) : span !== null ? +(s0.t + span - u.t).toFixed(2) : null }));
  report.signout = { lines: each, span };
  check('signout', `they sign out, one line each, in the system's own voice: ${each.map((u) => `"${u.text}" ${u.shown} s`).join(', ')} — ${span} s in all`, so.length === 2 && so.every((u) => u.who === 'system') && span !== null && span >= 3.5 && span <= 5.5);
  await page.close();
  save('s444-voice.json');
}

if (RUN === 'card') {
  const { page, errors } = await openPage('desktop');
  const r = await drive4(page, { door: 'here', policy: (id) => (id === 'a4-join' ? null : 0), stop: (x) => !!x.page?.invite && x.hits.includes('a4-join') });
  await freeze(page, false); await wait(600); await freeze(page, true);
  const card = await page.evaluate(() => {
    const a = window.__os.e4.browser.acts, s = a.screen, r0 = s.anchorOf('live-card'), b = window.__os.e4.browser.hits.find((h) => h.id === 'a4-join');
    return { rect: r0, join: b, page: { ...a.screen.page }, sounds: (window.__sounds ?? []).slice(-4).map((x) => x.name) };
  });
  const acts = JSON.parse(fs.readFileSync(path.resolve('data/dialog/s4_acts.json'), 'utf8')).act4.b11;
  report.card = { ...card, words: { invite: acts.invite.text, line: acts.card.line, join: acts.card.join, faces: acts.card.faces, live: acts.card.live, rae: acts.raeWait.text }, errors };
  console.log(JSON.stringify(report.card, null, 1));
  check('card', 'the live card is up: its rect, one button (Join as maya) published inside it', !!card.rect && !!card.join && card.join.x >= card.rect.x - 4 && card.join.x + card.join.w <= card.rect.x + card.rect.w + 4);
  await page.close();
  save('s444-card.json');
}

if (RUN === 'times') {
  report.times = {};
  for (const [name, policy] of [['reader', READER], ['atOnce', AT_ONCE]]) {
    const { page } = await openPage('desktop');
    // from the photographs (the session's last questions answered at once, the same in both), so the clock starts at the booking
    const r = await drive4(page, { jump: 'e4Act3Photo', policy, stop: (x) => x.stream.grow > 0 || x.stream.on, maxSec: 1500,
      during: async (pg) => { const n = await pg.evaluate(() => { const sh = window.__os.e4.browser.acts.shepherd; return sh.card?.chips?.length && sh.pressed < 0 ? 1 : 0; }); if (n) { await pressId(pg, 'a3-ans:0'); await ff(pg, 0.1); } } });
    const at = (pred) => { const e = r.tl.find(pred); return e ? e.t : null; };
    const booked = at((x) => x.booked), P = (id) => r.R.presses.find((p2) => p2.id === id)?.t ?? null;
    const rel = (t) => (t === null || booked === null ? null : +(t - booked).toFixed(1));
    report.times[name] = {
      booked: 0, frozen: rel(at((x) => x.frozen)), tell: rel(at((x) => !!x.msg)), link: rel(at((x) => x.msg?.link)), linkPressed: rel(P('a3-link')),
      junieTile: rel(at((x) => x.tiles.junie.on)), raeTile: rel(at((x) => x.tiles.rae.on)), request: rel(at((x) => !!x.request)), held: rel(at((x) => x.held)),
      yesPressed: rel(P('a3-yes')), dark: rel(at((x) => x.dark)), signedOut: rel(at((x) => x.tiles.rae.out)), restored: rel(at((x) => x.page?.sent)),
      iKnow: rel(at((x) => x.page?.answered)), invite: rel(at((x) => x.page?.invite)), join: rel(P('a4-join')), presses: r.R.presses.map((p2) => p2.id)
    };
    // ⚑ S447 — the friends' act from Junie's message to her Yes
    const T = report.times[name]; T.tellToYes = T.tell !== null && T.yesPressed !== null ? +(T.yesPressed - T.tell).toFixed(1) : null;
    T.requestToYes = T.request !== null && T.yesPressed !== null ? +(T.yesPressed - T.request).toFixed(1) : null;
    console.log(`${name}: ${JSON.stringify(report.times[name])}`);
    await page.close();
  }
  check('times', `from the booking to her Join: a reader ${report.times.reader.join} s, someone who answers at once ${report.times.atOnce.join} s; from Junie's message to her Yes: a reader ${report.times.reader.tellToYes} s, at once ${report.times.atOnce.tellToYes} s`, report.times.reader.join !== null && report.times.atOnce.join !== null);
  save('s444-times.json');
}

// ── FRAME: the headset (two eyes) at the friends (both doors), the invitation and the stream: draws per eye, frame cost (S443's) ──
const GLWRAP = () => {
  const gl = window.__app.graphicsDevice.gl, M = window.__gl = { tex: 0, bytes: 0, ms: 0, big: 0, sizes: {} };
  const wrap = (name, dims) => { const f = gl[name].bind(gl); gl[name] = (...a) => {
    const t0 = performance.now(); const r = f(...a); M.ms += performance.now() - t0;
    if (a[1] !== 0) return r;
    const [w, h] = dims(a); M.tex++; M.bytes += w * h * 4; if (w * h * 4 > 4e6) M.big++;
    const k = `${w}x${h}`; M.sizes[k] = (M.sizes[k] ?? 0) + 1; return r; }; };
  const src = (x) => (x && x.width ? [x.width, x.height] : [0, 0]);
  wrap('texImage2D', (a) => (a.length >= 9 ? [a[3], a[4]] : src(a[5])));
  wrap('texSubImage2D', (a) => (a.length >= 9 ? [a[4], a[5]] : src(a[6])));
};
async function measureXr(page, secs) {
  await page.evaluate(() => { const M = window.__gl; Object.assign(M, { tex: 0, bytes: 0, ms: 0, big: 0, sizes: {} }); window.__cbMs = []; window.__dc = []; window.__dcOn = true; });
  await wait(secs * 1000);
  return page.evaluate((secs) => {
    window.__dcOn = false;
    const M = window.__gl, f = window.__cbMs.slice(), n = Math.max(1, f.length), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
    const dc = (window.__dc ?? []).slice(2);
    return { seconds: secs, frames: f.length, fps: +(f.length / secs).toFixed(1), frameMsMedian: q(0.5), frameMsP95: q(0.95), uploadsPerSecond: +(M.tex / secs).toFixed(2),
      mbPerFrame: +(M.bytes / n / 1e6).toFixed(3), sizes: Object.fromEntries(Object.entries(M.sizes).sort((a, b) => b[1] - a[1]).slice(0, 4)), drawsPerEye: dc.length ? Math.max(...dc) : null };
  }, secs);
}
/** in the headset: a surface's degrees per pixel from the eye (its plane's world size, the eye's logical point) */
const GEO = (name, px) => {
  const app = window.__app, root = app.root;
  let v = null; root.forEach((n) => { if (!v && n.name === name && n.enabled) v = n; });
  if (!v) return null;
  const m = v.getWorldTransform().data, W = Math.hypot(m[0], m[1], m[2]), c = [m[12], m[13], m[14]];
  let cam = null; root.forEach((n) => { if (n.camera && n.enabled) cam = n; });
  const e = app.xr?.active && window.__xrComfort?.logicalPoint ? window.__xrComfort.logicalPoint(cam.getPosition().clone()) : cam.getPosition();
  const d = Math.hypot(c[0] - e.x, c[1] - e.y, c[2] - e.z), across = (2 * Math.atan(W / 2 / d) * 180) / Math.PI;
  return { plane: name, widthM: +W.toFixed(3), distM: +d.toFixed(3), degAcross: +across.toFixed(2), degPerPx: +(across / px).toFixed(4), pxPerDeg: +(px / across).toFixed(2) };
};
if (RUN === 'frame') {
  report.frame = {};
  const points = [
    ['vr-friends', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.held && !!${SH}.request`, 0.5))],
    ['here-friends', 'e4Act3Friends', LINK.concat(FR(`${SH}.held && !!${SH}.request`, 0.5))],
    ['invite', 'e4Act3Friends', LINK.concat(YESP, FR(`!!${PAGE}?.invite && ${HIT('a4-join')}`, 1))],
    ['stream', 'e4Act3Friends', LINK.concat(YESP, JOIN, FR(`${ST}.on && ${ST}.candles >= 5`, 1))]
  ];
  for (const [name, jump, steps] of points) {
    const { page, errors } = await openPage('xr');
    await page.evaluate(GLWRAP);
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    const log = []; await runSteps(page, steps, log);
    await freeze(page, false);
    const m = await measureXr(page, 5);
    // the text the friends' tiles carry, in degrees from the eye: the glass (VR door) or the monitor (here door); the reading floor
    //   is 0.8° (theme/fonts.ts LARGE_TEXT_MIN's ground)
    const geo = name === 'vr-friends' ? await page.evaluate(GEO, 'era4-visor', 512) : await page.evaluate(GEO, 'era3-device-monitor', 710);
    const lay = await page.evaluate(() => { const sh = window.__os.e4.browser.acts.shepherd; const t = sh.anchorOf('tile-junie'); return t ? { tileW: t.w, tileH: t.h } : null; });
    // the live card, in the headset: in view from the seat as the head rests (the room's own in-view test, as Part B's clock uses it),
    //   and its words' size in degrees
    let card = null;
    if (name === 'invite') card = await page.evaluate(() => {
      const b = window.__os.e4.browser, r = b.acts.screen.anchorOf('live-card');
      if (!r) return null;
      const u = (r.x + r.w / 2) / 710, v = (r.y + r.h / 2) / 384, corners = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]];
      return { rect: r, centreInView: b.inView ? b.inView(u, v) : null, cornersInView: b.inView ? corners.map(([x, y]) => b.inView(x / 710, y / 384)) : null };
    });
    report.frame[name] = { ...m, geo, lay, card, cardLineDeg: card && geo ? +(12 * geo.degPerPx).toFixed(3) : null, joinDeg: card && geo ? +(13 * geo.degPerPx).toFixed(3) : null, log, errors: errors.slice(0, 3) };
    console.log(`${name}: draws per eye ${m.drawsPerEye}, frame median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms (headless), ${m.uploadsPerSecond} uploads/s; ${JSON.stringify(geo)} ${JSON.stringify(lay)}`);
    await page.close();
    save('s444-frame.json');
  }
  // the angles: the glass's tile is (its width share × 512) px across; Junie's terminal type is 12 px in a 320 px picture
  const vr = report.frame['vr-friends'], here = report.frame['here-friends'];
  const ang = (geo, surfacePx, lay, size) => (geo && lay ? +(size * geo.degPerPx).toFixed(3) : null);
  const tileGlassPx = vr.lay ? vr.lay.tileW * 512 : null, tileMonPx = here.lay ? here.lay.tileW * 710 : null;
  report.angles = {
    vrGlass: vr.geo, hereMonitor: here.geo, tileGlassPx, tileMonitorPx: tileMonPx,
    terminalOnGlassPx: tileGlassPx ? +(12 * (tileGlassPx / 320)).toFixed(2) : null, terminalOnGlassDeg: tileGlassPx && vr.geo ? +(12 * (tileGlassPx / 320) * vr.geo.degPerPx).toFixed(3) : null,
    terminalOnMonitorPx: tileMonPx ? +(12 * (tileMonPx / 320)).toFixed(2) : null, terminalOnMonitorDeg: tileMonPx && here.geo ? +(12 * (tileMonPx / 320) * here.geo.degPerPx).toFixed(3) : null,
    captionOnGlassDeg: vr.geo ? +(14 * vr.geo.degPerPx).toFixed(3) : null, captionOnMonitorDeg: here.geo ? +(16 * here.geo.degPerPx).toFixed(3) : null,
    requestOnGlassDeg: vr.geo ? +(14 * vr.geo.degPerPx).toFixed(3) : null, floorDeg: 0.8
  };
  console.log(JSON.stringify(report.angles));
  const worst = Math.max(...Object.values(report.frame).map((x) => x.drawsPerEye ?? 0));
  check('draws', `the headset at the friends, the invitation and the stream: at most ${worst} draws per eye (≤ 75)`, worst <= 75);
  check('carried', `the tiles' own text is under the floor in the headset (glass ${report.angles.terminalOnGlassDeg}°, monitor ${report.angles.terminalOnMonitorDeg}° against 0.8°); the caption line that carries it is over it (glass ${report.angles.captionOnGlassDeg}°, monitor ${report.angles.captionOnMonitorDeg}°)`, (report.angles.captionOnGlassDeg ?? 0) >= 0.8 && (report.angles.captionOnMonitorDeg ?? 0) >= 0.8);
  save('s444-frame.json');
}

await browser.close();
