#!/usr/bin/env node
/**
 * ⚑ S498 (UiB job 46 Part A; T112, his E8 on job 42 E, 30 Nov: in the headset the 2026 set beside the screen "is cut by the left
 * eye's edge") — HEDGE™ BROUGHT BESIDE MAYA'S SCREEN, MEASURED IN EACH EYE.
 *
 *     node tools/s498-probe.mjs --port 5860 --build before|after --look xr|desktop|phone [--ways offer,shelf,link] [--out <dir>]
 *     node tools/s498-probe.mjs --port 5860 --build before|after --look xr --video arrive|face [--out <dir>]
 *
 * `?era=4`, each state by its review jump, then the visitor's own presses: L's offer at the catch-up's end (`lg-take`, Bring it, on
 * the glass through the shell's own handleClick), or Not now (`lg-later`) and then a press on the lit set on her shelf (in the
 * headset a controller's ray from the head to the set's glass, select; on the computer a real click where the set is drawn; on a
 * phone a tap there), or Mum's link on L's mail card (`hedge-link`). The fiction's own time is run in 0.1 s frames (the app's own
 * update loop).
 *
 * THE HEADSET is tools/s437-frame-probe.mjs's two-eye session (as tools/s445-probe.mjs): two eyes 64 mm apart, each with its own
 * projection at the Quest 3's field as his plate read it (94° across, 99° tall a eye; the wider half OUTWARD: 52° out, 42° in;
 * 47° up, 52° down). The set's box (its meshes' world bounds: ears and tuft included) and the monitor's glass (its plane's four
 * corners, the headset's ×1.2 glass) are measured in each eye's OWN view and projection as the engine drew that frame
 * (`camera.xr.views.list[k]`: viewOffMat, projMat): every corner's angle from that eye's centre against that eye's four edges, the
 * least margin in degrees (negative: past the edge, cut). Measured with the head as it was when she pressed (on the screen), and
 * turned toward the set by the plan's own `headTurn`, at the monitor's pitch and 10° under and over it; and a sweep (yaw −10 … +40
 * toward the set, pitch −8). Stills: both eyes side by side (2560 × 1440: left eye, right eye). Draw calls a eye at the moment.
 *
 * `--video arrive`: the set arriving (Bring it), the left eye, 15 frames a second of the fiction. `--video face`: brought, then the
 * headset brought to her face in Act III (`a3-vr`): the set going back by itself.
 *
 * Writes <out>/probes/s498-<look>-<build>.json, the stills to <out>/<build>/<look>/, the videos to <out>/video/<build>/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const BUILD = flag('build', 'after');
const LOOK = flag('look', 'xr');
const WAYS = flag('ways', 'offer,shelf,link').split(',').filter(Boolean);
const VIDEO = flag('video', '');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job46/A'));
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const EYE = { outer: 52, total: 94, up: 47, down: 52, ipd: 0.064 };
const MARGIN = 1;   // degrees inside each eye's edge
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const report = { look: LOOK, build: BUILD, video: VIDEO || null, eye: { ...EYE, inner: EYE.total - EYE.outer, marginDeg: MARGIN }, at: new Date().toISOString(), ways: {}, checks: [] };
const check = (id, what, ok, detail = '') => { report.checks.push({ id, what, ok, detail }); console.log(`${ok === null ? 'NOTE' : ok ? 'ok  ' : 'FAIL'} ${id}: ${what}`); };
const save = () => fs.writeFileSync(path.join(PROBES, `s498-${VIDEO ? `video-${VIDEO}` : LOOK}-${BUILD}.json`), JSON.stringify(report, null, 1));
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); try { save(); await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s437-frame-probe.mjs `xrTwoEyes`, as tools/s445-probe.mjs; a controller added) ───────────────
function xrTwoEyes(cfg) {
  window.__viewer = { x: 0, y: 1.2, z: 0, yaw: 0, pitch: 0 };
  window.__eyes = { outer: cfg.outer, total: cfg.total, up: cfg.up, down: cfg.down, ipd: cfg.ipd };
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
        cb(t, frame);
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

const urlFor = () => `http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`;
async function openPage(look) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  if (look === 'phone') await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else if (look === 'xr') { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { ...EYE, width: 2560, height: 1440 }); }
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto(urlFor(), { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose, { timeout: 240000 });
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
  await wait(4000);
  for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (look === 'xr') {
    await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
    await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
    await page.evaluate(() => {
      Object.assign(window.__viewer, { yaw: 0, pitch: -8 });
      const a = window.__app, head = a.root.findByName('camera');
      a.on('update', () => { const p = a.root.findByName('xr-debug'); if (p) p.enabled = false; });
      // a controller: its ray from the head along `__aim` (a press), else pointed down at the lap (nothing hovered in a still)
      window.__aim = null;
      const src = { targetRayMode: 'tracked-pointer', handedness: 'right', hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] },
        getOrigin: () => head.getPosition().clone(),
        getDirection: () => (window.__aim ? window.__aim.clone() : head.forward.clone().mulScalar(0.3).add(head.up.clone().mulScalar(-1)).normalize()),
        getPosition: () => head.getPosition().clone(), getRotation: () => head.getRotation().clone() };
      window.__controller = src; a.xr.input.fire('add', src);
    });
    await wait(1500);
  }
  await installPts(page);
  return { page, errors };
}

const A = 'window.__os.e4.browser.acts';
const S = `${A}.screen`;
const HIT = (id) => `(window.__os.e4.browser.hits.some((h) => h.id === '${id}') || window.__os.e4.visorHits.some((h) => h.id === '${id}'))`;
const TV26 = `(window.__teachingTv().tvs.find((t) => t.tape === '2026'))`;
const ff = (page, s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const freeze = (page, on) => page.evaluate((on) => { window.__app.timeScale = on ? 0 : 1; }, on);
const pressId = (page, id) => page.evaluate((id) => {
  const e4 = window.__os.e4, b = e4.browser;
  const h = b.hits.find((r) => r.id === id);
  if (h) return e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2);
  const v = e4.visorHits.find((r) => r.id === id);
  if (v) { e4.handleClick(v.x + v.w / 2, v.y + v.h / 2); return true; }
  return false;
}, id);
async function untilFf(page, src, maxSec = 300, step = 2) {
  for (let t = 0; t < maxSec; t += step) { if (await page.evaluate(`!!(${src})`)) return true; await ff(page, step); await wait(30); }
  return page.evaluate(`!!(${src})`);
}
async function runSteps(page, steps, log) {
  for (const [kind, a, ms, st] of steps) {
    if (kind === 'tick') { await ff(page, a); continue; }
    if (kind === 'press') { const ok = await pressId(page, a); log.push(`press ${a}: ${!!ok}`); await wait(350); continue; }
    if (kind === 'voiceoff') { const on = await page.evaluate(() => window.__os.e4.browser.acts.screen.voiceOn); if (on) await pressId(page, 'l-voice'); log.push(`voice off (was ${on})`); continue; }
    if (kind === 'ff') { const ok = await untilFf(page, a, ms ?? 120, st ?? 2); log.push(`ff-until ${a.slice(0, 80)}: ${ok}`); continue; }
    if (kind === 'eval') { const r = await page.evaluate(a); log.push(`eval: ${JSON.stringify(r)}`); continue; }
  }
}
const MAILCARD = [['ff', `${HIT('l-next')} && ${S}.cardNow === 'mail'`, 200, 0.5], ['tick', 1.2]];
const TO_END = [['ff', `${HIT('l-next')} && ${S}.cardNow === 'photos'`, 120, 0.2], ['press', 'l-next'], ['ff', `${HIT('l-next')} && ${S}.cardNow === 'lastnight'`, 60, 0.2], ['press', 'l-next']];
const tvNow = (page) => page.evaluate(() => {
  const t = window.__teachingTv().tvs.find((x) => x.tape === '2026'), i = window.__teachingTv.inst('2026');
  return { state: t.state, pose: t.pose, beside: t.beside, fitted: i?.fitted ?? null, k: i ? +i.set.root.getLocalScale().x.toFixed(3) : null };
});
const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };
const grabEyes = (page) => page.evaluate(() => new Promise((res) => { window.__grab = res; }));

/** the way to the moment, then the press that brings it; returns when the set is beside the screen (held) */
async function bring(page, way, look, log) {
  await freeze(page, true);
  await runSteps(page, [['voiceoff']], log);
  if (way === 'link') {
    await page.evaluate(() => window.__os.debugJump('e4Act1Mail')); await wait(800);
    await runSteps(page, MAILCARD.concat([['press', 'hedge-link']]), log);
  } else {
    await page.evaluate(() => window.__os.debugJump('e4Act1Photos')); await wait(800);
    await runSteps(page, TO_END.concat([['ff', `${S}.cardNow === 'end'`, 60, 0.1], ['ff', HIT('lg-take'), 60, 0.1]]), log);
    if (way === 'offer') await runSteps(page, [['press', 'lg-take']], log);
    else {
      await runSteps(page, [['press', 'lg-later'], ['tick', 3]], log);
      const at = await page.evaluate(() => window.__teachingTv().tvs.find((t) => t.tape === '2026').targets.glass);
      log.push(`the lit set's glass at ${JSON.stringify(at?.map((v) => +v.toFixed(3)))}`);
      if (look === 'xr') {
        // the head turned to her shelf (one presses what one looks at), then a controller's ray from the head to the set's glass
        //   (in the presentation's own space), select; the head comes back to the screen for the measures
        const toShelf = await page.evaluate((w) => {
          const a = window.__app, mon = a.root.findByName('era3-device-monitor').getPosition(), V = mon.constructor, c = window.__xrComfort;
          const E = c.logicalPoint(a.root.findByName('camera').getPosition().clone()), sh = new V(w[0], w[1], w[2]);
          const h = (p) => Math.atan2(-(p.x - E.x), -(p.z - E.z)) * 180 / Math.PI, el = (p) => Math.atan2(p.y - E.y, Math.hypot(p.x - E.x, p.z - E.z)) * 180 / Math.PI;
          let dy = h(sh) - h(mon); dy = ((dy + 540) % 360) - 180;
          return { yaw: +dy.toFixed(1), pitch: +(el(sh) - el(mon) - 8).toFixed(1) };
        }, at);
        await setView(page, toShelf.yaw, toShelf.pitch);
        log.push(`the head turned to the shelf: ${JSON.stringify(toShelf)}`);
        const r = await page.evaluate((w) => {
          const a = window.__app, head = a.root.findByName('camera'), V = head.getPosition().constructor, c = window.__xrComfort;
          const P = c?.physicalPoint ? c.physicalPoint(new V(w[0], w[1], w[2])) : new V(w[0], w[1], w[2]);
          window.__aim = P.clone().sub(head.getPosition()).normalize();
          const s = window.__controller; a.xr.input.fire('selectstart', s); a.xr.input.fire('select', s); a.xr.input.fire('selectend', s);
          window.__aim = null; return true;
        }, at);
        log.push(`controller select on the shelf set: ${r}`);
      } else {
        // her look turned to her shelf (her drag; the seat does not move), then a real click (a tap on the phone) where the set is drawn
        await page.evaluate((w) => {
          const p = window.__camPose(), dx = w[0] - p.x, dy = w[1] - p.y, dz = w[2] - p.z, len = Math.hypot(dx, dy, dz);
          window.__camFree(p.x, p.y, p.z, Math.asin(dy / len) * 180 / Math.PI, Math.atan2(-dx, -dz) * 180 / Math.PI); window.__app.update(0);
        }, at);
        await wait(600);
        const sp = await page.evaluate((w) => { const cam = window.__app.root.findByName('camera'); const s = cam.camera.worldToScreen(new (cam.getPosition().constructor)(w[0], w[1], w[2])); return { x: s.x, y: s.y, z: s.z }; }, at);
        await freeze(page, false);
        if (look === 'phone') await page.touchscreen.tap(sp.x, sp.y); else await page.mouse.click(sp.x, sp.y);
        await wait(400); await freeze(page, true);
        log.push(`${look === 'phone' ? 'tap' : 'click'} on the shelf set at ${Math.round(sp.x)},${Math.round(sp.y)}`);
      }
    }
  }
  const ok = await untilFf(page, `${TV26}.pose === 'held'`, 20, 0.1);
  await ff(page, 0.5);
  log.push(`held: ${ok}`);
  return ok;
}

