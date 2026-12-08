#!/usr/bin/env node
/**
 * ⚑ S489 (UiB job 45 Part A) — the camp's TV spot: one still per shot, in both manners, at the film's real size (160 × 120) and at
 * QuickTime's Double Size (320 × 240, nearest-neighbour). Each shot is drawn at 320 × 240 by tools/spot97/draw.js in headless
 * Chrome (his /Applications/Google Chrome.app), then brought down to 160 × 120 and through Cinepak, as a 1997 web movie was.
 *
 *     node tools/spot97/stills.mjs --out <dir> [--shots 1,2,…] [--manners poly,paint] [--raw-only]
 *
 * Out: <dir>/raw/s<n>_<manner>.png (as drawn), <dir>/1x/…png (160 × 120, Cinepak), <dir>/2x/…png (Double Size). Every Chrome closes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const OUT = path.resolve(flag('out', 'out/spot97-stills'));
const SHOTS = flag('shots', '1,2,3,4,5,6,7,8').split(',').map(Number);
const MANNERS = flag('manners', 'poly,paint').split(',');
const RAW_ONLY = argv.includes('--raw-only');
const FF = '/opt/homebrew/bin/ffmpeg';
for (const d of ['raw', '1x', '2x', 'tmp']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.setContent('<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas></body></html>');
  await page.addScriptTag({ path: new URL('./draw.js', import.meta.url).pathname });
  // ⚑ S490: the timeline and the project's own fonts, as tools/spot97/film.mjs gives them (Part A's stills were drawn with the Mac's fonts)
  const HERE = path.dirname(new URL(import.meta.url).pathname);
  const fonts = [['SpotDisplay', 'dejavu-sans-condensed-2.37-latin-700.woff2', '700', 'normal'], ['SpotSerif', 'tinos-5.3.0-latin-700.woff2', '700', 'normal'],
    ['SpotSerif', 'tinos-5.3.0-latin-400.woff2', '400', 'normal'], ['SpotSerif', 'tinos-5.3.0-latin-400-italic.woff2', '400', 'italic']]
    .map(([family, file, weight, style]) => ({ family, weight, style, b64: fs.readFileSync(path.join(HERE, '../../public/assets/fonts', file)).toString('base64') }));
  await page.evaluate(async (fonts, config) => {
    for (const f of fonts) { const face = new FontFace(f.family, Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0)), { weight: f.weight, style: f.style }); await face.load(); document.fonts.add(face); }
    window.SPOT.config = config;
  }, fonts, JSON.parse(fs.readFileSync(path.join(HERE, 'spot.json'), 'utf8')));
  for (const s of SHOTS) for (const m of MANNERS) {
    const url = await page.evaluate((s, m) => { const c = document.getElementById('c'); window.SPOT.draw(c, s, m); return c.toDataURL('image/png'); }, s, m);
    if (errors.length) throw Error(errors.join('\n'));
    const raw = path.join(OUT, 'raw', `s${s}_${m}.png`);
    fs.writeFileSync(raw, Buffer.from(url.split(',')[1], 'base64'));
    if (!RAW_ONLY) {
      // the 1997 web movie: 160 × 120 through Cinepak, decoded back; then QuickTime's Double Size
      const mov = path.join(OUT, 'tmp', `s${s}_${m}.mov`);
      execFileSync(FF, ['-v', 'error', '-y', '-i', raw, '-vf', 'scale=160:120:flags=area,format=yuv420p', '-c:v', 'cinepak', '-frames:v', '1', mov]);
      execFileSync(FF, ['-v', 'error', '-y', '-i', mov, '-frames:v', '1', path.join(OUT, '1x', `s${s}_${m}.png`)]);
      execFileSync(FF, ['-v', 'error', '-y', '-i', path.join(OUT, '1x', `s${s}_${m}.png`), '-vf', 'scale=320:240:flags=neighbor', path.join(OUT, '2x', `s${s}_${m}.png`)]);
      fs.unlinkSync(mov);
    }
    console.log(`s${s} ${m}`);
  }
} finally {
  await Promise.race([browser.close(), wait(5000)]);
}
