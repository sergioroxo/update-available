#!/usr/bin/env node
/**
 * ⚑ S464 (UiB job 44 Part B) — WHAT MOVES IN 2016'S RESTYLED PHONE, AS SHORT MUTED VIDEOS, in each look: the platform's review going
 * through the group (each message outlined, "removing…" on its name's row, greyed, gone) and the forwards landing, each named in her
 * colour inside her bubble, each with her minute. The piece's own clock is stopped (`__app.timeScale = 0`) and stepped 1/15 s a frame,
 * as tools/s458-video.mjs does (this is its copy for 2016).
 *
 *     node tools/s464-video.mjs --port 5862 --look desktop|phone|xr [--sub after] [--out <root>]
 *
 * Out: <root>/video/<sub>/<look>/{review,cascade}.mp4 (the frames removed once the mp4 is made). Every Chrome closes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop'), SUB = flag('sub', 'after');
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/B'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, 'video', SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true });
const FPS = 15;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, timeout: 180000, protocolTimeout: 900000,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'] });
const report = { look: LOOK, sub: SUB, at: new Date().toISOString(), videos: {}, errors: [] };

async function boot(era) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => report.errors.push(String(e).slice(0, 200)));
  if (PHONE) await page.emulate({ userAgent: IPHONE_UA, viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, isLandscape: false } });
  else await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=${era}&debug=1&descent=0&home=0`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  if (era === 1) {
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Log in/i.test(b.textContent || '') && !b.disabled) || (window.__os && window.__app), { timeout: 180000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Log in/i.test(x.textContent || '')); b?.click(); });
  }
  // ⚑ S466 (UiB job 44 Part C, carried from Part B): `era` is passed INTO the page; the wait read a page-side `era` that does not exist,
  //   so the boot threw a ReferenceError and the tool never recorded (Part B's videos came from a scratch copy with this fix)
  await page.waitForFunction((era) => window.__app && (era !== 3 || window.__graceQueue?.()) && window.__camPose, { timeout: 180000 }, era);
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
const calm = (page) => page.evaluate(() => { const os = window.__os; if (!os) return; os.toast = null; os.saver = null; os.idleSeconds = 0; os.dirty = true; });
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

async function record(page, id, seconds, pressAt = -1, press = null) {
  const dir = path.join(OUT, `${id}-frames`);
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(() => { window.__app.timeScale = 0; });
  const v = page.viewport();
  const scale = PHONE ? 2 / 3 : 0.5;
  const n = Math.round(seconds * FPS);
  for (let k = 0; k < n; k++) {
    if (press && k === Math.round(pressAt * FPS)) await page.evaluate(press);   // S459: a press inside the recording
    await page.evaluate((dt) => { window.__app.update(dt); const os = window.__os; if (os) { os.saver = null; os.idleSeconds = 0; } }, 1 / FPS);
    await raf(page);
    await page.screenshot({ path: path.join(dir, `f${String(k).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: v.width, height: v.height, scale } });
  }
  await page.evaluate(() => { window.__app.timeScale = 1; });
  const mp4 = path.join(OUT, `${id}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  report.videos[id] = { mp4, seconds, fps: FPS, frames: n };
  console.log(`  ${id}: ${mp4} (${seconds} s)`);
}

try {
  // ── the review: the platform goes through the group, message by message (its outline, "removing…", grey, gone) ──
  {
    const page = await boot(3);
    await page.evaluate(() => window.__graceQueue().debugBeat('maltaReviewRun')); await wait(1200);
    await calm(page);
    await record(page, 'review', 16);
    await page.close();
  }
  // ── the forwards: the women forward the link, each named in her colour, each at her minute ──
  {
    const page = await boot(3);
    await page.evaluate(() => { const q = window.__graceQueue(); q.debugBeat('phoneGroup'); q.debugBeat('phoneCascade'); }); await wait(300);
    await calm(page);
    await record(page, 'cascade', 12);
    await page.close();
  }
} finally {
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  await Promise.race([browser.close(), wait(8000)]);
  console.log(`errors ${report.errors.length}`);
}
