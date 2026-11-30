#!/usr/bin/env node
/**
 * ⚑ S445 (UiB job 42 Part E: less on the way; his headset run of 28 Nov, point 39) — MUM'S PAGES, HEDGE™ STAYING, LAMBYVISION
 * REACHED, THE REAL CLOCK, THE ROOM'S COLOURS: PHOTOGRAPHED AND MEASURED.
 *
 *     node tools/s445-probe.mjs --port 5856 --run stills --look desktop|phone|xr --build before|after [--only e01,e02]
 *     node tools/s445-probe.mjs --port 5856 --run mum    --build before|after   # what is left of Mum's pages; every press of it reachable
 *     node tools/s445-probe.mjs --port 5856 --run hedge  --build before|after   # HEDGE™ open, 180 s with no press (real time): still open; her close
 *     node tools/s445-probe.mjs --port 5856 --run offer  --build after          # LambyVision reached by both doors, by her press; the offer's words, when
 *     node tools/s445-probe.mjs --port 5856 --run clock  --build before|after   # the browser's clock set to two times of day: every 2026 clock
 *     node tools/s445-probe.mjs --port 5856 --run room   --build before|after   # the room's pixels, screens masked (compare with --run roomcmp)
 *     node tools/s445-probe.mjs --run roomcmp                                     # before vs after, pixel by pixel, screens masked
 *     node tools/s445-probe.mjs --port 5856 --run times  --build before|after   # 2026 from her wake to the Close: a reader, and at once
 *     node tools/s445-probe.mjs --port 5856 --run frame  --build before|after   # the headset: draws per eye and frame cost at each changed place
 *     node tools/s445-probe.mjs --port 5856 --run greeting --build after         # ⚑ S447: the clock at 08:00, 13:00, 19:00, 01:00: L's heading and
 *                                                                               #   its spoken opening match the time; the day stays Fri 23 Oct
 *     node tools/s445-probe.mjs --port 5856 --run pops   --build after           # ⚑ S447: the theme keeps its level through Shepherd's lines
 *
 * `?era=4`, each state by its review jump, then the visitor's own presses on the published rects (`__os.e4.pressBrowser` on the
 * monitor; the glass's `visorHits` through `handleClick`; the set in the room by a real click at its key's place on the page), and
 * the fiction's own time run in 0.1 s frames (`ff`: the app's own update loop, nothing skipped). The two-eye session mock is
 * tools/s437-frame-probe.mjs's (as in tools/s444-probe.mjs). The browser's clock is set with a Date shim before the page loads (the
 * device's clock is all the piece reads; nothing is asked of the network).
 *
 * Writes <out>/probes/s445-<run>-<…>.json and the stills to <out>/<build>/<look>/ (the monitor at 2× to <out>/<build>/close/).
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const RUN = flag('run', 'stills');
const PORT = Number(flag('port', 0)); if (!PORT && RUN !== 'roomcmp') throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const ONLY = flag('only', '') ? new Set(flag('only', '').split(',')) : null;
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S445'));
const SUB = flag('sub', BUILD);
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const urlFor = () => `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = RUN === 'roomcmp' ? null : await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const report = { run: RUN, look: LOOK, build: BUILD, at: new Date().toISOString(), checks: [], shots: [] };
const save = (name) => fs.writeFileSync(path.join(PROBES, name), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};
const done = async () => { if (browser) await browser.close(); };
process.on('unhandledRejection', async (e) => { console.error(e); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, unchanged; as tools/s444-probe.mjs) ───────────────────────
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

/** the browser's clock set to `hh:mm:ss` local time today (it runs on from there at the real rate): the piece reads only this */
function clockShim(target) {
  const R = Date, now0 = R.now(), d = new R(now0);
  const want = new R(d.getFullYear(), d.getMonth(), d.getDate(), target.h, target.m, target.s ?? 0, 0).getTime();
  const delta = want - now0;
  class D extends R {
    constructor(...a) { if (a.length === 0) super(R.now() + delta); else super(...a); }
    static now() { return R.now() + delta; }
  }
  D.UTC = R.UTC; D.parse = R.parse;
  window.Date = D;
  window.__clockShim = { target, delta };
}

// ── a page at Maya's seat, in a look ─────────────────────────────────────────────────────────────────────────────────────────────
async function openPage(look, { clock = null, init = null } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  if (clock) await page.evaluateOnNewDocument(clockShim, clock);
  if (init) await page.evaluateOnNewDocument(init);
  await page.evaluateOnNewDocument(() => {
    window.__sounds = [];
    const A = window.Audio;
    window.Audio = function (src) { const a = new A(src); const name = String(src || '').split('/').pop(); const play = a.play.bind(a);
      const rec = { name, t: performance.now() };
      a.play = () => { rec.t = performance.now(); window.__sounds.push(rec); return play(); }; return a; };
    window.Audio.prototype = A.prototype;
  });
  await page.goto(urlFor(), { waitUntil: 'load', timeout: 240000 });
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
const TV26 = `(window.__teachingTv().tvs.find((t) => t.tape === '2026'))`;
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
/** every string the monitor writes now (its words as drawn: the clock, the stamps), by drawing it once with fillText watched */
async function monitorWords(page) {
  return page.evaluate(() => {
    const sh = window.__os.e4, W = 710, H = 384, out = [];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const f = x.fillText.bind(x); x.fillText = (t, ...a) => { out.push(String(t)); return f(t, ...a); };
    sh.drawBrowser(x, W, H);
    return out;
  });
}
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
/** freeze the fiction's clock (the room and the acts stand still; a still is taken of exactly this state) */
const freeze = (page, on) => page.evaluate((on) => { window.__app.timeScale = on ? 0 : 1; }, on);
/** the 2026 set's state, in short */
const tvNow = (page) => page.evaluate(() => {
  const d = window.__teachingTv(); const t = d.tvs.find((x) => x.tape === '2026');
  return { state: t.state, pose: t.pose, held: t.held, beside: t.beside, t: t.t === null ? null : +(+t.t).toFixed(2), playing: t.state === 'playing', moment: d.moments['2026'], call: d.call.shown, glassOffer: d.call.glass, setDown: t.setDown };
});
/** a real press in the room at a world point (a mouse click on the page where that point is drawn), on the computer */
async function clickWorld(page, w) {
  const p = await page.evaluate((w) => {
    const cam = window.__app.root.findByName('camera'); const v = new (cam.getPosition().constructor)(w[0], w[1], w[2]);
    const s = cam.camera.worldToScreen(v); return { x: s.x, y: s.y, z: s.z };
  }, w);
  if (!p || p.z <= 0) return null;
  await freeze(page, false);
  await page.mouse.click(p.x, p.y);
  await wait(400);
  return p;
}

// ── a run's states: steps are ['until', src, ms] · ['ff', src, maxSec, step] · ['press', id] · ['wait', ms] · ['tick', sec] ───────
async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'thaw') { await freeze(page, false); continue; }
    if (kind === 'freeze') { await freeze(page, true); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'voiceoff') { const on = await page.evaluate(() => window.__os.e4.browser.acts.screen.voiceOn); if (on) await pressId(page, 'l-voice'); log.push(`voice off (was ${on})`); continue; }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120, st ?? 2); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
    // the story's own way on: whatever the act waits on (its `path`) is pressed as soon as it is published, until `a` holds
    if (kind === 'follow') {
      let ok = false, n = 0;
      for (let t = 0; t < (ms ?? 300); t += 0.25) {
        if (await page.evaluate(`!!(${a})`)) { ok = true; break; }
        const id = await page.evaluate(() => { const e4 = window.__os.e4, a = e4.browser.acts, live = new Set([...e4.browser.hits.map((h) => h.id), ...e4.visorHits.map((h) => h.id)]);
          return a.path.find((p) => live.has(p) && p !== 'a3-vr') ?? null; });
        if (id) { await pressId(page, id); n++; await ff(page, 0.2); continue; }
        await ff(page, 0.25);
      }
      log.push(`follow-until ${a.slice(0, 70)}: ${ok} (${n} presses)`);
      continue;
    }
    if (kind === 'eval') { const r = await page.evaluate(a); log.push(`eval: ${JSON.stringify(r)}`); continue; }
    const ok = await until(page, a, ms ?? 60000);
    log.push(`until ${a.slice(0, 80)}: ${ok}`);
  }
}

