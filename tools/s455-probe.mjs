#!/usr/bin/env node
/**
 * ⚑ S455 / S456 (UiB job 43 Parts D and E) — THE CLOSE'S SITE WINDOW AND THE SITES' WEB PAGES, PHOTOGRAPHED AT GIVEN PAGES,
 * in each look. Built on tools/s448-probe.mjs (the same page, the same two-eye headset mock, the same way to the Close).
 *
 *     node tools/s455-probe.mjs --port 5831 --look desktop|phone|xr --set D|E|D,E --sub before|after [--out <root>]
 *     node tools/s455-probe.mjs --port 5831 --look desktop --site 2026 --tab words --find "explorative conversations" [--name <still>]
 *
 * `--set D` (Part D: "explorative conversations" is the government's word, not the bill's):
 *   in the window at the Close — the Lexicon's two words (*just exploring*, *explorative conversations*, each its own page of
 *   the one Lexicon); 2026's site: the bill's panel on the Practices tab and on the Sources tab, and the *explorative
 *   conversations* row on the Words tab; and the same as web pages (the Lexicon's page, 2026's page), computer and phone.
 * `--set E` (Part E: the sites' pages of the time):
 *   in the window at the Close — each year's Images tab, page by page from its top to its end (every frame of it), and 2016's
 *   Story tab top (the 2016 window's skin); as web pages — each year's Images tab, the viewport at its sections and the whole
 *   tab as one element shot.
 * `--set F` (⚑ S457, Part F: the disputed cards weighed; his web rings; the footer):
 *   in the window at the Close — 2026's Sources tab at each changed card (#4, #8, #15 and its end, #17, #18 and its end, #21's
 *   confidence, the ballroom's #3), its Practices tab at the HHS report and at the practice beside #15 (S457b: its new title), the hub's card (#25), the Lexicon's
 *   *accountability partner* and *affirming* (their plates), 2016's Story tab at Vera's panel (its status), 1997's Images tab at
 *   the ministries' pages (where the three rings follow, "after") and at WebRing; as web pages, the same places and a footer.
 *   `--sub before` looks for the words each card had before (its old first words where they moved).
 * `--site <view> --tab <tab> --find "<words>"`: one page of the window (and, off the headset, the same words on its web page),
 *   scrolled so the words stand near the top; `--name` names the still.
 * Looks: computer 1280 × 720 (×2), an upright phone 390 × 844 (×3), the headset's two eyes 2560 × 1440 (saved whole and as
 * `<name>_lefteye.png`, its left half). Stills go to <root>/<set>/<sub>/<look>/, the report to <root>/<set>/probes/.
 * Every Chrome is closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const SUB = flag('sub', 'after');
const ROOT_OUT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job43'));
const SETS = flag('set', '').split(',').filter(Boolean);
const SITE = flag('site', ''), TAB = flag('tab', ''), FIND = flag('find', ''), NAME = flag('name', '');
/** the web pages may come from another server (`--webport`: e.g. a static copy of an earlier build's public/); `--webonly` stops
 *  after them (no piece, no Close) */
const WEBPORT = Number(flag('webport', 0)) || PORT;
const WEBONLY = argv.includes('--webonly');
if (!SETS.length && !SITE) throw Error('Pass --set D|E|D,E, or --site <view> [--tab <tab>] [--find "<words>"]');
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'];
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PHONE_VIEW = { userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } };
const report = { look: LOOK, sub: SUB, sets: SETS, site: SITE, tab: TAB, find: FIND, at: new Date().toISOString(), checks: [], shots: [], found: {} };
const setName = SETS.length ? SETS.join('') : 'find';
/** the report goes to each set's own probes/ folder (D/probes, E/probes; find/probes for a single page) */
const PROBES = (SETS.length ? SETS : ['find']).map((s) => path.join(ROOT_OUT, s, 'probes'));
for (const p of PROBES) fs.mkdirSync(p, { recursive: true });
const dirOf = (set) => path.join(ROOT_OUT, set, SUB, LOOK);
const save = () => { for (const p of PROBES) fs.writeFileSync(path.join(p, `s455-${setName}-${LOOK}-${SUB}${WEBONLY ? '-web' : ''}.json`), JSON.stringify(report, null, 1)); };
const check = (id, what, ok, detail = '') => {
  report.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 1800000, args: ARGS });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

