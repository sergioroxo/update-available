#!/usr/bin/env node
/**
 * ⚑ S449 (UiB job 43: the Close's network as fig3, with real lines) — THE BALL FROM THE SEAT, ITS GRAPH, AND THE HEADSET'S CLOSE
 * NOTE, measured and photographed in each look.
 *
 *     node tools/s449-probe.mjs --port 5858 --look desktop|phone|xr --build before|after [--out <dir>] [--sub <folder>]
 *
 * One page per look, `?era=4`, the Close asked for from Maya's room (`__enterClose`) and played on in 0.1 s steps of the fiction
 * (`app.update`, nothing skipped): the crossing, his line, the stars coming down, the cards (each turned by a press), the panels.
 *   GRAPH   · (after) data/room/close_graph.json read here, in node: nodes and links by kind, each link's two ends found in the
 *             node set (0 not found), every node a cited source on a year's Sources tab or a year, a project document, a label or
 *             a panel; and what the page built from it (`__closeBall`): the people's dots with 0 links.
 *   SEEN    · the share of the ball's nodes and of its labels inside the eye's view: in the headset at rest (pitch 0, the seat's
 *             facing), each eye's own frustum (the two-eye mock: up 47°, down 52°, outer 52°, inner 42°); on the computer and the
 *             phone where the camera has taken him (its pose when the first card comes up), the screen.
 *   LABELS  · at rest / at the gaze: none mirrored (each label's right runs left to right on the screen), none over another.
 *   DRAWS   · headset: draws per eye at the Close with a card up, settled, a site open, a film playing; the frame's cost.
 *   NOTE    · headset: the yellow "To close this window" note against the window's title bar, the panels, the CRT's glass and the
 *             cloud's labels, in each eye: 0 overlaps.
 *   STILLS  · <out>/<sub>/<look>/: 01 where the camera takes him (a screen) / the rest view (headset) as the stars land; 02 the first
 *             card; 03 the rest view settled; 04 (computer) the wheel's zoom-out to 62° framing the whole ball; 05 the note (headset);
 *             each of 01, 03, 04 beside fig3 (`*_fig3.png`). 2560 × 1440 on the computer and the headset (both eyes), 1170 × 2532 on
 *             an upright phone. Uses only hooks the untouched build has, so the same run photographs `before` and `after`.
 * Writes <out>/probes/s449-<look>-<build>.json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S449'));
const SUB = flag('sub', BUILD);
/** ⚑ S449b — a computer of another shape: `--viewport 1512x982 [--dsf 1]` (the stills and the JSON carry the size in their names) */
const VIEWPORT = flag('viewport', '');
const DSF = Number(flag('dsf', 2));
const VTAG = VIEWPORT ? `-${VIEWPORT}` : '';
const FIG3 = path.join(OUT, 'fig3_close_constellation.jpg');
const SHOTS = path.join(OUT, SUB, LOOK + VTAG);
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
fs.mkdirSync(SHOTS, { recursive: true });
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const EYES = { outer: 52, inner: 42, up: 47, down: 52, ipd: 0.064 };
const report = { look: LOOK, build: BUILD, at: new Date().toISOString(), checks: [], shots: [] };
const save = () => fs.writeFileSync(path.join(PROBES, `s449-${LOOK}${VTAG}-${BUILD}.json`), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

// ── GRAPH (node side, no browser): the baked file against the sources it was made from ──────────────────────────────────
const GRAPH_FILE = path.join(ROOT, 'data/room/close_graph.json');
if (BUILD.startsWith('after') && fs.existsSync(GRAPH_FILE)) {
  const G = JSON.parse(fs.readFileSync(GRAPH_FILE, 'utf8'));
  const ids = new Map(G.nodes.map((n) => [n.id, n]));
  const byKind = {}; for (const n of G.nodes) byKind[n.kind] = (byKind[n.kind] ?? 0) + 1;
  const linkKind = {}; for (const l of G.links) linkKind[l.kind] = (linkKind[l.kind] ?? 0) + 1;
  const notFound = G.links.filter((l) => !ids.has(l.a) || !ids.has(l.b));
  const allowed = new Set(['source', 'year', 'doc', 'label', 'panel']);
  const badKind = G.nodes.filter((n) => !allowed.has(n.kind));
  // (the tool's own rule: a card's source documentary or contested, or with a verified link; a period link, verified)
  const uncited = G.nodes.filter((n) => n.kind === 'source' && !(n.cite && n.cite.tab === n.year && (n.cite.kind === 'link' ? n.cite.links === 1
    : n.cite.kind === 'card' && (n.cite.status === 'documentary' || n.cite.status === 'contested' || n.cite.links > 0))));
  const perYear = {}; for (const n of G.nodes) if (n.kind === 'source') perYear[n.year] = (perYear[n.year] ?? 0) + 1;
  report.graph = { nodes: G.nodes.length, links: G.links.length, nodesByKind: byKind, linksByKind: linkKind, sourcesPerYear: perYear, linkEndsNotFound: notFound.length,
    sourceCount: G.sourceCount ?? null, labelled: G.nodes.filter((n) => n.label).map((n) => n.label) };
  check('G1', 'every link\'s two ends are nodes of the graph (0 not found)', notFound.length === 0, `${G.links.length} links · ${notFound.length} not found`);
  check('G2', 'every node is a cited source on a year\'s Sources tab, a year, a project document, a label or a panel', badKind.length === 0 && uncited.length === 0,
    `kinds ${JSON.stringify(byKind)} · uncited sources ${uncited.length} · other kinds ${badKind.length}`);
  check('G3', 'the graph in numbers', null, `nodes ${JSON.stringify(byKind)} · links ${JSON.stringify(linkKind)} · sources per year ${JSON.stringify(perYear)}`);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, unchanged; as tools/s446-probe.mjs, tools/s448-probe.mjs) ──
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

// ── the page ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
else if (VIEWPORT) { const [vw, vh] = VIEWPORT.split('x').map(Number); await page.setViewport({ width: vw, height: vh, deviceScaleFactor: DSF }); }
else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
report.viewport = page.viewport();
await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__enterClose && window.__siteViewer, { timeout: 240000 });
const HIDE_ALL = '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }';
await page.addStyleTag({ content: HIDE_ALL });
await wait(4000);
for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
if (XR) {
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
  await page.evaluate(() => {
    Object.assign(window.__viewer, { yaw: 0, pitch: 0 });
    const app = window.__app;
    app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
  });
  await wait(1500);
}
const ff = (s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
async function shot(name, note) {
  await wait(700);
  const file = path.join(SHOTS, `${name}.png`);
  if (XR) png(file, await page.evaluate(() => new Promise((res) => { window.__grab = res; })));
  else await page.screenshot({ path: file });
  report.shots.push({ name, file, note });
  console.log(`  still ${name}: ${note}`);
  return file;
}
/** the still beside fig3, both at the still's height (a second page draws them on one canvas) */
async function besideFig3(file, name) {
  if (!fs.existsSync(FIG3)) return;
  const pg = await browser.newPage();
  const a = `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`, b = `data:image/jpeg;base64,${fs.readFileSync(FIG3).toString('base64')}`;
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
  const out = path.join(SHOTS, `${name}_fig3.png`);
  png(out, url);
  report.shots.push({ name: `${name}_fig3`, file: out, note: `${name} beside fig3 (right), both at the still's height` });
}
/** a press as the visitor makes it: the controller's select (headset), a tap (phone), a click (computer) */
async function press(x = 0.5, y = 0.62) {
  if (XR) { await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); return; }
  const v = page.viewport();
  if (PHONE) await page.touchscreen.tap(Math.round(v.width * x), Math.round(v.height * y));
  else await page.mouse.click(Math.round(v.width * x), Math.round(v.height * y));
}
const measure = async (secs) => {
  await page.evaluate(() => { window.__cbMs = []; window.__dc = []; });
  await wait(secs * 1000);
  return page.evaluate(() => { const f = (window.__cbMs ?? []).slice(), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
    const dc = (window.__dc ?? []).slice(2); return { frames: f.length, frameMsMedian: q(0.5), frameMsP95: q(0.95), drawsPerEye: dc.length ? Math.max(...dc) : null }; });
};