// ── THE SHOTS ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const LOOKS_ALL = ['desktop', 'phone', 'xr'];
const MAILCARD = [['ff', `${HIT('l-next')} && ${S}.cardNow === 'mail'`, 200, 0.5], ['tick', 1.2]];
const CLOCK_AT = { h: 21, m: 40, s: 5 };
// BEFORE (69a80480): the mail card; Mum's email (her four lines and her link); HEDGE™ brought by her Watch, beside the screen;
//   the set after L's next line (sent back to its shelf); the catch-up's end card; the clock at 21:40 (the menu bar, Kettle's
//   rows, the inbox, Dad's reply sent as her)
const BEFORE = [
  ['e01-mail-card', 'e4Act1Mail', MAILCARD],
  ['e02-mum-email', 'e4Act1Mail', MAILCARD.concat([['press', 'src:mail-mum'], ['tick', 1.2]])],
  ['e03-hedge-beside', 'e4Act1Mail', MAILCARD.concat([['press', 'src:mail-mum'], ['tick', 1.0], ['press', 'hedge-link'], ['tick', 2.5]])],
  ['e04-hedge-after-voice', 'e4Act1Mail', [['voiceoff']].concat(MAILCARD, [['press', 'src:mail-mum'], ['tick', 1.0], ['press', 'hedge-link'], ['tick', 2.5],
    ['press', 'page-back'], ['tick', 0.5], ['press', 'l-next'], ['ff', `${S}.cardNow === 'photos' && ${HIT('l-next')}`, 90, 0.5], ['press', 'l-next'],
    ['ff', `${S}.cardNow === 'lastnight' && ${HIT('l-next')}`, 90, 0.5], ['press', 'l-next'], ['ff', `${HIT('l-finish')}`, 90, 0.5], ['tick', 3]]), ['desktop', 'xr']],
  ['e05-catchup-end', 'e4Act1Photos', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120, 0.5], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60, 0.5],
    ['press', 'l-next'], ['ff', `${S}.cardNow === 'end'`, 60, 0.1], ['tick', 0.5]]],
  ['e06-clock-kettle', 'e4Act1', [['ff', HIT('l-catchup'), 40, 0.5], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30, 0.5], ['press', 'perm-once'],
    ['ff', `${S}.reading?.app === 'kettle'`, 30, 0.2], ['tick', 0.6]], ['desktop', 'phone'], CLOCK_AT],
  ['e07-clock-inbox', 'e4Act1Mail', [['ff', `${S}.reading?.app === 'lark'`, 60, 0.2], ['tick', 0.6]], ['desktop', 'phone'], CLOCK_AT],
  ['e08-clock-dad-sent', 'e4Act2', [['follow', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'dad' && !!${S}.page?.sent`, 300], ['tick', 0.5]], ['desktop', 'phone'], CLOCK_AT]
];
// AFTER (S445): Mum's link on L's mail card (no email page); HEDGE™ brought by it, beside the screen; the set still beside after L's
//   next line (paused, not sent back); L's one offer at the catch-up's end; the set it brings (stopped, ▶ hers); the clock at 21:40;
//   the set beside through the session in the headset door; the stream opening (the set back on its shelf)
const TO_END = [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120, 0.2], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60, 0.2], ['press', 'l-next']];
const LINKED = MAILCARD.concat([['press', 'hedge-link'], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['tick', 1.5]]);
const AFTER = [
  ['e01-mail-card', 'e4Act1Mail', MAILCARD],
  ['e03-hedge-beside', 'e4Act1Mail', LINKED],
  ['e04-hedge-after-voice', 'e4Act1Mail', [['voiceoff']].concat(LINKED, [['press', 'l-next'], ['ff', `${S}.cardNow === 'photos' && ${HIT('l-next')}`, 90, 0.2], ['press', 'l-next'],
    ['ff', `${S}.cardNow === 'lastnight' && ${HIT('l-next')}`, 90, 0.2], ['press', 'l-next'], ['ff', `${S}.cardNow === 'end'`, 60, 0.2],
    // (a review aid for the still only: ❚❚ on the set, so L's next line comes now rather than after the course; the hedge run presses it for real)
    ['eval', "window.__teachingTv.press('2026', 'tv-pause')"], ['ff', HIT('l-finish'), 30, 0.2], ['tick', 2]]), ['desktop', 'xr']],
  ['e05-offer', 'e4Act1Photos', TO_END.concat([['ff', HIT('lg-take'), 60, 0.2], ['tick', 0.6]])],
  ['e05b-offer-brought', 'e4Act1Photos', TO_END.concat([['ff', HIT('lg-take'), 60, 0.2], ['press', 'lg-take'], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['tick', 1.5]])],
  ['e06-clock-kettle', 'e4Act1', [['ff', HIT('l-catchup'), 40, 0.5], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30, 0.5], ['press', 'perm-once'],
    ['ff', `${S}.reading?.app === 'kettle'`, 30, 0.2], ['tick', 0.6]], ['desktop', 'phone'], CLOCK_AT],
  ['e07-clock-inbox', 'e4Act1Mail', [['ff', `${S}.reading?.app === 'lark'`, 60, 0.2], ['tick', 0.6]], ['desktop', 'phone'], CLOCK_AT],
  ['e08-clock-dad-sent', 'e4Act2', [['follow', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'dad' && !!${S}.page?.sent`, 300], ['tick', 0.5]], ['desktop', 'phone'], CLOCK_AT],
  // the set left beside her screen into Act III's headset door (the session on the glass) and the stream (it goes back as it opens)
  ['e09-session-hedge', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['eval', "window.__teachingTv.beside()"], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['press', 'a3-vr'],
    ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['eval', 'window.__os.e4.wear()'], ['ff', `${SH}.on && !!${SH}.card`, 200, 0.2], ['tick', 1]]],
  ['e10-stream-hedge', 'e4Act3Friends', [['eval', "window.__teachingTv.beside()"], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['eval', "window.__teachingTv.press('2026', 'tv-pause')"],
    ['ff', HIT('a3-link'), 160, 0.2], ['press', 'a3-link'], ['ff', `${SH}.said.length >= 1`, 400, 0.2], ['tick', 0.4], ['press', 'a3-yes'],
    ['ff', HIT('a4-join'), 300, 0.2], ['press', 'a4-join'], ['ff', `${A}.stream.on && ${A}.stream.candles >= 3`, 200, 0.2], ['tick', 3]]]
];