// ── the session mock: two eyes (tools/s448-probe.mjs `xrTwoEyes`, unchanged) ──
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
        cb(t, frame);
        if (window.__grab && window.__eyeLayer) {
          const done = window.__grab; window.__grab = null;
          const gl = window.__app.graphicsDevice.gl, L = window.__eyeLayer, px = new Uint8Array(W * H * 4);
          const old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, L.framebuffer); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old);
          const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H);
          for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
          for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
          g.putImageData(img, 0, 0);
          // the left eye alone (the left half of the layer)
          const l = document.createElement('canvas'); l.width = W / 2; l.height = H; l.getContext('2d').drawImage(c, 0, 0, W / 2, H, 0, 0, W / 2, H);
          done({ both: c.toDataURL('image/png'), left: l.toDataURL('image/png') });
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

const png = (file, url) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); };

// ── the web pages (off the headset: a browser after the piece), at this look's width ─────────────────────────────────────────
/** open a page of the sites, run `prep` in it, and photograph the viewport (and, with `el`, that element whole) */
async function webShot(set, url, name, note, prep, el) {
  const pg = await browser.newPage();
  if (PHONE) await pg.emulate(PHONE_VIEW); else await pg.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  const failed = [];
  pg.on('requestfailed', (r) => failed.push(r.url()));
  await pg.goto(`http://127.0.0.1:${WEBPORT}/${url}`, { waitUntil: 'load' });
  await pg.evaluate(TO_TOP);
  const found = prep ? await pg.evaluate(prep) : null;
  await wait(500);
  const dir = dirOf(set);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.png`);
  await pg.screenshot({ path: file });
  report.shots.push({ set, name, file, note, found });
  console.log(`  web ${set}/${name}: ${note}${found === false ? ' (WORDS NOT FOUND)' : ''}`);
  if (el) {
    const h = await pg.$(el);
    if (h) {
      const f2 = path.join(dir, `${name}_whole.png`);
      await h.screenshot({ path: f2 });
      const size = await h.evaluate((e) => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
      report.shots.push({ set, name: `${name}_whole`, file: f2, note: `${note} — the element ${el} whole`, size });
    }
  }
  await pg.close();
  return { found, failed };
}
/** a page's prep: choose a tab (its radio), then bring the element holding the words to the top (16 px under it) */
const prepTab = (tab, words) => `(() => {
  const r = document.getElementById('t-${tab}'); if (r) r.click();
  const w = ${JSON.stringify(words ?? '')};
  if (!w) { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); return true; }
  const p = document.getElementById('p-${tab}') ?? document.body;
  const e = [...p.querySelectorAll('h2, h3, h4, p, li, dt, dd, .src p, article')].find((x) => x.offsetParent !== null && x.textContent.includes(w));
  if (!e) return false;
  return window.__toTop(e);
})()`;
const prepAnchor = (id) => `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e) return false; return window.__toTop(e); })()`;
/** (in each web page) bring an element's top 16 px under whatever stays stuck at the top (a sticky tab bar), at once: the pages
 *  scroll smoothly, and a still taken mid-glide shows the wrong place */
const TO_TOP = `window.__toTop = (e) => {
  document.documentElement.style.scrollBehavior = 'auto';
  let stuck = 0;
  for (const x of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(x);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
    const r = x.getBoundingClientRect();
    if (r.top <= 1 && r.height < innerHeight / 2) stuck = Math.max(stuck, r.bottom);
  }
  window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 16 - stuck);
  return true;
};`;

async function webPages() {
  if (XR) return;
  const res = {};
  if (SETS.includes('D')) {
    res.lexExploring = await webShot('D', 'sites/lexicon/index.html', 'w01_web_lexicon_exploring', 'the Lexicon\'s page: *just exploring* (its "In 2026" line)', prepAnchor('w-exploring'));
    res.lexExplorative = await webShot('D', 'sites/lexicon/index.html', 'w02_web_lexicon_explorative', 'the Lexicon\'s page: *explorative conversations*', prepAnchor('w-explorative'));
    res.practices = await webShot('D', 'sites/2026/index.html', 'w03_web_2026_practices_bill', '2026\'s page, Practices: the bill\'s panel', prepTab('practices', 'On 25 June 2026 the UK government'));
    res.sources = await webShot('D', 'sites/2026/index.html', 'w04_web_2026_sources_bill', '2026\'s page, Sources: the bill\'s card', prepTab('sources', 'On 25 June 2026 the UK government'));
    res.words = await webShot('D', 'sites/2026/index.html', 'w05_web_2026_words_explorative', '2026\'s page, Words: *explorative conversations*', prepTab('words', 'explorative conversations'));
  }
  if (SETS.includes('E')) {
    for (const y of ['1997', '2003', '2016', '2026']) {
      res[`images${y}`] = await webShot('E', `sites/${y}/index.html`, `w${y}_web_images_top`, `${y}'s page, Images: its top`, prepTab('images', ''), '#p-images');
      res[`period${y}`] = await webShot('E', `sites/${y}/index.html`, `w${y}_web_images_period`, `${y}'s page, Images: "Pages of the time"`, prepTab('images', 'Pages of the time'));
      res[`look${y}`] = await webShot('E', `sites/${y}/index.html`, `w${y}_web_images_look`, `${y}'s page, Images: the screens' models`, prepTab('images', 'What the screens were modelled on'));
    }
  }
  if (SETS.includes('F')) {
    const B = SUB === 'before';
    res.f15 = await webShot('F', 'sites/2026/index.html', 'wf01_web_2026_sources_15', '2026\'s page, Sources: card #15', prepTab('sources', B ? 'is a claim about why more young people' : 'In the piece the AI makes Maya a film'));
    res.f18 = await webShot('F', 'sites/2026/index.html', 'wf02_web_2026_sources_18', '2026\'s page, Sources: card #18 (the HHS report)', prepTab('sources', 'On 1 May 2025 the US Department'));
    res.f8 = await webShot('F', 'sites/2026/index.html', 'wf03_web_2026_sources_8', '2026\'s page, Sources: card #8', prepTab('sources', 'is a claim, not a finding'));
    res.fpr = await webShot('F', 'sites/2026/index.html', 'wf04_web_2026_practices_hhs', '2026\'s page, Practices: the HHS report', prepTab('practices', 'On 1 May 2025 the US Department'));
    res.fpr2 = await webShot('F', 'sites/2026/index.html', 'wf04b_web_2026_practices_contagion', '2026\'s page, Practices: the practice beside card #15', prepTab('practices', B ? 'The contagion debate' : 'The contagion claim'));
    res.fhub = await webShot('F', 'sites/index.html', 'wf05_web_hub_25', 'the hub page: card #25, Exploring, or changing?', prepTab('none', 'Exploring, or changing?'));
    res.flexA = await webShot('F', 'sites/lexicon/index.html', 'wf06_web_lexicon_accountability', 'the Lexicon\'s page: *accountability partner*', prepAnchor('w-accountability'));
    res.flexB = await webShot('F', 'sites/lexicon/index.html', 'wf07_web_lexicon_affirming', 'the Lexicon\'s page: *affirming*', prepAnchor('w-affirmation'));
    res.fvera = await webShot('F', 'sites/2016/index.html', 'wf08_web_2016_story_vera', '2016\'s page, Story: Vera\'s panel', prepTab('story', 'Vera works from her room'));
    res.frings = await webShot('F', 'sites/1997/index.html', 'wf09_web_1997_images_rings', '1997\'s page, Images: the ministries\' pages, then the rings', prepTab('images', 'New Direction (Canada)'));
    res.fwebring = await webShot('F', 'sites/1997/index.html', 'wf10_web_1997_images_webring', '1997\'s page, Images: WebRing, mIRC, GeoCities', prepTab('images', 'WebRing, its home page'));
    res.ffoot = await webShot('F', 'sites/1997/index.html', 'wf11_web_1997_footer', '1997\'s page: the footer', `(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, document.documentElement.scrollHeight); return true; })()`);
  }
  if (SITE && FIND && SITE !== 'hub' && SITE !== 'lexicon') res.find = await webShot('find', `sites/${SITE}/index.html`, `${NAME || `${SITE}_${TAB}`}_web`, `${SITE}'s page, ${TAB}: "${FIND}"`, prepTab(TAB || 'story', FIND));
  report.web = res;
}

