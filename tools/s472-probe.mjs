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
 *   d07 2003 Harbor: I Agree → the "awaiting approval" page → its link → the thread, the approval in the status bar
 *   d08 2003 Harbor: the application received → Print this page → the Print dialog → OK → a printer in the tray
 *   d09 1997: A Letter to Parents and the parents' market under it
 *   d10 1997: the college page's mailer → pressed: "Sent…" and filed (mailer-anonymous)
 *   d11 1997: Summer Youth Weekend's TV spot (the download, then the plugin's bar playing; the MIDI yields); 2003: Stories of
 *       Hope's Flash intro (loading, the title, Skip Intro), Restorify's lesson strip, Harbor's page-view counter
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
async function shot(page, id, note, settle = 900) {
  // a still of the screen, not of what interrupts it: no Word of the Day, no toast, no screensaver (each is its own beat)
  await page.evaluate(() => { const os = window.__os; os.wotdOpen = null; os.wotdShown?.add?.('e1'); os.wotdShown?.add?.('e2');
    os.toast = null; os.saver = null; os.idleSeconds = 0; os.dirty = true; });
  await wait(settle);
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
  if (!ONLY.length || ONLY.some((o) => ['d01', 'd05', 'd06', 'd09', 'd10', 'd11'].includes(o))) {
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
      const live = () => page.evaluate(() => (window.__os.web?.hits ?? []).filter((h) => h.id.startsWith('web-midi-')).map((h) => h.id));
      const keys1 = await live();
      check('d05d', 'S483: while the player is on, only ■ takes a press (► is sunk)', keys1.join() === 'web-midi-stop', keys1);
      const stopped = await press(page, 'web-midi-stop'); await wait(600);
      const keys2 = await live();
      check('d05e', 'S483: once stopped, only ► takes a press', keys2.join() === 'web-midi-play', keys2);
      const st2 = await page.evaluate(() => ({ playing: window.__os.web?.midiPlaying ?? null, loop: window.__os.e1LoopName ?? null }));
      check('d05b', 'its ■ stops the music', stopped && st2.playing === false && st2.loop === null, st2);
      await press(page, 'web-midi-play'); await wait(600);
      const st3 = await page.evaluate(() => ({ playing: window.__os.web?.midiPlaying ?? null, loop: window.__os.e1LoopName ?? null }));
      check('d05c', 'its ► starts it again', st3.playing === true, st3);
      await view('d05_testimony', { kind: 'page', id: 'testimony' }, '1997: the testimony page, its player under its words');
      if (want('d09')) await view('d09_parents', { kind: 'page', id: 'parents' }, '1997: A Letter to Parents, the parents\' market under it');
      if (want('d10')) {
        await view('d10_college', { kind: 'page', id: 'college' }, '1997: the college page, its anonymous mailer');
        const ok = await press(page, 'web-mailer'); await wait(700);
        await shot(page, 'd10_college_sent', '1997: the mailer pressed');
        const filed = await page.evaluate(async () => (await import('/src/state/ledger.ts')).ledger.records.includes('mailer-anonymous'));
        check('d10', 'the anonymous mailer, pressed, is filed (anonymous enquiry — address kept)', ok && filed, { ok, filed });
      }
      if (want('d11')) {
        // ⚑ S490 (UiB job 45 Part B) — the spot is a movie: its box beside the words, a loading band, the picture with its spoken line,
        //   the MIDI yielding, the download filed, ❚❚ and ►, its last frame staying, ► again from the start, stopped when the page is left
        await view('d11_weekend', { kind: 'page', id: 'weekend' }, '1997: Summer Youth Weekend, its TV spot in a box beside the words (the download offered)');
        const t0 = Date.now();
        const ok = await press(page, 'web-spot'); await wait(120);
        const ld = await page.evaluate(() => window.__os.web?.spotLoading ?? null);
        await shot(page, 'd11_weekend_loading', '1997: the spot pressed: the plugin\'s loading band', 150);
        check('d11g', 'S490: pressed, the box shows its loading band first', ok && ld !== null, { ld });
        const spotState = () => page.evaluate(async () => { const os = window.__os, w = os.web, v = os.spotVideo; const L = (await import('/src/state/ledger.ts')).ledger;
          return { playing: w?.spotPlaying ?? null, frame: !!w?.spotFrame, loading: w?.spotLoading ?? null, t: v ? +v.currentTime.toFixed(2) : null, paused: v ? v.paused : null,
            ended: v ? v.ended : null, loop: os.e1LoopName ?? null, filed: L.records.includes('spot-downloaded') }; });
        let st = null, playMs = null;
        for (let i = 0; i < 40; i++) { await wait(100); st = await spotState(); if (st.playing) { playMs = Date.now() - t0; break; } }
        check('d11h', 'S490: the loading band lasts at most 1.5 s', playMs !== null && playMs <= 1800, { playMs });
        check('d11a', 'the spot plays as a movie (its picture in the box), the page\'s MIDI yields, and the 1997 file logs the download', !!st && st.playing && st.frame && st.loop === null && st.filed, st);
        // the spoken line under the bar, on the voice's time (He'll come home…, 16.35–19.08 s)
        await page.evaluate(() => { const v = window.__os.spotVideo; if (v) v.currentTime = 16.9; }); await wait(900);   // (before S490 there is no movie)
        await shot(page, 'd11_weekend_spot', '1997: the spot playing beside the words, its spoken line under the bar');
        const cap = await page.evaluate(async () => { const D = (await import('/data/dialog/s1_browser.json')).default; const w = window.__os.web;
          return { t: +(w.spotTime ?? 0).toFixed(2), line: (D.spot.captions ?? []).find((c) => w.spotTime >= c.at && w.spotTime < c.end)?.text ?? null }; });
        check('d11i', 'S490: the line being spoken is the line under the bar', cap.line === "He'll come home the son you always knew he could be.", cap);
        // ⚑ S492 — what limits the film's sharpness in this look: the film's pixels, the canvas's, or the screen's
        const look = await page.evaluate(() => { const a = window.__app, e = a.root.findByName('desktop-screen'), cam = a.root.findByName('camera');
          const v = window.__os.spotVideo, mi = e?.render?.meshInstances?.[0]; if (!mi || !cam) return null;
          const c = mi.aabb.center, h = mi.aabb.halfExtents, L = c.clone(), R = c.clone(); L.x -= h.x; R.x += h.x;
          const sl = cam.camera.worldToScreen(L), sr = cam.camera.worldToScreen(R), dpr = window.devicePixelRatio || 1;
          const glassScreenPx = Math.abs(sr.x - sl.x) * dpr, boxScreenPx = glassScreenPx * 160 / 512;
          const hit = (window.__os.web?.hits ?? []).find((x) => x.id === 'web-spot' && x.w === 160);
          return { film: v ? [v.videoWidth, v.videoHeight] : null, canvasScale: window.__os.canvas.width / 512, box: hit ? [hit.x, hit.y, hit.w, hit.h] : null, boxCanvasPx: window.__os.canvas.width * 160 / 512, boxScreenPx: +boxScreenPx.toFixed(0),
            filmPxPerScreenPx: v ? +(v.videoWidth / boxScreenPx).toFixed(2) : null,
            playback: v?.getVideoPlaybackQuality ? (({ totalVideoFrames: t, droppedVideoFrames: d }) => ({ frames: t, dropped: d }))(v.getVideoPlaybackQuality()) : null }; }).catch((x) => ({ error: String(x) }));
        report.scenes.d11_look = look; console.log('  d11 look:', JSON.stringify(look));
        if (XR) {   // the box against the headset's size floor, from the SEAT (the seat plus xrComfort's 0.15 m lean, as tools/text-angle.mjs measures)
          const m = await page.evaluate(() => { const a = window.__app, e = a.root.findByName('desktop-screen'); if (!e) return null;
            const seat = window.__poses().seats?.r1 ?? window.__poses().r1, yaw = (seat.yaw ?? 0) * Math.PI / 180;
            const eye = { x: seat.x - Math.sin(yaw) * 0.15, y: seat.y, z: seat.z - Math.cos(yaw) * 0.15 };
            const V = e.getPosition().constructor, X = e.getWorldTransform().getX(new V()), c = e.getPosition();
            const glassW = Math.hypot(X.x, X.y, X.z), dist = Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z);
            const deg = (px) => 2 * Math.atan((px / 512 * glassW) / (2 * dist)) * 180 / Math.PI;   // the 1997 canvas: 512 px across the glass
            return { glassM: +glassW.toFixed(3), eyeM: +dist.toFixed(2), degPerPx: +deg(1).toFixed(4), boxDeg: +deg(160).toFixed(1), captionEmDeg: +deg(9).toFixed(2), floorDeg: 0.8 }; }).catch((x) => ({ error: String(x) }));
          if (m && !m.error && look && look.film) { m.filmPxPerDeg = +(look.film[0] / m.boxDeg).toFixed(1); m.canvasPxPerDeg = +(look.boxCanvasPx / m.boxDeg).toFixed(1); m.displayPxPerDeg = 25; }
          report.scenes.d11_measure = m; console.log('  d11 headset:', JSON.stringify(m));
          // the left eye at real size is made from this look's canvas (the glass's texels, d11_weekend_spot_screen.png): the box, its bar
          //   and its caption, resampled to the pixels the box covers from the seat at the Quest 3's ~25 px a degree (boxDeg × 25)
          if (m && !m.error) m.eyeBoxPx = Math.round(m.boxDeg * 25);
        }
        await press(page, 'web-spot'); await wait(600);
        const st2 = await spotState();
        check('d11b', 'its ❚❚ pauses it (the picture stays)', st2.playing === false && st2.paused === true && st2.frame, st2);
        await press(page, 'web-spot'); await wait(800);
        const st3 = await spotState();
        check('d11j', 'its ► plays it on from there', st3.playing === true && st3.t > st2.t, { before: st2.t, after: st3.t });
        // the end: the last frame stays in the box
        await page.evaluate(() => { const v = window.__os.spotVideo; if (v) v.currentTime = 30.1; }); await wait(1800);
        await shot(page, 'd11_weekend_end', '1997: the spot ended: its last frame stays in the box');
        const st4 = await spotState();
        check('d11k', 'S490: at its end the movie stops and its last frame stays', st4.ended === true && st4.playing === false && st4.frame, st4);
        await press(page, 'web-spot'); await wait(1200);
        const st5 = await spotState();
        check('d11l', 'S490: ► after the end plays it again from the start', st5.playing === true && st5.t < 2, st5);
        // the page left: stopped, back to its start; the network's MIDI comes back on the portal
        await page.evaluate(() => { const os = window.__os; os.web.view = { kind: 'portal' }; os.dirty = true; }); await wait(1000);
        const st6 = await spotState();
        check('d11m', 'S490: leaving the page stops it and takes it back to its start', st6.paused === true && st6.t === 0 && st6.loop === 'fellowship_loop_1997.mp3', st6);
      }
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
  if (!ONLY.length || ONLY.some((o) => ['d02', 'd03', 'd04', 'd07', 'd08', 'd11'].includes(o))) {
    const page = await boot(2);
    if (want('d02')) {
      const has = await page.evaluate(() => { const os = window.__os; os.debugJump('e2Silence'); os.e2Stage = 'welcome'; os.e2StageT = 0; os.dirty = true; return true; });
      await wait(1200); await shot(page, 'd02_welcome', '2003: the Welcome screen');
      const pressed = await press(page, 'e2-welcome-daniel'); await wait(800);
      const st = await page.evaluate(() => window.__os.e2Stage);
      check('d02', 'his tile is the one press, and it starts the programme\'s film', pressed && st === 'lambyCartoon', { pressed, stage: st, has });
    }
    await page.evaluate(() => { const os = window.__os; os.debugJump('e2Restorify'); os.dirty = true; }); await wait(1500);
    if (want('d11')) {
      // past the programme's loading box: the window itself
      for (let i = 0; i < 30; i++) { const sp = await page.evaluate(() => !!window.__os.programSplash); if (!sp) break; await wait(300); }
      await wait(600);
      await shot(page, 'd11_restorify', '2003: Restorify, the course strip beside the streak');
    }
    await page.evaluate(() => { const os = window.__os; if (os.restorify) os.restorify.open = false; os.checkinForced = false; os.dirty = true; }); await wait(800);
    if (want('d07') || want('d08') || want('d11')) {
      const forum = (st) => page.evaluate((s) => { const os = window.__os; os.openForum(); const f = os.forum; if (!f) return false; f.open = true; f.stage = s; os.dirty = true; return true; }, st);
      if (want('d07')) {
        await forum('rules'); await wait(700);
        const a = await press(page, 'forum-agree'); await wait(700);
        const st = await page.evaluate(() => window.__os.forum?.stage);
        await shot(page, 'd07_pending', '2003: Harbor, awaiting approval');
        const b = await press(page, 'forum-approved'); await wait(700);
        const st2 = await page.evaluate(() => ({ stage: window.__os.forum?.stage, approved: window.__os.forum?.approved }));
        await shot(page, 'd07_approved', '2003: Harbor, the thread, approved in the status bar');
        check('d07', 'I Agree → awaiting approval → its link → the thread, approved', a && st === 'pending' && b && st2.stage === 'thread' && st2.approved === true, { st, ...st2 });
      }
      if (want('d11')) { await forum('index'); await wait(800); await shot(page, 'd11_harbor_index', '2003: Harbor\'s front page, its page-view counter'); }
      if (want('d08')) {
        await forum('apply'); await wait(700);
        await press(page, 'forum-submit'); await wait(700);
        await shot(page, 'd08_received', '2003: the application received, Print this page');
        const p1 = await press(page, 'forum-print'); await wait(700);
        if (p1) {
          await shot(page, 'd08_print', '2003: the Print dialog');
          const p2 = await press(page, 'forum-print-ok'); await wait(700);
          const printed = await page.evaluate(() => !!window.__os.forum?.printed);
          await page.evaluate(() => { const os = window.__os; if (os.forum) os.forum.open = false; os.dirty = true; }); await wait(700);
          await shot(page, 'd08_tray', '2003: the desk, a printer in the tray');
          check('d08', 'Print this page → the dialog → OK: printed, a printer in the tray', p2 && printed, { p1, p2, printed });
        } else {
          // the link stands right after the receipt's words and is left out where it would cross the board's index link (the
          //   headset's size floor makes the words wider): listed in BUILD_LOG
          const index = await page.evaluate(() => (window.__os.forum?.hits ?? []).some((h) => h.id === 'forum-index'));
          check('d08', 'no room beside the receipt (the headset\'s larger type): the print link is left out, the index link whole', XR && index, { p1, index, look: LOOK });
        }
      }
      await page.evaluate(() => { const os = window.__os; if (os.forum) os.forum.open = false; os.dirty = true; });
    }
    if (want('d11')) {
      await page.evaluate(() => { const os = window.__os; os.openTestimony(); const t = os.testimony; t.stage = 'online'; t.web = 'notice'; t.dirty = true; os.dirty = true; }); await wait(1200);
      const ok = await press(page, 'ts-see'); await wait(400);
      await shot(page, 'd11_intro_loading', '2003: Stories of Hope, its Flash intro loading');
      const skip = await press(page, 'ts-skipintro'); await wait(500);
      const web = await page.evaluate(() => window.__os.testimony?.web);
      check('d11c', 'Stories of Hope opens on its intro, and Skip Intro (live while it loads) goes to the page', ok && skip && web === 'page', { ok, skip, web });
      // the intro again, at its title; then it ends by itself on the page
      await page.evaluate(() => { const t = window.__os.testimony; t.web = 'intro'; t.webT = 3.0; t.dirty = true; }); await wait(100);
      await shot(page, 'd11_intro_title', '2003: Stories of Hope, its intro\'s title');
      let end = null; for (let i = 0; i < 20 && end !== 'page'; i++) { await wait(300); end = await page.evaluate(() => window.__os.testimony?.web); }
      check('d11d', 'the intro ends by itself on the page (nothing waits on it)', end === 'page', { end });
      await page.evaluate(() => { const os = window.__os; if (os.testimony) os.testimony.open = false; os.dirty = true; });
    }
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
