#!/usr/bin/env node
/**
 * CHECK ERA SITES — the four period websites (public/sites/) keep their promises. Part of `npm test`.
 *
 *     node tools/check-era-sites.mjs
 *
 * ⚑ WHY (S283). The sites are the piece's public face: they carry sources and links, and a wrong link on a sources
 * page is a lie. So this reads the OUTPUT (not the generator) and fails when:
 *   1. a page is missing, or stale against its data (tools/gen_era_sites.mjs --check — which also REFUSES any link
 *      that is not verbatim in the document its row names);
 *   2. an outside link on a page is not one of the verified rows (data/dossier/links.json, era_links.json), each
 *      re-verified verbatim here too;
 *   3. a page has a script, an external stylesheet/font/frame/import, or any src that leaves the project — except
 *      (S400) an era page's ONE game script, `game.js` beside it, under a Content-Security-Policy that refuses every
 *      request; 3b. that script names a network, storage or permission API, evaluates a string, or carries an
 *      outside address (and gen_era_sites --check fails it when it is stale against the game's code);
 *   4. a local href/src (or, S400, a CSS url()) points at a file that is not there;
 *   5. an era page lacks one of its seven tabs, its h1, or its panels; the hub lacks its four doors;
 *   6. a picture, sound or film is not credited on the page, or its file is not claimed in assets/LICENSES.md or
 *      docs/reinterp/ATTRIBUTIONS.md (check-licences.mjs also fails any shipped file with no claim, and any NC);
 *      and (S371) a sound or film whose LICENSES.md row does not claim it as the project's own;
 *   7. the docs these pages stand on (every verification doc + docs/reinterp/ERA_SITES_2026-11-01.md) carry STATUS.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname;
const text = (p) => readFileSync(join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(text(p));
const errors = [];
const fail = (m) => errors.push(m);

// 1 — fresh against the data (this runs the generator's own refusal on links)
try {
  execFileSync('node', [join(ROOT, 'tools/gen_era_sites.mjs'), '--check'], { stdio: 'pipe' });
} catch (e) {
  fail(`gen_era_sites.mjs --check failed: ${(e.stderr?.toString() || e.message).trim().split('\n').slice(0, 4).join(' | ')}`);
}

// the verified set, re-verified here from the data
const verified = new Set();
for (const file of ['data/dossier/links.json', 'data/dossier/era_links.json']) {
  const groups = json(file).links;
  for (const [key, arr] of Object.entries(groups)) {
    for (const l of arr) {
      const doc = existsSync(join(ROOT, l.verifiedIn)) ? text(l.verifiedIn) : null;
      if (doc === null) fail(`${file} ${key}: verification doc ${l.verifiedIn} is missing`);
      else if (!doc.includes(l.url)) fail(`${file} ${key}: ${l.url} is not verbatim in ${l.verifiedIn}`);
      verified.add(l.url);
    }
  }
}

// ⚑ S448 — and the Lexicon's own page (public/sites/lexicon/), read after the piece: checked as the hub is (no script, every
//   outside link a verified row, every local link there), without the era pages' tabs
const LEXICON_PAGE = 'public/sites/lexicon/index.html';
const PAGES = ['public/sites/index.html', ...['1997', '2003', '2016', '2026'].map((y) => `public/sites/${y}/index.html`), LEXICON_PAGE];
const TABS = ['story', 'practices', 'sources', 'images', 'media', 'words', 'missed'];
const licenceText = text('assets/LICENSES.md') + '\n' + text('docs/reinterp/ATTRIBUTIONS.md');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
/**
 * ⚑ S371 (UiB job 17 Part A) — a sound or film on a public page must be the PROJECT'S OWN, not merely claimed somewhere:
 * some table row of assets/LICENSES.md names the file in its first cell (with or without its extension, as a whole
 * name) and states project ownership. A CC-BY or CC0 file is credited in the piece, but it does not go on the websites
 * without his yes.
 */