/** the set's corners (each of its meshes' own box, oriented, ears and tuft included) and the monitor glass's four corners, in the
 *  headset's PHYSICAL space (xrComfort rebases the world for drawing: src/frame/xrComfort.ts `physicalPoint`), as each eye drew them */
const installPts = (page) => page.evaluate(() => {
  window.__s498pts = () => {
    const a = window.__app, set = window.__teachingTv.inst('2026').set.root, mon = a.root.findByName('era3-device-monitor'), V = mon.getPosition().constructor;
    const phys = (v) => (a.xr?.active && window.__xrComfort?.physicalPoint ? window.__xrComfort.physicalPoint(v.clone()) : v);
    const box = [];
    let lo = null, hi = null;
    for (const r of set.findComponents('render')) {
      if (!r.entity.enabled) continue;
      for (const mi of r.meshInstances) {
        if (!mi.visible || !mi.mesh?.aabb) continue;
        const b = mi.mesh.aabb, mn = b.getMin(), mx = b.getMax(), wt = mi.node.getWorldTransform();
        for (const x of [mn.x, mx.x]) for (const y of [mn.y, mx.y]) for (const z of [mn.z, mx.z]) {
          const w = new V(); wt.transformPoint(new V(x, y, z), w);
          lo = lo ? [Math.min(lo[0], w.x), Math.min(lo[1], w.y), Math.min(lo[2], w.z)] : [w.x, w.y, w.z]; hi = hi ? [Math.max(hi[0], w.x), Math.max(hi[1], w.y), Math.max(hi[2], w.z)] : [w.x, w.y, w.z];
          const p = phys(w); box.push([p.x, p.y, p.z]);
        }
      }
    }
    const wt = mon.getWorldTransform();
    const glass = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => { const o = new V(); wt.transformPoint(new V(x, 0, z), o); const p = phys(o); return [p.x, p.y, p.z]; });
    return { box, glass, lo, hi };
  };
});
/** in the headset: the set's box and the monitor's glass in each eye's own view and projection (this frame's), margins in degrees */
const eyesNow = (page) => page.evaluate((MARGIN) => {
  const a = window.__app, cam = a.root.findByName('camera').camera, views = cam.camera?.xr?.views?.list ?? cam.xr?.views?.list ?? a.xr?.views?.list;
  if (!views || views.length < 2) return { error: 'no views' };
  const { box, glass, lo, hi } = window.__s498pts();
  const deg = (r) => r * 180 / Math.PI;
  const eyeOf = (v) => {
    const P = v.projMat.data, M = v.viewOffMat.data;
    const half = { L: deg(Math.atan((1 - P[8]) / P[0])), R: deg(Math.atan((1 + P[8]) / P[0])), U: deg(Math.atan((1 + P[9]) / P[5])), D: deg(Math.atan((1 - P[9]) / P[5])) };
    const ang = ([x, y, z]) => {   // the point in this eye's space (column-major view matrix), then its angles from the eye's axis
      const ex = M[0] * x + M[4] * y + M[8] * z + M[12], ey = M[1] * x + M[5] * y + M[9] * z + M[13], ez = M[2] * x + M[6] * y + M[10] * z + M[14];
      const fwd = -ez; return { h: deg(Math.atan2(ex, fwd)), v: deg(Math.atan2(ey, fwd)), front: fwd > 0.05 };
    };
    // the least margin of a set of points to this eye's four edges (rectilinear: the tangent of each angle against the edge's)
    const margin = (pts) => {
      let m = Infinity, worst = null;
      for (const p of pts) { const q = ang(p); if (!q.front) return { m: -90, worst: 'behind' };
        const e = [['left', half.L + q.h], ['right', half.R - q.h], ['up', half.U - q.v], ['down', half.D + q.v]];
        for (const [side, d] of e) if (d < m) { m = d; worst = side; } }
      return { m: +m.toFixed(1), worst };
    };
    const hs = box.map(ang);
    return { marginOf: margin, half: Object.fromEntries(Object.entries(half).map(([k, x]) => [k, +x.toFixed(1)])), set: margin(box), glass: margin(glass),
      setH: [+Math.min(...hs.map((q) => q.h)).toFixed(1), +Math.max(...hs.map((q) => q.h)).toFixed(1)], setV: [+Math.min(...hs.map((q) => q.v)).toFixed(1), +Math.max(...hs.map((q) => q.v)).toFixed(1)] };
  };
  const L = eyeOf(views[0]), R = eyeOf(views[1]);
  const whole = (e, k) => e[k].m >= MARGIN;
  // each glass corner in at least one eye: its larger margin of the two, the least over the corners
  const gEither = +Math.min(...glass.map((p) => Math.max(L.marginOf([p]).m, R.marginOf([p]).m))).toFixed(1);
  // the set's box against the monitor's glass, as the left and right eyes see them: does any of the set lie over the glass?
  delete L.marginOf; delete R.marginOf;
  return { viewer: { ...window.__viewer }, left: L, right: R, setWholeBoth: whole(L, 'set') && whole(R, 'set'), glassWholeBoth: whole(L, 'glass') && whole(R, 'glass'), glassEither: gEither, glassWholeEither: gEither >= MARGIN,
    box: { lo: lo.map((v) => +v.toFixed(3)), hi: hi.map((v) => +v.toFixed(3)) }, glass: glass.map((p) => p.map((v) => +v.toFixed(3))) };
}, MARGIN);
/** the set never over the monitor's glass, from the eye (the set's projected box against the glass's, in each eye's angles) */
const overlapNow = (page) => page.evaluate(() => {
  const a = window.__app, cam = a.root.findByName('camera').camera, views = cam.camera?.xr?.views?.list ?? cam.xr?.views?.list;
  const { box, glass } = window.__s498pts();
  return views.map((v) => {
    const M = v.viewOffMat.data, p2 = ([x, y, z]) => { const ex = M[0] * x + M[4] * y + M[8] * z + M[12], ey = M[1] * x + M[5] * y + M[9] * z + M[13], ez = M[2] * x + M[6] * y + M[10] * z + M[14]; return [ex / -ez, ey / -ez]; };
    const s = box.map(p2), g = glass.map(p2), r = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
    const [sx0, sy0, sx1, sy1] = r(s), [gx0, gy0, gx1, gy1] = r(g);
    const gapDeg = sx0 >= gx1 ? Math.atan(sx0) - Math.atan(gx1) : gx0 >= sx1 ? Math.atan(gx0) - Math.atan(sx1) : -1;
    return { side: sx0 >= gx1 ? 'right' : gx0 >= sx1 ? 'left' : 'over', gapDeg: +(gapDeg * 180 / Math.PI).toFixed(1) };
  });
});
const setView = async (page, yaw, pitch) => { await page.evaluate((y, p) => Object.assign(window.__viewer, { yaw: y, pitch: p }), yaw, pitch); await wait(350); };
const draws = async (page) => { await page.evaluate(() => { window.__dc = []; window.__dcOn = true; }); await wait(900); return page.evaluate(() => { window.__dcOn = false; const d = window.__dc || []; return { n: d.length, max: d.length ? Math.max(...d) : null, min: d.length ? Math.min(...d) : null }; }); };

