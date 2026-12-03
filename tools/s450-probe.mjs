#!/usr/bin/env node
/**
 * ⚑ S450 (UiB job 43 Part B2: the Close's sky redrawn, his sketch B) — THE DRAWING, MEASURED FRAME BY FRAME, AND PHOTOGRAPHED.
 *
 *     node tools/s450-probe.mjs --port 5858 --look desktop|phone|xr [--out <dir>] [--sub after] [--stills] [--video] [--viewport WxH]
 *
 * One page per look, `?era=4`, the Close asked for from Maya's room (`__enterClose`) and played on until the sky starts to draw. Then the
 * engine's own clock is held (`app.timeScale = 0`) and the fiction is stepped by hand, 0.1 s a step (`app.update(0.1)`): every frame of
 * the drawing is the same on every run, and each is measured where the eye is (a headset: each eye of the two-eye mock at rest, pitch 0;
 * a screen: the camera where the drawing has taken it).
 *   ONE   · names showing at once (alpha > 0.01): the most at any step (must be 1).
 *   CLEAR · each name while it shows, as each eye / the screen sees it: its box against every year name showing, every line then drawn
 *           (each source's line, the curves, the project's lines, the chain), every dot then drawn, the panels and the CRT (if up):
 *           0 overlaps; and whole in the view (both eyes / the screen).
 *   SIZE  · capitals: ≥ 1.0° in a headset, ≥ 14 px on a computer, ≥ 12 px on a phone (each word, as drawn).
 *   AFTER · the sky after: the year names and the Lexicon's title, each clear of every line, dot and other word, and whole.
 *   LEX   · after the cards, the Lexicon star pressed as the visitor presses it (a click / a tap on it, the view taken to the full sky;
 *           the controller's ray in a headset): the Lexicon opens (`__closeState().page`).
 *   JUMP  · a fresh page, the map's jump to the Close (`__gameMenuBus.jumpToClose`): it lands with the sky drawn and the star in place.
 *   DRAWS · (headset) draws per eye and the frame's cost: drawing (a name up), the Lexicon's focus, a card up, settled, a site open, a
 *           film playing (the engine's clock running again for these).
 *   PEOPLE· the people's dots carry no line (the page's own count).
 *   STILLS· (--stills) the eight moments of his sketch B and each year drawing, 2560 × 1440 (an upright phone 1170 × 2532; a headset both
 *           eyes), each beside the sketch's matching still (`*_sketchB.png`).
 *   VIDEO · (--video, a computer) every frame of the drawing at 30 fps, from the sky dark to the sky after the Lexicon's focus, as JPEGs
 *           in <out>/video/frames-<look>/ (the mp4: ffmpeg -framerate 30 -i f%05d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20).
 *   ⚑ S450d / S450e — PEOPLE-WORDS (no warm dash on any word, every step), LEADER (no dotted leader across a drawn line), PANELS (every
 *           word clear of the panels and the CRT after the cards), CARD-CUT (no word cut by a card's edge), CARD-SOLID (a card's area the
 *           same with the sky shown and hidden), CARD-WORDS (no word of the sky while a card is up, between two cards too; all back as
 *           the last card goes); stills 12_card_up and 13_rest_after_cards.
 * Writes <out>/probes/s450-<look>.json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const has = (n) => argv.includes(`--${n}`);
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S450'));
const SUB = flag('sub', 'after');
const VIEWPORT = flag('viewport', '');
const VTAG = VIEWPORT ? `-${VIEWPORT}` : '';
const SKETCH = flag('sketch', '/Users/sergiogalvaoroxo/update-available-reinterp/research/article-images-2026-11-30/close-network');
const SHOTS = path.join(OUT, SUB, LOOK + VTAG);
const PROBES = path.join(OUT, 'probes');
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
fs.mkdirSync(PROBES, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const EYES = { outer: 52, inner: 42, up: 47, down: 52, ipd: 0.064 };
const report = { look: LOOK, at: new Date().toISOString(), checks: [], shots: [] };
const save = () => fs.writeFileSync(path.join(PROBES, `s450-${LOOK}${VTAG}.json`), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, as tools/s449-probe.mjs) ──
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

const errors = [];
async function openPage() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else if (VIEWPORT) { const [vw, vh] = VIEWPORT.split('x').map(Number); await page.setViewport({ width: vw, height: vh, deviceScaleFactor: has('video') ? 1 : 2 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: has('video') ? 1 : 2 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__enterClose && window.__siteViewer && window.__gameMenuBus, { timeout: 240000 });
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
      // a controller in the hand, its ray pointing down out of the stills
      const h = app.root.findByName('camera'), V = h.getPosition().constructor;
      const src = { targetRayMode: 'tracked-pointer', getOrigin: () => h.getPosition().clone(), getDirection: () => new V(0, -1, 0), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
      window.__controller = src; app.xr.input.fire('add', src);
    });
    await wait(1500);
  }
  return page;
}
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

// ── page-side: one frame of the drawing measured ───────────────────────────────────────────────────────────────────────────
/** every word, line and dot of the sky as the eye sees it now; each name showing checked against what is drawn */
const MEASURE = (E) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, cmf = window.__xrComfort;
  const S = window.__closeSky(), t = S.skyT, M = S.root, rad = Math.PI / 180;
  const W = (a) => { // seat [bearing, elev, d] → root → world
    const th = a[0] * rad, ph = a[1] * rad, d = a[2], x = d * Math.cos(ph) * Math.sin(th), y = d * Math.sin(ph), z = -d * Math.cos(ph) * Math.cos(th);
    return new V(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]);
  };
  const phys = (w) => (xr ? cmf.physicalPoint(w.clone()) : w);
  const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
  // the views: each eye (tangent plane), or the screen (CSS px)
  const views = xr ? [-1, 1].map((side) => {
    const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2));
    const L = side < 0 ? E.outer : E.inner, R = side < 0 ? E.inner : E.outer;
    return { name: side < 0 ? 'left' : 'right', proj: (w) => { const d = phys(w).sub(p), z = d.dot(head.forward); return z > 0.01 ? [d.dot(head.right) / z, -d.dot(head.up) / z] : null; },
      box: [-Math.tan(L * rad), -Math.tan(E.up * rad), Math.tan(R * rad), Math.tan(E.down * rad)], degPer: 1 };
  }) : [{ name: 'screen', proj: (w) => { const s = head.camera.worldToScreen(w); return s.z > 0 ? [s.x, s.y] : null; }, box: [0, 0, vw, vh] }];
  const tl = S.timeline;
  const words = window.__closeLabels();
  const shown = words.filter((w) => w.shown);
  const namesShown = shown.filter((w) => w.kind === 'name');
  // the lines drawn by now: each segment whose start has been reached (its revealed part)
  const segs = [];
  for (const l of S.sourceLines) { const y = tl.years[l.year]; if (t > y.lines[0]) { const k = Math.min(1, (t - y.lines[0]) / (y.lines[1] - y.lines[0])); const a = W(l.pts[0]), b = W(l.pts[1]); segs.push({ what: 'line ' + l.node, a, b: a.clone().lerp(a, b, k) }); } }
  for (const c of S.curves) { const later = c.pair.split('-')[1], [t0, t1] = tl.years[later].curves, N = c.pts.length - 1; for (let k = 0; k < N; k++) { const s0 = t0 + (t1 - t0) * k / N; if (t > s0) segs.push({ what: (c.chain ? 'chain ' : 'curve ') + c.pair, a: W(c.pts[k]), b: W(c.pts[k + 1]) }); } }
  for (const p of S.projectLines) { const [t0, t1] = tl.projectLines, N = p.pts.length - 1; for (let k = 0; k < N; k++) if (t > t0 + (t1 - t0) * k / N) segs.push({ what: 'project ' + p.year, a: W(p.pts[k]), b: W(p.pts[k + 1]) }); }
  const dots = [];
  for (const d of S.dots) {
    if (!d.at || d.id === 'd:0') continue;
    const y = d.year ? tl.years[d.year] : null;
    const tOn = d.kind === 'year' ? y.hub[0] : d.kind === 'doc' ? tl.projectDot[0] : y.lines[1] - 0.1;
    if (t > tOn) dots.push({ what: d.id, p: W(d.at) });
  }
  const corners = (w) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new V(w.x + w.right.x * w.hw * a + w.up.x * w.hh * b, w.y + w.right.y * w.hw * a + w.up.y * w.hh * b, w.z + w.right.z * w.hw * a + w.up.z * w.hh * b));
  const rectOf = (v, pts) => { const q = pts.map((w) => v.proj(w)); if (q.some((x) => !x)) return null; return { x0: Math.min(...q.map((p) => p[0])), x1: Math.max(...q.map((p) => p[0])), y0: Math.min(...q.map((p) => p[1])), y1: Math.max(...q.map((p) => p[1])), poly: q }; };
  const segHits = (r, a, b) => { // Liang–Barsky against the rect
    let u0 = 0, u1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    const clip = (p, q) => { if (Math.abs(p) < 1e-12) return q >= 0; const s = q / p; if (p < 0) { if (s > u1) return false; if (s > u0) u0 = s; } else { if (s < u0) return false; if (s < u1) u1 = s; } return true; };
    return clip(-dx, a[0] - r.x0) && clip(dx, r.x1 - a[0]) && clip(-dy, a[1] - r.y0) && clip(dy, r.y1 - a[1]);
  };
  const panels = (window.__closePanels?.() ?? []).filter((p) => !p.hidden && window.__closeState().panels);
  const crt = app.root.findByName('close-crt-glass');
  const out = { t: +t.toFixed(2), names: namesShown.map((w) => w.text), overlaps: [], cut: [], caps: [] };
  const inside = (v, r) => r && r.x0 >= v.box[0] && r.x1 <= v.box[2] && r.y0 >= v.box[1] && r.y1 <= v.box[3];
  for (const w of (window.__s450AllWords ? words : shown)) {
    for (const v of views) {
      const r = rectOf(v, corners(w));
      if (!inside(v, r)) { out.cut.push(`${v.name}: ${w.text}`); continue; }
      // the capitals, as drawn: the row's height × the face's capital share
      const capH = (w.hh * 2 / (w.rows ?? 1)) * w.capFrac;
      const c = new V(w.x, w.y, w.z), up = new V(w.up.x, w.up.y, w.up.z);
      const pa = v.proj(c.clone().add(up.clone().mulScalar(capH / 2))), pb = v.proj(c.clone().sub(up.clone().mulScalar(capH / 2)));
      if (pa && pb) out.caps.push({ text: w.text, view: v.name, size: xr ? +(Math.abs(Math.atan(pa[1]) - Math.atan(pb[1])) / rad).toFixed(3) : +Math.abs(pa[1] - pb[1]).toFixed(1) });
      if (w.kind !== 'name' && !(window.__s450After)) continue;
      // the words showing
      for (const o of shown) { if (o === w) continue; const q = rectOf(v, corners(o)); if (q && q.x0 < r.x1 && q.x1 > r.x0 && q.y0 < r.y1 && q.y1 > r.y0) out.overlaps.push(`${v.name}: ${w.text} × ${o.text}`); }
      for (const s of segs) { const a = v.proj(phys(s.a)), b = v.proj(phys(s.b)); if (a && b && segHits(r, a, b)) out.overlaps.push(`${v.name}: ${w.text} × ${s.what}`); }
      for (const d of dots) { const p = v.proj(phys(d.p)); if (p && p[0] > r.x0 && p[0] < r.x1 && p[1] > r.y0 && p[1] < r.y1) out.overlaps.push(`${v.name}: ${w.text} × dot ${d.what}`); }
      for (const p of panels) { const q = rectOf(v, p.corners.map((c2) => phys(new V(c2[0], c2[1], c2[2])))); if (q && q.x0 < r.x1 && q.x1 > r.x0 && q.y0 < r.y1 && q.y1 > r.y0) out.overlaps.push(`${v.name}: ${w.text} × panel ${p.era ?? p.i}`); }
      if (crt && crt.enabled && window.__closeState().panels) { const m = crt.getWorldTransform(); const pts = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => phys(m.transformPoint(new V(x, 0, z)))); const q = rectOf(v, pts); if (q && q.x0 < r.x1 && q.x1 > r.x0 && q.y0 < r.y1 && q.y1 > r.y0) out.overlaps.push(`${v.name}: ${w.text} × the CRT`); }
    }
  }
  // ⚑ S450d — THE PEOPLE AGAINST EVERY WORD (shown or not: the names, the year names, the title), as each view sees them: a dash (its
  //   middle and its two ends) inside a word's box is one on the word
  //   (exactly, in the word's own plane: the line from the eye — the head's, in the room's coordinates — through the dash's middle
  //   and its two ends, met inside the word's quad)
  out.peopleOnWords = [];
  out.peopleOpacity = window.__closeCloudDim?.people ?? null;
  if (!(out.peopleOpacity !== null && out.peopleOpacity < 0.005)) {   // (while they are drawn at all)
    const ppl = window.__closeBall().people.map((q) => new V(q.x, q.y, q.z));
    const up = new V(0, 1, 0), DASH = 0.04;
    const eyeL = xr ? cmf.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
    // (the title is counted at its place; in a headset, while the Lexicon comes before the eye and rises, it is in front of everything
    //  by design, and the people are going out)
    const lm = S.lexiconEntity.world, home = W(S.lexicon.star);
    const inFlight = Math.hypot(lm[12] - home.x, lm[13] - home.y, lm[14] - home.z) > 0.01;
    for (const w of words) {
      if (w.kind === 'title' && inFlight) continue;
      const C = new V(w.x, w.y, w.z), R = new V(w.right.x, w.right.y, w.right.z), U = new V(w.up.x, w.up.y, w.up.z), N = new V().cross(R, U);
      const cN = C.clone().sub(eyeL).dot(N);
      for (const q of ppl) {
        for (const p3 of [q, q.clone().add(up.clone().mulScalar(DASH)), q.clone().sub(up.clone().mulScalar(DASH))]) {
          const d = p3.clone().sub(eyeL), den = d.dot(N); if (Math.abs(den) < 1e-9) continue;
          const t = cN / den; if (t <= 0) continue;
          const h = eyeL.clone().add(d.mulScalar(t)).sub(C);
          if (Math.abs(h.dot(R)) <= w.hw && Math.abs(h.dot(U)) <= w.hh) { out.peopleOnWords.push(`${w.text} (a dash at ${[q.x, q.y, q.z].map((v2) => v2.toFixed(2)).join(', ')})`); break; }
        }
      }
    }
  }
  // ⚑ S450d — A NAME'S LEADER CROSSES NO DRAWN LINE: its dotted line, while the name shows, against every line then drawn
  out.leaderCrossings = [];
  {
    const cross2 = (a, b, c, d) => { const o = (p, q, r) => (r[1] - p[1]) * (q[0] - p[0]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
    for (const nm of S.names) {
      const slot = S.slots.names.indexOf(nm.label), w = namesShown.find((x) => x.i === slot);
      if (!w) continue;
      const la = W(nm.leader[0]), lb = W(nm.leader[1]);
      for (const v of views) {
        const a = v.proj(phys(la)), b = v.proj(phys(lb)); if (!a || !b) continue;
        for (const sg of segs) { const c = v.proj(phys(sg.a)), d = v.proj(phys(sg.b)); if (c && d && cross2(a, b, c, d)) out.leaderCrossings.push(`${v.name}: ${w.text} × ${sg.what}`); }
      }
    }
  }
  const pose = xr ? { yaw: window.__viewer.yaw, pitch: window.__viewer.pitch } : (() => { const p = window.__camPose(); return { yaw: +p.yaw.toFixed(2), pitch: +p.pitch.toFixed(2), x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3) }; })();
  out.pose = pose; out.segs = segs.length; out.dots = dots.length; out.focus = +S.focus.toFixed(3);
  return out;
};

