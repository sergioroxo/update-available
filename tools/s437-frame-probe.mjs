#!/usr/bin/env node
/**
 * ⚑ S437 (UiB job 41 B3, B13, B16) — THE POPPING, THE UPDATE SCREEN AND THE GAMES, MEASURED IN AN EMULATED HEADSET WITH TWO EYES.
 *
 *     node tools/s437-frame-probe.mjs --port 5842 --label before|after [--out <dir>] [--only pop,update,games,stills] [--extra '&xrcull=engine']
 *
 * Headless Chrome, never a Quest. A mocked XRSession (the shape of tools/xr-monitor-check.mjs and tools/s430-headset-probe.mjs)
 * drives PlayCanvas's real XR loop, with what those probes never had: TWO EYES, each at its own place (IPD 64 mm) and with its own
 * projection at the Quest 3's field as his plate read it (`fov 94x99` per eye), the wider half of each eye's field to the OUTSIDE
 * (a headset's lens centres sit inside its panels' centres, so each eye sees further outward than inward). How far apart the two
 * halves are is not on the plate: the probe runs a spread of splits (`--splits 47,50,52,54`: the outer half in degrees, the inner
 * 94 less it; 47 is a symmetric eye) and says what each does.
 *
 *  pop     Each eye's own frustum against what the engine kept, at every frame the head is turned (yaw −30…+30 by 5°, pitch 0 and
 *          −20): an instance the engine culled that EITHER eye's own frustum holds (the engine's own sphere test, eye by eye) is a
 *          thing missing from that eye — the popping. Counted at the three seats (1997 Daniel, 2016 Vera, 2026 Maya). The seat's
 *          cull (seatCull.ts) runs before and its hidden instances are left out (they are behind walls, its own proof is S396's).
 *  update  2016's update notice and terms in the session: the frame's own work (ms, the session's rAF callback) and the texture
 *          uploads per frame (count, bytes, mip chains), read off the device's own WebGL context. Lambient's balloon after the
 *          training, the same.
 *  games   2026's console game (MATCH MADE SIMPLE) and 2016's phone game (Floppy Sheep): the same numbers, playing.
 *  stills  Both eyes of the session, 2560 × 1440 (each eye 1280 × 1440), at Vera's seat turned −30, 0, +30: what each eye draws.
 *
 * Writes <out>/probes/s437-<label>.json and the stills to <out>/<label>/.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LABEL = flag('label', 'after');
const OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-28/job41/S437'));
const ONLY = flag('only', 'pop,update,games,stills').split(',').filter(Boolean);
const EXTRA = flag('extra', '');
const SPLITS = flag('splits', '47,50,52,54').split(',').map(Number);
const want = (k) => ONLY.includes(k);
const SHOTS = path.join(OUT, LABEL);
const PROBES = path.join(OUT, 'probes');
fs.mkdirSync(PROBES, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const REPORT = path.join(PROBES, `s437-${LABEL}.json`);
const report = fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, 'utf8')) : { label: LABEL, out: {} };
report.at = new Date().toISOString(); report.extra = EXTRA;
const save = () => fs.writeFileSync(REPORT, JSON.stringify(report, null, 1));
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 900000,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] });

// ── the session mock: two eyes, each its own place and projection ─────────────────────────────────────────────────────────────────
function xrTwoEyes(cfg) {
  window.__viewer = { x: 0, y: 1.2, z: 0, yaw: 0, pitch: 0 };
  window.__eyes = { outer: cfg.outer, total: 94, up: 47, down: 52, ipd: 0.064 };
  const rad = Math.PI / 180;
  const quatOf = (yaw, pitch) => {
    const cy = Math.cos(yaw * rad / 2), sy = Math.sin(yaw * rad / 2), cp = Math.cos(pitch * rad / 2), sp = Math.sin(pitch * rad / 2);
    return { x: cy * sp, y: sy * cp, z: -sy * sp, w: cy * cp };   // yaw about Y, then pitch about X
  };
  const rotate = (q, v) => {   // q · v · q⁻¹
    const { x, y, z, w } = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
    return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
  };
  /** an OpenGL projection from the four half-angles (degrees), as WebXR hands it over (column-major) */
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
          // the outer half is the wider: the left eye's left, the right eye's right
          const left = side < 0 ? E.outer : inner, right = side < 0 ? inner : E.outer;
          return { eye, projectionMatrix: projection(left, right, E.up, E.down, n, f), transform: new XRRigidTransform({ x: v.x + o[0], y: v.y + o[1], z: v.z + o[2] }, q) };
        });
        const frame = { session: this, getViewerPose: () => ({ transform: head, views }), getPose: () => ({ transform: head }) };
        const t0 = performance.now(); cb(t, frame); (window.__cbMs ??= []).push(performance.now() - t0);
        // the frame's draws per eye (the engine draws each mesh once a view), less the debug plate when it was drawn
        if (window.__dcOn && window.__app) { const a = window.__app, pl = a.root.findByName('xr-debug')?.render?.meshInstances?.[0]; (window.__dc ??= []).push(Math.round(a.stats.drawCalls.total / 2) - (pl?.visibleThisFrame ? 1 : 0)); }
        // a still: both eyes as the layer holds them after this frame (read back, flipped, as a PNG)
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