const OWNED = /project-original|project-owned|ours outright|\|\s*ours\b|the project's own|derivative of (his own|the above)/i;
const licenceRows = text('assets/LICENSES.md').split('\n').filter((l) => l.trim().startsWith('|'));
const ownedRow = (name) => {
  const stem = name.replace(/\.[a-z0-9]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^a-z0-9_])${stem}($|[^a-z0-9_])`, 'i');
  return licenceRows.some((row) => { const cells = row.split('|'); return re.test(cells[1] ?? '') && OWNED.test(cells.slice(2).join('|')); });
};

let nExt = 0, nMedia = 0, nGames = 0;
for (const page of PAGES) {
  if (!existsSync(join(ROOT, page))) { fail(`${page} does not exist (run: node tools/gen_era_sites.mjs)`); continue; }
  const html = text(page);
  const isHub = page === 'public/sites/index.html';
  const isLexicon = page === LEXICON_PAGE;

  // 3 — nothing that runs, nothing that loads from elsewhere
  // ⚑ S400 (UiB job 29 Part C) — an era page may carry ONE script: its year's game, `game.js` beside it (the piece's own
  //   code, tools/build-site-games.mjs), with no inline code, under a Content-Security-Policy that refuses every request
  //   (connect-src 'none') and every script but its own (script-src 'self'). The hub carries none. The script itself is
  //   read below (§3b) for any network or storage API.
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  if (/<script\b/i.test(html)) {
    const ok = !isHub && !isLexicon && scripts.length === 1 && /^<script src="game\.js" defer><\/script>$/.test(scripts[0][0]);
    if (!ok) fail(`${page}: a script other than its one game (<script src="game.js" defer></script>) — ${scripts.length} script tag(s)`);
    const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/) ?? [])[1] ?? '';
    for (const need of ["default-src 'none'", "script-src 'self'", "connect-src 'none'", "object-src 'none'"]) if (!csp.split(';').map((s) => s.trim()).includes(need)) fail(`${page}: has a script but its Content-Security-Policy lacks "${need}"`);
    if (!existsSync(join(dirname(join(ROOT, page)), 'game.js'))) fail(`${page}: its game.js is missing (run: node tools/gen_era_sites.mjs)`);
    else nGames++;
  }
  // 4b — a stylesheet's local url() (a font) must be there too
  for (const m of html.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    const u = m[1];
    if (/^(data:|#|https?:)/.test(u)) continue;
    if (!existsSync(resolve(dirname(join(ROOT, page)), u))) fail(`${page}: CSS url(${u}) does not exist`);
  }
  if (/<link\b/i.test(html)) fail(`${page}: has a <link> (no external stylesheet or font)`);
  if (/<(iframe|object|embed|form|input\s+[^>]*type="(text|email|password)")/i.test(html)) fail(`${page}: has a frame, embed or text input`);
  if (/@import|url\(\s*['"]?https?:/i.test(html)) fail(`${page}: CSS imports or loads from outside`);
  if (/\b(fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie)\b/.test(html)) fail(`${page}: names a network or storage API`);
  if (/\son[a-z]+\s*=\s*["']/i.test(html)) fail(`${page}: has an inline event handler`);

  // 2 + 4 — every href/src
  for (const m of html.matchAll(/\b(href|src)="([^"]*)"/g)) {
    const [, attr, raw] = m;
    const url = decode(raw);
    if (/^https?:\/\//.test(url)) {
      if (attr === 'src') fail(`${page}: src leaves the project: ${url}`);
      else if (!verified.has(url)) fail(`${page}: outside link is not a verified row: ${url}`);
      else nExt++;
    } else if (url.startsWith('#') || url.startsWith('mailto:')) {
      if (url.length > 1 && url.startsWith('#') && !html.includes(`id="${url.slice(1)}"`)) fail(`${page}: anchor ${url} has no target`);
    } else {
      const file = resolve(dirname(join(ROOT, page)), url.split('#')[0].split('?')[0]);
      // a link to a folder page (sites/1997/) resolves to its index.html
      const target = url.split('#')[0].split('?')[0] === '' ? null : file;
      // the app's own door (`index.html`, one folder above public/ in the repo, the dist root once built) is allowed
      const isApp = target && target === join(ROOT, 'public/index.html') && existsSync(join(ROOT, 'index.html'));
      if (target && !isApp && !existsSync(target)) fail(`${page}: ${attr} ${url} does not exist`);
    }
  }
  // a link that opens a new tab must not hand over the opener
  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="noopener noreferrer"/.test(m[0])) fail(`${page}: a _blank link without rel="noopener noreferrer"`);

  // 5 — the shape
  if (!/<html lang="en"/.test(html) || !/name="viewport"/.test(html)) fail(`${page}: needs lang and a viewport`);
  if (!/<h1\b/.test(html)) fail(`${page}: no h1`);
  if (isHub) {
    for (const y of ['1997', '2003', '2016', '2026']) if (!html.includes(`href="${y}/index.html"`)) fail(`${page}: the door to ${y} is missing`);
    if (!html.includes('href="../sources/index.html"')) fail(`${page}: the link to the old full sources list is missing`);
    if (!html.includes('href="lexicon/index.html"')) fail(`${page}: the link to the Lexicon's page is missing`);
  } else if (isLexicon) {
    for (const id of ['first', 'words', 'reasons', 'arc', 'sources']) if (!html.includes(`id="${id}"`)) fail(`${page}: its section ${id} is missing`);
    if (!html.includes('href="../index.html"')) fail(`${page}: the way back to the four years is missing`);
  } else {
    for (const t of TABS) {
      if (!html.includes(`id="t-${t}"`)) fail(`${page}: tab radio ${t} missing`);
      if (!html.includes(`id="p-${t}"`)) fail(`${page}: panel ${t} missing`);
      if (!html.includes(`for="t-${t}"`)) fail(`${page}: tab label ${t} missing`);
    }
    if ((html.match(/class="tabr" type="radio" name="tab"/g) || []).length !== TABS.length) fail(`${page}: expected ${TABS.length} tab radios`);
    if (!html.includes('class="tag s-')) fail(`${page}: no status word shown`);
    for (const w of ['documented', 'disputed', 'inferred']) if (!html.includes(w)) fail(`${page}: the public status word "${w}" is not on the page`);
    if (/class="tag s-[a-z]+">(documentary|contested|speculative)</.test(html)) fail(`${page}: an in-house status word reached the page (public words only)`);
  }

  // 6 — credits and claims
  const media = [...html.matchAll(/<(audio|video)\b[^>]*\ssrc="([^"]+)"/g)];
  const imgs = [...html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)];
  nMedia += media.length;
  const credits = (html.match(/class="credit"/g) || []).length;
  if (credits < media.length + imgs.length) fail(`${page}: ${media.length} media + ${imgs.length} images but only ${credits} credit lines`);
  for (const [, , src] of media) {
    const name = src.split('/').pop();
    if (!licenceText.includes(name) && !licenceText.includes(name.replace(/\.[a-z0-9]+$/, ''))) fail(`${page}: ${name} is in no licence ledger`);
    else if (!ownedRow(name)) fail(`${page}: ${name} has no row in assets/LICENSES.md that claims it as the project's own (a sound or film on a public page must be project-owned; anything third-party waits for his yes)`);
  }
  if (/CC[- ]?BY[- ]?NC|non-?commercial licence/i.test(html)) fail(`${page}: mentions a non-commercial licence`);
}

