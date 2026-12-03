#!/usr/bin/env node
/**
 * ⚑ S446 (UiB job 43 Part A: the Close's room; his headset run of 28 Nov, points 28 and 41) — THE ARRIVAL, DANIEL'S CRT AND
 * THE NETWORK OVERHEAD, MEASURED FROM THE SEAT AND PHOTOGRAPHED, in each look.
 *
 *     node tools/s446-probe.mjs --port 5857 --look desktop|phone|xr --build before|after [--out <dir>] [--sub <folder>] [--noshots]
 *
 * One page per look, `?era=4`, the end of 2026 played on into the Close the way the visit does (`e4Act4End`: the acts' end,
 * the turn, the crossing to Daniel's seat, his line, the stars, the cards, the panels), the fiction run in 0.1 s steps
 * (`app.update`, nothing skipped) and sampled at every step:
 *   ARRIVAL · the eye against the middle of Daniel's chair (cm; measured from the chair's own mesh along Room 1's own facing,
 *             + toward the screen, and across it), on the computer and the phone (the camera) and in the headset (the head,
 *             mapped into the room); Daniel's CRT (the four lines) before, during and after (it must not move); the camera's
 *             yaw over the arrival (from the landing at his seat to the eyes rising): its whole trace, the largest change,
 *             and the largest jump in one step.
 *   CRT     · every piece of text on the CRT's glass (captured as it is drawn: font, size, place), its capitals measured in
 *             the page's own fonts, carried onto the glass in the world and measured from the eye: degrees (headset) and
 *             CSS px on the screen (computer, phone), with whether the glass is whole on the screen.
 *   CLOUD   · every label of the network from the seat, the view turned to its bearing, at three pitches (level, 30° up,
 *             60° up): its capitals in degrees (headset) or CSS px (computer, phone) and whether it is on the screen (its
 *             middle, and whole). The floors: ≥ 1.0° in the headset, ≥ 12 px on the phone, ≥ 14 px on the computer.
 *   CARD    · in the headset, where the first card's plate hangs against the head's forward (degrees).
 *   FRAME   · headset only: draws per eye (the two-eye session mock of tools/s437-frame-probe.mjs) through every stage of the
 *             Close, looking up into the cloud at 30° and 60° across the front, and with a panel's site open; frame cost.
 *   STILLS  · <out>/<sub>/<look>/: the arrival (the lines drawn), the first card, and with the panels settled at three
 *             pitches (0, 30, 60) on the sky's front. 2560 × 1440 on the computer and the headset (both eyes), 1170 × 2532
 *             on an upright phone.
 * Writes <out>/probes/s446-<look>-<build>.json. Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43/S446'));
const SUB = flag('sub', BUILD);
/** `--noshots`: the measures only (a re-measure of a build whose stills are already taken) */
const NOSHOTS = argv.includes('--noshots');
const SHOTS = path.join(OUT, SUB, LOOK);
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
if (!argv.includes('--noshots')) fs.mkdirSync(SHOTS, { recursive: true });
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const FLOOR = { xr: 1.0, phone: 12, desktop: 14 }[LOOK];
const UNIT = XR ? '°' : ' px';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const report = { look: LOOK, build: BUILD, at: new Date().toISOString(), floor: `${FLOOR}${UNIT}`, checks: [], shots: [] };
const save = () => fs.writeFileSync(path.join(PROBES, `s446-${LOOK}-${BUILD}.json`), JSON.stringify(report, null, 1));
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, unchanged; as tools/s444-probe.mjs, tools/s445-probe.mjs) ──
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

