#!/usr/bin/env node
/**
 * ⚑ S441 (UiB job 42 Part B, and Part F item 3) — SECOND THOUGHTS, GENTLE, AND THE LOSS OF AUTONOMY IN A SECOND STEP:
 * PHOTOGRAPHED AND MEASURED.
 *
 *     node tools/s441-probe.mjs --port 5853 --run stills --look desktop|phone|xr --build before|after [--only a01,a02] [--out <dir>]
 *     node tools/s441-probe.mjs --port 5853 --run times --build before|after        # Act II's running time, and each step's pause
 *     node tools/s441-probe.mjs --port 5853 --run frame --build before|after        # the headset's frame cost at Second Thoughts
 *     node tools/s441-probe.mjs --port 5853 --run cursor                            # (after) what its cursor presses; Hold on; no press lost
 *     node tools/s441-probe.mjs --port 5853 --run inview --look desktop|xr          # (after) each step's pause, in view and not in view
 *
 * `?era=4`, Act II by its review jumps (a still is not a reachability claim: the walker proves the path), then the visitor's
 * own presses on the monitor's published rects (`__os.e4.pressBrowser`), and the fiction's own time run faster where a still
 * waits on a long beat (`ff`: the app's own update loop in 0.1 s frames, nothing skipped). The session mock for the headset
 * is tools/s440-probe.mjs's (two eyes, tools/s437-frame-probe.mjs's shape).
 *
 *  stills   2560 × 1440 at the seat (desktop), 1170 × 2532 (phone, upright, 390 × 844 at 3×), and both eyes in an emulated headset
 *           (xr: 2560 × 1440, each eye 1280 × 1440). Each desktop still also writes the monitor itself at 2× (`close/`, 1420 × 768:
 *           what the 24 Nov look-whole rule is checked on) and every still its draw calls.
 *  times    From the first frame of Act II (the seam's Add to L pressed) to "Booked ✓ · today.", answering each of HER decisions as
 *           soon as it is live (Add to L on the consent card, Do it for me, her answer) and never pressing Next (its cursor does):
 *           the act's own pace. Each step's pause is logged as the cursor's own clock measured it (after).
 *  frame    The two-eye session, at Second Thoughts (the review, the takeover): uploads and ms per frame, and the draws per eye.
 *  cursor   (after) Every press its cursor makes in Act II, by id (only Next between its own steps, never a decision); at every
 *           step Hold on held for 120 s of the fiction's time (nothing moves) and Carry on resumes; a press on every drawn button
 *           acts (none is lost); Lamby's unasked balloons within the era's eight.
 *  inview   (after) Each step's pause as the act measured it: with the step in view, and with it out of view for 20 s (the
 *           window folded, or the head turned away in the headset) — the out-of-view time is not counted.
 *
 * Writes <out>/probes/s441-<run>-<build|look>.json and the stills to <out>/<build>/<look>/ (and <out>/<build>/close/).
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
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S441'));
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
const HITP = (prefix) => `window.__os.e4.browser.hits.some((h) => h.id.startsWith('${prefix}'))`;
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const pressId = (page, id) => page.evaluate((id) => { const b = window.__os.e4.browser; const h = b.hits.find((r) => r.id === id); return h ? window.__os.e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2) : false; }, id);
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
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
const rowsHave = (who) => `${S}.rows.some((r) => r.who === '${who}')`;

// ── THE SHOTS ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// [name, jump, steps]: steps are ['until', src, ms] · ['ff', src, maxSec] · ['press', id] · ['wait', ms] · ['tick', sec]
const BEFORE = [
  ['b01-arrival', 'e4Act2', [['ff', `${S}.page?.kind === 'added' && ${S}.rows.length >= 2 && !${S}.typing`, 40], ['tick', 4], ['wait', 600]]],
  ['b02-review', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['wait', 900]]],
  ['b03-takeover-mute', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'kettle' && ${S}.page?.menu === 'junie'`, 60, 0.2], ['wait', 500]]],
  ['b04-junie-undo', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('a2-undo'), 90, 0.5], ['wait', 600]]],
  ['b05-memory-open', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HITP('mem-note:'), 120, 0.5], ['press', 'mem-note:0'], ['wait', 700]]],
  ['b06-dad-reply', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'thread' && !!${S}.page?.sent`, 160, 0.5], ['wait', 600]]],
  ['b07-console', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('a2-open'), 200, 0.5], ['wait', 600]]],
  ['b08-answer', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['wait', 800]]],
  ['b09-unsent', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['press', 'a2-answer'], ['ff', rowsHave('unsent'), 40, 0.5], ['tick', 1], ['wait', 600]]],
  ['b10-booked', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['press', 'a2-answer'], ['ff', rowsHave('booked'), 80, 0.5], ['wait', 800]]]
];
// (after: the consent card; the approvals line and the step list writing itself; the review, gentle, with its calm ring; a step's
//  pause (Hold on · Next), the cursor drifting and Next filling; Hold on held; Junie's quiet hours and Undo; Memory; Dad; the
//  console; L's window folded while it works ("away"); her answer, deleted; Booked)
const ACT2 = 'e4Act2';
const AFTER = [
  ['a01-consent', ACT2, [['ff', HIT('st-consent'), 40], ['wait', 900]]],
  ['a02-consent-off', ACT2, [['ff', HIT('st-consent'), 40], ['press', 'st-tog:3'], ['wait', 700]]],
  ['a03-approvals', ACT2, [['ff', HIT('st-consent'), 40], ['press', 'st-consent'], ['ff', `${S}.rows.some((r) => r.who === 'note' && /approvals/.test(r.text))`, 20, 0.1], ['wait', 300]]],
  ['a03b-turned-back-on', ACT2, [['ff', HIT('st-consent'), 40], ['press', 'st-tog:3'], ['press', 'st-tog:1'], ['press', 'st-consent'], ['ff', `${S}.rows.some((r) => /turned those back on/.test(r.text)) && !${S}.streaming`, 30, 0.1], ['wait', 300]]],
  ['a03c-added-for-you', 'e4Act1Video', [['ff', HIT('video-play'), 90], ['press', 'video-play'], ['ff', HIT('st-notnow'), 120], ['press', 'st-notnow'], ['ff', `${S}.card?.kind === 'consent'`, 40, 0.2], ['tick', 1.5], ['wait', 300]]],
  ['a04-review', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['wait', 900]]],
  ['a05-takeover-mute', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'kettle' && ${S}.page?.menu === 'junie'`, 60, 0.2], ['wait', 500]]],
  ['a06-step-pause', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('st-hold'), 90, 0.5], ['tick', 2], ['wait', 600]]],
  ['a07-next-filling', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('st-hold'), 90, 0.5], ['ff', `${S}.stepFill > 0.45`, 40, 0.1], ['wait', 300]]],
  ['a08-held', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('st-hold'), 90, 0.5], ['press', 'st-hold'], ['tick', 1.5], ['wait', 600]]],
  ['a09-memory-open', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HITP('mem-note:'), 160, 0.5], ['press', 'mem-note:0'], ['wait', 700]]],
  ['a10-folded-away', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'kettle' && ${S}.page?.menu === 'junie'`, 60, 0.2], ['press', 'l-fold'], ['tick', 1.5], ['wait', 600]]],
  ['a11-dad-reply', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'thread' && !!${S}.page?.sent`, 200, 0.5], ['tick', 2], ['wait', 600]]],
  ['a12-console', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('a2-open'), 260, 0.5], ['wait', 600]]],
  ['a13-answer', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['wait', 800]]],
  ['a14-unsent', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['press', 'a2-answer'], ['ff', rowsHave('unsent'), 40, 0.5], ['tick', 1], ['wait', 600]]],
  ['a15-booked', 'e4Act2Answer', [['ff', HIT('a2-answer'), 40], ['press', 'a2-answer'], ['ff', `${rowsHave('booked')} && ${HIT('st-hold')}`, 80, 0.5], ['wait', 800]]],
  ['a16-review-undo', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('a2-undo'), 90, 0.5], ['press', 'a2-undo'], ['ff', HIT('st-hold'), 60, 0.5], ['wait', 600]]]
];

async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'scroll') { await page.evaluate((dy) => { const s = window.__os.e4.browser.acts.screen; s.scrollPage(dy); window.__os.e4.browser.version++; }, a); await wait(400); log.push(`scroll ${a}`); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120, st ?? 2); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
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
    save(`s441-stills-${BUILD}-${LOOK}.json`);
  }
}

// ── TIMES: Act II's running time, her decisions answered at once, Next never pressed by her ───────────────────────────────────────
if (RUN === 'times') {
  const { page, errors } = await openPage('desktop');
  await page.evaluate((j) => window.__os.debugJump(j), BUILD === 'before' ? 'e4Act2' : ACT2);
  const hers = ['st-consent', 'rv-all', 'a2-answer'];
  const marks = []; let t = 0;
  const live = () => page.evaluate(() => { const b = window.__os.e4.browser, a = b.acts, s = a.screen; return { hits: b.hits.map((h) => h.id), beat: a.beat, booked: s.rows.some((r) => r.who === 'booked'),
    log: (a.stepLog ?? []).length }; });
  let lastBeat = '', lastLog = 0;
  const pressed = new Set();
  while (t < 900) {
    const st = await live();
    if (st.beat !== lastBeat) { marks.push({ at: +t.toFixed(1), what: `beat ${st.beat}` }); lastBeat = st.beat; }
    if (st.booked) { marks.push({ at: +t.toFixed(1), what: 'Booked ✓ · today.' }); break; }
    const id = hers.find((w) => st.hits.includes(w));
    if (id && !pressed.has(id)) { pressed.add(id); await pressId(page, id); marks.push({ at: +t.toFixed(1), what: `her press ${id}` }); await ff(page, 0.2); t += 0.2; continue; }
    if (st.log !== lastLog) { marks.push({ at: +t.toFixed(1), what: `its cursor pressed Next (step ${st.log})` }); lastLog = st.log; }
    await ff(page, 0.2); t += 0.2;
  }
  // run on to the cursor's last Next (Act III's first line) for the whole act's length
  let toSession = null;
  if (BUILD === 'after') { for (let k = 0; k < 400; k++) { if (await page.evaluate(() => window.__os.e4.browser.acts.beat === 'session')) { toSession = +t.toFixed(1); break; } await ff(page, 0.2); t += 0.2; } }
  else { for (let k = 0; k < 400; k++) { if (await page.evaluate(() => window.__os.e4.browser.acts.beat === 'session')) { toSession = +t.toFixed(1); break; } await ff(page, 0.2); t += 0.2; } }
  // (after) the act's own measured pauses, step by step
  const steps = await page.evaluate(() => window.__os.e4.browser.acts.stepLog ?? null);
  report.times = { marks, toBooked: marks.find((m) => m.what.startsWith('Booked'))?.at ?? null, toSession, steps };
  console.log(`Act II (${BUILD}): to Booked ${report.times.toBooked} s, to the session's first line ${toSession} s`);
  for (const m of marks) console.log(`  ${String(m.at).padStart(6)} s  ${m.what}`);
  if (steps) for (const s of steps) console.log(`  step ${s.id}: ${s.words} words → reading ${s.reading} s, pause ${s.pause} s (counted in view ${s.counted} s, out of view ${s.outOfView} s, its card up ${s.wall} s), pressed by ${s.by}`);
  report.errors = errors;
  save(`s441-times-${BUILD}.json`);
  await page.close();
}

// ── FRAME: the headset's frame cost at Second Thoughts (tools/s437-frame-probe.mjs's method) ──────────────────────────────────────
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
    ? [['arrival', 'e4Act2', [['ff', `${S}.page?.kind === 'added'`, 40], ['tick', 3]]],
       ['review', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['wait', 1500]]],
       ['takeover', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'kettle'`, 30, 0.2]]]]
    : [['consent', ACT2, [['ff', HIT('st-consent'), 40], ['wait', 1500]]],
       ['review', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['wait', 1500]]],
       ['takeover', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', `${S}.page?.kind === 'kettle'`, 30, 0.2]]],
       ['step-pause', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('st-hold'), 90, 0.5]]],
       ['held', 'e4Act2Review', [['ff', HIT('rv-all'), 60], ['press', 'rv-all'], ['ff', HIT('st-hold'), 90, 0.5], ['press', 'st-hold'], ['wait', 600]]]];
  report.frame = {};
  for (const [name, jump, steps] of points) {
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    const log = []; await runSteps(page, steps, log);
    const m = await measure(page, 6);
    report.frame[name] = { ...m, log };
    console.log(`${name}: ${m.fps} fps (headless), frame median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms, ${m.uploadsPerFrame} uploads/frame (${m.uploadsPerSecond}/s, ${m.mbPerFrame} MB/frame, ${m.bigUploadsPerFrame} over 4 MB), draws per eye ${m.drawsPerEye} ${JSON.stringify(m.sizes)}`);
  }
  report.errors = errors;
  save(`s441-frame-${BUILD}.json`);
  await browser.close();
}

// ── CURSOR: what its cursor presses; Hold on at every step; no press lost; the guide's eight ───────────────────────────────────────
// (her decisions — never pressed by its cursor; the act's own presses in her world are listed apart, by name)
const DECISIONS = /^(?:st-consent|st-tog:\d+|st-add|st-notnow|rv-each|rv-all|a2-undo|a2-open|a2-answer|st-hold|st-carry|lg-.*|a3-.*)$/;
const snap = (page) => page.evaluate(() => {
  const b = window.__os.e4.browser, a = b.acts, s = a.screen;
  const cur = s.cursorOn ? s.cursorXY() : null;
  return { beat: a.beat, page: s.page?.kind ?? null, rows: s.rows.length, last: s.rows.slice(-1)[0]?.text ?? '', card: s.card?.id ?? null, held: !!s.card?.held,
    chips: s.chips.map((c) => c.id).join(','), steps: s.steps ? `${s.steps.at}/${s.steps.done}/${s.steps.show}` : null, cursor: cur ? `${cur.x},${cur.y}` : null,
    fill: s.stepFill, clicks: a.cursorLog.length, filed: window.__ledger?.()?.e4Space?.length ?? null, steps2: a.stepLog.length };
});
if (RUN === 'cursor') {
  const { page, errors } = await openPage('desktop');
  await page.evaluate((j) => window.__os.debugJump(j), ACT2);
  const hits = () => page.evaluate(() => window.__os.e4.browser.hits.map((h) => h.id));
  const press = async (id) => { const ok = await pressId(page, id); await ff(page, 0.2); await wait(120); return ok; };
  const c0 = await page.evaluate(() => window.__os.e4.browser.acts.cursorLog.length);
  const lost = [];
  /** a press on a drawn button must act: `changed` reads what it should have changed */
  const mustAct = async (id, read, label) => {
    const before = await page.evaluate(read);
    const ok = await press(id);
    const after = await page.evaluate(read);
    const acted = ok && JSON.stringify(before) !== JSON.stringify(after);
    if (!acted) lost.push({ id, label, before, after });
    return acted;
  };
  // ── the consent card: hers; its switches act; nothing presses Add to L for her ──
  await untilFf(page, HIT('st-consent'), 40, 0.5);
  const tog = (i) => `(() => window.__os.e4.browser.acts.screen.card?.toggles?.[${i}]?.on)()`;
  const t3a = await mustAct('st-tog:3', tog(3), 'a switch turned off');
  const t3b = await mustAct('st-tog:3', tog(3), 'and on again');
  const t1 = await mustAct('st-tog:1', tog(1), 'a switch left off');
  const sa = await snap(page); await ff(page, 120); await wait(200); const sb = await snap(page);
  check('consent-waits', 'the consent card is hers: 120 s pass and nothing moves (its cursor never presses Add to L or a switch)', JSON.stringify(sa) === JSON.stringify(sb), sa.card);
  check('switches-act', 'its switches are hers and act (off, on, off)', t3a && t3b && t1);
  await mustAct('st-consent', `(() => window.__os.e4.browser.acts.screen.card?.add ?? null)()`, 'Add to L');
  await untilFf(page, `${S}.rows.some((r) => r.who === 'note' && /approvals/.test(r.text))`, 20, 0.2);
  const ap = await page.evaluate(() => { const s = window.__os.e4.browser.acts.screen; return { word: s.desk.skin, agent: s.agentOn }; });
  await untilFf(page, `${S}.rows.some((r) => /turned those back on/.test(r.text))`, 20, 0.2);
  const back = await page.evaluate(() => { const s = window.__os.e4.browser.acts.screen; return { toggles: s.card?.toggles?.map((t) => t.on) ?? null, said: s.rows.some((r) => /turned those back on/.test(r.text)), filed: window.__ledger?.()?.e4Space?.find((e) => e.id === 'a2:added')?.witness ?? null }; });
  check('approvals', '"Second Thoughts will take care of approvals for you." changes the mode: its skin, its glow, and the switch she turned off comes back on, said', ap.word === 'secondThoughts' && ap.agent && back.said && (!back.toggles || back.toggles.every(Boolean)), { ...ap, ...back });
  // ── the review: hers ──
  await untilFf(page, HIT('rv-each'), 60, 0.5);
  const ra = await snap(page); await ff(page, 120); await wait(200); const rb = await snap(page);
  check('review-waits', 'the review\'s two chips are hers: 120 s pass and nothing moves', JSON.stringify(ra) === JSON.stringify(rb));
  await mustAct('rv-each', `(() => window.__os.e4.browser.acts.screen.chips.length)()`, 'Review each');
  // ── the steps ──
  const stepsSeen = [];
  let undoTested = false, ownNextTested = false, openTested = false;
  for (let guard = 0; guard < 12; guard++) {
    const ok = await untilFf(page, `${HIT('st-hold')} || ${HIT('a2-answer')} || window.__os.e4.browser.acts.beat === 'session'`, 300, 0.25);
    if (!ok) { check('step-live', 'a step\'s card comes', false); break; }
    const h = await hits();
    if (await page.evaluate(() => window.__os.e4.browser.acts.beat === 'session')) break;
    if (h.includes('a2-answer')) {
      const aa = await snap(page); await ff(page, 120); await wait(200); const ab = await snap(page);
      check('answer-waits', 'her answer is hers: 120 s pass and nothing moves', JSON.stringify(aa) === JSON.stringify(ab));
      await mustAct('a2-answer', `(() => window.__os.e4.browser.acts.screen.chips.length)()`, 'her answer');
      continue;
    }
    const st = await page.evaluate(() => window.__os.e4.browser.acts.screen.card?.head ?? '?');
    // Hold on: 120 s of the fiction's time, nothing moves
    await mustAct('st-hold', `(() => window.__os.e4.browser.acts.screen.card?.held)()`, `Hold on · ${st}`);
    const ha = await snap(page); await ff(page, 120); await wait(200); const hb = await snap(page);
    const heldStill = JSON.stringify(ha) === JSON.stringify(hb) && ha.held;
    const note = await page.evaluate(() => window.__os.e4.browser.acts.screen.rows.filter((r) => r.who === 'memory' && /needed a moment/.test(r.mem?.memory ?? '')).length);
    // the offers, once each: Undo (it works once), Open it (the console comes; set down, it goes on)
    if (h.includes('a2-undo') && !undoTested) {
      undoTested = true;
      const okU = await mustAct('a2-undo', `(() => window.__os.e4.browser.acts.screen.chips.length)()`, 'Undo');
      check('undo-once', 'Undo acts (once): Junie is unmuted, filed, muted again; its step comes back without Undo', okU);
      stepsSeen.push({ step: st, held: heldStill, note, undo: true });
      continue;
    }
    if (h.includes('a2-open') && !openTested) {
      openTested = true;
      await mustAct('a2-open', `(() => window.__os.e4.browser.acts.screen.chips.length)()`, 'Open it');
      await page.waitForFunction(() => window.__heldDevices?.held('e4'), { timeout: 10000 }).catch(() => {});
      const heldC = await page.evaluate(() => !!window.__heldDevices?.held('e4'));
      const ca = await snap(page); await ff(page, 30); await wait(200); const cb = await snap(page);
      await page.evaluate(() => window.__heldDevices.release('e4')); await wait(600);
      if (await page.evaluate(() => window.__heldDevices.held('e4'))) { await page.mouse.move(40, 40); await page.mouse.down(); await wait(70); await page.mouse.up(); await wait(800); }
      check('open-it', 'Open it brings the console to her, and the act waits while it is in her hands (30 s: nothing moves)', heldC && ca.clicks === cb.clicks && ca.steps2 === cb.steps2, { heldC });
      stepsSeen.push({ step: st, held: heldStill, note, open: true });
      continue;
    }
    if (!ownNextTested && st === 'Replying to Dad') {
      // her own Next: it acts at once (she is never made to wait for its cursor)
      ownNextTested = true;
      await press('st-carry');
      const n0 = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length);
      await press('st-next');
      const by = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.slice(-1)[0]);
      check('her-next', 'her own Next acts at once (the step is logged as pressed by her)', by && by.by === 'her' && (await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length)) === n0 + 1, by);
      stepsSeen.push({ step: st, held: heldStill, note, by: 'her' });
      continue;
    }
    // Carry on: it goes on; its cursor drifts to Next (Next filling) and presses it
    const n0 = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length);
    await mustAct('st-carry', `(() => window.__os.e4.browser.acts.screen.card?.held)()`, `Carry on · ${st}`);
    let t = 0; while (t < 20 && (await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length)) === n0) { await ff(page, 0.1); t += 0.1; }
    const lg = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.slice(-1)[0]);
    stepsSeen.push({ step: st, held: heldStill, note, carryToPress: +t.toFixed(1), by: lg?.by });
  }
  report.steps = stepsSeen;
  for (const x of stepsSeen) console.log(`  step "${x.step}": held 120 s ${x.held ? 'still' : 'MOVED'}, "Maya needed a moment." notes ${x.note}${x.carryToPress !== undefined ? `, Carry on → its press ${x.carryToPress} s (by ${x.by})` : ''}${x.undo ? ', Undo pressed' : ''}${x.open ? ', Open it pressed' : ''}${x.by === 'her' ? ', her own Next' : ''}`);
  check('hold-every-step', 'Hold on stops it at every step: 120 s of the fiction\'s time, nothing moves (card, cursor, rows, steps, fill)', stepsSeen.length >= 5 && stepsSeen.every((x) => x.held), stepsSeen.map((x) => `${x.step}:${x.held}`));
  check('carry-on', 'Carry on lets it go on: its cursor presses Next after its approach (drift + settle, ≈ 2.8 s)', stepsSeen.filter((x) => x.carryToPress !== undefined).every((x) => x.by === 'cursor' && x.carryToPress >= 2.5 && x.carryToPress <= 3.5), stepsSeen.filter((x) => x.carryToPress !== undefined).map((x) => x.carryToPress));
  await untilFf(page, `window.__os.e4.browser.acts.beat === 'session'`, 120, 0.5);
  // every press its cursor made in Act II
  const log = await page.evaluate((c0) => window.__os.e4.browser.acts.cursorLog.slice(c0), c0);
  report.cursorPresses = log;
  const decisions = log.filter((x) => DECISIONS.test(x.id));
  const nexts = log.filter((x) => x.id === 'st-next');
  const acts = log.filter((x) => x.id !== 'st-next' && !DECISIONS.test(x.id));
  console.log(`  its cursor pressed: ${log.map((x) => x.id).join(' · ')}`);
  check('cursor-never-decides', 'its cursor never pressed a decision of hers (Add to L, a switch, Review each, Do it for me, Undo, Open it, her answer, Hold on, Carry on, a door)', decisions.length === 0, decisions);
  check('cursor-next-only', 'in L\'s window its cursor pressed only Next, between its own steps; its other presses are its acts in her world (Kettle\'s dock tile, Mute, Dad\'s row, Back)', acts.every((x) => /^(?:dock:kettle|menu-mute|row-dad|page-back)$/.test(x.id)), { next: nexts.length, acts: acts.map((x) => x.id) });
  check('no-press-lost', 'every press on a drawn button acted', lost.length === 0, lost);
  const g = await page.evaluate(() => { const lg = window.__os.lambyGuide; return { left: lg.offersLeft('e4'), cap: 8 }; });
  report.guideSaid = g.cap - g.left;
  check('guide-eight', 'Lamby\'s unasked balloons in 2026 stay within the era\'s eight (with a 120 s stall at every hold and decision)', g.cap - g.left <= 8, `${g.cap - g.left} of ${g.cap} said`);
  const notes = await page.evaluate(() => window.__os.e4.browser.acts.screen.rows.filter((r) => r.who === 'memory').map((r) => r.mem?.memory));
  report.memory = notes;
  check('hold-filed', '"Maya needed a moment." is filed as a Memory note (once a step she held)', notes.filter((m) => /needed a moment/.test(m ?? '')).length >= 1, notes);
  report.stepLog = await page.evaluate(() => window.__os.e4.browser.acts.stepLog);
  report.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  save('s441-cursor-after.json');
}