/** both eyes of the next frame, written as a PNG (2560 × 1440 when the session was opened at that size) */
async function grab(page, file) {
  const url = await page.evaluate(() => new Promise((res) => { window.__grab = res; }));
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.writeFileSync(path.join(SHOTS, file), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`still ${path.join(SHOTS, file)}`);
}

/** a page at a seat, the session started (as Enter VR does) */
async function seated(query, { outer = 52, width = 960, height = 600, before = null } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 960, height: 600 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  await page.evaluateOnNewDocument(xrTwoEyes, { outer, width, height });
  await page.goto(`http://localhost:${PORT}/${query}${EXTRA}`, { waitUntil: 'load', timeout: 240000 });
  if (!query.includes('era=')) {   // 1997: the review route's Log in
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => (b.textContent || '').includes('Log in') && !b.disabled), { timeout: 60000 }).catch(() => {});
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Log in')); if (b) b.click(); });
  }
  await page.waitForFunction(() => window.__app && window.__os && window.__xrComfort && window.__camPose, { timeout: 240000 });
  await wait(3000);
  for (let i = 0; i < 60; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  if (!query.includes('era=')) await page.evaluate(() => window.__os.debugJump('desktop'));
  if (query.includes('era=3')) await page.evaluate(() => { const g = window.__graceQueue?.(); if (!g) return; g.debugBeat('board'); g.seenTask = true; g.wotdSaid = true; g.waitSaid = true; g.lambLines = null; g.lambPriority = false; g.bump(); });
  await wait(1500);
  if (before) await before(page);
  await page.evaluate(() => { const a = window.__app; return new Promise((res, rej) => a.xr.start(a.root.findByName('camera').camera, 'immersive-vr', 'local', { callback: (e) => (e ? rej(e) : res()) })); });
  await page.waitForFunction(() => window.__app.xr.active && window.__xrComfort.calibrated && !window.__xrComfort.busy, { timeout: 60000 });
  await wait(1200);
  return { page, errors };
}

/** the cull audit, in the page: per frame, what each eye's own frustum holds against what the engine kept */
const AUDIT = () => {
  const app = window.__app, scene = app.scene, comp = scene.layers;
  const camEnt = app.root.findByName('camera'), Frustum = camEnt.camera.camera.frustum.constructor, Mat4 = camEnt.getWorldTransform().constructor;
  const eyesF = [new Frustum(), new Frustum()], vp = new Mat4();
  const sphere = { center: null, radius: 0 };
  const A = window.__audit = { frames: 0, wrong: new Map(), wrongFrames: 0, perFrame: [], keptOutOfView: 0, on: false };
  const visibleAt = new Set();
  scene.on('precull', (cc) => {
    if (!A.on) return;
    visibleAt.clear();
    for (const id of cc.layers) { const l = comp.getLayerById(id); if (l?.enabled) for (const mi of l.meshInstances) if (mi.visible) visibleAt.add(mi); }
  });
  scene.on('postcull', (cc) => {
    if (!A.on) return;
    const cam = cc.camera, views = cam.xr?.views?.list ?? [];
    if (views.length < 2) return;
    for (let k = 0; k < 2; k++) { vp.mul2(views[k].projMat, views[k].viewOffMat); eyesF[k].setFromMat4(vp); }
    let wrong = 0;
    const names = [];
    for (const id of cc.layers) {
      const l = comp.getLayerById(id);
      if (!l?.enabled) continue;
      const c = l.getCulledInstances(cam), kept = new Set([...c.opaque, ...c.transparent]);
      for (const mi of l.meshInstances) {
        if (!visibleAt.has(mi) || !mi.cull) continue;
        sphere.center = mi.aabb.center; sphere.radius = mi._aabb.halfExtents.length();
        const inL = eyesF[0].containsSphere(sphere) > 0, inR = eyesF[1].containsSphere(sphere) > 0;
        if ((inL || inR) && !kept.has(mi)) {
          wrong++;
          const name = `${l.name}:${mi.node?.name ?? '?'}${inL && inR ? '' : inL ? ' (left eye)' : ' (right eye)'}`;
          names.push(name); A.wrong.set(name, (A.wrong.get(name) ?? 0) + 1);
        }
        if (!inL && !inR && kept.has(mi)) A.keptOutOfView++;
      }
    }
    A.frames++; if (wrong) A.wrongFrames++;
    A.perFrame.push({ wrong, names: names.slice(0, 40) });
  });
};