/** every fillText on an 800 × 600 canvas (the CRT's glass), kept with its font: the glass's words as drawn */
function glassTextTap() {
  const orig = CanvasRenderingContext2D.prototype.fillText;
  window.__glassText = [];
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...a) {
    const c = this.canvas;
    if (c && c.width === 800 && c.height === 600) {
      window.__glassText.push({ t: String(t), x, y, font: this.font, base: this.textBaseline, at: performance.now() });
      if (window.__glassText.length > 600) window.__glassText.splice(0, 300);
    }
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
await page.evaluateOnNewDocument(glassTextTap);
await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__danielLine, { timeout: 240000 });
await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
await wait(4000);
for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
if (XR) {
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
  await page.evaluate(() => {
    Object.assign(window.__viewer, { yaw: 0, pitch: -8 });
    const app = window.__app, h = app.root.findByName('camera');
    app.on('update', () => { const p = app.root.findByName('xr-debug'); if (p) p.enabled = false; });
  });
  await wait(1500);
}
const ff = (s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
async function shot(name, note) {
  await wait(700);
  if (NOSHOTS) return;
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

// ── page-side measures ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Room 1's chair and desk, from their own meshes, along Room 1's own facing (yaw 0: −z; + toward the screen) */
const SEATGEOM = () => {
  const app = window.__app, V = app.root.findByName('camera').getPosition().constructor;
  const seat = new V(0, 1.16, 0.7), f = new V(0, 0, -1), r = new V(1, 0, 0);
  const near = [];
  app.root.forEach((e) => {
    if (!e.render || !e.render.enabled || !/chair/i.test(e.name)) return;
    let on = true, a = e; while (a) { if (a.enabled === false) { on = false; break; } a = a.parent; }
    if (!on || e.getWorldTransform().getScale().x < 0.01) return;   // folded props scale to nothing; other eras' are off
    const p = e.getPosition(); if (Math.hypot(p.x - seat.x, p.z - seat.z) < 0.9) near.push(e);
  });
  const verts = (e) => { const out = []; e.forEach((n) => { const rr = n.render; if (!rr) return; for (const mi of rr.meshInstances) { const pos = []; mi.mesh.getPositions(pos); const m = n.getWorldTransform(); for (let i = 0; i < pos.length; i += 3) out.push(m.transformPoint(new V(pos[i], pos[i + 1], pos[i + 2]))); } }); return out; };
  const along = (p) => p.clone().sub(seat).dot(f), side = (p) => p.clone().sub(seat).dot(r);
  const ch = near.flatMap(verts);
  const low = ch.filter((p) => p.y > 0.3 && p.y < 0.62);
  const cushionTop = low.length ? Math.max(...low.map((p) => p.y)) : null;
  const cushion = low.filter((p) => p.y > cushionTop - 0.06);
  const back = ch.filter((p) => cushionTop !== null && p.y > cushionTop + 0.12 && Math.abs(side(p)) < 0.15);
  const backFace = back.length ? Math.max(...back.map(along)) : null;
  const front = cushion.length ? Math.max(...cushion.map(along)) : null;
  const sides = cushion.map(side);
  const mid = front !== null && backFace !== null ? (front + backFace) / 2 : null;
  return { chairs: near.map((e) => e.name), cushionTop, seatFront: front, backFace, middleAlong: mid,
    middleSide: sides.length ? (Math.min(...sides) + Math.max(...sides)) / 2 : null, halfWidth: sides.length ? (Math.max(...sides) - Math.min(...sides)) / 2 : null,
    middle: mid === null ? null : { x: seat.x + r.x * ((Math.min(...sides) + Math.max(...sides)) / 2) + f.x * mid, z: seat.z + f.z * mid } };
};
/** the eye (camera, or the head mapped into the room), its yaw and pitch, the CRT's place, the stage */
const SAMPLE = () => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const eye = xr ? c.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
  const ahead = xr ? c.logicalPoint(head.getPosition().clone().add(head.forward.clone())) : head.getPosition().clone().add(head.forward.clone());
  const d = ahead.clone().sub(eye);
  const crt = app.root.findByName('daniel-line-crt');
  const dl = window.__danielLine, st = window.__closeState(), cp = window.__camPose();
  const g = crt ? crt.getPosition() : null;
  return { stage: st.stage, card: st.card, phase: dl?.phase ?? null, shown: dl?.shown ?? null, drawn: dl?.drawn ?? null,
    eye: [eye.x, eye.y, eye.z].map((v) => +v.toFixed(4)), yaw: +(Math.atan2(-d.x, -d.z) * 180 / Math.PI).toFixed(2), pitch: +(Math.asin(Math.max(-1, Math.min(1, d.y / (d.length() || 1)))) * 180 / Math.PI).toFixed(2),
    camYaw: +cp.yaw.toFixed(2), camPitch: +cp.pitch.toFixed(2), cam: [cp.x, cp.y, cp.z].map((v) => +v.toFixed(4)), driven: cp.driven, camT: +cp.t.toFixed(4),
    crt: crt && crt.enabled ? { at: [g.x, g.y, g.z].map((v) => +v.toFixed(4)), yaw: +crt.getEulerAngles().y.toFixed(2), body: !!crt.findByName('close-crt-body')?.enabled } : null,
    lean: xr ? c.status().lean : null, reform: xr ? { cuts: c.status().cuts, elapsed: +c.status().elapsed.toFixed(2), following: c.following } : null };
};
/** the glass's words (the last full redraw), each one's capitals in the page's own fonts, measured from the eye */
const CRTTEXT = (floorDeg) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const crt = app.root.findByName('daniel-line-crt');
  if (!crt || !crt.enabled) return { error: 'no CRT' };
  const recs = (window.__glassText ?? []).slice();
  if (!recs.length) return { error: 'no glass text captured' };
  // the last redraw: the records within 60 ms of the last one
  const last = recs[recs.length - 1].at, group = recs.filter((r) => last - r.at < 60);
  const m = document.createElement('canvas').getContext('2d');
  const eye = xr ? c.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
  const M = crt.getWorldTransform();
  const glassAt = (u, v) => M.transformPoint(new V((u / 800 - 0.5) * 0.4, (0.5 - v / 600) * 0.3, 0.004));
  const cam = head.camera;
  const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
  const corners = [[0, 0], [800, 0], [800, 600], [0, 600]].map(([u, v]) => glassAt(u, v));
  const onScreen = !xr ? corners.every((p) => { const s = cam.worldToScreen(p); return s.z > 0 && s.x >= -1 && s.x <= vw + 1 && s.y >= -1 && s.y <= vh + 1; }) : null;
  const items = group.map((r) => {
    m.font = r.font; m.textBaseline = 'alphabetic';
    const cap = m.measureText('H').actualBoundingBoxAscent;
    const mt = m.measureText(r.t);
    // the baseline on the glass, from the record's own baseline (top: y is the em box's top)
    m.textBaseline = r.base; const asc = m.measureText('H').actualBoundingBoxAscent; m.textBaseline = 'alphabetic';
    const capTopY = r.y - asc, baseY = capTopY + cap;
    const midX = r.x + mt.width / 2;
    const top = glassAt(midX, capTopY), bot = glassAt(midX, baseY);
    const mid = top.clone().add(bot).mulScalar(0.5);
    const dist = mid.clone().sub(eye).length();
    const deg = 2 * Math.atan(top.clone().sub(bot).length() / 2 / dist) * 180 / Math.PI;
    let px = null;
    if (!xr) { const a = cam.worldToScreen(top), b = cam.worldToScreen(bot); px = a.z > 0 && b.z > 0 ? +Math.abs(b.y - a.y).toFixed(1) : null; }
    const size = +(/(\d+(?:\.\d+)?)px/.exec(r.font)?.[1] ?? 0);
    return { t: r.t.slice(0, 60), font: r.font.slice(0, 60), size, capCanvasPx: +cap.toFixed(1), dist: +dist.toFixed(3), capDeg: +deg.toFixed(3), capPx: px };
  });
  const seen = new Set(), uniq = items.filter((it) => { const k = `${it.t}|${it.font}`; if (seen.has(k)) return false; seen.add(k); return true; });
  return { n: uniq.length, onScreen, glassCentre: (() => { const p = glassAt(400, 300); return [p.x, p.y, p.z].map((v) => +v.toFixed(3)); })(),
    eye: [eye.x, eye.y, eye.z].map((v) => +v.toFixed(3)), items: uniq, floorDeg };
};
/** every label: its capitals, measured with the view turned to it at `pitch` (deg, + up); page side */
const LABELS = async (pitch) => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const all = window.__closeLabels();
  const m = document.createElement('canvas').getContext('2d');
  // capitals as a share of the label's quad height: published by the build since S446; before it, the S422 atlas (bold 26 px in 36)
  const cf = all[0]?.capFrac ? { font: 'published', row: 0 } : { font: 'bold 26px monospace', row: 36 };
  let capFrac = all[0]?.capFrac ?? 0;
  if (!capFrac) { m.font = cf.font; m.textBaseline = 'alphabetic'; capFrac = m.measureText('H').actualBoundingBoxAscent / cf.row; }
  const out = [];
  const step = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const E = window.__camPose();
  for (const l of all) {
    if (xr) {
      // the head turned to the label's bearing (physical), pitched `pitch` above the horizon; the label measured from the eye
      const eyeP = head.getPosition().clone();
      const lp = c.physicalPoint(new V(l.x, l.y, l.z));
      const d = lp.clone().sub(eyeP);
      const yaw = Math.atan2(-d.x, -d.z) * 180 / Math.PI;
      const rad = Math.PI / 180, cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad), cpt = Math.cos(pitch * rad), spt = Math.sin(pitch * rad);
      const fwd = new V(-sy * cpt, spt, -cy * cpt), right = new V(cy, 0, -sy), up = new V().cross(right, fwd).normalize();
      const ang = (p) => { const q = p.clone().sub(eyeP); const z = q.dot(fwd); return { v: Math.atan2(q.dot(up), z) / rad, h: Math.atan2(q.dot(right), z) / rad, z }; };
      const u = l.up ?? { x: 0, y: 1, z: 0 };
      const capH = l.hh * 2 * capFrac;
      const top = c.physicalPoint(new V(l.x + u.x * capH / 2, l.y + u.y * capH / 2, l.z + u.z * capH / 2));
      const bot = c.physicalPoint(new V(l.x - u.x * capH / 2, l.y - u.y * capH / 2, l.z - u.z * capH / 2));
      const dist = lp.clone().sub(eyeP).length();
      const capDeg = 2 * Math.atan(top.clone().sub(bot).length() / 2 / dist) / rad;
      // its two ends (the label stands across the line of sight, level)
      const rr = new V(-d.z, 0, d.x).normalize();
      const ends = [lp.clone().add(rr.clone().mulScalar(l.hw)), lp.clone().sub(rr.clone().mulScalar(l.hw))].map(ang);
      const a = ang(lp);
      const inEye = (q) => q.z > 0 && q.v <= 47 && q.v >= -52 && Math.abs(q.h) <= 42;
      out.push({ text: l.text, era: l.era, dist: +dist.toFixed(2), capDeg: +capDeg.toFixed(3), elev: +(Math.atan2(l.y - (c.logicalPoint(eyeP).y), Math.hypot(l.x - c.logicalPoint(eyeP).x, l.z - c.logicalPoint(eyeP).z)) / rad).toFixed(1),
        offV: +a.v.toFixed(1), onScreen: inEye(a), whole: inEye(a) && ends.every(inEye), folded: l.folded });
    } else {
      const eye = head.getPosition().clone();
      // turned to the label's middle, then again to where its middle is now (a label may stand differently for another view)
      let l2 = l;
      for (let k = 0; k < 3; k++) {
        const dx = l2.x - eye.x, dz = l2.z - eye.z;
        window.__camFree(E.x, E.y, E.z, pitch, Math.atan2(-dx, -dz) * 180 / Math.PI);
        window.__app.update(0); await step();
        l2 = window.__closeLabels().find((q) => q.text === l.text);
      }
      const capH = l2.hh * 2 * capFrac;
      const cu = head.up.clone(), cr = head.right.clone();
      const ctr = new V(l2.x, l2.y, l2.z);
      const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
      const s = head.camera.worldToScreen(ctr), a = head.camera.worldToScreen(ctr.clone().add(cu.clone().mulScalar(capH / 2))), b = head.camera.worldToScreen(ctr.clone().sub(cu.clone().mulScalar(capH / 2)));
      const L = head.camera.worldToScreen(ctr.clone().sub(cr.clone().mulScalar(l2.hw))), R = head.camera.worldToScreen(ctr.clone().add(cr.clone().mulScalar(l2.hw)));
      const inV = (q) => q.z > 0 && q.x >= 0 && q.x <= vw && q.y >= 0 && q.y <= vh;
      const dist = ctr.clone().sub(eye).length();
      out.push({ text: l.text, era: l.era, dist: +dist.toFixed(2), capPx: s.z > 0 ? +Math.abs(b.y - a.y).toFixed(1) : null,
        capDeg: +(2 * Math.atan(capH / 2 / dist) * 180 / Math.PI).toFixed(3), elev: +(Math.atan2(l2.y - eye.y, Math.hypot(l2.x - eye.x, l2.z - eye.z)) * 180 / Math.PI).toFixed(1),
        onScreen: inV(s), whole: inV(s) && inV(L) && inV(R) && inV(a) && inV(b), folded: l2.folded });
    }
  }
  if (!xr) window.__camFree(E.x, E.y, E.z, E.pitch, E.yaw);
  return { capFrac: +capFrac.toFixed(3), font: cf.font, row: cf.row, labels: out };
};

