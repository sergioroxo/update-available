#!/usr/bin/env node
/**
 * ⚑ S449 (UiB job 43: the Close's network as fig3, with real lines; his answer of 30 Nov, "Yes, do the real lines") — THE
 * CLOSE'S GRAPH, BAKED. Writes data/room/close_graph.json: the nodes, the four year regions, every node's place in the sky
 * (baked, two layouts) and the links. src/room/pointCloud.ts only READS it: no layout, no simulation, no graph work at run time.
 *
 *     node tools/gen_close_graph.mjs            write data/room/close_graph.json
 *     node tools/gen_close_graph.mjs --check    (npm test) the file matches a fresh run, and nothing uncited has a node or a line
 *
 * WHAT IS A NODE (and nothing else is):
 *   · source — an entry on a year's Sources tab (data/strings/era_sites_model.json, which tools/gen_era_sites.mjs writes from the
 *              same files, and tools/check-era-sites.mjs keeps current) that is CITED AND CHECKED: a card's source whose text
 *              carries no "[VERIFY SOURCE]" and whose status is documentary or contested, or that has at least one verified
 *              link (a speculative card with no link is the piece's own statement that something is invented, not a source);
 *              or a period link the tab prints, each verified verbatim in the document its row names. One node per entry per
 *              year: a source on two years' tabs is two nodes, joined by a `same` line.
 *   · year   — the four years (1997, 2003, 2016, 2026): the hubs of the four regions.
 *   · doc    — the project's own documents: the Close's labels of era 0 (the ethics constraints, the production script, the
 *              Lexicon …), in the middle.
 *   · label  — the Close's labels of the four years (data/strings/close_network.json), each printed under its year's
 *              Sources tab as a reference.
 *   · panel  — the four panels of the Close (close_network.json `panels`), each grounded in its practices' sources.
 * WHAT IS A LINK (only relations already recorded in the build — writing them down asserts nothing new):
 *   · year   — a source, a label or a panel → its year.
 *   · uses   — a panel → each source its practices cite (data/dossier/practices.json `source`); a label → a source whose
 *              citation, as the Sources tab prints it (the link's own label), names the label's subject in the label's own
 *              words (`SUBJECT` below).
 *   · same   — the same entry on two years' tabs.
 *   · org    — the same organisation's own site cited in two years (its host; a host that publishes other people's work — a
 *              video site, an encyclopaedia's files, the DOI resolver, a literature index, a magazine — is not one), one line
 *              from each year it appears in to the next.
 *   · frame  — each of the project's documents → each of the four years.
 * The people (the warm dots) are not in this file: they are never linked and never named (S92).
 * ETHICS (tools/close-graph-report.mjs): a derived node carries NO text: no label, no title, nothing from a source's words. The
 * only words the Close draws are its 25 labels (close_network.json, Sérgio's), which this file points at by index.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CHECK = process.argv.includes('--check');
const OUT = 'data/room/close_graph.json';
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const net = read('data/strings/close_network.json');
const model = read('data/strings/era_sites_model.json');
const practices = read('data/dossier/practices.json').practices;
const words = read('data/strings/status_words.json');
const lex = read('data/strings/lexicon.json');
const ENTRANCE = read('data/strings/entrance.json');   // ⚑ S451: the title on top, in the opening's star letters
const P = read('data/room/cluster.json').pointCloud;

const LAY = P.labels;
const YEARS = ['1997', '2003', '2016', '2026'];
const ERA_YEAR = { 1: '1997', 2: '2003', 3: '2016', 4: '2026' };
const CARD_FILES = ['origin_intake_e1', 'pillow', 'e3_theday', 'e4_offers', 'e4_ball'];
const cards = Object.fromEntries(CARD_FILES.map((k) => [k, read(`data/provotypes/${k}.json`)]));
// the same plain text the sites print for a card's source (tools/gen_era_sites.mjs `plain`)
const plain = (t) => String(t).split(words._verifyMarker).join(words.verifyPublic).replace(/⚑ ?/g, '').replace(/\*([^*]+)\*/g, '$1');
const cardKeyOf = new Map();
for (const f of CARD_FILES) cards[f].debrief.sources.forEach((s, i) => { if (!cardKeyOf.has(plain(s.text))) cardKeyOf.set(plain(s.text), `${f}#${i}`); });

/** a label's subject, in its own words: a source whose printed citation names it is a source the label uses */
const SUBJECT = {
  'Exodus referral lists 1999': ['Exodus'],
  'van den Aardweg questionnaire 1997': ['van den Aardweg'],
  'Truth in Love campaign 1998': ['Truth in Love'],
  'Love Won Out conference guide': ['Love Won Out'],
  'NARTH home page 2003': ['NARTH'],
  "Exodus women's initiative 2008": ['Exodus'],
  'APA task force review 2009': ['APA'],
  'RHN HOPE conference 2016': ['RHN', 'Restored Hope'],
  'Sides A/B/X/Y chart 2016': ['Side A', 'Side B'],
  'butch/FTM borderland (Halberstam/Hale)': ['Halberstam'],
  'SEGM & Genspect, SPLC 2024': ['SEGM', 'Genspect', 'SPLC'],
  'GETA clinical guide 2022': ['GETA'],
  "Genspect parents' survey": ['Genspect'],
  'Turban et al. 2021': ['Turban'],
  'SPLC on detransition stories': ['SPLC']   // ⚑ S450: was 'SPLC detrans reporting' (reworded at his yes, 1 Dec)
};
/** hosts that publish other people's work: their recurrence is not an organisation recurring */
const NOT_AN_ORGANISATION = ['youtube.com', 'upload.wikimedia.org', 'en.wikipedia.org', 'doi.org', 'pubmed.ncbi.nlm.nih.gov', 'pmc.ncbi.nlm.nih.gov',
  'archive.org', 'wired.com', 's3-us-west-1.amazonaws.com', 'mdpi.com', 'journals.plos.org'];
/** one organisation, two hosts */
const SAME_ORGANISATION = { 'mads.si.edu': 'si.edu', 'sova.si.edu': 'si.edu', 'learning.iftcc.org': 'iftcc.org' };
const hostOf = (u) => {
  let x = u; const w = /web\.archive\.org\/web\/\d+[a-z_]*\/(.*)$/.exec(u); if (w) x = w[1];
  if (!/^https?:/.test(x)) x = 'http://' + x;
  try { const h = new URL(x).hostname.replace(/^www\./, ''); return SAME_ORGANISATION[h] ?? h; } catch { return null; }
};
const refusals = [];

// ── THE NODES ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const nodes = [];
const byId = new Map();
const add = (n) => { if (byId.has(n.id)) return byId.get(n.id); nodes.push(n); byId.set(n.id, n); return n; };
for (const y of YEARS) add({ id: `y:${y}`, kind: 'year', year: y });
net.labels.forEach((l, i) => {
  if (l.era === 0) add({ id: `d:${i}`, kind: 'doc', label: i });
  else add({ id: `l:${i}`, kind: 'label', label: i, year: ERA_YEAR[l.era] });
});
for (const p of net.panels) add({ id: `p:${p.era}`, kind: 'panel', panel: p.era, year: ERA_YEAR[p.era] });
/** every entry on the four Sources tabs, as printed (counted whether or not it becomes a node) */
const tab = { entries: {}, links: {} };
for (const y of YEARS) {
  let entries = 0, nLinks = 0;
  for (const it of model.eras[y].tabs.sources) {
    if (it.k === 'src') {
      entries++; nLinks += it.links.length;
      const key = cardKeyOf.get(it.t);
      if (!key) { refusals.push(`${y}: a source on the Sources tab matches no card's source: ${it.t.slice(0, 80)}`); continue; }
      const marked = it.t.includes(words.verifyPublic);
      const checked = !marked && (it.status === 'documentary' || it.status === 'contested' || it.links.length > 0);
      if (!checked) continue;
      add({ id: `s:${y}:${key}`, kind: 'source', year: y, key, cite: { tab: y, kind: 'card', status: it.status, links: it.links.length },
        hosts: [...new Set(it.links.map((l) => hostOf(l.url)).filter(Boolean))], urls: it.links.map((l) => l.url), names: it.links.map((l) => l.label) });
    } else if (it.k === 'links') {
      for (const l of it.items) {
        entries++; nLinks++;
        add({ id: `s:${y}:${l.url}`, kind: 'source', year: y, key: l.url, cite: { tab: y, kind: 'link', status: 'verified link', links: 1 },
          hosts: [hostOf(l.url)].filter(Boolean), urls: [l.url], names: [l.label] });
      }
    } else if (it.k === 'ul') entries += it.items.length;   // the references: the year's labels (nodes of their own)
  }
  tab.entries[y] = entries; tab.links[y] = nLinks;
}

