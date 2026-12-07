#!/usr/bin/env node
/**
 * ⚑ S482 (UiB job 44 Part D) — WHAT MOVES IN PART D, AS SHORT MUTED VIDEOS, in each look: 1997's BIOS screen line by line into the
 * LambyOS crawl; 2003's webcam LED as the accountability alert comes up; Stories of Hope's Flash intro, ending by itself on the page;
 * Summer Youth Weekend's TV spot playing in its bar. The piece's own clock stopped (`__app.timeScale = 0`) and stepped 1/15 s a frame,
 * as tools/s464-video.mjs does (this is its copy for Part D; the boot and recorder are its own).
 *
 *     node tools/s472-video.mjs --port 5862 --look desktop|phone|xr [--sub after] [--out <root>]
 *
 * Out: <root>/video/<sub>/<look>/{post,webcam,intro,spot}.mp4 (the frames removed once the mp4 is made). Every Chrome closes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const LOOK = flag('look', 'desktop'), SUB = flag('sub', 'after');
const ROOT = path.resolve(flag('out', '/Users/sergiogalvaoroxo/update-available-uib/research/article-images-2026-11-30/job44/D'));
const XR = LOOK === 'xr', PHONE = LOOK === 'phone';
const OUT = path.join(ROOT, 'video', SUB, LOOK);
fs.mkdirSync(OUT, { recursive: true });
const FPS = 15;
const ONLY = (() => { const i = process.argv.indexOf('--only'); return i >= 0 ? process.argv[i + 1].split(',') : []; })();   // ⚑ S490: e.g. --only spot
const want = (id) => !ONLY.length || ONLY.includes(id);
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

/** ⚑ S490 — the spot's recording (see its scene below) */
async function recordSpot(page) {
  const id = 'spot', dir = path.join(OUT, `${id}-frames`);
  fs.mkdirSync(dir, { recursive: true });
  const v = page.viewport(), scale = PHONE ? 2 / 3 : 0.5;
  let k = 0;
  const snap = async () => { await raf(page); await page.screenshot({ path: path.join(dir, `f${String(k++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: v.width, height: v.height, scale } }); };
  const step = (dt) => page.evaluate((dt) => { window.__app.update(dt); const os = window.__os; os.saver = null; os.idleSeconds = 0; }, dt);
  await page.evaluate(() => { window.__app.timeScale = 0; });
  for (let i = 0; i < FPS; i++) { await step(1 / FPS); await snap(); }   // a second of the page: the box offers the download
  await page.evaluate(() => { const os = window.__os, h = (os.web?.hits ?? []).find((x) => x.id === 'web-spot'); if (h) os.handleClick(h.x + h.w / 2, h.y + h.h / 2); });
  for (let i = 0; i < 60; i++) {   // the loading band runs on real time: step it until the movie starts
    await step(1 / FPS); await snap(); await wait(40);
    if (await page.evaluate(() => window.__os.web?.spotLoading === null && window.__os.spotVideo && !window.__os.spotVideo.paused)) break;
  }
  const dur = await page.evaluate(() => { const vid = window.__os.spotVideo; vid.pause(); Object.defineProperty(vid, 'paused', { configurable: true, get: () => false }); return vid.duration; });
  const frames = Math.floor(dur * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => new Promise((r) => { const vid = window.__os.spotVideo; vid.addEventListener('seeked', () => r(), { once: true }); vid.currentTime = t; }), f / FPS);
    await step(1 / FPS); await snap();
  }
  // the end: the element plays its last moment for real and ends; its last frame stays in the box
  await page.evaluate((d) => new Promise((r) => { const vid = window.__os.spotVideo; delete vid.paused; vid.addEventListener('ended', () => r(), { once: true }); vid.currentTime = d - 0.15; vid.play(); setTimeout(r, 3000); }), dur);
  for (let i = 0; i < FPS * 1.5; i++) { await step(1 / FPS); await snap(); }
  await page.evaluate(() => { window.__app.timeScale = 1; });
  const mp4 = path.join(OUT, `${id}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  report.videos[id] = { mp4, seconds: k / FPS, fps: FPS, frames: k };
  console.log(`  ${id}: ${mp4} (${(k / FPS).toFixed(1)} s)`);
}

try {
  // ── 1997: the BIOS screen, a line a beat, its hold, then the LambyOS crawl ──
  if (want('post')) {
    const page = await boot(1);
    await page.evaluate(() => { const os = window.__os; os.rPostLines = 0; os.setPhase('r_post'); }); await wait(200);
    await calm(page);
    await record(page, 'post', 7);
    await page.close();
  }
  // ── 2003: the webcam on the monitor, its LED dark; the accountability alert comes up and it lights ──
  if (want('webcam')) {
    const page = await boot(2);
    await page.evaluate(() => { const os = window.__os; os.debugJump('e2Restorify'); if (os.restorify) os.restorify.open = false; os.checkinForced = false; os.dirty = true; }); await wait(4500);
    await calm(page);
    await record(page, 'webcam', 5, 1.5, () => window.__os.debugJump('calebAlert'));
    await page.close();
  }
  // ── 2003: Stories of Hope's Flash intro, to its end on the page ──
  if (want('intro')) {
    const page = await boot(2);
    await page.evaluate(() => { const os = window.__os; os.debugJump('e2Restorify'); if (os.restorify) os.restorify.open = false; os.checkinForced = false; os.dirty = true; }); await wait(4500);   // past Restorify's loading box
    await page.evaluate(() => { const os = window.__os; os.openTestimony(); const t = os.testimony; t.stage = 'online'; t.web = 'intro'; t.webT = 0; t.dirty = true; os.dirty = true; }); await wait(300);
    await calm(page);
    await record(page, 'intro', 6);
    await page.close();
  }
  // ── 1997: Summer Youth Weekend's TV spot (⚑ S490: a movie now) — the box beside the words, the press, the loading band, the whole
  //    movie with its captions, then its last frame held. The <video> keeps its own clock, so the tool pauses it and steps its
  //    currentTime a frame at a time (the element told to report itself playing, in this tool only), as the piece's clock is stepped ──
  if (want('spot')) {
    const page = await boot(1);
    await page.evaluate(() => { const os = window.__os; os.debugJump('desktop'); if (!os.kit) os.insertKit(); if (!os.web && os.kit?.onConnect) os.kit.onConnect(); if (os.kit) os.kit.open = false;
      const w = os.web; w.open = true; os.minimised?.delete?.('web'); w.view = { kind: 'page', id: 'weekend' }; os.dirty = true; }); await wait(1500);
    await calm(page);
    await recordSpot(page);
    await page.close();
  }
} finally {
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  await Promise.race([browser.close(), wait(8000)]);
  console.log(`errors ${report.errors.length}`);
}
