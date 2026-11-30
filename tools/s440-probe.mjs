#!/usr/bin/env node
/**
 * ⚑ S440 (UiB job 42 Part A) — 2026'S OPENING ON NEXT, L AT THE SIDE, LAMBY AS ITS AVATAR, REAL LAYOUTS: PHOTOGRAPHED AND MEASURED.
 *
 *     node tools/s440-probe.mjs --port 5851 --run stills --look desktop|phone|xr --build before|after [--only a01,a02] [--out <dir>]
 *     node tools/s440-probe.mjs --port 5851 --run lines --build before|after       # the headset's line steps against the size floor
 *     node tools/s440-probe.mjs --port 5851 --run opening                          # (after) the opening never moves without Next
 *     node tools/s440-probe.mjs --port 5851 --run frame --build before|after       # the headset's frame cost at L's window
 *     node tools/s440-probe.mjs --port 5851 --run times --build before|after       # the opening's running time, pressed as a visitor
 *
 * `?era=4`, each screen by its review jump (a still is not a reachability claim: the walker proves the path), then the visitor's
 * own presses on the monitor's published rects (`__os.e4.pressBrowser`), and the fiction's own time run faster where a still waits
 * on a long beat (`ff`: the app's own update loop in 0.1 s frames, nothing skipped).
 *
 *  stills   2560 × 1440 at the seat (desktop), 1170 × 2532 (phone, upright, 390 × 844 at 3×), and both eyes in an emulated headset
 *           (xr: the two-eye session mock of tools/s437-frame-probe.mjs, 2560 × 1440, each eye 1280 × 1440). Each still also writes the
 *           monitor itself at 2× (`close/`, 1420 × 768: what the 24 Nov look-whole rule is checked on) and its draw calls.
 *  lines    The headset's large-text floor on (the session mock's `xr.active`), each page drawn once into a recording canvas: every
 *           line's size against the step to the next line of the same column. A step under 1.25 × the size is a cramped line.
 *  opening  (after) From the greeting to the search, pressed as a visitor: at each card that waits on Next, 120 s of the fiction's own
 *           time pass (ff) and nothing moves (no page, no row, no card, no beat, no cursor); then Next; Back returns; the tray is gone;
 *           the status item folds and opens L's window; no sound per word (every playOnce while L's words stream); the guide's unasked
 *           balloons stay within the era's eight.
 *  frame    The two-eye session, at L's window (the catch-up's summary card and the greeting): uploads and ms per frame (the S437
 *           method: the device's own WebGL context wrapped, the session's rAF callback timed), and the draws per eye.
 *  times    The opening's running time, from the screen waking to the search's results, pressing each step as soon as it is live.
 *
 * Writes <out>/probes/s440-<run>-<build|look>.json and the stills to <out>/<build>/<look>/ (and <out>/<build>/close/).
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
const READER = argv.includes('--reader');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S440'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const URL0 = `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`;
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
async function openPage(look, init = null) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  // every sound the page asks for (playOnce makes an Audio): the "no sound per word" check reads it
  await page.evaluateOnNewDocument(() => {
    window.__sounds = [];
    const A = window.Audio;
    window.Audio = function (src) { const a = new A(src); const name = String(src || '').split('/').pop(); const play = a.play.bind(a);
      a.play = () => { window.__sounds.push({ name, t: performance.now() }); return play(); }; return a; };
    window.Audio.prototype = A.prototype;
  });
  if (init) await page.evaluateOnNewDocument(init);
  await page.goto(URL0, { waitUntil: 'load', timeout: 240000 });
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
const HIT = (id) => `window.__os.e4.browser.hits.some((h) => h.id === '${id}')`;
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const pressId = (page, id) => page.evaluate((id) => { const b = window.__os.e4.browser; const h = b.hits.find((r) => r.id === id); return h ? window.__os.e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2) : false; }, id);
async function until(page, src, ms = 60000) { return page.waitForFunction(src, { timeout: ms, polling: 200 }).then(() => true).catch(() => false); }
/** until, running the fiction's own time faster meanwhile (a long beat) */
async function untilFf(page, src, maxSec = 300) {
  for (let t = 0; t < maxSec; t += 2) { if (await page.evaluate(`!!(${src})`)) return true; await ff(page, 2); await wait(30); }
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
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

// ── THE SHOTS ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// [name, jump, steps]: steps are ['until', src, ms] · ['ff', src, maxSec] · ['press', id] · ['wait', ms] · ['tick', sec]
const BEFORE = [
  ['b01-wake-reading', 'e4Act1', [['wait', 3200]]],
  ['b02-greeting', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['wait', 1200]]],
  ['b03-guide-tray', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['wait', 900], ['press', 'lg-tray'], ['wait', 1500]]],
  ['b04-messages-dad', 'e4Act1Messages', [['until', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'dad' && !!${S}.page?.told`, 90000], ['wait', 2500]]],
  ['b05-mail-mum', 'e4Act1Mail', [['until', `${S}.page?.kind === 'mail' && ${S}.page?.mail === 'mum'`, 120000], ['wait', 1500]]],
  ['b06-search', 'e4Act1Search', [['until', HIT('st-add'), 60000], ['wait', 2500]]],
  ['b07-article', 'e4Act1Search', [['until', HIT('st-add'), 60000], ['wait', 600], ['press', 'story-0'], ['wait', 1500]]],
  ['b08-video', 'e4Act2Video', [['until', HIT('video-play'), 60000], ['wait', 1200]]]
];
const AFTER = [
  ['a01-greeting', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['wait', 1500]]],
  ['a02-permission', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30], ['wait', 1200]]],
  ['a03-reading-messages', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30], ['press', 'perm-once'],
    ['ff', `${S}.reading?.app === 'kettle' && ${S}.reading?.sweep > 0.4`, 60], ['wait', 600]]],
  ['a04-card-messages', 'e4Act1Messages', [['ff', HIT('l-next'), 90], ['wait', 1200]]],
  ['a05-dad-original', 'e4Act1Messages', [['ff', HIT('orig:dad'), 90], ['press', 'orig:dad'], ['wait', 1500]]],
  ['a06-card-mail', 'e4Act1Mail', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'mail'`, 120], ['wait', 1200]]],
  // ⚑ S445 (UiB job 42 Part E item 1) — Mum's email page is retired: her link is on L's mail card, under Mum's line (a07: the card with it)
  ['a07-mum-link', 'e4Act1Mail', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'mail'`, 120], ['wait', 1200]]],
  ['a08-card-photos', 'e4Act1Photos', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120], ['wait', 1200]]],
  ['a08b-photos-reading', 'e4Act1Photos', [['ff', `${S}.reading?.app === 'photos'`, 60], ['until', `${S}.reading?.sweep > 0.45`, 8000], ['wait', 100]]],
  ['a09-card-end', 'e4Act1Photos', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60], ['press', 'l-next'], ['ff', `${S}.cardNow === 'end' && ${HIT('l-finish')}`, 60], ['wait', 1200]]],
  ['a10-search', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['wait', 1500]]],
  ['a10b-search-stories', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['scroll', 400], ['wait', 1200]]],
  ['a11-article', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['scroll', 400], ['press', 'story-0'], ['wait', 1500]]],
  ['a11b-article-readings', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['scroll', 400], ['press', 'story-0'], ['wait', 600], ['scroll', 520], ['wait', 1200]]],
  ['a12-video-ready', 'e4Act1Video', [['ff', HIT('video-play'), 90], ['wait', 1200]]],
  ['a13-video-playing', 'e4Act1Video', [['ff', HIT('video-play'), 90], ['press', 'video-play'], ['tick', 12], ['wait', 800]]],
  ['a14-video-endcard', 'e4Act1Video', [['ff', HIT('video-play'), 90], ['press', 'video-play'], ['ff', HIT('st-add'), 90], ['wait', 1200]]],
  ['a15-l-folded', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-fold'], ['wait', 1200]]],
  ['a16-l-reopened', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-fold'], ['wait', 800], ['press', 'l-status'], ['wait', 1200]]],
  ['a17-guide-in-l', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-help'], ['wait', 1500]]],
  ['a18-kettle-thread', 'e4Act1Messages', [['ff', `${S}.page?.kind === 'thread' && ${S}.page?.who === 'lot'`, 90], ['wait', 600]]]
];

async function runSteps(page, steps, log) {
  for (const [kind, a, ms] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'scroll') { await page.evaluate((dy) => { const s = window.__os.e4.browser.acts.screen; s.scrollPage(dy); window.__os.e4.browser.version++; }, a); await wait(400); log.push(`scroll ${a}`); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
    const ok = await until(page, a, ms ?? 60000);
    log.push(`until ${a.slice(0, 80)}: ${ok}`);
  }
}

if (RUN === 'stills') {
  const list = (BUILD === 'before' ? BEFORE : AFTER).filter(([n]) => !ONLY || ONLY.has(n));
  const dir = path.join(OUT, BUILD, LOOK), close = path.join(OUT, BUILD, 'close');
  for (const [name, jump, steps] of list) {
    const { page, errors } = await openPage(LOOK);
    const log = [];
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await runSteps(page, steps, log);
    let draws = null;
    if (LOOK === 'xr') {
      await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
      await wait(700);
      draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
      png(path.join(dir, `${name}_xr_${BUILD}.png`), await grabEyes(page));
    } else {
      await wait(400);
      draws = await page.evaluate(() => window.__drawCalls ?? null);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}_${LOOK}_${BUILD}.png`) });
    }
    if (LOOK === 'desktop') png(path.join(close, `${name}_monitor_${BUILD}.png`), await monitorClose(page));
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts; return { beat: a.beat, page: a.screen.page?.kind ?? null, hits: window.__os.e4.browser.hits.map((h) => h.id).slice(0, 40) }; });
    report.shots.push({ name, jump, draws, log, ...st, errors: errors.slice(0, 4) });
    console.log(`${name} (${jump}) draws ${draws} beat ${st.beat} page ${st.page} · ${log.join(' · ')} · errors ${errors.length}`);
    await page.close();
    save(`s440-stills-${BUILD}-${LOOK}.json`);
  }
}