if (RUN === 'stills') {
  const list = (BUILD === 'before' ? BEFORE : AFTER).filter(([n, , , looks]) => (!ONLY || ONLY.has(n)) && (looks ?? LOOKS_ALL).includes(LOOK));
  const dir = path.join(OUT, SUB, LOOK), close = path.join(OUT, SUB, 'close');
  for (const [name, jump, steps, , clock] of list) {
    const { page, errors } = await openPage(LOOK, { clock: clock ?? null });
    const log = [];
    await freeze(page, true);
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await wait(800);
    await runSteps(page, steps, log);
    await freeze(page, true);
    let draws = null;
    if (LOOK === 'xr') {
      await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
      await wait(700);
      draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
      png(path.join(dir, `${name}_xr_${SUB}.png`), await grabEyes(page));
    } else {
      await wait(500);
      draws = await page.evaluate(() => window.__drawCalls ?? null);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}_${LOOK}_${SUB}.png`) });
    }
    if (LOOK === 'desktop') png(path.join(close, `${name}_monitor_${SUB}.png`), await monitorClose(page));
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts; return { beat: a.beat, card: a.screen.cardNow, page: a.screen.page?.kind ?? null, date: a.screen.date,
      hits: window.__os.e4.browser.hits.map((h) => h.id).slice(0, 40) }; });
    const tv = await tvNow(page);
    report.shots.push({ name, jump, draws, log, ...st, tv, errors: errors.slice(0, 4) });
    console.log(`${name} (${jump}) draws ${draws} beat ${st.beat} card ${st.card} page ${st.page} date "${st.date}" tv ${tv.pose}/${tv.state} · ${log.join(' · ')} · errors ${errors.length}`);
    await page.close();
    save(`s445-stills-${SUB}-${LOOK}${ONLY ? '-only-' + [...ONLY].join('_').slice(0, 60) : ''}.json`);
  }
  await done();
}

// ── HEDGE™: open, then 180 s of REAL time with no press (the fiction's own clock running at its own rate): still open; her close ──
if (RUN === 'hedge') {
  const cases = [
    // her email open (or, after, L's card: the link is on it), the set brought by her press, nothing pressed for 180 s
    ['on-the-card', MAILCARD],
    // the set brought, then she goes on through the catch-up to its end (L's next line arrives: a voice), nothing more pressed
    ['she-goes-on', MAILCARD.concat([['next-after-link']])],
    // (after) the set brought by L's offer at the catch-up's end (Bring it), ▶ hers, then nothing pressed for 180 s
    ...(BUILD === 'after' ? [['by-the-offer', [['ff', `${S}.cardNow === 'end'`, 120, 0.2]]]] : [])
  ];
  report.hedge = {};
  for (const [name, steps] of cases) {
    const { page, errors } = await openPage('desktop');
    const log = [];
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act1Mail'));
    await wait(800);
    // L's voice off: in headless Chrome a clip never reports its end, so L would read as speaking for ever and no new voice would
    //   ever arrive; with the switch off each line arrives as a real one does (her press: the switch is hers)
    await runSteps(page, [['voiceoff']], log);
    if (name === 'by-the-offer') {
      // from the photos card on: Next, Next, then the end card's rest and L's offer; Bring it (hers), then ▶ on the set (hers)
      await page.evaluate(() => window.__os.debugJump('e4Act1Photos')); await wait(800); await runSteps(page, [['voiceoff']], log);
      await runSteps(page, [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120, 0.2], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60, 0.2], ['press', 'l-next'],
        ['ff', HIT('lg-take'), 60, 0.2], ['press', 'lg-take'], ['ff', `${TV26}.pose === 'held'`, 20, 0.1]], log);
      const play = await page.evaluate(() => { const t = window.__teachingTv().tvs.find((x) => x.tape === '2026'); return t.targets.keys.find((k) => k.id === 'play')?.at ?? null; });
      const at = play ? await clickWorld(page, play) : null;
      log.push(`▶ clicked at ${at ? Math.round(at.x) + ',' + Math.round(at.y) : 'nowhere'}`);
      await freeze(page, true); await ff(page, 0.5);
    } else {
      await runSteps(page, steps.filter((s) => s[0] !== 'next-after-link'), log);
      // her press on the link (before: in Mum's email; after: on L's card)
      if (BUILD === 'before') { await pressId(page, 'src:mail-mum'); await ff(page, 1.0); }
      const linked = await pressId(page, 'hedge-link');
      log.push(`press hedge-link: ${linked}`);
      await ff(page, 2.5);
    }
    const t0 = await tvNow(page);
    if (steps.some((s) => s[0] === 'next-after-link')) {
      // she goes on: Next through the catch-up (the photos, last night) to its end, where L speaks again
      if (BUILD === 'before') { await pressId(page, 'page-back'); await ff(page, 0.5); }
      await runSteps(page, [['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 90, 0.2], ['press', 'l-next'],
        ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 90, 0.2], ['press', 'l-next'], ['ff', `${S}.cardNow === 'end'`, 60, 0.2]], log);
    }
    // 180 s of real time, the fiction's clock running (timeScale 1): sampled every 10 s
    await freeze(page, false);
    const samples = [];
    const tStart = Date.now();
    while (Date.now() - tStart < 180000) {
      await wait(10000);
      const x = await tvNow(page);
      const a = await page.evaluate(() => { const a = window.__os.e4.browser.acts; return { beat: a.beat, card: a.screen.cardNow, rows: a.screen.rows.length, guide: window.__os.lambyGuide.active ? window.__os.lambyGuide.view.text : null }; });
      samples.push({ s: Math.round((Date.now() - tStart) / 1000), ...x, ...a });
      console.log(`${name} +${Math.round((Date.now() - tStart) / 1000)} s: set ${x.pose}/${x.state} beside ${x.beside} t ${x.t} · beat ${a.beat} card ${a.card} guide ${a.guide ? 'up' : '-'}`);
    }
    const t180 = await tvNow(page);
    // her close: a real click on the set's ⏻ (the key that puts it back), where it is drawn on the page
    let closed = null;
    if (t180.held) {
      const key = await page.evaluate(() => { const t = window.__teachingTv().tvs.find((x) => x.tape === '2026'); return t.targets.keys.find((k) => k.id === 'power')?.at ?? null; });
      const at = key ? await clickWorld(page, key) : null;
      await wait(3000);
      closed = { clickedAt: at, after: await tvNow(page) };
    }
    report.hedge[name] = { log, start: t0, samples, at180: t180, closed, errors: errors.slice(0, 4) };
    check(`hedge-${name}-came`, `${name}: her press (${name === 'by-the-offer' ? 'Bring it, then ▶' : 'Watch, on the link'}) brought the set beside the screen`, t0.held && t0.beside, t0);
    check(`hedge-${name}-180`, `${name}: 180 s of real time with no press, the set is still beside the screen`, t180.held && t180.beside && t180.pose === 'held', samples.map((x) => `${x.s}s:${x.pose}`).join(' '));
    if (closed) check(`hedge-${name}-close`, `${name}: her press on its ⏻ puts it back`, closed.after.pose === 'returning' || closed.after.pose === 'rest', closed);
    await page.close();
    save(`s445-hedge-${BUILD}.json`);
  }
  await done();
}

// ── LAMBYVISION REACHED: by both doors (Mum's link on L's card; L's one offer), by her press; the offer's words and when ─────────────
const OSNAP = () => {
  const b = window.__os.e4.browser, a = b.acts, s = a.screen, g = window.__os.lambyGuide, d = window.__teachingTv(), t = d.tvs.find((x) => x.tape === '2026');
  return { t: +a.t.toFixed(2), beat: a.beat, card: s.cardNow, page: s.page?.kind ?? null, felt: a.feltNow || s.originalShown, respite: a.respite || a.stream.on, rest: a.tvRest,
    offer: g.active && g.view.rung === 'tvcall' ? g.view.text : null,
    moment: d.moments['2026'], set: { state: t.state, pose: t.pose, beside: t.beside }, hits: b.hits.map((h) => h.id).filter((id) => /^lg-|^hedge-link$|^l-next$|^l-finish$/.test(id)),
    hedge: window.__ledger().e4Space.filter((e) => e.id === 'a1:hedge').map((e) => e.witness), last: [...s.rows].reverse().find((r) => r.who === 'ai')?.text ?? '' };
};
if (RUN === 'offer') {
  report.offer = {};
  const WORDS = JSON.parse(fs.readFileSync(path.resolve('data/strings/teaching_tv.json'), 'utf8')).lamby;
  // A · the link: on L's mail card, her press brings the set beside the screen, playing; no offer is made later
  {
    const { page, errors } = await openPage('desktop');
    const log = [];
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act1Mail')); await wait(800);
    await runSteps(page, [['voiceoff']].concat(MAILCARD), log);
    const card = await page.evaluate(OSNAP);
    const noPage = !(await page.evaluate(() => window.__os.e4.browser.hits.some((h) => h.id === 'src:mail-mum')));
    const pressed = await pressId(page, 'hedge-link');
    await runSteps(page, [['ff', `${TV26}.pose === 'held'`, 20, 0.1]], log);
    const came = await page.evaluate(OSNAP);
    // she goes on to her search: ❚❚ (hers), Next, Next, Next, the catch-up's end (no rest: she reached the set), Finish it
    await runSteps(page, [['eval', "window.__teachingTv.press('2026', 'tv-pause')"], ['press', 'l-next'], ['ff', `${S}.cardNow === 'photos' && ${HIT('l-next')}`, 90, 0.2], ['press', 'l-next'],
      ['ff', `${S}.cardNow === 'lastnight' && ${HIT('l-next')}`, 90, 0.2], ['press', 'l-next'], ['ff', HIT('l-finish'), 60, 0.2]], log);
    const seen = [];
    for (let i = 0; i < 60; i++) { const x = await page.evaluate(OSNAP); if (x.offer) seen.push(x); await ff(page, 0.5); }
    const end = await page.evaluate(OSNAP);
    report.offer.link = { card, noPage, pressed, came, offersAfter: seen.length, end, log, errors: errors.slice(0, 3) };
    check('offer-link-on-card', 'Mum\'s link is on L\'s mail card (published: hedge-link), and there is no email page to open', card.hits.includes('hedge-link') && noPage, card.hits);
    check('offer-link-brings', 'her press on it brings the set beside the screen, playing; filed as hers (mail: from Mum)', came.set.pose === 'held' && came.set.beside && came.set.state === 'playing' && came.hedge.length === 1, { set: came.set, hedge: came.hedge });
    check('offer-link-no-offer', 'once she has reached it, L makes no offer at the catch-up\'s end, and the set still stands beside the screen', seen.length === 0 && end.moment.stage === 'idle' && end.set.pose === 'held', { seen: seen.length, moment: end.moment, set: end.set });
    await page.close();
  }
  // B · the offer: at the catch-up's end, L's own balloon; its words; when; Bring it · Not now · left to let go
  for (const answer of ['bring', 'notnow', 'letgo']) {
    const { page, errors } = await openPage('desktop');
    const log = [];
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act1Photos')); await wait(800);
    await runSteps(page, [['voiceoff']].concat(TO_END, [['ff', `${S}.cardNow === 'end'`, 60, 0.1]]), log);
    const endAt = (await page.evaluate(OSNAP)).t;
    let up = null;
    for (let i = 0; i < 300 && !up; i++) { const x = await page.evaluate(OSNAP); if (x.offer && x.hits.includes('lg-take')) up = x; else await ff(page, 0.1); }
    let after = null, played = null;
    if (up && answer === 'bring') {
      await pressId(page, 'lg-take');
      await runSteps(page, [['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['tick', 0.5]], log);
      after = await page.evaluate(OSNAP);
      const play = await page.evaluate(() => { const t = window.__teachingTv().tvs.find((x) => x.tape === '2026'); return t.targets.keys.find((k) => k.id === 'play')?.at ?? null; });
      const at = play ? await clickWorld(page, play) : null;
      await wait(2500); await freeze(page, true);
      played = { at, set: (await page.evaluate(OSNAP)).set };
    } else if (up && answer === 'notnow') {
      await pressId(page, 'lg-later');
      await ff(page, 3);
      after = await page.evaluate(OSNAP);
    } else if (up) {
      await ff(page, 20);
      after = await page.evaluate(OSNAP);
    }
    // the act goes on: L's next line comes once the offer is settled (and, brought and playing, once she pauses it: one voice)
    if (answer === 'bring') await page.evaluate(() => window.__teachingTv.press('2026', 'tv-pause'));
    await runSteps(page, [['ff', HIT('l-finish'), 60, 0.2]], log);
    const goes = await page.evaluate(OSNAP);
    report.offer[answer] = { endAt, up, wait: up ? +(up.t - endAt).toFixed(1) : null, after, played, goes, log, errors: errors.slice(0, 3) };
    console.log(`offer ${answer}: up ${!!up} after ${up ? (up.t - endAt).toFixed(1) : '-'} s "${up?.offer}" → set ${after?.set?.pose}/${after?.set?.state} · goes on: ${goes.hits.includes('l-finish')} · hedge ${JSON.stringify(goes.hedge)}`);
    check(`offer-${answer}-made`, `${answer}: L's offer comes at the catch-up's end, in L's window, with its own words`, !!up && up.offer === WORDS.call.e4 && up.card === 'end', up ? { text: up.offer, at: +(up.t - endAt).toFixed(1) } : null);
    if (answer === 'bring') {
      check('offer-bring-beside-stopped', 'Bring it (hers) brings the set beside the screen, stopped on its label: nothing plays until her ▶', after?.set.pose === 'held' && after?.set.beside && after?.set.state === 'leader', after?.set);
      check('offer-bring-play', 'her ▶ on the set (a real click) plays the course', played?.set.state === 'playing', played);
      check('offer-bring-filed', 'her yes is filed as hers', goes.hedge.length === 1 && /offered/.test(goes.hedge[0]), goes.hedge);
      check('offer-bring-stays', 'L\'s next line comes and the set stays beside the screen (paused)', goes.hits.includes('l-finish') && goes.set.pose === 'held', goes.set);
    }
    if (answer === 'notnow') check('offer-notnow', 'Not now: nothing comes, the set waits lit on her shelf, nothing filed as hers, the act goes on', after?.set.pose === 'rest' && after?.set.state !== 'off' && goes.hedge.length === 0 && goes.hits.includes('l-finish'), after?.set);
    if (answer === 'letgo') check('offer-letgo', 'left unanswered, the offer lets go by itself (the set lit on her shelf) and the act goes on', !after?.offer && after?.set.pose === 'rest' && goes.hits.includes('l-finish'), after);
    await page.close();
  }
  // C · the lit set on her shelf, pressed (a real click on it, after Not now): it comes beside her screen, stopped
  {
    const { page, errors } = await openPage('desktop');
    const log = [];
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act1Photos')); await wait(800);
    await runSteps(page, [['voiceoff']].concat(TO_END, [['ff', HIT('lg-later'), 60, 0.2], ['press', 'lg-later'], ['tick', 3]]), log);
    const at = await page.evaluate(() => { const t = window.__teachingTv().tvs.find((x) => x.tape === '2026'); return t.targets.glass; });
    // her look turned to her shelf (what her drag does; the seat does not move), then a real click where the set is drawn
    const look = await page.evaluate((w) => {
      const p = window.__camPose(), dx = w[0] - p.x, dy = w[1] - p.y, dz = w[2] - p.z, len = Math.hypot(dx, dy, dz);
      const yaw = Math.atan2(-dx, -dz) * 180 / Math.PI, pitch = Math.asin(dy / len) * 180 / Math.PI;
      window.__camFree(p.x, p.y, p.z, pitch, yaw); window.__app.update(0);
      return { yaw: +yaw.toFixed(1), pitch: +pitch.toFixed(1), from: { yaw: +p.yaw.toFixed(1), pitch: +p.pitch.toFixed(1) } };
    }, at);
    log.push(`look to the shelf ${JSON.stringify(look)}`);
    await wait(800);
    const clicked = await clickWorld(page, at);
    await wait(2500); await freeze(page, true);
    const x = await page.evaluate(OSNAP);
    report.offer.pick = { clicked, set: x.set, log, errors: errors.slice(0, 3) };
    check('offer-pick', 'after Not now, a real click on the lit set on her shelf brings it to her (beside her screen where there is room in her look, else before her eyes)', x.set.pose === 'held', { clicked, set: x.set });
    await page.close();
  }
  save('s445-offer-after.json');
  await done();
}