/** no label drawn over another, as the eye sees them now: each label's quad sampled (5 × 3) and cast onto every other's plane */
const OVERLAPS = () => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, xr = !!app.xr?.active, c = window.__xrComfort;
  const eye = xr ? c.logicalPoint(head.getPosition().clone()) : head.getPosition().clone();
  // on a screen only what is in the view (a label far off its side is seen from the eye at a slant no screen shows)
  const vw = app.graphicsDevice.canvas.clientWidth, vh = app.graphicsDevice.canvas.clientHeight;
  const inView = (l) => { if (xr) return true; const q = head.camera.worldToScreen(new V(l.x, l.y, l.z)); return q.z > 0 && q.x >= 0 && q.x <= vw && q.y >= 0 && q.y <= vh; };
  const L = window.__closeLabels().filter((l) => !l.folded && l.hw > 0 && inView(l)).map((l) => {
    const ctr = new V(l.x, l.y, l.z), n = eye.clone().sub(ctr).normalize();
    const up = new V(l.up.x, l.up.y, l.up.z).normalize();
    const right = l.right ? new V(l.right.x, l.right.y, l.right.z).normalize() : xr ? new V().cross(up, n).normalize() : head.right.clone();
    const nn = new V().cross(right, up).normalize();   // the quad's own plane
    return { text: l.text, ctr, n: nn, up, right, hw: l.hw, hh: l.hh };
  });
  const out = [];
  for (const a of L) for (const b of L) {
    if (a === b) continue;
    let hit = false;
    for (let i = -2; i <= 2 && !hit; i++) for (let j = -1; j <= 1 && !hit; j++) {
      const p = a.ctr.clone().add(a.right.clone().mulScalar(a.hw * i / 2)).add(a.up.clone().mulScalar(a.hh * j * 0.8));
      const dir = p.clone().sub(eye);
      const den = dir.dot(b.n); if (Math.abs(den) < 1e-6) continue;
      const t = b.ctr.clone().sub(eye).dot(b.n) / den; if (t <= 0) continue;
      const q = eye.clone().add(dir.mulScalar(t)).sub(b.ctr);
      if (Math.abs(q.dot(b.right)) <= b.hw && Math.abs(q.dot(b.up)) <= b.hh) hit = true;
    }
    if (hit && a.text < b.text) out.push([a.text, b.text]);
  }
  return out;
};