// ── LINES: the headset's line steps against the size floor ─────────────────────────────────────────────────────────────────────
if (RUN === 'lines') {
  const { page, errors } = await openPage('desktop');
  // the headset's large-text setting on (fonts.ts largeText() reads app.xr.active)
  await page.evaluate(() => { Object.defineProperty(window.__app.xr, 'active', { configurable: true, get: () => true }); });
  const pagesBefore = [['article', 'e4Act1Search', [['until', HIT('st-add'), 60000], ['press', 'story-0'], ['wait', 900]]],
    ['search', 'e4Act1Search', [['until', HIT('st-add'), 60000], ['wait', 600]]],
    ['conversation', 'e4Act1Mail', [['until', `${S}.page?.kind === 'mail' && ${S}.page?.mail === 'mum'`, 120000], ['wait', 600]]]];
  const pagesAfter = [['article', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['scroll', 400], ['press', 'story-0'], ['wait', 900]]],
    ['search', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['wait', 600]]],
    ['conversation', 'e4Act1Mail', [['ff', `${HIT('l-next')} && ${S}.cardNow === 'mail'`, 120], ['wait', 600]]]];
  report.pages = {};
  for (const [name, jump, steps] of BUILD === 'before' ? pagesBefore : pagesAfter) {
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    const log = []; await runSteps(page, steps, log);
    const rec = await page.evaluate(() => {
      const sh = window.__os.e4, W = 710, H = 384, calls = [];
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const ft = x.fillText.bind(x);
      x.fillText = (t, px, py, ...r) => { const m = /(\d+(?:\.\d+)?)px/.exec(x.font); const tr = x.getTransform(); calls.push({ t: String(t), x: Math.round((px * tr.a + tr.e) * 10) / 10, y: Math.round((py * tr.d + tr.f) * 10) / 10, size: m ? +m[1] : 0, font: x.font }); return ft(t, px, py, ...r); };
      sh.drawBrowser(x, W, H);
      const s = sh.browser.acts.screen;
      return { calls, page: s.pageRect(W, H), ai: s.aiRect(W, H) };
    });
    const area = name === 'conversation' ? rec.ai : rec.page;
    // (a page that scrolls draws its whole length: every line of it counts, not only those in view)
    const inA = rec.calls.filter((c) => c.x >= area.x - 1 && c.x <= area.x + area.w && c.y >= area.y && (name === 'conversation' ? c.y <= area.y + area.h : true) && c.t.trim().length > 1);
    // a column: the same left edge (±1) and the same size; consecutive lines in it, nearer than three sizes apart
    const steps2 = [];
    const cols = new Map();
    for (const c of inA) { const k = `${Math.round(c.x)}|${c.size}`; if (!cols.has(k)) cols.set(k, []); cols.get(k).push(c); }
    for (const [, list] of cols) {
      list.sort((a, b) => a.y - b.y);
      for (let i = 1; i < list.length; i++) { const d = list[i].y - list[i - 1].y; if (d > 0 && d < list[i].size * 3) steps2.push({ size: list[i].size, step: +d.toFixed(1), ratio: +(d / list[i].size).toFixed(2), text: list[i - 1].t.slice(0, 40) }); }
    }
    // reading text (18 px and under) apart from headlines (headlines run at 1.15–1.25 by design: research §0, E4-09)
    const reading = steps2.filter((x) => x.size <= 18), heads = steps2.filter((x) => x.size > 18);
    const rr = reading.map((x) => x.ratio).sort((a, b) => a - b);
    const ratios = steps2.map((s) => s.ratio).sort((a, b) => a - b);
    const sizes = inA.map((c) => c.size);
    report.pages[name] = { lines: inA.length, minSize: sizes.length ? Math.min(...sizes) : null, steps: steps2.length, minRatio: ratios[0] ?? null,
      medianRatio: ratios[Math.floor(ratios.length / 2)] ?? null, cramped: steps2.filter((s) => s.ratio < 1.25), under140: steps2.filter((s) => s.ratio < 1.4).length,
      readingSteps: reading.length, readingMin: rr[0] ?? null, readingMedian: rr[Math.floor(rr.length / 2)] ?? null, readingUnder140: reading.filter((x) => x.ratio < 1.4).length,
      headlines: heads.map((x) => `${x.size}/${x.step}`), log };
    const P = report.pages[name];
    console.log(`${name}: ${inA.length} lines, smallest ${P.minSize} px, ${steps2.length} line steps, step/size min ${ratios[0]} median ${P.medianRatio}, cramped (< 1.25) ${P.cramped.length}, under 1.4 ${P.under140}; reading text ${P.readingSteps} steps, min ${P.readingMin} median ${P.readingMedian}, under 1.4 ${P.readingUnder140}; headlines ${P.headlines.join(' ')}`);
    for (const c of report.pages[name].cramped.slice(0, 8)) console.log(`    ${c.size} px on ${c.step} (${c.ratio}) "${c.text}"`);
  }
  report.errors = errors;
  save(`s440-lines-${BUILD}.json`);
  await page.close();
}