// ── THE POPPING IN THE SOUND (his point 39; NOT changed here: found and reported) — every volume change of every clip in the session ──
if (RUN === 'pops') {
  // the element's own (native) volume, watched from before the page loads: the mixer (src/audio/mix.ts) keeps the native setter it
  //   finds at load, so the watch must be in place first; each change is logged with the act's clock and the line on the session
  const { page, errors } = await openPage('desktop', { init: () => {
    window.__vol = [];
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
    Object.defineProperty(HTMLMediaElement.prototype, 'volume', { configurable: true, get() { return d.get.call(this); },
      set(v) { const name = String(this.src || '').split('/').pop(); const was = d.get.call(this); const a = window.__os?.e4?.browser?.acts;
        if (Math.abs(was - v) > 1e-3) window.__vol.push({ name, from: +was.toFixed(3), to: +(+v).toFixed(3), t: a ? +a.t.toFixed(2) : null, line: a?.shepherd?.line ?? '' }); d.set.call(this, v); } });
  } });
  await freeze(page, true);
  await page.evaluate(() => window.__os.debugJump('e4Act3')); await wait(800);
  const log = [];
  await runSteps(page, [['ff', HIT('a3-here'), 60, 0.5], ['press', 'a3-here'], ['follow', `${SH}.booked`, 900]], log);
  const vol = await page.evaluate(() => window.__vol);
  const sounds = await page.evaluate(() => window.__sounds.map((x) => x.name));
  const theme = vol.filter((v) => /restorify_media_theme/.test(v.name));
  const said = new Set(theme.map((v) => v.line).filter(Boolean));
  report.pops = { theme, ducks: theme.filter((v) => v.to < v.from).length, rises: theme.filter((v) => v.to > v.from).length, lines: said.size,
    other: vol.filter((v) => !/restorify_media_theme/.test(v.name)).slice(0, 40), started: sounds, log, errors: errors.slice(0, 3) };
  console.log(`theme volume steps: ${report.pops.ducks} down, ${report.pops.rises} up, over ${said.size} spoken lines; other volume changes ${report.pops.other.length}; clips started ${sounds.length}`);
  // ⚑ S447 (his E7 of 30 Nov: "remove the drop") — the session's theme keeps its level through every line of Shepherd's
  //   (the theme's own level is set once as it starts, before any line: 1 → its level; that is not a step under a line)
  const spoken = sounds.filter((n) => /^l_b9_|^l_b10_/.test(n));
  const steps = theme.slice(1);
  report.pops.shepherdClips = spoken; report.pops.firstSet = theme[0] ?? null; report.pops.stepsAfterStart = steps;
  check('no-drop', `the theme's volume never steps after it starts (${theme[0] ? `set once as it starts, ${theme[0].from} → ${theme[0].to} at ${theme[0].t} s` : 'never set'}; then ${steps.filter((v) => v.to < v.from).length} down, ${steps.filter((v) => v.to > v.from).length} up) while ${spoken.length} of Shepherd's clips play (${[...new Set(spoken)].join(', ')})`,
    steps.length === 0 && spoken.length > 0 && sounds.some((n) => /restorify_media_theme/.test(n)));
  save(`s445-pops-${BUILD}.json`);
  await done();
}

