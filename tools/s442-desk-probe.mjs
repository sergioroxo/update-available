#!/usr/bin/env node
/**
 * ⚑ S442 (UiB job 42 Part G) — 2026'S DESK, MEASURED FROM THE SEAT: the headset at the back, a mouse, the lamp back.
 *
 *     node tools/s442-desk-probe.mjs --port 5854 --build before|after [--run seat,change,frame,dusk,press] [--look desktop,phone,xr] [--out <dir>]
 *
 * His words: 28 Nov in the headset, "why is the headset now in front of me and why is there no lamp"; 29 Nov, after the Part A
 * stills, "it removed the mouse and replaced it with the headset and the lamp is still missing".
 *
 *  seat    `?era=4`, Maya's seat, in each look — the computer (1280 × 720 at 2×: stills 2560 × 1440), the phone upright (390 × 844
 *          at 3×, iPhone, its home FOV: stills 1170 × 2532) and the headset (the two-eye session mock of tools/s441-probe.mjs, each
 *          eye 1280 × 1440: stills 2560 × 1440) — in two states: the seat's REST (as the era opens) and ACT I WITH L'S WINDOW OPEN
 *          (`e4Act1`, L's greeting, `l-catchup` drawn). At four pitches: the seat's own (−8°), level (0°), 15° down and 30° down
 *          (the computer and the phone through `__camFree`, the seat's yaw kept; the headset through the head's pose, yaw 0).
 *          Per entity (e_headset, e_headsetStand, e_mouse, e_lampBeacon; e_keyboard and e_monitor for reference): its world box
 *          (from its own mesh instances), its rect on screen (the box's 8 corners projected: worldToScreen on a screen, each eye's
 *          own projViewOffMat in the headset, after xrComfort's `physicalPoint`), the share of that rect inside the view and the
 *          share of its VERTICES inside it, and THE COVER CHECK, two ways: (box) the part of the box NEARER than the monitor's
 *          glass, its rect against the glass's rect — an upper bound only: a lamp's box is mostly air and a glass seen from above
 *          is a keystone, wider at the top than its rect says; (exact, the verdict) every triangle of the prop's own mesh with a
 *          corner nearer than the glass's plane, projected, against the glass's projected quad (the monitor plane
 *          `era3-device-monitor`, with the headset's ×1.2 already in its world transform) and against L's window on it (lScreen
 *          `aiRect`, mapped through the plane as era3Devices' hitPlane maps a press), by separating axes. Also each pair's 3D
 *          overlap (the headset's grown monitor included). A still and the draws at every pose.
 *  change  The era change into 2026 (2016 → 2026 from Vera's chair, `__os.onEraShift('e4')`, as tools/era-change-probe.mjs):
 *          the draws every frame through the flight and morph (`leg` set), the arrival (8 s after landing), and at the desk.
 *  frame   (headset) the frame cost at the desk at rest and at L's window: ms per frame, uploads, draws per eye (S441's method);
 *          then, in the same session, with the lamp and the mouse switched off and on again (what those two props cost). Headless
 *          frame times move with the machine's load: compare a before and an after run made the same way, back to back.
 *  press   (computer, phone) Act III's Join in VR lights the headset; a REAL press (the mouse, or a tap) where its light projects
 *          from the seat — the seat's own look first, then 15° down, then turned 25° and 40° toward it — must put it on.
 *  dusk    (computer) the lamp's light and its bulb's glow at rest, and again once Act II's Second Thoughts ('bot': the dusk's 0.4
 *          step) has had 20 s of the fiction's time (the app's own update loop in 0.1 s frames): both must fall by the same
 *          factor (cluster.ts E4_DUSK, S398) — a measured value, not an assumption.
 *
 * Writes <out>/probes/s442-<run>-<build>.json and the stills to <out>/<build>/<look>/. Needs a Vite dev server on --port.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const BUILD = flag('build', 'after');
const RUNS = flag('run', 'seat,change,frame,dusk').split(',');
const LOOKS = flag('look', 'desktop,phone,xr').split(',');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-29/job42/S442'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
// the change keeps its flight: `descent=0` would turn the era change's own legs off (tools/era-change-probe.mjs)
const URL = (era, legs = false) => `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=${era}&debug=1${legs ? '' : '&descent=0'}&home=0`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 900000, args: ARGS });
const IDS = ['e_headset', 'e_headsetStand', 'e_mouse', 'e_lampBeacon', 'e_keyboard', 'e_monitor', 'era4-visor'];
const PROPS = ['e_headset', 'e_headsetStand', 'e_mouse', 'e_lampBeacon'];
const PITCHES = [['rest', -8], ['level', 0], ['down15', -15], ['down30', -30]];

// ── the session mock: two eyes (tools/s441-probe.mjs `xrTwoEyes`; + the leg logged with each frame's draws) ─────────────────────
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
        if (window.__dcOn && window.__app) {
          const a = window.__app, pl = a.root.findByName('xr-debug')?.render?.meshInstances?.[0];
          const dc = Math.round(a.stats.drawCalls.total / 2) - (pl?.visibleThisFrame ? 1 : 0);
          (window.__dc ??= []).push(dc);
          if (window.__dcLeg) (window.__dcLog ??= []).push({ dc, leg: window.__camPose?.().leg ?? null, t: performance.now() });
        }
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

// ── a page at a seat, in a look ──────────────────────────────────────────────────────────────────────────────────────────────────
async function openPage(look, era = 4, legs = false) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto(URL(era, legs), { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__camPose, { timeout: 240000 });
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
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
async function until(page, src, ms = 60000) { return page.waitForFunction(src, { timeout: ms, polling: 200 }).then(() => true).catch(() => false); }
async function grabEyes(page) { return page.evaluate(() => new Promise((res) => { window.__grab = res; })); }
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
const save = (name, obj) => fs.writeFileSync(path.join(PROBES, name), JSON.stringify(obj, null, 1));

/** the seat's pose (the computer and the phone) or the head's (the headset), at a pitch */
async function pose(page, look, seat, pitch) {
  if (look === 'xr') await page.evaluate((p) => Object.assign(window.__viewer, { yaw: 0, pitch: p }), pitch);
  else await page.evaluate((s, p) => window.__camFree(s.x, s.y, s.z, p, s.yaw), seat, pitch);
  await wait(700);
}

