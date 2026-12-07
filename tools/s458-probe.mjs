#!/usr/bin/env node
/**
 * ⚑ S458 (UiB job 44 Part A: 1997 and 2003 matched to their real period) — THE SCREENS PART A CHANGES, PHOTOGRAPHED, in each
 * look, before and after. Stills are not reachability claims (tools/walk.mjs is): each era boots its own page (`?era=1` through
 * the review door's Log in, `?era=2`) and the screens are set with the OS's own debug jumps and its windows' views.
 *
 *     node tools/s458-probe.mjs --port 5861 --look desktop|phone|xr --sub before|after [--only a,b] [--out <root>]
 *
 * Per scene it saves the monitor's canvas (`<id>_screen.png`: the pixels the glass shows; in the headset at its own scale, with
 * the large-text floor on) and the look's view (`<id>.png`: the seat on the computer, an upright phone 390 × 844, the headset mock:
 * its head at the seat, 90°). Out: <root>/<sub>/<look>/, the report <root>/probes/s458-<look>-<sub>.json (what each scene
 * found: the window's view, the faces actually loaded). Every Chrome is closed when the run ends.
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
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/A'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(ROOT, 'probes'), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PHONE_VIEW = { userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } };
const report = { look: LOOK, sub: SUB, at: new Date().toISOString(), scenes: {}, errors: [] };
const save = () => fs.writeFileSync(path.join(ROOT, 'probes', `s458-${LOOK}-${SUB}.json`), JSON.stringify(report, null, 1));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, timeout: 180000, protocolTimeout: 900000,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'] });
const done = async () => { await Promise.race([browser.close(), wait(8000)]); };
process.on('unhandledRejection', async (e) => { console.error(e); report.fatal = String(e).slice(0, 400); save(); try { await done(); } finally { process.exit(1); } });

async function boot(era) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => report.errors.push(`${era}: ${String(e).slice(0, 240)}`));
  page.on('console', (m) => { if (m.type() === 'error') report.errors.push(`${era}: ${m.text().slice(0, 240)}`); });
  if (PHONE) await page.emulate(PHONE_VIEW);
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=${era}&debug=1&descent=0&home=0`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  if (era === 1) {
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Log in/i.test(b.textContent || '') && !b.disabled) || (window.__os && window.__app), { timeout: 180000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Log in/i.test(x.textContent || '')); b?.click(); });
  }
  await page.waitForFunction(() => window.__app && window.__os && window.__camPose, { timeout: 180000 });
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

/** the canvas's pixels and the look's view */
async function shot(page, id, note) {
  // a still of the screen, not of what interrupts it: no Word of the Day, no toast, no screensaver (each is its own beat)
  await page.evaluate(() => { const os = window.__os; os.wotdOpen = null; os.wotdShown?.add?.('e1'); os.wotdShown?.add?.('e2');
    os.toast = null; os.saver = null; os.idleSeconds = 0; os.dirty = true; });
  await wait(900);
  const url = await page.evaluate(() => window.__os.canvas.toDataURL());
  fs.writeFileSync(path.join(OUT, `${id}_screen.png`), Buffer.from(url.split(',')[1], 'base64'));
  await page.screenshot({ path: path.join(OUT, `${id}.png`) });
  const st = await page.evaluate(() => {
    const os = window.__os;
    return { phase: os.phase, era: os.desktopEra, web: os.web ? { open: os.web.open, view: os.web.view } : null, forum: os.forum ? { open: os.forum.open, stage: os.forum.stage } : null,
      faces: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`) };
  });
  report.scenes[id] = { note, ...st, faces: undefined };
  report.faces = st.faces;
  console.log(`  ${id}: ${note}`);
  save();
}
const want = (id) => !ONLY.length || ONLY.some((o) => id.startsWith(o));
const press = (page, id) => page.evaluate((want) => {
  const os = window.__os;
  const lists = [os.hits, os.web?.hits, os.forum?.hits, os.caleb?.hits, os.restorify?.hits, os.kit?.hits];
  for (const l of lists) { const h = (l ?? []).find((x) => x.id === want); if (h) { os.handleClick(h.x + h.w / 2, h.y + h.h / 2); return true; } }
  return false;
}, id);

const PAGES97 = ['directory', 'testimony', 'college', 'ring', 'faq', 'root', 'parents', 'weekend', 'intl'];

try {
  // ── 1997 ──
  if (!ONLY.length || ONLY.some((o) => o.startsWith('a'))) {
    const page = await boot(1);
    if (want('a01')) { await page.evaluate(() => window.__os.debugJump('boot')); await wait(5000); await shot(page, 'a01_boot', 'the boot text (Fixedsys kept)'); }
    if (want('a02')) { await page.evaluate(() => window.__os.debugJump('profile')); await wait(2500); await shot(page, 'a02_profile', 'Profile setup (a window: the OS face)'); }
    await page.evaluate(() => window.__os.debugJump('desktop')); await wait(2500);
    if (want('a03')) await shot(page, 'a03_desktop', 'the desktop: icons, taskbar');
    if (want('a04')) { const ok = await press(page, 'start-menu'); await wait(800); await shot(page, 'a04_start', `the Start menu (pressed: ${ok})`); await press(page, 'start-menu'); await wait(400); }
    if (want('a05')) { await page.evaluate(() => window.__os.debugJump('kit')); await wait(2500); await shot(page, 'a05_kit', 'UNWALK.EXE, the wizard'); }
    // online: the browser, alone on the desk
    await page.evaluate(() => { const os = window.__os; if (!os.kit) os.insertKit(); if (!os.web && os.kit?.onConnect) os.kit.onConnect(); if (os.kit) os.kit.open = false; os.dirty = true; });
    await wait(1500);
    const view = async (id, v, note) => {
      if (!want(id)) return;
      const ok = await page.evaluate((vv) => { const os = window.__os, w = os.web; if (!w) return false; w.open = true; os.minimised?.delete?.('web'); w.view = vv; os.dirty = true; return true; }, v);
      await wait(700); await shot(page, id, `${note}${ok ? '' : ' (NO BROWSER)'}`);
    };
    await view('a06_portal', { kind: 'portal' }, 'the Fellowship Network, the portal');
    await view('a07_results', { kind: 'results', page: 1 }, 'Seekr: the results, page 1');
    await view('a08_dir', { kind: 'dir' }, 'Seekr: the directory, Ex-Gay');
    await view('a09_list', { kind: 'list' }, 'the Walking-Out Ring\'s list');
    for (const [i, p] of PAGES97.entries()) await view(`a${String(10 + i)}_${p}`, { kind: 'page', id: p }, `the page ${p}`);
    // the two pages Part A adds (S458f), in the after build only
    if (SUB !== 'before') for (const [id, p] of [['a28_rainbow', 'rainbow'], ['a29_observance', 'observance']]) {
      // a page this build does not have draws nothing and throws: try it on a spare canvas first, and leave the view as it was
      const has = await page.evaluate((pid) => { const w = window.__os.web, was = w.view; w.view = { kind: 'page', id: pid }; let ok = true;
        try { w.draw(document.createElement('canvas').getContext('2d')); } catch { ok = false; } w.view = was; window.__os.dirty = true; return ok; }, p);
      if (has) await view(id, { kind: 'page', id: p }, `the page ${p} (new)`);
    }
    // the channel (mIRC), then Rob's request, his window, the DCC send
    if (['a20', 'a21', 'a22', 'a23'].some(want)) {
      await page.evaluate(() => { const os = window.__os; if (os.web) { os.web.view = { kind: 'portal' }; os.minimiseWindow('web'); } os.joinChannel(); }); await wait(14000);
      if (want('a20')) await shot(page, 'a20_irc_channel', '#stillstruggling, the channel');
      await page.evaluate(() => { const irc = window.__os.irc; irc.chanReplied = true; if (irc.chanAwaitingReply !== undefined) irc.chanAwaitingReply = false; irc.requestPending = true; window.__os.dirty = true; }); await wait(1200);
      if (want('a21')) await shot(page, 'a21_irc_request', 'MentorRob\'s private message request');
      await page.evaluate(() => { const irc = window.__os.irc; irc.acceptRequest(); window.__os.dirty = true; }); await wait(14000);
      if (want('a22')) await shot(page, 'a22_irc_dm', 'Rob\'s window, tiled under the channel');
      await page.evaluate(() => { const irc = window.__os.irc; irc.sendPending = true; window.__os.dirty = true; }); await wait(1200);
      if (want('a23')) await shot(page, 'a23_irc_dcc', 'the DCC send');
      await page.evaluate(() => { const os = window.__os; if (os.irc) { os.irc.sendPending = false; os.irc.open = false; } os.dirty = true; });
    }
    if (want('a24')) { await page.evaluate(() => window.__os.debugJump('diary')); await wait(9000); await shot(page, 'a24_diary', 'DIARY.TXT in Notepad (Fixedsys kept)'); }
    if (want('a25')) { await page.evaluate(() => { const os = window.__os; os.diary = null; os.debugJump('packet'); }); await wait(2500); await shot(page, 'a25_packet', 'the placement letter (Fixedsys kept)'); }
    if (want('a26')) { await page.evaluate(() => window.__os.debugJump('update2')); await wait(3000); await shot(page, 'a26_update', 'the update notice'); }
    await page.close();
  }
  // ── 2003 ──
  if (!ONLY.length || ONLY.some((o) => o.startsWith('b'))) {
    const page = await boot(2);
    if (want('b01')) { await page.evaluate(() => window.__os.debugJump('e2Restorify')); await wait(3000); await shot(page, 'b01_restorify', 'Restorify, Today'); }
    await page.evaluate(() => { const os = window.__os; if (os.restorify) os.restorify.open = false; os.checkinForced = false; os.dirty = true; }); await wait(800);
    if (want('b02')) await shot(page, 'b02_desktop', 'the 2003 desktop');
    const stage = async (id, st, note) => {
      if (!want(id)) return;
      const ok = await page.evaluate((s) => { const os = window.__os; os.openForum(); const f = os.forum; if (!f) return false; f.open = true; f.stage = s; os.dirty = true; return true; }, st);
      await wait(800); await shot(page, id, `${note}${ok ? '' : ' (NO FORUM)'}`);
    };
    await stage('b03_harbor_rules', 'rules', 'Harbor: the rules');
    await stage('b04_harbor_index', 'index', 'Harbor: the front page');
    await stage('b05_harbor_thread', 'thread', 'Harbor: the recommended thread');
    // his story made (the ledger's own record: os.ts sets the board's storyReady from it on every draw), then posted
    const cut = (on) => page.evaluate(async (v) => { const L = (await import('/src/state/ledger.ts')).ledger; const i = L.records.indexOf('testimony-cut'); if (v && i < 0) L.records.push('testimony-cut'); if (!v && i >= 0) L.records.splice(i, 1); }, on);
    if (want('b05b')) { await cut(true); await page.evaluate(() => { window.__os.forum.posted = false; }); await stage('b05b_harbor_thread_ready', 'thread', 'Harbor: the thread, his story ready to post'); }
    if (want('b05c')) { await cut(true); await page.evaluate(() => { window.__os.forum.posted = true; }); await stage('b05c_harbor_thread_posted', 'thread', 'Harbor: the thread, his story posted'); }
    await cut(false); await page.evaluate(() => { const f = window.__os.forum; if (f) f.posted = false; });
    await stage('b06_harbor_page', 'page:partner', 'Harbor: a Resources page (accountability partner)');
    await stage('b06b_harbor_process', 'page:process', 'Harbor: Resources, Healing is a process');
    await stage('b07_harbor_apply', 'apply', 'Harbor: the Anchor Program application');
    await stage('b08_harbor_books', 'books', 'Harbor: the Bookstore');
    await page.evaluate(() => { const os = window.__os; if (os.forum) os.forum.open = false; os.dirty = true; });
    if (want('b13')) {
      await page.evaluate(() => { const os = window.__os; if (os.netvision) os.netvision.open = false; os.netvisionOpen = false; os.openTestimony(); const t = os.testimony; t.stage = 'online'; t.web = 'page'; t.dirty = true; os.dirty = true; }); await wait(1500);
      await shot(page, 'b13_stories', 'Stories of Hope (Restorify Media\'s page, in WebView)');
    }
    await page.evaluate(() => { const os = window.__os; if (os.testimony) os.testimony.open = false; os.dirty = true; });
    if (want('b09')) { await page.evaluate(() => window.__os.debugJump('calebChat')); await wait(4000); await shot(page, 'b09_caleb', 'HopeRestored Messenger, the conversation'); }
    if (want('b10')) { await page.evaluate(() => window.__os.debugJump('calebAlert')); await wait(2500); await shot(page, 'b10_caleb_alert', 'the accountability alert over the messenger'); }
    if (want('b11')) { await page.evaluate(() => window.__os.debugJump('calebMail')); await wait(2500); await shot(page, 'b11_puremail', 'PureMail'); }
    if (want('b12')) { await page.evaluate(() => window.__os.debugJump('netvision')); await wait(3000); await shot(page, 'b12_netvision', 'NetVision Player'); }
    if (want('b14')) { await page.evaluate(() => window.__os.debugJump('update3')); await wait(3000); await shot(page, 'b14_update', 'the u3 notice'); }
    await page.close();
  }
} finally {
  save();
  await done();
  console.log(`report: ${path.join(ROOT, 'probes', `s458-${LOOK}-${SUB}.json`)}; errors ${report.errors.length}`);
}
