#!/usr/bin/env node
/**
 * ⚑ S462 (UiB job 44 Part B; the brief's proof 2, RESEARCH_MOODBOARDS_2016_2026 §0 cause 4) — THE HEADSET'S SIZE FLOOR AGAINST THE
 * LINE STEPS, MEASURED. In a headset each era turns on its large-text setting (fonts.ts `largeText`, 2016's floor 10 px): the letters
 * grow, and a line step that is a constant in a draw call does not. This tool draws 2016's screens offscreen, with the setting off and
 * on, logs every line of words (its size, its left edge, its top), and finds the lines of one block (same left edge, same size, a step
 * under 2.2 sizes): a step under 1.15 times the size leaves the lines touching ("no spacing").
 *
 *     node tools/s462-steps.mjs --port 5861 [--out <file.json>]
 *
 * It boots `?era=3` on the computer and sets each screen with GracePlatform's review beats, as tools/s460-probe.mjs does. It prints a
 * table (screen · lines · steps · tight steps with the setting off / on · the tightest) and writes the details. Chrome closes.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const OUT = path.resolve(flag('out', 'out/s462-steps.json'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  timeout: 180000, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--disable-audio-output'] });
const result = { at: new Date().toISOString(), scenes: {}, errors: [] };
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => result.errors.push(String(e).slice(0, 240)));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(`http://127.0.0.1:${PORT}/?reinterp=1&kiosk=0&era=3&debug=1&descent=0&home=0`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__app && window.__graceQueue?.(), { timeout: 180000 });
  await wait(5000);
  await page.evaluate(async () => { await document.fonts.ready; window.__fontsMod = await import('/src/desktop/theme/fonts.ts'); });
  const scenes = [
    ['signin', (q) => q.debugBeat('signin')],
    ['welcome', (q) => q.debugBeat('welcome')],
    ['board', (q) => q.debugBeat('board')],
    ['tour-board', (q) => { q.debugBeat('welcome'); q.welcome = 1; q.mode = 'board'; }],
    ['lesson-testimony', (q) => { q.debugBeat('board'); q.lessonsFree = true; q.veraPage = null; q.mode = 'list'; q.openSurface = q.surfaces.get('testimony') ?? null; }],
    ['lesson-places', (q) => { q.debugBeat('board'); q.lessonsFree = true; q.veraPage = null; q.mode = 'list'; q.openSurface = q.surfaces.get('places'); }],
    ['lesson-family', (q) => { q.debugBeat('board'); q.lessonsFree = true; q.veraPage = null; q.mode = 'list'; q.openSurface = q.surfaces.get('family'); }],
    ['memory', (q) => { q.debugBeat('board'); q.openSurface = null; q.mode = 'board'; q.veraPage = 'record'; }],
    ['send', (q) => { q.debugBeat('board'); q.openSurface = null; q.mode = 'board'; q.veraPage = 'send'; }],
    ['kit', (q) => { q.debugBeat('board'); q.openSurface = null; q.mode = 'board'; q.veraPage = 'kit'; }],
    ['phone-lock', (q) => { q.debugBeat('board'); q.veraPage = null; q.debugBeat('phoneLockQuiet'); }],
    ['phone-home', (q) => q.debugBeat('phoneHome')],
    ['phone-inbox', (q) => q.debugBeat('phoneInbox')],
    ['phone-group', (q) => q.debugBeat('phoneGroup')],
    ['phone-news', (q) => q.debugBeat('maltaNews')],
    ['phone-notes', (q) => { q.phone.screen = 'notes'; }],
    ['phone-walk', (q) => { q.phone.screen = 'walk'; }],
  ];
  for (const [id] of scenes) {
    const fn = scenes.find((s) => s[0] === id)[1];
    await page.evaluate((id) => { window.__scene = id; }, id);
    await page.evaluate(`(${fn.toString()})(window.__graceQueue())`);
    await wait(900);
    const m = await page.evaluate(() => {
      const q = window.__graceQueue(), F = window.__fontsMod;
      const measure = (large) => {
        F.setLargeTextProbe(() => large);
        const log = [];
        const grab = (W, H, draw) => {
          const c = document.createElement('canvas'); c.width = W; c.height = H;
          const ctx = c.getContext('2d'), orig = ctx.fillText.bind(ctx);
          ctx.fillText = (t, x, y, mw) => {
            const px = Number((/(\d+(?:\.\d+)?)px/.exec(ctx.font) || [])[1] || 0), tr = ctx.getTransform();
            if (String(t).trim()) log.push({ t: String(t).slice(0, 40), px, x: Math.round(tr.a * x + tr.e), y: Math.round((tr.d * y + tr.f) * 10) / 10, base: ctx.textBaseline });
            return mw === undefined ? orig(t, x, y) : orig(t, x, y, mw);
          };
          draw(ctx, W, H);
        };
        if (q.phone && /^phone/.test(window.__scene ?? '')) grab(180, 310, (ctx, W, H) => q.phone.draw(ctx, W, H));
        else grab(676, 390, (ctx, W, H) => q.draw(ctx, W, H));
        // lines of one block: same left edge, same size, stepping down by under 2.2 sizes
        const groups = new Map();
        for (const l of log) { const k = `${l.x}|${l.px}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(l); }
        let steps = 0, tight = 0, worst = null; const pairs = [];
        for (const g of groups.values()) {
          g.sort((a, b) => a.y - b.y);
          for (let i = 1; i < g.length; i++) {
            const dy = g[i].y - g[i - 1].y;
            if (dy <= 0 || dy > g[i].px * 2.2) continue;
            steps++;
            const r = dy / g[i].px;
            if (r < 1.15) { tight++; pairs.push(`${g[i].px}px/${dy}: "${g[i - 1].t}" | "${g[i].t}"`); }
            if (!worst || r < worst.r) worst = { r: Math.round(r * 100) / 100, px: g[i].px, dy, a: g[i - 1].t, b: g[i].t };
          }
        }
        F.setLargeTextProbe(() => false);
        return { lines: log.length, steps, tight, worst, pairs };
      };
      return { off: measure(false), on: measure(true) };
    });
    result.scenes[id] = m;
    console.log(`${id.padEnd(18)} lines ${String(m.on.lines).padStart(3)} · steps ${String(m.on.steps).padStart(3)} · tight off ${m.off.tight} / on ${m.on.tight}` +
      (m.on.worst ? ` · tightest on ${m.on.worst.r}× (${m.on.worst.px} px on ${m.on.worst.dy}: "${m.on.worst.a}" / "${m.on.worst.b}")` : ''));
  }
} finally {
  fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
  console.log(`wrote ${OUT}; page errors ${result.errors.length}`);
}