/** in the page: boxes, rects, the cover check, the 3D overlaps */
function measureInPage(ids, props) {
  const app = window.__app, pc = window.pc ?? null;
  const box = (e) => {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], n = 0;
    e.forEach((x) => {
      if (!x.enabled) return;
      for (const mi of (x.render?.meshInstances ?? [])) {
        const a = mi.aabb, c = a.center, h = a.halfExtents; n++;
        mn = [Math.min(mn[0], c.x - h.x), Math.min(mn[1], c.y - h.y), Math.min(mn[2], c.z - h.z)];
        mx = [Math.max(mx[0], c.x + h.x), Math.max(mx[1], c.y + h.y), Math.max(mx[2], c.z + h.z)];
      }
    });
    return n ? { min: mn, max: mx, mis: n } : null;
  };
  const r3 = (v) => v.map((x) => +x.toFixed(3));
  const corners = (b) => { const o = []; for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) o.push([x, y, z]); return o; };
  const xrOn = !!app.xr?.active;
  const cam = app.root.findByName('camera');
  // projectors: one per view (the computer/phone: the canvas; the headset: each eye)
  const views = [];
  if (xrOn) {
    // the room is placed in the headset's space only while it is drawn (xrComfort's stage, prerender → postrender): between
    //   frames every box here is in ROOM coordinates, and each eye's matrix is in the headset's — so a point goes through
    //   xrComfort's own `physicalPoint` first (what frame/xrInput.ts does with a scene point)
    const V = cam.getPosition().constructor, comfort = window.__xrComfort;
    for (const v of app.xr.views.list) {
      const m = v.projViewOffMat.data, vp = v.viewport;
      views.push({ name: v.eye, W: vp.z, H: vp.w, proj: (p0) => {
        const q = comfort.physicalPoint(new V(p0[0], p0[1], p0[2])), p = [q.x, q.y, q.z];
        const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
        if (w <= 1e-6) return null;
        return [(x / w * 0.5 + 0.5) * vp.z, (1 - (y / w * 0.5 + 0.5)) * vp.w];
      } });
    }
  } else {
    const r = app.graphicsDevice.clientRect, V = cam.getPosition().constructor;
    views.push({ name: 'screen', W: r.width, H: r.height, proj: (p) => {
      // behind the eye: no projection (worldToScreen would mirror it)
      const e = cam.getPosition(), f = cam.forward, d = (p[0] - e.x) * f.x + (p[1] - e.y) * f.y + (p[2] - e.z) * f.z;
      if (d <= 1e-4) return null;
      const s = new V(); cam.camera.worldToScreen(new V(p[0], p[1], p[2]), s); return [s.x, s.y];
    } });
  }
  const rectOf = (pts, proj) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = 0;
    for (const p of pts) { const s = proj(p); if (!s) { behind++; continue; } x0 = Math.min(x0, s[0]); y0 = Math.min(y0, s[1]); x1 = Math.max(x1, s[0]); y1 = Math.max(y1, s[1]); }
    return behind === pts.length ? null : { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), behind };
  };
  const area = (r) => (r ? Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0) : 0);
  const inter = (a, b) => (a && b ? { x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) } : null);
  // the glass: the monitor plane's own world transform (its X and Z columns are the glass's width and height)
  const glassE = app.root.findByName('era3-device-monitor');
  const gm = glassE?.getWorldTransform().data;
  const glassAt = (u, v) => [gm[12] + gm[0] * (u - 0.5) + gm[8] * (v - 0.5), gm[13] + gm[1] * (u - 0.5) + gm[9] * (v - 0.5), gm[14] + gm[2] * (u - 0.5) + gm[10] * (v - 0.5)];
  const glass = gm ? [glassAt(0, 0), glassAt(1, 0), glassAt(0, 1), glassAt(1, 1)] : null;
  const glassX = glass ? Math.min(...glass.map((p) => p[0])) : null;   // its plane faces the seat (−x)
  // L's window on the glass (canvas 710 × 384, as hitPlane maps a press), only while it is open
  let lwin = null;
  try {
    const s = window.__os.e4?.browser?.acts?.screen;
    if (s && !s.lFolded && window.__os.e4.browser.step === 'acts') {
      const r = s.aiRect(710, 384);
      if (r && r.w > 0) lwin = { canvas: r, pts: [glassAt(r.x / 710, r.y / 384), glassAt((r.x + r.w) / 710, r.y / 384), glassAt(r.x / 710, (r.y + r.h) / 384), glassAt((r.x + r.w) / 710, (r.y + r.h) / 384)] };
    }
  } catch { /* no acts yet */ }
  // ── THE EXACT COVER CHECK: the prop's own triangles, not its box. A box drawn around a lamp is mostly air, and a rect drawn
  //    around a glass seen 30° from above is wider than the glass (its keystone): either can report a cover that is not there.
  //    Every triangle with a corner NEARER than the glass's plane, projected, tested against the glass's projected quad (and L's
  //    window on it) by separating axes; and the share of the prop's vertices inside the view. ──
  const quadOf = (pts, proj) => { const q = [pts[0], pts[1], pts[3], pts[2]].map(proj); return q.some((x) => !x) ? null : q; };
  const sat = (A, B) => {
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], nx = b[1] - a[1], ny = a[0] - b[0];
      if (Math.abs(nx) + Math.abs(ny) < 1e-9) continue;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const p of A) { const d = p[0] * nx + p[1] * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
      for (const p of B) { const d = p[0] * nx + p[1] * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      if (a1 <= b0 || b1 <= a0) return false;
    }
    return true;
  };
  const meshOf = (e) => {
    const tris = [];
    e.forEach((x) => {
      if (!x.enabled) return;
      for (const mi of (x.render?.meshInstances ?? [])) {
        const pos = [], idx = [], m = mi.node.getWorldTransform(), V = cam.getPosition().constructor;
        const n = mi.mesh.getPositions(pos); if (!n) continue;
        const nIdx = mi.mesh.getIndices(idx);
        const w = []; for (let i = 0; i < n; i++) { const v = m.transformPoint(new V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])); w.push([v.x, v.y, v.z]); }
        const I = nIdx ? idx : w.map((_, i) => i);
        for (let i = 0; i + 2 < I.length; i += 3) tris.push([w[I[i]], w[I[i + 1]], w[I[i + 2]]]);
      }
    });
    return tris;
  };
  const exact = (tris, proj, gQuad, lQuad, W, H) => {
    let cover = 0, coverL = 0, front = 0, vin = 0, vall = 0;
    for (const t of tris) {
      const s = t.map(proj);
      for (const p of s) { if (!p) continue; vall++; if (p[0] >= 0 && p[1] >= 0 && p[0] <= W && p[1] <= H) vin++; }
      if (glassX === null || !t.some((p) => p[0] < glassX) || s.some((p) => !p)) continue;
      front++;
      if (gQuad && sat(s, gQuad)) cover++;
      if (lQuad && sat(s, lQuad)) coverL++;
    }
    return { tris: tris.length, frontTris: front, coverTris: cover, coverLTris: lQuad ? coverL : null, vertsInView: vall ? +(vin / vall).toFixed(3) : 0 };
  };
  const ents = {};
  for (const id of ids) {
    const e = app.root.findByName(id);
    if (!e) { ents[id] = null; continue; }
    const b = box(e), p = e.getPosition();
    ents[id] = { enabled: e.enabled, pos: r3([p.x, p.y, p.z]), box: b ? { min: r3(b.min), max: r3(b.max) } : null };
  }
  // `cam`: the eye, in room coordinates
  const eye = xrOn ? window.__xrComfort.logicalPoint(cam.getPosition()) : cam.getPosition();
  const out = { xr: xrOn, cam: r3([eye.x, eye.y, eye.z]), glass: glass?.map(r3), glassX, lwin: lwin ? { canvas: lwin.canvas, pts: lwin.pts.map(r3) } : null, ents, views: {} };
  const meshes = {};
  for (const id of [...props, 'e_keyboard']) { const e = app.root.findByName(id); meshes[id] = e ? meshOf(e) : null; }
  for (const v of views) {
    const g = glass ? rectOf(glass, v.proj) : null, lw = lwin ? rectOf(lwin.pts, v.proj) : null, vp = { x0: 0, y0: 0, x1: v.W, y1: v.H };
    const gQuad = glass ? quadOf(glass, v.proj) : null, lQuad = lwin ? quadOf(lwin.pts, v.proj) : null;
    const row = { W: v.W, H: v.H, glass: g, lwin: lw, glassQuad: gQuad?.map((p) => p.map(Math.round)), props: {} };
    for (const id of [...props, 'e_keyboard']) {
      const b = ents[id]?.box ? { min: ents[id].box.min, max: ents[id].box.max } : null;
      if (!b) { row.props[id] = null; continue; }
      const r = rectOf(corners(b), v.proj);
      const inView = area(r) ? +(area(inter(r, vp)) / area(r)).toFixed(3) : 0;
      // the cover check: only the part of the box nearer than the glass's plane can cover it
      let cover = null, coverL = null, front = null;
      if (glassX !== null && b.min[0] < glassX) {
        const fb = { min: b.min, max: [Math.min(b.max[0], glassX), b.max[1], b.max[2]] };
        front = rectOf(corners(fb), v.proj);
        cover = area(inter(front, g)); coverL = lw ? area(inter(front, lw)) : null;
      } else cover = 0;
      const behindGlass = g && r ? area(inter(r, g)) : 0;   // the box's rect over the glass's rect at all (behind it: hidden by it)
      const ex = meshes[id]?.length ? exact(meshes[id], v.proj, gQuad, lQuad, v.W, v.H) : null;
      row.props[id] = { rect: r, inView, whole: inView >= 0.999, frontRect: front, coversGlassPx: cover, coversLWindowPx: coverL, rectOverGlassPx: behindGlass, exact: ex };
    }
    out.views[v.name] = row;
  }
  // 3D overlaps between the desk's things (the headset's grown monitor is in its world box)
  const pairs = [['e_headset', 'e_monitor'], ['e_headset', 'e_lampBeacon'], ['e_headset', 'e_keyboard'], ['e_headset', 'e_mouse'], ['e_mouse', 'e_keyboard'], ['e_mouse', 'e_monitor'],
    ['e_lampBeacon', 'e_monitor'], ['e_lampBeacon', 'e_mouse'], ['e_headsetStand', 'e_monitor'], ['e_headsetStand', 'e_lampBeacon']];
  out.overlaps3d = {};
  for (const [a, b] of pairs) {
    const A = ents[a]?.box, B = ents[b]?.box;
    if (!A || !B) { out.overlaps3d[`${a}×${b}`] = null; continue; }
    const d = [0, 1, 2].map((k) => +(Math.min(A.max[k], B.max[k]) - Math.max(A.min[k], B.min[k])).toFixed(3));
    out.overlaps3d[`${a}×${b}`] = { overlap: d.every((x) => x > 0), depth: d };
  }
  return out;
}

