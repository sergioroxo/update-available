#!/usr/bin/env node
/**
 * ⚑ S447 (UiB job 42 follow-up: his answers of 30 Nov on Parts D and E) — PHOTOGRAPHED AND MEASURED: the fight in one round, the
 * greeting by her clock, the friends' screens in the headset on a larger glass, Mum's label off the Kestrel story, and the music
 * under Shepherd's lines with no drop.
 *
 *     node tools/s447-probe.mjs --port 5857 --run stills --look desktop|phone|xr --build before|after [--only f1-request,g0800]
 *     node tools/s447-probe.mjs --port 5857 --run angles --build before|after   # the headset: the glass, their screens, the caption
 *                                                                               #   band, in degrees per eye; the glass's corners
 *                                                                               #   against each eye's edge; draws per eye
 *     node tools/s447-probe.mjs --run music                                      # Shepherd's lines against the theme, in dB (ffmpeg
 *                                                                               #   ebur128 on the shipped files, at their playing levels)
 *
 * The machinery is tools/s444-probe.mjs's (the two-eye session mock, the presses on the published rects, the fiction's own time run
 * in 0.1 s frames) and tools/s445-probe.mjs's (the browser's clock set with a Date shim before the page loads). Nothing here
 * needs the new code: the same states are reached on the start commit (before) and on S447 (after).
 *
 * Writes <out>/probes/s447-<run>-<…>.json and the stills to <out>/<build>/<look>/ (the monitor and the glass at 2× to <out>/<build>/close/).
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const RUN = flag('run', 'stills');
const PORT = Number(flag('port', 0)); if (!PORT && RUN !== 'music') throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const SUB = flag('sub', BUILD);
const ONLY = flag('only', '') ? new Set(flag('only', '').split(',')) : null;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S447'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const urlFor = () => `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const report = { run: RUN, look: LOOK, build: BUILD, at: new Date().toISOString(), checks: [], shots: [] };
const save = (name) => fs.writeFileSync(path.join(PROBES, name), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

// ── THE MUSIC (no browser): Shepherd's lines against the session's theme, at their playing levels ───────────────────────────────
if (RUN === 'music') {
  const FFMPEG = fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg';
  const AUDIO = path.join(ROOT, 'public/assets/audio');
  const acts = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dialog/s4_acts.json'), 'utf8'));
  const levels = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/audio/levels.json'), 'utf8'));
  const MASTER = 0.7;   // src/audio/mix.ts DEFAULT_MASTER; every channel at 1 (the baseline)
  const gain = (f) => (typeof levels[f] === 'number' && levels[f] > 0 ? levels[f] : 1);
  // every line Shepherd speaks while the theme plays: the session's spoken lines (act3.b9.session) and beat 10's two (its
  //   "Stay with me, Maya." and the cut "Maya, wait. Every—", which plays its first `cutAt` seconds before the theme stops)
  const lines = [];
  const walk = (n, p) => {
    if (Array.isArray(n)) { n.forEach((v, i) => walk(v, `${p}[${i}]`)); return; }
    if (!n || typeof n !== 'object') return;
    if (typeof n.audio === 'string' && n.audio.startsWith('l_')) lines.push({ at: p, audio: n.audio, text: n.say ?? (Array.isArray(n.text) ? n.text.join(' ') : n.text), cutAt: n.cutAt ?? null });
    for (const [k, v] of Object.entries(n)) if (!k.startsWith('_')) walk(v, `${p}.${k}`);
  };
  walk(acts.act3.b9.session, 'act3.b9.session');
  walk(acts.act3.b10.stay, 'act3.b10.stay');
  walk(acts.act3.b10.wait, 'act3.b10.wait');
  const ebur = (file, extra = []) => {
    const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-v', 'verbose', ...extra, '-i', file, '-af', 'ebur128=framelog=verbose', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const out = r.stderr;
    const I = Number((out.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0]);
    const S = [...out.matchAll(/ S:\s*(-?[\d.]+)/g)].map((m) => Number(m[1])).filter((v) => Number.isFinite(v) && v > -70);
    const M = [...out.matchAll(/ M:\s*(-?[\d.]+)/g)].map((m) => Number(m[1])).filter((v) => Number.isFinite(v) && v > -70);
    // (the short-term values from 3 s in: before that the meter's window is not yet full)
    const Sf = S.slice(30), q = (k) => { const v = Sf.slice().sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(v.length * k))] : null; };
    return { I, Smax: Sf.length ? Math.max(...Sf) : null, Smin: Sf.length ? Math.min(...Sf) : null, Smed: q(0.5), Mmax: M.length ? Math.max(...M) : null };
  };
  const vol = (f) => spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/mean_volume:\s*(-?[\d.]+)/)?.[1];
  const theme = 'restorify_media_theme_2003.mp3', tFile = path.join(AUDIO, theme);
  const tm = ebur(tFile), tAt = 20 * Math.log10(gain(theme) * MASTER);
  report.theme = { file: theme, gain: gain(theme), native: +(gain(theme) * MASTER).toFixed(3), lufs: tm.I, shortTerm: { min: tm.Smin, median: tm.Smed, max: tm.Smax }, meanVolume: Number(vol(tFile)),
    atLevel: +(tm.I + tAt).toFixed(1), shortTermAtLevel: { min: +(tm.Smin + tAt).toFixed(1), median: +(tm.Smed + tAt).toFixed(1), max: +(tm.Smax + tAt).toFixed(1) },
    ducked: { native: +(gain(theme) * MASTER * 0.4).toFixed(3), atLevel: +(tm.I + tAt + 20 * Math.log10(0.4)).toFixed(1) } };
  report.theme.shortTermMaxAtLevel = report.theme.shortTermAtLevel.max;
  console.log(`theme ${theme}: ${tm.I} LUFS integrated (3 s windows ${tm.Smin} … ${tm.Smed} … ${tm.Smax}); plays at ${report.theme.native} → ${report.theme.atLevel} LUFS (3 s windows ${JSON.stringify(report.theme.shortTermAtLevel)}); with the old drop (×0.4) it was ${report.theme.ducked.atLevel}`);
  report.lines = [];
  const seen = new Set();
  for (const L of lines) {
    if (seen.has(L.audio)) continue; seen.add(L.audio);
    const f = path.join(AUDIO, L.audio);
    if (!fs.existsSync(f)) { report.lines.push({ ...L, missing: true }); continue; }
    const m = ebur(f, L.cutAt ? ['-t', String(L.cutAt)] : []);
    const at = 20 * Math.log10(gain(L.audio) * MASTER);
    const lvl = m.I + at;
    report.lines.push({ ...L, gain: gain(L.audio), native: +(gain(L.audio) * MASTER).toFixed(3), lufs: m.I, atLevel: +lvl.toFixed(1),
      marginIntegrated: +(lvl - report.theme.atLevel).toFixed(1), marginLoudest: +(lvl - report.theme.shortTermMaxAtLevel).toFixed(1),
      marginQuietest: +(lvl - report.theme.shortTermAtLevel.min).toFixed(1), marginWithOldDrop: +(lvl - report.theme.ducked.atLevel).toFixed(1) });
  }
  for (const l of report.lines) console.log(`  ${l.audio.padEnd(26)} ${String(l.atLevel).padStart(6)} LUFS at its level · over the theme ${String(l.marginIntegrated).padStart(5)} dB (its loudest 3 s ${String(l.marginLoudest).padStart(5)}, its quietest ${String(l.marginQuietest).padStart(5)}; with the old drop ${String(l.marginWithOldDrop).padStart(5)}) · "${String(l.text).slice(0, 60)}"`);
  const ok = report.lines.filter((l) => !l.missing);
  const min = ok.reduce((a, b) => (b.marginIntegrated < a.marginIntegrated ? b : a), ok[0]);
  const minL = ok.reduce((a, b) => (b.marginLoudest < a.marginLoudest ? b : a), ok[0]);
  report.smallest = { integrated: { audio: min.audio, dB: min.marginIntegrated }, loudest: { audio: minL.audio, dB: minL.marginLoudest } };
  // (clear: ≥ 10 dB over the bed is the usual rule for speech over music in broadcast; under 6 dB is named as not clearly above)
  check('music-margins', `every Shepherd line over the theme with no drop (${ok.length} lines): smallest ${min.marginIntegrated} dB against the theme's whole, ${minL.marginLoudest} dB against its loudest 3 s`,
    null, ok.filter((l) => l.marginLoudest < 6).map((l) => `${l.audio} ${l.marginLoudest} dB`).join(', ') || 'none under 6 dB against the loudest 3 s');
  save('s447-music.json');
  process.exit(0);
}

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 900000, args: ARGS });
const done = async () => { await browser.close(); };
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

/** the browser's clock set to `hh:mm:ss` local time today (it runs on from there): the piece reads only this (tools/s445-probe.mjs) */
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