// ── a debug look (not a check): where the eyes are, and what the set's meshes span ──────────────────────────────────────────────
if (flag('debug', '') === '1') {
  const { page } = await openPage('xr');
  await freeze(page, true);
  await page.evaluate(() => window.__os.debugJump('e4Act1Mail')); await wait(800);
  await page.evaluate(() => window.__teachingTv.beside());
  await untilFf(page, `${TV26}.pose === 'held'`, 20, 0.1); await ff(page, 0.5); await setView(page, 0, -8);
  const d = await page.evaluate(() => {
    const a = window.__app, camE = a.root.findByName('camera'), cam = camE.camera, views = cam.camera?.xr?.views?.list ?? cam.xr?.views?.list;
    const cp = camE.getPosition(), pp = camE.parent?.getPosition();
    const eyes = views.map((v) => { const I = v._viewInvOffMat?.data ?? null, M = v.viewOffMat.data; return { inv: I ? [I[12], I[13], I[14]].map((x) => +x.toFixed(3)) : null, m14: [M[12], M[13], M[14]].map((x) => +x.toFixed(3)) }; });
    const set = window.__teachingTv.inst('2026').set.root;
    const mis = [];
    for (const r of set.findComponents('render')) for (const mi of r.meshInstances) { const c = mi.aabb.center, h = mi.aabb.halfExtents; mis.push({ e: r.entity.name, en: r.entity.enabled, vis: mi.visible, c: [c.x, c.y, c.z].map((x) => +x.toFixed(3)), h: [h.x, h.y, h.z].map((x) => +x.toFixed(3)) }); }
    const sp = set.getPosition();
    return { cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(3)), parent: camE.parent?.name, parentPos: pp ? [pp.x, pp.y, pp.z].map((x) => +x.toFixed(3)) : null, eyes, setRoot: [sp.x, sp.y, sp.z].map((x) => +x.toFixed(3)), k: set.getLocalScale().x, mis };
  });
  console.log(JSON.stringify(d, null, 1));
  await done(); process.exit(0);
}
// ── THE HEADSET: each way, measured in both eyes ──────────────────────────────────────────────────────────────────────────────────
if (!VIDEO && LOOK === 'xr') {
  for (const way of WAYS) {
    const { page, errors } = await openPage('xr');
    const log = [];
    const ok = await bring(page, way, 'xr', log);
    const tv = await tvNow(page);
    const W = { log, held: ok, tv, errors };
    // 1 as she pressed: the head on the screen (yaw 0, pitch −8: the mock's look at the monitor after the seat's calibration)
    await setView(page, 0, -8);
    W.asPressed = await eyesNow(page);
    W.overAsPressed = await overlapNow(page);
    W.draws = await draws(page);
    png(path.join(OUT, BUILD, 'xr', `${way}-as-pressed.png`), await grabEyes(page));
    // 2 the head turned toward the set by the plan's own turn (after: `fitted.headTurn`; before: toward the set's centre), the monitor's
    //   pitch and 10° under and over it
    const setSide = W.asPressed.left.setH[0] + W.asPressed.left.setH[1] > 0 ? 'right' : 'left';
    const centreTurn = Math.round(Math.abs((W.asPressed.left.setH[0] + W.asPressed.left.setH[1] + W.asPressed.right.setH[0] + W.asPressed.right.setH[1]) / 4 + (W.asPressed.left.setH[0] + W.asPressed.right.setH[0] < 0 ? 0 : 0)) / 2);
    const turn = tv.fitted?.headTurn ?? centreTurn;
    const sgn = setSide === 'right' ? -1 : 1;   // the mock's yaw: + turns the head left
    W.setSide = setSide; W.turn = { deg: turn, from: tv.fitted?.headTurn !== undefined ? 'the plan (headTurn)' : 'half the way to the set\'s centre' };
    W.turned = [];
    for (const dp of [0, -10, 10]) { await setView(page, sgn * turn, -8 + dp); W.turned.push({ pitch: -8 + dp, ...(await eyesNow(page)) }); }
    await setView(page, sgn * turn, -8);
    png(path.join(OUT, BUILD, 'xr', `${way}-turned.png`), await grabEyes(page));
    // 3 a sweep: the head from 10° the other way to 40° toward the set, pitch −8
    W.sweep = [];
    for (let y = -10; y <= 40; y += 5) { await setView(page, sgn * y, -8); const e = await eyesNow(page); W.sweep.push({ toward: y, setL: e.left.set.m, setR: e.right.set.m, glassL: e.left.glass.m, glassR: e.right.glass.m }); }
    await setView(page, 0, -8);
    report.ways[way] = W;
    const ap = W.asPressed, best = W.turned;
    console.log(`${way}: held ${ok} · fitted ${JSON.stringify(tv.fitted)} · as pressed set L ${ap.left.set.m}° (${ap.left.set.worst}) R ${ap.right.set.m}° · turned ${turn}°: set L ${best.map((b) => b.left.set.m).join('/')} R ${best.map((b) => b.right.set.m).join('/')} · glass L ${best.map((b) => b.left.glass.m).join('/')} R ${best.map((b) => b.right.glass.m).join('/')} · draws ${W.draws.max}`);
    check(`${way}-held`, `${way}: her press brings the set beside the screen`, ok && tv.beside, tv);
    check(`${way}-turned-both`, `${way}: with the head turned toward it (${turn}°), the set (ears and tuft) whole in BOTH eyes, ≥${MARGIN}° inside each edge, at the monitor's pitch and 10° under and over it`, best.every((b) => b.setWholeBoth), best.map((b) => ({ pitch: b.pitch, L: b.left.set, R: b.right.set })));
    check(`${way}-turned-glass`, `${way}: and the whole monitor glass in view at the same turn (each corner inside at least one eye, ≥${MARGIN}°)`, best.every((b) => b.glassWholeEither), best.map((b) => ({ pitch: b.pitch, either: b.glassEither, L: b.left.glass, R: b.right.glass })));
    check(`${way}-turned-glass-both`, `${way}: the whole glass in BOTH eyes at that turn (measured, not passed or failed)`, null, best.map((b) => ({ pitch: b.pitch, L: b.left.glass, R: b.right.glass })));
    check(`${way}-clear`, `${way}: the set never over the monitor's glass, in either eye`, W.overAsPressed.every((o) => o.side !== 'over'), W.overAsPressed);
    check(`${way}-draws`, `${way}: draw calls a eye at the moment ≤ 75`, W.draws.max !== null && W.draws.max <= 75, W.draws);
    check(`${way}-console`, `${way}: no console errors`, errors.length === 0, errors.slice(0, 3));
    save();
    await page.close();
  }
}