const SEATS = [
  ['1997', '?reinterp=1&kiosk=0&debug=1&home=0'],
  ['2016', '?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0'],
  ['2026', '?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0']
];
const YAWS = [-30, -25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30];
const PITCHES = [0, -20];

if (want('pop')) {
  const P = report.out.pop ??= { splits: {} };   // splits from earlier runs with this label are kept
  for (const outer of SPLITS) {
    const S = P.splits[outer] = {};
    for (const [name, query] of SEATS) {
      const { page, errors } = await seated(query, { outer });
      await page.evaluate(AUDIT);
      const rows = [];
      for (const pitch of PITCHES) for (const yaw of YAWS) {
        await page.evaluate((yaw, pitch) => { Object.assign(window.__viewer, { yaw, pitch }); }, yaw, pitch);
        await wait(250);
        await page.evaluate(() => { const A = window.__audit; A.on = true; A.perFrame = []; window.__dc = []; window.__dcOn = true; });
        await wait(400);
        const r = await page.evaluate(() => { const A = window.__audit; A.on = false; window.__dcOn = false; const f = A.perFrame; return { frames: f.length, wrongMax: Math.max(0, ...f.map((x) => x.wrong)), names: [...new Set(f.flatMap((x) => x.names))], draws: Math.max(0, ...(window.__dc ?? []).slice(2)) }; });
        rows.push({ yaw, pitch, ...r });
      }
      const all = await page.evaluate(() => ({ frames: window.__audit.frames, wrongFrames: window.__audit.wrongFrames, keptOutOfView: window.__audit.keptOutOfView, wrong: [...window.__audit.wrong.entries()].sort((a, b) => b[1] - a[1]) }));
      S[name] = { ...all, drawsMax: Math.max(...rows.map((r) => r.draws)), rows: rows.map((r) => ({ yaw: r.yaw, pitch: r.pitch, frames: r.frames, wrongMax: r.wrongMax, draws: r.draws, names: r.names.slice(0, 12) })), errors };
      console.log(`pop outer ${outer}° ${name}: ${all.wrongFrames}/${all.frames} frames with something culled that an eye holds; poses with any: ${rows.filter((r) => r.wrongMax).length}/${rows.length}; worst ${Math.max(0, ...rows.map((r) => r.wrongMax))}; draws per eye, most ${S[name].drawsMax}`);
      for (const [n, c] of all.wrong.slice(0, 8)) console.log(`    ${c}× ${n}`);
      await page.close();
      save();
    }
  }
}