// ── THE LINKS ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const links = [];
const seen = new Set();
const link = (a, b, kind) => {
  if (a === b || !byId.has(a) || !byId.has(b)) return;
  const k = a < b ? `${a}|${b}` : `${b}|${a}`;
  if (seen.has(k)) return;
  seen.add(k); links.push({ a, b, kind });
};
const sources = nodes.filter((n) => n.kind === 'source');
for (const n of nodes) if ((n.kind === 'source' || n.kind === 'label' || n.kind === 'panel') && n.year) link(n.id, `y:${n.year}`, 'year');
// a panel uses its practices' sources: on its own year's tab first, else the earliest year's
for (const p of net.panels) {
  const y = ERA_YEAR[p.era];
  for (const k of p.practices ?? []) {
    const src = practices[k]?.source; if (!src) continue;
    const key = `${src.file}#${src.index}`;
    const here = byId.get(`s:${y}:${key}`) ?? YEARS.map((yy) => byId.get(`s:${yy}:${key}`)).find(Boolean);
    if (here) link(`p:${p.era}`, here.id, 'uses');
  }
}
// a label uses a source whose printed citation names its subject
net.labels.forEach((l, i) => {
  const toks = SUBJECT[l.text]; if (!toks || !l.era) return;
  for (const s of sources) if (s.names.some((nm) => toks.some((t) => new RegExp(`(^|[^A-Za-z])${t.replace(/[/]/g, '\\/')}([^A-Za-z]|$)`).test(nm)))) link(`l:${i}`, s.id, 'uses');
});
// the same entry on two years' tabs
const byKey = new Map();
for (const s of sources) byKey.set(s.key, [...(byKey.get(s.key) ?? []), s]);
for (const group of byKey.values()) for (let i = 1; i < group.length; i++) link(group[i - 1].id, group[i].id, 'same');
// the same organisation's own site in two years: one line from each year it appears in to the next
const byOrg = new Map();
for (const s of sources) for (const h of s.hosts) if (!NOT_AN_ORGANISATION.includes(h)) byOrg.set(h, [...(byOrg.get(h) ?? []), s]);
for (const [, group] of [...byOrg].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
  const firstOf = YEARS.map((y) => group.find((s) => s.year === y)).filter(Boolean);
  for (let i = 1; i < firstOf.length; i++) link(firstOf[i - 1].id, firstOf[i].id, 'org');
}
// the project's documents → each of the four years
for (const n of nodes) if (n.kind === 'doc') for (const y of YEARS) link(n.id, `y:${y}`, 'frame');

// ── THE SKY (S450, UiB job 43 Part B2: his sketch B of 1 Dec, "B is closer, that draws year by year. The lexicon star, needs to be
//    itself a separate star that appears in the middle, that has a separte focus") ─────────────────────────────────────────────
//    ⚑ S451 (point 9, his 1 Dec: "not an actualy video that forves the person to wai one minute"): it no longer draws itself; it is
//    simply there, and pointing reveals (a year's names in a list beside it, a star's name, the lines lit). Nothing here is timed.
//    Three looks, each laid out from its own eye and fitted to its own view (cluster.json `pointCloud.sky.looks`): `s1` a headset
//    (the head's resting eye), `sC` a computer and `sL` an upright phone (each a whole-sky pose: bearing 0, `pitch`).
//    Every place is written in the seat's frame ([bearing°, elevation°, metres] from the seat's eye, the sky's own centre), so the
//    runtime only reads it. THE DRAWN SET: the four years, every cited source (its one line to its year), his fourteen names' own
//    nodes (`sky.names`: labels of the four years, each a dot with its line to its year), the project's dot (label `sky.project`)
//    with its four `frame` lines, the twelve `same`/`org` lines between years, and the Lexicon's star (label `sky.lexiconLabel`),
//    linked to nothing. Not drawn, kept in the data and the check: the 51 `uses` lines, the panels' nodes, the project's other
//    documents and the six labels he has not seen.
/** ⚑ S450 — a preview, never the shipped file: `SKY_NAMES=8,11,…` lays the sky with another list of names (his call on the left-out
 *  ones), written to `SKY_OUT` (outside data/) for a probe to inject (`__closeSkyOverride`, ?debug=1). npm test never sets them. */
const SKY = process.env.SKY_NAMES ? { ...P.sky, names: process.env.SKY_NAMES.split(',').map(Number) } : P.sky;
if (process.env.SKY_NAMES && !process.env.SKY_OUT) throw Error('SKY_NAMES lays a preview: pass SKY_OUT (a path outside data/)');
const D2R = Math.PI / 180;
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm3 = (a) => mul3(a, 1 / (len3(a) || 1));
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dirOf = (th, ph) => [Math.cos(ph * D2R) * Math.sin(th * D2R), Math.sin(ph * D2R), -Math.cos(ph * D2R) * Math.cos(th * D2R)];
const bearingOf = (p) => Math.atan2(p[0], -p[2]) / D2R;
const elevOf = (p) => Math.atan2(p[1], Math.hypot(p[0], p[2])) / D2R;
const seatOf = (p) => [+bearingOf(p).toFixed(3), +elevOf(p).toFixed(3), +len3(p).toFixed(3)];
const fromSeat = (a) => mul3(dirOf(a[0], a[1]), a[2]);
// the atlas's measures (pointCloud.ts): `font` in `row` px rows; a bold monospace's advance 0.602 em and capitals 0.729 em (Menlo,
// DejaVu Sans Mono; Droid Sans Mono's are a little smaller, so the bake's boxes are the widest any device draws)
const ROW = LAY.row, UNIT = ROW / 36, FONT_PX = Number(/(\d+)px/.exec(LAY.font)[1]);
const ADV = 0.6021 * FONT_PX, CAP_FRAC = 0.729 * FONT_PX / ROW;
const textPx = (t, book = false) => Math.min(1024, t.length * ADV + (book ? 48 * UNIT : 8 * UNIT));
/** a word's quad facing the eye E, level: its centre c (seat frame), its right, up and half sizes (m), for capitals of `cap`° */
/** a screen's camera at bearing `yaw`, pitch `pitch`: its right and up (a word laid in that plane is level and undistorted there) */
const faceOf = (yaw, pitch) => { const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R); return { r: [cy, 0, sy], u: [-sy * sp, cp, cy * sp] }; };
function quadAt(c, E, cap, px, rows = 1, face = null) {
  const d = len3(sub3(c, E)), h = 2 * d * Math.tan((cap / 2) * D2R) / CAP_FRAC, w = h * px / ROW;
  let r, u;
  if (face) ({ r, u } = face);
  else {
    // (a headset: facing the eye, level — S282: words stand upright and turn only about the vertical)
    const n = nrm3(sub3(E, c)), rl = Math.hypot(n[2], n[0]);
    r = [n[2] / rl, 0, -n[0] / rl]; u = [n[1] * r[2], n[2] * r[0] - n[0] * r[2], -n[1] * r[0]];
  }
  return { c, r, u, hw: w / 2, hh: (h * rows) / 2, d };
}
const corners = (q) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add3(add3(q.c, mul3(q.r, q.hw * a)), mul3(q.u, q.hh * b)));
/** a point in the gnomonic frame of the eye E looking at the box q's centre (tangent units); null behind */
function frameOf(q, E) {
  const f = nrm3(sub3(q.c, E)), rl = Math.hypot(f[0], f[2]);
  const r = [-f[2] / rl, 0, f[0] / rl], u = cross3(r, f);
  return { E, f, r, u, at: (p) => { const d = sub3(p, E), z = dot3(d, f); return z > 1e-6 ? [dot3(d, r) / z, dot3(d, u) / z] : null; } };
}
/** segment (a, b) in 2D meets the rectangle |x| ≤ X, |y| ≤ Y (Liang–Barsky) */
function segRect(a, b, X, Y) {
  let u0 = 0, u1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  const clip = (p, q) => { if (Math.abs(p) < 1e-12) return q >= 0; const r = q / p; if (p < 0) { if (r > u1) return false; if (r > u0) u0 = r; } else { if (r < u0) return false; if (r < u1) u1 = r; } return true; };
  return clip(-dx, a[0] + X) && clip(dx, X - a[0]) && clip(-dy, a[1] + Y) && clip(dy, Y - a[1]);
}
/** a camera at (yaw, pitch) from E: a point's tangent coordinates across and up its view, or null behind */
const camTan = (p, E, yaw, pitch) => {
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const f = [sy * cp, sp, -cy * cp], r = [cy, 0, sy], u = [-sy * sp, cp, cy * sp], d = sub3(p, E);
  const z = dot3(d, f); return z <= 1e-6 ? null : [dot3(d, r) / z, dot3(d, u) / z];
};
/** where a word in two lines breaks: the space nearest its middle (the words are his; only the line breaks), or -1 */
const splitAt = (text) => { const mid = text.length / 2; let bi = -1; for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (bi < 0 || Math.abs(i - mid) < Math.abs(bi - mid))) bi = i; return bi; };
/** the four years' members: each year's cited sources and its names' own nodes */
const YEAR_OF_ERA = ERA_YEAR;
/** ⚑ S450b — the sky's names, the project and the Lexicon are keyed by their TEXT (cluster.json), never by a label's place in
 *  close_network.json: a label removed or added there moves no other; each text is found, or the bake refuses */
