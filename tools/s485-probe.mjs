#!/usr/bin/env node
/**
 * ⚑ S485 (UiB job 44 Part F: 2016, from the history) — WHAT PART F CHANGES, PHOTOGRAPHED AND CHECKED, in each look, before and
 * after. Stills are not reachability claims (tools/walk.mjs is): the page boots `?era=3` and each screen is set with GracePlatform's
 * own review beats (`debugBeat`), its fields, and real presses on its own hit rects (`handleClick` at a rect's centre).
 *
 *     node tools/s485-probe.mjs --port 5872 --look desktop|phone|xr --sub before|after [--only f01,f06] [--out <root>]
 *
 * Scenes: f01 the campaign cut's end screen (Lesson 1, published, held at its end); f06 the receipt's View report → the report (the
 * Trending row, f03, at its foot) → Back to the film; f02 the review on the phone, the group's gather header under the bar, then
 * folded; f04 the Handset Window's home (Bea's story ring); f05 Lesson 2 (the source chip on Áine's post); f07 Vera's room from the
 * seat, and after Malta's lift; f08 the three screens that had no still (Walk With, the Live tile on the home, the Trending panel).
 * Per scene: `<id>_screen.png` (the workstation canvas: GracePlatform and the Handset Window) and `<id>.png` (the look's view).
 * Out: <root>/<sub>/<look>/, the report <root>/probes/s485-<look>-<sub>.json (each scene's state and the checks). Every Chrome is
 * closed when the run ends.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop');
const SUB = flag('sub', 'after');
const ONLY = flag('only', '').split(',').filter(Boolean);
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/F'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(ROOT, 'probes'), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PHONE_VIEW = { userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } };
const report = { look: LOOK, sub: SUB, at: new Date().toISOString(), scenes: {}, checks: [], errors: [] };
const save = () => fs.writeFileSync(path.join(ROOT, 'probes', `s485-${LOOK}-${SUB}.json`), JSON.stringify(report, null, 1));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 900000,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'] });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

async function boot() {
  const page = await browser.newPage();
  page.on('pageerror', (e) => report.errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') report.errors.push(m.text().slice(0, 240)); });
  if (PHONE) await page.emulate(PHONE_VIEW);
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__app && window.__graceQueue?.() && window.__camPose, { timeout: 180000 });
  await wait(4000);
  for (let i = 0; i < 40; i++) { const p = await page.evaluate(() => window.__camPose()); if (!p.driven && !p.descent) break; await wait(1000); }
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; }' });
  if (XR) {
    await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
    await page.evaluate(() => {
      const app = window.__app, head = app.root.findByName('camera');
      Object.defineProperty(app.xr, 'active', { configurable: true, get: () => true });
      head.setLocalPosition(0, 1.2, 0); head.setLocalEulerAngles(0, 0, 0); head.camera.fov = 90;
      const src = { targetRayMode: 'tracked-pointer', getOrigin: () => head.getPosition().clone(), getDirection: () => head.forward.clone().mulScalar(0.3).add(head.up.clone().mulScalar(-1)).normalize(), hand: null, gamepad: { buttons: [], axes: [0, 0, 0, 0] } };
      window.__controller = src; app.xr.input.fire('add', src);
      app.on('update', () => { const d = app.root.findByName('xr-debug'); if (d) d.enabled = false; });
    });
    await page.evaluate(() => window.__app.xr.input.fire('select', window.__controller));
    await page.waitForFunction(() => window.__xrComfort?.calibrated && !window.__xrComfort.busy, { timeout: 30000 }).catch(() => {});
    await wait(1500);
  }
  return page;
}

/** the workstation's pixels and the look's view */
async function shot(page, id, note, extra = {}, settle = 900) {
  await wait(settle);
  const url = await page.evaluate(() => { const c = window.__era3Devices?.()?.workstation; return c ? c.toDataURL() : null; });
  if (url) fs.writeFileSync(path.join(OUT, `${id}_screen.png`), Buffer.from(url.split(',')[1], 'base64'));
  await page.screenshot({ path: path.join(OUT, `${id}.png`) });
  const st = await page.evaluate(() => {
    const q = window.__graceQueue();
    return { mode: q.mode, page: q.veraPage ?? null, surface: q.openSurface?.id ?? null, phone: q.phone?.screen ?? null, end: q.endScreenState ?? null,
      report: q.reportOpen ?? null, review: q.phone?.reviewState ?? null, notice: q.phone?.noticeId ?? null, drawCalls: window.__drawCalls ?? null };
  });
  report.scenes[id] = { note, ...st, ...extra };
  console.log(`  ${id}: ${note}`);
  save();
}
const checks = report.checks;
const check = (id, what, ok, detail) => { checks.push({ id, what, ok: SUB === 'before' ? null : !!ok, detail }); console.log(`  ${SUB === 'before' ? 'n/a ' : ok ? 'PASS' : 'FAIL'} ${id} ${what} — ${JSON.stringify(detail).slice(0, 220)}`); save(); };
const want = (id) => !ONLY.length || ONLY.some((o) => id.startsWith(o));
const beat = (page, b) => page.evaluate((b) => window.__graceQueue().debugBeat(b), b);
const set = (page, fn, arg) => page.evaluate(fn, arg);
/** a real press on GracePlatform's own hit rect (its centre), through the board's click handler */
const press = (page, id) => page.evaluate((want) => {
  const q = window.__graceQueue(), r = (q.rects ?? []).find((x) => x.id === want);
  if (!r) return false;
  q.handleClick(r.x + r.w / 2, r.y + r.h / 2); return true;
}, id);
const rectOf = (page, id) => page.evaluate((want) => { const r = (window.__graceQueue().rects ?? []).find((x) => x.id === want); return r ? { x: r.x, y: r.y, w: r.w, h: r.h } : null; }, id);