// ── the run ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
try {
  report.seat = await page.evaluate(SEATGEOM);
  if (XR) await page.evaluate(() => { window.__dc = []; window.__dcOn = true; window.__dcStage = {}; window.__dcT = setInterval(() => {
    const st = window.__closeState?.()?.stage ?? 'none', d = window.__dc ?? []; if (!d.length) return; const v = Math.max(...d.slice(-6));
    window.__dcStage[st] = Math.max(window.__dcStage[st] ?? 0, v); if (d.length > 4000) d.splice(0, 3000); }, 100); });
  await page.evaluate(() => window.__os.debugJump('e4Act4End'));
  // ── the way in: until the eyes rise (sampled every 0.1 s of the fiction) ──
  const trace = [];
  let lineShot = false, crt = null, cardsAt = null, began = false;
  for (let i = 0; i < 6000; i++) {
    await ff(0.1);
    const s = await page.evaluate(SAMPLE);
    s.i = i;
    trace.push(s);
    if (!lineShot && s.stage === 'line' && s.shown === 4 && s.drawn) {
      await ff(0.3);
      crt = await page.evaluate(CRTTEXT, FLOOR);
      crt.sample = await page.evaluate(SAMPLE);
      await shot('01_arrival_lines', 'his CRT with the four lines drawn, from the seat');
      lineShot = true;
    }
    if (s.stage === 'message') { cardsAt = i; break; }
    if (s.stage) began = true;
    else if (began) break;   // the Close ended without its cards (a route that skips them)
  }
  report.trace = trace;
  report.crtText = crt;
  // the arrival: from the landing (the line's stage begins) to the eyes rising
  const iLand = trace.findIndex((s) => s.stage === 'line');
  const iUp = trace.findIndex((s) => s.stage === 'lookUp');
  const arr = iLand >= 0 ? trace.slice(Math.max(0, iLand - 1), iUp > 0 ? iUp : undefined) : [];
  const wrap = (a) => ((a % 360) + 540) % 360 - 180;
  const yaws = arr.map((s) => s.yaw);
  let maxStep = 0; for (let k = 1; k < yaws.length; k++) maxStep = Math.max(maxStep, Math.abs(wrap(yaws[k] - yaws[k - 1])));
  const yawSpan = yaws.length ? Math.max(...yaws.map((y) => Math.abs(wrap(y - yaws[0])))) : null;
  const seat = report.seat;
  const atLand = arr[1] ?? arr[0] ?? null, atLineEnd = iUp > 0 ? trace[iUp - 1] : null;
  const vsSeat = (s) => {
    if (!s || !seat.middle) return null;
    const along = -(s.eye[2] - seat.middle.z), side = s.eye[0] - seat.middle.x;   // Room 1 faces −z: + toward the screen
    return { alongCm: +(along * 100).toFixed(1), sideCm: +(side * 100).toFixed(1), fromMiddleCm: +(Math.hypot(along, side) * 100).toFixed(1), eye: s.eye };
  };
  const crtPlaces = trace.filter((s) => s.crt && (s.stage === 'line' || s.stage === 'lookUp' || s.stage === 'hold')).map((s) => s.crt.at);
  const crtMove = crtPlaces.length ? Math.max(...crtPlaces.map((p) => Math.hypot(p[0] - crtPlaces[0][0], p[1] - crtPlaces[0][1], p[2] - crtPlaces[0][2]))) : null;
  report.arrival = {
    landYaw: atLand?.yaw ?? null, lineEndYaw: atLineEnd?.yaw ?? null, yawSpan: yawSpan === null ? null : +yawSpan.toFixed(2), maxStepDeg: +maxStep.toFixed(2),
    eyeAtLanding: vsSeat(atLand), eyeAtLines: vsSeat(crt?.sample ?? atLineEnd), crtFirst: crtPlaces[0] ?? null, crtLast: crtPlaces[crtPlaces.length - 1] ?? null,
    crtMovedCm: crtMove === null ? null : +(crtMove * 100).toFixed(1), crtOnDeskFirst: crtPlaces[0] ? Math.hypot(crtPlaces[0][0] - 0, crtPlaces[0][1] - 1.08, crtPlaces[0][2] - 0) < 0.02 : null,
    stagesSeen: [...new Set(trace.map((s) => s.stage))], turnYawTrace: trace.filter((s, k) => k % 10 === 0).map((s) => [s.stage, s.yaw])
  };
  console.log('arrival', JSON.stringify(report.arrival).slice(0, 700));
  check('A1', `the eye over the middle of Daniel's chair at the lines (${LOOK})`, null, report.arrival.eyeAtLines);
  check('A2', 'Daniel\'s CRT does not move from the landing to the stars', report.arrival.crtMovedCm !== null && report.arrival.crtMovedCm < 0.5, `${report.arrival.crtMovedCm} cm · on the desk at first: ${report.arrival.crtOnDeskFirst}`);
  if (XR) {
    // ⚑ S446b — the headset's way in was: one cut at her seat (to face the way she crosses), the flight forward with nothing
    //   turning, one cut on landing (to face Daniel's desk), nothing after it.
    // ⚑ S452 (UiB job 43 B3; his 2 Dec: "I still dont want any fades, not jump cuts. lets just make the leving maya desk at 24
    //   seconds") — at the normal motion setting it is ONE move now: the facing turns through the flight (180° in 24 s from her
    //   desk, the landing's quarter-turn in its last 12 s; ≤ 9.1 °/s), the comfort layer follows it, and nothing turns after the
    //   landing. A cut: one 0.1 s step of the facing over 2° (20 °/s, more than twice the comfort law's crest). The flight's
    //   rate is the curve's own facing (`camYaw`) over the move's own clock (`camT`): this run's 0.1 s steps share the page with
    //   its own frames (a step can hold 0.1 s and a frame), and the head mapped into the room follows the seat a frame late, so
    //   one step of the head can carry two of the curve's (1.77° = 2 × 0.88, then 0.14)
    const iTurn = trace.findIndex((q) => q.stage === 'turn' || q.stage === 'travel');
    const seg = iTurn >= 0 ? trace.slice(Math.max(0, iTurn - 1), iUp > 0 ? iUp : undefined) : [];
    const cuts = [];
    let travelTurn = 0;
    for (let k = 1; k < seg.length; k++) {
      const d = wrap(seg[k].yaw - seg[k - 1].yaw);
      const dt = seg[k].camT - seg[k - 1].camT;
      if (seg[k].stage === 'travel' && seg[k - 1].stage === 'travel' && dt > 0.05) travelTurn = Math.max(travelTurn, Math.abs(wrap(seg[k].camYaw - seg[k - 1].camYaw)) * 0.1 / dt);
      if (Math.abs(d) > 2) cuts.push({ step: seg[k].i, from: seg[k - 1].stage, stage: seg[k].stage, deg: +d.toFixed(1), yaw: seg[k].yaw,
        afterLandingS: iLand >= 0 ? +((seg[k].i - trace[iLand].i) * 0.1).toFixed(1) : null });
    }
    const afterLanding = iLand >= 0 ? seg.filter((q) => q.i > trace[iLand].i) : [];
    const turnAfterLanding = afterLanding.length > 1 ? Math.max(...afterLanding.map((q) => Math.abs(wrap(q.yaw - afterLanding[0].yaw)))) : 0;
    report.arrival.cuts = cuts; report.arrival.travelTurnDeg = +travelTurn.toFixed(2); report.arrival.turnAfterLandingDeg = +turnAfterLanding.toFixed(2);
    // no re-formed room (the pixel dissolve) anywhere on the way in: the comfort layer's re-form count stays, nothing dissolving
    const rf = seg.map((q) => q.reform).filter(Boolean);
    report.arrival.reforms = rf.length ? { cutsFirst: rf[0].cuts, cutsLast: rf[rf.length - 1].cuts, dissolving: rf.filter((q) => q.elapsed >= 0).length, followingSteps: rf.filter((q) => q.following).length } : null;
    check('A5', 'the headset\'s way in re-forms nothing (no dissolve, no captured view: the world follows the flight)', !!report.arrival.reforms && report.arrival.reforms.cutsFirst === report.arrival.reforms.cutsLast && report.arrival.reforms.dissolving === 0, report.arrival.reforms);
    check('A3', 'in the headset (S452): no cut on the way in, the facing turned through the flight at ≤ 9.1 °/s, landed facing Daniel\'s desk, nothing turning after',
      cuts.length === 0 && travelTurn <= 0.91 && Math.abs(wrap(report.arrival.landYaw - 0)) < 1 && turnAfterLanding < 0.5 && Math.abs(wrap(report.arrival.lineEndYaw - 0)) < 1,
      `cuts ${JSON.stringify(cuts)} · the flight's most turn in 0.1 s of its own clock ${report.arrival.travelTurnDeg}° · landed facing ${report.arrival.landYaw}° · turned after landing ${report.arrival.turnAfterLandingDeg}° · read facing ${report.arrival.lineEndYaw}°`);
  }
  else check('A3', 'on a screen the camera turns to what it shows, never to the other side (≤ 90°, no jump over 2° a step)', report.arrival.yawSpan !== null && report.arrival.yawSpan <= 95 && report.arrival.maxStepDeg <= 2, `span ${report.arrival.yawSpan}°, largest step ${report.arrival.maxStepDeg}°, landed ${report.arrival.landYaw}°, read at ${report.arrival.lineEndYaw}°`);
  if (crt?.items) {
    const main = crt.items.filter((it) => /dependency|restore|broken|never was/i.test(it.t) || /I was in love|I'm Maya/.test(it.t));
    const val = (it) => (XR ? it.capDeg : it.capPx);
    const minMain = main.length ? Math.min(...main.map(val)) : null, minAll = Math.min(...crt.items.map(val));
    check('C1', `the four lines on the CRT from the seat: their smallest capitals ≥ ${FLOOR}${UNIT}`, minMain !== null && minMain >= FLOOR - 0.005, `four lines ${minMain}${UNIT} · everything on the glass (years, the Notes bar, the mark) ${minAll}${UNIT} · glass whole on the screen: ${crt.onScreen}`);
  }
  // ── the cards ──
  await ff(1.0);
  // the card is the page's own (DOM) on a screen: shown for this still
  await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
  await shot('02_first_card', 'the first card, the cloud overhead');
  await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
  if (XR) {
    report.cardPlate = await page.evaluate(() => {
      const app = window.__app, head = app.root.findByName('camera'), p = app.root.findByName('xr-close-card');
      if (!p) return null;
      const d = p.getPosition().clone().sub(head.getPosition()), f = head.forward.clone();
      return { offDeg: +(Math.acos(Math.max(-1, Math.min(1, d.clone().normalize().dot(f)))) * 180 / Math.PI).toFixed(1), dist: +d.length().toFixed(2), name: p.name };
    });
    // the card and the head: a small turn (20°) leaves it where it is; a large one (50°) brings it back before the eyes
    const cardOff = () => page.evaluate(() => {
      const app = window.__app, head = app.root.findByName('camera'), p = app.root.findByName('xr-close-card');
      const d = p.getPosition().clone().sub(head.getPosition()), f = head.forward.clone();
      const a = Math.atan2(-d.x, -d.z) * 180 / Math.PI, h = Math.atan2(-f.x, -f.z) * 180 / Math.PI;
      return { yawOff: +((((a - h) % 360) + 540) % 360 - 180).toFixed(1), at: [p.getPosition().x, p.getPosition().z].map((v) => +v.toFixed(3)) };
    });
    const turns = [];
    for (const y of [20, 50, 0]) {
      await page.evaluate((yy) => Object.assign(window.__viewer, { yaw: yy, pitch: 0 }), y);
      await wait(1800);
      turns.push({ headYaw: y, ...(await cardOff()) });
    }
    report.cardFollow = turns;
    check('A4', 'the headset\'s card stays for a small turn (20°) and comes back before the eyes after a large one (50°)', null, turns);
  }
  // the headset: a controller in the hand only now (its ray, aimed along the head, would name the room in the arrival's stills)
  if (XR) await page.evaluate(() => {
    const app = window.__app, h = app.root.findByName('camera');
    const src = { targetRayMode: 'tracked-pointer', getOrigin: () => h.getPosition().clone(), getDirection: () => h.forward.clone(), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
    window.__controller = src; app.xr.input.fire('add', src);
  });
  // ⚑ S446b — the card's ground: opaque in every look (nothing of the cloud shows through a card), checked at every card
  const cardGround = () => page.evaluate(() => {
    const app = window.__app;
    if (app.xr?.active) {
      const p = app.root.findByName('xr-close-card'), src = p?.render?.meshInstances?.[0]?.material?.emissiveMap?.getSource?.();
      if (!src || !p.enabled) return null;
      const g = src.getContext('2d'), out = [];
      for (const [fx, fy] of [[0.01, 0.01], [0.5, 0.02], [0.99, 0.5], [0.02, 0.98], [0.97, 0.97], [0.9, 0.3]]) out.push(g.getImageData(Math.floor(src.width * fx), Math.floor(src.height * fy), 1, 1).data[3] / 255);
      return Math.min(...out);
    }
    const el = [...document.body.children].find((e) => e.style?.zIndex === '12' && e.style.position === 'fixed');
    if (!el) return null;
    const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor); if (!m) return null;
    const parts = m[1].split(',').map((v) => +v); return parts.length > 3 ? parts[3] : 1;
  });
  const grounds = [];
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => ({ stage: window.__closeState().stage, card: window.__closeCard?.i ?? -1 }));
    if (st.stage !== 'message') break;
    grounds.push({ card: st.card, alpha: await cardGround() });
    if (st.card === 3) {
      await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.setProperty('visibility', 'visible', 'important'); });
      await shot('02b_card4', 'the fourth card, the cloud overhead');
      await page.evaluate(() => { for (const el of document.body.children) if (el.style?.zIndex === '12' && el.style.position === 'fixed') el.style.removeProperty('visibility'); });
    }
    await press(); await wait(250); await ff(0.6);
  }
  report.cardGrounds = grounds;
  check('K1', 'every card of the Close stands on an opaque ground (nothing of the cloud shows through it)', grounds.length >= 7 && grounds.every((g) => g.alpha !== null && g.alpha >= 0.999),
    grounds.map((g) => `${g.card}:${g.alpha}`).join(' '));
  // ── the panels, then the end (the eye taken to Daniel's machine) ──
  for (let i = 0; i < 900; i++) {
    const e = await page.evaluate(() => !!window.__closeMachine?.ended);
    if (e) break;
    // ⚑ S451 (his "Yes, with an arrow", 2 Dec) — on a screen the Close rests on the sky: its arrow takes the eye down to the CRT
    const ar = XR ? null : await page.evaluate(() => (window.__closeArrow?.shown ? window.__closeArrow.rect : null));
    if (ar) { const x = Math.round(ar.x + ar.w / 2), y = Math.round(ar.y + ar.h / 2); if (PHONE) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); report.arrowPressed = true; }
    await ff(0.2);
  }
  await ff(0.5); await wait(800);
  const front = await page.evaluate(() => { const p = window.__camPose(); return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch }; });
  report.front = front;
  // the sky's front: the arc's own facing (the panels' middle)
  const arcYaw = await page.evaluate(() => {
    const ps = window.__closePanels().filter((p) => !p.machine); if (!ps.length) return 0;
    const x = ps.reduce((a, p) => a + p.x, 0) / ps.length, z = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    const e = window.__app.xr?.active ? window.__xrComfort.logicalPoint(window.__app.root.findByName('camera').getPosition().clone()) : window.__app.root.findByName('camera').getPosition();
    return Math.atan2(-(x - e.x), -(z - e.z)) * 180 / Math.PI;
  });
  report.arcYaw = +arcYaw.toFixed(1);
  // ── stills at three pitches with the cloud overhead, then the labels at three pitches ──
  report.overlaps = {};
  for (const p of [0, 30, 60]) {
    if (XR) await page.evaluate((pp) => Object.assign(window.__viewer, { yaw: 0, pitch: pp }), p);
    else await page.evaluate((E, pp, y) => window.__camFree(E.x, E.y, E.z, pp, y), front, p, arcYaw);
    await shot(`0${3 + [0, 30, 60].indexOf(p)}_cloud_pitch${p}`, `the panels settled, the view on the sky's front, ${p}° up`);
    report.overlaps[p] = await page.evaluate(OVERLAPS);
  }
  report.labels = {};
  for (const p of [0, 30, 60]) report.labels[p] = await page.evaluate(LABELS, p);
  if (XR) await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
  else await page.evaluate((E) => window.__camFree(E.x, E.y, E.z, E.pitch, E.yaw), front);
  // per label: its best pitch (on screen whole, the largest capitals)
  const per = {};
  for (const p of [0, 30, 60]) for (const l of report.labels[p].labels) {
    const v = XR ? l.capDeg : l.capPx;
    (per[l.text] ??= { text: l.text, era: l.era, elev: l.elev, dist: l.dist, capDeg: l.capDeg, at: {} }).at[p] = { cap: v, onScreen: l.onScreen, whole: l.whole, folded: l.folded };
  }
  const rows = Object.values(per).map((r) => {
    const ok = Object.entries(r.at).filter(([, a]) => a.whole && a.cap !== null);
    const best = ok.length ? Math.max(...ok.map(([, a]) => a.cap)) : null;
    return { ...r, readableAt: ok.filter(([, a]) => a.cap >= FLOOR - 0.005).map(([p]) => +p), best };
  });
  report.labelRows = rows;
  const ov = Object.entries(report.overlaps).flatMap(([p, l]) => l.map((q) => `${p}°: ${q.join(' × ')}`));
  check('L2', 'no label drawn over another, from the seat, at the three pitches on the sky\'s front', ov.length === 0, ov.join(' | ') || 'none');
  const unreach = rows.filter((r) => r.readableAt.length === 0);
  const smallest = rows.filter((r) => r.best !== null).sort((a, b) => a.best - b.best)[0];
  check('L1', `every label is whole on the screen and at or over ${FLOOR}${UNIT} at one of the three pitches at least`, unreach.length === 0,
    `${rows.length} labels; smallest at its best pitch: ${smallest ? `${smallest.text} ${smallest.best}${UNIT}` : '—'}; not met: ${unreach.map((r) => `${r.text} (${Object.entries(r.at).map(([p, a]) => `${p}°:${a.cap}${a.whole ? '' : a.onScreen ? '·part' : '·off'}`).join(' ')})`).join(' | ') || 'none'}`);
  // ── a press on the Lexicon's star in the cloud opens the Lexicon (a label up there is still a thing that answers a press) ──
  {
    const lex = await page.evaluate(() => window.__closeLabels().find((l) => /Lexicon/.test(l.text)) ?? null);
    if (lex && lex.right) {   // (the published `right` is S446's)
      if (XR) {
        await page.evaluate((l) => {
          const app = window.__app, h = app.root.findByName('camera'), c = window.__xrComfort, V = h.getPosition().constructor;
          const t = c.physicalPoint(new V(l.x - l.right.x * l.hw * 0.5, l.y - l.right.y * l.hw * 0.5, l.z - l.right.z * l.hw * 0.5));
          window.__controller.getDirection = () => t.clone().sub(h.getPosition()).normalize();
        }, lex);
        await wait(300);
        await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
      } else {
        await page.evaluate((l, E) => {
          const cam = window.__app.root.findByName('camera'), e = cam.getPosition();
          const at = { x: l.x - l.right.x * l.hw * 0.5, y: l.y - l.right.y * l.hw * 0.5, z: l.z - l.right.z * l.hw * 0.5 };
          const dx = at.x - e.x, dy = at.y - e.y, dz = at.z - e.z;
          window.__camFree(E.x, E.y, E.z, Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI, Math.atan2(-dx, -dz) * 180 / Math.PI);
        }, lex, front);
        await wait(600);   // the camera's new place is drawn (its world matrix is the render's)
        const pt = await page.evaluate((text) => {
          const cam = window.__app.root.findByName('camera'), V = cam.getPosition().constructor;
          const m = window.__closeLabels().find((q) => q.text === text);   // where it stands for this view
          const q = cam.camera.worldToScreen(new V(m.x - m.right.x * m.hw * 0.5, m.y - m.right.y * m.hw * 0.5, m.z - m.right.z * m.hw * 0.5));
          return [q.x, q.y];
        }, lex.text);
        report.lexiconAt = pt.map((v) => Math.round(v));
        await wait(500);
        if (PHONE) await page.touchscreen.tap(Math.round(pt[0]), Math.round(pt[1])); else await page.mouse.click(Math.round(pt[0]), Math.round(pt[1]));
      }
      await wait(1500);
      report.lexiconPress = await page.evaluate(() => window.__siteViewer.bus.view ?? null);
      check('P1', 'a press on the Lexicon\'s star in the cloud opens the Lexicon', report.lexiconPress === 'lexicon', String(report.lexiconPress));
      await page.evaluate(() => { window.__siteViewer.bus.closeXr?.(); window.__siteViewer.close?.(); });
      await wait(800);
      if (XR) await page.evaluate(() => { const h = window.__app.root.findByName('camera'); window.__controller.getDirection = () => h.forward.clone(); });
      else await page.evaluate((E) => window.__camFree(E.x, E.y, E.z, E.pitch, E.yaw), front);
    }
  }
  // ── the headset: draws per eye and the frame's cost ──
  if (XR) {
    report.draws = { byStage: await page.evaluate(() => window.__dcStage) };
    const measure = async (secs) => {
      await page.evaluate(() => { window.__cbMs = []; window.__dc = []; });
      await wait(secs * 1000);
      return page.evaluate(() => { const f = (window.__cbMs ?? []).slice(), s = f.slice().sort((a, b) => a - b), q = (k) => +(s[Math.min(s.length - 1, Math.floor(s.length * k))] ?? 0).toFixed(2);
        const dc = (window.__dc ?? []).slice(2); return { frames: f.length, frameMsMedian: q(0.5), frameMsP95: q(0.95), drawsPerEye: dc.length ? Math.max(...dc) : null }; });
    };
    const sweep = {};
    for (const p of [0, 30, 60]) {
      let most = 0;
      for (const y of [-90, -60, -30, 0, 30, 60, 90]) { await page.evaluate((yy, pp) => Object.assign(window.__viewer, { yaw: yy, pitch: pp }), y, p); const m = await measure(0.8); most = Math.max(most, m.drawsPerEye ?? 0); }
      sweep[p] = most;
    }
    await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 45 }));
    report.draws.cloudUp = await measure(4);
    report.draws.sweep = sweep;
    await page.evaluate(() => window.__siteViewer.open('2016'));
    await wait(2500);
    await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 }));
    report.draws.panelOpen = await measure(4);
    await shot('07_panel_open', 'the 2016 panel\'s site open (the headset)');
    await page.evaluate(() => { window.__siteViewer.bus.closeXr?.(); window.__siteViewer.close?.(); });
    const all = [...Object.values(report.draws.byStage ?? {}), ...Object.values(sweep), report.draws.cloudUp.drawsPerEye, report.draws.panelOpen.drawsPerEye].filter((v) => typeof v === 'number');
    check('F1', 'draws per eye ≤ 75 through the Close, with the cloud overhead, and with a panel open', Math.max(...all) <= 75,
      `stages ${JSON.stringify(report.draws.byStage)} · looking up (most over the front) ${JSON.stringify(sweep)} · cloud up ${report.draws.cloudUp.drawsPerEye} (${report.draws.cloudUp.frameMsMedian} ms median, ${report.draws.cloudUp.frameMsP95} p95) · a panel open ${report.draws.panelOpen.drawsPerEye} (${report.draws.panelOpen.frameMsMedian} ms)`);
  }
} catch (e) {
  report.fatal = String(e).slice(0, 500);
  console.error('PROBE', e);
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote ${path.join(PROBES, `s446-${LOOK}-${BUILD}.json`)} · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