const indexOfText = (t) => (typeof t === 'number' ? t : net.labels.findIndex((l) => l.text === t));
const NAME_IDX = SKY.names.map(indexOfText);
const nameNodes = NAME_IDX.map((i) => byId.get(`l:${i}`));
for (const [k, n] of nameNodes.entries()) if (!n) refusals.push(`sky: name "${SKY.names[k]}" is not a label of the four years in close_network.json`);
const members = Object.fromEntries(YEARS.map((y) => [y, [...sources.filter((s) => s.year === y), ...nameNodes.filter((n) => n && n.year === y)]]));
const PROJECT_IDX = indexOfText(SKY.project), LEX_IDX = indexOfText(SKY.lexiconLabel);
const projectNode = byId.get(`d:${PROJECT_IDX}`), lexNode = byId.get(`d:${LEX_IDX}`);
if (!projectNode || !lexNode) refusals.push('sky: the project\'s dot or the Lexicon is not one of the project\'s documents');
// the drawn links: each drawn member's line to its year; every cross-year line; the project's four
const linkIndex = new Map(links.map((l, i) => [`${l.a}|${l.b}`, i]));
const idxOf = (a, b) => linkIndex.get(`${a}|${b}`) ?? linkIndex.get(`${b}|${a}`);
const drawnNodeIds = new Set([...YEARS.map((y) => `y:${y}`), ...Object.values(members).flat().map((n) => n.id), projectNode?.id, lexNode?.id].filter(Boolean));
const yearLinks = [], crossLinks = [], frameLinks = [];
links.forEach((l, i) => {
  if (l.kind === 'year' && drawnNodeIds.has(l.a) && drawnNodeIds.has(l.b)) yearLinks.push(i);
  else if (l.kind === 'same' || l.kind === 'org') crossLinks.push(i);
  else if (l.kind === 'frame' && projectNode && (l.a === projectNode.id || l.b === projectNode.id)) frameLinks.push(i);
});
const chainLinks = [];
for (let k = 1; k < SKY.chain.length; k++) {
  const i = idxOf(SKY.chain[k - 1], SKY.chain[k]);
  if (i === undefined || !crossLinks.includes(i)) refusals.push(`sky: the chain's step ${SKY.chain[k - 1]} → ${SKY.chain[k]} is not a cross-year line of the graph`);
  else chainLinks.push(i);
}
const yearOfNode = (id) => byId.get(id)?.year;
/** the year pair of a cross-year line, in time order */
const pairOf = (i) => { const l = links[i], ya = yearOfNode(l.a), yb = yearOfNode(l.b); return YEARS.indexOf(ya) < YEARS.indexOf(yb) ? [l.a, l.b] : [l.b, l.a]; };

/** the panels' and the machine's corners (seat frame), as pointCloud.ts builds them */
const panelQuads = net.panels.slice(0, 4).map((p) => {
  const th = P.eraBearingDeg[p.era - 1], c = mul3(dirOf(th, 0), P.panel.radius); c[1] = P.panel.y;
  const n = nrm3(mul3(c, -1)), r = [-n[2], 0, n[0]].map((v) => v / (Math.hypot(n[0], n[2]) || 1)), u = [0, 1, 0];
  return { c, r: mul3(r, -1), u, hw: P.panel.w / 2, hh: P.panel.h / 2, d: 0 };
});
{
  const mp = P.machinePanel, c = mul3(dirOf(mp.bearingDeg, -mp.downDeg), mp.dist), s = mp.scale;
  // (S451: leaning back by `tiltDeg`, its top away from the seat)
  const tb = mp.bearingDeg * Math.PI / 180, tt = (mp.tiltDeg ?? 0) * Math.PI / 180;
  panelQuads.push({ c, r: [Math.cos(tb), 0, Math.sin(tb)], u: [Math.sin(tb) * Math.sin(tt), Math.cos(tt), -Math.cos(tb) * Math.sin(tt)], hw: 0.3 * s, hh: 0.34 * s, d: 0, machine: true });
}

