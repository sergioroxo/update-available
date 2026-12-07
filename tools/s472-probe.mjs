#!/usr/bin/env node
/**
 * ⚑ S472–S477 (UiB job 44 Part D: from the history, RESEARCH_MOODBOARDS_1997_2003 §7) — THE SCREENS AND ROOM CHANGES PART D MAKES,
 * photographed in each look, before and after, with the behaviour each one promises checked where a still cannot show it. The boot and
 * view handling are tools/s458-probe.mjs's (Part A).
 *
 *     node tools/s472-probe.mjs --port 5861 --look desktop|phone|xr --sub before|after [--only d01,d03] [--out <root>]
 *
 *   d01 1997's BIOS screen before "LambyOS — starting up" (and it goes on to the crawl by itself)
 *   d02 2003's Welcome screen (one tile; its press starts the programme's film)
 *   d03 2003's webcam on the monitor: dark, then lit during the accountability alert
 *   d04 PureMail's inbox: the team's letter and, unopened, the weekly report
 *   d05 1997's MIDI player: the portal and the testimony page; its ■ stops the music, ► starts it
 *   d06 1997's poster: the band poster, then (the pledge answered, the view turned to the back and round again) the pledge card
 * Out: <root>/<sub>/<look>/, the report <root>/probes/s472-<look>-<sub>.json (each scene's state and its checks). Every Chrome closes.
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
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/D'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(ROOT, 'probes'), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PHONE_VIEW = { userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } };
const report = { look: LOOK, sub: SUB, at: new Date().toISOString(), scenes: {}, errors: [] };
const save = () => fs.writeFileSync(path.join(ROOT, 'probes', `s472-${LOOK}-${SUB}.json`), JSON.stringify(report, null, 1));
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
  const lists = [os.hits, os.web?.hits, os.forum?.hits, os.caleb?.hits, os.restorify?.hits, os.kit?.hits, os.accountability?.hits, os.testimony?.hits];
  for (const l of lists) { const h = (l ?? []).find((x) => x.id === want); if (h) { os.handleClick(h.x + h.w / 2, h.y + h.h / 2); return true; } }
  return false;
}, id);

const checks = (report.checks = []);
const check = (id, what, ok, detail) => { checks.push({ id, what, ok: SUB === 'before' ? null : !!ok, detail }); console.log(`  ${SUB === 'before' ? 'n/a ' : ok ? 'PASS' : 'FAIL'} ${id} ${what} — ${JSON.stringify(detail).slice(0, 200)}`); };
/** turn the view: a mouse drag on the computer (0.16° a pixel, the app's own), the head itself in the headset mock */
async function turn(page, deg) {
  if (XR) { await page.evaluate((d) => { const h = window.__app.root.findByName('camera'); const e = h.getLocalEulerAngles(); h.setLocalEulerAngles(e.x, e.y + d, e.z); }, deg); return; }
  const px = Math.round(-deg / 0.16), x0 = 640, y0 = 420, steps = 24;
  await page.mouse.move(x0, y0); await page.mouse.down();
  for (let i = 1; i <= steps; i++) await page.mouse.move(x0 + Math.round(px * i / steps), y0);
  await page.mouse.up();
}