async function openPage(look, { clock = null } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  if (clock) await page.evaluateOnNewDocument(clockShim, clock);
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
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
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
async function glassClose(page) {
  return page.evaluate(() => {
    const sh = window.__os.e4.browser.acts.shepherd; if (!sh.on || sh.door !== 'vr') return null;
    const W = 512, H = 384, c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); x.scale(2, 2);
    sh.draw(x, { x: 0, y: 0, w: W, h: H }, null);
    return c.toDataURL('image/png');
  });
}
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
const freeze = (page, on) => page.evaluate((on) => { window.__app.timeScale = on ? 0 : 1; }, on);
async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'wait') { await wait(a); continue; }
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'scroll') { await page.evaluate((dy) => { const s = window.__os.e4.browser.acts.screen; s.scrollPage(dy); window.__os.e4.browser.version++; }, a); await wait(400); log.push(`scroll ${a}`); continue; }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120, st ?? 2); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
    const ok = await until(page, a, ms ?? 60000);
    log.push(`until ${a.slice(0, 80)}: ${ok}`);
  }
}

// ── THE SHOTS: [name, jump, steps, looks, clock] ────────────────────────────────────────────────────────────────────────────────
const FR = (cond, tick, max = 260) => [['ff', cond, max, 0.1], ['tick', tick]];
const LINK = [['ff', HIT('a3-link'), 120, 0.1], ['tick', 0.4], ['press', 'a3-link']];
const YESP = [['ff', `${SH}.said.length >= 1`, 400, 0.1], ['tick', 0.4], ['press', 'a3-yes']];
const HERE = ['desktop', 'phone'], VR = ['desktop', 'phone', 'xr'], XR = ['xr'];
const MON = ['desktop'];
const GREET = [['ff', HIT('l-catchup'), 40, 0.5], ['tick', 0.5]];
const STORIES = [['ff', `${S}.page?.kind === 'search' && !!${S}.page?.stories`, 90, 0.5], ['scroll', 400], ['tick', 0.4]];
const SHOTS = [
  // ── item 1: the fight (here: the monitor; VR: the glass) — the request, the drag, its voice, Rae's hold, the Yes, the wait's line
  ['f1-request', 'e4Act3Friends', LINK.concat(FR(`!!${SH}.request && !${SH}.held && !(${SH}.request.drag > 0)`, 1.5)), HERE],
  ['f2-drag', 'e4Act3Friends', LINK.concat(FR(`(${SH}.request?.drag ?? 0) >= 0.2 && !${SH}.held`, 0)), HERE],
  ['f3-stay', 'e4Act3Friends', LINK.concat(FR(`${SH}.line.startsWith('Stay')`, 0.6)), HERE],
  ['f4-held', 'e4Act3Friends', LINK.concat(FR(`${SH}.held && ${SH}.caption?.who === 'rae'`, 1.0)), HERE],
  ['f5-yes', 'e4Act3Friends', LINK.concat(FR(`${SH}.said.length === 1`, 1.5)), HERE],
  ['f6-yes-wait', 'e4Act3Friends', LINK.concat(FR(`${SH}.said.length === 2`, 1.0)), HERE],
  ['v1-request', 'e4Act3FriendsVR', LINK.concat(FR(`!!${SH}.request && !${SH}.held && !(${SH}.request.drag > 0)`, 1.5)), VR],
  ['v2-drag', 'e4Act3FriendsVR', LINK.concat(FR(`(${SH}.request?.drag ?? 0) >= 0.2 && !${SH}.held`, 0)), VR],
  ['v3-stay', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.line.startsWith('Stay')`, 0.6)), VR],
  ['v4-held', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.held && ${SH}.caption?.who === 'rae'`, 1.0)), VR],
  ['v5-yes', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.said.length === 1`, 1.5)), VR],
  ['v6-yes-wait', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.said.length === 2`, 1.0)), ['desktop', 'xr']],
  // ── item 5: the glass in the headset, whole: the session's card before the friends, then every frame of the friends' act on it
  ['x0-session-card', 'e4Act3', [['ff', HIT('a3-vr'), 60, 0.5], ['press', 'a3-vr'], ['ff', 'window.__os.e4.deviceReady', 20, 0.1], ['tick', 1.2],
    ['eval-wear'], ['ff', `${SH}.on && !!${SH}.card`, 200, 0.2], ['tick', 1]], ['desktop', 'xr']],
  ['x1-freeze', 'e4Act3FriendsVR', FR(`${SH}.frozen && !${SH}.msg`, 0.6), ['desktop', 'xr']],
  ['x2-tell', 'e4Act3FriendsVR', FR(`!!${SH}.msg && !${SH}.msg.link`, 1.5), ['desktop', 'xr']],
  ['x3-link', 'e4Act3FriendsVR', FR(HIT('a3-link'), 1.5), ['desktop', 'xr']],
  ['x4-alert', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.sheet?.state === 'fail'`, 1.0)), ['desktop', 'xr']],
  ['x5-junie-tile', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.tile.junie.on && !${SH}.tile.junie.sharing`, 1.2)), ['desktop', 'xr']],
  ['x6-junie-screen', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.caption?.who === 'junie'`, 1.0)), ['desktop', 'xr']],
  ['x7-rae-screen', 'e4Act3FriendsVR', LINK.concat(FR(`${SH}.caption?.who === 'rae' && !${SH}.request`, 1.0)), ['desktop', 'xr']],
  ['x8-removing', 'e4Act3FriendsVR', LINK.concat(FR(`!!${SH}.caption && ${SH}.caption.text.startsWith('removing')`, 1.0)), ['desktop', 'xr']],
  ['x9-tearing', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`${SH}.broken`, 0.4)), ['desktop', 'xr']],
  ['x10-removed', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`${SH}.dark && ${SH}.tile.junie.lines.some((l) => l.includes('removed'))`, 0.6)), ['desktop', 'xr']],
  ['x11-signout', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Junie's laptop signed")`, 1.0)), ['desktop', 'xr']],
  ['x12-signout-rae', 'e4Act3FriendsVR', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Rae's phone signed")`, 1.0)), ['desktop', 'xr']],
  // ── item 2: the greeting at four times of day (the monitor)
  ['g0800', 'e4Act1', GREET, MON, { h: 8, m: 0, s: 5 }],
  ['g1300', 'e4Act1', GREET, MON, { h: 13, m: 0, s: 5 }],
  ['g1900', 'e4Act1', GREET, MON, { h: 19, m: 0, s: 5 }],
  ['g0100', 'e4Act1', GREET, MON, { h: 1, m: 0, s: 5 }],
  // ── item 6: the Kestrel story in the search's results, and opened (the monitor close, and from the seat)
  ['m1-results', 'e4Act1Search', STORIES, MON],
  ['m2-story', 'e4Act1Search', STORIES.concat([['press', 'story-1'], ['tick', 1.0], ['wait', 1200]]), MON]
];