// ── the page in the piece ────────────────────────────────────────────────────────────────────────────────────────────
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
if (PHONE) await page.emulate(PHONE_VIEW);
else if (XR) { await page.setViewport({ width: 960, height: 600 }); await page.evaluateOnNewDocument(xrTwoEyes, { outer: 52, width: 2560, height: 1440 }); }
else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });

const ff = (s) => page.evaluate((sec) => { const a = window.__app; for (let i = 0, n = Math.round(sec * 10); i < n; i++) a.update(0.1); }, s);
const HIDE_BUT_VIEWER = '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas):not(#reinterp-site-viewer) { visibility: hidden !important; }';
async function shot(set, name, note) {
  await wait(700);
  const dir = dirOf(set);
  const file = path.join(dir, `${name}.png`);
  if (XR) {
    const g = await page.evaluate(() => new Promise((res) => { window.__grab = res; }));
    png(file, g.both); png(path.join(dir, `${name}_lefteye.png`), g.left);
  } else { fs.mkdirSync(dir, { recursive: true }); await page.screenshot({ path: file }); }
  const info = await core('info').catch(() => null);
  report.shots.push({ set, name, file, note, scroll: info ? { at: Math.round(info.scroll), max: Math.round(info.maxScroll), vpH: Math.round(info.vp.h) } : null });
  console.log(`  still ${set}/${name}: ${note}`);
}
const core = (fn, ...args) => page.evaluate((xr, fn, args) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return c[fn](...args); }, XR, fn, args);
/** a scroll or a page set by a review call is drawn on the window's next dirty frame: ask for one (tools/s448-probe.mjs `nudge`) */
async function nudge() {
  if (XR) { for (const v of [0.6, -0.6, 0]) { await page.evaluate((vv) => { window.__controller.gamepad.axes = [0, 0, 0, vv]; }, v); await wait(90); } }
  else {
    await page.evaluate(() => { const c = document.querySelector('#reinterp-site-viewer canvas'); if (!c) return;
      for (const d of [1, -1]) c.dispatchEvent(new WheelEvent('wheel', { deltaY: d, deltaMode: 0, bubbles: true, cancelable: true })); });
  }
  await page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; c.host?.changed?.(); }, XR);
  await wait(700);
}
const rayDown = () => XR ? page.evaluate(() => { const V = window.__app.root.findByName('camera').getPosition().constructor; window.__controller.getDirection = () => new V(0, -1, 0); }) : null;
const rayAhead = () => XR ? page.evaluate(() => { const h = window.__app.root.findByName('camera'); window.__controller.getOrigin = () => h.getPosition().clone(); window.__controller.getDirection = () => h.forward.clone(); }) : null;
async function openAt(t, tab) {
  await page.evaluate(() => { window.__siteViewer.close(); });
  await wait(400);
  if (tab) await page.evaluate((tt, tb) => window.__siteViewer.bus.openAt(tt, tb), t, tab);
  else await page.evaluate((tt) => window.__siteViewer.open(tt), t);
  await wait(1600);
  await rayDown();
  await nudge();
}
/** the words a little below the window's top (a review call: the same scroll a reader's wheel would reach). The window finds
 *  words within one drawn line, so on a narrow window a phrase broken over two lines is looked for by its first words */