const drawsNow = async (page, look) => {
  if (look === 'xr') {
    await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
    await wait(700);
    return page.evaluate(() => { window.__dcOn = false; const d = (window.__dc ?? []).slice(2); return d.length ? Math.max(...d) : null; });
  }
  await wait(300);
  return page.evaluate(() => window.__drawCalls ?? null);
};
const HIT = (id) => `window.__os.e4?.browser?.hits?.some((h) => h.id === '${id}')`;

// ── SEAT ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** a report that keeps the looks an earlier run of the same build wrote (one look at a time is allowed) */
const merged = (name) => {
  const f = path.join(PROBES, name);
  const old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  return { build: BUILD, at: new Date().toISOString(), looks: old?.build === BUILD ? (old.looks ?? {}) : {} };
};
if (RUNS.includes('seat')) {
  const rep = merged(`s442-seat-${BUILD}.json`);
  for (const look of LOOKS) {
    const lr = rep.looks[look] = { states: {} };
    for (const state of ['rest', 'act1']) {
      const { page, errors } = await openPage(look);
      const seat = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, pitch: p.pitch, yaw: p.yaw }; });
      if (state === 'act1') {
        await page.evaluate(() => window.__os.debugJump('e4Act1'));
        const ok = await until(page, HIT('l-catchup'), 60000);
        await wait(1500);
        if (!ok) errors.push('act1: l-catchup never drawn');
      } else await wait(1500);
      const sr = lr.states[state] = { seat, fov: await page.evaluate(() => window.__app.root.findByName('camera').camera.fov), pitches: {} };
      for (const [pname, pitch] of PITCHES) {
        await pose(page, look, seat, pitch);
        const m = await page.evaluate(measureInPage, IDS, PROPS);
        const draws = await drawsNow(page, look);
        const file = path.join(OUT, BUILD, look, `${state}-${pname}_${look}_${BUILD}.png`);
        if (look === 'xr') png(file, await grabEyes(page));
        else { fs.mkdirSync(path.dirname(file), { recursive: true }); await page.screenshot({ path: file }); }
        sr.pitches[pname] = { pitch, draws, still: file, ...m };
        const v = Object.values(m.views);
        const sum = PROPS.map((id) => `${id.replace('e_', '')} ${v.map((x) => x.props[id] ? `${Math.round(x.props[id].inView * 100)}%(v${Math.round((x.props[id].exact?.vertsInView ?? 0) * 100)}%)/box${x.props[id].coversGlassPx}/tri${x.props[id].exact?.coverTris ?? '—'},${x.props[id].exact?.coverLTris ?? '—'}` : '—').join(' ')}`).join(' · ');
        console.log(`${look} ${state} ${pname} (${pitch}°) draws ${draws} · ${sum}`);
      }
      sr.errors = errors.slice(0, 6);
      await page.close();
    }
    save(`s442-seat-${BUILD}.json`, rep);
  }
  // the verdict, per look: each prop whole in view at some pitch; none ever covers the glass or L's window
  rep.verdict = {};
  for (const [look, lr] of Object.entries(rep.looks)) {
    const v = rep.verdict[look] = {};
    for (const id of PROPS) {
      let wholeAt = [], seenAt = [], cover = 0, coverL = 0, boxCover = 0, exists = false;
      for (const [state, sr] of Object.entries(lr.states)) for (const [pname, pr] of Object.entries(sr.pitches)) {
        const per = Object.entries(pr.views).map(([eye, row]) => [eye, row.props[id]]).filter(([, x]) => x);
        if (!per.length) continue; exists = true;
        // the headset: whole in at least one eye; seen: ≥ half of it in at least one eye
        if (per.some(([, x]) => x.whole)) wholeAt.push(`${state}/${pname}`);
        if (per.some(([, x]) => x.inView >= 0.5)) seenAt.push(`${state}/${pname}`);
        // the cover: the exact one (its triangles); the box's own rect test is kept beside it, as an upper bound
        for (const [, x] of per) { cover = Math.max(cover, x.exact?.coverTris ?? 0); coverL = Math.max(coverL, x.exact?.coverLTris ?? 0); boxCover = Math.max(boxCover, x.coversGlassPx ?? 0); }
      }
      v[id] = exists ? { wholeAt, seenAt, maxCoverGlassTris: cover, maxCoverLWindowTris: coverL, maxBoxRectOverGlassPx: boxCover } : null;
    }
  }
  save(`s442-seat-${BUILD}.json`, rep);
  console.log('verdict', JSON.stringify(rep.verdict));
}