try {
  const page = await boot();
  // ── Lesson 1: the campaign cut, published and sent; its end screen; the report ──
  if (want('f01') || want('f06') || want('f03')) {
    await beat(page, 'item7'); await wait(400);
    await beat(page, 'apply'); await wait(1500);   // the story done: the published version on the editor
    await set(page, () => { const q = window.__graceQueue(); q.snapCuts?.(); q.bump?.(); }); await wait(600);
    const sent = await press(page, 'vera-send'); await wait(900);
    report.sent = sent;
    if (want('f01')) {
      // the published version near its end, then held at its end (the end screen from its last five seconds)
      await set(page, () => { const q = window.__graceQueue(); const s = q.filmSeconds(); q.playT = Math.max(0, s - 7); q.playing = false; q.bump(); });
      await shot(page, 'f01_film_before_end', 'Lesson 1: the published version, seven seconds before its end (no end screen yet)');
      await set(page, () => { const q = window.__graceQueue(); q.playT = q.filmSeconds(); q.playing = false; q.bump(); });
      await shot(page, 'f01_endscreen', 'Lesson 1: the campaign cut held at its end, the platform\'s end screen over it');
      const st = await page.evaluate(() => window.__graceQueue().endScreenState ?? null);
      check('f01', 'the published version ends on the platform\'s end screen, drawn whole, her last subtitle kept clear', st && st.k === 1 && st.shown, st);
    }
    if (want('f06') || want('f03')) {
      const link = await rectOf(page, 'view-report');
      const a = await press(page, 'view-report'); await wait(700);
      const rs = await page.evaluate(() => window.__graceQueue().reportState ?? null), open = rs?.open ?? null;
      await shot(page, 'f06_report', 'Lesson 1, after the send: View report → the report in the film\'s place (the Trending row at its foot)');
      const b = await press(page, 'view-report'); await wait(700);
      const closed = await page.evaluate(() => window.__graceQueue().reportOpen ?? null);
      await shot(page, 'f06_back', 'Back to the film: the editor as it was');
      check('f06', 'View report opens the report in the film\'s place, every part whole (nine countries, the Trending row); Back to the film closes it', a && open === true && rs?.whole && b && closed === false, { link, a, rs, b, closed });
    }
    await set(page, () => { const q = window.__graceQueue(); q.backToBoard?.(); q.bump?.(); });
  }
  // ── Lesson 2: the source chip on Áine's post (and the Trending panel, f08) ──
  if (want('f05') || want('f08')) {
    await beat(page, 'board');
    await set(page, () => { const q = window.__graceQueue(); q.lessonsFree = true; const s = q.surfaces.get('places'); q.veraPage = null; q.mode = 'list'; q.openSurface = s; q.bump?.(); });
    await shot(page, 'f05_places', 'Lesson 2: Áine\'s post with its source chip; the Trending panel beside the list (f08)');
    await set(page, () => { const q = window.__graceQueue(); q.openSurface = null; q.mode = 'board'; q.bump?.(); });
  }
  // ── the Handset Window: the home (Bea's story ring; the Live tile, f08), Walk With (f08) ──
  if (want('f04') || want('f08')) {
    await beat(page, 'board'); await beat(page, 'phoneHome'); await wait(1500);
    // the home as it rests (a banner, if one has come, is put away: it is the home under it that is photographed)
    // (held messages keep landing while the platform rests: the banner is put away and the home photographed in the same moment)
    await set(page, () => { const ph = window.__graceQueue().phone; ph.notice = null; ph.screen = 'home'; ph.bump?.(); });
    await shot(page, 'f04_home', 'the Handset Window\'s home: Bea\'s story ring beside the at-a-glance card; the Live tile (f08)', {}, 150);
    await set(page, () => { const ph = window.__graceQueue().phone; ph.screen = 'walk'; ph.bump?.(); });
    await shot(page, 'f08_walk', 'the Handset Window: Walk With (the shared step log)');
  }
  // ── Vera's room: the light from the seat, and after Malta's lift ──
  if (want('f07')) {
    await beat(page, 'board'); await beat(page, 'phoneLockQuiet'); await wait(2500);
    const light = () => page.evaluate(() => {
      const app = window.__app, a = app.scene.ambientLight;
      const L = (n) => { const e = app.root.findByName(n); return e?.light ? { i: Math.round(e.light.intensity * 100) / 100, c: [e.light.color.r, e.light.color.g, e.light.color.b].map((v) => Math.round(v * 100) / 100) } : null; };
      return { ambient: [a.r, a.g, a.b].map((v) => Math.round(v * 1000) / 1000), r2Lamp: L('light-r2Lamp'), zoneW: L('light-zoneW'), r2Screen: L('light-r2Screen') };
    });
    await wait(4000);
    await shot(page, 'f07_room', 'Vera\'s room from the seat, 2016\'s own light', { light: await light() });
    await beat(page, 'light'); await wait(7000);
    await shot(page, 'f07_room_lift', 'Vera\'s room after Malta\'s lift (the light that lifts)', { light: await light() });
    await beat(page, 'lightOff'); await wait(6000);
  }
  // ── the review on the phone: the gather header under the bar, then folded ──
  if (want('f02')) {
    await beat(page, 'maltaReviewRun'); await wait(1200);
    const g1 = await page.evaluate(() => window.__graceQueue().phone.reviewState);
    await shot(page, 'f02_glimpse', 'the review reaches Maiden-to-be: the group\'s gather page header under the platform\'s bar');
    let g2 = g1;
    for (let i = 0; i < 40; i++) { g2 = await page.evaluate(() => window.__graceQueue().phone.reviewState); if (g2.key) break; await wait(400); }
    await wait(1500);
    const g3 = await page.evaluate(() => window.__graceQueue().phone.reviewState);
    await shot(page, 'f02_folded', 'the first message outlined: the header has folded up under the bar');
    check('f02', 'the header shows through the lead and folds away as the first outline begins', g1.glimpse === 1 && g2.key && g3.glimpse === 0, { g1, g2: { key: g2.key, phase: g2.phase }, g3: { key: g3.key, glimpse: g3.glimpse } });
  }
} finally {
  save();
  await done();
  console.log(`report: ${path.join(ROOT, 'probes', `s485-${LOOK}-${SUB}.json`)}; errors ${report.errors.length}`);
}