// ── ⚑ S447 — THE GREETING FOLLOWS HER CLOCK (his E6 of 30 Nov, "replace"): the heading of L's conversation and the first sentence of
//   its spoken line, at four times of day; the day stays Fri 23 Oct ────────────────────────────────────────────────────────────────
if (RUN === 'greeting') {
  const acts = JSON.parse(fs.readFileSync(path.resolve('data/dialog/s4_acts.json'), 'utf8'));
  const G = acts.screen.os.greeting, H = acts.act1.b1.hello;
  const TIMES = [[{ h: 8, m: 0, s: 5 }, 'morning'], [{ h: 13, m: 0, s: 5 }, 'afternoon'], [{ h: 19, m: 0, s: 5 }, 'evening'], [{ h: 1, m: 0, s: 5 }, 'late']];
  const ALL = Object.entries(G).filter(([k]) => !k.startsWith('_')).map(([, v]) => v.text.replace(/\s*✦$/, ''));
  report.greeting = {};
  for (const [T, part] of TIMES) {
    const label = `${String(T.h).padStart(2, '0')}:${String(T.m).padStart(2, '0')}`;
    const want = { heading: G[part].text.replace(/\s*✦$/, ''), clip: part === 'morning' ? H.audio : H.at[part].audio, seconds: part === 'morning' ? H.seconds : H.at[part].seconds };
    const { page, errors } = await openPage('desktop', { clock: T });
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act1'));
    await wait(800);
    const log = [];
    await runSteps(page, [['ff', HIT('l-catchup'), 40, 0.5], ['tick', 0.5]], log);
    // (L's lines are drawn a word and a space at a time: the words are joined and their spaces made single)
    const words = await monitorWords(page), all = words.join(' ').replace(/\s+/g, ' ');
    const sounds = await page.evaluate(() => window.__sounds.map((x) => x.name));
    const hellos = sounds.filter((n) => /^l_a1_hello/.test(n));
    const bar = words.find((w) => /23 Oct/.test(w)) ?? null;
    const shown = ALL.filter((g) => all.includes(g));
    // the clip's real length against the line's `seconds` (the director holds the line for max(reading, seconds + a breath))
    const dur = await page.evaluate(async (name) => { const a = new Audio(`/assets/audio/${name}`); await new Promise((r) => { a.addEventListener('loadedmetadata', r); a.addEventListener('error', r); }); return a.duration; }, want.clip);
    report.greeting[label] = { part, want, shown, hellos, bar, clipSeconds: Number.isFinite(dur) ? +dur.toFixed(2) : null, log, errors: errors.slice(0, 3) };
    console.log(`${label} (${part}): heading ${JSON.stringify(shown)}; spoken ${JSON.stringify(hellos)}; bar "${bar}"; clip ${dur?.toFixed?.(2)} s against seconds ${want.seconds}`);
    check(`greeting-${label}`, `at ${label} L's heading is "${G[part].text}" (and no other greeting), its spoken opening is ${want.clip} (${want.seconds} s; the file ${Number.isFinite(dur) ? dur.toFixed(2) : '?'} s), the day Fri 23 Oct`,
      shown.length === 1 && shown[0] === want.heading && hellos.length === 1 && hellos[0] === want.clip && !!bar && bar.startsWith('Fri 23 Oct') && Number.isFinite(dur) && Math.abs(dur - want.seconds) <= 0.06);
    await page.close();
  }
  save(`s445-greeting-${BUILD}.json`);
  await done();
}