async function toText(s) {
  const w = s.split(' ');
  for (let n = w.length; n >= Math.min(3, w.length); n--) {
    if (await core('scrollToText', w.slice(0, n).join(' '))) { await nudge(); return true; }
  }
  await nudge();
  return false;
}
/** every page of the open tab, top to end, each step 85 % of the window's page (every frame of it seen whole) */
async function pages(set, prefix, note) {
  await core('scrollTo', 0); await nudge();
  const info = await core('info');
  const step = Math.max(120, Math.round(info.vp.h * 0.85));
  const n = Math.min(14, 1 + Math.ceil(info.maxScroll / step));
  for (let i = 0; i < n; i++) {
    await core('scrollTo', Math.min(info.maxScroll, i * step)); await nudge();
    await shot(set, `${prefix}_p${String(i + 1).padStart(2, '0')}`, `${note}, page ${i + 1} of ${n}`);
  }
  return { pages: n, maxScroll: Math.round(info.maxScroll), vpH: Math.round(info.vp.h) };
}
/** a word's own page of the one Lexicon (the press a visitor makes on its contents), drawn */
async function lexWord(id) {
  await page.evaluate((xr, i) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; c.lexicon.press(`lex-go-${i}`); c.host?.changed?.(); }, XR, id);
  await nudge();
  return page.evaluate((xr) => { const c = xr ? window.__siteViewer.xr.core : window.__siteViewer.dom; return c.lexicon.lex.termId; }, XR);
}