// ── TIMES: the opening's running time, pressed as a visitor who presses each step as soon as it is live ──────────────────────
if (RUN === 'times') {
  const { page, errors } = await openPage('desktop');
  await page.evaluate(() => window.__os.debugJump('e4Act1'));
  const want = BUILD === 'before' ? ['l-catchup', 'l-finish'] : ['l-catchup', 'perm-once', 'l-next', 'l-finish', 'video-play'];
  const marks = []; let t = 0, presses = 0;
  const live = () => page.evaluate(() => { const b = window.__os.e4.browser, s = b.acts.screen; return { hits: b.hits.map((h) => h.id), page: s.page?.kind ?? null, stories: !!s.page?.stories, beat: b.acts.beat }; });
  let seenResults = false;
  while (t < 900) {
    const st = await live();
    if (!seenResults && st.page === 'search' && st.stories) { seenResults = true; marks.push({ at: t, what: 'search results' }); }
    if (st.hits.includes('st-add')) { marks.push({ at: t, what: 'the seam (Add to L)' }); break; }
    const id = want.find((w) => st.hits.includes(w));
    if (id) {
      // --reader: a visitor who reads each card first (its words at 3 a second, plus 2 s; never under 4 s) before Next
      if (READER && id === 'l-next') {
        const words = await page.evaluate(() => { const c = window.__os.e4.browser.acts.screen.card; return c ? [c.head, c.line ?? '', ...(c.lines ?? []).map((l) => l.text)].join(' ').split(/\s+/).filter(Boolean).length : 0; });
        const hold = Math.max(4, words / 3 + 2); await ff(page, hold); t += hold;
      }
      await pressId(page, id); presses++; marks.push({ at: t, what: `press ${id}` }); await ff(page, 0.2); t += 0.2; continue;
    }
    await ff(page, 0.5); t += 0.5;
  }
  report.times = { marks, presses, toResults: marks.find((m) => m.what === 'search results')?.at ?? null, toSeam: marks.find((m) => m.what.startsWith('the seam'))?.at ?? null };
  report.reader = READER;
  console.log(`opening (${BUILD}${READER ? ', reading each card' : ''}): to the search results ${report.times.toResults} s, to the seam ${report.times.toSeam} s, ${presses} presses`);
  for (const m of marks) console.log(`  ${m.at.toFixed(1)} s  ${m.what}`);
  report.errors = errors;
  save(`s440-times-${BUILD}${READER ? '-reader' : ''}.json`);
  await page.close();
}