// ── THE CLOCK: the browser's clock set to two times of day; every 2026 clock; the day stays Fri 23 Oct ──────────────────────────────
const HHMM = /\b([01]\d|2[0-3]):([0-5]\d)\b/g;
const minOf = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
if (RUN === 'clock') {
  const TIMES = [{ h: 7, m: 15, s: 5 }, { h: 21, m: 40, s: 5 }, { h: 2, m: 30, s: 5 }];
  // the places a 2026 clock or stamp is drawn: [name, jump, steps]
  const PLACES = [
    ['greeting', 'e4Act1', [['ff', HIT('l-catchup'), 40, 0.5], ['tick', 0.5]]],
    ['kettle-list', 'e4Act1', [['ff', HIT('l-catchup'), 40, 0.5], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30, 0.5], ['press', 'perm-once'], ['ff', `${S}.reading?.app === 'kettle'`, 30, 0.2], ['tick', 0.5]]],
    ['kettle-lot', 'e4Act1Messages', [['ff', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'lot'`, 90, 0.2], ['tick', 0.3]]],
    ['dad-original', 'e4Act1Messages', [['ff', HIT('orig:dad'), 90, 0.5], ['press', 'orig:dad'], ['tick', 1.0]]],
    ['inbox', 'e4Act1Mail', [['ff', `${S}.reading?.app === 'lark'`, 60, 0.2], ['tick', 0.5]]],
    ['mail-clinic', 'e4Act1Mail', MAILCARD.concat([['press', 'src:mail-clinic'], ['tick', 1.0]])],
    ['mail-meridian', 'e4Act1Mail', MAILCARD.concat([['press', 'src:mail-meridian'], ['tick', 1.0]])],
    ['lastnight', 'e4Act1Photos', [['ff', `${S}.reading?.app === 'search'`, 120, 0.2], ['tick', 0.5]]],
    ['dad-sent', 'e4Act2', [['follow', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'dad' && !!${S}.page?.sent`, 300], ['tick', 0.5]]],
    ['act2-kettle', 'e4Act2', [['follow', `${S}.page?.kind === 'kettle'`, 200, 0.2], ['tick', 0.5]]],
    ['junie-thread', 'e4Act3Friends', [['ff', HIT('a3-link'), 160, 0.2], ['press', 'a3-link'], ['ff', `${SH}.said.length >= 1`, 400, 0.2], ['tick', 0.4], ['press', 'a3-yes'],
      ['ff', `${S}.page?.kind === 'junie' && ${S}.page?.sent`, 120, 0.2], ['tick', 1.0]]],
    // the era's end (the update failing on her dark monitor): whatever the monitor still writes
    ['the-end', 'e4Act4End', [['ff', `${A}.beat === 'end'`, 200, 0.5], ['tick', 3]]]
  ];
  report.clock = {};
  for (const T of TIMES) {
    const label = `${String(T.h).padStart(2, '0')}:${String(T.m).padStart(2, '0')}`;
    report.clock[label] = {};
    for (const [name, jump, steps] of PLACES) {
      const { page, errors } = await openPage('desktop', { clock: T });
      const log = [];
      await freeze(page, true);
      await page.evaluate((j) => window.__os.debugJump(j), jump);
      await wait(800);
      await runSteps(page, steps, log);
      const words = await monitorWords(page);
      const now = await page.evaluate(() => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; });
      const stamps = [...new Set(words.flatMap((w) => [...w.matchAll(HHMM)].map((m) => m[0])))];
      const bar = words.find((w) => /^\w{3} \d{1,2} \w{3}/.test(w) && HHMM.test(w)) ?? null; HHMM.lastIndex = 0;
      const dayLine = words.find((w) => w.includes('23 Oct')) ?? null;
      report.clock[label][name] = { now, bar, dayLine, stamps, words: words.filter((w) => HHMM.test(w) || /now/i.test(w)).slice(0, 40), log, errors: errors.slice(0, 3) };
      HHMM.lastIndex = 0;
      console.log(`${label} ${name}: now ${now} bar "${bar}" stamps ${stamps.join(' ')}`);
      await page.close();
    }
    // the minute turning: the page's own clock waited to :50 of its minute, the menu bar read; then 12 s of real time: the next minute
    {
      const { page } = await openPage('desktop', { clock: { h: T.h, m: T.m, s: 5 } });
      await page.evaluate(() => window.__os.debugJump('e4Act1'));
      await until(page, HIT('l-catchup'), 40000);
      await page.waitForFunction(() => { const s = new Date().getSeconds(); return s >= 48 && s <= 52; }, { timeout: 70000, polling: 250 });
      const at0 = await page.evaluate(() => new Date().toTimeString().slice(0, 8));
      const b0 = (await monitorWords(page)).find((w) => /23 Oct/.test(w)) ?? null;
      await wait(12000);
      const at1 = await page.evaluate(() => new Date().toTimeString().slice(0, 8));
      const b1 = (await monitorWords(page)).find((w) => /23 Oct/.test(w)) ?? null;
      report.clock[label].turn = { before: b0, after: b1, at0, at1 };
      console.log(`${label} the minute turning: "${b0}" at ${at0} → "${b1}" at ${at1}`);
      await page.close();
    }
  }
  // checks
  for (const [label, places] of Object.entries(report.clock)) {
    const want = minOf(label);
    const bars = Object.entries(places).filter(([k]) => k !== 'turn').map(([k, v]) => [k, v]);
    // (a place whose monitor draws no menu bar — the era's end, the dark screen — is named and passed over; any day line it does write is checked)
    const barOk = bars.filter(([k, v]) => k !== 'the-end' || v.bar).every(([, v]) => v.bar && v.bar.startsWith('Fri 23 Oct') && Math.abs(minOf(v.bar.match(HHMM)[0]) - minOf(v.now)) <= 1 && (HHMM.lastIndex = 0, true));
    HHMM.lastIndex = 0;
    check(`clock-${label}-bar`, `at ${label} the menu bar shows that time and the day Fri 23 Oct, at every place`, barOk, bars.map(([k, v]) => `${k}: ${v.bar}`).join(' | '));
    const late = bars.flatMap(([k, v]) => v.stamps.filter((s) => s !== '23:48' && minOf(s) > minOf(v.now) + 1).map((s) => `${k} ${s}`));
    check(`clock-${label}-stamps`, `at ${label} no stamp of today is later than the clock (last night's 23:48 is yesterday's)`, late.length === 0, late.join(', ') || 'none');
    const t = places.turn; const tm = (s) => (s ? minOf(s.match(HHMM)[0]) : -1); HHMM.lastIndex = 0;
    check(`clock-${label}-turn`, `the menu bar follows the minute as it turns (read at :48–:52 of a minute and again 12 s later)`, t && t.before && t.after && tm(t.after) === (tm(t.before) + 1) % 1440, t);
    HHMM.lastIndex = 0;
    void want;
  }
  save(`s445-clock-${BUILD}.json`);
  await done();
}

