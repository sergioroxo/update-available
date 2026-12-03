#!/usr/bin/env node
/**
 * ⚑ S448 (UiB job 43 Part B: the Close's players, panels, the Lexicon and jumps; his headset run of 28 Nov, points 42–45) —
 * THE CLOSE'S WINDOWS, PLAYED, PRESSED AND PHOTOGRAPHED, in each look.
 *
 *     node tools/s448-probe.mjs --port 5858 --look desktop|phone|xr --build before|after [--out <dir>] [--sub <folder>]
 *                               [--run stills,players,sound,lexicon,jumps,frame]
 *
 * One page per look, `?era=4`, the Close asked for from Maya's room (`__enterClose`) and played on in 0.1 s steps of the
 * fiction (`app.update`, nothing skipped): the crossing, his line, the stars, the cards (each turned by a press), the panels.
 *   STILLS   · <out>/<sub>/<look>/: the fourth card with the cloud overhead; the panels' row from the seat; the sites (the
 *              hub, its sound, each year's Media tab, the boot cut, a song with its words, a film playing, a story, a sources
 *              tab), the machine's page, the Lexicon on its own and in the machine's window. 2560 × 1440 on the computer and
 *              the headset (both eyes), 1170 × 2532 on an upright phone. Uses only hooks the untouched build has, so the
 *              same run photographs `before` (26527f1c) and `after`.
 *   PLAYERS  · (after) every player on the hub and the four sites: play, pause, skip back, skip ahead, its time shown; a track
 *              is heard (`window.Audio` wrapped: `play()` resolved, its clock moving); the boot cut plays to its end.
 *   SOUND    · (after) a film playing holds the Close's song; the song comes back at the second it was held at; a track the same.
 *   LEXICON  · (after) a press over the Lexicon never reaches a panel behind it (the rects under it tried); its page on the
 *              Close's site; the machine's page from the Lexicon; the hub's way to it.
 *   JUMPS    · (after) a jump from the Close (the machine's page's room, the map's Go here) silences the Close's song; the map
 *              reaches the Close.
 *   FRAME    · (headset, after) draws per eye at the Close with a site open, and with a film playing; the frame's cost.
 *   ⚑ S454 (UiB job 43 Part C) — `--card <n[,n…]>` photographs those cards instead of the fourth (`02_card<n>`, the controller's
 *              ray pointed down for them); `--find "<words>"` adds
 *              `23_site_hub_find` (the hub in the window, reached as the visitor reaches it at the Close: the machine's page, its
 *              "The dossier" pressed; then scrolled to those words) and, with `webpages`, `44_web_hub_find` (the same words on the
 *              hub's web page, sites/index.html). Without them the run is S448's, unchanged.
 * Writes <out>/probes/s448-<look>-<build>.json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S448'));
const SUB = flag('sub', BUILD);
const ONLY = flag('only', '') ? new Set(flag('only', '').split(',')) : null;
/** ⚑ S454 — which cards to photograph (1-based, comma-separated; S448 shot the fourth), and words to find on the hub */
const CARDS = flag('card', '4').split(',').map(Number);
const FIND = flag('find', '');
const RUN = new Set(flag('run', BUILD === 'before' ? 'stills' : 'stills,players,sound,lexicon,jumps,frame').split(','));
const SHOTS = path.join(OUT, SUB, LOOK);
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
if (RUN.has('stills')) fs.mkdirSync(SHOTS, { recursive: true });
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const report = { look: LOOK, build: BUILD, run: [...RUN], at: new Date().toISOString(), checks: [], shots: [] };
const tag = [...RUN].sort().join('+');
const save = () => fs.writeFileSync(path.join(PROBES, `s448-${LOOK}-${BUILD}${RUN.has('stills') && RUN.size === 1 ? '' : `-${tag}`}.json`), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, unchanged; as tools/s446-probe.mjs) ──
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

/** every Audio element the page makes, kept, with what was asked of it (a play that resolved: the sound began) */
function audioTap() {
  const Orig = window.Audio;
  window.__audios = [];
  window.Audio = function (src) {
    const a = new Orig(src);
    const rec = { src: String(src ?? ''), plays: 0, resolved: 0, rejected: 0, pauses: 0, a };
    const play = a.play.bind(a), pause = a.pause.bind(a);
    a.play = () => { rec.plays++; const p = play(); p.then(() => { rec.resolved++; }, () => { rec.rejected++; }); return p; };
    a.pause = () => { rec.pauses++; return pause(); };
    window.__audios.push(rec);
    return a;
  };
  window.Audio.prototype = Orig.prototype;
}

/** every player's time as the window draws it ("0:12 / 1:33"), kept with when (the bar's clock, as the visitor reads it) */
function timeTap() {
  const orig = CanvasRenderingContext2D.prototype.fillText;
  window.__times = [];
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...a) {
    const s = String(t);
    if (/^\d+:\d\d \/ (\d+:\d\d|-:--)$/.test(s)) { window.__times.push({ s, at: performance.now() }); if (window.__times.length > 400) window.__times.splice(0, 200); }
    return orig.call(this, t, x, y, ...a);
  };
}

