#!/usr/bin/env node
/**
 * ⚑ S451 (UiB job 43 Part B2 point 9; his "Yes, build it" to sketch 16, 1 Dec) — THE POINTING SKY, PROVED WITH EACH LOOK'S OWN INPUT.
 *
 *     node tools/s451-probe.mjs --port 5858 --look desktop|phone|xr [--out <dir>] [--sub stills] [--stills] [--video]
 *          [--timing-only] [--baseline <timing json>] [--tag <name>]
 *
 * One page per look, `?era=4`, the Close asked for from Maya's room (`__enterClose`). The fiction is stepped by hand while it
 * leads in (0.1 s a step) and runs on the engine's own clock from the cards on.
 *   TIMING · the Close's stages from `__enterClose` to its first card, in seconds of the fiction (`--timing-only` writes just that,
 *            so the same run can be made on the build before S450 — 81eeaad1 — and passed back as `--baseline`): no `draw` stage, and
 *            the cards come when they came before S450 (each stage's start within 0.15 s). ⚑ S452: the way in is one move now (his
 *            2 Dec), so the lead and every gap after the lines are compared with the baseline, the way in with its own seconds and the
 *            lines with their 13.4 s (no camera move in them); under reduced motion every stage's start as before.
 *   CARD-WORDS · while a card is up no word of the sky shows, and pointing reveals nothing (S450e).
 *   REST · the view the Close leaves the visitor on after the last card, unmoved (a still); then THE SKY REACHED WITH REAL INPUT: on a
 *            computer a mouse drag, on a phone a finger's drag, in a headset the head at rest — and how far (degrees, px).
 *   POINTED STATES · nothing, each year, one named star a year, the title, the Lexicon — each pointed with the look's own input (the
 *            mouse moved there; a finger's tap; the controller's ray turned to it, no trigger). In each:
 *     WHAT     the pointed thing, and the names shown (a year: its list; a star: its name; else none);
 *     LINES    LINES-OFF-WORDS: no line's (or dot's) pixels inside any word showing — each word's box photographed with the sky's
 *              lines (and dots) shown and hidden, the same within 4 of 255 (the title's box with the lines only hidden: its own cells
 *              are dots);
 *     OVERLAP  no two words showing meet;
 *     KEEP     a list's rows clear of the panels, the CRT, the Lexicon's title and the title on top (their boxes on the screen / each eye);
 *     SIZE     capitals ≥ 14 px (computer), ≥ 12 px (phone), ≥ 1.0° (headset);
 *     WHOLE    every word showing whole in the view (both eyes, the head level);
 *     QUIET    nothing opened, no page, no camera moved by the pointing.
 *   PRESS · a press opens the Lexicon (a click; the trigger; a phone's second tap) and a year's site (the same, on its name).
 *   DRAWS · (headset) draws per eye ≤ 75: calm, a year pointed, the Lexicon's focus, a card up, a site open.
 *   JUMP · a fresh page, the map's jump to the Close: the sky there, pointing works.
 *   ARROW · (screens) the arrow only at the sky's rest; one press to the CRT; its Open works; the sky one drag up (one drag only).
 *   CRT · (his 2 Dec: "I prefer the Right one … tilt it backwards") after the arrow, or at the headset's rest: CRT-WHOLE the whole
 *         monitor in the frame (screens); CRT-CLEAR over no panel; OPEN-ON-GLASS the press's Open where the glass draws it (in the
 *         glass's plane, within 1 cm); CRT-TOP the case's top turned toward the eye (screens ≥ 9.5°; the headset reported);
 *         CRT-FIT the leaning case over its foot and the table, the neck into the case; CRT-TEXT the
 *         glass's smallest capitals, measured (a floor reported, not chased). --quick: the rest, the arrow and these only.
 *   STILLS · (--stills) each state, beside the matching still of sketch 16 (16a–16f); the rest view unmoved, beside S450's.
 *   VIDEO · (--video, a computer) about 25 s of pointing with the mouse: nothing, 1997, a star, 2016, 2026, the title, the Lexicon.
 * Writes <out>/probes/s451-<look>[-tag].json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const has = (n) => argv.includes(`--${n}`);
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S451'));
const SUB = flag('sub', 'stills');
const TAG = flag('tag', '');
const SKETCH = flag('sketch', '/Users/sergiogalvaoroxo/update-available-reinterp/research/article-images-2026-11-30/close-network');
const OLD_REST = flag('old-rest', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S450/after-h');
const SHOTS = path.join(OUT, SUB, LOOK);
const PROBES = path.join(OUT, 'probes');
const XR = LOOK === 'xr', PHONE = LOOK === 'phone', QUICK = has('quick');
fs.mkdirSync(PROBES, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const EYES = { outer: 52, inner: 42, up: 47, down: 52, ipd: 0.064 };
const report = { look: LOOK, at: new Date().toISOString(), checks: [], shots: [], states: [] };
const OUTFILE = path.join(PROBES, `s451-${LOOK}${TAG ? '-' + TAG : ''}.json`);
const save = () => fs.writeFileSync(OUTFILE, JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s450-probe.mjs, tools/s437-frame-probe.mjs `xrTwoEyes`) ──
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
  if (PHONE) { const [vw, vh] = (flag('viewport', '') || '390x844').split('x').map(Number); await page.emulate({ userAgent: IPHONE_UA, viewport: { width: vw, height: vh, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } }); }
  else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
  else if (flag('viewport', '')) { const [vw, vh] = flag('viewport', '').split('x').map(Number); await page.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: has('video') ? 1 : 2 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__enterClose && window.__gameMenuBus, { timeout: 240000 });
  // (the page's own furniture hidden, as the other probes do; the Close's card is shown for its still and its measures)
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; } [data-close-arrow] { visibility: visible !important; }' });
  await wait(4000);
  for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (XR) {
    await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
    await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
    await page.evaluate(() => {
      Object.assign(window.__viewer, { yaw: 0, pitch: 0 });
      const app = window.__app;
      app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
      // a controller in the hand, its ray pointing down out of the stills until it is turned to something
      const h = app.root.findByName('camera'), V = h.getPosition().constructor;
      // (held in the right hand, as a controller is: 18 cm right of the head, 35 cm under it, 25 cm before it)
      const hand = () => h.getPosition().clone().add(h.right.clone().mulScalar(0.18)).add(h.up.clone().mulScalar(-0.35)).add(h.forward.clone().mulScalar(0.25));
      window.__hand = hand;
      const src = { targetRayMode: 'tracked-pointer', getOrigin: () => hand(), getDirection: () => new V(0, -1, 0), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
      window.__controller = src; app.xr.input.fire('add', src);
    });
    await wait(1500);
  }
  return page;
}
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

// ── ⚑ S451 (his 2 Dec, the tilt) — page-side: the Close's CRT as each eye / the screen sees it: whole in the view or not (every
//   corner: case, tube, neck, foot), over any panel or not (its outline against each panel's quad), its Open where the glass draws
//   it, how it stands on its foot, and how square its glass faces the eye ──────────────────────────────────────────────────────
const CRTGEO = (E) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, cmf = window.__xrComfort, rad = Math.PI / 180;
  const cv = app.graphicsDevice.canvas, cw = cv.clientWidth, ch = cv.clientHeight;
  const G = window.__closeCrtGlass?.(); if (!G || !G.points?.length) return null;
  const phys = (w) => (xr ? cmf.physicalPoint(w.clone()) : w);
  const views = xr ? [-1, 1].map((side) => {
    const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2));
    const Lt = side < 0 ? E.outer : E.inner, Rt = side < 0 ? E.inner : E.outer;
    return { name: side < 0 ? 'left' : 'right', eye: p, lim: [-Math.tan(Lt * rad), Math.tan(Rt * rad), -Math.tan(E.up * rad), Math.tan(E.down * rad)], unit: 'tan',
      proj: (w) => { const d = phys(w).sub(p), z = d.dot(head.forward); return z > 0.01 ? [d.dot(head.right) / z, -d.dot(head.up) / z] : null; } };
  }) : [{ name: 'screen', eye: head.getPosition().clone(), lim: [0, cw, 0, ch], unit: 'px', proj: (w) => { const q = head.camera.worldToScreen(w); return q.z > 0 ? [q.x, q.y] : null; } }];
  const hull2 = (P) => {   // the convex outline (monotone chain)
    const q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of q.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const satN = (A, B) => {   // two convex outlines meet unless an edge of one separates them
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], nx = q[1] - p[1], ny = p[0] - q[0];
      const pa = A.map((v) => v[0] * nx + v[1] * ny), pb = B.map((v) => v[0] * nx + v[1] * ny);
      if (Math.max(...pa) <= Math.min(...pb) || Math.max(...pb) <= Math.min(...pa)) return false;
    }
    return true;
  };
  const pts = G.points.map((q) => new V(q[0], q[1], q[2]));
  const panels = (window.__closePanels?.() ?? []).filter((p) => !p.hidden && !p.machine);
  const per = views.map((v) => {
    const P = pts.map((w) => v.proj(w));
    if (P.some((x) => !x)) return { name: v.name, whole: false, behind: true };
    const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]);
    const box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const margin = Math.min(box[0] - v.lim[0], v.lim[1] - box[1], box[2] - v.lim[2], v.lim[3] - box[3]);
    const outline = hull2(P);
    const over = [];
    let panelFoot = null;
    for (const pn of panels) {
      const Q = pn.corners.map((c) => v.proj(new V(c[0], c[1], c[2])));
      if (Q.some((x) => !x)) continue;
      if (satN(outline, Q)) over.push(`panel ${pn.era}`);
      // (where the panels' lower edge stands over the machine, as this view sees it: its lowest corner within the machine's width)
      for (const q of Q) if (q[0] >= box[0] && q[0] <= box[1]) panelFoot = panelFoot === null ? q[1] : Math.max(panelFoot, q[1]);
    }
    return { name: v.name, whole: margin >= 0, margin: +margin.toFixed(v.unit === 'px' ? 1 : 4), unit: v.unit, box: box.map((x) => +x.toFixed(v.unit === 'px' ? 1 : 4)),
      over, gapToPanels: panelFoot === null ? null : +(box[2] - panelFoot).toFixed(v.unit === 'px' ? 1 : 4) };
  });
  // the Open as the press sees it (the machine's frame) and as the glass draws it (its corners and the button's rect on the canvas)
  const m = (window.__closePanels?.() ?? []).find((p) => p.machine);
  let openGap = null;
  if (m?.button && G.buttonPx) {
    const C = G.corners.map((c) => new V(c[0], c[1], c[2]));
    const r = new V(...m.corners[1]).sub(new V(...m.corners[0])).normalize(), u = new V(...m.corners[0]).sub(new V(...m.corners[3])).normalize();
    const by_ = (k) => C.slice().sort((a, b) => k(a) - k(b))[0];
    const tl = by_((c) => c.dot(r) - c.dot(u)), tr = by_((c) => -(c.dot(r) + c.dot(u))), bl = by_((c) => c.dot(r) + c.dot(u));
    const bx = (G.buttonPx.x + G.buttonPx.w / 2) / G.glassPx[0], by = (G.buttonPx.y + G.buttonPx.h / 2) / G.glassPx[1];
    const drawn = tl.clone().add(tr.clone().sub(tl).mulScalar(bx)).add(bl.clone().sub(tl).mulScalar(by));
    // (in the glass's plane: the press's plane is the case's face, a little before the glass, so its distance along the normal is
    //  the bezel's depth, not a miss)
    const d = drawn.sub(new V(m.button.x, m.button.y, m.button.z));
    openGap = +Math.hypot(d.dot(r), d.dot(u)).toFixed(4);
  }
  // the glass's normal against the line to the eye (0°: it faces the eye square)
  const C = G.corners.map((c) => phys(new V(c[0], c[1], c[2])));
  const n = new V().cross(C[1].clone().sub(C[0]), C[3].clone().sub(C[0])).normalize();
  const mid = C.reduce((a, c) => a.add(c), new V(0, 0, 0)).mulScalar(0.25);
  const toEye = views[0].eye.clone().add(views[views.length - 1].eye).mulScalar(0.5).sub(mid).normalize();
  const faceDeg = +(Math.acos(Math.min(1, Math.abs(n.dot(toEye)))) / rad).toFixed(1);
  // the case's top: how far it turns toward the eye (0°: edge-on; under 0: seen from below its own plane, the top hidden)
  let topDeg = null;
  if (G.top) {
    const tc = phys(new V(...G.top.c)), tn = phys(new V(...G.top.c).add(new V(...G.top.n))).sub(tc).normalize();
    const eye = views[0].eye.clone().add(views[views.length - 1].eye).mulScalar(0.5);
    topDeg = +(Math.asin(Math.max(-1, Math.min(1, tn.dot(eye.sub(tc).normalize())))) / rad).toFixed(1);
  }
  return { per, openGap, fit: G.fit, tiltDeg: G.tiltDeg, faceDeg, topDeg };
};

// ── page-side: the state of the sky as each eye / the screen sees it ─────────────────────────────────────────────────────────
const STATE = (E) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, cmf = window.__xrComfort, rad = Math.PI / 180;
  const cv = app.graphicsDevice.canvas, cw = cv.clientWidth, ch = cv.clientHeight, dpr = window.devicePixelRatio || 1;
  const phys = (w) => (xr ? cmf.physicalPoint(w.clone()) : w);
  const views = xr ? [-1, 1].map((side) => {
    const p = head.getPosition().clone().add(head.right.clone().mulScalar(side * E.ipd / 2));
    const Lt = side < 0 ? E.outer : E.inner, Rt = side < 0 ? E.inner : E.outer;
    const tl = Math.tan(Lt * rad), tr = Math.tan(Rt * rad), tu = Math.tan(E.up * rad), td = Math.tan(E.down * rad);
    return { name: side < 0 ? 'left' : 'right', lim: [-tl, tr, -tu, td],
      proj: (w) => { const d = phys(w).sub(p), z = d.dot(head.forward); return z > 0.01 ? [d.dot(head.right) / z, -d.dot(head.up) / z] : null; },
      // (a tangent box → the two-eye picture's pixels: 2560 × 1440, the left eye on the left)
      px: (x, y) => [(side < 0 ? 0 : 1280) + (x + tl) / (tl + tr) * 1280, (y + tu) / (tu + td) * 1440] };
  }) : [{ name: 'screen', lim: [0, cw, 0, ch], proj: (w) => { const s = head.camera.worldToScreen(w); return s.z > 0 ? [s.x, s.y] : null; }, px: (x, y) => [x * dpr, y * dpr] }];
  const boxOf = (c, r, u, hw, hh, v) => {
    const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v.proj(c.clone().add(r.clone().mulScalar(hw * a)).add(u.clone().mulScalar(hh * b))));
    if (cs.some((x) => !x)) return null;
    return { x0: Math.min(...cs.map((p) => p[0])), x1: Math.max(...cs.map((p) => p[0])), y0: Math.min(...cs.map((p) => p[1])), y1: Math.max(...cs.map((p) => p[1])) };
  };
  // (two quads as the eye sees them meet only if no edge of either separates them — a word facing the eye off to the side is a
  //  trapezoid on the screen, and its box would claim more than it covers)
  const polyOf = (c, r, u, hw, hh, v) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v.proj(c.clone().add(r.clone().mulScalar(hw * a)).add(u.clone().mulScalar(hh * b))));
  const sat = (A, B, eps) => {
    if (!A || !B || A.some((x) => !x) || B.some((x) => !x)) return false;
    for (const P of [A, B]) for (let i = 0; i < 4; i++) {
      const p = P[i], q = P[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0], len = Math.hypot(nx, ny) || 1;
      const pa = A.map((v) => (v[0] * nx + v[1] * ny) / len), pb = B.map((v) => (v[0] * nx + v[1] * ny) / len);
      if (Math.max(...pa) - eps <= Math.min(...pb) || Math.max(...pb) - eps <= Math.min(...pa)) return false;
    }
    return true;
  };
  const labels = window.__closeLabels();
  const shown = labels.filter((w) => w.shown);
  const words = shown.map((w) => {
    const c = new V(w.x, w.y, w.z), r = new V(w.right.x, w.right.y, w.right.z), u = new V(w.up.x, w.up.y, w.up.z);
    const per = views.map((v) => {
      const b = boxOf(c, r, u, w.hw, w.hh, v);
      // a capital: the word's height over its rows, its capitals `capFrac` of a row (the title on top: a letter is 5 of its 12 cells)
      const top = v.proj(c.clone().add(u.clone().mulScalar(w.hh))), bot = v.proj(c.clone().add(u.clone().mulScalar(-w.hh)));
      const rows = w.kind === 'project' ? 12 / 5 : w.rows;
      const capK = w.kind === 'project' ? 1 : w.capFrac;
      const cap = top && bot ? (xr ? Math.abs(Math.atan(top[1]) - Math.atan(bot[1])) / rad / rows * capK : Math.abs(top[1] - bot[1]) / rows * capK) : null;
      const whole = !!b && b.x0 >= v.lim[0] && b.x1 <= v.lim[1] && b.y0 >= v.lim[2] && b.y1 <= v.lim[3];
      const pxBox = b ? (() => { const a = v.px(b.x0, b.y0), z = v.px(b.x1, b.y1); return [a[0], a[1], z[0], z[1]]; })() : null;
      return { view: v.name, box: b, poly: polyOf(c, r, u, w.hw, w.hh, v), cap: cap === null ? null : +cap.toFixed(xr ? 3 : 1), whole, px: pxBox };
    });
    return { slot: w.i, kind: w.kind, text: w.text, rows: w.rows, per: per.map((p) => p) };
  });
  const overlaps = [];
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) for (let k = 0; k < views.length; k++) {
    const eps = xr ? 0.0005 : 0.5;
    if (sat(words[i].per[k].poly, words[j].per[k].poly, eps)) overlaps.push(`${views[k].name}: ${words[i].text} × ${words[j].text}`);
  }
  // the keep: the panels and the CRT (their corners), as each view sees them; a list's rows never on them
  const panels = (window.__closePanels?.() ?? []).filter((p) => !p.hidden);
  const keepPolys = views.map((v) => panels.map((p) => {
    const cs = p.corners.map((q) => v.proj(new V(q[0], q[1], q[2])));
    return cs.some((x) => !x) ? null : { what: p.machine ? 'the CRT' : `panel ${p.era}`, poly: cs };
  }).filter(Boolean));
  const keepHits = [];
  const eps0 = xr ? 0 : 0;
  for (const w of words.filter((q) => q.kind === 'name')) for (let k = 0; k < views.length; k++) {
    for (const kb of keepPolys[k]) if (sat(w.per[k].poly, kb.poly, eps0)) keepHits.push(`${views[k].name}: ${w.text} on ${kb.what}`);
    for (const o of words.filter((q) => q.kind === 'title' || q.kind === 'project')) if (sat(w.per[k].poly, o.per[k].poly, eps0)) keepHits.push(`${views[k].name}: ${w.text} on ${o.kind === 'title' ? 'the Lexicon\'s title' : 'the title'}`);
  }
  const st = window.__closeState(), T = window.__closeTargets?.();
  const pose = xr ? null : window.__camPose();
  return { pointed: T?.pointed ?? null, pointK: T?.pointK ?? 0, focus: T?.focus ?? 0, page: st.page, stage: st.stage,
    names: words.filter((w) => w.kind === 'name').map((w) => w.text), words, overlaps, keepHits,
    pose: pose ? { yaw: +pose.yaw.toFixed(2), pitch: +pose.pitch.toFixed(2) } : null };
};

try {
  const page = await openPage();
  if (XR) await page.evaluate(() => { window.__dc = []; window.__dcOn = true; });
  // ── TIMING: the Close's stages, from its start to the first card, in seconds of the fiction (0.1 s a step) ──
  await page.evaluate(() => { window.__app.timeScale = 0; });
  await page.evaluate(() => window.__enterClose());
  const timed = await page.evaluate(() => {
    const a = window.__app, out = []; let last = null, lineSteps = 0, lineMoved = 0;
    for (let i = 0; i < 6000; i++) {
      const s = window.__closeState().stage;
      if (s !== last) { out.push({ stage: s, t: +(i * 0.1).toFixed(1) }); last = s; }
      if (s === 'line') { lineSteps++; if (window.__camPose().driven) lineMoved++; }
      if (s === 'message') break;
      a.update(0.1);
    }
    return { out, lineSteps, lineMoved, way: window.__closeState().way ?? null, reduced: document.documentElement.dataset.reducedMotion === '1' };
  });
  const timing = timed.out;
  report.timing = timing;
  report.timingLine = { steps: timed.lineSteps, cameraMovingSteps: timed.lineMoved, way: timed.way };
  console.log('timing', JSON.stringify(timing), JSON.stringify(report.timingLine));
  if (has('timing-only')) { save(); throw Object.assign(new Error('timing-only'), { quiet: true }); }
  const base = flag('baseline', '');
  if (base && fs.existsSync(base)) {
    // ⚑ S452 (UiB job 43 B3; his 2 Dec: "I still dont want any fades, not jump cuts. lets just make the leving maya desk at 24 seconds")
    //   — the way in is ONE move now, in every look at the normal motion setting: `travel` lasts the way's own seconds (36 s, the page's
    //   `__closeState().way`; it was 26 s of crossing), it lands facing the CRT, so `line` holds no camera move and lasts the lines' own
    //   time, 13.4 s (`--line-seconds`: the headset's `line` at 81eeaad1, 40.6 → 54.0, where the camera never moved; on a screen it was
    //   28.7 s with the 15.3 s turn to the CRT, gone). The lead and every gap after the lines are as at 81eeaad1 (within 0.15 s). So in
    //   every look the later stages begin earlier, by design; under reduced motion (unchanged, his "We can keep the jumps for the
    //   Less-motion setting") pass the baseline of that setting and every stage is compared as before.
    const B = JSON.parse(fs.readFileSync(base, 'utf8')).timing ?? [];
    const tOf = (L, s) => L.find((x) => x.stage === s)?.t ?? null;
    const gap = (L, s0, s1) => (tOf(L, s0) !== null && tOf(L, s1) !== null ? +(tOf(L, s1) - tOf(L, s0)).toFixed(1) : null);
    const LINE_SECONDS = Number(flag('line-seconds', '13.4'));
    const rows = timed.way && !timed.reduced ? [
      { what: 'the lead (lead → travel)', before: gap(B, 'lead', 'travel'), now: gap(timing, 'lead', 'travel'), want: gap(B, 'lead', 'travel') },
      { what: 'the way in (travel → line)', before: gap(B, 'travel', 'line'), now: gap(timing, 'travel', 'line'), want: timed.way.seconds },
      { what: 'the lines (line → lookUp)', before: gap(B, 'line', 'lookUp'), now: gap(timing, 'line', 'lookUp'), want: LINE_SECONDS },
      ...[['lookUp', 'hold'], ['hold', 'descend'], ['descend', 'message']].map(([s0, s1]) => ({ what: `${s0} → ${s1}`, before: gap(B, s0, s1), now: gap(timing, s0, s1), want: gap(B, s0, s1) }))
    ] : B.map((b) => ({ what: `${b.stage} starts`, before: b.t, now: tOf(timing, b.stage), want: b.t }));
    report.timingVs = rows;
    const ok = !timing.some((x) => x.stage === 'draw') && rows.every((x) => x.now !== null && x.want !== null && Math.abs(x.now - x.want) <= 0.15)
      && (!timed.way || timed.reduced || timed.lineMoved === 0);
    check('TIMING', timed.way && !timed.reduced
      ? 'the Close since S452: no `draw` stage; the lead and each gap after the lines as at 81eeaad1, the way in its own seconds, the lines 13.4 s with no camera move (within 0.15 s)'
      : 'the Close as before S450: no `draw` stage, and each stage (the cards too) starts when it did at the baseline (within 0.15 s)', ok,
      rows.map((x) => `${x.what} ${x.before}→${x.now} s (want ${x.want})`).join(' · ') + (timed.way ? ` · camera moving in line: ${timed.lineMoved} of ${timed.lineSteps} steps` : ''));
  } else check('TIMING', 'no `draw` stage: the cards wait for no drawing', !timing.some((x) => x.stage === 'draw') && timing.some((x) => x.stage === 'message'), timing.map((x) => `${x.stage} ${x.t}`).join(' · '));

  // ── the cards: no word of the sky shows while one is up, and pointing reveals nothing ──
  await page.evaluate(() => { window.__app.timeScale = 1; });
  const shot = async (name, note) => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const file = path.join(SHOTS, `${name}.png`);
    if (XR) png(file, await page.evaluate(() => new Promise((res) => { window.__grab = res; })));
    else { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: file }); }
    report.shots.push({ name, file, note });
    return file;
  };
  const beside = async (file, other, name, label) => {
    if (!other || !fs.existsSync(other)) return;
    const pg = await browser.newPage();
    const a = `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`, b = `data:image/png;base64,${fs.readFileSync(other).toString('base64')}`;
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
    png(path.join(SHOTS, `${name}_${label}.png`), url);
  };
  const grab = async () => (XR ? page.evaluate(() => new Promise((res) => { window.__grab = res; })) : 'data:image/png;base64,' + (await page.screenshot({ encoding: 'base64' })));
  const press = async (x = 0.5, y = 0.62) => {
    if (XR) { await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller)); return; }
    const v = page.viewport();
    if (PHONE) await page.touchscreen.tap(Math.round(v.width * x), Math.round(v.height * y));
    else await page.mouse.click(Math.round(v.width * x), Math.round(v.height * y));
  };
  report.cardWords = { samples: 0, shown: [], pointedDuringCard: [] };
  let cards = 0;
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => ({ stage: window.__closeState().stage, card: window.__closeCard?.i ?? -1 }));
    if (st.stage !== 'message') break;
    await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
    await wait(900);
    const s = await page.evaluate(STATE, EYES);
    report.cardWords.samples++;
    if (await page.evaluate(() => !!window.__closeArrow?.shown)) (report.arrowDuringCard ??= []).push(st.card);
    if (s.words.length) report.cardWords.shown.push(`card ${st.card}: ${s.words.map((w) => w.text).join(', ')}`);
    // pointing while a card is up (the computer's mouse, the headset's ray, toward 1997's hub): nothing is revealed
    if (!PHONE) {
      await page.evaluate((xr) => {
        const T = window.__closeTargets(); const hub = T?.points.find((q) => q.kind === 'hub' && q.year === 0); if (!hub) return;
        const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor;
        if (xr) { const tgt = window.__xrComfort.physicalPoint(new V(hub.at.x, hub.at.y, hub.at.z)); window.__controller.getDirection = () => tgt.clone().sub(window.__hand()).normalize(); }
        else window.__s451HoverAt = head.camera.worldToScreen(new V(hub.at.x, hub.at.y, hub.at.z));
      }, XR);
      if (!XR) { const at = await page.evaluate(() => window.__s451HoverAt); if (at && at.z > 0) await page.mouse.move(Math.round(at.x), Math.round(at.y)); }
      await wait(500);
      const p = await page.evaluate(() => window.__closeTargets()?.pointed ?? null);
      if (p) report.cardWords.pointedDuringCard.push(`card ${st.card}: ${p.kind} ${p.year}`);
      if (XR) await page.evaluate(() => { const h = window.__app.root.findByName('camera'), V = h.getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); });
    }
    if (st.card === 0 && has('stills')) await shot('00_card_up', 'the first card up: the sky\'s words aside');
    if (XR && st.card === 0) report.draws = { cardUp: await (async () => { await page.evaluate(() => { window.__cbMs = []; window.__dc = []; }); await wait(2500);
      return page.evaluate(() => { const dc = (window.__dc ?? []).slice(2); return { drawsPerEye: dc.length ? Math.max(...dc) : null }; }); })() };
    await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
    await press(); cards++; await wait(700);
  }
  check('CARD-WORDS', 'while a card is up no word of the sky shows, and pointing at the sky reveals nothing', report.cardWords.samples > 0 && !report.cardWords.shown.length && !report.cardWords.pointedDuringCard.length,
    `${cards} cards · ${report.cardWords.shown.length} with words · ${report.cardWords.pointedDuringCard.length} pointed${PHONE ? ' (a phone points by its taps, which turn the cards)' : ''}`);

  // ── ⚑ S451 (his "Yes, with an arrow", 2 Dec: option B) — THE REST: on a screen the view stays on the sky after the last card, the
  //   arrow down to the machine at its bottom; in a headset the CRT is in view under the panels as before ──
  for (let i = 0; i < 120; i++) { const s = await page.evaluate(() => ({ st: window.__closeState().stage, d: window.__camPose().driven, ended: window.__closeState().ended, atSky: window.__closeState().atSky })); if (!s.st && !s.d && (XR ? s.ended : s.atSky)) break; await wait(500); }
  await wait(1200);
  if (XR) await page.evaluate(() => { const h = window.__app.root.findByName('camera'), V = h.getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); });
  if (!XR && !PHONE) await page.mouse.move(5, 5);
  const rest = await page.evaluate(STATE, EYES);
  const wholeSky = (s) => ['1997', '2003', '2016', '2026'].every((t) => s.words.find((w) => w.text === t)?.per.every((p) => p.whole)) && !!s.words.find((w) => w.kind === 'project')?.per.every((p) => p.whole)
    && !!s.words.find((w) => w.kind === 'title')?.per.every((p) => p.whole);
  const arrow0 = await page.evaluate(() => ({ shown: !!window.__closeArrow?.shown, rect: window.__closeArrow?.rect ?? null }));
  report.rest = { pose: rest.pose, arrow: arrow0, words: rest.words.map((w) => ({ text: w.text, whole: w.per.every((p) => p.whole) })) };
  // (the stills that show the CRT carry its tilt in their names — `02_crt_view_tilt27`, the headset's `01_rest_tilt27` — so another
  //  angle's set stands beside this one and the pointing stills are never touched)
  const tiltTag = `_tilt${await page.evaluate(() => window.__closeCrtGlass?.()?.tiltDeg ?? 0)}`;
  if (has('stills')) { const f = await shot(XR ? `01_rest${tiltTag}` : '01_rest', XR ? 'the rest after the last card (the headset: the CRT under the panels)' : 'the rest after the last card: the sky, the arrow down at the bottom'); await beside(f, path.join(OLD_REST, LOOK, '13_rest_after_cards.png'), XR ? `01_rest${tiltTag}` : '01_rest', 'beside_S450e_rest'); }
  check('SKY-REST', XR ? 'the headset\'s rest unchanged: the sky, the panels and the CRT in the resting view' : 'after the last card the view rests on the sky: the title, the four year names and the Lexicon whole in it, no input needed',
    wholeSky(rest), `${rest.words.filter((w) => w.per.every((p) => p.whole)).map((w) => w.text).join(', ')}${rest.pose ? ` · pitch ${rest.pose.pitch}°` : ''}`);
  const reach = { px: 0, degrees: 0, whole: wholeSky(rest) };
  report.reach = reach;
  if (XR) report.draws.settled = await (async () => { await page.evaluate(() => { window.__cbMs = []; window.__dc = []; }); await wait(2500);
    return page.evaluate(() => { const dc = (window.__dc ?? []).slice(2); return { drawsPerEye: dc.length ? Math.max(...dc) : null }; }); })();

  // ── the arrow down to the machine (a screen): one click or one tap; the CRT close enough to read; its Open works; the sky a drag up ──
  const arrowDown = async (video) => {
    const r = await page.evaluate(() => (window.__closeArrow?.shown ? window.__closeArrow.rect : null));
    if (!r) return { pressed: false };
    const x = Math.round(r.x + r.w / 2), y = Math.round(r.y + r.h / 2);
    if (PHONE) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
    if (video) return { pressed: true, at: [x, y] };
    for (let i = 0; i < 80; i++) { if (await page.evaluate(() => !!window.__closeMachine?.ended)) break; await wait(500); }
    await wait(800);
    return { pressed: true, at: [x, y] };
  };
  const crtText = () => page.evaluate(() => {
    const G = window.__closeCrtGlass?.(); if (!G) return null;
    const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, cv = app.graphicsDevice.canvas;
    const sc = G.corners.map((c) => { const q = head.camera.worldToScreen(new V(c[0], c[1], c[2])); return [q.x, q.y, q.z]; });
    const ys = sc.map((q) => q[1]), xs = sc.map((q) => q[0]);
    const hpx = Math.max(...ys) - Math.min(...ys), wpx = Math.max(...xs) - Math.min(...xs);
    const c2 = document.createElement('canvas').getContext('2d');
    const caps = G.px.map((px) => { c2.font = `${px}px ${G.face}`; const a = c2.measureText('H').actualBoundingBoxAscent || px * 0.72; return +(a * hpx / G.glassPx[1]).toFixed(1); });
    const whole = sc.every((q) => q[2] > 0 && q[0] >= 0 && q[0] <= cv.clientWidth && q[1] >= 0 && q[1] <= cv.clientHeight);
    return { glassPx: [+wpx.toFixed(0), +hpx.toFixed(0)], fonts: G.px, caps, smallest: Math.min(...caps), whole, view: [cv.clientWidth, cv.clientHeight] };
  });
  // ⚑ S451 (his 2 Dec) — the CRT as this view sees it: whole (screens, after the arrow), clear of the panels, its Open on its glass,
  //   standing on its foot
  const crtChecks = async (where) => {
    const g = await page.evaluate(CRTGEO, EYES);
    (report.crtGeo ??= {})[where] = g;
    if (!g) { check('CRT-CLEAR', 'the CRT measured', false, 'no CRT'); return; }
    if (!XR) check('CRT-WHOLE', 'after the arrow the whole monitor is in the frame (case, glass, tube, neck and foot), no edge of the screen across it',
      g.per.every((v) => v.whole), g.per.map((v) => `${v.name}: margin ${v.margin} ${v.unit} · box ${v.box?.join(', ')}`).join(' | '));
    check('CRT-CLEAR', `${where === 'rest' ? 'at the rest' : 'after the arrow'} the CRT stands over no panel (their lower edge above it is fine)`, g.per.every((v) => !v.over?.length),
      g.per.map((v) => `${v.name}: ${v.over?.length ? 'OVER ' + v.over.join(', ') : 'clear'}${v.gapToPanels !== null && v.gapToPanels !== undefined ? ` · ${v.gapToPanels} ${v.unit} under the panels' foot` : ''}`).join(' | '));
    check('OPEN-ON-GLASS', 'the Open the press aims at is the Open the glass draws (within 1 cm)', g.openGap !== null && g.openGap < 0.01, `${g.openGap === null ? '-' : (g.openGap * 100).toFixed(2) + ' cm'} · tilt ${g.tiltDeg}° · the glass ${g.faceDeg}° off square to the eye`);
    check('CRT-TOP', XR ? 'the case\'s top from the seat (reported)' : 'after the arrow the case\'s top shows (turned ≥ 9.5° toward the eye: not a cut-out)', XR ? null : g.topDeg !== null && g.topDeg >= 9.5,
      `the top turned ${g.topDeg}° toward the eye · the glass ${g.faceDeg}° off square · tilt ${g.tiltDeg}°`);
    check('CRT-FIT', 'it stands as a monitor stands: the case over its foot and the table, the neck into the case', !!g.fit && g.fit.overFoot >= 0 && g.fit.overTable >= 0 && g.fit.neckInCase,
      g.fit ? `case ${(g.fit.overFoot * 100).toFixed(1)} cm over the foot's top, ${(g.fit.overTable * 100).toFixed(1)} cm over the table (its own cm, ×1.5 in the sky) · neck in the case ${g.fit.neckInCase}` : '-');
  };
  if (XR) {
    await crtChecks('rest');
    if (QUICK) throw Object.assign(new Error('quick'), { quiet: true });
  }
  if (QUICK && !XR) {
    report.restCrtText = await crtText();
    const d = await arrowDown(false);
    const t = await crtText();
    report.crtView = { ...d, text: t, pose: await page.evaluate(() => window.__camPose()) };
    if (has('stills')) { const f = await shot(`02_crt_view${tiltTag}`, 'the CRT after the arrow, the whole monitor'); await beside(f, path.join(OLD_REST, LOOK, '13_rest_after_cards.png'), `02_crt_view${tiltTag}`, 'beside_S450e_rest'); }
    await crtChecks('crt');
    const floorC = PHONE ? 12 : 14;
    check('CRT-TEXT', `after the arrow: the CRT's glass's smallest capitals, measured (his 2 Dec: the whole monitor in frame, so the ${floorC} px floor is reported, not chased); the glass whole in the view`, !t || !t.whole ? false : (t.smallest >= floorC ? true : null),
      t ? `smallest ${t.smallest} px (fonts ${t.fonts.join('/')} → ${t.caps.join('/')} px) · glass ${t.glassPx.join(' × ')} px of ${t.view.join(' × ')} · whole ${t.whole} · at the old rest ${report.restCrtText?.smallest ?? '-'} px` : 'no glass');
    throw Object.assign(new Error('quick'), { quiet: true });
  }

  // ── the pointed states ──
  const T0 = await page.evaluate(() => window.__closeTargets());
  const YEARS = ['1997', '2003', '2016', '2026'];
  const namedStar = (y) => T0.points.find((q) => q.kind === 'star' && q.year === y && q.slot >= 0);
  const yearNames = await page.evaluate(() => { const S = window.__closeSky(); return S.names.map((n) => ({ year: n.year, label: n.label, node: n.node })); });
  const labelText = await page.evaluate(() => window.__closeLabels().filter((w) => w.kind === 'name').map((w) => ({ slot: w.i, text: w.text })));
  const textOfSlot = (slot) => labelText.find((l) => l.slot === slot)?.text;
  const STATES = [
    { id: 'nothing', kind: null, sketch: '16a_nothing_pointed.png' },
    ...YEARS.map((y, k) => ({ id: `year_${y}`, kind: 'year', year: k, at: T0.points.find((q) => q.kind === 'hub' && q.year === k).at, sketch: { 0: '16b_point_1997.png', 2: '16c_point_2016.png', 3: '16d_point_2026.png' }[k] })),
    ...YEARS.map((y, k) => { const s = namedStar(k); return { id: `star_${y}`, kind: 'star', year: k, node: s.node, slot: s.slot, at: s.at }; }),
    { id: 'title', kind: 'title', at: T0.title, sketch: '16e_point_title.png' },
    { id: 'lexicon', kind: 'lex', at: T0.lexicon, sketch: '16f_point_lexicon.png' }
  ];
  // an empty piece of sky to point at (or tap): on a screen the first point of a grid where nothing of the sky is picked, no panel is
  //   under it and the page shows the canvas; in a headset 30° to the left and level (the ray meets no star there)
  const emptyAt = await page.evaluate((xr) => {
    const app = window.__app, head = app.root.findByName('camera'), cv = app.graphicsDevice.canvas;
    if (!xr) {
      for (let gy = 0.12; gy < 0.9; gy += 0.04) for (let gx = 0.08; gx < 0.95; gx += 0.04) {
        const x = cv.clientWidth * gx, y = cv.clientHeight * gy, r = window.__closePick(x, y);
        if (r && !r.target && !r.panel && r.canvas) { const w = head.camera.screenToWorld(x, y, 3); return { x: w.x, y: w.y, z: w.z, sx: x, sy: y }; }
      }
      return null;
    }
    const f = head.forward.clone(), r = head.right.clone(); const d = f.mulScalar(Math.cos(30 * Math.PI / 180)).add(r.mulScalar(-Math.sin(30 * Math.PI / 180)));
    const w = head.getPosition().clone().add(d.mulScalar(3)); return { x: w.x, y: w.y, z: w.z };
  }, XR);
  report.emptyAt = emptyAt;
  const aim = async (st) => {
    const at = st.kind ? st.at : emptyAt;
    if (XR) {
      await page.evaluate((p) => { const app = window.__app, h = app.root.findByName('camera'), V = h.getPosition().constructor;
        const tgt = window.__xrComfort.physicalPoint(new V(p.x, p.y, p.z)); window.__controller.getDirection = () => tgt.clone().sub(window.__hand()).normalize(); }, at);
      return null;
    }
    const s = await page.evaluate((p) => { const head = window.__app.root.findByName('camera'), V = head.getPosition().constructor; const q = head.camera.worldToScreen(new V(p.x, p.y, p.z)); return { x: q.x, y: q.y, z: q.z }; }, at);
    if (!(s.z > 0)) return null;
    if (PHONE) await page.touchscreen.tap(Math.round(s.x), Math.round(s.y)); else await page.mouse.move(Math.round(s.x), Math.round(s.y));
    return s;
  };
  const compare = async (a, b, boxes) => {
    const pg = await browser.newPage();
    const r = await pg.evaluate(async (A, B, R) => {
      const load = (s2) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = s2; });
      const [ia, ib] = await Promise.all([load(A), load(B)]);
      const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
      const px = (img, x, y, w, h) => { g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); return g.getImageData(x, y, w, h).data; };
      return R.map((bx) => {
        const x = Math.max(0, Math.ceil(bx.px[0]) + 2), y = Math.max(0, Math.ceil(bx.px[1]) + 2), w = Math.max(1, Math.floor(bx.px[2]) - x - 2), h = Math.max(1, Math.floor(bx.px[3]) - y - 2);
        const da = px(ia, x, y, w, h), db = px(ib, x, y, w, h);
        let max = 0; for (let i = 0; i < da.length; i += 4) max = Math.max(max, Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]));
        return { text: bx.text, view: bx.view, max };
      });
    }, a, b, boxes);
    await pg.close();
    return r;
  };
  const pose0 = XR ? null : await page.evaluate(() => { const p = window.__camPose(); return { yaw: +p.yaw.toFixed(3), pitch: +p.pitch.toFixed(3) }; });
  for (const st of STATES) {
    if (PHONE && st.kind === null) {
      // (a phone: a tap on empty sky brings the calm back; first a tap on 1997 so the calm has something to replace)
      await aim(STATES[1]); await wait(500);
    }
    const scr = await aim(st);
    await wait(900);
    const s = await page.evaluate(STATE, EYES);
    // what is pointed, and what shows
    const want = st.kind === 'star' ? [textOfSlot(st.slot)] : st.kind === 'year' ? null : [];
    const okWhat = st.kind === null ? !s.pointed && s.names.length === 0
      : st.kind === 'lex' ? s.pointed?.kind === 'lex' && s.focus > 0.95 && s.names.length === 0
      : st.kind === 'title' ? s.pointed?.kind === 'title' && s.names.length === 0
      : st.kind === 'year' ? s.pointed?.kind === 'year' && s.pointed.year === st.year && s.names.length === yearNames.filter((n) => n.year === YEARS[st.year]).length
      : s.pointed?.kind === 'star' && s.pointed.node === st.node && s.names.length === 1 && s.names[0] === want[0];
    // LINES-OFF-WORDS: each word's box with the sky's lines (and dots) shown and hidden
    const A = await grab();
    await page.evaluate(() => { const r = window.__app.root; r.findByName('close-sky-lines').enabled = false; });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await wait(120);
    const B1 = await grab();
    await page.evaluate(() => { window.__app.root.findByName('close-sky-dots').enabled = false; });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await wait(120);
    const B2 = await grab();
    await page.evaluate(() => { const r = window.__app.root; r.findByName('close-sky-lines').enabled = true; r.findByName('close-sky-dots').enabled = true; });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); await wait(120);
    const boxes = s.words.flatMap((w) => w.per.filter((p) => p.px && p.whole).map((p) => ({ text: w.text, kind: w.kind, view: p.view, px: p.px })));
    const titleBoxes = boxes.filter((b) => b.kind === 'project'), otherBoxes = boxes.filter((b) => b.kind !== 'project');
    const diffs = [...(await compare(A, B2, otherBoxes)), ...(await compare(A, B1, titleBoxes))];
    const lineHits = diffs.filter((d) => d.max > 4).map((d) => `${d.view}: ${d.text} (${d.max})`);
    const sizes = s.words.flatMap((w) => w.per.map((p) => ({ text: w.text, cap: p.cap })));
    const floor = XR ? 1.0 : PHONE ? 12 : 14;
    const small = sizes.filter((z) => z.cap !== null && z.cap < floor - 0.005);
    const cut = s.words.filter((w) => !w.per.every((p) => p.whole)).map((w) => w.text);
    const moved = !XR && pose0 ? await page.evaluate((P) => { const p = window.__camPose(); return Math.abs(p.yaw - P.yaw) > 0.01 || Math.abs(p.pitch - P.pitch) > 0.01; }, pose0) : false;
    const rec = { id: st.id, aimed: scr, pointed: s.pointed, names: s.names, okWhat, lineHits, overlaps: s.overlaps, keepHits: s.keepHits, small: small.map((z) => `${z.text} ${z.cap}`),
      minCap: sizes.filter((z) => z.cap !== null).reduce((m, z) => Math.min(m, z.cap), Infinity), cut, page: s.page, moved, maxLineDiff: diffs.reduce((m, d) => Math.max(m, d.max), 0) };
    report.states.push(rec);
    console.log(`state ${st.id}: ${okWhat ? 'ok' : 'WRONG'} pointed ${JSON.stringify(s.pointed)} names [${s.names.join(' | ')}] lines ${lineHits.length} overlaps ${s.overlaps.length} keep ${s.keepHits.length} min cap ${rec.minCap} cut ${cut.length}`);
    if (XR) report.draws[`pointed_${st.id}`] = await (async () => { await page.evaluate(() => { window.__dc = []; }); await wait(1200); return page.evaluate(() => { const dc = (window.__dc ?? []).slice(2); return { drawsPerEye: dc.length ? Math.max(...dc) : null }; }); })();
    if (has('stills')) { const f = await shot(`p_${st.id}`, `pointed: ${st.id}`); if (st.sketch) await beside(f, path.join(SKETCH, st.sketch), `p_${st.id}`, 'sketch16'); }
  }
  const S = report.states;
  check('WHAT', 'each state shows what was pointed: nothing (calm), a year its list, a star its name, the title its lines, the Lexicon its focus', S.every((x) => x.okWhat),
    S.map((x) => `${x.id} ${x.okWhat ? 'ok' : 'WRONG ' + JSON.stringify(x.pointed) + ' [' + x.names.join(' | ') + ']'}`).join(' · '));
  check('LINES-OFF-WORDS', 'no line (nor dot) inside any word showing, in every state (the word\'s box with the lines shown and hidden, within 4 of 255)', S.every((x) => !x.lineHits.length),
    S.filter((x) => x.lineHits.length).map((x) => `${x.id}: ${x.lineHits.slice(0, 4).join(', ')}`).join(' | ') || `0 in ${S.length} states · largest difference ${Math.max(...S.map((x) => x.maxLineDiff))}`);
  check('OVERLAP', 'no two words showing meet, in any state', S.every((x) => !x.overlaps.length), S.filter((x) => x.overlaps.length).map((x) => `${x.id}: ${x.overlaps.slice(0, 3).join(', ')}`).join(' | ') || '0');
  check('KEEP', 'a list\'s rows clear of the panels, the CRT, the Lexicon\'s title and the title on top', S.every((x) => !x.keepHits.length), S.filter((x) => x.keepHits.length).map((x) => `${x.id}: ${x.keepHits.slice(0, 3).join(', ')}`).join(' | ') || '0');
  check('SIZE', `capitals ≥ ${XR ? '1.0°' : PHONE ? '12 px' : '14 px'} in every state`, S.every((x) => !x.small.length), `smallest ${Math.min(...S.map((x) => x.minCap))}${XR ? '°' : ' px'}${S.some((x) => x.small.length) ? ' · ' + S.flatMap((x) => x.small).slice(0, 5).join(', ') : ''}`);
  check('WHOLE', `every word showing whole in the view${XR ? ' (both eyes, the head level)' : ''}`, S.every((x) => !x.cut.length), S.filter((x) => x.cut.length).map((x) => `${x.id}: ${x.cut.join(', ')}`).join(' | ') || 'none cut');
  check('QUIET', 'pointing opened nothing and moved nothing (no page, the camera where it was)', S.every((x) => !x.page && !x.moved), S.filter((x) => x.page || x.moved).map((x) => `${x.id}: page ${x.page} moved ${x.moved}`).join(' | ') || 'no page, no move');
  // the outermost bearing of any list row (headset: the lens edge is ±42°)
  report.lists = await page.evaluate(() => window.__closeSky().lists);

  // ── PRESS: the Lexicon and a year's site, as each look presses ──
  const pressAt = async (p) => {
    if (XR) {
      await page.evaluate((q) => { const app = window.__app, h = app.root.findByName('camera'), V = h.getPosition().constructor;
        const tgt = window.__xrComfort.physicalPoint(new V(q.x, q.y, q.z)); window.__controller.getDirection = () => tgt.clone().sub(window.__hand()).normalize(); }, p);
      await wait(300);
      await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
      return;
    }
    const s = await page.evaluate((q) => { const head = window.__app.root.findByName('camera'), V = head.getPosition().constructor; const r = head.camera.worldToScreen(new V(q.x, q.y, q.z)); return { x: r.x, y: r.y, z: r.z }; }, p);
    if (PHONE) { await page.touchscreen.tap(Math.round(s.x), Math.round(s.y)); await wait(500); report.phoneFirstTap = await page.evaluate(() => ({ page: window.__closeState().page, pointed: window.__closeTargets().pointed })); await page.touchscreen.tap(Math.round(s.x), Math.round(s.y)); }
    else await page.mouse.click(Math.round(s.x), Math.round(s.y));
  };
  if (PHONE) { await aim({ kind: null }); await wait(600); }   // (the calm first: the states above ended on the Lexicon pointed)
  await pressAt(T0.lexicon); await wait(1300);
  const lexPage = await page.evaluate(() => window.__closeState().page);
  const firstLex = report.phoneFirstTap ?? null;
  await page.evaluate(() => window.__siteViewer.close()); await wait(600);
  const yName = await page.evaluate(() => { const w = window.__closeLabels().find((q) => q.kind === 'year' && q.text === '2016'); return w ? { x: w.x, y: w.y, z: w.z } : null; });
  report.phoneFirstTap = null;
  if (PHONE) { await aim({ kind: null }); await wait(600); }
  await pressAt(yName); await wait(1300);
  const yearPage = await page.evaluate(() => window.__closeState().page);
  const firstYear = report.phoneFirstTap ?? null;
  if (XR) { report.draws.siteOpen = await (async () => { await page.evaluate(() => { window.__dc = []; }); await wait(2000); return page.evaluate(() => { const dc = (window.__dc ?? []).slice(2); return { drawsPerEye: dc.length ? Math.max(...dc) : null }; }); })(); }
  await page.evaluate(() => window.__siteViewer.close()); await wait(600);
  check('PRESS', `a ${XR ? 'trigger' : PHONE ? 'second tap' : 'click'} opens the Lexicon (its star) and a year's site (its name)${PHONE ? '; the first tap only reveals' : ''}`,
    lexPage === 'lexicon' && yearPage === '2016' && (!PHONE || (firstLex && !firstLex.page && firstLex.pointed?.kind === 'lex' && firstYear && !firstYear.page && firstYear.pointed?.kind === 'year')),
    `Lexicon → ${lexPage} · 2016 → ${yearPage}${PHONE ? ` · first taps: ${JSON.stringify(firstLex)} / ${JSON.stringify(firstYear)}` : ''}`);
  // ── the video (a computer): about 25 s of pointing with the mouse ──
  if (has('video') && !XR && !PHONE) {
    const VID = path.join(OUT, 'video', 'frames');
    fs.rmSync(VID, { recursive: true, force: true }); fs.mkdirSync(VID, { recursive: true });
    const plan = [['nothing', 2.5], ['year_1997', 3.5], ['star_1997', 3.5], ['year_2016', 3.5], ['year_2026', 3.5], ['title', 3.5], ['lexicon', 3.5], ['nothing', 2]];
    await page.evaluate(() => { window.__app.timeScale = 0; });
    let frame = 0;
    for (const [id, secs] of plan) {
      const st = STATES.find((x) => x.id === id);
      await aim(st);
      for (let k = 0; k < Math.round(secs * 30); k++) {
        await page.evaluate(() => window.__app.update(1 / 30));
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
        await page.screenshot({ path: path.join(VID, `f${String(frame++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      }
    }
    // (⚑ S451 — and it ends with the arrow pressed and the way down to the CRT, frame by frame)
    await aim({ kind: null }); await page.mouse.move(5, 5);
    for (let k = 0; k < 6; k++) { await page.evaluate(() => window.__app.update(1 / 30)); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); await page.screenshot({ path: path.join(VID, `f${String(frame++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); }
    const ar = await arrowDown(true);
    report.videoArrow = ar;
    for (let k = 0; k < 30 * 16; k++) {
      await page.evaluate(() => window.__app.update(1 / 30));
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
      await page.screenshot({ path: path.join(VID, `f${String(frame++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      if (k > 30 && k % 15 === 0 && await page.evaluate(() => !!window.__closeMachine?.ended)) { for (let j = 0; j < 45; j++) { await page.evaluate(() => window.__app.update(1 / 30)); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); await page.screenshot({ path: path.join(VID, `f${String(frame++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); } break; }
    }
    await page.evaluate(() => { window.__app.timeScale = 1; });
    report.video = { frames: frame, seconds: +(frame / 30).toFixed(1) };
  }
  // ── ARROW: one click / one tap down to the CRT (screens); the headset has none ──
  if (!XR && !has('video')) {
    const before = await page.evaluate(() => ({ shown: !!window.__closeArrow?.shown, atSky: !!window.__closeMachine?.atSky }));
    const d = await arrowDown(false);
    const after = await page.evaluate(() => ({ shown: !!window.__closeArrow?.shown, ended: !!window.__closeMachine?.ended, page: window.__closeState().page }));
    const t = await crtText();
    report.crtView = { before, ...d, after, text: t, pose: await page.evaluate(() => window.__camPose()) };
    if (has('stills')) { const f = await shot(`02_crt_view${tiltTag}`, 'the CRT after the arrow, the whole monitor'); await beside(f, path.join(OLD_REST, LOOK, '13_rest_after_cards.png'), `02_crt_view${tiltTag}`, 'beside_S450e_rest'); }
    await crtChecks('crt');
    // the Restart screen's Open, pressed as a visitor presses it (the machine's panel: its button on the glass)
    const btn = await page.evaluate(() => { const m = (window.__closePanels?.() ?? []).find((p) => p.machine); if (!m?.button) return null;
      const head = window.__app.root.findByName('camera'), V = head.getPosition().constructor; const q = head.camera.worldToScreen(new V(m.button.x, m.button.y, m.button.z)); return { x: q.x, y: q.y, z: q.z }; });
    if (btn && btn.z > 0) { if (PHONE) await page.touchscreen.tap(Math.round(btn.x), Math.round(btn.y)); else await page.mouse.click(Math.round(btn.x), Math.round(btn.y)); }
    await wait(1300);
    const openPage = await page.evaluate(() => window.__closeState().page);
    await page.evaluate(() => window.__siteViewer.close()); await wait(600);
    // the sky a drag up: one drag, its length the turn from the CRT to the sky's pitch
    const pose1 = await page.evaluate(() => window.__camPose()), gaze = await page.evaluate(() => window.__closeGaze?.pitch ?? 0);
    //   (the drag's length: the turn from the CRT to the sky's pitch at 0.12° a px, and a mouse's 10 px dead zone)
    const v = page.viewport(), x = Math.round(v.width / 2), dy = Math.min(Math.round(v.height * 0.9), Math.round((gaze - pose1.pitch) / 0.12) + (PHONE ? 0 : 10));
    const drag = async (from, by) => {
      if (PHONE) { await page.touchscreen.touchStart(x, from); for (let j = 1; j <= 12; j++) { await page.touchscreen.touchMove(x, from + Math.round(by * j / 12)); await wait(16); } await page.touchscreen.touchEnd(); }
      else { await page.mouse.move(x, from); await page.mouse.down(); for (let j = 1; j <= 12; j++) { await page.mouse.move(x, from + Math.round(by * j / 12)); await wait(16); } await page.mouse.up(); }
      await wait(700);
    };
    await drag(Math.round(v.height * 0.95), -dy);
    let up = await page.evaluate(STATE, EYES), drags = 1;
    if (up.pose.pitch < pose1.pitch) {   // (that way was down: a second drag, which the check does not accept)
      drags = 2; await drag(Math.round(v.height * 0.05), Math.min(Math.round(v.height * 0.9), Math.round((gaze - up.pose.pitch) / 0.12)));
      up = await page.evaluate(STATE, EYES);
    }
    const yearsUp = ['1997', '2003', '2016', '2026'].filter((t) => up.words.find((w) => w.text === t)?.per.every((p) => p.whole));
    report.crtView.openPage = openPage; report.crtView.dragUp = { px: dy, drags, pitch: up.pose.pitch, years: yearsUp };
    const floorC = PHONE ? 12 : 14;
    check('ARROW', 'the arrow shows only at the sky\'s rest (never while a card is up, never at the CRT); one ' + (PHONE ? 'tap' : 'click') + ' takes him to the CRT; then its Open works, and the sky is one drag up',
      !(report.arrowDuringCard ?? []).length && before.shown && before.atSky && d.pressed && after.ended && !after.shown && openPage === 'machine' && yearsUp.length === 4 && drags === 1,
      `during the cards ${(report.arrowDuringCard ?? []).length ? 'SHOWN ' + report.arrowDuringCard.join(',') : 'never'} · at the rest ${before.shown} · pressed ${d.pressed} at ${d.at?.join(', ') ?? '-'} · at the CRT ${after.ended}, the arrow ${after.shown ? 'still shown' : 'gone'} · Open → ${openPage} · ${drags === 1 ? 'one drag' : 'TWO drags'} of ${dy} px up: the view at ${up.pose.pitch}°, year names ${yearsUp.join(' ') || 'none'}`);
    check('CRT-TEXT', `after the arrow: the CRT's glass's smallest capitals, measured (his 2 Dec: the whole monitor in frame, so the ${floorC} px floor is reported, not chased); the glass whole in the view`, !t || !t.whole ? false : (t.smallest >= floorC ? true : null),
      t ? `smallest ${t.smallest} px (fonts ${t.fonts.join('/')} → ${t.caps.join('/')} px) · glass ${t.glassPx.join(' × ')} px of ${t.view.join(' × ')} · whole ${t.whole}` : 'no glass');
  } else if (XR) check('ARROW', 'no arrow in the headset (its CRT is in view under the panels)', !(await page.evaluate(() => !!window.__closeArrow?.shown)) && !(report.arrowDuringCard ?? []).length, 'none');
  report.built = await page.evaluate(() => window.__closeBall?.()?.counts ?? null);
  if (report.built) check('PEOPLE', 'the people\'s dots carry no line (S92)', report.built.peopleLinks === 0, JSON.stringify(report.built));

  await page.close();

  // ── JUMP: a fresh page, the map's jump to the Close; and pointing there ──
  const p2 = await openPage();
  await p2.evaluate(() => window.__gameMenuBus.jumpToClose());
  await wait(1500);
  for (let i = 0; i < 60; i++) { const s = await p2.evaluate(() => window.__closeState().stage); if (!s) break; await wait(500); }
  await wait(1500);
  const jump = await p2.evaluate(() => { const st = window.__closeState(), S = window.__closeSky(); return { stage: st.stage, stars: st.stars, yearNames: S.alphas.slice(S.slots.year, S.slots.year + 4), star: S.alphas[S.slots.star], title: S.alphas[S.slots.project] }; });
  // point at 1997's hub with the look's own pointer, from where the jump leaves the view (a screen: the sky reached by the drag above is not
  //   repeated: the probe asks the sky directly whether its pick finds the year, as the pointer would)
  const jp = await p2.evaluate(() => { const T = window.__closeTargets(), h = T.points.find((q) => q.kind === 'hub' && q.year === 0).at, head = window.__app.root.findByName('camera').getPosition();
    return { eye: { x: head.x, y: head.y, z: head.z }, hub: h }; });
  report.jump = { ...jump, ...jp };
  check('JUMP', 'the map\'s jump lands with the sky there (its year names, the Lexicon, the title)', jump.stars && jump.yearNames.every((a) => a > 0.99) && jump.star > 0.99 && jump.title > 0.99,
    `stage ${jump.stage} · year names ${jump.yearNames.map((a) => a.toFixed(2)).join(' ')} · star ${jump.star} · title ${jump.title}`);
  await p2.close();
  if (XR) {
    const all = Object.values(report.draws).map((m) => m.drawsPerEye).filter((v) => typeof v === 'number');
    check('DRAWS', 'draws per eye ≤ 75 at the Close: a card up, calm, each pointed state, a site open', all.length > 0 && Math.max(...all) <= 75,
      Object.entries(report.draws).map(([k, m]) => `${k} ${m.drawsPerEye}`).join(' · '));
  }
} catch (e) {
  if (!e?.quiet) { report.fatal = String(e && e.stack || e).slice(0, 800); console.error('PROBE', e); }
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote ${OUTFILE} · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