// ── THE ROOM'S COLOURS: the room at the seat, the screens masked; the specks (dust) off in both builds ─────────────────────────────
const ROOM_STATES = [
  ['act1', 'e4Act1', [['ff', HIT('l-catchup'), 40, 0.5], ['tick', 1]]],
  ['act2', 'e4Act2', [['follow', `${S}.page?.kind === 'kettle'`, 200, 0.5], ['tick', 30]]],
  ['act3', 'e4Act3Here', [['ff', `${SH}.on`, 200, 0.5], ['tick', 30]]]
];
const ROOM_LOOKS = [['desk', 0, 0], ['left', 50, -5], ['right', -50, -5], ['back', 180, 0]];
if (RUN === 'room') {
  const dir = path.join(OUT, 'probes', `room-${BUILD}`);
  fs.mkdirSync(dir, { recursive: true });
  report.room = {};
  for (const [name, jump, steps] of ROOM_STATES) {
    const { page, errors } = await openPage('desktop');
    const log = [];
    await freeze(page, true);
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await wait(800);
    await runSteps(page, steps, log);
    await page.evaluate(() => { const s = window.__app.root.findByName('room-specks'); if (s) s.enabled = false; });
    const base = await page.evaluate(() => window.__camPose());
    report.room[name] = { log, base, looks: {} };
    for (const [look, dyaw, dpitch] of ROOM_LOOKS) {
      await page.evaluate((b, dy, dp) => window.__camFree(b.x ?? b.pos?.[0], b.y ?? b.pos?.[1], b.z ?? b.pos?.[2], (b.pitch ?? 0) + dp, (b.yaw ?? 0) + dy), base, dyaw, dpitch);
      await page.evaluate(() => { window.__app.timeScale = 0; window.__app.update(0); });
      await wait(900);
      // the screens' rects on the page (the monitor's glass, the set's glass if lit, every era3-device screen and the calendar's page is the room's)
      const masks = await page.evaluate(() => {
        const cam = window.__app.root.findByName('camera'), out = [];
        const names = ['era3-device-monitor', 'era3-device-workstation', 'teaching-tv-2026', 'teaching-tv-2016', 'teaching-tv-1997'];
        const V = cam.getPosition().constructor;
        for (const n of names) {
          const e = window.__app.root.findByName(n); if (!e || !e.enabled) continue;
          const ri = (e.render?.meshInstances ?? []).concat(...e.find((x) => !!x.render).map((x) => x.render.meshInstances));
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for (const mi of ri) {
            const b = mi.aabb, c = b.center, h = b.halfExtents;
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
              const s = cam.camera.worldToScreen(new V(c.x + sx * h.x, c.y + sy * h.y, c.z + sz * h.z));
              if (s.z <= 0) continue; x0 = Math.min(x0, s.x); y0 = Math.min(y0, s.y); x1 = Math.max(x1, s.x); y1 = Math.max(y1, s.y);
            }
          }
          if (x1 > x0) out.push({ n, x0: Math.floor(x0) - 4, y0: Math.floor(y0) - 4, x1: Math.ceil(x1) + 4, y1: Math.ceil(y1) + 4 });
        }
        return out;
      });
      const file = path.join(dir, `${name}-${look}.png`);
      await page.screenshot({ path: file });
      report.room[name].looks[look] = { file, masks };
      console.log(`room ${name} ${look}: masks ${masks.map((m) => m.n).join(', ')}`);
    }
    report.room[name].errors = errors.slice(0, 3);
    await page.close();
  }
  save(`s445-room-${BUILD}.json`);
  await done();
}
if (RUN === 'roomcmp') {
  // compared in Chrome's own canvas (no image library): both builds' frames, the union of both builds' screen masks left out
  const b = JSON.parse(fs.readFileSync(path.join(PROBES, 's445-room-before.json'), 'utf8')).room;
  const a = JSON.parse(fs.readFileSync(path.join(PROBES, 's445-room-after.json'), 'utf8')).room;
  const br = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ARGS });
  const page = await br.newPage();
  report.compare = {};
  for (const name of Object.keys(b)) for (const look of Object.keys(b[name].looks)) {
    const fb = b[name].looks[look], fa = a[name]?.looks[look]; if (!fa) continue;
    const masks = [...fb.masks, ...fa.masks];
    const r = await page.evaluate(async (u1, u2, masks) => {
      const load = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = u; });
      const [i1, i2] = await Promise.all([load(u1), load(u2)]);
      const W = i1.width, H = i1.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      g.drawImage(i1, 0, 0); const d1 = g.getImageData(0, 0, W, H).data; g.clearRect(0, 0, W, H); g.drawImage(i2, 0, 0); const d2 = g.getImageData(0, 0, W, H).data;
      const k = W / 1280;   // the page's CSS px → the shot's px (deviceScaleFactor 2)
      const masked = (x, y) => masks.some((m) => x >= m.x0 * k && x <= m.x1 * k && y >= m.y0 * k && y <= m.y1 * k);
      let n = 0, diff = 0, big = 0, maxd = 0, sum = 0;
      const m1 = [0, 0, 0], m2 = [0, 0, 0];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (masked(x, y)) continue;
        n++; const i = (y * W + x) * 4, d = Math.max(Math.abs(d1[i] - d2[i]), Math.abs(d1[i + 1] - d2[i + 1]), Math.abs(d1[i + 2] - d2[i + 2]));
        for (let c = 0; c < 3; c++) { m1[c] += d1[i + c]; m2[c] += d2[i + c]; }
        if (d > 0) diff++; if (d > 8) big++; if (d > maxd) maxd = d; sum += d;
      }
      // the room's colour, as an average over every unmasked pixel (R, G, B, 0–255): a light or a material that changed moves it
      const mean = (m) => m.map((v) => +(v / Math.max(1, n)).toFixed(3));
      return { pixels: n, differing: diff, over8: big, share: +(big / Math.max(1, n) * 100).toFixed(4), maxDelta: maxd, meanDelta: +(sum / Math.max(1, n)).toFixed(4),
        colourBefore: mean(m1), colourAfter: mean(m2), colourShift: +Math.max(...mean(m1).map((v, c) => Math.abs(v - mean(m2)[c]))).toFixed(3) };
    }, 'data:image/png;base64,' + fs.readFileSync(fb.file).toString('base64'), 'data:image/png;base64,' + fs.readFileSync(fa.file).toString('base64'), masks);
    report.compare[`${name}-${look}`] = r;
    console.log(`${name}-${look}: ${JSON.stringify(r)}`);
  }
  const all = Object.values(report.compare);
  check('room-colours', 'the room\'s colour (screens masked; the average R, G, B of every other pixel) is the same before and after, in every state and look (within 0.1 of 255)', all.every((r) => r.colourShift <= 0.1), Object.fromEntries(Object.entries(report.compare).map(([k, r]) => [k, r.colourShift])));
  check('room-pixels', 'pixels that differ by more than 8 of 255 (screens masked), in every state and look: under 0.01 % of the view (the floating dust and a screen\'s edge the mask misses, never a surface)', all.every((r) => r.share < 0.01), Object.fromEntries(Object.entries(report.compare).map(([k, r]) => [k, `${r.over8} px (${r.share} %)`])));
  save('s445-roomcmp.json');
  await br.close();
}