// ── the frame's own cost: uploads per frame and the frame's work, read off the device's own WebGL context ───────────────────
const GLWRAP = () => {
  const gl = window.__app.graphicsDevice.gl, M = window.__gl = { tex: 0, bytes: 0, ms: 0, mips: 0, mipMs: 0, big: 0, sizes: {} };
  const wrap = (name, dims) => { const f = gl[name].bind(gl); gl[name] = (...a) => {
    const t0 = performance.now(); const r = f(...a); M.ms += performance.now() - t0;
    if (a[1] !== 0) return r;   // level 0 only: a mip level is not an upload
    const [w, h] = dims(a); M.tex++; M.bytes += w * h * 4; if (w * h * 4 > 4e6) M.big++;
    const k = `${w}x${h}`; M.sizes[k] = (M.sizes[k] ?? 0) + 1; return r; }; };
  const src = (s) => (s && s.width ? [s.width, s.height] : [0, 0]);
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
    const per = (x) => +(x / n).toFixed(3);
    return { seconds: secs, frames: f.length, fps: +(f.length / secs).toFixed(1), frameMsMedian: q(0.5), frameMsP95: q(0.95), frameMsMax: +(s[s.length - 1] ?? 0).toFixed(1),
      framesOver13_9ms: f.filter((x) => x > 13.9).length,
      uploadsPerFrame: per(M.tex), mbPerFrame: +(M.bytes / n / 1e6).toFixed(3), bigUploadsPerFrame: per(M.big), mipChainsPerFrame: per(M.mips),
      uploadMsPerFrame: per(M.ms), mipMsPerFrame: per(M.mipMs), sizes: Object.fromEntries(Object.entries(M.sizes).sort((a, b) => b[1] - a[1]).slice(0, 6)),
      draws: window.__app.stats.drawCalls.total };
  }, secs);
}
/** the main thread's own time by function over `secs` (CDP's sampling profiler): the top self times, in ms a second */
async function profile(page, secs) {
  const cdp = await page.target().createCDPSession();
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  await wait(secs * 1000);
  const { profile: P } = await cdp.send('Profiler.stop');
  const dt = P.timeDeltas, byId = new Map(P.nodes.map((n) => [n.id, n])), self = new Map();
  for (let i = 0; i < P.samples.length; i++) { const n = byId.get(P.samples[i]); const f = n.callFrame; const k = `${f.functionName || '(anon)'} ${f.url.replace(/^.*\/(src|deps)\//, '$1/').replace(/\?.*$/, '')}:${f.lineNumber + 1}`; self.set(k, (self.get(k) ?? 0) + (dt[i] ?? 0)); }
  await cdp.detach();
  return [...self.entries()].filter(([k]) => !/^\((idle|program|garbage collector)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, us]) => [k, +(us / 1000 / secs).toFixed(2)]);
}
const show = (tag, m) => console.log(`${tag}: ${m.fps} fps (headless), frame work median ${m.frameMsMedian} ms p95 ${m.frameMsP95} ms, ${m.uploadsPerFrame} uploads/frame (${m.mbPerFrame} MB/frame, ${m.bigUploadsPerFrame} over 4 MB, ${m.mipChainsPerFrame} mip chains), draws ${m.draws}  ${JSON.stringify(m.sizes)}`);

// ═══ UPDATE · 2016's notice and terms, and Lambient's balloon ═════════════════════════════════════════════════════════════════
if (want('update')) {
  const U = report.out.update = {};
  const { page, errors } = await seated('?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0');
  await page.evaluate(GLWRAP);
  await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -6 }); });
  await wait(1000);
  U.board = await measure(page, 5); show('update · the board at rest', U.board);
  // Lambient's balloon (its taskbar button, asked), as after the training
  await page.evaluate(() => { const os = window.__os; os.lambyGuide.press('lg-tray'); os.dirty = true; });
  await wait(300);
  U.balloonUp = await page.evaluate(() => window.__os.lambyGuide.active);
  U.balloon = await measure(page, 5); show(`update · Lambient's balloon (up: ${U.balloonUp})`, U.balloon);
  await page.evaluate(() => { window.__os.lambyGuide.press('lg-ok'); window.__os.lambyGuide.press('lg-x'); });
  await wait(800);
  // the update: its notice, then its terms
  await page.evaluate(() => window.__os.armUpdate('u4'));
  await wait(2500);
  U.phase1 = await page.evaluate(() => window.__os.updateApp?.phase ?? null);
  U.notice = await measure(page, 6); show(`update · the notice (${U.phase1})`, U.notice);
  await page.evaluate(() => { const u = window.__os.updateApp; const h = u?.hits?.find((x) => x.id === 'update-now'); if (h) u.handleClick(h.x + 4, h.y + 4); });
  await wait(2500);
  U.phase2 = await page.evaluate(() => window.__os.updateApp?.phase ?? null);
  U.terms = await measure(page, 6); show(`update · the terms (${U.phase2})`, U.terms);
  await page.evaluate(() => { const u = window.__os.updateApp; const h = u?.hits?.find((x) => x.id === 'eula-readon'); if (h) u.handleClick(h.x + 4, h.y + 4); });
  await wait(1500);
  U.page = await page.evaluate(() => window.__os.updateApp?.page ?? null);
  U.terms2 = await measure(page, 4); show(`update · the terms, page ${U.page + 1}`, U.terms2);
  U.errors = errors;
  await page.close(); save();
}