// ── FRAME: the headset's frame cost at L's window (tools/s437-frame-probe.mjs's method) ────────────────────────────────────────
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
      uploadsPerFrame: per(M.tex), uploadsPerSecond: +(M.tex / secs).toFixed(2), mbPerFrame: +(M.bytes / n / 1e6).toFixed(3), bigUploadsPerFrame: per(M.big), mipChainsPerFrame: per(M.mips),
      sizes: Object.fromEntries(Object.entries(M.sizes).sort((a, b) => b[1] - a[1]).slice(0, 6)), drawsPerEye: dc.length ? Math.max(...dc) : null };
  }, secs);
}
if (RUN === 'frame') {
  const { page, errors } = await openPage('xr');
  await page.evaluate(GLWRAP);
  const points = BUILD === 'before'
    ? [['greeting', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['wait', 1500]]],
       ['reading', 'e4Act1Messages', [['until', `${S}.page?.kind === 'thread'`, 60000]]],
       ['search', 'e4Act1Search', [['until', HIT('st-add'), 60000], ['wait', 1500]]]]
    : [['greeting', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['wait', 1500]]],
       ['reading', 'e4Act1', [['until', HIT('l-catchup'), 40000], ['press', 'l-catchup'], ['ff', HIT('perm-once'), 30], ['press', 'perm-once'], ['until', `${S}.reading?.app === 'kettle'`, 30000]]],
       ['card', 'e4Act1Messages', [['ff', HIT('l-next'), 90], ['wait', 1500]]],
       ['search', 'e4Act1Search', [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90], ['wait', 1500]]]];
  report.frame = {};
  for (const [name, jump, steps] of points) {
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    const log = []; await runSteps(page, steps, log);
    const m = await measure(page, 6);
    report.frame[name] = { ...m, log };
    console.log(`${name}: ${m.fps} fps (headless), frame median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms, ${m.uploadsPerFrame} uploads/frame (${m.uploadsPerSecond}/s, ${m.mbPerFrame} MB/frame, ${m.bigUploadsPerFrame} over 4 MB), draws per eye ${m.drawsPerEye} ${JSON.stringify(m.sizes)}`);
  }
  report.errors = errors;
  save(`s440-frame-${BUILD}.json`);
  await browser.close();
}


