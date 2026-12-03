#!/usr/bin/env node
/**
 * ⚑ S452c (UiB job 43, a fix to B3; his 2 Dec: "Why is it turning to the wall on the left side instead of looking to the right side
 * where there is the bed... like wouldnt that me more pleasing than to be forced to look at a wall?", and to "turn right, over her
 * bed?": "Yes, turn right") — BOTH WAYS ROUND FROM HER SEAT, IN TONIGHT'S LIGHT.
 *
 *     node tools/s452c-bothways.mjs --port 5872 --look desktop|phone --out <dir>
 *
 * The page is played into the Close as the visit plays it (`e4Act4End`, s452's start) and held at the moment the way begins (the
 * `lead` on "Your update has failed.", the app's clock then paused), so the room is as it is right after the failure. From her
 * seat the view is turned as the look turns it (a mouse drag, a finger drag: 0.16° a pixel), 30° at a time to 180°, to the RIGHT
 * (top row) and, back at 0°, to the LEFT (bottom row); a still at each. Writes the stills to <out>/bothways-<look>/ (right_000 …
 * left_180) and their poses to <out>/bothways-<look>.json. Every Chrome it starts is closed.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop'), PHONE = LOOK === 'phone';
const OUT = path.resolve(flag('out', 'out/s452c-bothways'));
const DIR = path.join(OUT, `bothways-${LOOK}`);
fs.mkdirSync(DIR, { recursive: true });
const PROFILE = path.join(OUT, `.chrome-bothways-${LOOK}`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 3600000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output', `--user-data-dir=${PROFILE}`] });
const report = { look: LOOK, at: new Date().toISOString(), stills: [] };
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'load', timeout: 240000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camPose && window.__closeState, { timeout: 240000 });
  await page.addStyleTag({ content: '#debug-panel, .debug-panel, #motion-diagnostic, #debug-toggle { display: none !important; } body > *:not(canvas) { visibility: hidden !important; }' });
  await wait(4000);
  await page.evaluate(() => window.__os.debugJump('e4Act4End'));
  await page.evaluate(() => { window.__app.timeScale = 0; });
  for (let k = 0; k < 3000; k++) { const st = await page.evaluate(() => { window.__app.update(0.1); return window.__closeState().stage; }); if (st === 'lead') break; }
  // a breath of the lead, so "Your update has failed." is on her monitor, then held
  for (let k = 0; k < 10; k++) await page.evaluate(() => window.__app.update(0.1));
  report.pose0 = await page.evaluate(() => window.__camPose());
  const v = page.viewport();
  /** one drag of `px` pixels across the view (right = the pointer moving right), as a look turns it */
  const dragPx = async (px) => {
    const x0 = Math.round(v.width * (px > 0 ? 0.2 : 0.8)), y0 = Math.round(v.height * 0.4);
    if (PHONE) { await page.touchscreen.touchStart(x0, y0); for (let s = 1; s <= 12; s++) await page.touchscreen.touchMove(x0 + (px * s) / 12, y0); await page.touchscreen.touchEnd(); }
    else { await page.mouse.move(x0, y0); await page.mouse.down(); for (let s = 1; s <= 12; s++) await page.mouse.move(x0 + (px * s) / 12, y0); await page.mouse.up(); }
    await wait(150);
  };
  /** turn the view to `yaw` by dragging (0.16° a pixel; the press's own dead zone is made up by the next, smaller drag), to 0.3° */
  const turnTo = async (yaw) => {
    for (let k = 0; k < 12; k++) {
      const now = await page.evaluate(() => window.__camPose().yaw);
      const d = ((yaw - now) % 360 + 540) % 360 - 180;
      if (Math.abs(d) < 0.3) return;
      let px = -d / 0.16;
      px = Math.sign(px) * Math.min(Math.abs(px) + 12, Math.round(v.width * 0.6));
      await dragPx(Math.round(px));
    }
  };
  const still = async (name, turned) => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const file = path.join(DIR, `${name}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: v.width, height: v.height, scale: PHONE ? 2 / 3 : 1 } });
    const pose = await page.evaluate(() => window.__camPose());
    report.stills.push({ name, turned, yaw: +pose.yaw.toFixed(2), pitch: +pose.pitch.toFixed(2), stage: await page.evaluate(() => window.__closeState().stage) });
  };
  const yaw0 = report.pose0.yaw;
  for (const side of ['right', 'left']) {
    for (let a = 0; a <= 180; a += 30) {
      // right: the yaw falls (a turn to the right); left: it rises. A drag that turns past 180° the short way is split in two.
      const target = side === 'right' ? yaw0 - a : yaw0 + a;
      if (a === 180) { await turnTo(side === 'right' ? yaw0 - 165 : yaw0 + 165); }
      await turnTo(target);
      await still(`${side}_${String(a).padStart(3, '0')}`, a);
    }
    await turnTo(side === 'right' ? yaw0 - 90 : yaw0 + 90); await turnTo(yaw0);   // back to her desk, the way it came
    report[`${side}Back`] = +(((await page.evaluate(() => window.__camPose().yaw)) - yaw0 + 540) % 360 - 180).toFixed(2);
  }
  report.errors = errors;
  fs.writeFileSync(path.join(OUT, `bothways-${LOOK}.json`), JSON.stringify(report, null, 1));
  console.log(`${LOOK}: ${report.stills.length} stills · back ${report.rightBack}/${report.leftBack} · errors ${errors.length} · ${DIR}`);
} finally {
  await Promise.race([browser.close(), wait(8000)]);
  fs.rmSync(PROFILE, { recursive: true, force: true });
}
