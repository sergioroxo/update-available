#!/usr/bin/env node
/**
 * ⚑ S490 (UiB job 45 Part B) — THE CAMP'S TV SPOT, RENDERED. One command makes the film from tools/spot97/draw.js (the picture),
 * tools/spot97/spot.json (the timeline, the end card's words) and the sound from `tools/spot97/sound.py final`.
 *
 *     node tools/spot97/film.mjs --out <dir> [--sound <dir>/final] [--install]      the film the piece plays
 *     node tools/spot97/film.mjs --out <dir> --hires [--sound <dir>/final]          the 1920 × 1440 copy, for saving only
 *     node tools/spot97/film.mjs --out <dir> --times 1.5,4.4,9.9 --sheet <png>      a sheet of moments, for checking
 *
 * The piece's film: every frame drawn at twice the film's size in headless Chrome (his /Applications/Google Chrome.app), brought down
 * to the film's size (spot.json `film`: ⚑ S492b, 640 × 480, was 160 × 120) as a lossless QuickTime movie (`spot_1997.mov`; through Cinepak, as a
 * 1997 movie was, only when `film.cinepak` is true: at 640 × 480 it looked the same and cost more), then carried as H.264 + AAC in an mp4 the
 * browser plays (`weekend_spot_1997.mp4`; with --install it is copied to public/assets/video/). 15 frames a second, 30.5 s.
 * The hires copy: the same frames drawn at ×6 (1920 × 1440, the film's own 4:3), no 1997 look, the 48 kHz sound; and the same
 * picture with black sides at 2560 × 1440 (nothing reframed). Never in public/, never in the piece.
 * Type: the project's own fonts (public/assets/fonts: DejaVu Sans Condensed Bold, Tinos). Every Chrome closes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');

const HERE = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(HERE, '../..');
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const OUT = path.resolve(flag('out', 'out/spot97'));
const HIRES = argv.includes('--hires'), INSTALL = argv.includes('--install');
const TIMES = flag('times', '') ? flag('times').split(',').map(Number) : null;
const SOUND = path.resolve(flag('sound', path.join(OUT, 'final')));
const FF = '/opt/homebrew/bin/ffmpeg';
const CONFIG = JSON.parse(fs.readFileSync(path.join(HERE, 'spot.json'), 'utf8'));
const FW = CONFIG.film?.w ?? 160, FH = CONFIG.film?.h ?? 120;   // ⚑ S492: the film's size (spot.json `film`)
const SCALE = HIRES ? 6 : FW / 160;   // drawn at twice the film's size, brought down (the plan is 320 × 240)
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ff = (...a) => execFileSync(FF, ['-v', 'error', '-y', ...a]);
fs.mkdirSync(OUT, { recursive: true });

const FONTS = [['SpotDisplay', 'dejavu-sans-condensed-2.37-latin-700.woff2', '700', 'normal'], ['SpotSerif', 'tinos-5.3.0-latin-700.woff2', '700', 'normal'],
  ['SpotSerif', 'tinos-5.3.0-latin-400.woff2', '400', 'normal'], ['SpotSerif', 'tinos-5.3.0-latin-400-italic.woff2', '400', 'italic']]
  .map(([family, file, weight, style]) => ({ family, weight, style, b64: fs.readFileSync(path.join(REPO, 'public/assets/fonts', file)).toString('base64') }));

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'], protocolTimeout: 900000 });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setContent('<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas></body></html>');
  await page.addScriptTag({ path: path.join(HERE, 'draw.js') });
  await page.evaluate(async (fonts, config) => {
    for (const f of fonts) {
      const bytes = Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0));
      const face = new FontFace(f.family, bytes, { weight: f.weight, style: f.style }); await face.load(); document.fonts.add(face);
    }
    window.SPOT.config = config;
  }, FONTS, CONFIG);
  const draw = async (T) => {
    const url = await page.evaluate((T, scale) => { const c = document.getElementById('c'); window.SPOT.frame(c, T, { scale, manner: window.SPOT.config.pick.manner }); return c.toDataURL('image/png'); }, T, SCALE);
    if (errors.length) throw Error(errors.join('\n'));
    return Buffer.from(url.split(',')[1], 'base64');
  };

  if (TIMES) {   // a sheet of moments, at the film's real size (through Cinepak only if `film.cinepak`) and at Double Size
    const dir = path.join(OUT, 'moments'); fs.mkdirSync(dir, { recursive: true });
    const list = [];
    for (const [i, T] of TIMES.entries()) {
      const raw = path.join(dir, `m${String(i).padStart(2, '0')}_${T.toFixed(2)}.png`); fs.writeFileSync(raw, await draw(T));
      if (!HIRES) {
        const mov = path.join(dir, 'tmp.mov');
        ff('-i', raw, '-vf', `scale=${FW}:${FH}:flags=area,format=yuv420p`, ...(CONFIG.film?.cinepak === false ? ['-c:v', 'qtrle'] : ['-c:v', 'cinepak']), '-frames:v', '1', mov);
        ff('-i', mov, '-frames:v', '1', '-vf', `scale=${FW * 2}:${FH * 2}:flags=neighbor`, raw); fs.unlinkSync(mov);
      }
      list.push(raw);
    }
    const sheet = path.resolve(flag('sheet', path.join(OUT, 'moments.png')));
    const cols = Math.min(4, list.length), rows = Math.ceil(list.length / cols);
    const inputs = list.flatMap((f) => ['-i', f]);
    const layout = list.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => 'w0').join('+') : '0'}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+') : '0'}`).join('|');
    ff(...inputs, '-filter_complex', list.length > 1 ? `xstack=inputs=${list.length}:layout=${layout}:fill=black` : 'null', sheet);
    console.log('sheet', sheet, rows, 'rows');
  } else {
    const frames = Math.round(CONFIG.total * CONFIG.fps);
    const dir = path.join(OUT, HIRES ? 'frames-1920' : `frames-${FW * 2}`); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < frames; i++) {
      fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.png`), await draw(i / CONFIG.fps));
      if (i % 50 === 0) console.log(`frame ${i}/${frames}`);
    }
    const seq = path.join(dir, 'f%04d.png');
    if (!HIRES) {
      const mov = path.join(OUT, 'spot_1997.mov'), mp4 = path.join(OUT, 'weekend_spot_1997.mp4');
      ff('-framerate', String(CONFIG.fps), '-i', seq, '-vf', `scale=${FW}:${FH}:flags=area,format=yuv420p`, ...(CONFIG.film?.cinepak === false ? ['-c:v', 'qtrle'] : ['-c:v', 'cinepak']), '-r', String(CONFIG.fps), mov);   // the 1997 movie (or, without its look, a lossless QuickTime)
      ff('-i', mov, '-i', path.join(SOUND, 'spot_film.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '22', '-pix_fmt', 'yuv420p',
        '-profile:v', 'main', '-r', String(CONFIG.fps), '-g', String(CONFIG.fps * 2), '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-ar', '32000', '-shortest', '-movflags', '+faststart', mp4);
      console.log('film', mp4, fs.statSync(mp4).size, 'bytes');
      if (INSTALL) { fs.copyFileSync(mp4, path.join(REPO, 'public/assets/video/weekend_spot_1997.mp4')); console.log('installed public/assets/video/weekend_spot_1997.mp4'); }
    } else {
      const a = path.join(OUT, 'spot_1920x1440.mp4'), b = path.join(OUT, 'spot_2560x1440_black_sides.mp4');
      ff('-framerate', String(CONFIG.fps), '-i', seq, '-i', path.join(SOUND, 'spot_hires_48k.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p',
        '-r', String(CONFIG.fps), '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', a);
      ff('-i', a, '-vf', 'pad=2560:1440:320:0:black', '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', b);
      console.log('hires', a, fs.statSync(a).size, b, fs.statSync(b).size);
    }
    for (const f of fs.readdirSync(dir)) if (/^f\d{4}\.png$/.test(f)) fs.unlinkSync(path.join(dir, f));   // the frames are made again by this command
    fs.rmdirSync(dir);
  }
} finally {
  await Promise.race([browser.close(), wait(5000)]);
}