// ── SHEET: Lamby, 2026's skin, in three sizes and four states, beside the three earlier skins (for the photo page) ─────────────
if (RUN === 'sheet') {
  const { page, errors } = await openPage('desktop');
  const url = await page.evaluate(async () => {
    const av = await import('/src/desktop/apps/lambyAvatar26.ts');
    const ch = await import('/src/desktop/apps/lambyChar.ts');
    const e3 = await import('/src/desktop/theme/era3.ts');
    const W = 2560, H = 1180, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
    const T = (t, px0, py0, size, w = 600, ink = '#1E1A2A') => { x.font = `${w} ${size}px Inter, sans-serif`; x.textBaseline = 'top'; x.fillStyle = ink; x.fillText(t, px0, py0); };
    T('Lamby: four skins, one guide', 80, 60, 44, 600);
    T('1997 Lamblippy · 2003 Lamby · 2016 Lambient · 2026, L’s agent avatar (S440, UiB job 42 Part A item 3)', 80, 118, 26, 400, '#5D5770');
    // the earlier skins (their own drawings, from the piece)
    const col = (i) => 120 + i * 300;
    x.fillStyle = '#F4F2F9'; x.fillRect(80, 190, 900, 520);
    ch.drawLambyChar(x, col(0) + 70, 420, { mood: 'cheerful', action: 'idle', t: 0.5, moodStart: 0, scale: 1.25 });
    T('1997 · Lamblippy', col(0) - 20, 640, 24); T('the ears that hang, the tuft', col(0) - 20, 672, 20, 400, '#5D5770');
    x.save(); x.fillStyle = '#ECE9D8'; x.fillRect(col(1) - 20, 230, 260, 360); x.restore();
    ch.drawLambyChar(x, col(1) + 110, 420, { mood: 'cheerful', action: 'point', t: 0.5, moodStart: 0, scale: 1.1, pointLeft: true });
    T('2003 · Lamby', col(1) - 20, 640, 24); T('the same lamb, pointing', col(1) - 20, 672, 20, 400, '#5D5770');
    x.save(); x.fillStyle = '#DCE8F5'; x.fillRect(col(2) - 20, 230, 260, 360); x.restore();
    e3.drawLambMark(x, col(2) + 110, 400, 9);
    T('2016 · Lambient', col(2) - 20, 640, 24); T('the lamb scattered into marks', col(2) - 20, 672, 20, 400, '#5D5770');
    // 2026: three sizes × four states
    const states = ['rest', 'reading', 'working', 'away'], sizes = [24, 48, 120];
    T('2026 · Lamby as L’s avatar (rest · reading · working · away)', 1060, 200, 26);
    states.forEach((st, i) => {
      const cx = 1180 + i * 340;
      T(st, cx - 40, 250, 24, 600, '#2F6F5E');
      sizes.forEach((d, k) => { const cy = [330, 430, 600][k]; av.drawLamby26(x, cx, cy, d, { state: st, step: 3, lookX: -0.7, lookY: 0.2 }); });
    });
    T('24 px (the menu bar’s status item) · 48 px (L’s title row and cards) · 120 px (the greeting, drawn at 40 on the glass)', 1060, 700, 20, 400, '#5D5770');
    // the laws
    const laws = ['no mouth, ever (it never speaks with a face); both eyes always alike (it never winks); no expression to be cute with',
      'its mint is L’s (ERA4.l, OS26.lSheen, OS26.lGlow); no outline; a fleece of small circles; the ears hang; the tuft over the brow',
      'an invented mark: not a dot, no company’s shape, no rainbow edge glow; the name on screen stays “L”'];
    laws.forEach((l, i) => T('• ' + l, 80, 790 + i * 40, 22, 400));
    // in place: the status item and the title row, as on the glass (×3)
    T('in place (×3): the status item and L’s title row', 80, 960, 24);
    x.save(); x.translate(80, 1010); x.scale(3, 3);
    x.fillStyle = '#FBFAFE'; x.fillRect(0, 0, 300, 22); x.fillStyle = '#D9D3E6'; x.fillRect(0, 21, 300, 1);
    const pill = (px0, w) => { x.fillStyle = '#FFFFFF'; x.strokeStyle = '#5DCAA5'; x.lineWidth = 1; x.beginPath(); x.roundRect(px0, 3, w, 16, 8); x.fill(); x.stroke(); };
    [['L', 'rest', 10], ['L · reading', 'reading', 60], ['L · working', 'working', 160]].forEach(([w, st, px0]) => {
      x.font = '600 11px Inter, sans-serif'; const tw = x.measureText(w).width; pill(px0, tw + 32); av.drawLamby26(x, px0 + 15, 11, 13, { state: st, step: 2, lookX: -0.7 });
      x.fillStyle = '#1E1A2A'; x.textBaseline = 'top'; x.fillText(w, px0 + 28, 5);
    });
    x.restore();
    x.save(); x.translate(1100, 1010); x.scale(3, 3);
    x.fillStyle = '#F7F5FB'; x.fillRect(0, 0, 240, 23); x.fillStyle = '#ECE8F3'; x.fillRect(0, 22, 240, 1);
    av.drawLamby26(x, 18, 11.5, 15, { state: 'rest' }); x.font = '600 13px Inter, sans-serif'; x.fillStyle = '#1E1A2A'; x.fillText('L', 32, 4);
    x.restore();
    return c.toDataURL('image/png');
  });
  png(path.join(OUT, BUILD, 'sheet', 'lamby-2026-sheet.png'), url);
  console.log(`sheet written; errors ${errors.length} ${errors.slice(0, 2).join(' | ')}`);
  await page.close();
}