try {
  // ── 1997 ──
  if (!ONLY.length || ONLY.some((o) => ['d01', 'd05', 'd06'].includes(o))) {
    const page = await boot(1);
    if (want('d01')) {
      const has = await page.evaluate(() => { const os = window.__os; if (!('rPostLines' in os)) return false; os.rPostLines = 0; os.setPhase('r_post'); return true; });
      if (has) {
        await wait(800); await page.evaluate(() => { const os = window.__os; os.phaseT = 2.5; os.dirty = true; });   // every line shown, inside the hold
        await shot(page, 'd01_post', '1997: the BIOS screen before the LambyOS crawl');
        let next = null; for (let i = 0; i < 30 && next !== 'r_boot'; i++) { await wait(300); next = await page.evaluate(() => window.__os.phase); }
        check('d01', 'the BIOS screen goes on to the LambyOS crawl by itself', next === 'r_boot', { next });
      } else { await page.evaluate(() => window.__os.debugJump('boot')); await wait(4000); await shot(page, 'd01_post', '1997: the boot (no BIOS screen in this build)'); }
    }
    await page.evaluate(() => window.__os.debugJump('desktop')); await wait(2500);
    if (want('d05')) {
      await page.evaluate(() => { const os = window.__os; if (!os.kit) os.insertKit(); if (!os.web && os.kit?.onConnect) os.kit.onConnect(); if (os.kit) os.kit.open = false; os.dirty = true; });
      await wait(1500);
      const view = async (id, v, note) => {
        await page.evaluate((vv) => { const os = window.__os, w = os.web; if (!w) return; w.open = true; os.minimised?.delete?.('web'); w.view = vv; os.dirty = true; }, v);
        await wait(900); await shot(page, id, note);
      };
      await view('d05_portal', { kind: 'portal' }, '1997: the portal, its MIDI player beside the counter');
      const st = await page.evaluate(() => ({ playing: window.__os.web?.midiPlaying ?? null, loop: window.__os.e1LoopName ?? null }));
      check('d05a', 'the portal: the MIDI plays and its player says so', st.playing === true && st.loop === 'fellowship_loop_1997.mp3', st);
      const stopped = await press(page, 'web-midi-stop'); await wait(600);
      const st2 = await page.evaluate(() => ({ playing: window.__os.web?.midiPlaying ?? null, loop: window.__os.e1LoopName ?? null }));
      check('d05b', 'its ■ stops the music', stopped && st2.playing === false && st2.loop === null, st2);
      await press(page, 'web-midi-play'); await wait(600);
      const st3 = await page.evaluate(() => ({ playing: window.__os.web?.midiPlaying ?? null, loop: window.__os.e1LoopName ?? null }));
      check('d05c', 'its ► starts it again', st3.playing === true, st3);
      await view('d05_testimony', { kind: 'page', id: 'testimony' }, '1997: the testimony page, its player under its words');
      await page.evaluate(() => { const os = window.__os; if (os.web) os.web.open = false; os.dirty = true; });
    }
    if (want('d06') && !PHONE) {
      await page.evaluate(() => { const os = window.__os; if (os.web) os.web.open = false; os.dirty = true; }); await wait(600);
      await turn(page, -38); await wait(1500);   // to the right: the posters' wall
      await shot(page, 'd06_poster_band', '1997: the wall, the band poster (the pledge not yet answered)');
      await page.evaluate(async () => { const L = (await import('/src/state/ledger.ts')).ledger; if (!L.records.includes('pledge-declined')) L.records.push('pledge-declined'); });
      await wait(800);
      const before = await page.evaluate(() => window.__posterTurned?.() ?? null);
      check('d06a', 'in view, the pledge answered: the poster does not change', before === false, { turned: before });
      await turn(page, -160); await wait(1200);
      const back = await page.evaluate(() => window.__posterTurned?.() ?? null);
      await turn(page, 160); await wait(1500);
      check('d06b', 'his back turned: the band poster became the pledge card', back === true, { turned: back });
      await shot(page, 'd06_poster_pledge', '1997: the wall, the pledge card where the band poster was');
    }
    await page.close();
  }
  // ── 2003 ──
  if (!ONLY.length || ONLY.some((o) => ['d02', 'd03', 'd04'].includes(o))) {
    const page = await boot(2);
    if (want('d02')) {
      const has = await page.evaluate(() => { const os = window.__os; os.debugJump('e2Silence'); os.e2Stage = 'welcome'; os.e2StageT = 0; os.dirty = true; return true; });
      await wait(1200); await shot(page, 'd02_welcome', '2003: the Welcome screen');
      const pressed = await press(page, 'e2-welcome-daniel'); await wait(800);
      const st = await page.evaluate(() => window.__os.e2Stage);
      check('d02', 'his tile is the one press, and it starts the programme\'s film', pressed && st === 'lambyCartoon', { pressed, stage: st, has });
    }
    await page.evaluate(() => { const os = window.__os; os.debugJump('e2Restorify'); if (os.restorify) os.restorify.open = false; os.checkinForced = false; os.dirty = true; }); await wait(1500);
    if (want('d03')) {
      const led = () => page.evaluate(() => { const e = window.__app.root.findByName('webcam2003Led'); return e ? e.enabled : null; });
      const off = await led();
      await shot(page, 'd03_webcam_off', '2003: the webcam on the monitor, its LED dark');
      await page.evaluate(() => window.__os.debugJump('calebAlert')); await wait(2500);
      const on = await led();
      await shot(page, 'd03_webcam_on', '2003: the accountability alert, the webcam\'s LED lit');
      check('d03', 'the webcam\'s LED: dark before, lit during the alert', off === false && on === true, { off, on });
    }
    if (want('d04')) {
      await page.evaluate(() => window.__os.debugJump('calebMail')); 
      for (let i = 0; i < 40; i++) { await wait(500); const m = await page.evaluate(() => window.__os.accountability?.mail ?? null); if (m === 'envelope') break; }
      await wait(800);
      await shot(page, 'd04_puremail', '2003: PureMail\'s inbox, the weekly report under the team\'s letter');
      const led = await page.evaluate(() => window.__app.root.findByName('webcam2003Led')?.enabled ?? null);
      check('d03b', 'the alert over (the letter has come): the LED is dark', led === false, { led });
    }
    await page.close();
  }
} finally {
  save();
  await done();
  console.log(`report: ${path.join(ROOT, 'probes', `s472-${LOOK}-${SUB}.json`)}; errors ${report.errors.length}; checks ${checks.filter((c) => c.ok).length}/${checks.filter((c) => c.ok !== null).length}`);
}