function layoutSky(key) {
  const L = SKY.looks[key], E = L.eye, S = L.scale, DOT = SKY.dotDeg * (L.dotScale ?? 1);
  const D = SKY.dist, DT = SKY.textDist;
  const at = (th, ph, d = D) => add3(E, mul3(dirOf(th, ph), d));
  const angOf = (p) => { const v = sub3(p, E); return [bearingOf(v), elevOf(v)]; };
  const out = { eye: E, scale: S, at: {}, names: [], yearNames: {}, curves: [], projectLines: [], sourceLines: [] };
  const hubs = Object.fromEntries(YEARS.map((y, k) => [y, L.hubs[k]]));
  const hubP = Object.fromEntries(YEARS.map((y) => [y, at(...hubs[y])]));
  for (const y of YEARS) out.at[`y:${y}`] = seatOf(hubP[y]);
  // ── each year's members on a sunflower round its hub; the chain's, the cross-year and the names' nodes take the side they face ──
  const R = L.radius, RMIN = Math.max(1.1, SKY.hubDeg * 1.5), FLAT = L.flat ?? 0.92;   // (a tall view — a phone — may stand its clusters taller than wide: `flat`)
  const prefer = {};   // id → preferred direction (deg, 0 = right, 90 = up) and weight
  const dirTo = (ya, yb) => { const a = hubs[ya], b = hubs[yb]; return Math.atan2(b[1] - a[1], (b[0] - a[0]) * Math.cos(((a[1] + b[1]) / 2) * D2R)) / D2R; };
  SKY.chain.forEach((id, k) => {
    const y = yearOfNode(id);
    prefer[id] = { a: k === 0 ? -15 : k === SKY.chain.length - 1 ? 195 : 90, w: 3 };
    void y;
  });
  for (const i of crossLinks) {
    const [a, b] = pairOf(i), ya = yearOfNode(a), yb = yearOfNode(b);
    if (!prefer[a]) prefer[a] = { a: dirTo(ya, yb), w: 2 };
    if (!prefer[b]) prefer[b] = { a: dirTo(yb, ya), w: 2 };
  }
  for (const y of YEARS) {
    const mine = nameNodes.filter((n) => n && n.year === y);
    // (the names' own dots on the cluster's upper side, turned away from where the curves come in and go out)
    // (⚑ S450d — and away from the side the year's incoming curves arrive on: 2003's and 2026's come in from the left)
    const centre = { 1997: 110, 2003: 70, 2016: 80, 2026: 45 }[y] ?? 90, spread = mine.length > 4 ? 22 : 30;
    mine.forEach((n, k) => { prefer[n.id] = { a: centre + (k - (mine.length - 1) / 2) * spread, w: 2.5 }; });
  }
  const dotAng = {};
  for (const y of YEARS) {
    const list = members[y], n = list.length, [th0, ph0] = hubs[y];
    const slots = [];
    for (let k = 0; k < n; k++) {
      const r = Math.sqrt(RMIN ** 2 + (R ** 2 - RMIN ** 2) * (k + 0.5) / n), a = k * 137.50776 + 20;
      slots.push({ r, a: ((a % 360) + 360) % 360, x: r * Math.cos(a * D2R), y: r * Math.sin(a * D2R) * FLAT, used: false });
    }
    const order = list.slice().sort((p, q) => (prefer[q.id]?.w ?? 0) - (prefer[p.id]?.w ?? 0) || (p.id < q.id ? -1 : 1));
    for (const m of order) {
      const pf = prefer[m.id];
      let best = null, bs = -Infinity;
      for (const s of slots) {
        if (s.used) continue;
        // (a name's own dot wants an OUTER slot on its side, where it reads clearly when it is lit)
        const outer = m.kind === 'label' ? 0.15 + 0.85 * s.r / R : 0.45 + 0.55 * s.r / R;
        const sc = pf ? Math.cos((s.a - pf.a) * D2R) * outer : -s.r / R * 0.01 - slots.indexOf(s) * 1e-4;
        if (sc > bs) { bs = sc; best = s; }
      }
      best.used = true;
      const ph = ph0 + best.y, th = th0 + best.x / Math.cos(ph * D2R);
      dotAng[m.id] = [th, ph];
      out.at[m.id] = seatOf(at(th, ph));
    }
  }
  const pj = at(...L.project), lx = at(...L.lexicon, DT);
  if (projectNode) out.at[projectNode.id] = seatOf(pj);
  if (lexNode) out.at[lexNode.id] = seatOf(lx);
  const P3 = (id) => fromSeat(out.at[id]);
  // ── the lines: each member's to its hub (straight, short), the cross-year curves, the project's four ──
  const trimDeg = (deg, d) => Math.tan((deg / 2) * D2R) * d;
  for (const i of yearLinks) {
    const l = links[i], m = byId.get(l.a).kind === 'year' ? l.b : l.a, y = yearOfNode(m);
    const a = hubP[y], b = P3(m), v = nrm3(sub3(b, a)), dd = len3(sub3(b, a));
    const ta = Math.min(dd * 0.4, trimDeg(SKY.hubDeg * 1.2, D)), tb = Math.min(dd * 0.3, trimDeg(DOT * 1.1, D));
    out.sourceLines.push({ link: i, year: y, node: m, pts: [seatOf(add3(a, mul3(v, ta))), seatOf(sub3(b, mul3(v, tb)))] });
  }
  const pairKey = (ya, yb) => `${ya}-${yb}`;
  const byPair = {};
  for (const i of crossLinks) { const [a, b] = pairOf(i); const k = pairKey(yearOfNode(a), yearOfNode(b)); (byPair[k] ??= []).push(i); }
  const curvePts = {};
  for (const [k, list] of Object.entries(byPair)) {
    // the chain's own curve takes the base bow; the others fan out round it, so no two lie on one another
    const ordered = list.slice().sort((p, q) => (chainLinks.includes(q) ? 1 : 0) - (chainLinks.includes(p) ? 1 : 0) || p - q);
    ordered.forEach((i, j) => {
      const [a, b] = pairOf(i);
      const A = dotAng[a], B = dotAng[b];
      const base = SKY.curveBow[k] ?? 0.15, spread = SKY.curveBow.spread ?? 0.4;
      const f = ordered.length > 1 ? (j === 0 ? 0 : ((j % 2 ? 1 : -1) * Math.ceil(j / 2)) / Math.ceil((ordered.length - 1) / 2)) : 0;
      const bow = base * (1 + spread * f);
      const cph = (A[1] + B[1]) / 2, cs = Math.cos(cph * D2R);
      const ax = A[0] * cs, bx = B[0] * cs, dx = bx - ax, dy = B[1] - A[1], ln = Math.hypot(dx, dy);
      // the normal on the upper side of the chord (a positive bow rises, a negative one hangs)
      let nx = -dy / ln, ny = dx / ln; if (ny < 0) { nx = -nx; ny = -ny; }
      const N = 28, pts = [];
      // (trimmed off the two dots: the first and last points slide in along the curve by a dot's width)
      const trim = DOT * 0.75;
      for (let s = 0; s <= N; s++) {
        const t = s / N, b4 = 4 * t * (1 - t) * bow * ln;
        pts.push([ax + dx * t + nx * b4, A[1] + dy * t + ny * b4]);
      }
      const slide = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d > trim * 1.5 ? [p[0] + (q[0] - p[0]) * trim / d, p[1] + (q[1] - p[1]) * trim / d] : p; };
      pts[0] = slide(pts[0], pts[1]); pts[N] = slide(pts[N], pts[N - 1]);
      const kept = pts.map(([x, y]) => seatOf(at(x / cs, y)));
      curvePts[i] = kept;
      out.curves.push({ link: i, pair: k, chain: chainLinks.includes(i), pts: kept });
    });
  }
  for (const i of frameLinks) {
    const l = links[i], y = byId.get(l.a).kind === 'year' ? byId.get(l.a).year : byId.get(l.b).year;
    const a = sub3(pj, E), b = sub3(hubP[y], E), N = 14, pts = [];
    const a0 = trimDeg(SKY.projectDeg * 1.2, D) / D, b0 = trimDeg(SKY.hubDeg * 1.3, D) / D;
    for (let s = 0; s <= N; s++) {
      const t = a0 + (1 - a0 - b0) * s / N;
      pts.push(seatOf(add3(E, mul3(nrm3(add3(mul3(a, 1 - t), mul3(b, t))), D))));
    }
    out.projectLines.push({ link: i, year: y, pts });
  }
  // ── the words: each year's name under its cluster, the Lexicon's title under its star ──
  const yearQ = {};
  // (on a screen the year names lie in the plane of the full framing, the title in the plane of the Lexicon's focus; a headset's face the eye)
  const yearFace = L.view === 'screen' ? faceOf(0, L.pitch) : null;
  for (const y of YEARS) {
    const [th, ph] = hubs[y], cap = SKY.yearCapDeg * S;
    const hDeg = cap / CAP_FRAC;
    const c = at(th, ph - R * FLAT - SKY.yearNameGapDeg - hDeg / 2, DT);
    yearQ[y] = quadAt(c, E, cap, textPx(y), 1, yearFace);
    out.yearNames[y] = seatOf(c);
  }
  const titleCap = SKY.titleCapDeg * S, titleRows = L.titleRows ?? 1, titleH = titleCap / CAP_FRAC * titleRows;
  const titleC = at(L.lexicon[0], L.lexicon[1] - SKY.lexStarDeg * 0.62 - titleH / 2, DT);
  const titleSplit = titleRows === 2 ? splitAt(lex.star) : -1;
  const titlePx = titleRows === 2 ? Math.max(textPx(lex.star.slice(0, titleSplit), true), textPx(lex.star.slice(titleSplit + 1))) : textPx(lex.star, true);
  const titleRowH = titleCap / CAP_FRAC;
  // (⚑ S451 — on a screen the title lies in the whole-sky pose's plane: no camera is taken to the star any more)
  const titleFace = L.view === 'screen' ? faceOf(0, L.pitch) : null;
  const titleQ = quadAt(titleC, E, titleCap, titlePx, titleRows, titleFace);
  out.lexicon = { star: seatOf(lx), title: seatOf(titleC), titleRows, titleSplit, face: titleFace ? [0, L.pitch] : null };
  out.yearFace = yearFace ? [0, L.pitch] : null;
  out.project = seatOf(pj);
  // ── the view: is a point inside it (the resting eye; a screen's camera at yaw, pitch) ──
  const vHalf = (L.fovDeg ?? 0) / 2, hHalf = L.view === 'screen' ? Math.atan(Math.tan(vHalf * D2R) * L.cssWidth / L.cssHeight) / D2R : 0;
  const inRest = (p, m) => { const v = sub3(p, E); const z = -v[2]; if (z <= 0) return false; const X = v[0] / z, Y = v[1] / z; return Math.abs(X) <= Math.tan((L.restSideDeg - m) * D2R) && Y <= Math.tan((L.restUpDeg - m) * D2R) && Y >= -Math.tan(40 * D2R); };
  const inCam = (p, yaw, pitch, m, from = E) => { const t = camTan(p, from, yaw, pitch); return !!t && Math.abs(t[0]) <= Math.tan((hHalf - m) * D2R) && Math.abs(t[1]) <= Math.tan((vHalf - m) * D2R); };
  // ── ⚑ S451 (UiB job 43 B2 point 9; his "Yes, build it" to sketch 16, 1 Dec) — THE SKY IS SIMPLY THERE, framed once: the resting eye
  //   (a headset) or the screen's whole-sky pose (bearing 0, `pitch`). Nothing is timed and no camera is taken anywhere: pointing
  //   reveals (closeSky.ts). What is laid here is where each thing stands, and what may show together never meets ──
  const PAD = SKY.namePadDeg, KEEP = SKY.listKeepDeg;
  // (⚑ S451 — the names' capitals are the look's own, `listCapDeg`: each at its floor with a margin — a headset's 1.0°, a computer's
  //  14 px, a phone's 12 px — so a year's whole list finds room beside it)
  const cap = L.listCapDeg ?? LAY.capDeg * S, nameH = cap / CAP_FRAC;
  const fullPitch = L.view === 'screen' ? L.pitch : 0;
  const face = L.view === 'screen' ? faceOf(0, fullPitch) : null;
  const allDots = [...YEARS.flatMap((y) => [{ p: hubP[y], r: SKY.hubDeg * 3 }, ...members[y].map((m) => ({ p: P3(m.id), r: DOT }))]), { p: pj, r: SKY.projectDeg }];
  const allSegs = [], fanSegs = [];
  for (const l of out.sourceLines) allSegs.push([fromSeat(l.pts[0]), fromSeat(l.pts[1])]);
  for (const c of out.curves) for (let j = 1; j < c.pts.length; j++) allSegs.push([fromSeat(c.pts[j - 1]), fromSeat(c.pts[j])]);
  for (const c of out.projectLines) for (let j = 1; j < c.pts.length; j++) fanSegs.push([fromSeat(c.pts[j - 1]), fromSeat(c.pts[j])]);
  allSegs.push(...fanSegs);
  /** (every line, lit or dim — the title's four too: no list stands over any of them) */
  const listSegs = allSegs;
  /** does the box q (as eye E sees it) clear every dot and line given and every word, by PAD degrees, and every `keep` box by KEEP more? */
  const clears = (q, dots, segs, words, keep = []) => {
    const F = frameOf(q, E), X = q.hw / q.d, Y = q.hh / q.d, pad = Math.tan(PAD * D2R);
    const meets = (w, pd) => {
      const cs = corners(w).map((p) => F.at(p)); if (cs.some((v) => !v)) return false;
      const x0 = Math.min(...cs.map((v) => v[0])), x1 = Math.max(...cs.map((v) => v[0])), y0 = Math.min(...cs.map((v) => v[1])), y1 = Math.max(...cs.map((v) => v[1]));
      return x0 <= X + pd && x1 >= -X - pd && y0 <= Y + pd && y1 >= -Y - pd;
    };
    for (const d of dots) { const t = F.at(d.p); if (t && Math.abs(t[0]) <= X + pad + Math.tan(d.r / 2 * D2R) && Math.abs(t[1]) <= Y + pad + Math.tan(d.r / 2 * D2R)) return false; }
    for (const [a, b] of segs) { const ta = F.at(a), tb = F.at(b); if (ta && tb && segRect(ta, tb, X + pad, Y + pad)) return false; }
    for (const w of words) if (meets(w, pad)) return false;
    for (const w of keep) if (meets(w, Math.tan((PAD + KEEP) * D2R))) return false;
    return true;
  };
  /** whole in the framing: the resting eye (a headset), the whole-sky pose (a screen) with a word's height clear of its edges */
  const wholeIn = (q) => {
    const cs = corners(q);
    return L.view === 'rest' ? cs.every((p) => inRest(p, L.marginDeg)) : cs.every((p) => inCam(p, 0, fullPitch, nameH + L.marginDeg));
  };
  /** a box (seat frame) of w × h degrees at c, laid in the screen's plane, or facing the eye */
  const boxAt = (c, wDeg, hDeg) => {
    const d = len3(sub3(c, E)), q = quadAt(c, E, 1, 1, 1, face);
    return { c, r: q.r, u: q.u, hw: Math.tan((wDeg / 2) * D2R) * d, hh: Math.tan((hDeg / 2) * D2R) * d, d };
  };
  const scaled = (q, k) => ({ ...q, hw: q.hw * k, hh: q.hh * k });
  // ── ⚑ S451 / point 8 (his 1 Dec: "the main connected point at the top should be the project name with the pixelated version no?") —
  //   THE TITLE ON TOP: data/strings/entrance.json's title in the opening's 3 × 5 star letters (closeSky.ts lays its cells from DOT),
  //   its letters `titleLetterDeg` tall, centred over the project's dot, its four lines starting just under it ──
  const TT = ENTRANCE.title, letter = L.titleLetterDeg, cellDeg = letter / 5;
  const tCols = Math.max(...TT.map((t) => t.length * 4 - 1)), tRows = TT.length * 7 - 2;
  const tWDeg = tCols * cellDeg, tHDeg = tRows * cellDeg;
  const tC = at(L.project[0], L.project[1] + SKY.titleGapDeg + tHDeg / 2, DT);
  const titleBox = boxAt(tC, tWDeg, tHDeg);
  out.title = { c: seatOf(tC), letterDeg: letter, cellDeg, cols: tCols, rows: tRows, face: face ? [0, fullPitch] : null };
  // the Lexicon's star (its glow) and its title grown for its focus (`focusScale`), kept clear like the panels
  const starBox = boxAt(lx, SKY.lexStarDeg * 2, SKY.lexStarDeg * 2);
  const keepAll = [...panelQuads, scaled(titleQ, SKY.lexicon.focusScale), scaled(starBox, SKY.lexicon.focusScale), titleBox];
  const yearQs = YEARS.map((y) => yearQ[y]);
  // ── ⚑ S451 — THE LISTS (his sketch 16, its three faults not copied: the 2026 list on a panel, the 1997 list by the Lexicon's title,
  //   the title's line through the 2016 names): a year pointed lists its names beside it, one under another, left-aligned on the left
  //   of the sky and right-aligned on the right; each row clear of every dot and line (lit or dim: all of them), every word, and by
  //   KEEP more of the panels, the CRT, the Lexicon and its title and the title on top; all of a list above the year names' tops
  //   (`listAboveDeg`), so none ever stands down among the panels; whole in the framing. A named star pointed alone shows its own row,
  //   in the same place. The nearest place to the year's hub wins (and so the furthest in); a name breaks into two lines only
  //   where one does not fit ──
  const elevTop = (q) => angOf(q.c)[1] + Math.atan(q.hh / q.d) / D2R;
  const elevBot = (q) => angOf(q.c)[1] - Math.atan(q.hh / q.d) / D2R;
  const wDegOf = (px) => 2 * Math.atan(Math.tan((cap / 2) * D2R) / CAP_FRAC * px / ROW) / D2R;
  const side = L.view === 'rest' ? L.restSideDeg - L.marginDeg : hHalf - L.marginDeg;
  const top = L.view === 'rest' ? L.restUpDeg - L.marginDeg : fullPitch + vHalf - L.marginDeg;
  out.lists = {};
  for (const y of YEARS) {
    const mine = nameNodes.filter((n) => n && n.year === y);
    if (!mine.length) continue;
    const [thH, phH] = hubs[y];
    // (the whole list above its own year's name: never down among the panels, whose keep is checked as well)
    const floor = elevTop(yearQ[y]) + SKY.listAboveDeg;
    const forms = mine.map((n) => {
      const text = net.labels[n.label].text, k = splitAt(text);
      const one = { rows: 1, split: -1, px: textPx(text) };
      return k > 0 ? [one, { rows: 2, split: k, px: Math.max(textPx(text.slice(0, k)), textPx(text.slice(k + 1))) }] : [one];
    });
    // (laid in the tangent plane of the look's own camera — a screen's whole-sky pose, the headset's eye straight ahead — so a list's
    //  rows share a left (or right) edge as the eye sees them, and stack one under another without a gap or an overlap)
    const pitchC = fullPitch, fC = dirOf(0, pitchC), rC = [1, 0, 0], uC = cross3(rC, fC);
    const rowH = 2 * DT * Math.tan((cap / 2) * D2R) / CAP_FRAC, gapT = Math.tan(SKY.listRowGapDeg * D2R);
    const rowAt = (X0, Ycur, fm, align) => {
      const w = rowH * fm.px / ROW, h = rowH * fm.rows;
      let Xc = X0, Yc = Ycur, z = DT;
      for (let it = 0; it < 3; it++) { z = DT / Math.hypot(1, Xc, Yc); Xc = align === 'left' ? X0 + (w / 2) / z : X0 - (w / 2) / z; Yc = Ycur - (h / 2) / z; }
      const c = add3(E, mul3(nrm3(add3(fC, add3(mul3(rC, Xc), mul3(uC, Yc)))), DT));
      return { q: quadAt(c, E, cap, fm.px, fm.rows, face), next: Ycur - h / z - gapT };
    };
    // (⚑ a headset: a list is one flat sign facing the eye at its middle — every row in that one plane, so the rows meet edge to edge
    //  however far out the list stands; a screen's list lies in the screen's own plane, above)
    const listCam = (thc, phc) => { const fc = faceOf(thc, phc); return { f: dirOf(thc, phc), r: fc.r, u: fc.u, face: fc, at: [thc, phc] }; };
    const rowAtCam = (cam, X0, Ycur, fm, align) => {
      const w = rowH * fm.px / ROW, h = rowH * fm.rows, z = DT;
      const Xc = align === 'left' ? X0 + (w / 2) / z : X0 - (w / 2) / z, Yc = Ycur - (h / 2) / z;
      const c = add3(E, mul3(add3(cam.f, add3(mul3(cam.r, Xc), mul3(cam.u, Yc))), z));
      return { q: quadAt(c, E, cap, fm.px, fm.rows, cam.face), next: Ycur - h / z - gapT };
    };
    /** a candidate's rows: laid in the screen's plane, or (a headset) in the plane of the sign facing the eye at the list's middle */
    const layRow = (cd, cur, fm) => (cd.cam ? rowAtCam(cd.cam, cd.cam.X0, cur, fm, cd.align) : rowAt(cd.X, cur, fm, cd.align));
    const hubT = camTan(hubP[y], E, 0, pitchC);
    const Xmax = L.view === 'rest' ? Math.tan(side * D2R) : Math.tan((hHalf - L.marginDeg) * D2R);
    const Ymax = L.view === 'rest' ? Math.tan(top * D2R) : Math.tan((vHalf - L.marginDeg) * D2R);
    const Ymin = L.view === 'rest' ? Math.max(-Math.tan(40 * D2R), Math.tan((Math.max(floor, -60) - pitchC) * D2R)) : -Ymax;
    // (a list's size guessed two ways — every name on one line, and the longest broken in two — so a headset's sign is aimed at the
    //  middle of the list it will be)
    const estW1 = Math.max(...forms.map((f) => rowH * f[0].px / ROW)) / DT, estH1 = forms.length * (rowH / DT + gapT);
    const estW2 = Math.max(...forms.map((f) => rowH * f[f.length - 1].px / ROW)) / DT, estH2 = forms.reduce((a, f) => a + rowH * f[f.length - 1].rows / DT + gapT, 0);
    const cands = [];
    for (const [estW, estH] of L.view === 'rest' ? [[estW1, estH1], [estW2, estH2]] : [[estW1, estH1]])
    for (const align of ['left', 'right']) for (let X = -Xmax; X <= Xmax + 1e-9; X += 0.01) for (let Y = Ymin + estH; Y <= Ymax + 1e-9; Y += 0.008) {
      const xc = align === 'left' ? X + estW / 2 : X - estW / 2, yc = Y - estH / 2;
      const cd = { align, X, Y, est: Math.hypot(xc - hubT[0], yc - hubT[1]) };
      if (L.view === 'rest') {
        const thc = Math.atan(xc) / D2R, phc = Math.atan(yc * Math.cos(thc * D2R)) / D2R;
        cd.cam = { ...listCam(thc, phc), X0: align === 'left' ? -estW / 2 : estW / 2 };
        cd.Y = estH / 2;
      }
      cands.push(cd);
    }
    cands.sort((a, b) => a.est - b.est);
    if (process.env.LIST_SIGN && process.env.LIST_SIGN.startsWith(`${key}:${y}:`)) {
      const [, , al, th, ph, wsel] = process.env.LIST_SIGN.split(':');
      const estW = wsel === '1' ? estW1 : estW2, estH = wsel === '1' ? estH1 : estH2;
      const cam = { ...listCam(Number(th), Number(ph)), X0: al === 'left' ? -estW / 2 : estW / 2 };
      let cur = estH / 2;
      for (const f of forms) for (const fm of f) {
        const { q, next } = rowAtCam(cam, cam.X0, cur, fm, al);
        const why = elevBot(q) < floor ? 'floor' : !wholeIn(q) ? 'whole' : !clears(q, allDots, [], [], []) ? 'dots' : !clears(q, [], listSegs, [], []) ? 'lines' : !clears(q, [], [], yearQs, []) ? 'words' : !clears(q, [], [], [], keepAll) ? 'keep' : 'ok';
        console.log('sign', fm.rows, why, corners(q).map((p) => angOf(p).map((v) => v.toFixed(1)).join(',')).join(' '));
        if (why === 'ok' || fm === f[f.length - 1]) { cur = next; break; }
      }
    }
    // (review aids: LIST_DEBUG=1 counts why candidate rows failed; LIST_PROBE=<look>:<year>:<left|right>:<X>:<Y> lays one list there)
    if (process.env.LIST_PROBE && process.env.LIST_PROBE.startsWith(`${key}:${y}:`)) {
      const [, , al, X0, Y0] = process.env.LIST_PROBE.split(':');
      let cur = Number(Y0); const prev = [];
      console.log('probe hub tangent', hubT.map((v) => v.toFixed(3)).join(','), 'X/Y max', Xmax.toFixed(3), Ymax.toFixed(3), 'Ymin', Ymin.toFixed(3), 'floor', floor.toFixed(1));
      for (const f of forms) for (const fm of f) {
        const { q, next } = rowAt(Number(X0), cur, fm, al);
        const why = elevBot(q) < floor ? 'floor' : !wholeIn(q) ? 'whole' : !clears(q, allDots, [], [], []) ? 'dots' : !clears(q, [], listSegs, [], []) ? 'lines' : !clears(q, [], [], yearQs, []) ? 'words' : !clears(q, [], [], [], keepAll) ? 'keep' : 'ok';
        console.log('probe', fm.rows, why, corners(q).map((p) => angOf(p).map((v) => v.toFixed(1)).join(',')).join(' '));
        if (why === 'ok' || fm === f[f.length - 1]) { cur = next; prev.push(q); break; }
      }
    }
    let got = null;
    const whyCount = {};
    for (const cd of cands) {
      let cur = cd.Y; const rows = [];
      for (const f of forms) {
        let put = null;
        for (const fm of f) {
          const { q, next } = layRow(cd, cur, fm);
          if (process.env.LIST_DEBUG) {
            const why = elevBot(q) < floor ? 'floor' : !wholeIn(q) ? 'whole' : !clears(q, allDots, [], [], []) ? 'dots' : !clears(q, [], listSegs, [], []) ? 'lines'
              : !clears(q, [], [], yearQs, []) ? 'words' : !clears(q, [], [], [], keepAll) ? 'keep' : 'ok';
            (whyCount[why] = (whyCount[why] ?? 0) + 1);
          }
          if (elevBot(q) < floor || !wholeIn(q) || !clears(q, allDots, listSegs, yearQs, keepAll)) continue;
          put = { q, fm, next }; break;
        }
        if (!put) break;
        rows.push(put); cur = put.next;
      }
      if (rows.length === forms.length) { got = { cd, rows }; break; }
    }
    if (process.env.LIST_DEBUG) console.log(key, y, 'floor', floor.toFixed(1), 'nameH', nameH.toFixed(2), JSON.stringify(whyCount), got ? `got ${got.cd.align} ${got.rows.map((r) => r.fm.rows).join('')}` : 'none');
    if (!got) { refusals.push(`sky ${key}: no place for ${y}'s list clear of every line, word, panel, the CRT, the Lexicon and the title`); continue; }
    const bear = got.rows.flatMap((r) => corners(r.q).map((p) => angOf(p)[0]));
    const elev = got.rows.flatMap((r) => corners(r.q).map((p) => angOf(p)[1]));
    out.lists[y] = { align: got.cd.align, bearing: [+Math.min(...bear).toFixed(2), +Math.max(...bear).toFixed(2)], elevation: [+Math.min(...elev).toFixed(2), +Math.max(...elev).toFixed(2)] };
    mine.forEach((n, j) => {
      const r = got.rows[j];
      const nf = got.cd.cam ? got.cd.cam.at.map((v) => +v.toFixed(3)) : face ? [0, fullPitch] : null;
      out.names.push({ label: n.label, node: n.id, year: y, c: seatOf(r.q.c), rows: r.fm.rows, split: r.fm.split, align: got.cd.align, capDeg: cap, face: nf });
    });
  }
  // ── the whole sky in the framing, and nothing of it on a panel or the machine, from the eye ──
  const everything = [...YEARS.flatMap((y) => [hubP[y], ...members[y].map((m) => P3(m.id)), ...corners(yearQ[y])]), pj, lx, ...corners(titleQ), ...corners(titleBox)];
  const inFrame = (p) => (L.view === 'rest' ? inRest(p, L.marginDeg) : inCam(p, 0, fullPitch, L.marginDeg));
  if (!everything.every(inFrame)) {
    const bad = everything.filter((p) => !inFrame(p)).map((p) => seatOf(sub3(p, E)).slice(0, 2).map((v) => v.toFixed(1)).join(','));
    refusals.push(`sky ${key}: the whole sky is not inside the ${L.view === 'rest' ? 'resting eye' : 'whole-sky framing'} (${bad.length} of ${everything.length} points out: ${bad.slice(0, 8).join(' ')})`);
  }
  for (const p of everything) for (const pq of panelQuads) {
    const F = frameOf(pq, E), t = F.at(p); if (!t) continue;
    const cs = corners(pq).map((c) => F.at(c)); if (cs.some((v) => !v)) continue;
    const x0 = Math.min(...cs.map((v) => v[0])), x1 = Math.max(...cs.map((v) => v[0])), y0 = Math.min(...cs.map((v) => v[1])), y1 = Math.max(...cs.map((v) => v[1]));
    if (t[0] >= x0 && t[0] <= x1 && t[1] >= y0 && t[1] <= y1) { refusals.push(`sky ${key}: something of the sky stands on ${pq.machine ? 'the machine' : 'a panel'}`); break; }
  }
  // ── ⚑ S451 — no line, lit or dim, behind any word at rest: the year names, the Lexicon's title (grown for its focus), the title ──
  const memberDots = YEARS.flatMap((y) => members[y].map((m) => ({ p: P3(m.id), r: DOT })));
  YEARS.forEach((y, k) => { if (!clears(yearQ[y], [], allSegs, [])) refusals.push(`sky ${key}: a line passes behind the year name ${y}`); void k; });
  if (!clears(scaled(titleQ, SKY.lexicon.focusScale), memberDots, allSegs, yearQs)) refusals.push(`sky ${key}: the Lexicon's title meets the sky`);
  if (!clears(titleBox, memberDots, allSegs.filter(() => true), yearQs, [titleQ, ...panelQuads])) refusals.push(`sky ${key}: the title on top meets the sky`);
  if (!wholeIn(titleBox)) refusals.push(`sky ${key}: the title on top is not whole in the framing`);
  out.gazePitch = fullPitch;
  out.views = L.view === 'screen' ? { hHalfDeg: +hHalf.toFixed(3), vHalfDeg: vHalf } : { restSideDeg: L.restSideDeg, restUpDeg: L.restUpDeg };
  // (for the probe: the angles of everything from the look's eye)
  out._ang = { hubs, dotAng, angOf };
  return out;
}
const SK = { s1: layoutSky('s1'), sC: layoutSky('sC'), sL: layoutSky('sL') };
for (const n of nodes) {
  if (!drawnNodeIds.has(n.id)) continue;
  n.at = SK.s1.at[n.id]; n.atC = SK.sC.at[n.id]; n.atL = SK.sL.at[n.id];
  if (!n.at || !n.atC || !n.atL) refusals.push(`no place in the sky for ${n.id}`);
}
if (process.env.SKY_DEBUG) {
  for (const [k, L] of Object.entries(SK)) {
    console.log(`── ${k}: title ${L.title.c.slice(0, 2).join(', ')} (letters ${L.title.letterDeg}°)`);
    for (const [y, l] of Object.entries(L.lists)) console.log(`   ${y} list ${l.align}: bearing ${l.bearing.join('…')}, elevation ${l.elevation.join('…')}`);
    for (const nm of L.names) console.log(`   ${nm.year} [${nm.rows}] ${net.labels[nm.label].text} @ ${nm.c[0].toFixed(1)}, ${nm.c[1].toFixed(1)}`);
  }
}