// ── OPENING: nothing moves without Next; Back; the tray gone; the status item; no sound per word; the guide's eight ───────────
if (RUN === 'opening') {
  const { page, errors } = await openPage('desktop');
  await page.evaluate(() => window.__os.debugJump('e4Act1'));
  await page.evaluate(() => {
    window.__marks = []; window.__t0 = performance.now();
    const b = window.__os.e4; const p = b.pressBrowser.bind(b);
    b.pressBrowser = (x, y) => { window.__marks.push(performance.now()); return p(x, y); };
    // every word drawn on the monitor while the probe watches (the tray's "Ask L for help" must never be one of them)
    window.__said = new Set();
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (window.__sayOn) window.__said.add(String(t)); return f.call(this, t, ...a); };
    window.__sayOn = true;
  });
  const snap = () => page.evaluate(() => {
    const b = window.__os.e4.browser, a = b.acts, s = a.screen;
    return { beat: a.beat, page: s.page?.kind ?? null, pageStage: s.page?.stage ?? null, rows: s.rows.length, last: s.rows.slice(-1)[0]?.text ?? '', card: s.cardNow,
      chips: s.chips.map((c) => c.id).join(','), steps: s.steps ? `${s.steps.at}/${s.steps.done}/${s.steps.show}` : null, cursor: s.cursorOn,
      videoT: s.page?.kind === 'player' ? s.page.t : null, filed: window.__ledger?.()?.e4Space?.length ?? null };
  });
  const hits = () => page.evaluate(() => window.__os.e4.browser.hits.map((h) => h.id));
  const stillFor = async (label, secs = 120) => {
    // (once the act is waiting on her: L's own line that comes with a card has arrived)
    await untilFf(page, 'window.__os.e4.browser.acts.path.length > 0 && !window.__os.e4.browser.acts.screen.typing && !window.__os.e4.browser.acts.screen.streaming', 30);
    const a = await snap();
    await ff(page, secs); await wait(250);
    const b = await snap();
    const same = JSON.stringify(a) === JSON.stringify(b);
    check(`still:${label}`, `at ${label}, ${secs} s of the fiction's own time pass and nothing moves`, same, same ? `${a.beat} · card ${a.card} · page ${a.page}` : { before: a, after: b });
    return a;
  };
  const press = async (id) => { const ok = await pressId(page, id); await wait(250); return ok; };
  const tray = async () => (await hits()).includes('lg-tray');
  const trays = [];
  await untilFf(page, HIT('l-catchup'), 60);
  trays.push(await tray());
  // the status item: L folds, the status item brings it back; open, it asks L for help
  await press('l-fold'); await wait(300);
  let h = await hits();
  const folded = !h.includes('l-catchup') && h.includes('l-status');
  const dot = await page.evaluate(() => { const s = window.__os.e4.browser.acts.screen; return !s.lOpen; });
  await press('l-status'); await wait(300);
  h = await hits();
  check('status-opens', 'L\'s close folds its window into the status item, and the status item opens it again', folded && dot && h.includes('l-catchup'), { folded, back: h.includes('l-catchup') });
  await press('l-status');
  // (asked while L is still speaking, the answer waits for the voice to end: one voice at a time)
  let asked = { guide: null, help: false };
  for (let i = 0; i < 30 && !asked.guide; i++) { await wait(500); asked = await page.evaluate(() => { const s = window.__os.e4.browser.acts.screen; return { guide: s.guide?.text ?? null, help: s.helpable }; }); }
  check('status-help', 'pressed while L is open, the status item asks L for help: its answer is in L\'s conversation', !!asked.guide, asked);
  if (asked.guide) await press('lg-ok').then(async (ok) => { if (!ok) await press('lg-x'); });
  await stillFor('good morning (the two answers)');
  await press('l-catchup');
  await untilFf(page, HIT('perm-once'), 30);
  trays.push(await tray());
  await stillFor('the permission (Allow once · Always allow · Not now)');
  // Not now works once: it is asked smaller, without Not now
  await press('perm-not');
  await untilFf(page, HIT('perm-once'), 30);
  h = await hits();
  check('perm-not-once', 'Not now is agreed with and asked smaller, once: the second ask has no Not now', !h.includes('perm-not') && h.includes('perm-always'), h.filter((x) => x.startsWith('perm-')));
  await press('perm-once');
  const cards = [];
  for (let i = 0; i < 4; i++) {
    const ok = await untilFf(page, HIT('l-next'), 120);
    trays.push(await tray());
    // a long stall at the third card: the guide's just-in-time tips come (and are counted against the eight)
    const a = await stillFor(`card ${i + 1}`, i === 2 ? 300 : 120);
    cards.push(a.card);
    if (i === 1) {
      // Back returns: the card before, its work not done again; Next comes back to this one
      await press('l-back'); await wait(300);
      const back = await snap();
      await press('l-next'); await wait(300);
      const fwd = await snap();
      check('back-returns', 'Back shows the card before (the work is not done again), and Next comes back to this one', back.card === cards[0] && fwd.card === cards[1] && back.page === a.page && fwd.steps === a.steps, { back: back.card, forward: fwd.card });
    }
    if (!ok) break;
    await press('l-next');
  }
  check('four-cards', 'the catch-up is four cards, each waiting on Next', cards.join(',') === 'messages,mail,photos,lastnight', cards);
  await untilFf(page, HIT('l-finish'), 60);
  await stillFor('the digest\'s end (Finish it · Leave it)');
  await press('l-finish');
  await untilFf(page, HIT('video-play'), 120);
  trays.push(await tray());
  await stillFor('L\'s present (one Play, never autoplay)');
  await press('video-play');
  await untilFf(page, HIT('video-pause'), 10);
  await ff(page, 6); await wait(200);
  await press('video-pause'); await wait(200);
  const p1 = await snap(); await ff(page, 20); await wait(200); const p2 = await snap();
  check('pause', 'Pause holds the film where it is (20 s pass, it does not move)', p1.videoT === p2.videoT && p1.pageStage === 'paused', { t1: p1.videoT, t2: p2.videoT, stage: p2.pageStage });
  await press('video-play');
  await untilFf(page, HIT('st-add'), 120);
  await stillFor('the video\'s end card (Add to L · Not now)');
  await press('st-notnow'); await wait(300);
  h = await hits();
  check('notnow-once', 'Not now works once: its button goes, Add to L stays', !h.includes('st-notnow') && h.includes('st-add'));
  check('tray-gone', 'no lower-right tray at any point (no `lg-tray` press, no "Ask L for help" drawn)', !trays.some(Boolean) && !(await page.evaluate(() => [...window.__said].some((t) => /Ask L for help/.test(t)))), trays);
  // sounds: every one while the opening played, against her presses and L's voice
  const snd = await page.evaluate(() => ({ sounds: window.__sounds, marks: window.__marks }));
  const t0 = await page.evaluate(() => window.__t0);
  snd.sounds = snd.sounds.filter((x) => x.t >= t0);
  const byPress = (t) => snd.marks.some((m) => t >= m - 5 && t - m < 400);
  const other = snd.sounds.filter((x) => !/^l_/.test(x.name) && !/^clip_/.test(x.name) && !byPress(x.t));
  report.sounds = { total: snd.sounds.length, voice: snd.sounds.filter((x) => /^l_/.test(x.name)).map((x) => x.name), film: snd.sounds.filter((x) => /^clip_/.test(x.name)).length,
    presses: snd.sounds.filter((x) => !/^l_|^clip_/.test(x.name) && byPress(x.t)).length, other: other.map((x) => x.name) };
  check('no-sound-per-word', 'no sound with L\'s words: every sound in the opening is her own press, L\'s voice (the 🔈 switch) or the film', other.length === 0, report.sounds);
  const g = await page.evaluate(() => { const lg = window.__os.lambyGuide; return { left: lg.offersLeft('e4'), cap: 8 }; });
  report.guideSaid = g.cap - g.left;
  check('guide-eight', 'Lamby\'s unasked balloons in 2026 stay within the era\'s eight (with a 120 s stall at every card)', g.cap - g.left <= 8, `${g.cap - g.left} of ${g.cap} said`);
  report.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  save('s440-opening-after.json');
  await browser.close();
}

if (!['opening', 'frame'].includes(RUN)) await browser.close();