// ── TIMES: 2026 from her wake (the greeting) to the Close (the era handed on), a reader and a visitor who presses at once ───────────
const readHoldOf = (text) => { const n = String(text).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; return n ? 2 + 0.4 * n : 0; };
const SNAPT = () => {
  const e4 = window.__os.e4, b = e4.browser, a = b.acts, s = a.screen, sh = a.shepherd;
  const card = s.card ? [s.card.head, s.card.line ?? '', ...(s.card.lines ?? []).map((l) => l.text)].join(' ') : '';
  const last = [...s.rows].reverse().find((r) => r.who === 'ai');
  const chips = (s.chips ?? []).map((c) => c.label).join(' ');
  const shc = sh.card ? [sh.card.text ?? sh.card.title ?? '', ...(sh.card.rows ?? []), ...(sh.card.chips ?? []).map((c) => c.label ?? c)].join(' ') : '';
  const guide = window.__os.lambyGuide.active && window.__os.lambyGuide.view.rung === 'tvcall' ? window.__os.lambyGuide.view.text : null;
  return { t: +a.t.toFixed(2), beat: a.beat, path: [...a.path], hits: b.hits.map((h) => h.id), visor: e4.visorHits.map((h) => h.id), card, last: last?.text ?? '', chips, shc, guide,
    headsetWait: a.headsetWait, ready: !!e4.deviceReady, worn: !!e4.worn, done: window.__ledger().e4Space.some((e) => e.id === 'laptop'), stepWait: a.stepWait };
};
async function driveEra(page, { door = 'here', reader = false, maxSec = 3600 } = {}) {
  await freeze(page, true);
  await page.evaluate(() => window.__os.debugJump('e4Act1'));
  await wait(800);
  await runSteps(page, [['voiceoff']], []);   // (as in the hedge run: a clip's end is never heard in headless Chrome)
  const presses = [], beats = [];
  let t0 = null, readFor = '', lastBeat = '';
  for (let n = 0; n < maxSec * 2; n++) {
    const x = await page.evaluate(SNAPT);
    if (t0 === null && x.beat) t0 = x.t;
    if (x.beat !== lastBeat) { beats.push({ beat: x.beat, at: +(x.t - (t0 ?? x.t)).toFixed(1) }); lastBeat = x.beat; }
    if (x.done) return { total: +(x.t - t0).toFixed(1), presses, beats };
    // the VR door: the headset is put on once it is ready (the shell's one touch: what her press on it does)
    if (door === 'vr' && x.headsetWait && x.ready && !x.worn) { await page.evaluate(() => window.__os.e4.wear()); presses.push({ id: 'wear', at: +(x.t - t0).toFixed(1) }); await ff(page, 0.5); continue; }
    const live = new Set([...x.hits, ...x.visor]);
    let id = null;
    // LambyVision's offer (after): the walk's answer is hers, Not now
    if (x.guide && live.has('lg-later')) id = 'lg-later';
    else {
      const pick = x.path.filter((p) => live.has(p));
      if (pick.includes('a3-vr') || pick.includes('a3-here')) id = door === 'vr' ? 'a3-vr' : 'a3-here';
      else if (pick.length) id = pick.includes('perm-once') ? 'perm-once' : pick[0];
      else if (!reader && x.stepWait && live.has('st-next')) id = 'st-next';   // at once: she presses Second Thoughts' Next herself
    }
    if (id) {
      const key = `${x.beat}|${id}|${x.card}|${x.shc}|${x.chips}|${x.guide}`;
      if (reader && readFor !== key) {
        readFor = key;
        const words = [x.guide ?? '', x.card, x.shc, x.chips || x.last].join(' ');
        const r = Math.max(2, readHoldOf(words));
        await ff(page, r);
        continue;
      }
      const ok = await pressId(page, id);
      presses.push({ id, at: +(x.t - t0).toFixed(1), ok: !!ok, beat: x.beat });
      readFor = '';
      await ff(page, 0.2);
      continue;
    }
    await ff(page, 0.5);
  }
  return { total: null, presses, beats, stuck: await page.evaluate(SNAPT) };
}
if (RUN === 'times') {
  report.times = {};
  for (const [label, door, reader] of [['reader-here', 'here', true], ['atonce-here', 'here', false], ['reader-vr', 'vr', true], ['atonce-vr', 'vr', false]]) {
    const { page, errors } = await openPage('desktop');
    const r = await driveEra(page, { door, reader });
    report.times[label] = { ...r, errors: errors.slice(0, 4) };
    console.log(`${label}: ${r.total} s, ${r.presses.length} presses; beats ${r.beats.map((b) => `${b.beat}@${b.at}`).join(' ')}${r.stuck ? ' STUCK ' + JSON.stringify(r.stuck).slice(0, 400) : ''}`);
    await page.close();
    save(`s445-times-${BUILD}.json`);
  }
  await done();
}

// ── THE HEADSET: draws per eye and frame cost at each changed place (the S437 method: the device's WebGL wrapped, rAF timed) ─────────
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
async function measure(page, secs) {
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
const FRAME_POINTS = BUILD === 'after' ? [
  ['mail-card', 'e4Act1Mail', MAILCARD],
  ['hedge-beside', 'e4Act1Mail', LINKED],
  ['offer', 'e4Act1Photos', TO_END.concat([['ff', HIT('lg-take'), 60, 0.2], ['tick', 0.6]])],
  ['offer-brought', 'e4Act1Photos', TO_END.concat([['ff', HIT('lg-take'), 60, 0.2], ['press', 'lg-take'], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['tick', 1.5]])],
  ['act2-with-set', 'e4Act2', [['eval', "window.__teachingTv.beside()"], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['follow', `${S}.page?.kind === 'kettle'`, 200]]],
  ['session-with-set', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['eval', "window.__teachingTv.beside()"], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['press', 'a3-vr'],
    ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['eval', 'window.__os.e4.wear()'], ['ff', `${SH}.on && !!${SH}.card`, 200, 0.2]]]
] : null;
if (RUN === 'frame') {
  const points = FRAME_POINTS ?? [
    ['mail-card', 'e4Act1Mail', MAILCARD],
    ['hedge-beside', 'e4Act1Mail', MAILCARD.concat([['press', 'src:mail-mum'], ['tick', 1.0], ['press', 'hedge-link'], ['tick', 3]])],
    ['catchup-end', 'e4Act1Photos', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120, 0.5], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60, 0.5], ['press', 'l-next'], ['ff', `${S}.cardNow === 'end'`, 60, 0.1], ['tick', 0.5]]]
  ];
  report.frame = {};
  for (const [name, jump, steps] of points) {
    const { page, errors } = await openPage('xr');
    await page.evaluate(GLWRAP);
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await wait(800);
    const log = []; await runSteps(page, steps, log);
    await freeze(page, false);
    const m = await measure(page, 6);
    report.frame[name] = { ...m, log, tv: await tvNow(page), errors: errors.slice(0, 3) };
    console.log(`${name}: ${m.fps} fps (headless), frame median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms, ${m.uploadsPerFrame} uploads/frame (${m.mbPerFrame} MB/frame), draws per eye ${m.drawsPerEye}`);
    await page.close();
  }
  check('frame-draws', 'draws per eye ≤ 75 at every place', Object.values(report.frame).every((m) => m.drawsPerEye !== null && m.drawsPerEye <= 75), Object.fromEntries(Object.entries(report.frame).map(([k, m]) => [k, m.drawsPerEye])));
  save(`s445-frame-${BUILD}.json`);
  await done();
}