// ── the file ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const kinds = (arr, f) => arr.reduce((o, x) => { o[f(x)] = (o[f(x)] ?? 0) + 1; return o; }, {});
const skyOut = (L) => ({ eye: L.eye, scale: L.scale, gazePitch: L.gazePitch, views: L.views, yearFace: L.yearFace, title: L.title, lists: L.lists,
  yearNames: L.yearNames, lexicon: L.lexicon, project: L.project, names: L.names, sourceLines: L.sourceLines.map((l) => ({ link: l.link, year: l.year, node: l.node, pts: l.pts })),
  curves: L.curves, projectLines: L.projectLines });
const file = {
  _doc: 'GENERATED by tools/gen_close_graph.mjs (S449, S450) — do not edit by hand; run `node tools/gen_close_graph.mjs`. The Close\'s graph, baked: '
    + 'every node a cited, checked source on a year\'s Sources tab (data/strings/era_sites_model.json), a year, one of the project\'s documents, '
    + 'a label or a panel; every link a relation the build already records (see the tool\'s header). `sky` is what the Close draws of it (S450, his '
    + 'sketch B): the drawn nodes and links, and for each look (`s1` a headset, `sC` a computer, `sL` an upright phone) every place — [bearing° from '
    + 'the seat\'s facing, elevation°, metres from the seat\'s eye] — and every time of the drawing. A drawn node\'s `at` / `atC` / `atL` is its '
    + 'place in each look; a node the sky does not draw has none. Derived nodes carry no text; `label` is an index into close_network.json\'s labels. '
    + 'The people\'s warm dots are not in this file: they are never linked (S92). npm test runs the tool with --check.',
  sourceCount: { entriesOnTheTabs: tab.entries, linksOnTheTabs: tab.links, nodes: kinds(sources, (n) => n.year) },
  counts: { nodes: kinds(nodes, (n) => n.kind), links: kinds(links, (l) => l.kind) },
  sky: {
    names: NAME_IDX, project: projectNode?.id ?? null, lexicon: lexNode?.id ?? null,
    drawn: { nodes: nodes.filter((n) => drawnNodeIds.has(n.id)).map((n) => n.id), yearLinks, crossLinks, frameLinks, chain: chainLinks },
    counts: { dots: drawnNodeIds.size, lines: yearLinks.length + crossLinks.length + frameLinks.length, notDrawn: { uses: links.filter((l) => l.kind === 'uses').length,
      frame: links.filter((l) => l.kind === 'frame').length - frameLinks.length, year: links.filter((l) => l.kind === 'year').length - yearLinks.length } },
    looks: { s1: skyOut(SK.s1), sC: skyOut(SK.sC), sL: skyOut(SK.sL) }
  },
  nodes: nodes.map((n) => {
    const o = { id: n.id, kind: n.kind };
    if (n.year) o.year = n.year;
    if (n.label !== undefined) o.label = n.label;
    if (n.panel !== undefined) o.panel = n.panel;
    if (n.cite) o.cite = n.cite;
    if (n.at) { o.at = n.at; o.atC = n.atC; o.atL = n.atL; }
    return o;
  }),
  links
};
const text = JSON.stringify(file, null, 1).replace(/\[\n\s+(-?[\d.]+),\n\s+(-?[\d.]+),\n\s+(-?[\d.]+)\n\s+\]/g, '[$1, $2, $3]') + '\n';