// ── CHANGE: the era change into 2026, the arrival, the desk ────────────────────────────────────────────────────────────────────
if (RUNS.includes('change')) {
  const rep = merged(`s442-change-${BUILD}.json`);
  for (const look of LOOKS) {
    const { page, errors } = await openPage(look, 3, true);
    await page.evaluate(() => window.__seatCut?.(90));
    await wait(2500);
    if (look === 'xr') await page.evaluate(() => { window.__dcLog = []; window.__dcLeg = true; window.__dcOn = true; });
    else await page.evaluate(() => { window.__dcLog = []; window.__app.on('frameend', () => { if (window.__dcLeg) window.__dcLog.push({ dc: window.__drawCalls, leg: window.__camPose().leg, t: performance.now() }); }); window.__dcLeg = true; });
    await page.evaluate(() => window.__os.onEraShift('e4'));
    const t0 = Date.now(); let landed = -1, seenLeg = false;
    while ((Date.now() - t0) / 1000 < 120) {
      const p = await page.evaluate(() => { const c = window.__camPose(); return { leg: c.leg, busy: c.xrBusy }; });
      if (p.leg) seenLeg = true;
      const t = (Date.now() - t0) / 1000;
      if (landed < 0 && seenLeg && !p.leg && !p.busy && t > 3) landed = Date.now();
      if (landed >= 0 && Date.now() - landed > 8000) break;
      await wait(250);
    }
    const log = await page.evaluate(() => { window.__dcLeg = false; return window.__dcLog; });
    const tLand = log.findLastIndex((r) => r.leg);
    const during = log.filter((r) => r.leg && r.dc != null).map((r) => r.dc);
    const arrival = log.slice(tLand + 1).filter((r) => r.dc != null).map((r) => r.dc);
    const st = (a) => (a.length ? { frames: a.length, max: Math.max(...a), p95: a.slice().sort((x, y) => x - y)[Math.floor(a.length * 0.95)], median: a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] } : null);
    const legs = [...new Set(log.map((r) => r.leg))];
    const desk = await drawsNow(page, look);
    const era = await page.evaluate(() => window.__os.era ?? null);
    rep.looks[look] = { change: st(during), arrival: st(arrival), desk, legs, era, landedAfterS: landed > 0 ? +((landed - t0) / 1000).toFixed(1) : null, errors: errors.slice(0, 6) };
    console.log(`${look}: change ${JSON.stringify(st(during))} · arrival ${JSON.stringify(st(arrival))} · desk ${desk} · legs ${legs.join(',')} · era ${era}`);
    await page.close();
    save(`s442-change-${BUILD}.json`, rep);
  }
}