// ── the page ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(audioTap);
await page.evaluateOnNewDocument(timeTap);
await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__enterClose && window.__siteViewer, { timeout: 240000 });
const HIDE_ALL = '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }';
const HIDE_BUT_VIEWER = '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas):not(#reinterp-site-viewer) { visibility: hidden !important; }';
let hideTag = await page.addStyleTag({ content: HIDE_ALL });
const setHide = async (css) => { await hideTag.evaluate((el, c) => { el.textContent = c; }, css); };
await wait(4000);
for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
if (XR) {
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
  await page.evaluate(() => {
    Object.assign(window.__viewer, { yaw: 0, pitch: -8 });
    const app = window.__app;
    app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
  });
  await wait(1500);
}
const ff = (s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
async function shot(name, note) {
  if (ONLY && !ONLY.has(name)) return;
  await wait(700);
  const file = path.join(SHOTS, `${name}.png`);
  if (XR) png(file, await page.evaluate(() => new Promise((res) => { window.__grab = res; })));
  else await page.screenshot({ path: file });
  report.shots.push({ name, file, note });
  console.log(`  still ${name}: ${note}`);
}
/** a press as the visitor makes it: the controller's select (headset), a tap (phone), a click (computer) */
async function press(x = 0.5, y = 0.62) {
  if (XR) { await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); return; }
  const v = page.viewport();
  if (PHONE) await page.touchscreen.tap(Math.round(v.width * x), Math.round(v.height * y));
  else await page.mouse.click(Math.round(v.width * x), Math.round(v.height * y));
}
/** the window's core, in this look */
const core = (fn, ...args) => page.evaluate((xr, fn, args) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return c[fn](...args); }, XR, fn, args);
/** a scroll or a page set by a review call is drawn on the window's next dirty frame: a small wheel turn (or the stick) asks for it */
async function nudge() {
  if (XR) { for (const v of [0.6, -0.6, 0]) { await page.evaluate((vv) => { window.__controller.gamepad.axes = [0, 0, 0, vv]; }, v); await wait(90); } }
  else {
    // (a wheel event on the window's own canvas: what lies over it at the Close is reported by `overViewer`, not guessed)
    await page.evaluate(() => { const c = document.querySelector('#reinterp-site-viewer canvas'); if (!c) return;
      for (const d of [1, -1]) c.dispatchEvent(new WheelEvent('wheel', { deltaY: d, deltaMode: 0, bubbles: true, cancelable: true })); });
  }
  await wait(700);
}
/** press a point of the window given in its logical px, as the visitor would (the mouse / a tap / the ray) */
async function pressLogical(pt) {
  if (!pt) return false;
  if (XR) {
    await page.evaluate((p) => {
      const app = window.__app, pl = app.root.findByName('xr-frame-site'), h = app.root.findByName('camera');
      const LW = 1024, LH = 768, V = h.getPosition().constructor;
      const local = new V(p.x / LW - 0.5, 0, p.y / LH - 0.5);
      const w = pl.getWorldTransform().transformPoint(local);
      window.__controller.getOrigin = () => h.getPosition().clone();
      window.__controller.getDirection = () => w.clone().sub(h.getPosition()).normalize();
    }, pt);
    await wait(250);
    await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
  } else {
    const at = await page.evaluate((p) => {
      const c = document.querySelector('#reinterp-site-viewer canvas'); const r = c.getBoundingClientRect();
      const W = window.__siteViewer.dom.lastSize.w, H = window.__siteViewer.dom.lastSize.h;
      const x = r.x + (p.x / W) * r.width, y = r.y + (p.y / H) * r.height;
      const e = document.elementFromPoint(x, y);
      window.__overViewer = e === c ? null : e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 40)} z${getComputedStyle(e).zIndex}` : 'nothing';
      return [x, y];
    }, pt);
    const over = await page.evaluate(() => window.__overViewer);
    if (over) (report.overViewer ??= []).push(over);
    if (PHONE) await page.touchscreen.tap(Math.round(at[0]), Math.round(at[1])); else await page.mouse.click(Math.round(at[0]), Math.round(at[1]));
  }
  await wait(400);
  return true;
}
const rayDown = () => XR ? page.evaluate(() => { const V = window.__app.root.findByName('camera').getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); }) : null;
const rayAhead = () => XR ? page.evaluate(() => { const h = window.__app.root.findByName('camera'); window.__controller.getOrigin = () => h.getPosition().clone(); window.__controller.getDirection = () => h.forward.clone(); }) : null;

// ── the run ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
let front = null, arcYaw = 0;
try {
  // ⚑ the web pages after the piece (the Close's site): the Lexicon's own page and a year's Media tab, as a browser shows them
  if (RUN.has('webpages') && !XR) {
    const shotPage = async (url, name, note, prep) => {
      const pg = await browser.newPage();
      if (PHONE) await pg.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
      else await pg.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
      const errs = [];
      pg.on('requestfailed', (r) => errs.push(r.url()));
      await pg.goto(`http://127.0.0.1:${PORT}/${url}`, { waitUntil: 'load' });
      if (prep) await pg.evaluate(prep);
      await wait(600);
      const file = path.join(SHOTS, `${name}.png`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await pg.screenshot({ path: file });
      report.shots.push({ name, file, note });
      const info = await pg.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, sections: [...document.querySelectorAll('section h2, h3.msec')].map((h) => h.textContent), scripts: document.scripts.length,
        index: [...document.querySelectorAll('nav.mindex a, nav.toc a')].map((a) => a.textContent) }));
      await pg.close();
      return { ...info, failed: errs };
    };
    report.web = {};
    report.web.lexicon = await shotPage('sites/lexicon/index.html', '40_web_lexicon', 'the Lexicon as a page of the Close\'s site');
    report.web.lexiconWords = await shotPage('sites/lexicon/index.html#words', '41_web_lexicon_words', 'the Lexicon page: their words');
    report.web.media2026 = await shotPage('sites/2026/index.html', '42_web_2026_media', '2026\'s web page, its Media tab: the index and the sections', () => { document.getElementById('t-media').click(); document.querySelector('nav.mindex')?.scrollIntoView({ block: 'center' }); });
    report.web.hub = await shotPage('sites/index.html', '43_web_hub', 'the hub page: the Lexicon\'s card', () => { [...document.querySelectorAll('a')].find((a) => /lexicon\/index/.test(a.getAttribute('href') ?? ''))?.scrollIntoView({ block: 'center' }); });
    // ⚑ S454 — the hub's web page, scrolled to the words asked for (their top a little below the page's top)
    if (FIND) {
      report.web.findHub = await shotPage('sites/index.html', '44_web_hub_find', `the hub's web page: "${FIND}"`, `(() => {
        const e = [...document.querySelectorAll('h2, h3, .src p')].find((x) => x.textContent.includes(${JSON.stringify(FIND)}));
        if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 16);
      })()`);
      // (and the whole section those words stand in, however tall: the element's own shot)
      const pg = await browser.newPage();
      if (PHONE) await pg.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
      else await pg.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
      await pg.goto(`http://127.0.0.1:${PORT}/sites/index.html`, { waitUntil: 'load' });
      const sec = await pg.evaluateHandle((f) => [...document.querySelectorAll('h2, h3, .src p')].find((x) => x.textContent.includes(f))?.closest('section') ?? null, FIND);
      const el = sec.asElement();
      if (el) {
        const file = path.join(SHOTS, '45_web_hub_find_section.png');
        await el.screenshot({ path: file });
        report.shots.push({ name: '45_web_hub_find_section', file, note: `the hub's web page: the whole section with "${FIND}"` });
        report.web.findSection = await pg.evaluate((s) => { const r = s.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), text: s.innerText }; }, el);
      }
      await pg.close();
    }
    check('W1', 'the Lexicon is a page of the Close\'s site (its five sections, no script, nothing failed to load), linked from the hub', report.web.lexicon.sections.length >= 5 && report.web.lexicon.scripts === 0 && report.web.lexicon.failed.length === 0,
      JSON.stringify(report.web.lexicon));
    check('W2', 'a year\'s web page has the Media index and its sections', report.web.media2026.index.length >= 2, JSON.stringify(report.web.media2026));
    if (RUN.size === 1) throw new Error('done: web pages only');
  }
  if (XR) await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
  await page.evaluate(() => window.__enterClose());
  // ── to the cards (the fiction in 0.1 s steps) ──
  let began = false;
  for (let i = 0; i < 6000; i++) {
    await ff(0.2);
    const s = await page.evaluate(() => window.__closeState());
    if (s.stage === 'message') break;
    if (s.stage) began = true; else if (began) break;
  }
  // the headset: a controller in the hand only now
  if (XR) await page.evaluate(() => {
    const app = window.__app, h = app.root.findByName('camera');
    const src = { targetRayMode: 'tracked-pointer', getOrigin: () => h.getPosition().clone(), getDirection: () => h.forward.clone(), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
    window.__controller = src; app.xr.input.fire('add', src);
  });
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => ({ stage: window.__closeState().stage, card: window.__closeCard?.i ?? -1 }));
    if (st.stage !== 'message') break;
    if (CARDS.includes(st.card + 1) && RUN.has('stills')) {
      const n = st.card + 1;
      // (⚑ S454: the probe's controller points down for the still, so its ray is not drawn across the card)
      await rayDown();
      await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
      await ff(0.4);
      await shot(`02_card${n}`, `card ${n}, the cloud overhead (are its labels cut at the card's edge?)`);
      report.cardDim = await page.evaluate(() => window.__closeCloudDim ?? null);
      await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
      await rayAhead();
    }
    await press(); await wait(250); await ff(0.6);
  }
  for (let i = 0; i < 900; i++) { if (await page.evaluate(() => !!window.__closeMachine?.ended)) break; await ff(0.2); }
  await ff(0.5); await wait(800);
  front = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch }; });
  arcYaw = await page.evaluate(() => {
    const ps = window.__closePanels().filter((p) => !p.machine); if (!ps.length) return 0;
    const x = ps.reduce((a, p) => a + p.x, 0) / ps.length, z = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    const e = window.__app.xr?.active ? window.__xrComfort.logicalPoint(window.__app.root.findByName('camera').getPosition().clone()) : window.__app.root.findByName('camera').getPosition();
    return Math.atan2(-(x - e.x), -(z - e.z)) * 180 / Math.PI;
  });
  report.arcYaw = +arcYaw.toFixed(1);
  // ── the panels' bearings from the seat (degrees off the row's middle; the headset's eye sees about ±45° without a turn) ──
  report.panels = await page.evaluate((ay) => {
    const app = window.__app, h = app.root.findByName('camera'), xr = !!app.xr?.active;
    const e = xr ? window.__xrComfort.logicalPoint(h.getPosition().clone()) : h.getPosition();
    return window.__closePanels().map((p) => {
      const b = Math.atan2(-(p.x - e.x), -(p.z - e.z)) * 180 / Math.PI;
      const rel = ((b - ay + 540) % 360) - 180;
      const edges = p.corners.map((q) => ((Math.atan2(-(q[0] - e.x), -(q[2] - e.z)) * 180 / Math.PI - ay + 540) % 360) - 180);
      const dist = Math.hypot(p.x - e.x, p.z - e.z);
      return { era: p.era, machine: p.machine, bearing: +rel.toFixed(1), outerEdge: +Math.max(...edges.map(Math.abs)).toFixed(1), dist: +dist.toFixed(2), wDeg: +(2 * Math.atan(p.hw / dist) * 180 / Math.PI).toFixed(1) };
    });
  }, arcYaw);
  check('G0', 'the panels\' bearings from the seat (off the row\'s middle)', null, report.panels.map((p) => `${p.machine ? 'CRT' : p.era}: ${p.bearing}° (outer edge ${p.outerEdge}°, ${p.wDeg}° wide)`).join(' · '));

  if (RUN.has('stills')) {
    if (XR) { await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 })); await rayDown(); }
    else await page.evaluate((E, y) => window.__camFree(E.x, E.y, E.z, 0, y), front, arcYaw);
    await ff(0.2);
    await shot('01_panels_front', 'the panels\' row from the seat, level, on the row\'s middle');
    if (!XR) await page.evaluate((E) => window.__camFree(E.x, E.y, E.z, E.pitch, E.yaw), front);
    // ── the windows ──
    await setHide(HIDE_BUT_VIEWER);
    if (XR) await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
    const openAt = async (t, tab) => {
      await page.evaluate(() => { window.__siteViewer.close(); });
      await wait(400);
      if (tab) await page.evaluate((tt, tb) => window.__siteViewer.bus.openAt(tt, tb), t, tab);
      else await page.evaluate((tt) => window.__siteViewer.open(tt), t);
      await wait(1600);
      await rayDown();
      await nudge();
    };
    const toText = async (s) => { const ok = await core('scrollToText', s); await nudge(); return ok; };
    report.found = {};
    await openAt('hub'); await shot('10_site_hub_top', 'the hub (the four years), its top');
    report.found.hubSound = await toText('Sound and film'); await shot('11_site_hub_sound', 'the hub\'s sound and film');
    await openAt('1997', 'media'); await shot('12_site_1997_media', '1997\'s Media tab, its top');
    await openAt('2003', 'media'); await shot('13_site_2003_media', '2003\'s Media tab, its top');
    report.found.boot = (await toText('the boot cut')) || (await toText('boot cut')); await shot('14_site_2003_bootcut', '2003: the boot cut');
    await openAt('2016', 'media');
    report.found.song = await toText('“FloppySheep'); await shot('15_site_2016_song', '2016: FloppySheep\'s song, its player and its words');
    await openAt('2026', 'media'); await shot('16_site_2026_media', '2026\'s Media tab, its top');
    // a film playing: the first film on the page, scrolled to and pressed
    {
      report.found.film = await toText('“HEDGE™”');
      const after = await page.evaluate((xr) => typeof (xr ? window.__siteViewer.xr.core : window.__siteViewer.dom).scrollToPlayer === 'function', XR);
      const fp = after ? (await core('players')).find((p) => p.kind === 'film') : null;
      if (fp) await core('scrollToPlayer', fp.file); else await core('scrollBy', 260);
      await nudge();
      const vp = (await core('info')).vp;
      const hits = await core('mediaHits');
      const f = hits.find((h) => h.type === 'film' && h.sy >= vp.y && h.sy + h.h <= vp.y + vp.h) ?? hits.find((h) => h.type === 'film');
      if (f) {
        await pressLogical({ x: f.sx + f.w / 2, y: Math.max(vp.y + 12, Math.min(vp.y + vp.h - 12, f.sy + Math.min(f.h / 2, 60))) });
        await wait(4500); await rayDown(); await nudge();
        report.found.filmState = await core('info');
        await shot('17_site_2026_film_playing', '2026: HEDGE™ playing in the window');
        await page.evaluate(() => window.__siteViewer.close()); await wait(500);
      }
    }
    await openAt('2016', 'story'); await shot('18_site_2016_story', '2016\'s story');
    await openAt('2003', 'sources'); await shot('19_site_2003_sources', '2003\'s sources');
    // ⚑ S454 — the hub in the window as the Close reaches it (the machine's page, "The dossier" pressed), scrolled to the words
    if (FIND) {
      await openAt('machine');
      { const c = await core('centerOf', 'm:dossier'); report.found.dossierButton = !!c; await pressLogical(c); await rayDown(); await nudge(); }
      report.found.dossierView = await page.evaluate(() => window.__siteViewer.bus.view);
      report.found.find = await core('scrollToText', FIND);
      await nudge();
      await shot('23_site_hub_find', `the hub in the window (from the machine's "The dossier"): "${FIND}"`);
      check('C2', 'the machine\'s "The dossier" opens the hub, and the words are on it', report.found.dossierButton && report.found.dossierView === 'hub' && report.found.find,
        JSON.stringify({ button: report.found.dossierButton, view: report.found.dossierView, found: report.found.find }));
    }
    await openAt('machine'); await shot('20_machine', 'the machine\'s page');
    await openAt('lexicon'); await shot('21_lexicon_alone', 'the Lexicon opened on its own (its star, the menu)');
    await openAt('machine');
    { const c = await core('centerOf', 'view:lexicon'); await pressLogical(c); await rayDown(); await nudge(); }
    await shot('22_lexicon_in_machine', 'the Lexicon in the machine\'s window');
    await page.evaluate(() => window.__siteViewer.close());
    await setHide(HIDE_ALL);
  }

  // ── the functional checks (the build after) ──────────────────────────────────────────────────────────────────────────
  const closeState = () => page.evaluate(() => window.__closeState());
  const viewerState = () => page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return { view: window.__siteViewer.bus.view, info: c.info() }; }, XR);
  const openSite = async (t, tab) => {
    await page.evaluate(() => window.__siteViewer.close()); await wait(300);
    if (tab) await page.evaluate((tt, tb) => window.__siteViewer.bus.openAt(tt, tb), t, tab); else await page.evaluate((tt) => window.__siteViewer.open(tt), t);
    await wait(1400); await rayDown(); await nudge();
  };
  /** press one control of a player (its toggle, back, fwd) as the visitor does, the player scrolled into view first */
  const pressCtl = async (file, what) => {
    await core('scrollToPlayer', file); await nudge();
    const h = (await core('mediaHits')).find((m) => m.file === file && m.what === what);
    if (!h) return false;
    await pressLogical({ x: h.sx + h.w / 2, y: h.sy + h.h / 2 });
    await rayDown();
    return true;
  };
  const playerNow = (file, kind) => page.evaluate((xr, f, k) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; const i = c.info(); const p = k === 'film' ? i.film : i.audio; return { file: p.file, state: p.file === f ? p.state : 'idle', t: +p.t.toFixed(2), dur: +p.dur.toFixed(2) }; }, XR, file, kind);
  if (XR) await setHide(HIDE_ALL); else await setHide(HIDE_BUT_VIEWER);

  if (RUN.has('players')) {
    const rows = [];
    for (const [t, tab] of [['hub'], ['1997', 'media'], ['2003', 'media'], ['2016', 'media'], ['2026', 'media']]) {
      await openSite(t, tab);
      const players = await core('players');
      for (const pl of players) {
        const r = { site: t, file: pl.file.split('/').slice(-2).join('/'), kind: pl.kind };
        await page.evaluate(() => { window.__times = []; });
        r.pressed = await pressCtl(pl.file, 'toggle');
        await wait(pl.kind === 'film' ? 2600 : 1600);
        const a = await playerNow(pl.file, pl.kind);
        r.played = a.state === 'playing' && a.t > 0.15; r.dur = a.dur; r.t1 = a.t;
        if (pl.kind === 'audio') r.heard = await page.evaluate((f) => { const rec = [...(window.__audios ?? [])].reverse().find((x) => x.src.endsWith(f)); return rec ? { plays: rec.plays, resolved: rec.resolved, rejected: rec.rejected, t: +rec.a.currentTime.toFixed(2), paused: rec.a.paused } : null; }, pl.file);
        // its own clock as drawn (every bar on the screen draws one: the playing one is the one that has moved off 0:00)
        const mm = (v) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
        const tShown = await page.evaluate((want) => [...(window.__times ?? [])].reverse().find((x) => !x.s.startsWith('0:00 /') && (want === '' || x.s.endsWith(want)))?.s ?? null, a.dur > 0 ? ` / ${mm(a.dur)}` : '');
        r.timeShown = tShown;
        // ahead 10 s (or to the end of a short one), then back 10 s
        const before = (await playerNow(pl.file, pl.kind)).t;
        await pressCtl(pl.file, 'fwd'); await wait(500);
        const ahead = (await playerNow(pl.file, pl.kind));
        r.aheadBy = +(ahead.t - before).toFixed(2);
        r.skippedAhead = ahead.dur > 0 && (ahead.t - before > 5 || ahead.state === 'ended' || ahead.t > ahead.dur - 1);
        if (ahead.state !== 'ended') {
          const b0 = ahead.t;
          await pressCtl(pl.file, 'back'); await wait(500);
          const back = await playerNow(pl.file, pl.kind);
          r.backBy = +(back.t - b0).toFixed(2);
          r.skippedBack = back.t < b0 - 3 || back.t < 1;
        } else { await pressCtl(pl.file, 'back'); await wait(500); const back = await playerNow(pl.file, pl.kind); r.backBy = +(back.t - ahead.t).toFixed(2); r.skippedBack = back.t < ahead.dur - 3; }
        // pause
        const st0 = await playerNow(pl.file, pl.kind);
        if (st0.state === 'playing' || st0.state === 'loading') { await pressCtl(pl.file, 'toggle'); await wait(500); }
        const paused = await playerNow(pl.file, pl.kind);
        r.paused = paused.state === 'paused' || paused.state === 'ended';
        r.ok = !!(r.pressed && r.played && r.skippedAhead && r.skippedBack && r.paused && r.timeShown && (pl.kind === 'film' || (r.heard && r.heard.resolved > 0)));
        rows.push(r);
        console.log(`  player ${r.ok ? 'ok ' : 'BAD'} ${t} ${r.file} played=${r.played} t=${r.t1}/${r.dur} ahead=${r.aheadBy} back=${r.backBy} paused=${r.paused} time="${r.timeShown}"${r.heard ? ` heard=${JSON.stringify(r.heard)}` : ''}`);
      }
    }
    report.players = rows;
    check('P1', 'every player on the hub and the four sites plays, skips ahead and back, pauses, and shows its time (a track is heard: its play() resolved)', rows.length > 0 && rows.every((r) => r.ok),
      `${rows.filter((r) => r.ok).length}/${rows.length} players; not met: ${rows.filter((r) => !r.ok).map((r) => `${r.site} ${r.file}`).join(', ') || 'none'}`);
    // the boot cut, to its end
    await openSite('2003', 'media');
    const boot = (await core('players')).find((p) => /lambyos_2003_boot/.test(p.file));
    if (boot) {
      await page.evaluate(() => { window.__times = []; });
      await pressCtl(boot.file, 'toggle');
      let last = null;
      for (let i = 0; i < 24; i++) { await wait(500); last = await playerNow(boot.file, 'audio'); if (last.state === 'ended') break; }
      const rec = await page.evaluate((f) => { const r = [...(window.__audios ?? [])].reverse().find((x) => x.src.endsWith(f)); return r ? { src: r.src, plays: r.plays, resolved: r.resolved, rejected: r.rejected, ended: r.a.ended, t: +r.a.currentTime.toFixed(2), dur: +r.a.duration.toFixed(2), error: r.a.error ? r.a.error.code : null, network: r.a.networkState, ready: r.a.readyState } : null; }, boot.file);
      report.bootCut = { last, rec, times: await page.evaluate(() => [...new Set((window.__times ?? []).map((x) => x.s))]) };
      check('P2', 'the boot cut plays to its end (its file loads, play() resolves, its clock runs to 6.5 s, it ends)', !!rec && rec.resolved > 0 && rec.ended && rec.t > 6.3 && rec.error === null, JSON.stringify(report.bootCut));
    } else check('P2', 'the boot cut is on 2003\'s Media tab', false, 'not found');
    await page.evaluate(() => window.__siteViewer.close()); await wait(600);
  }

  if (RUN.has('sound')) {
    // ⚑ one sound at a time: a film holds the Close's song where it is; the song comes back at that second
    await page.evaluate(() => window.__siteViewer.close()); await wait(1500);
    const s0 = await closeState();
    await openSite('2026', 'media');
    const film = (await core('players')).find((p) => p.kind === 'film');
    await pressCtl(film.file, 'toggle'); await wait(2500);
    const held1 = await closeState(); await wait(1500); const held2 = await closeState();
    const f1 = await playerNow(film.file, 'film');
    // the pause, and the song's first moment back (polled from the press's release)
    await core('scrollToPlayer', film.file); await nudge();
    const tg = (await core('mediaHits')).find((m) => m.file === film.file && m.what === 'toggle');
    const t0 = Date.now();
    await pressLogical({ x: tg.sx + tg.w / 2, y: tg.sy + tg.h / 2 });
    let back1 = await closeState(), sinceRelease = 0;
    for (let i = 0; i < 40 && !back1.bedSounding; i++) { await wait(50); back1 = await closeState(); }
    sinceRelease = (Date.now() - t0) / 1000;
    await wait(1500); const back2 = await closeState();
    // and a track
    const song = (await core('players')).find((p) => p.kind === 'audio');
    await pressCtl(song.file, 'toggle'); await wait(1500);
    const songHeld = await closeState();
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    const afterClose = await closeState();
    report.sound = { before: s0, filmPlaying: f1, held1, held2, back1, back2, songHeld, afterClose };
    const pick = (q) => ({ bed: q.bed, held: q.bedHeld, sounding: q.bedSounding, at: q.bedAt === null ? null : +q.bedAt.toFixed(2) });
    check('S1', 'a film playing holds the Close\'s song (paused where it is)', s0.bed === 'close_song.mp3' && f1.state === 'playing' && held1.bedHeld && !held1.bedSounding && Math.abs(held2.bedAt - held1.bedAt) < 0.05,
      `before ${JSON.stringify(pick(s0))} · film ${f1.state} ${f1.t}s · held ${JSON.stringify(pick(held1))} → 1.5 s later ${JSON.stringify(pick(held2))}`);
    check('S2', 'the film paused: the song plays on from the second it was held at', !back1.bedHeld && back2.bedSounding && back1.bedAt >= held2.bedAt - 0.05 && back1.bedAt - held2.bedAt <= sinceRelease + 0.1 && back2.bedAt > back1.bedAt + 1,
      `held at ${held2.bedAt?.toFixed(2)} s · first heard again at ${back1.bedAt?.toFixed(2)} s (${sinceRelease.toFixed(2)} s after the press, the press's own round trip included) · 1.5 s later ${back2.bedAt?.toFixed(2)} s`);
    check('S3', 'a song playing holds it too; closing the window gives it back', songHeld.bedHeld && !afterClose.bedHeld, `song ${JSON.stringify(pick(songHeld))} · window closed ${JSON.stringify(pick(afterClose))}`);
  }

  if (RUN.has('lexicon')) {
    // ⚑ S451 (his option B) — on a screen the Close now rests on the sky after the cards, the panels and the CRT under the frame:
    //   the arrow first takes him down to the machine, so the Lexicon's window stands over the CRT as a visitor's would
    if (!XR) {
      const ar = await page.evaluate(() => (window.__closeArrow?.shown ? window.__closeArrow.rect : null));
      if (ar) {
        const ax = Math.round(ar.x + ar.w / 2), ay = Math.round(ar.y + ar.h / 2);
        // (this probe hides the page's own furniture for its stills: the arrow is shown for the press, as a visitor sees it)
        await page.evaluate(() => document.querySelector('[data-close-arrow]')?.style.setProperty('visibility', 'visible', 'important'));
        if (PHONE) await page.touchscreen.tap(ax, ay); else await page.mouse.click(ax, ay);
        await page.evaluate(() => document.querySelector('[data-close-arrow]')?.style.removeProperty('visibility'));
        for (let i = 0; i < 80 && !(await page.evaluate(() => !!window.__closeMachine?.ended)); i++) await wait(500);
        await wait(800);
      }
    }
    // (a) the Lexicon at the Close carries the machine's toolbar; its first tab opens the machine's page
    await openSite('lexicon');
    const tab = await core('centerOf', 'view:machine');
    report.lexToolbar = tab;
    check('L1', 'the Lexicon opened at the Close has the button to the machine\'s page', !!tab, JSON.stringify(tab));
    // (b) nothing behind it: the rects of the panels under the window, aimed and pressed
    const behind = [];
    const panels = await page.evaluate(() => window.__closePanels());
    for (const p of panels) {
      if (XR) {
        const hit = await page.evaluate((pt) => {
          const app = window.__app, h = app.root.findByName('camera'), c = window.__xrComfort, V = h.getPosition().constructor;
          const t = c.physicalPoint(new V(pt.x, pt.y, pt.z));
          window.__controller.getOrigin = () => h.getPosition().clone();
          window.__controller.getDirection = () => t.clone().sub(h.getPosition()).normalize();
          return true;
        }, p);
        await wait(500);
        const focus = await page.evaluate(() => !!window.__app.root.findByName('close-panel-focus')?.enabled);
        const onWindow = await page.evaluate(() => { const sv = window.__siteViewer.xr; const ray = { p0: window.__controller.getOrigin(), p1: window.__controller.getOrigin().clone().add(window.__controller.getDirection().clone().mulScalar(10)) }; return sv.touches(ray); });
        if (!onWindow) continue;   // only the rects UNDER the window
        await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); await wait(500);
        const v = await page.evaluate(() => window.__siteViewer.bus.view);
        behind.push({ panel: p.machine ? 'CRT' : p.era, framed: focus, after: v });
        if (v !== 'lexicon') { await openSite('lexicon'); }
      } else {
        const sc = await page.evaluate((pt) => { const cam = window.__app.root.findByName('camera'), V = cam.getPosition().constructor; const q = cam.camera.worldToScreen(new V(pt.x, pt.y, pt.z)); const cw = window.__app.graphicsDevice.canvas.clientWidth, ch = window.__app.graphicsDevice.canvas.clientHeight; return q.z > 0 && q.x > 0 && q.x < cw && q.y > 0 && q.y < ch ? [q.x, q.y] : null; }, p);
        if (!sc) continue;
        const top = await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}#${e.id || e.parentElement?.id || ''}` : null; }, sc[0], sc[1]);
        if (PHONE) await page.touchscreen.tap(Math.round(sc[0]), Math.round(sc[1])); else await page.mouse.click(Math.round(sc[0]), Math.round(sc[1]));
        await wait(600);
        const v = await page.evaluate(() => window.__siteViewer.bus.view);
        behind.push({ panel: p.machine ? 'CRT' : p.era, on: top, after: v });
        if (v !== 'lexicon') { await openSite('lexicon'); }
      }
    }
    if (XR) await rayDown();
    report.lexBehind = behind;
    check('L2', 'no press over the Lexicon reaches a panel behind it, and nothing behind it is framed (the rects under it tried)', behind.length > 0 && behind.every((b) => !b.framed && (b.after === 'lexicon' || b.after === 'machine' || b.after === 'receipt')),
      JSON.stringify(behind));
    // (a, cont.) its first tab opens the machine's page
    await openSite('lexicon');
    await pressLogical(await core('centerOf', 'view:machine')); await rayDown();
    const toMachine = await page.evaluate(() => window.__siteViewer.bus.view);
    check('L3', 'the Lexicon\'s button opens the machine\'s page', toMachine === 'machine', String(toMachine));
    // (c) the hub's way to it, in this window, and its own web page
    await openSite('hub');
    await core('scrollToText', 'Open the Lexicon here'); await wait(900);   // (the build after repaints on a review scroll: no nudge to move it)
    const vh = (await page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return c.info(); }, XR));
    const viewHit = await page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; const id = c.firstDocHit('view'); return id ? c.centerOf(id) : null; }, XR);
    if (RUN.has('stills')) await shot('23_hub_lexicon', 'the hub: the Lexicon here, and as a web page');
    if (viewHit) await pressLogical(viewHit);
    await rayDown();
    const fromHub = await page.evaluate(() => window.__siteViewer.bus.view);
    check('L4', 'the hub (the Close\'s site) opens the Lexicon in its window', fromHub === 'lexicon', `${fromHub} (scroll ${vh.scroll})`);
    const pageHit = await page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return !!c.firstDocHit('page'); }, XR);
    report.lexPageLink = pageHit;
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    // (d) the menu's Lexicon (outside the Close it stays as it is: no machine toolbar; checked by s381 at the setup)
    if (!XR) {
      await page.keyboard.press('Escape'); await wait(800);
      const opened = await page.evaluate(() => { const b = document.querySelector('[data-menu-row="lexicon"]'); if (!b) return false; b.click(); return true; });
      await wait(1200);
      const v = await page.evaluate(() => window.__siteViewer.bus.view);
      check('L5', 'the menu\'s Lexicon opens (at the Close, with the machine\'s button)', opened && v === 'lexicon' && !!(await core('centerOf', 'view:machine')), `${opened} ${v}`);
      await page.evaluate(() => window.__siteViewer.close()); await wait(300);
      await page.keyboard.press('Escape'); await wait(600);
    }
  }

  if (RUN.has('frame') && XR) {
    const measure = async (secs) => {
      await page.evaluate(() => { window.__cbMs = []; window.__dc = []; });
      await wait(secs * 1000);
      return page.evaluate(() => { const f = (window.__cbMs ?? []).slice(), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
        const dc = (window.__dc ?? []).slice(2); return { frames: f.length, frameMsMedian: q(0.5), frameMsP95: q(0.95), drawsPerEye: dc.length ? Math.max(...dc) : null }; });
    };
    await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
    report.frame = {};
    report.frame.settled = await measure(3);
    await openSite('2016', 'story');
    report.frame.siteOpen = await measure(4);
    await openSite('2026', 'media');
    const film = (await core('players')).find((p) => p.kind === 'film');
    await pressCtl(film.file, 'toggle'); await wait(2500);
    report.frame.filmPlaying = await measure(5);
    report.frame.filmStats = await page.evaluate(() => window.__siteViewer.xr.filmStats());
    const song = (await core('players')).find((p) => p.kind === 'audio');
    await pressCtl(song.file, 'toggle'); await wait(1500);
    report.frame.songPlaying = await measure(4);
    await page.evaluate(() => window.__siteViewer.close()); await wait(500);
    await openSite('lexicon');
    report.frame.lexicon = await measure(3);
    await page.evaluate(() => window.__siteViewer.close());
    const all = Object.values(report.frame).map((m) => m.drawsPerEye).filter((v) => typeof v === 'number');
    check('F1', 'draws per eye ≤ 75 at the Close: settled, a site open, a film playing, a song playing, the Lexicon', all.length > 0 && Math.max(...all) <= 75,
      Object.entries(report.frame).filter(([k]) => k !== 'filmStats').map(([k, m]) => `${k} ${m.drawsPerEye} draws, ${m.frameMsMedian} ms median / ${m.frameMsP95} p95`).join(' · '));
  }

  if (RUN.has('jumps')) {
    if (XR) await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
    // (a) the machine's page's way back to a room (his "I jumped to Vera … the song kept on being here")
    await openSite('machine');
    const m3 = await core('centerOf', 'm:era:e3');
    await pressLogical(m3); await wait(2500);
    const afterVera = await closeState();
    const songStill = await page.evaluate(() => (window.__audios ?? []).filter((r) => /close_song/.test(r.src) && !r.a.paused).length);
    report.jumpVera = { state: afterVera, closeSongElementsPlaying: songStill };
    check('J1', 'a jump from the Close to Vera\'s room (the machine\'s page) silences the Close\'s song: the room\'s own bed', afterVera.bed === 'bed_2016.mp3' && songStill === 0 && !afterVera.stars,
      `bed ${afterVera.bed} · close_song elements still playing ${songStill} · stars ${afterVera.stars}`);
    // (b) the map reaches the Close (the menu's "Where you are", "Go here" on the Close, "Jump")
    if (!XR) {
      await page.keyboard.press('Escape'); await wait(800);
      const steps = await page.evaluate(async () => {
        const out = [];
        const click = (pred) => { const b = [...document.querySelectorAll('#reinterp-game-menu button, button')].find(pred); if (b) { b.click(); return true; } return false; };
        out.push(click((b) => /where you are/i.test(b.textContent ?? '')));
        await new Promise((r) => setTimeout(r, 500));
        out.push(click((b) => b.id === 'go-here-close'));
        await new Promise((r) => setTimeout(r, 500));
        out.push(click((b) => /^jump$/i.test((b.textContent ?? '').trim())));
        return out;
      });
      await wait(3000);
      const atClose = await closeState();
      for (let i = 0; i < 30; i++) { const q = await closeState(); if (q.panels) break; await wait(500); }
      const settled = await closeState();
      report.jumpClose = { steps, atClose, settled };
      check('J2', 'the map\'s "Go here" reaches the Close: its stars, its panels, its song', steps.every(Boolean) && settled.stars && settled.panels && settled.bed === 'close_song.mp3',
        `presses ${JSON.stringify(steps)} · stars ${settled.stars} panels ${settled.panels} bed ${settled.bed}`);
      if (RUN.has('stills')) { await setHide(HIDE_ALL); await wait(3000); await shot('30_jumped_to_close', 'the Close, reached from the map (Go here)'); }
      // (c) and from there the map's Go here to 2016: the song stops again
      await page.keyboard.press('Escape'); await wait(800);
      await page.evaluate(async () => {
        const click = (pred) => { const b = [...document.querySelectorAll('button')].find(pred); if (b) b.click(); return !!b; };
        click((b) => /where you are/i.test(b.textContent ?? '')); await new Promise((r) => setTimeout(r, 500));
        click((b) => b.id === 'go-here-e3'); await new Promise((r) => setTimeout(r, 500));
        click((b) => /^jump$/i.test((b.textContent ?? '').trim()));
      });
      await wait(2500);
      const out = await closeState();
      const songStill2 = await page.evaluate(() => (window.__audios ?? []).filter((r) => /close_song/.test(r.src) && !r.a.paused).length);
      check('J3', 'from the Close the map\'s jump to 2016 silences the song too', out.bed === 'bed_2016.mp3' && songStill2 === 0 && !out.stars, `bed ${out.bed} · close_song playing ${songStill2}`);
    } else {
      // the headset's map is xrFrame's (the same bus): the jump itself, asked of the bus the map's button calls
      const ok = await page.evaluate(() => { const b = window.__gameMenuBus; if (!b?.jumpToClose) return false; b.jumpToClose(); return true; });
      for (let i = 0; i < 30; i++) { const q = await closeState(); if (q.panels) break; await wait(500); }
      const settled = await closeState();
      check('J2', 'the headset: the map\'s jump to the Close lands at the Close (its stars, its panels, its song)', ok && settled.stars && settled.panels && settled.bed === 'close_song.mp3', `bus ${ok} · stars ${settled.stars} panels ${settled.panels} bed ${settled.bed}`);
      if (RUN.has('stills')) { await rayDown(); await wait(3000); await shot('30_jumped_to_close', 'the Close, reached from the map (Go here)'); }
    }
  }
} catch (e) {
  if (!/done: web pages only/.test(String(e))) { report.fatal = String(e).slice(0, 500); console.error('PROBE', e); }
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote probes for ${LOOK}/${BUILD} · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