// ── the check (npm test): the file is current, and nothing uncited has a node or a line; everything the sky draws is one of these ──
function verify(G) {
  const errs = [];
  const ids = new Map(G.nodes.map((n) => [n.id, n]));
  const tabOf = (y) => model.eras[y]?.tabs?.sources ?? [];
  for (const n of G.nodes) {
    if (n.kind === 'year') { if (!YEARS.includes(n.year)) errs.push(`${n.id}: not one of the four years`); continue; }
    if (n.kind === 'doc') { if (net.labels[n.label]?.era !== 0) errs.push(`${n.id}: not one of the project's documents (an era-0 label)`); continue; }
    if (n.kind === 'label') {
      const l = net.labels[n.label];
      if (!l || ERA_YEAR[l.era] !== n.year) { errs.push(`${n.id}: not a label of ${n.year}`); continue; }
      if (!tabOf(n.year).some((it) => it.k === 'ul' && it.items.some((x) => x.t === l.text))) errs.push(`${n.id}: "${l.text}" is not among ${n.year}'s Sources tab's references`);
      continue;
    }
    if (n.kind === 'panel') { if (!net.panels.some((p) => p.era === n.panel && ERA_YEAR[p.era] === n.year)) errs.push(`${n.id}: not a panel`); continue; }
    if (n.kind !== 'source') { errs.push(`${n.id}: a node of kind "${n.kind}"`); continue; }
    const items = tabOf(n.year);
    if (n.cite?.kind === 'card') {
      const [f, i] = String(n.id).split(':').slice(2).join(':').split('#');
      const src = cards[f]?.debrief?.sources?.[Number(i)];
      const it = src && items.find((x) => x.k === 'src' && x.t === plain(src.text));
      if (!it) { errs.push(`${n.id}: not on ${n.year}'s Sources tab`); continue; }
      if (it.t.includes(words.verifyPublic)) errs.push(`${n.id}: carries [VERIFY SOURCE]`);
      if (!(it.status === 'documentary' || it.status === 'contested' || it.links.length > 0)) errs.push(`${n.id}: neither a documentary or contested source nor one with a verified link`);
      if (it.status !== n.cite.status || it.links.length !== n.cite.links) errs.push(`${n.id}: its citation differs from the tab's`);
    } else if (n.cite?.kind === 'link') {
      const url = String(n.id).split(':').slice(2).join(':');
      if (!items.some((x) => x.k === 'links' && x.items.some((l) => l.url === url))) errs.push(`${n.id}: not a link on ${n.year}'s Sources tab`);
    } else errs.push(`${n.id}: a source with no citation`);
    if (Object.keys(n).some((k) => /label|title|text|name/i.test(k) && k !== 'label')) errs.push(`${n.id}: a derived node carries text`);
    if (n.label !== undefined) errs.push(`${n.id}: a derived node carries a label`);
  }
  for (const l of G.links) {
    if (!ids.has(l.a) || !ids.has(l.b)) { errs.push(`link ${l.a} — ${l.b}: an end that is not a node`); continue; }
    if (!['year', 'uses', 'same', 'org', 'frame'].includes(l.kind)) errs.push(`link ${l.a} — ${l.b}: of kind "${l.kind}"`);
  }
  // ⚑ S450 — WHAT THE SKY DRAWS: every drawn dot is a year, a cited source (checked above), one of his names (`sky.names`: a label of its
  //   year, on its tab), the project's dot or the Lexicon's star; every drawn line is a `year` line between drawn nodes, one of the
  //   cross-year lines (`same` / `org`), or one of the project's four `frame` lines; the chain is three cross-year lines in a row
  //   through the four years; a drawn node has its three places, a node not drawn has none; nothing drawn touches a person
  const S = G.sky;
  if (!S) errs.push('no sky');
  else {
    const drawn = new Set(S.drawn.nodes);
    for (const id of drawn) {
      const n = ids.get(id);
      if (!n) { errs.push(`sky: drawn ${id} is not a node`); continue; }
      const ok = n.kind === 'year' || n.kind === 'source' || (n.kind === 'label' && S.names.includes(n.label))
        || (n.kind === 'doc' && (id === S.project || id === S.lexicon));
      if (!ok) errs.push(`sky: ${id} (${n.kind}) is drawn but is not a year, a source, one of the names, the project or the Lexicon`);
      for (const k of ['at', 'atC', 'atL']) if (!Array.isArray(n[k]) || n[k].length !== 3) errs.push(`sky: drawn ${id} has no place (${k})`);
    }
    for (const n of G.nodes) if (!drawn.has(n.id) && (n.at || n.atC || n.atL)) errs.push(`sky: ${n.id} is not drawn but has a place`);
    const L = (i) => G.links[i];
    for (const i of S.drawn.yearLinks) { const l = L(i); if (!l || l.kind !== 'year' || !drawn.has(l.a) || !drawn.has(l.b)) errs.push(`sky: year line ${i} is not a year line between drawn nodes`); }
    for (const i of S.drawn.crossLinks) { const l = L(i); if (!l || (l.kind !== 'same' && l.kind !== 'org') || !drawn.has(l.a) || !drawn.has(l.b)) errs.push(`sky: cross line ${i} is not a same/org line between drawn nodes`); }
    for (const i of S.drawn.frameLinks) { const l = L(i); if (!l || l.kind !== 'frame' || (l.a !== S.project && l.b !== S.project)) errs.push(`sky: frame line ${i} is not one of the project's`); }
    if (S.drawn.frameLinks.length !== 4) errs.push(`sky: the project has ${S.drawn.frameLinks.length} lines, not 4`);
    if (S.drawn.crossLinks.length !== G.links.filter((l) => l.kind === 'same' || l.kind === 'org').length) errs.push('sky: not every cross-year line is drawn');
    if (S.drawn.chain.length !== 3 || !S.drawn.chain.every((i) => S.drawn.crossLinks.includes(i))) errs.push('sky: the chain is not three of the cross-year lines');
    if (G.links.some((l) => (l.a === S.lexicon || l.b === S.lexicon) && [...S.drawn.yearLinks, ...S.drawn.crossLinks, ...S.drawn.frameLinks].includes(G.links.indexOf(l)))) errs.push('sky: a line is drawn to the Lexicon');
    const drawnLinks = new Set([...S.drawn.yearLinks, ...S.drawn.crossLinks, ...S.drawn.frameLinks]);
    for (const [k, Lk] of Object.entries(S.looks)) {
      for (const l of Lk.sourceLines) if (!S.drawn.yearLinks.includes(l.link)) errs.push(`sky ${k}: a source line that is not a drawn year line`);
      for (const c of Lk.curves) if (!S.drawn.crossLinks.includes(c.link)) errs.push(`sky ${k}: a curve that is not a cross-year line`);
      for (const p of Lk.projectLines) if (!S.drawn.frameLinks.includes(p.link)) errs.push(`sky ${k}: a project line that is not one of its four`);
      const lines = Lk.sourceLines.length + Lk.curves.length + Lk.projectLines.length;
      if (lines !== drawnLinks.size) errs.push(`sky ${k}: ${lines} lines laid, ${drawnLinks.size} drawn`);
      if (Lk.names.length !== S.names.length || !Lk.names.every((n) => S.names.includes(n.label))) errs.push(`sky ${k}: the names laid are not his (sky.names)`);
      // (⚑ S451 — each year's names in one list, each a row of its own)
      for (const y of ['1997', '2003', '2016', '2026']) { const rows = Lk.names.filter((n) => n.year === y); if (rows.length && !Lk.lists?.[y]) errs.push(`sky ${k}: ${y}'s names have no list`); }
      if (!Lk.title || !(Lk.title.letterDeg > 0)) errs.push(`sky ${k}: no title on top`);
    }
  }
  return errs;
}
const errs = [...refusals, ...verify(JSON.parse(text))];
if (CHECK) {
  const cur = existsSync(join(ROOT, OUT)) ? readFileSync(join(ROOT, OUT), 'utf8') : null;
  if (cur === null) errs.push(`${OUT} is missing (run node tools/gen_close_graph.mjs)`);
  else {
    if (cur !== text) errs.push(`${OUT} is stale against a fresh run (run node tools/gen_close_graph.mjs)`);
    errs.push(...verify(JSON.parse(cur)).map((e) => `on file: ${e}`));
  }
  if (errs.length) { console.error('gen_close_graph --check FAILED:\n  ' + [...new Set(errs)].join('\n  ')); process.exit(1); }
  console.log(`close graph: ${file.nodes.length} nodes ${JSON.stringify(file.counts.nodes)}, ${file.links.length} links ${JSON.stringify(file.counts.links)} — every node cited, the file current; the sky draws ${file.sky.counts.dots} dots and ${file.sky.counts.lines} lines, each one of these`);
} else {
  if (errs.length) { console.error('gen_close_graph REFUSED:\n  ' + [...new Set(errs)].join('\n  ')); process.exit(1); }
  writeFileSync(process.env.SKY_OUT ? process.env.SKY_OUT : join(ROOT, OUT), text);
  console.log(`wrote ${process.env.SKY_OUT ?? OUT}: ${file.nodes.length} nodes ${JSON.stringify(file.counts.nodes)}, ${file.links.length} links ${JSON.stringify(file.counts.links)}`);
  console.log(`sources on the tabs ${JSON.stringify(tab.entries)} (links ${JSON.stringify(tab.links)}); as nodes ${JSON.stringify(file.sourceCount.nodes)}`);
  console.log(`the sky: ${file.sky.counts.dots} dots, ${file.sky.counts.lines} lines (not drawn: ${JSON.stringify(file.sky.counts.notDrawn)}); the lists ${Object.entries(SK).map(([k, L]) => `${k} ${Object.entries(L.lists).map(([y, l]) => `${y} ${l.bearing.join('…')}°`).join(' ')}`).join(' · ')}`);
}