try {
  await webPages();
  if (WEBONLY) throw new Error('done: web pages only');
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState && window.__enterClose && window.__siteViewer, { timeout: 240000 });
  await page.addStyleTag({ content: HIDE_BUT_VIEWER });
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
  // ── to the Close, through its cards (the fiction in 0.1 s steps; tools/s448-probe.mjs) ──
  await page.evaluate(() => window.__enterClose());
  let began = false;
  for (let i = 0; i < 6000; i++) {
    await ff(0.2);
    const s = await page.evaluate(() => window.__closeState());
    if (s.stage === 'message') break;
    if (s.stage) began = true; else if (began) break;
  }
  if (XR) await page.evaluate(() => {
    const app = window.__app, h = app.root.findByName('camera');
    const src = { targetRayMode: 'tracked-pointer', getOrigin: () => h.getPosition().clone(), getDirection: () => h.forward.clone(), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
    window.__controller = src; app.xr.input.fire('add', src);
  });
  for (let i = 0; i < 14; i++) {
    const st = await page.evaluate(() => window.__closeState().stage);
    if (st !== 'message') break;
    if (XR) await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
    else if (PHONE) await page.touchscreen.tap(195, 523); else await page.mouse.click(640, 446);
    await wait(250); await ff(0.6);
  }
  for (let i = 0; i < 900; i++) { if (await page.evaluate(() => !!window.__closeMachine?.ended)) break; await ff(0.2); }
  await ff(0.5); await wait(800);
  report.closeState = await page.evaluate(() => { const s = window.__closeState(); return { stage: s.stage, panels: s.panels, stars: s.stars }; });
  check('C0', 'the Close has run its cards and its panels stand (the window is opened at the Close)', !!report.closeState.panels, JSON.stringify(report.closeState));
  if (XR) { await page.evaluate(() => Object.assign(window.__viewer, { yaw: 0, pitch: 0 })); await rayDown(); }

  // ── Part D ──
  if (SETS.includes('D')) {
    await openAt('lexicon');
    report.found.lexExploring = await lexWord('exploring');
    await shot('D', 'd01_lexicon_exploring', 'the Lexicon in the window: *just exploring* (its "In 2026" line)');
    report.found.lexExplorative = await lexWord('explorative');
    await shot('D', 'd02_lexicon_explorative', 'the Lexicon in the window: *explorative conversations*');
    await openAt('2026', 'practices');
    report.found.practices = await toText('the words the new bill leaves alone');
    await shot('D', 'd03_site_2026_practices_bill', '2026\'s site in the window, Practices: the bill\'s panel');
    await openAt('2026', 'sources');
    report.found.sources = await toText('On 25 June 2026 the UK government');
    await shot('D', 'd04_site_2026_sources_bill', '2026\'s site in the window, Sources: the bill\'s card');
    await openAt('2026', 'words');
    report.found.words = await toText('explorative conversations');
    await shot('D', 'd05_site_2026_words_explorative', '2026\'s site in the window, Words: *explorative conversations*');
    check('D1', 'every Part D view was reached (the two words\' pages, the bill on Practices and Sources, the word on Words)',
      report.found.lexExploring === 'exploring' && report.found.lexExplorative === 'explorative' && report.found.practices && report.found.sources && report.found.words, JSON.stringify(report.found));
  }
  // ── Part E ──
  if (SETS.includes('E')) {
    report.pages = {};
    for (const y of ['1997', '2003', '2016', '2026']) {
      await openAt(y, 'images');
      report.pages[y] = await pages('E', `e${y}_images`, `${y}'s Images tab in the window`);
      report.found[`period${y}`] = await toText('Pages of the time');
      await shot('E', `e${y}_images_period`, `${y}'s Images tab: "Pages of the time" at the top`);
      report.found[`look${y}`] = await toText('What the screens were modelled on');
      if (report.found[`look${y}`]) await shot('E', `e${y}_images_look`, `${y}'s Images tab: the screens' models at the top`);
    }
    await openAt('2016', 'story');
    await shot('E', 'e2016_story_skin', '2016\'s Story tab, its top: the window\'s 2016 skin');
    await openAt('1997', 'story');
    await shot('E', 'e1997_story_skin', '1997\'s Story tab, its top: the 1997 skin, for comparison');
  }
  // ── Part F (S457) ──
  if (SETS.includes('F')) {
    const B = SUB === 'before';
    const at = async (name, words, note) => { report.found[name] = await toText(words); await shot('F', name, note); };
    await openAt('2026', 'sources');
    await at('f01_sources_4', 'In 2022 a gay man', '2026\'s Sources tab in the window: card #4 (BetterHelp)');
    await at('f02_sources_8', 'is a claim, not a finding', '2026\'s Sources tab: card #8 (social contagion is a claim)');
    await at('f03_sources_15', B ? 'is a claim about why more young people' : 'In the piece the AI makes Maya a film', '2026\'s Sources tab: card #15 (social contagion and Maya)');
    await at('f04_sources_15_end', B ? 'Those who dispute it point' : 'The phrase rests on a 2018 survey', '2026\'s Sources tab: card #15, its end');
    await at('f05_sources_17', 'in the assistant\'s film come from', '2026\'s Sources tab: card #17 (the signs)');
    await at('f06_sources_18', 'On 1 May 2025 the US Department', '2026\'s Sources tab: card #18 (the HHS report)');
    await at('f07_sources_18_end', B ? 'Its critics, among them' : 'The American Academy of Pediatrics rejects', '2026\'s Sources tab: card #18, its end');
    await at('f08_sources_21', 'Stonewall says the word', '2026\'s Sources tab: card #21, its confidence line');
    await at('f09_sources_ball3', 'The most-cited documentary', '2026\'s Sources tab: the ballroom card #3 (Paris Is Burning)');
    await openAt('2026', 'practices');
    await at('f10_practices_hhs', 'On 1 May 2025 the US Department', '2026\'s Practices tab: the HHS report');
    await at('f10b_practices_contagion', B ? 'The contagion debate' : 'The contagion claim', '2026\'s Practices tab: the practice beside card #15 (S457b)');
    await openAt('hub');
    await at('f11_hub_25', 'Exploring, or changing?', 'the hub in the window: card #25');
    await openAt('lexicon');
    report.found.f12 = await lexWord('accountability');
    await shot('F', 'f12_lexicon_accountability', 'the Lexicon in the window: *accountability partner*, its plate');
    report.found.f13 = await lexWord('affirmation');
    await shot('F', 'f13_lexicon_affirming', 'the Lexicon in the window: *affirming*, its plate');
    await openAt('2016', 'story');
    await at('f14_2016_story_vera', 'Vera works from her room', '2016\'s Story tab: Vera\'s panel, its status');
    await openAt('1997', 'images');
    await at('f15_1997_images_rings', 'New Direction (Canada)', '1997\'s Images tab: the ministries\' pages, then (after) the three rings');
    await at('f16_1997_images_rings2', B ? 'Christianity Today, September 1998' : 'WWW Ex-Gay Links', '1997\'s Images tab: the last ring');
    await at('f17_1997_images_webring', 'WebRing, its home page', '1997\'s Images tab: WebRing and mIRC (their "In the piece:" lines, before)');
    const miss = Object.entries(report.found).filter(([k, v]) => /^f\d/.test(k) && !v).map(([k]) => k);
    check('F1', 'every Part F view was reached in the window', !miss.length, miss.join(', ') || 'all');
  }
  // ── one page asked for ──
  if (SITE) {
    await openAt(SITE, TAB || undefined);
    report.found.find = FIND ? await toText(FIND) : true;
    await shot('find', NAME || `${SITE}_${TAB || 'top'}`, `${SITE}${TAB ? `, ${TAB}` : ''}${FIND ? `: "${FIND}"` : ''}`);
    check('F1', 'the words were found in the window', report.found.find, FIND);
  }
  await page.evaluate(() => window.__siteViewer.close());
} catch (e) {
  if (!/done: web pages only/.test(String(e))) { report.fatal = String(e).slice(0, 500); console.error('PROBE', e); }
} finally {
  report.errors = errors.slice(0, 20);
  save();
  await done();
}
console.log(`wrote ${PROBES.map((p) => path.join(p, `s455-${setName}-${LOOK}-${SUB}${WEBONLY ? '-web' : ''}.json`)).join(' and ')} · ${report.shots.length} stills · ${report.checks.filter((c) => c.ok === false).length} FAIL · errors ${errors.length}`);