// ── NOTNOW: Not now on the film's end card works once; then it adds itself, its consent card shown already accepted ─────────────
if (RUN === 'notnow') {
  const { page, errors } = await openPage('desktop');
  await page.evaluate(() => window.__os.debugJump('e4Act1Video'));
  await untilFf(page, HIT('video-play'), 90, 0.5);
  await pressId(page, 'video-play');
  await untilFf(page, HIT('st-notnow'), 120, 0.5);
  await pressId(page, 'st-notnow'); await ff(page, 0.3);
  const h1 = await page.evaluate(() => window.__os.e4.browser.hits.map((h) => h.id));
  check('notnow-once', 'Not now works once: it goes, Add to L stays', !h1.includes('st-notnow') && h1.includes('st-add'));
  await ff(page, 18.5); await wait(200);
  const early = await page.evaluate(() => ({ card: window.__os.e4.browser.acts.screen.card?.kind ?? null, skin: window.__os.e4.browser.acts.screen.desk.skin }));
  await untilFf(page, `${S}.card?.kind === 'consent'`, 10, 0.2);
  const card = await page.evaluate(() => { const c = window.__os.e4.browser.acts.screen.card; return { kind: c?.kind, add: c?.add ?? null, done: c?.done ?? null, on: c?.toggles?.every((t) => t.on) }; });
  await untilFf(page, `${S}.rows.some((r) => /added Second Thoughts to L for you/.test(r.text))`, 10, 0.2);
  const note = await page.evaluate(() => window.__os.e4.browser.acts.screen.rows.some((r) => /added Second Thoughts to L for you/.test(r.text)));
  const h2 = await page.evaluate(() => window.__os.e4.browser.hits.map((h) => h.id));
  check('adds-itself', `after Not now, nothing at 18.5 s (${early.card ?? 'no card'}); at 20 s in view it adds itself: its card shown already accepted (every switch on, no Add to L to press), "We've added Second Thoughts to L for you."`,
    early.card === null && card.kind === 'consent' && !card.add && card.done && card.on && note && !h2.includes('st-consent'), { early, card, note });
  report.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  save('s441-notnow-after.json');
}