if (RUN === 'stills') {
  const list = SHOTS.filter(([n, , , looks]) => (!ONLY || ONLY.has(n)) && (looks ?? VR).includes(LOOK));
  const dir = path.join(OUT, SUB, LOOK), close = path.join(OUT, SUB, 'close');
  for (const [name, jump, steps, , clock] of list) {
    const { page, errors } = await openPage(LOOK, { clock: clock ?? null });
    const log = [];
    await freeze(page, true);
    await page.evaluate((j) => window.__os.debugJump(j), jump);
    await wait(800);
    for (const st of steps) {
      if (st[0] === 'eval-wear') { await page.evaluate(() => window.__os.e4.wear()); log.push('wear'); continue; }
      await runSteps(page, [st], log);
    }
    await freeze(page, true);
    let draws = null;
    if (LOOK === 'xr') {
      await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
      await wait(700);
      draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
      png(path.join(dir, `${name}_xr_${SUB}.png`), await grabEyes(page));
      // the glass itself as the headset draws it (its large text on: in a headset her friends' layer is drawn for it), at 2×
      const g = await glassClose(page); if (g) png(path.join(close, `${name}_glassxr_${SUB}.png`), g);
    } else {
      await wait(500);
      draws = await page.evaluate(() => window.__drawCalls ?? null);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}_${LOOK}_${SUB}.png`) });
    }
    if (LOOK === 'desktop') {
      png(path.join(close, `${name}_monitor_${SUB}.png`), await monitorClose(page));
      const g = await glassClose(page); if (g) png(path.join(close, `${name}_glass_${SUB}.png`), g);
    }
    const st = await page.evaluate(() => { const a = window.__os.e4.browser.acts, sh = a.shepherd; return { beat: a.beat, line: sh.line, request: sh.request ? { ...sh.request } : null, held: sh.held,
      said: sh.said.map((x) => x.text), caption: sh.caption, page: a.screen.page?.kind ?? null, date: a.screen.date, hits: window.__os.e4.browser.hits.map((h) => h.id).slice(0, 30), visor: window.__os.e4.visorHits.map((h) => h.id) }; });
    report.shots.push({ name, jump, draws, log, ...st, errors: errors.slice(0, 4) });
    console.log(`${name} (${jump}) draws ${draws} beat ${st.beat} line "${st.line}" request ${JSON.stringify(st.request)} held ${st.held} date "${st.date}" · ${log.join(' · ')} · errors ${errors.length}`);
    await page.close();
    save(`s447-stills-${SUB}-${LOOK}${ONLY ? '-only-' + [...ONLY].join('_').slice(0, 60) : ''}.json`);
  }
  await done();
}

// ── THE ANGLES: the headset (two eyes), the session's glass at the friends: their screens, the caption band, the request ─────────
/** the glass in the world: its size, its distance from the eye, its degrees across; and its four corners against each eye's edge */
const GLASS = () => {
  const app = window.__app, root = app.root;
  let v = null; root.forEach((n) => { if (!v && n.name === 'era4-visor' && n.enabled) v = n; });
  if (!v) return null;
  const m = v.getWorldTransform().data;
  const ax = [m[0], m[1], m[2]], az = [m[8], m[9], m[10]], c = [m[12], m[13], m[14]];
  const W = Math.hypot(...ax), H = Math.hypot(...az);
  let cam = null; root.forEach((n) => { if (n.camera && n.enabled) cam = n; });
  const e = app.xr?.active && window.__xrComfort?.logicalPoint ? window.__xrComfort.logicalPoint(cam.getPosition().clone()) : cam.getPosition();
  const d = Math.hypot(c[0] - e.x, c[1] - e.y, c[2] - e.z), across = (2 * Math.atan(W / 2 / d) * 180) / Math.PI, down = (2 * Math.atan(H / 2 / d) * 180) / Math.PI;
  // the corners, as angles off the head's own forward, from each eye (the mock's eyes: ipd 64 mm, outer 52°, inner 42°, up 47°, down 52°)
  const E = window.__eyes ?? { outer: 52, total: 94, up: 47, down: 52, ipd: 0.064 }, inner = E.total - E.outer;
  const f = cam.forward, r = cam.right, u = cam.up;
  const half = (k, s) => [c[0] + ax[0] / 2 * k + az[0] / 2 * s, c[1] + ax[1] / 2 * k + az[1] / 2 * s, c[2] + ax[2] / 2 * k + az[2] / 2 * s];
  const eyes = {};
  for (const [eye, side] of [['left', -1], ['right', 1]]) {
    const o = [e.x + r.x * side * E.ipd / 2, e.y + r.y * side * E.ipd / 2, e.z + r.z * side * E.ipd / 2];
    let worstH = Infinity, worstV = Infinity;
    for (const k of [-1, 1]) for (const s of [-1, 1]) {
      const p = half(k, s), q = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
      const fz = q[0] * f.x + q[1] * f.y + q[2] * f.z, rx = q[0] * r.x + q[1] * r.y + q[2] * r.z, uy = q[0] * u.x + q[1] * u.y + q[2] * u.z;
      const h = Math.atan2(rx, fz) * 180 / Math.PI, vv = Math.atan2(uy, fz) * 180 / Math.PI;
      // the edge on that side: for the left eye its left is the outer edge; for the right eye its right
      const limitH = h < 0 ? (side < 0 ? E.outer : inner) : (side < 0 ? inner : E.outer);
      const limitV = vv > 0 ? E.up : E.down;
      worstH = Math.min(worstH, limitH - Math.abs(h)); worstV = Math.min(worstV, limitV - Math.abs(vv));
    }
    eyes[eye] = { marginH: +worstH.toFixed(1), marginV: +worstV.toFixed(1) };
  }
  return { widthM: +W.toFixed(3), heightM: +H.toFixed(3), distM: +d.toFixed(3), degAcross: +across.toFixed(2), degDown: +down.toFixed(2), degPerPx: +(across / 512).toFixed(4), pxPerDeg: +(512 / across).toFixed(2), eyes };
};
/** every word drawn on the glass and on their own screens, with its font: the glass drawn once into a canvas of its own with
 *  fillText watched (their screens painted afresh) */
const TYPE = () => {
  const sh = window.__os.e4.browser.acts.shepherd;
  const out = [];
  const P = CanvasRenderingContext2D.prototype, f0 = P.fillText;
  P.fillText = function (t, x, y, ...a) {
    const c = this.canvas, m = /(\d+(?:\.\d+)?)px/.exec(this.font);
    const tb = this.textBaseline; this.textBaseline = 'alphabetic';
    const cap = this.measureText('H').actualBoundingBoxAscent;   // the capital's height (from the alphabetic baseline)
    this.textBaseline = tb;
    out.push({ w: c.width, h: c.height, text: String(t), font: this.font, px: m ? Number(m[1]) : null, cap: +cap.toFixed(2) });
    return f0.call(this, t, x, y, ...a);
  };
  try {
    sh.shots = {};   // their screens painted again (with the watch on)
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d');
    sh.draw(x, { x: 0, y: 0, w: 512, h: 384 }, null);
  } finally { P.fillText = f0; }
  const tile = (id) => sh.anchorOf(id);
  return { words: out, tiles: { junie: tile('tile-junie'), rae: tile('tile-rae') }, caption: sh.caption, request: !!sh.request };
};
if (RUN === 'angles') {
  report.angles = {};
  const points = [
    ['junie-screen', LINK.concat(FR(`${SH}.caption?.who === 'junie'`, 0.6))],
    ['rae-screen', LINK.concat(FR(`${SH}.caption?.who === 'rae' && !${SH}.request`, 0.6))],
    ['request', LINK.concat(FR(`!!${SH}.request && !(${SH}.request.drag > 0)`, 0.6))],
    ['held', LINK.concat(FR(`${SH}.held && ${SH}.caption?.who === 'rae'`, 0.6))],
    ['signout', LINK.concat(YESP, FR(`!!${SH}.sheet && ${SH}.sheet.title.startsWith("Junie's laptop signed")`, 0.6))]
  ];
  for (const [name, steps] of points) {
    const { page, errors } = await openPage('xr');
    await page.evaluate(() => window.__os.debugJump('e4Act3FriendsVR'));
    const log = []; await runSteps(page, steps, log);
    await freeze(page, false); await wait(900);
    await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
    await wait(1500);
    const draws = await page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
    await freeze(page, true);
    const geo = await page.evaluate(GLASS);
    const ty = await page.evaluate(TYPE);
    // the friends' own screens are painted at 320 × 180 and drawn into their tile: on the glass a letter is (its px) × (tile px / 320)
    const screen = (who) => {
      const t = ty.tiles[who]; if (!t || !geo) return null;
      const tilePx = t.w * 512, scale = tilePx / 320;
      // (Junie's terminal is drawn in the mono face, Rae's phone in the OS's sans: that is how the two pictures are told apart)
      const ws = ty.words.filter((w) => w.w === 320 && w.h === 180 && (who === 'junie' ? w.font.includes('Menlo') : !w.font.includes('Menlo')));
      if (!ws.length) return { tilePx: +tilePx.toFixed(1) };
      const min = ws.reduce((a, b) => (b.px < a.px ? b : a));
      return { tilePx: +tilePx.toFixed(1), smallest: { text: min.text, px: min.px, onGlassPx: +(min.px * scale).toFixed(2), deg: +(min.px * scale * geo.degPerPx).toFixed(3), capDeg: +(min.cap * scale * geo.degPerPx).toFixed(3) },
        lines: ws.map((w) => ({ text: w.text, px: w.px, deg: +(w.px * scale * geo.degPerPx).toFixed(3) })) };
    };
    const cap = ty.words.find((w) => w.w === 512 && ty.caption && w.text && ty.caption.text.startsWith(w.text.slice(0, 8)));
    const req = ty.words.find((w) => w.w === 512 && w.text.startsWith('Remove Second'));
    report.angles[name] = { draws, geo, junie: screen('junie'), rae: screen('rae'),
      caption: cap && geo ? { text: cap.text, px: cap.px, deg: +(cap.px * geo.degPerPx).toFixed(3), capDeg: +(cap.cap * geo.degPerPx).toFixed(3) } : null,
      request: req && geo ? { px: req.px, deg: +(req.px * geo.degPerPx).toFixed(3) } : null, log, errors: errors.slice(0, 3) };
    const a = report.angles[name];
    console.log(`${name}: draws/eye ${draws}; glass ${geo?.degAcross}° × ${geo?.degDown}° at ${geo?.distM} m (${geo?.pxPerDeg} px/°), eyes ${JSON.stringify(geo?.eyes)}; junie ${JSON.stringify(a.junie?.smallest)}; rae ${JSON.stringify(a.rae?.smallest)}; caption ${JSON.stringify(a.caption)}; request ${JSON.stringify(a.request)}`);
    await page.close();
    save(`s447-angles-${BUILD}.json`);
  }
  const all = Object.values(report.angles);
  const worst = Math.max(...all.map((x) => x.draws ?? 0));
  check('draws', `the headset at the friends: at most ${worst} draws per eye (≤ 75)`, worst <= 75);
  const edge = Math.min(...all.flatMap((x) => x.geo ? [x.geo.eyes.left.marginH, x.geo.eyes.left.marginV, x.geo.eyes.right.marginH, x.geo.eyes.right.marginV] : []));
  check('edges', `the glass's four corners inside each eye's view (the mock's 52°/42° across, 47°/52° up/down): the nearest is ${edge}° inside`, edge > 0);
  save(`s447-angles-${BUILD}.json`);
  await done();
}