// ═══ GAMES · 2016's phone game and 2026's console ═════════════════════════════════════════════════════════════════════════════
if (want('games')) {
  const G = report.out.games = {};
  {
    const { page, errors } = await seated('?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0');
    await page.evaluate(GLWRAP);
    await page.evaluate(() => { Object.assign(window.__viewer, { yaw: -17, pitch: -6 }); });
    await wait(1200);
    G.phoneIdle = await measure(page, 5); show('games · 2016, the Handset Window at rest', G.phoneIdle);
    await page.evaluate(() => { window.__graceQueue().debugBeat('floppyPlay'); });
    await wait(1500);
    await page.evaluate(() => { window.__tapper = setInterval(() => { const g = window.__graceQueue(); if (g.floppy.open) g.floppy.tap(90, 200); }, 400); });
    G.phonePlaying = await measure(page, 8); show('games · 2016, Floppy Sheep playing', G.phonePlaying);
    G.phoneProfile = await profile(page, 5); console.log('    main thread, ms a second:', JSON.stringify(G.phoneProfile));
    G.phoneGameOpen = await page.evaluate(() => window.__graceQueue().floppy.open);
    G.phoneDraws = await page.evaluate(() => window.__deviceDraws?.() ?? null);
    await page.evaluate(() => clearInterval(window.__tapper));
    G.phoneErrors = errors;
    await page.close(); save();
  }
  {
    const { page, errors } = await seated('?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0');
    await page.evaluate(GLWRAP);
    await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -10 }); });
    await wait(1200);
    G.consoleIdle = await measure(page, 5); show('games · 2026 at the desk, at rest', G.consoleIdle);
    // the console brought to her (Act II's Open it: the held device), and played
    G.brought = await page.evaluate(() => { const b = window.__os.e4?.browser; window.__consoleSession.light(); return b?.onConsole ? b.onConsole() : null; });
    await wait(2500);
    G.held = await page.evaluate(() => window.__heldDevices?.held('e4') ?? null);
    await page.evaluate(() => { let i = 0; window.__tapper = setInterval(() => { const s = window.__consoleSession; i++; s.tap(((i * 0.37) % 1) * 0.8 + 0.1, ((i * 0.61) % 1) * 0.7 + 0.15); }, 300); });
    // the game's own draw in her hands: how often, how long, how many rectangles a picture
    await page.evaluate(() => {
      const g = window.__consoleSession.heldGame?.(); if (!g) return;
      const D = window.__gameDraw = { n: 0, ms: 0, rects: 0, t0: performance.now() }, d = g.draw;
      g.draw = (c) => { const f = c.fillRect, own = Object.prototype.hasOwnProperty.call(c, 'fillRect'); let k = 0; c.fillRect = function (...a) { k++; return f.apply(this, a); }; const t0 = performance.now(); const r = d(c); D.ms += performance.now() - t0; D.n++; D.rects += k; if (own) c.fillRect = f; else delete c.fillRect; return r; };
    });
    G.consoleHeld = await measure(page, 8); show(`games · 2026, MATCH MADE SIMPLE in her hands (held: ${G.held})`, G.consoleHeld);
    // the same picture both ways (the 5×7 type's dots one by one, and merged: font57.ts), compared pixel by pixel, at 24 moments
    G.textSame = await page.evaluate(async () => {
      const set = window.__f57Merge; if (!set) return { available: false };
      const g = window.__consoleSession.heldGame(), mk = () => { const c = document.createElement('canvas'); c.width = 960; c.height = 540; return c.getContext('2d', { willReadFrequently: true }); };
      const a = mk(), b = mk(); let pictures = 0, differing = 0, worst = 0, rectsOff = 0, rectsOn = 0;
      const count = (ctx) => { let n = 0; const f = ctx.fillRect; ctx.fillRect = function (...q) { n++; return f.apply(this, q); }; return () => { delete ctx.fillRect; return n; }; };
      for (let i = 0; i < 24; i++) {
        await new Promise((r) => setTimeout(r, 250));
        for (const c of [a, b]) { c.fillStyle = '#123456'; c.fillRect(0, 0, 960, 540); }
        set(false); let done = count(a); g.draw(a); rectsOff += done();
        set(true); done = count(b); g.draw(b); rectsOn += done();
        const A = a.getImageData(0, 0, 960, 540).data, B = b.getImageData(0, 0, 960, 540).data; let d = 0;
        for (let k = 0; k < A.length; k += 4) if (A[k] !== B[k] || A[k + 1] !== B[k + 1] || A[k + 2] !== B[k + 2] || A[k + 3] !== B[k + 3]) d++;
        pictures++; if (d) differing++; worst = Math.max(worst, d);
      }
      set(true);
      return { available: true, pictures, differing, worstPixels: worst, rectsPerPictureBefore: Math.round(rectsOff / pictures), rectsPerPictureAfter: Math.round(rectsOn / pictures), state: window.__consoleProbe?.()?.s?.state ?? null };
    });
    console.log('    the type merged against dot by dot:', JSON.stringify(G.textSame));
    G.gameDraw = await page.evaluate(() => { const D = window.__gameDraw; return D ? { drawsPerSec: +(D.n / ((performance.now() - D.t0) / 1000)).toFixed(1), msPerDraw: +(D.ms / Math.max(1, D.n)).toFixed(2), rectsPerDraw: Math.round(D.rects / Math.max(1, D.n)) } : null; });
    console.log('    the game\'s own draw:', JSON.stringify(G.gameDraw));
    G.consoleProfile = await profile(page, 5); console.log('    main thread, ms a second:', JSON.stringify(G.consoleProfile));
    G.consoleTex = await page.evaluate(() => { const e = window.__app.root.findByName('e_console-screen'); const t = e?.render?.material?.emissiveMap; return t ? { w: t.width, h: t.height, mipmaps: t.mipmaps } : null; });
    await page.evaluate(() => clearInterval(window.__tapper));
    G.consoleErrors = errors;
    await page.close(); save();
  }
}