// ── INVIEW: each step's pause, in view and out of view ───────────────────────────────────────────────────────────────────────────
if (RUN === 'inview') {
  const { page, errors } = await openPage(LOOK);
  await page.evaluate((j) => window.__os.debugJump(j), 'e4Act2Review');
  await untilFf(page, HIT('rv-all'), 60, 0.5);
  await pressId(page, 'rv-all');
  const away = LOOK === 'xr'
    ? async (on) => { await page.evaluate((on) => { window.__viewer.yaw = on ? 95 : 0; }, on); await wait(400); }
    : async (on) => { await pressId(page, on ? 'l-fold' : 'l-status'); await ff(page, 0.2); };
  const out = [];
  // the first step: out of view for 20 s of the fiction's time as soon as its card comes; nothing is counted meanwhile
  await untilFf(page, HIT('st-next'), 120, 0.25);
  const c1 = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length);
  await away(true);
  const inv = await page.evaluate(() => window.__os.e4.browser.acts.cardInView());
  await ff(page, 20); await wait(200);
  const still = await page.evaluate((c1) => window.__os.e4.browser.acts.stepLog.length === c1, c1);
  await away(false);
  check('out-of-view', `${LOOK === 'xr' ? 'the head turned away' : 'L\'s window closed'}: the step is not in view, 20 s pass and its cursor does not press`, !inv && still, { inView: inv });
  // then every step to the end, its pauses as the act measured them
  for (let guard = 0; guard < 10; guard++) {
    const ok = await untilFf(page, `${HIT('st-next')} || ${HIT('a2-answer')} || window.__os.e4.browser.acts.beat === 'session'`, 300, 0.25);
    if (!ok || await page.evaluate(() => window.__os.e4.browser.acts.beat === 'session')) break;
    if ((await page.evaluate(() => window.__os.e4.browser.hits.map((h) => h.id))).includes('a2-answer')) { await pressId(page, 'a2-answer'); await ff(page, 0.5); continue; }
    const n = await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length);
    let t = 0; while (t < 60 && (await page.evaluate(() => window.__os.e4.browser.acts.stepLog.length)) === n) { await ff(page, 0.1); t += 0.1; }
  }
  const log = await page.evaluate(() => window.__os.e4.browser.acts.stepLog);
  report.stepLog = log;
  for (const s of log) console.log(`  "${s.id}": ${s.words} words → reading ${s.reading} s, pause ${s.pause} s; counted in view ${s.counted} s, out of view ${s.outOfView} s, held ${s.held} s; pressed by ${s.by}`);
  check('first-out-counted', 'the first step\'s 20 s out of view were not counted (its pause still ran whole in view)', log[0] && log[0].outOfView >= 19 && Math.abs(log[0].counted - log[0].pause) < 0.6, log[0]);
  check('all-by-cursor', 'every step was pressed on by its cursor, after its whole pause in view', log.length >= 5 && log.every((s) => s.by === 'cursor' && s.counted >= s.pause - 0.15), log.map((s) => s.by));
  report.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  save(`s441-inview-${LOOK}.json`);
}

if (!['frame'].includes(RUN)) await browser.close();