// ── FRAME: the headset's frame cost at the desk (S441's method) ─────────────────────────────────────────────────────────────────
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
      uploadsPerFrame: per(M.tex), uploadsPerSecond: +(M.tex / secs).toFixed(2), mbPerFrame: +(M.bytes / n / 1e6).toFixed(3), drawsPerEye: dc.length ? Math.max(...dc) : null };
  }, secs);
}
if (RUNS.includes('frame') && LOOKS.includes('xr')) {
  const rep = { build: BUILD, at: new Date().toISOString(), points: {} };
  for (const state of ['rest', 'act1']) {
    const { page, errors } = await openPage('xr');
    await page.evaluate(GLWRAP);
    if (state === 'act1') { await page.evaluate(() => window.__os.debugJump('e4Act1')); await until(page, HIT('l-catchup'), 60000); await wait(1500); }
    const runs = [];
    for (let i = 0; i < 2; i++) runs.push(await measure(page, 6));
    // the A/B in one session: the lamp and the mouse switched off, then on again (what the two props themselves cost)
    const toggle = (on) => page.evaluate((on) => { for (const id of ['e_lampBeacon', 'e_mouse']) { const e = window.__app.root.findByName(id); if (e) e.enabled = on; } }, on);
    const has = await page.evaluate(() => !!window.__app.root.findByName('e_lampBeacon') || !!window.__app.root.findByName('e_mouse'));
    let without = null, again = null;
    if (has) { await toggle(false); await wait(500); without = await measure(page, 6); await toggle(true); await wait(500); again = await measure(page, 6); }
    rep.points[state] = { runs, withoutLampAndMouse: without, withThemAgain: again, errors: errors.slice(0, 4) };
    for (const m of runs) console.log(`frame ${state}: ${m.fps} fps (headless), median ${m.frameMsMedian} ms, p95 ${m.frameMsP95} ms, ${m.uploadsPerFrame} uploads/frame, draws per eye ${m.drawsPerEye}`);
    for (const [k, m] of [['without lamp+mouse', without], ['with them again', again]]) if (m) console.log(`frame ${state} ${k}: median ${m.frameMsMedian} ms, p95 ${m.frameMsP95} ms, draws per eye ${m.drawsPerEye}`);
    await page.close();
  }
  save(`s442-frame-${BUILD}.json`, rep);
}