// ═══ IDENT · which texture is sent every frame (a stack for each size, once) — a diagnostic ════════════════════════════════════
if (want('ident')) {
  const I = report.out.ident = {};
  for (const [name, query] of SEATS) {
    const { page } = await seated(query);
    await page.evaluate(() => {
      const gl = window.__app.graphicsDevice.gl, seen = window.__stacks = {};
      for (const fn of ['texImage2D', 'texSubImage2D']) {
        const f = gl[fn].bind(gl);
        gl[fn] = (...a) => { if (a[1] === 0) { const w = a.length >= 9 ? (fn === 'texImage2D' ? a[3] : a[4]) : a[fn === 'texImage2D' ? 5 : 6]?.width, h = a.length >= 9 ? (fn === 'texImage2D' ? a[4] : a[5]) : a[fn === 'texImage2D' ? 5 : 6]?.height; const k = `${w}x${h}`; const e = seen[k] ??= { n: 0, stack: null }; e.n++; if (!e.stack) e.stack = new Error().stack.split('\n').slice(2, 12).map((l) => l.trim().replace(/https?:\/\/[^/]+/, '')).join(' | '); } return f(...a); };
      }
    });
    await wait(3000);
    I[name] = await page.evaluate(() => window.__stacks);
    for (const [k, v] of Object.entries(I[name])) if (v.n > 30) console.log(`ident ${name} ${k} ×${v.n} in 3 s: ${v.stack}`);
    await page.close(); save();
  }
}


