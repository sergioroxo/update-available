#!/usr/bin/env node
/**
 * ⚑ S460 (UiB job 44 Part B: 2016 matched to its real period) — THE SCREENS PART B CHANGES, PHOTOGRAPHED, in each look, before and
 * after. Stills are not reachability claims (tools/walk.mjs is): the page boots `?era=3` and each screen is set with GracePlatform's
 * own review beats (`debugBeat`) and its fields, as tools/e3-platform-stills.mjs does.
 *
 *     node tools/s460-probe.mjs --port 5861 --look desktop|phone|xr --sub before|after [--only c,p] [--out <root>]
 *
 * Per scene it saves the workstation's canvas (`<id>_screen.png`: GracePlatform and the Handset Window, the pixels the monitor shows;
 * in the headset with its large-text floor on) and the look's view (`<id>.png`: the seat on the computer, an upright phone 390 × 844,
 * the headset mock: its head at the seat, 90°). Out: <root>/<sub>/<look>/, the report <root>/probes/s460-<look>-<sub>.json (the
 * mode, the phone's screen, the faces loaded). Every Chrome is closed when the run ends.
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
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/B'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(ROOT, 'probes'), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PHONE_VIEW = { userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } };
const report = { look: LOOK, sub: SUB, at: new Date().toISOString(), scenes: {}, errors: [] };
const save = () => fs.writeFileSync(path.join(ROOT, 'probes', `s460-${LOOK}-${SUB}.json`), JSON.stringify(report, null, 1));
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
async function shot(page, id, note) {
  await wait(1200);
  const url = await page.evaluate(() => { const c = window.__era3Devices?.()?.workstation; return c ? c.toDataURL() : null; });
  if (url) fs.writeFileSync(path.join(OUT, `${id}_screen.png`), Buffer.from(url.split(',')[1], 'base64'));
  await page.screenshot({ path: path.join(OUT, `${id}.png`) });
  const st = await page.evaluate(() => {
    const q = window.__graceQueue();
    return { mode: q.mode, page: q.veraPage ?? null, surface: q.openSurface?.id ?? null, phone: q.phone?.screen ?? null,
      faces: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`) };
  });
  report.scenes[id] = { note, ...st, faces: undefined };
  report.faces = st.faces;
  console.log(`  ${id}: ${note}`);
  save();
}
const want = (id) => !ONLY.length || ONLY.some((o) => id.startsWith(o));
const beat = (page, b) => page.evaluate((b) => window.__graceQueue().debugBeat(b), b);
const set = (page, fn, arg) => page.evaluate(fn, arg);

try {
  const page = await boot();
  // ── GracePlatform ──
  const platform = [
    ['c01_signin', 'signin', 'GracePlatform: the sign-in'],
    ['c02_welcome', 'welcome', 'GracePlatform: the welcome (the training\'s first step)'],
    ['c03_consent', 'consent', 'GracePlatform: the welcome\'s question'],
    ['c04_board', 'board', 'GracePlatform · Today: the board'],
  ];
  for (const [id, b, note] of platform) if (want(id)) { await beat(page, b); await shot(page, id, note); }
  // the tour's five steps (WELCOME_STEPS: hello 0, board 1, lesson 2, consent 3, lambient 4, phone 5, record 6)
  for (const [id, i, note] of [['c11_tour_board', 1, 'the tour, 1 of 5: your board'], ['c12_tour_lesson', 2, 'the tour, 2 of 5: a lesson'],
    ['c13_tour_lambient', 4, 'the tour, 3 of 5: Lambient'], ['c14_tour_phone', 5, 'the tour, 4 of 5: your phone'], ['c15_tour_record', 6, 'the tour, 5 of 5: your record']]) {
    if (!want(id)) continue;
    await beat(page, 'welcome');
    await set(page, (i) => { const q = window.__graceQueue(); q.welcome = i; q.mode = 'board'; q.veraPage = null; q.openSurface = null; q.bump?.(); }, i);
    await shot(page, id, note);
  }
  for (const [id, job, note] of [['c05_lesson_testimony', 'testimony', 'Lesson: Correct a testimony'], ['c06_lesson_places', 'places', 'Lesson: The places list'], ['c07_lesson_family', 'family', 'Lesson: Answer the mothers']]) {
    if (!want(id)) continue;
    await beat(page, 'board');
    await set(page, (job) => { const q = window.__graceQueue(); q.lessonsFree = true; const s = q.surfaces.get(job); q.veraPage = null; q.mode = 'list'; q.openSurface = s; q.bump?.(); }, job);
    await shot(page, id, note);
  }
  if (want('c16_activity')) {
    await beat(page, 'board');
    await set(page, () => { const q = window.__graceQueue(); q.veraPage = null; q.mode = 'list'; q.openSurface = q.surfaces.get('record'); q.bump?.(); });
    await shot(page, 'c16_activity', 'My account · activity: her record, from the title bar');
  }
  for (const [id, pg, note] of [['c08_record', 'record', 'My account · activity (her record)'], ['c09_send', 'send', 'Ready to share'], ['c10_kit', 'kit', 'The campaign kit']]) {
    if (!want(id)) continue;
    await beat(page, 'board');
    await set(page, (pg) => { const q = window.__graceQueue(); q.openSurface = null; q.mode = 'board'; q.veraPage = pg; q.recordSent = pg === 'record'; q.recordPage = 0; q.bump?.(); }, pg);
    await shot(page, id, note);
  }
  await set(page, () => { const q = window.__graceQueue(); q.veraPage = null; q.openSurface = null; q.bump?.(); });
  // ── the Handset Window (the phone, Android 2016 after S460) ──
  await beat(page, 'board');
  const phone = [
    ['p01_lock', 'phoneLockQuiet', 'the Handset Window: the lock screen'],
    ['p02_home', 'phoneHome', 'the Handset Window: the home screen'],
    ['p03_inbox', 'phoneInbox', 'the Handset Window: Messages'],
    ['p04_group', 'phoneGroup', 'the Handset Window: the group, Maiden-to-be'],
    ['p05_news', 'maltaNews', 'the group: Bea\'s Malta news'],
    ['p06_review', 'maltaReview', 'the group: the platform\'s review'],
    ['p07_cascade', 'phoneCascade', 'the group: the forwards'],
    ['p08_after', 'phoneAfter', 'the group: "Review could not keep up."'],
  ];
  for (const [id, b, note] of phone) if (want(id)) { await beat(page, b); await wait(2500); await shot(page, id, note); }
  for (const [id, scr, note] of [['p09_notes', 'notes', 'the Handset Window: Notes'], ['p10_photos', 'photos', 'the Handset Window: Photos'], ['p11_walk', 'walk', 'the Handset Window: Walk With']]) {
    if (!want(id)) continue;
    await set(page, (scr) => { const ph = window.__graceQueue().phone; ph.screen = scr; ph.bump?.(); }, scr);
    await shot(page, id, note);
  }
} finally {
  save();
  await done();
  console.log(`report: ${path.join(ROOT, 'probes', `s460-${LOOK}-${SUB}.json`)}; errors ${report.errors.length}`);
}