// ── THE COMPUTER AND THE PHONE: stills at the same moment (compare before/after) ─────────────────────────────────────────────────
if (!VIDEO && LOOK !== 'xr') {
  for (const way of WAYS) {
    const { page, errors } = await openPage(LOOK);
    const log = [];
    const ok = await bring(page, way, LOOK, log);
    await freeze(page, true); await ff(page, 0); await wait(600);
    const tv = await tvNow(page);
    const pose = await page.evaluate(() => { const i = window.__teachingTv.inst('2026'), r = i.set.root, p = r.getPosition(), q = r.getRotation(); return { p: [p.x, p.y, p.z].map((v) => +v.toFixed(4)), q: [q.x, q.y, q.z, q.w].map((v) => +v.toFixed(4)), k: +r.getLocalScale().x.toFixed(4), cam: window.__camPose() }; });
    const file = path.join(OUT, BUILD, LOOK, `${way}.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.screenshot({ path: file });
    report.ways[way] = { log, held: ok, tv, pose, errors };
    console.log(`${LOOK} ${way}: held ${ok} · ${JSON.stringify(tv.fitted)} · set at ${JSON.stringify(pose.p)} k ${pose.k}`);
    check(`${LOOK}-${way}-held`, `${LOOK} ${way}: her press brings the set to her`, ok, tv);
    check(`${LOOK}-${way}-console`, `${LOOK} ${way}: no console errors`, errors.length === 0, errors.slice(0, 3));
    save();
    await page.close();
  }
}

// ── THE VIDEOS: the left eye, 15 frames a second of the fiction ───────────────────────────────────────────────────────────────────
async function film(page, dir, seconds, before = null) {
  fs.mkdirSync(dir, { recursive: true });
  const n = Math.round(seconds * 15);
  const poses = [];
  for (let i = 0; i < n; i++) {
    if (before) await before(i);
    await page.evaluate(() => { const a = window.__app; a.timeScale = 1; a.update(1 / 15); a.timeScale = 0; });
    const url = await grabEyes(page);
    png(path.join(dir, `f${String(i).padStart(4, '0')}.png`), url);
    poses.push(await tvNow(page).then((t) => t.pose));
  }
  return poses;
}
function encode(dir, out) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '15', '-i', path.join(dir, 'f%04d.png'), '-vf', 'crop=1280:1440:0:0,scale=720:-2', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', out]);
}
if (VIDEO) {
  const { page, errors } = await openPage('xr');
  const log = [];
  const vdir = path.join(OUT, 'video', BUILD);
  const frames = path.join(OUT, 'video', BUILD, `_frames-${VIDEO}`);
  fs.rmSync(frames, { recursive: true, force: true });
  if (VIDEO === 'arrive') {
    // to the offer, then Bring it; the head on the screen, then (at 2 s) turned toward the set over 1.5 s
    await freeze(page, true);
    await runSteps(page, [['voiceoff']], log);
    await page.evaluate(() => window.__os.debugJump('e4Act1Photos')); await wait(800);
    await runSteps(page, TO_END.concat([['ff', `${A}.screen.cardNow === 'end'`, 60, 0.1], ['ff', HIT('lg-take'), 60, 0.1]]), log);
    await freeze(page, true); await setView(page, 0, -8);
    await runSteps(page, [['press', 'lg-take']], log);
    await freeze(page, true);
    // the head on the screen while it comes (3 s), then turned toward it over 1.5 s by the plan's own turn (before: the same 24°,
    //   so the two films match), then held 1 s. The mock's yaw: + turns the head left; the set stands to the right in both builds.
    const turnDeg = BUILD === 'after' ? ((await tvNow(page)).fitted?.headTurn ?? 24) : 24;
    const poses = await film(page, frames, 5.5, async (i) => { if (i >= 45 && i <= 67) await setView(page, -turnDeg * ((i - 45) / 22), -8); });
    const headTurn = turnDeg;
    report.arrive = { poses: [...new Set(poses)], log, errors, headTurn };
    encode(frames, path.join(vdir, 'arrive-left-eye.mp4'));
  } else {
    // Act III: the set brought beside the screen (Mum's link's own bring), then the headset to her face (a3-vr): it goes back by itself
    await freeze(page, true);
    await page.evaluate(() => window.__os.debugJump('e4Act3')); await wait(800);
    await runSteps(page, [['voiceoff'], ['ff', HIT('a3-vr'), 60, 0.5], ['eval', 'window.__teachingTv.beside()'], ['ff', `${TV26}.pose === 'held'`, 20, 0.1], ['tick', 0.5]], log);
    await freeze(page, true); await setView(page, 0, -8);
    const before = await tvNow(page);
    let pressed = false;
    // her press on the session's door (a3-vr), the headset made ready; then (as her grab does: era3Devices' carry, app.ts) the
    //   headset to her face — `wear()`, the moment the set goes back (tools/s445-probe.mjs e09 did the same)
    log.push(`press a3-vr: ${await pressId(page, 'a3-vr')}`);
    log.push(`ready: ${await untilFf(page, 'window.__os.e4.deviceReady', 20, 0.1)}`);
    await freeze(page, true);
    const poses = await film(page, frames, 5, async (i) => { if (i === 15 && !pressed) { pressed = true; await page.evaluate(() => window.__os.e4.wear()); log.push('wear (the headset to her face)'); await freeze(page, true); } });
    const after = await tvNow(page);
    report.face = { before, after, poses: [...new Set(poses)], log, errors };
    check('face-goes-back', 'the headset brought to her face: the set goes back by itself', before.pose === 'held' && (after.pose === 'rest' || after.pose === 'returning'), { before: before.pose, after: after.pose });
    encode(frames, path.join(vdir, 'face-left-eye.mp4'));
  }
  fs.rmSync(frames, { recursive: true, force: true });
  save();
  await page.close();
}
save();
await done();