const steps = [];
try {
  const page = await openPage();
  // (a preview: another baked sky injected, never the default — tools/gen_close_graph.mjs SKY_NAMES / SKY_OUT)
  const GRAPH_FILE = flag('graph', '');
  if (GRAPH_FILE) { report.graph = GRAPH_FILE; await page.evaluate((g) => window.__closeSkyOverride(g), JSON.parse(fs.readFileSync(GRAPH_FILE, 'utf8'))); }
  if (XR) await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
  await page.evaluate(() => window.__enterClose());
  const ff = (s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
  let began = false;
  for (let i = 0; i < 6000; i++) {
    await ff(0.2);
    const s = await page.evaluate(() => window.__closeState());
    if (s.stage === 'draw') break;
    if (s.stage) began = true; else if (began) break;
  }
  // the engine's own clock held: from here the fiction moves only by hand, 0.1 s a step
  await page.evaluate(() => { window.__app.timeScale = 0; });
  const st0 = await page.evaluate(() => window.__closeState());
  const sky0 = await page.evaluate(() => { const S = window.__closeSky(); return { look: S.look, timeline: S.timeline, names: S.names.map((n) => ({ label: n.label, year: n.year, rows: n.rows })), scale: S.scale, textScale: S.textScale }; });
  report.sky = sky0; report.drawStart = st0;
  const tl = sky0.timeline;
  // the moments to photograph (his sketch B's eight, and each year drawing)
  const yName = (y, k) => tl.names.filter((n) => sky0.names.find((m) => m.label === n.label)?.year === y)[k];
  const mid = (n) => (n.full + n.fade) / 2;
  const MOMENTS = [
    { id: '01_1997_drawing', t: tl.years['1997'].start + 0.9, sketch: '12a_1997_drawing_sketch_B.png' },
    { id: '02_1997_one_name', t: mid(yName('1997', 0)), sketch: '12b_1997_one_name_sketch_B.png' },
    { id: '03_2003_drawing_curves_reach', t: tl.years['2003'].start + 1.0, sketch: '12c_2003_drawing_curves_reach_sketch_B.png' },
    { id: '04_2003_one_name', t: mid(yName('2003', 2)), sketch: '12c_2003_drawing_curves_reach_sketch_B.png' },
    { id: '05_2016_drawing', t: tl.years['2016'].start + 1.0, sketch: '12d_2016_one_name_sketch_B.png' },
    { id: '06_2016_one_name', t: mid(yName('2016', 1)), sketch: '12d_2016_one_name_sketch_B.png' },
    { id: '07_2026_drawing', t: tl.years['2026'].start + 1.0, sketch: '12e_2026_one_name_sketch_B.png' },
    { id: '08_2026_one_name', t: mid(yName('2026', 0)), sketch: '12e_2026_one_name_sketch_B.png' },
    { id: '09_full_sky_chain', t: tl.chain[1] + 0.25, sketch: '12f_full_sky_chain_sketch_B.png' },
    { id: '10_lexicon_focus', t: XR ? (tl.lexicon.in + tl.lexicon.rise) / 2 : (tl.lexicon.in + tl.lexicon.out) / 2 + 0.6, sketch: '12g_lexicon_focus_sketch_B.png' },
    ...(XR ? [{ id: '10b_lexicon_rising', t: (tl.lexicon.rise + tl.lexicon.landed) / 2, sketch: '12g_lexicon_focus_sketch_B.png' }] : []),
    // (the sky after: the last tenth before the drawing hands over to the cards — at its very end the first card is already up)
    { id: '11_sky_after', t: Math.floor((tl.end - 0.1) * 10) / 10, sketch: '12h_after_sketch_B.png', exact: true }
  ].map((m) => ({ ...m, t: m.exact ? m.t : Math.round(m.t * 10) / 10 }));
  // (a preview's stills: each of the names asked for, as it shows — `--shoot-names 9,17,…`)
  const SHOOT = flag('shoot-names', '');
  if (SHOOT) {
    MOMENTS.length = 0;
    for (const l of SHOOT.split(',').map(Number)) {
      const n = tl.names.find((x) => x.label === l); if (!n) continue;
      const year = sky0.names.find((x) => x.label === l)?.year ?? '';
      MOMENTS.push({ id: `leftout_${String(l).padStart(2, '0')}_${year}`, t: Math.round(mid(n) * 10) / 10, sketch: '' });
    }
  }
  report.moments = MOMENTS;
  const shot = async (name, note) => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const file = path.join(SHOTS, `${name}.png`);
    if (XR) png(file, await page.evaluate(() => new Promise((res) => { window.__grab = res; })));
    else { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: file }); }
    report.shots.push({ name, file, note });
    return file;
  };
  const beside = async (file, sketch, name) => {
    if (!sketch) return;
    const sk = path.join(SKETCH, sketch); if (!fs.existsSync(sk)) return;
    const pg = await browser.newPage();
    const a = `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`, b = `data:image/png;base64,${fs.readFileSync(sk).toString('base64')}`;
    const url = await pg.evaluate(async (a, b) => {
      const load = (s) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = s; });
      const [A, B] = await Promise.all([load(a), load(b)]);
      const h = A.height, bw = Math.round(B.width * h / B.height), gap = Math.round(h / 60);
      const c = document.createElement('canvas'); c.width = A.width + gap + bw; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(A, 0, 0); g.drawImage(B, A.width + gap, 0, bw, h);
      return c.toDataURL('image/png');
    }, a, b);
    await pg.close();
    const out = path.join(SHOTS, `${name}_sketchB.png`);
    png(out, url);
    report.shots.push({ name: `${name}_sketchB`, file: out, note: `${name} beside his sketch B's ${sketch} (right)` });
  };
  // the video's frames (a computer): 30 a second from the sky dark
  const VID = has('video') ? path.join(OUT, 'video', `frames-${LOOK}${VTAG}`) : null;
  if (VID) fs.mkdirSync(VID, { recursive: true });
  // ── the drawing, step by step ──
  let maxNames = 0, n = 0, frame = 0;
  const worst = { overlaps: [], cut: [], minCap: Infinity, minCapAt: '', people: [], leaders: [], peopleMax: 0, leaderMax: 0 };
  const stepDt = VID ? 1 / 30 : 0.1;
  for (let i = 0; i < 4000; i++) {
    // (⚑ S450e — asked first: the drawing's steps only, so the last frame is the drawing's own, not a card's first)
    if ((await page.evaluate(() => window.__closeState())).stage !== 'draw') break;
    const m = await page.evaluate(MEASURE, EYES);
    steps.push({ t: m.t, names: m.names, overlaps: m.overlaps.length, cut: m.cut.length, peopleOnWords: m.peopleOnWords.length, leaderCrossings: m.leaderCrossings.length, linesDrawn: m.segs, dotsDrawn: m.dots, pose: m.pose, focus: m.focus });
    for (const o of m.peopleOnWords) if (worst.people.length < 40) worst.people.push(`t ${m.t}: ${o}`);
    for (const o of m.leaderCrossings) if (worst.leaders.length < 40) worst.leaders.push(`t ${m.t}: ${o}`);
    worst.peopleMax = Math.max(worst.peopleMax, m.peopleOnWords.length); worst.leaderMax = Math.max(worst.leaderMax, m.leaderCrossings.length);
    maxNames = Math.max(maxNames, m.names.length);
    for (const o of m.overlaps) if (worst.overlaps.length < 40) worst.overlaps.push(`t ${m.t}: ${o}`);
    for (const c of m.cut) if (worst.cut.length < 40) worst.cut.push(`t ${m.t}: ${c}`);
    for (const c of m.caps) if (c.size < worst.minCap) { worst.minCap = c.size; worst.minCapAt = `t ${m.t} ${c.text} (${c.view})`; }
    if (VID) {
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
      const fp = path.join(VID, `f${String(frame).padStart(5, '0')}.jpg`);
      await page.screenshot({ path: fp, type: 'jpeg', quality: 92 });
      // (⚑ S450e — the page's own frame may have begun the cards while it waited: that frame is the first card's, not the drawing's)
      if ((await page.evaluate(() => window.__closeState())).stage !== 'draw') { fs.unlinkSync(fp); break; }
      frame++;
    }
    if (has('stills')) for (const mo of MOMENTS) if (!mo.done && m.t >= mo.t - 1e-6) {
      mo.done = true; const f = await shot(mo.id, `t ${m.t} s of the drawing`); await beside(f, mo.sketch, mo.id); console.log(`  still ${mo.id} at t ${m.t}`);
      // (a headset's still is each eye's flat picture: a word near its edge looks tilted there, as it never does to an eye turned to it)
    }
    if (XR && !report.draws && m.names.length) { /* measured below, once the drawing is done */ }
    await page.evaluate((d) => window.__app.update(d), stepDt);
    n++;
  }
  report.steps = { count: n, dt: stepDt, maxNamesAtOnce: maxNames, overlapsFirst40: worst.overlaps, cutFirst40: worst.cut, minCap: worst.minCap, minCapAt: worst.minCapAt };
  report.stepsTable = steps.filter((s, k) => k % (VID ? 3 : 1) === 0);
  check('ONE', 'never two names at once (every step of the drawing)', maxNames <= 1, `${n} steps of ${stepDt.toFixed(3)} s · most names at once ${maxNames}`);
  check('CLEAR', 'no name on a year name, a line (the chain, the curves and the project\'s lines included), a dot, a panel or the CRT, as the eye sees it', worst.overlaps.length === 0, worst.overlaps.slice(0, 12).join(' | ') || '0 overlaps');
  check('PEOPLE-WORDS', 'no warm dash on any word (every name, year name and the title, shown or not), every step, as the eye sees it', worst.peopleMax === 0,
    worst.people.slice(0, 10).join(' | ') || `0 at every step (${n} steps)`);
  check('LEADER', 'a name\'s dotted leader crosses no drawn line while it shows (every name, every step)', worst.leaderMax === 0, worst.leaders.slice(0, 10).join(' | ') || '0 crossings');
  check('WHOLE', `every word showing whole in the view (${XR ? 'both eyes at rest' : 'the screen, where the camera has taken him'})`, worst.cut.length === 0, worst.cut.slice(0, 12).join(' | ') || 'none cut');
  const floor = XR ? 1.0 : PHONE ? 12 : 14;
  check('SIZE', `capitals ≥ ${floor}${XR ? '°' : ' px'}`, worst.minCap >= floor - 0.01, `smallest ${XR ? worst.minCap.toFixed(3) + '°' : worst.minCap + ' px'} (${worst.minCapAt})`);
  // ── the sky after: its words clear of everything, at the drawing's end (the cards not yet up) ──
  report.after = await page.evaluate((E) => { window.__s450After = true; return null; }, EYES);
  // (the drawing has handed over to the cards: step back is not possible, so the sky after is measured with the card's dim on, which
  //  changes no place)
  const after = await page.evaluate(MEASURE, EYES);
  await page.evaluate(() => { window.__s450After = false; });
  report.after = { words: after.caps.map((c) => c.text), overlaps: after.overlaps, cut: after.cut };
  check('AFTER', 'the sky after: each year name and the Lexicon\'s title clear of every line, dot and other word, and whole', after.overlaps.length === 0 && after.cut.length === 0,
    `${after.overlaps.slice(0, 8).join(' | ') || '0 overlaps'} · cut ${after.cut.join(' | ') || 'none'}`);
  // the camera's path on a screen (each shot where the drawing asked for it)
  if (!XR) report.cameraPath = steps.filter((s, k) => k === 0 || JSON.stringify(s.pose) !== JSON.stringify(steps[k - 1].pose)).map((s) => ({ t: s.t, ...s.pose })).filter((_, k, a) => k === 0 || k === a.length - 1 || k % 5 === 0);
  // ── the headset: draws per eye during the drawing is measured on a second pass below; here a card up ──
  await page.evaluate(() => { window.__app.timeScale = 1; });
  const measure = async (secs) => {
    await page.evaluate(() => { window.__cbMs = []; window.__dc = []; });
    await wait(secs * 1000);
    return page.evaluate(() => { const f = (window.__cbMs ?? []).slice(), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
      const dc = (window.__dc ?? []).slice(2); return { frames: f.length, frameMsMedian: q(0.5), frameMsP95: q(0.95), drawsPerEye: dc.length ? Math.max(...dc) : null }; });
  };
  if (XR) report.draws = { cardUp: await measure(3) };
  // the cards turned (a press each)
  const press = async (x = 0.5, y = 0.62) => {
    if (XR) { await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); return; }
    const v = page.viewport();
    if (PHONE) await page.touchscreen.tap(Math.round(v.width * x), Math.round(v.height * y));
    else await page.mouse.click(Math.round(v.width * x), Math.round(v.height * y));
  };
  // ⚑ S450d — EVERY CARD (the coordinator's look at the card-up frames, 1 Dec): for each, once its fade-in has finished,
  //   · CUT: no sky word's box is cut by the card's rectangle (a word wholly behind the card is covered; one across its edge is cut);
  //   · SOLID: the card's own area shows the card, not the sky — the card's rectangle (inset 3 px from its edge) photographed with the
  //     sky and again with the sky hidden: the two must match (a card drawn over by the sky, or see-through, would not)
  //   and the first card photographed (12_card_up). On a screen the page's card is shown for these (the probe hides the page's DOM).
  report.cards = [];
  const cardRect = () => page.evaluate((E) => {
    const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, cmf = window.__xrComfort;
    const dpr = window.devicePixelRatio || 1;
    if (!xr) {
      let el = null; for (const e of document.body.children) if (e.style?.zIndex === '12' && e.style.position === 'fixed') el = e;
      if (!el) return null; const R = el.getBoundingClientRect(), cv = app.graphicsDevice.canvas.getBoundingClientRect();
      return { views: [{ name: 'screen', rect: { x0: R.left - cv.left, x1: R.right - cv.left, y0: R.top - cv.top, y1: R.bottom - cv.top }, px: { x0: R.left * dpr, x1: R.right * dpr, y0: R.top * dpr, y1: R.bottom * dpr } }] };
    }
    const cd = window.__xrFrame?.cardShown?.(); if (!cd) return null;
    const rad = Math.PI / 180, W = 2560, H = 1440;
    return { views: [-1, 1].map((side) => {
      const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2));
      const L = side < 0 ? E.outer : E.inner, R = side < 0 ? E.inner : E.outer, tl = Math.tan(L * rad), tr = Math.tan(R * rad), tu = Math.tan(E.up * rad), td = Math.tan(E.down * rad);
      const q = cd.corners.map((c) => { const d = new V(c[0], c[1], c[2]).sub(p), z = d.dot(head.forward); return [d.dot(head.right) / z, -d.dot(head.up) / z]; });
      const x0 = Math.min(...q.map((v) => v[0])), x1 = Math.max(...q.map((v) => v[0])), y0 = Math.min(...q.map((v) => v[1])), y1 = Math.max(...q.map((v) => v[1]));
      const toPx = (x, y) => [(side < 0 ? 0 : W / 2) + (x + tl) / (tl + tr) * (W / 2), (y + tu) / (tu + td) * H];
      const a = toPx(x0, y0), b = toPx(x1, y1);
      return { name: side < 0 ? 'left' : 'right', rect: { x0, x1, y0, y1 }, px: { x0: a[0], y0: a[1], x1: b[0], y1: b[1] } };
    }) };
  }, EYES);
  const CUT = (E, rects) => {
    const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, cmf = window.__xrComfort, rad = Math.PI / 180;
    const phys = (w) => (xr ? cmf.physicalPoint(w.clone()) : w);
    const views = xr ? [-1, 1].map((side) => { const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2)); return { name: side < 0 ? 'left' : 'right', proj: (w) => { const d = phys(w).sub(p), z = d.dot(head.forward); return z > 0.01 ? [d.dot(head.right) / z, -d.dot(head.up) / z] : null; } }; })
      : [{ name: 'screen', proj: (w) => { const s2 = head.camera.worldToScreen(w); return s2.z > 0 ? [s2.x, s2.y] : null; } }];
    const out = { cut: [], covered: [] };
    for (const w of window.__closeLabels()) {
      if (!w.shown) continue;
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new V(w.x + w.right.x * w.hw * a + w.up.x * w.hh * b, w.y + w.right.y * w.hw * a + w.up.y * w.hh * b, w.z + w.right.z * w.hw * a + w.up.z * w.hh * b));
      for (const v of views) {
        const cr = rects.views.find((r) => r.name === v.name)?.rect; if (!cr) continue;
        const q = cs.map((c) => v.proj(c)); if (q.some((x) => !x)) continue;
        const x0 = Math.min(...q.map((p) => p[0])), x1 = Math.max(...q.map((p) => p[0])), y0 = Math.min(...q.map((p) => p[1])), y1 = Math.max(...q.map((p) => p[1]));
        const meets = x0 < cr.x1 && x1 > cr.x0 && y0 < cr.y1 && y1 > cr.y0, inside = x0 >= cr.x0 && x1 <= cr.x1 && y0 >= cr.y0 && y1 <= cr.y1;
        if (meets && !inside) out.cut.push(`${v.name}: ${w.text}`); else if (inside) out.covered.push(`${v.name}: ${w.text}`);
      }
    }
    return out;
  };
  const grab = async () => {
    if (XR) return page.evaluate(() => new Promise((res) => { window.__grab = res; }));
    return 'data:image/png;base64,' + (await page.screenshot({ encoding: 'base64' }));
  };
  const compare = async (a, b, rects) => {
    const pg = await browser.newPage();
    const r = await pg.evaluate(async (A, B, R) => {
      const load = (s2) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = s2; });
      const [ia, ib] = await Promise.all([load(A), load(B)]);
      const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
      const px = (img, x, y, w, h) => { g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); return g.getImageData(x, y, w, h).data; };
      return R.views.map((v) => {
        const x = Math.ceil(v.px.x0) + 3, y = Math.ceil(v.px.y0) + 3, w = Math.max(1, Math.floor(v.px.x1) - x - 3), h = Math.max(1, Math.floor(v.px.y1) - y - 3);
        const da = px(ia, x, y, w, h), db = px(ib, x, y, w, h);
        let max = 0, sum = 0, n = 0;
        for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); max = Math.max(max, d); sum += d; n++; }
        return { view: v.name, box: [x, y, w, h], maxDiff: max, meanDiff: +(sum / n).toFixed(3) };
      });
    }, a, b, rects);
    await pg.close();
    return r;
  };
  // ⚑ S450e — CARD-WORDS (the coordinator's ruling on after-g, 1 Dec): while a card is up NO word of the sky shows — each card once
  //   faded in, and every frame from the press to the next card (nothing blinks between two cards); they come back as the last
  //   card goes (a headset: the first frame; a screen: once the page's card has faded out, its 0.6 s — none shows through it)
  report.cardWords = { samples: 0, shownWhileUp: [], heldWhileFading: null, back: null };
  const shownWords = () => page.evaluate(() => window.__closeLabels().filter((w) => w.shown).map((w) => w.text));
  const stepWatch = (k, dt) => page.evaluate((K, D) => {
    const a = window.__app, out = [];
    for (let j = 0; j < K; j++) { a.update(D); const c = window.__closeCard ?? { on: false, i: -1 }; out.push({ on: c.on, i: c.i, shown: window.__closeLabels().filter((w) => w.shown).map((w) => w.text) }); }
    return out;
  }, k, dt);
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => ({ stage: window.__closeState().stage, card: window.__closeCard?.i ?? -1 }));
    if (st.stage !== 'message') break;
    // (the card's fade-in has run its course: the page's card fades over 0.6 s of the page's own clock)
    await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
    await ff(0.3); await wait(900);
    { const up = await shownWords(); report.cardWords.samples++; if (up.length) report.cardWords.shownWhileUp.push(`card ${st.card} up: ${up.join(', ')}`); }
    const rects = await cardRect();
    if (rects) {
      const cut = await page.evaluate(CUT, EYES, rects);
      const withSky = await grab();
      await page.evaluate(() => { const r = window.__app.root.findByName('point-cloud'); if (r) r.enabled = false; });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await wait(150);
      const noSky = await grab();
      await page.evaluate(() => { const r = window.__app.root.findByName('point-cloud'); if (r) r.enabled = true; });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await wait(150);
      const solid = await compare(withSky, noSky, rects);
      report.cards.push({ card: st.card, cut: cut.cut, covered: cut.covered.length, solid });
      if (st.card === 0 && has('stills')) await shot('12_card_up', 'the first card, once faded in, in front of the dimmed sky');
    }
    await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
    await press();
    const after = await stepWatch(12, 0.05);
    for (const [k, a] of after.entries()) {
      if (a.on) { report.cardWords.samples++; if (a.shown.length) report.cardWords.shownWhileUp.push(`card ${a.i}, frame ${k + 1} after the press: ${a.shown.join(', ')}`); continue; }
      // the last card has gone
      if (!XR) {
        if (report.cardWords.heldWhileFading === null) report.cardWords.heldWhileFading = after.slice(k).every((b) => b.shown.length === 0);
      } else if (!report.cardWords.back) report.cardWords.back = { frame: k + 1, words: a.shown };
    }
    if (!XR && !after.some((a) => a.on) && !report.cardWords.back) {
      await wait(700);
      const b = await stepWatch(1, 0.05);
      report.cardWords.back = { afterMs: 700, words: b[0].shown };
    }
    await wait(300);
  }
  {
    const W = report.cardWords, want = ['1997', '2003', '2016', '2026', 'The Lexicon — Multimedia Edition'];
    const backOk = !!W.back && want.every((t) => W.back.words.includes(t));
    check('CARD-WORDS', 'no word of the sky shows while a card is up (each card, and every frame between two cards); all come back as the last card goes',
      W.samples > 0 && W.shownWhileUp.length === 0 && backOk && W.heldWhileFading !== false,
      `${W.shownWhileUp.length} shown in ${W.samples} samples over ${report.cards.length} cards${W.shownWhileUp.length ? ' — ' + W.shownWhileUp.slice(0, 6).join(' | ') : ''} · back ${W.back ? (W.back.frame ? `at frame ${W.back.frame} after the last card` : `${W.back.afterMs} ms after the last card (aside while the page's card faded: ${W.heldWhileFading})`) : 'never'}: ${W.back ? W.back.words.join(', ') : '-'}`);
  }
  const cutAll = report.cards.flatMap((c) => c.cut.map((x) => `card ${c.card}: ${x}`));
  check('CARD-CUT', `no sky word cut by a card's edge (${report.cards.length} cards)`, report.cards.length > 0 && cutAll.length === 0, cutAll.slice(0, 10).join(' | ') || `0 cut · words wholly behind a card: ${report.cards.map((c) => c.covered).join('/')}`);
  const worstSolid = Math.max(...report.cards.flatMap((c) => c.solid.map((v) => v.maxDiff)), 0);
  check('CARD-SOLID', 'each card\'s area shows the card, not the sky (its rectangle with the sky shown and hidden, the same to within 4 of 255)', report.cards.length > 0 && worstSolid <= 4,
    report.cards.map((c) => `card ${c.card}: ${c.solid.map((v) => `${v.view} max ${v.maxDiff} mean ${v.meanDiff}`).join(', ')}`).join(' · '));
  for (let i = 0; i < 900; i++) { if (await page.evaluate(() => !!window.__closeMachine?.ended)) break; await ff(0.2); }
  await ff(1.5); await wait(600);
  // ⚑ S450d — THE REST AFTER THE CARDS (the state he sees longest): the panels, Daniel's CRT and its Restart line, the sky with the
  //   Lexicon star. Every word of the sky (every name too, shown or not) against the panels' and the CRT's outlines, from the eye.
  report.panelsCheck = await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
    const eye = xr ? c.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
    const shapes = [];
    for (const p of window.__closePanels()) shapes.push({ id: p.machine ? 'the CRT' : `panel ${p.era}`, pts: p.corners.map((q) => new V(q[0], q[1], q[2])) });
    const glass = app.root.findByName('close-crt-glass');
    if (glass) { const m = glass.getWorldTransform(); shapes.push({ id: 'the CRT glass', pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => m.transformPoint(new V(x, 0, z))) }); }
    const out = [];
    for (const w of window.__closeLabels()) {
      const C = new V(w.x, w.y, w.z), R = new V(w.right.x, w.right.y, w.right.z), U = new V(w.up.x, w.up.y, w.up.z), N = new V().cross(R, U);
      for (const sh of shapes) {
        const q = sh.pts.map((p) => { const d = p.clone().sub(eye), den = d.dot(N); if (Math.abs(den) < 1e-9) return null; const t = C.clone().sub(eye).dot(N) / den; if (t <= 0) return null; const h = eye.clone().add(d.mulScalar(t)).sub(C); return [h.dot(R), h.dot(U)]; });
        if (q.some((x) => !x)) continue;
        // (the panel's outline against the word's box by separating axes: a slanted outline's own box would claim more than it covers)
        const rect = [[-w.hw, -w.hh], [w.hw, -w.hh], [w.hw, w.hh], [-w.hw, w.hh]];
        const sep = (A, B) => { for (let i = 0; i < A.length; i++) { const a = A[i], b = A[(i + 1) % A.length], nx = -(b[1] - a[1]), ny = b[0] - a[0];
          const pa = A.map((v) => v[0] * nx + v[1] * ny), pb = B.map((v) => v[0] * nx + v[1] * ny);
          if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return true; } return false; };
        if (!sep(q, rect) && !sep(rect, q)) out.push(`${w.text} × ${sh.id}`);
      }
    }
    // the lowest word's bottom edge and the panels' and the CRT's top edges, as angles from the eye
    const el = (p) => Math.atan2(p.y - eye.y, Math.hypot(p.x - eye.x, p.z - eye.z)) * 180 / Math.PI;
    const wordsLow = window.__closeLabels().map((w) => ({ text: w.text, kind: w.kind, bottom: +el(new V(w.x - w.up.x * w.hh, w.y - w.up.y * w.hh, w.z - w.up.z * w.hh)).toFixed(2) })).sort((a, b) => a.bottom - b.bottom).slice(0, 4);
    const tops = shapes.map((sh) => ({ id: sh.id, top: +Math.max(...sh.pts.map(el)).toFixed(2) }));
    return { overlaps: out, lowestWords: wordsLow, tops };
  });
  check('PANELS', 'every word of the sky (every name, the year names, the title) clear of the panels and the CRT, from the eye', report.panelsCheck.overlaps.length === 0,
    `${report.panelsCheck.overlaps.join(' | ') || '0 overlaps'} · lowest words ${report.panelsCheck.lowestWords.map((w) => `${w.text} ${w.bottom}°`).join(', ')} · tops ${report.panelsCheck.tops.map((t) => `${t.id} ${t.top}°`).join(', ')}`);
  if (has('stills')) {
    await shot('13_rest_after_cards', XR ? 'the rest after the cards, the head at rest (pitch 0): the panels, the CRT, the sky with the Lexicon star' : 'the rest after the cards, where the piece leaves the camera (on the CRT)');
    if (!XR) {
      const P0 = await page.evaluate(() => window.__camPose());
      await page.evaluate((G, pitch) => window.__camFree(G.x, G.y, G.z, pitch, 0), P0, PHONE ? 22 : 12);
      await ff(0.3);
      await shot('13b_rest_after_cards_lifted', `the rest after the cards, the view lifted to pitch ${PHONE ? 22 : 12}°: the panels' row, the CRT's top and the sky's lowest words`);
      await page.evaluate((G) => window.__camFree(G.x, G.y, G.z, G.pitch, G.yaw), P0);
      await ff(0.2);
    }
  }
  if (XR) report.draws.settled = await measure(3);
  // ── LEX: the Lexicon star pressed, as the visitor presses it ──
  const lexAim = await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera'), S = window.__closeSky(), m = S.lexiconEntity.world;
    return { star: { x: m[12], y: m[13], z: m[14] } };
  });
  if (XR) {
    await page.evaluate((p) => { const app = window.__app, h = app.root.findByName('camera'), V = h.getPosition().constructor, c = window.__xrComfort;
      const target = c.physicalPoint(new V(p.x, p.y, p.z)); window.__controller.getDirection = () => target.clone().sub(h.getPosition()).normalize(); }, lexAim.star);
    await wait(300);
    await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
    await page.evaluate(() => { const h = window.__app.root.findByName('camera'), V = h.getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); });
  } else {
    // the view taken to the full sky (where the drawing left it), then a click / a tap on the star
    const full = steps.length ? steps[steps.length - 1].pose : null;
    if (full) await page.evaluate((G) => window.__camFree(G.x, G.y, G.z, G.pitch, G.yaw), full);
    await ff(0.3); await wait(300);
    const at = await page.evaluate((p) => { const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor; const s = head.camera.worldToScreen(new V(p.x, p.y, p.z)); return { x: s.x, y: s.y, z: s.z, vw: app.graphicsDevice.canvas.clientWidth, vh: app.graphicsDevice.canvas.clientHeight }; }, lexAim.star);
    report.lexAt = at;
    if (at.z > 0 && at.x > 0 && at.y > 0 && at.x < at.vw && at.y < at.vh) {
      if (PHONE) await page.touchscreen.tap(Math.round(at.x), Math.round(at.y)); else await page.mouse.click(Math.round(at.x), Math.round(at.y));
    }
  }
  await wait(1200);
  const lexPage = await page.evaluate(() => window.__closeState().page);
  check('LEX', 'after its focus the Lexicon star is pressable: a press on it opens the Lexicon', lexPage === 'lexicon', `page after the press: ${lexPage}${report.lexAt ? ` · star on screen at ${Math.round(report.lexAt.x)}, ${Math.round(report.lexAt.y)}` : ''}`);
  await page.evaluate(() => window.__siteViewer.close()); await wait(500);
  // ── the headset: draws with a site open, a film playing ──
  if (XR) {
    await page.evaluate(() => window.__siteViewer.open('2016')); await wait(1600);
    report.draws.siteOpen = await measure(3);
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    await page.evaluate(() => window.__siteViewer.bus.openAt('2026', 'media')); await wait(1600);
    const film = await page.evaluate(() => (window.__siteViewer.xr.core.players?.() ?? []).find((p) => p.kind === 'film') ?? null);
    if (film) {
      await page.evaluate((f) => window.__siteViewer.xr.core.scrollToPlayer(f), film.file);
      for (const v of [0.6, -0.6, 0]) { await page.evaluate((vv) => { window.__controller.gamepad.axes = [0, 0, 0, vv]; }, v); await wait(90); }
      await wait(700);
      const h = await page.evaluate((f) => window.__siteViewer.xr.core.mediaHits().find((m) => m.file === f && m.what === 'toggle') ?? null, film.file);
      if (h) {
        await page.evaluate((p) => { const app = window.__app, pl = app.root.findByName('xr-frame-site'), hd = app.root.findByName('camera'), V = hd.getPosition().constructor;
          const w = pl.getWorldTransform().transformPoint(new V(p.x / 1024 - 0.5, 0, p.y / 768 - 0.5)); window.__controller.getDirection = () => w.clone().sub(hd.getPosition()).normalize(); }, { x: h.sx + h.w / 2, y: h.sy + h.h / 2 });
        await wait(250);
        await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
        await page.evaluate(() => { const hd = window.__app.root.findByName('camera'), V = hd.getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); });
        await wait(2500);
        report.filmState = await page.evaluate(() => window.__siteViewer.xr.core.info().film);
        report.draws.filmPlaying = await measure(4);
      }
    }
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
  }
  report.built = await page.evaluate(() => window.__closeBall?.()?.counts ?? null);
  if (report.built) check('PEOPLE', 'the people\'s dots carry no line (S92)', report.built.peopleLinks === 0, JSON.stringify(report.built));
  await page.close();

  // ── JUMP: a fresh page, the map's jump to the Close; and (a headset) the draws while the sky draws and in the Lexicon's focus ──
  const p2 = await openPage();
  if (XR) {
    await p2.evaluate(() => { window.__dc = []; window.__dcOn = true; });
    await p2.evaluate(() => window.__enterClose());
    for (let i = 0; i < 6000; i++) { await p2.evaluate(() => { for (let k = 0; k < 2; k++) window.__app.update(0.1); }); if ((await p2.evaluate(() => window.__closeState().stage)) === 'draw') break; }
    const to = async (t) => { await p2.evaluate((tt) => { window.__app.timeScale = 0; const a = window.__app; for (let k = 0; k < 4000 && window.__closeSky().skyT < tt; k++) a.update(0.1); window.__app.timeScale = 1; }, t); };
    const m2 = async (secs) => { await p2.evaluate(() => { window.__cbMs = []; window.__dc = []; }); await wait(secs * 1000);
      return p2.evaluate(() => { const f = (window.__cbMs ?? []).slice(), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
        const dc = (window.__dc ?? []).slice(2); return { frames: f.length, frameMsMedian: q(0.5), frameMsP95: q(0.95), drawsPerEye: dc.length ? Math.max(...dc) : null }; }); };
    const n2 = tl.names[1];
    await to(n2.full); report.draws.drawingAName = await m2(2);
    await to(tl.lexicon.in + 0.2); report.draws.lexiconFocus = await m2(2);
    await p2.evaluate(() => window.__gameMenuBus.jumpToEra('e4')); await wait(1500);
  }
  await p2.evaluate(() => window.__gameMenuBus.jumpToClose());
  await p2.evaluate(() => { for (let k = 0; k < 20; k++) window.__app.update(0.1); });
  await wait(600);
  const jump = await p2.evaluate(() => { const st = window.__closeState(), S = window.__closeSky(), m = S.lexiconEntity.world;
    const home = S.lexicon.star, M = S.root, rad = Math.PI / 180;
    const th = home[0] * rad, ph = home[1] * rad, d = home[2], x = d * Math.cos(ph) * Math.sin(th), y = d * Math.sin(ph), z = -d * Math.cos(ph) * Math.cos(th);
    const w = [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
    return { stage: st.stage, sky: st.sky, starAlpha: S.alphas[S.slots.star], titleAlpha: S.alphas[S.slots.title], yearNames: S.alphas.slice(S.slots.year, S.slots.year + 4), starAt: [m[12], m[13], m[14]], home: w,
      off: Math.hypot(m[12] - w[0], m[13] - w[1], m[14] - w[2]) }; });
  report.jump = jump;
  check('JUMP', 'the map\'s jump to the Close lands with the sky drawn and the Lexicon star in place', !!jump.sky?.drawn && jump.starAlpha > 0.99 && jump.off < 0.01 && jump.yearNames.every((a) => a > 0.99),
    `sky ${JSON.stringify(jump.sky)} · star alpha ${jump.starAlpha} · ${(jump.off * 100).toFixed(2)} cm from its place · year names ${jump.yearNames.map((a) => a.toFixed(2)).join(' ')}`);
  await p2.close();
  if (XR) {
    const all = Object.values(report.draws).map((m) => m.drawsPerEye).filter((v) => typeof v === 'number');
    check('DRAWS', 'draws per eye ≤ 75 at the Close: the sky drawing, the Lexicon\'s focus, a card up, settled, a site open, a film playing', all.length > 0 && Math.max(...all) <= 75,
      Object.entries(report.draws).map(([k, m]) => `${k} ${m.drawsPerEye} draws, ${m.frameMsMedian} ms median / ${m.frameMsP95} p95`).join(' · ') + ` · film ${JSON.stringify(report.filmState ?? null)}`);
  }
} catch (e) {
  report.fatal = String(e && e.stack || e).slice(0, 800);
  console.error('PROBE', e);
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote ${path.join(PROBES, `s450-${LOOK}${VTAG}.json`)} · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