// ═══ STILLS · both eyes, 2560 × 1440, where the audit found things missing; the update screen; the games ═════════════════════
if (want('stills')) {
  const big = { width: 2560, height: 1440 };
  const shots = [
    ['2016', '?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0', [['01-2016-desk-wick', 0, -20], ['02-2016-left-lambyvision', 20, -20], ['03-2016-right-notebook', -30, 0]]],
    ['2026', '?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0', [['04-2026-bed-and-plants', 0, -20], ['05-2026-left', 15, 0]]]
  ];
  for (const [, query, poses] of shots) {
    const { page } = await seated(query, { ...big });
    for (const [file, yaw, pitch] of poses) {
      await page.evaluate((yaw, pitch) => { Object.assign(window.__viewer, { yaw, pitch }); }, yaw, pitch);
      await wait(900);
      await grab(page, `${file}.png`);
    }
    if (query.includes('era=3')) {
      await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -6 }); window.__os.armUpdate('u4'); });
      await wait(2500); await grab(page, '06-2016-update-notice.png');
      await page.evaluate(() => { const u = window.__os.updateApp; const h = u?.hits?.find((x) => x.id === 'update-now'); if (h) u.handleClick(h.x + 4, h.y + 4); });
      await wait(2500); await grab(page, '07-2016-update-terms.png');
    } else {
      await page.evaluate(() => { const b = window.__os.e4?.browser; window.__consoleSession.light(); b?.onConsole?.(); Object.assign(window.__viewer, { yaw: 0, pitch: -10 }); });
      await wait(2500);
      await page.evaluate(() => { for (let i = 0; i < 4; i++) window.__consoleSession.tap(0.3 + i * 0.1, 0.5); });
      await wait(600); await grab(page, '08-2026-console-in-hand.png');
    }
    await page.close();
  }
  {
    const { page } = await seated('?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0', { ...big });
    await page.evaluate(() => { Object.assign(window.__viewer, { yaw: -17, pitch: -6 }); window.__graceQueue().debugBeat('floppyPlay'); });
    await wait(1500);
    await page.evaluate(() => { const g = window.__graceQueue(); g.floppy.tap(90, 200); });
    await wait(500); await grab(page, '09-2016-phone-game.png');
    await page.close();
  }
}


// ═══ ACT2 · 2026's Act II, the console brought by its own chip and played: what re-sends the monitor, and the cost ═══════════
if (want('act2')) {
  const C = report.out.act2 = {};
  const { page, errors } = await seated('?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0');
  await page.evaluate(GLWRAP);
  await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -10 }); window.__os.e4.browser.debugActTwo(6); });
  // wait for the console's own chip (Act II beat 6: "Open it"), and press it where it is drawn
  let hit = null;
  for (let i = 0; i < 160 && !hit; i++) {
    await wait(500);
    hit = await page.evaluate(() => { const b = window.__os.e4.browser; return (b.acts?.screen?.chips ?? []).find((c) => c.id === 'a2-open')?.id ?? null; });
  }
  C.chip = hit;
  // the chip's own press, as the screen hands it to the act (lScreen onPress → acts.press)
  if (hit) await page.evaluate(() => window.__os.e4.browser.acts.press('a2-open'));
  await wait(2500);
  C.held = await page.evaluate(() => window.__heldDevices?.held('e4') ?? null);
  // who bumps the monitor's version while she plays (a stack per site, counted)
  await page.evaluate(() => {
    const b = window.__os.e4.browser; let v = b.version; const sites = window.__bumps = {};
    Object.defineProperty(b, 'version', { configurable: true, get: () => v, set: (x) => { v = x; const k = new Error().stack.split('\n').slice(2, 4).map((l) => l.trim().replace(/https?:\/\/[^/]+/, '').replace(/\?[^:]*/, '')).join(' < '); sites[k] = (sites[k] ?? 0) + 1; } });
    let i = 0; window.__tapper = setInterval(() => { i++; window.__consoleSession.tap(((i * 0.37) % 1) * 0.8 + 0.1, ((i * 0.61) % 1) * 0.7 + 0.15); }, 250);
  });
  C.playing = await measure(page, 8); show(`act2 · MATCH MADE SIMPLE in her hands, Act II (held: ${C.held})`, C.playing);
  C.bumps = await page.evaluate(() => Object.entries(window.__bumps).sort((a, b) => b[1] - a[1]).slice(0, 8));
  for (const [k, n] of C.bumps) console.log(`    ${n}× ${k}`);
  await page.evaluate(() => clearInterval(window.__tapper));
  C.errors = errors;
  await page.close(); save();
}