// ── DUSK: the lamp's light and its bulb, before and while the assistant talks ───────────────────────────────────────────────────
if (RUNS.includes('dusk')) {
  const { page, errors } = await openPage('desktop');
  const read = () => page.evaluate(() => {
    const app = window.__app, L = app.root.findByName('light-lamp'), p = L?.getPosition();
    const b = app.root.findByName('e_lampBeacon'), glow = [];
    b?.forEach((x) => { for (const mi of (x.render?.meshInstances ?? [])) { const m = mi.material; if (m?.emissive && (m.emissive.r || m.emissive.g || m.emissive.b)) glow.push({ mat: m.name, emissive: [m.emissive.r, m.emissive.g, m.emissive.b].map((v) => +v.toFixed(4)) }); } });
    const beats = window.__ledger?.()?.e4Beats ?? null;
    return { lampIntensity: L?.light ? +L.light.intensity.toFixed(4) : null, lampPos: p ? [p.x, p.y, p.z].map((v) => +v.toFixed(3)) : null, bulb: glow, beacon: !!b, beats };
  });
  const rest = await read();
  await page.evaluate(() => window.__os.debugJump('e4Act2Review'));
  await ff(page, 20); await wait(500);
  const talk = await read();
  const ratio = (a, b) => (a && b ? +(b / a).toFixed(3) : null);
  const bulbRatio = rest.bulb.length && talk.bulb.length ? ratio(rest.bulb[0].emissive.reduce((s, x) => s + x, 0), talk.bulb[0].emissive.reduce((s, x) => s + x, 0)) : null;
  const rep = { build: BUILD, rest, talk, lampRatio: ratio(rest.lampIntensity, talk.lampIntensity), bulbRatio, errors: errors.slice(0, 4) };
  console.log(`dusk: lamp ${rest.lampIntensity} → ${talk.lampIntensity} (×${rep.lampRatio}) · bulb ×${bulbRatio} · lamp light at ${JSON.stringify(rest.lampPos)} · beats ${JSON.stringify(talk.beats)}`);
  save(`s442-dusk-${BUILD}.json`, rep);
  await page.close();
}