// ── page-side: what is inside the eye's view, the labels' faces, the note ───────────────────────────────────────────────
/** the ball's nodes and the labels, each tested against the view: the headset's two eyes (physical), or the screen */
const SEEN = (E) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const ball = window.__closeBall?.() ?? null;
  const labels = window.__closeLabels();
  const nodes = ball ? ball.nodes : labels.map((l) => ({ x: l.x - (l.right?.x ?? 0) * l.hw, y: l.y, z: l.z - (l.right?.z ?? 0) * l.hw, kind: 'label' }));
  const people = ball ? ball.people : [];
  const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
  const rad = Math.PI / 180;
  const eyes = xr ? [-1, 1].map((side) => {
    const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2));
    const L = side < 0 ? E.outer : E.inner, R = side < 0 ? E.inner : E.outer;
    return { name: side < 0 ? 'left' : 'right', p, f: head.forward.clone(), r: head.right.clone(), u: head.up.clone(), tl: Math.tan(L * rad), tr: Math.tan(R * rad), tu: Math.tan(E.up * rad), td: Math.tan(E.down * rad) };
  }) : [];
  const phys = (w) => (xr ? c.physicalPoint(new V(w.x, w.y, w.z)) : new V(w.x, w.y, w.z));
  const inEye = (e, q) => { const d = q.clone().sub(e.p), z = d.dot(e.f); if (z <= 0) return false; const x = d.dot(e.r) / z, y = d.dot(e.u) / z; return x >= -e.tl && x <= e.tr && y >= -e.td && y <= e.tu; };
  const inScreen = (q) => { const s = head.camera.worldToScreen(q); return s.z > 0 && s.x >= 0 && s.x <= vw && s.y >= 0 && s.y <= vh; };
  const test = (q) => (xr ? eyes.map((e) => inEye(e, q)) : [inScreen(q)]);
  const share = (pts) => {
    const r = pts.map((w) => test(phys(w)));
    const n = r.length || 1;
    return xr ? { n: r.length, left: +(r.filter((v) => v[0]).length / n).toFixed(3), right: +(r.filter((v) => v[1]).length / n).toFixed(3), both: +(r.filter((v) => v[0] && v[1]).length / n).toFixed(3), either: +(r.filter((v) => v[0] || v[1]).length / n).toFixed(3) }
      : { n: r.length, screen: +(r.filter((v) => v[0]).length / n).toFixed(3) };
  };
  const corners = (l) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: l.x + l.right.x * l.hw * a + l.up.x * l.hh * b, y: l.y + l.right.y * l.hw * a + l.up.y * l.hh * b, z: l.z + l.right.z * l.hw * a + l.up.z * l.hh * b }));
  const lab = labels.filter((l) => l.right);
  const whole = lab.map((l) => { const cs = corners(l).map((w) => test(phys(w))); return xr ? [cs.every((v) => v[0]), cs.every((v) => v[1])] : [cs.every((v) => v[0])]; });
  const labelCentres = share(lab.map((l) => ({ x: l.x, y: l.y, z: l.z })));
  const n = whole.length || 1;
  const labelsWhole = xr ? { left: +(whole.filter((v) => v[0]).length / n).toFixed(3), right: +(whole.filter((v) => v[1]).length / n).toFixed(3), both: +(whole.filter((v) => v[0] && v[1]).length / n).toFixed(3) }
    : { screen: +(whole.filter((v) => v[0]).length / n).toFixed(3) };
  const notWhole = lab.filter((_, i) => !(xr ? whole[i][0] && whole[i][1] : whole[i][0])).map((l) => l.text);
  // where the ball sits from the eye: its nodes' elevation and bearing (the seat's facing is bearing 0)
  const eyeL = xr ? c.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
  const el = nodes.map((w) => Math.atan2(w.y - eyeL.y, Math.hypot(w.x - eyeL.x, w.z - eyeL.z)) / rad);
  const br = nodes.map((w) => Math.atan2(-(w.x - eyeL.x), -(w.z - eyeL.z)) / rad);
  const pct = (a, k) => { const s = a.slice().sort((x, y) => x - y); return +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(1); };
  const rootP = app.root.findByName('point-cloud')?.getPosition();
  return { nodes: share(nodes), people: people.length ? share(people) : null, labelCentres, labelsWhole, notWhole,
    eyeFromSkyCentreCm: rootP ? [eyeL.x - rootP.x, eyeL.y - rootP.y, eyeL.z - rootP.z].map((v) => +(v * 100).toFixed(1)) : null,
    ballElev: { min: pct(el, 0), p10: pct(el, 0.1), median: pct(el, 0.5), p90: pct(el, 0.9), max: pct(el, 1) },
    ballBearing: { min: pct(br, 0), p10: pct(br, 0.1), median: pct(br, 0.5), p90: pct(br, 0.9), max: pct(br, 1) },
    pose: xr ? { yaw: +window.__viewer.yaw, pitch: +window.__viewer.pitch } : (() => { const p = window.__camPose(); return { yaw: +p.yaw.toFixed(1), pitch: +p.pitch.toFixed(1), fov: head.camera.fov }; })() };
};
/** each label's face: mirrored (its right runs right to left on the screen / in the eye), and labels over labels, from the eye */
const FACES = () => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const eyeP = head.getPosition().clone(), f = head.forward.clone(), r = head.right.clone(), u = head.up.clone();
  const phys = (w) => (xr ? c.physicalPoint(new V(w.x, w.y, w.z)) : new V(w.x, w.y, w.z));
  const proj = (w) => { const d = phys(w).sub(eyeP), z = d.dot(f); return z > 0 ? { x: d.dot(r) / z, y: d.dot(u) / z } : null; };
  const L = window.__closeLabels().filter((l) => l.right && !l.folded && l.hw > 0).map((l) => {
    const a = proj({ x: l.x - l.right.x * l.hw, y: l.y - l.right.y * l.hw, z: l.z - l.right.z * l.hw });
    const b = proj({ x: l.x + l.right.x * l.hw, y: l.y + l.right.y * l.hw, z: l.z + l.right.z * l.hw });
    const top = proj({ x: l.x + l.up.x * l.hh, y: l.y + l.up.y * l.hh, z: l.z + l.up.z * l.hh });
    const bot = proj({ x: l.x - l.up.x * l.hh, y: l.y - l.up.y * l.hh, z: l.z - l.up.z * l.hh });
    return { text: l.text, a, b, top, bot, l };
  }).filter((q) => q.a && q.b && q.top && q.bot);
  const mirrored = L.filter((q) => q.b.x <= q.a.x).map((q) => q.text);
  const upside = L.filter((q) => q.top.y <= q.bot.y).map((q) => q.text);
  // overlaps: each label's quad sampled (5 × 3) and cast onto every other's plane (tools/s446-probe.mjs OVERLAPS, the same test)
  const out = [];
  const Q = L.map((q) => { const l = q.l; const ctr = new V(l.x, l.y, l.z), up = new V(l.up.x, l.up.y, l.up.z).normalize(), right = new V(l.right.x, l.right.y, l.right.z).normalize();
    return { text: l.text, ctr, up, right, n: new V().cross(right, up).normalize(), hw: l.hw, hh: l.hh }; });
  const eyeL = xr ? c.logicalPoint(eyeP.clone()) : eyeP.clone();
  for (const a of Q) for (const b of Q) {
    if (a === b) continue;
    let hit = false;
    for (let i = -2; i <= 2 && !hit; i++) for (let j = -1; j <= 1 && !hit; j++) {
      const p = a.ctr.clone().add(a.right.clone().mulScalar(a.hw * i / 2)).add(a.up.clone().mulScalar(a.hh * j * 0.8));
      const dir = p.clone().sub(eyeL), den = dir.dot(b.n); if (Math.abs(den) < 1e-6) continue;
      const t = b.ctr.clone().sub(eyeL).dot(b.n) / den; if (t <= 0) continue;
      const q = eyeL.clone().add(dir.mulScalar(t)).sub(b.ctr);
      if (Math.abs(q.dot(b.right)) <= b.hw && Math.abs(q.dot(b.up)) <= b.hh) hit = true;
    }
    if (hit && a.text < b.text) out.push([a.text, b.text]);
  }
  return { n: L.length, mirrored, upsideDown: upside, overlaps: out };
};
/** the headset's note and what it might cover, in each eye's own view plane (tangent space): rects, and their overlaps */
const NOTE = (E) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, c = window.__xrComfort;
  const rad = Math.PI / 180;
  const hint = window.__xrFrame?.hintShown?.() ?? null;
  const win = app.root.findByName('xr-frame-site');
  const planeCorners = (e, z0 = -0.5, z1 = 0.5) => { const M = e.getWorldTransform(); return [[-0.5, z0], [0.5, z0], [0.5, z1], [-0.5, z1]].map(([x, z]) => M.transformPoint(new V(x, 0, z))); };
  const phys = (w) => c.physicalPoint(new V(w.x ?? w[0], w.y ?? w[1], w.z ?? w[2]));
  const shapes = [];
  if (win && win.enabled) {
    shapes.push({ id: 'window', pts: planeCorners(win) });
    shapes.push({ id: 'windowTitleBar', pts: planeCorners(win, -0.5, -0.5 + 44 / 768) });
  }
  for (const p of window.__closePanels()) if (!p.machine) shapes.push({ id: `panel ${p.era}`, pts: p.corners.map((q) => phys(q)) });
  const glass = app.root.findByName('close-crt-glass');
  if (glass && glass.enabled) {
    let on = true, a = glass; while (a) { if (a.enabled === false) { on = false; break; } a = a.parent; }
    if (on) shapes.push({ id: 'CRT glass', pts: planeCorners(glass).map((q) => c.physicalPoint(q)) });
  }
  for (const l of window.__closeLabels()) if (l.right && !l.folded && l.hw > 0) {
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a2, b2]) => phys({ x: l.x + l.right.x * l.hw * a2 + l.up.x * l.hh * b2, y: l.y + l.right.y * l.hw * a2 + l.up.y * l.hh * b2, z: l.z + l.right.z * l.hw * a2 + l.up.z * l.hh * b2 }));
    shapes.push({ id: `label: ${l.text}`, pts });
  }
  // (hintShown's corners are (−,−), (+,−), (−,+), (+,+): in outline order 0, 1, 3, 2)
  const note = hint ? { id: 'note', text: hint.text, pts: [0, 1, 3, 2].map((k) => new V(hint.corners[k][0], hint.corners[k][1], hint.corners[k][2])) } : null;
  const eyes = [-1, 1].map((side) => ({ name: side < 0 ? 'left' : 'right', p: head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2)), f: head.forward.clone(), r: head.right.clone(), u: head.up.clone() }));
  // each shape as the eye sees it: its corners on the eye's own view plane (a straight edge stays straight there), and its outline's
  // angles for the report; two shapes meet when their convex outlines do (separating axes), not when their boxes do
  const rectIn = (e, pts) => {
    const q = pts.map((w) => { const d = w.clone().sub(e.p), z = d.dot(e.f); return z > 0.01 ? { x: d.dot(e.r) / z, y: d.dot(e.u) / z } : null; });
    if (q.some((v) => !v)) return null;
    const deg = (v) => Math.atan(v) / rad;
    return { poly: q, x0: deg(Math.min(...q.map((v) => v.x))), x1: deg(Math.max(...q.map((v) => v.x))), y0: deg(Math.min(...q.map((v) => v.y))), y1: deg(Math.max(...q.map((v) => v.y))) };
  };
  const meets = (A, B) => {
    for (const P of [A.poly, B.poly]) for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], nx = -(b.y - a.y), ny = b.x - a.x;
      const pa = A.poly.map((v) => v.x * nx + v.y * ny), pb = B.poly.map((v) => v.x * nx + v.y * ny);
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
    }
    return true;
  };
  const r1 = (v) => +v.toFixed(1);
  const out = { text: note?.text ?? null, eyes: {}, labelsFoldedUnderIt: window.__closeLabels().filter((l) => l.folded).map((l) => l.text) };
  for (const e of eyes) {
    const nr = note ? rectIn(e, note.pts) : null;
    const rows = shapes.map((s) => ({ id: s.id, rect: rectIn(e, s.pts) })).filter((s) => s.rect);
    const over = nr ? rows.filter((s) => s.id !== 'window' && meets(s.rect, nr)).map((s) => s.id) : [];
    const R = (r) => r && { x0: r1(r.x0), x1: r1(r.x1), y0: r1(r.y0), y1: r1(r.y1) };
    const wr = rows.find((s) => s.id === 'window')?.rect;
    const underWindow = wr ? rows.filter((s) => s.id.startsWith('label:') && meets(s.rect, wr)).map((s) => s.id) : [];
    out.eyes[e.name] = { underWindow, note: R(nr), window: R(rows.find((s) => s.id === 'window')?.rect), titleBar: R(rows.find((s) => s.id === 'windowTitleBar')?.rect), crt: R(rows.find((s) => s.id === 'CRT glass')?.rect),
      panels: rows.filter((s) => s.id.startsWith('panel')).map((s) => ({ id: s.id, ...R(s.rect) })), overlaps: over, overWindowBody: !!(nr && rows.find((s) => s.id === 'window' && meets(s.rect, nr))) };
  }
  return out;
};