// ═══ SEATCULL · "the other side of the screen, the transparency" with ?noseatcull=1: the same frame with the seat's cull on and
//     off (the room's clock stopped), both eyes, compared pixel by pixel at the head's turns, including looking back ═════════════
if (want('seatcull')) {
  const SC = report.out.seatcull = {};
  const grabPx = (page) => page.evaluate(() => new Promise((res) => { window.__grab = (url) => res(url); }));
  for (const [name, query] of SEATS.filter(([n]) => n !== '1997')) {
    const { page } = await seated(query, { width: 1280, height: 720 });
    const rows = [];
    for (const pitch of [0, -20, 15]) for (const yaw of [-90, -60, -30, 0, 30, 60, 90, 135, 180, -135]) {
      await page.evaluate((yaw, pitch) => { Object.assign(window.__viewer, { yaw, pitch }); window.__app.timeScale = 1; }, yaw, pitch);
      await wait(500);
      await page.evaluate(() => { window.__app.timeScale = 0; });
      await wait(150);
      await page.evaluate(() => { window.__seatCull.enabled = true; });
      const on = await grabPx(page);
      const hidden = await page.evaluate(() => window.__seatCull.last.hidden);
      await page.evaluate(() => { window.__seatCull.enabled = false; });
      const off = await grabPx(page);
      await page.evaluate(() => { window.__seatCull.enabled = true; });
      const diff = await page.evaluate(async (a, b) => {
        const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); r(g.getImageData(0, 0, i.width, i.height).data); }; i.src = u; });
        const A = await load(a), B = await load(b); let d = 0;
        for (let k = 0; k < A.length; k += 4) if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 6) d++;
        return d;
      }, on, off);
      rows.push({ yaw, pitch, hidden, differingPixels: diff });
      if (diff > 0) { fs.mkdirSync(path.join(OUT, 'probes'), { recursive: true }); for (const [tag, u] of [['on', on], ['off', off]]) fs.writeFileSync(path.join(PROBES, `seatcull-${name}-y${yaw}-p${pitch}-${tag}.png`), Buffer.from(u.split(',')[1], 'base64')); }
    }
    await page.evaluate(() => { window.__app.timeScale = 1; });
    SC[name] = rows;
    console.log(`seatcull ${name}: ${rows.filter((r) => r.differingPixels).length}/${rows.length} poses differ with the seat's cull off; hidden up to ${Math.max(...rows.map((r) => r.hidden))}; ${JSON.stringify(rows.filter((r) => r.differingPixels))}`);
    await page.close(); save();
  }
}


// ═══ SIDE · the monitor seen from the side (a seated lean), both eyes: is the screen's back or the casing see-through? ══════════
if (want('side')) {
  const { page } = await seated('?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0', { width: 2560, height: 1440 });
  for (const [file, x, z, yaw, pitch] of [['side-a-lean-right', 0.32, -0.15, 35, -10], ['side-b-lean-left', -0.32, -0.15, -35, -10], ['side-c-stand-behind', 0.25, -0.55, 75, -25]]) {
    await page.evaluate((x, z, yaw, pitch) => { Object.assign(window.__viewer, { x, z, yaw, pitch }); }, x, z, yaw, pitch);
    await wait(900);
    await grab(page, `${file}.png`);
  }
  await page.close();
}


// ═══ BALLOON · the frame Lambient's balloon opens in (asked from its taskbar button at the board): every upload in the 1.5 s from
//     the press, three times (his 28 Nov: "feels like an overload" after the training) ═══════════════════════════════════════════
if (want('balloon')) {
  const B = report.out.balloon = { opens: [] };
  const { page } = await seated('?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0');
  await page.evaluate(GLWRAP);
  await page.evaluate(() => { Object.assign(window.__viewer, { yaw: 0, pitch: -6 }); });
  await wait(1500);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => { const M = window.__gl; Object.assign(M, { tex: 0, bytes: 0, ms: 0, mips: 0, mipMs: 0, big: 0, sizes: {} }); window.__cbMs = []; window.__os.lambyGuide.press('lg-tray'); });
    await wait(1500);
    const r = await page.evaluate(() => { const M = window.__gl, f = window.__cbMs; return { up: window.__os.lambyGuide.active, uploads: M.tex, mb: +(M.bytes / 1e6).toFixed(1), sizes: M.sizes, worstFrameMs: +Math.max(...f).toFixed(1) }; });
    B.opens.push(r);
    console.log(`balloon open ${i + 1}: up ${r.up}, ${r.uploads} uploads, ${r.mb} MB in 1.5 s, worst frame ${r.worstFrameMs} ms ${JSON.stringify(r.sizes)}`);
    await page.evaluate(() => { const g = window.__os.lambyGuide; g.press('lg-ok'); g.press('lg-x'); });
    await wait(2500);
  }
  await page.close(); save();
}

save();
await browser.close();
console.log(`report: ${REPORT}`);