// ── PRESS: the lit headset is pressable from the seat (Act III's Join in VR; a real press where the visitor sees it) ────────────
if (RUNS.includes('press')) {
  const rep = merged(`s442-press-${BUILD}.json`);
  for (const look of LOOKS.filter((l) => l !== 'xr')) {
    const { page, errors } = await openPage(look);
    const seat = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, pitch: p.pitch, yaw: p.yaw }; });
    const pressId = (id) => page.evaluate((id) => { const b = window.__os.e4.browser; const h = b.hits.find((r) => r.id === id); return h ? window.__os.e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2) : false; }, id);
    const chips = () => page.evaluate(() => window.__os.e4.browser.acts.screen.chips.map((c) => c.id));
    await page.evaluate(() => window.__os.debugJump('e4Act2Answer'));
    await until(page, HIT('a2-answer'), 90000); await pressId('a2-answer');
    let ok = false; for (let i = 0; i < 300 && !ok; i++) { ok = (await chips()).includes('a3-vr'); if (!ok) await wait(300); }
    await pressId('a3-vr');
    const lit = await until(page, '!!window.__os.e4.deviceReady', 20000);
    const lr = rep.looks[look] = { lit, tries: [], errors };
    // where the visitor sees its light: the seat's own view first, then 15° down, then turned toward it (a phone is turned)
    for (const [name, pitch, dyaw] of [['rest', -8, 0], ['down15', -15, 0], ['turned', -15, 25], ['turned-more', -20, 40]]) {
      await pose(page, look, { ...seat, yaw: seat.yaw + dyaw }, pitch);
      const pt = await page.evaluate(() => {
        const app = window.__app, cam = app.root.findByName('camera'), v = app.root.findByName('era4-visor'), r = app.graphicsDevice.clientRect;
        if (!v?.enabled) return { enabled: false };
        const s = cam.camera.worldToScreen(v.getPosition(), new (v.getPosition().constructor)());
        return { enabled: true, x: Math.round(s.x), y: Math.round(s.y), W: r.width, H: r.height, on: s.x > 8 && s.y > 8 && s.x < r.width - 8 && s.y < r.height - 8 };
      });
      const tryRow = { name, pitch, yawOffset: dyaw, ...pt, worn: false };
      if (pt.on) {
        if (look === 'phone') await page.touchscreen.tap(pt.x, pt.y);
        else { await page.mouse.move(pt.x, pt.y); await page.mouse.down(); await wait(70); await page.mouse.up(); }
        tryRow.worn = await until(page, '!!(window.__os.e4.worn || window.__os.e4.pinned)', 4000);
        const file = path.join(OUT, BUILD, look, `press-${name}_${look}_${BUILD}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true }); await page.screenshot({ path: file }); tryRow.still = file;
      }
      lr.tries.push(tryRow);
      console.log(`press ${look} ${name} (pitch ${pitch}, yaw +${dyaw}): ${JSON.stringify(tryRow)}`);
      if (tryRow.worn) break;
    }
    lr.pressedAt = lr.tries.find((t) => t.worn)?.name ?? null;
    await page.close();
  }
  save(`s442-press-${BUILD}.json`, rep);
}

await browser.close();