// ── the run ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
try {
  if (XR) await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
  await page.evaluate(() => window.__enterClose());
  // ── to the cards (the fiction in 0.1 s steps); on a screen the camera's pose when the first card comes is where it took him ──
  let began = false;
  for (let i = 0; i < 6000; i++) {
    await ff(0.2);
    const s = await page.evaluate(() => window.__closeState());
    if (s.stage === 'message') break;
    if (s.stage) began = true; else if (began) break;
  }
  report.gaze = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch }; });
  report.published = await page.evaluate(() => ({ gaze: window.__closeGaze ?? null, ball: !!window.__closeBall }));
  // the headset: a controller in the hand (its ray pointing down, out of the stills)
  if (XR) await page.evaluate(() => {
    const app = window.__app, h = app.root.findByName('camera'), V = h.getPosition().constructor;
    const src = { targetRayMode: 'tracked-pointer', getOrigin: () => h.getPosition().clone(), getDirection: () => new V(0, -1, 0), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
    window.__controller = src; app.xr.input.fire('add', src);
  });
  // the first card: its still (the page's card shown for it on a screen), the draws with a card up (headset)
  await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
  await ff(1.0);
  report.seenAtCard = await page.evaluate(SEEN, EYES);
  await shot('02_first_card', XR ? 'the first card, the head at rest (pitch 0)' : 'the first card, where the camera has taken him');
  report.cardDim = await page.evaluate(() => window.__closeCloudDim ?? null);
  if (XR) report.draws = { cardUp: await measure(3) };
  await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => ({ stage: window.__closeState().stage, card: window.__closeCard?.i ?? -1 }));
    if (st.stage !== 'message') break;
    await press(); await wait(250); await ff(0.6);
  }
  for (let i = 0; i < 900; i++) { if (await page.evaluate(() => !!window.__closeMachine?.ended)) break; await ff(0.2); }
  await ff(1.5); await wait(800);
  const front = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch }; });
  report.front = front;
  // ── the rest view (headset) / where the camera took him (a screen), settled: stills, the share seen, the labels' faces ──
  if (XR) await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
  else await page.evaluate((G) => window.__camFree(G.x, G.y, G.z, G.pitch, G.yaw), report.gaze);
  await ff(0.3);
  report.seen = await page.evaluate(SEEN, EYES);
  report.faces = await page.evaluate(FACES);
  // ⚑ S449b — on a screen, each label's distance from the screen's edges where the camera has taken him, in its own height
  if (!XR) report.margins = await page.evaluate(() => {
    const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor;
    const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
    return window.__closeLabels().filter((l) => l.right && !l.folded).map((l) => {
      const c = new V(l.x, l.y, l.z), r = new V(l.right.x, l.right.y, l.right.z), u = new V(l.up.x, l.up.y, l.up.z);
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => head.camera.worldToScreen(c.clone().add(r.clone().mulScalar(l.hw * a)).add(u.clone().mulScalar(l.hh * b))));
      const x0 = Math.min(...q.map((p) => p.x)), x1 = Math.max(...q.map((p) => p.x)), y0 = Math.min(...q.map((p) => p.y)), y1 = Math.max(...q.map((p) => p.y));
      const hPx = Math.abs(head.camera.worldToScreen(c.clone().add(u.clone().mulScalar(l.hh))).y - head.camera.worldToScreen(c.clone().sub(u.clone().mulScalar(l.hh))).y);
      return { text: l.text, behind: q.some((p) => p.z <= 0), margin: +(Math.min(x0, vw - x1, y0, vh - y1) / (hPx || 1)).toFixed(2), labelPx: +hPx.toFixed(1) };
    });
  });
  const f3 = await shot('03_rest', XR ? 'settled: the head at rest (pitch 0, the seat\'s facing), both eyes' : `settled: the view where the camera took him (pitch ${report.gaze.pitch.toFixed(1)}°)`);
  await besideFig3(f3, '03_rest');
  if (!PHONE && !XR) {
    // the computer's wheel zoomed out (the pinch / wheel range is 30–80°): the whole ball framed as fig3 frames it
    await page.evaluate(() => { const cam = window.__app.root.findByName('camera').camera; window.__fov0 = cam.fov; cam.fov = 62; });
    await ff(0.2);
    report.seenWide = await page.evaluate(SEEN, EYES);
    const f4 = await shot('04_framed_fov62', 'settled, the same view with the wheel zoomed out to 62° (fig3\'s framing)');
    await besideFig3(f4, '04_framed_fov62');
    await page.evaluate(() => { window.__app.root.findByName('camera').camera.fov = window.__fov0; });
  }
  check('S1', `the ball seen ${XR ? 'at rest in the headset (pitch 0, no turn)' : 'where the camera takes him'}: nodes, labels`, null,
    `graph nodes ${JSON.stringify(report.seen.nodes)} · people ${JSON.stringify(report.seen.people)} · label centres ${JSON.stringify(report.seen.labelCentres)} · labels whole ${JSON.stringify(report.seen.labelsWhole)} · not whole: ${report.seen.notWhole.join(' | ') || 'none'} · elevation ${JSON.stringify(report.seen.ballElev)} · bearing ${JSON.stringify(report.seen.ballBearing)}`);
  if (!XR && !PHONE) {
    const m = report.margins, least = m.slice().sort((a, b) => a.margin - b.margin)[0];
    check('S2', 'the computer: every label whole where the camera takes him, a label\'s height or more clear of every edge', m.length === 25 && m.every((q) => !q.behind && q.margin >= 1),
      `${m.length} labels · least clear: ${least ? `${least.text} ${least.margin} label heights` : '—'} · under 1: ${m.filter((q) => q.margin < 1).map((q) => `${q.text} ${q.margin}`).join(' | ') || 'none'} (viewport ${JSON.stringify(report.viewport)})`);
  }
  check('L1', 'no label mirrored or upside down, none over another (from the eye, this view)', report.faces.mirrored.length === 0 && report.faces.upsideDown.length === 0 && report.faces.overlaps.length === 0,
    `${report.faces.n} labels · mirrored ${report.faces.mirrored.length} · upside down ${report.faces.upsideDown.length} · overlaps ${report.faces.overlaps.map((p) => p.join(' × ')).join(' | ') || 0}`);
  // ── on a screen, each label looked at: the view turned to its middle (its own bearing and elevation), whole on the screen and its
  //    capitals at the look's floor (14 px on a computer, 12 on a phone). tools/s446-probe.mjs asks at three fixed pitches (0, 30, 60);
  //    a label 42° wide on an upright phone (whose view is 42.4° wide) is whole only with the view on it ──
  if (!XR) {
    const FLOOR = PHONE ? 12 : 14;
    report.lookedAt = await page.evaluate(async () => {
      const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, E = window.__camPose();
      const step = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
      const out = [];
      for (const l0 of window.__closeLabels()) {
        let l = l0;
        for (let k = 0; k < 3; k++) {
          const e = head.getPosition(), dx = l.x - e.x, dy = l.y - e.y, dz = l.z - e.z;
          window.__camFree(E.x, E.y, E.z, Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI, Math.atan2(-dx, -dz) * 180 / Math.PI);
          app.update(0); await step();
          l = window.__closeLabels().find((q) => q.text === l0.text);
        }
        const c = new V(l.x, l.y, l.z), r = new V(l.right.x, l.right.y, l.right.z), u = new V(l.up.x, l.up.y, l.up.z);
        const capH = l.hh * 2 * l.capFrac;
        const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => head.camera.worldToScreen(c.clone().add(r.clone().mulScalar(l.hw * a)).add(u.clone().mulScalar(l.hh * b))));
        const A = head.camera.worldToScreen(c.clone().add(u.clone().mulScalar(capH / 2))), B = head.camera.worldToScreen(c.clone().sub(u.clone().mulScalar(capH / 2)));
        out.push({ text: l.text, whole: pts.every((q) => q.z > 0 && q.x >= 0 && q.x <= vw && q.y >= 0 && q.y <= vh), capPx: +Math.abs(B.y - A.y).toFixed(1) });
      }
      window.__camFree(E.x, E.y, E.z, E.pitch, E.yaw);
      return out;
    });
    const bad = report.lookedAt.filter((q) => !q.whole || q.capPx < FLOOR - 0.05);
    const least = report.lookedAt.slice().sort((a, b) => a.capPx - b.capPx)[0];
    check('L2', `every label, looked at, is whole on the screen with capitals ≥ ${FLOOR} px`, bad.length === 0,
      `${report.lookedAt.length} labels · smallest ${least ? `${least.text} ${least.capPx} px` : '—'} · not met: ${bad.map((q) => `${q.text} (${q.capPx} px${q.whole ? '' : ', cut'})`).join(' | ') || 'none'}`);
  }
  // ── the headset: draws settled, the note with a site open, a film playing ──
  if (XR) {
    report.draws.settled = await measure(3);
    await page.evaluate(() => window.__siteViewer.open('2016'));
    await wait(1600);
    await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
    await wait(400);
    report.note = await page.evaluate(NOTE, EYES);
    await shot('05_note', 'a site open (2016) from the seat at rest: the window and its close note, both eyes');
    report.draws.siteOpen = await measure(3);
    const cut = Object.entries(report.note.eyes).flatMap(([e, r]) => r.underWindow.map((o) => `${e}: ${o}`));
    check('N3', 'no cloud label is left half under the open window (each eye): the ones it covers fold', cut.length === 0, cut.join(' | ') || 'none');
    const ov = Object.entries(report.note.eyes).flatMap(([e, r]) => r.overlaps.map((o) => `${e}: ${o}`));
    check('N1', 'the close note is over nothing: not the window\'s title bar, a panel, the CRT\'s glass or a cloud label (each eye)', !!report.note.text && ov.length === 0 && !Object.values(report.note.eyes).some((r) => r.overWindowBody),
      `“${(report.note.text ?? '').slice(0, 40)}…” · ${JSON.stringify(Object.fromEntries(Object.entries(report.note.eyes).map(([k, r]) => [k, { note: r.note, window: r.window, crt: r.crt, overlaps: r.overlaps, overWindow: r.overWindowBody }])))}`);
    // the note goes with its window: a window closed within its 7 s takes the plate down (no plate left standing)
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    await page.evaluate(() => window.__siteViewer.open('1997')); await wait(1200);
    const upWithIt = await page.evaluate(() => !!window.__xrFrame?.hintShown?.());
    await page.evaluate(() => window.__siteViewer.close()); await wait(600);
    const after = await page.evaluate(() => window.__xrFrame?.hintShown?.() ?? null);
    report.noteGoes = { upWithTheWindow: upWithIt, afterClose: after ? after.text : null };
    check('N2', 'the close note goes with its window (closed within its 7 s, the plate is down)', upWithIt && !after, JSON.stringify(report.noteGoes));
    // a film playing (2026's Media tab: its first film, pressed through the window's own review hooks)
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    await page.evaluate(() => window.__siteViewer.bus.openAt('2026', 'media')); await wait(1600);
    const film = await page.evaluate(() => (window.__siteViewer.xr.core.players?.() ?? []).find((p) => p.kind === 'film') ?? null);
    if (film) {
      await page.evaluate((f) => window.__siteViewer.xr.core.scrollToPlayer(f), film.file);
      for (const v of [0.6, -0.6, 0]) { await page.evaluate((vv) => { window.__controller.gamepad.axes = [0, 0, 0, vv]; }, v); await wait(90); }
      await wait(700);
      const h = await page.evaluate((f) => window.__siteViewer.xr.core.mediaHits().find((m) => m.file === f && m.what === 'toggle') ?? null, film.file);
      if (h) {
        await page.evaluate((p) => {
          const app = window.__app, pl = app.root.findByName('xr-frame-site'), hd = app.root.findByName('camera'), V = hd.getPosition().constructor;
          const w = pl.getWorldTransform().transformPoint(new V(p.x / 1024 - 0.5, 0, p.y / 768 - 0.5));
          window.__controller.getDirection = () => w.clone().sub(hd.getPosition()).normalize();
        }, { x: h.sx + h.w / 2, y: h.sy + h.h / 2 });
        await wait(250);
        await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
        await page.evaluate(() => { const hd = window.__app.root.findByName('camera'), V = hd.getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); });
        await wait(2500);
        report.filmState = await page.evaluate(() => window.__siteViewer.xr.core.info().film);
        report.draws.filmPlaying = await measure(4);
      }
    }
    await page.evaluate(() => window.__siteViewer.close()); await wait(400);
    const all = Object.values(report.draws).map((m) => m.drawsPerEye).filter((v) => typeof v === 'number');
    check('F1', 'draws per eye ≤ 75 at the Close: a card up, settled, a site open, a film playing', all.length > 0 && Math.max(...all) <= 75,
      Object.entries(report.draws).map(([k, m]) => `${k} ${m.drawsPerEye} draws, ${m.frameMsMedian} ms median / ${m.frameMsP95} p95`).join(' · ') + ` · film ${JSON.stringify(report.filmState ?? null)}`);
  }
  // ── the people's dots carry no line (the page's own count of what it built) ──
  report.built = await page.evaluate(() => window.__closeBall?.()?.counts ?? null);
  if (report.built) check('G4', 'what the page built: the people\'s dots carry 0 links; only the cool nodes are linked', report.built.peopleLinks === 0, JSON.stringify(report.built));
} catch (e) {
  report.fatal = String(e).slice(0, 500);
  console.error('PROBE', e);
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote ${path.join(PROBES, `s449-${LOOK}${VTAG}-${BUILD}.json`)} · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