// 3b — ⚑ S400: each year's game script makes no request and keeps nothing. The same tokens check-invariants.mjs refuses
//   in src/ (the game code is src/, but the script is what ships), plus the ways a page script could reach further: a
//   dynamic import, a worker, a peer connection, a cache, an outside address.
const SCRIPT_FORBIDDEN = ['fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'localStorage', 'sessionStorage', 'indexedDB',
  'document.cookie', 'getUserMedia', 'showOpenFilePicker', 'RTCPeerConnection', 'importScripts', 'serviceWorker', 'caches.open', 'import(', 'new Worker', 'requestPermission'];
for (const y of ['1997', '2003', '2016', '2026']) {
  const p = `public/sites/${y}/game.js`;
  if (!existsSync(join(ROOT, p))) continue;
  const js = text(p);
  for (const t of SCRIPT_FORBIDDEN) if (js.includes(t)) fail(`${p}: names "${t}" (a network, storage or permission API)`);
  if (/\beval\(|new Function\(/.test(js)) fail(`${p}: evaluates code from a string`);
  const addr = js.match(/https?:\/\/[^\s"'`)]+/);
  if (addr) fail(`${p}: carries an outside address (${addr[0]})`);
}

// 7 — STATUS on the docs touched
const STATUS_LINE = /^STATUS:\s*(live|draft|history-only|UNREVIEWED|superseded-by\s+\S+)\s*$/;
const docs = new Set(['docs/reinterp/ERA_SITES_2026-11-01.md']);
for (const file of ['data/dossier/links.json', 'data/dossier/era_links.json']) for (const arr of Object.values(json(file).links)) for (const l of arr) docs.add(l.verifiedIn);
for (const d of docs) {
  if (!existsSync(join(ROOT, d))) { fail(`${d}: doc does not exist`); continue; }
  if (!text(d).split('\n').slice(0, 3).some((l) => STATUS_LINE.test(l.trim()))) fail(`${d}: no STATUS header in its first lines`);
}

if (errors.length) {
  console.error(`ERA SITES FAILED — ${errors.length} problem(s):`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log(`era sites OK: ${PAGES.length} pages fresh against their data; ${nExt} outside links, all verified; ${nMedia} media files credited and claimed; ${nGames} game scripts (one per era page, under a CSP, no network or storage API), no other script, no outside requests; ${docs.size} docs carry STATUS`);
