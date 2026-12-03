/**
 * ⚑ S450 (UiB job 43 Part B2; his 1 Dec on the S449 ball: "it makes no sense visually … all the names in the same place … I wanted a
 * network above you, in a aesthical way, that lets the users see the interconnections without looking like a nest"; on the two
 * sketches: "B is closer, that draws year by year. The lexicon star, needs to be itself a separate star that appears in the middle,
 * that has a separte focus") — THE CLOSE'S SKY.
 *
 * ⚑ S451 (point 9, his 1 Dec on S450's video: "not an actualy video that forves the person to wai one minute … when you point it can
 * move the line or showcase the content fo the stars"; his "Yes, build it" to sketch 16) — IT IS SIMPLY THERE, AND POINTING REVEALS.
 * Nothing draws itself any more and no camera is taken anywhere. Calm, nothing pointed: the title on top (the project's name in the
 * opening's star letters, point 8), the four year names, the Lexicon's star and its title, the dots and the lines. A year pointed: its
 * names listed beside it, its stars and lines lit, the other years dimmed. A star: its own lines lit (its name too, if it is one of
 * his). The title: its four lines. The Lexicon: its own focus (the rest steps back, it grows). Pointing never selects (`point`).
 *
 * Everything here is READ from data/room/close_graph.json `sky` (tools/gen_close_graph.mjs bakes every place from cluster.json
 * `pointCloud.sky`): the four years' constellations left to right in time, each cited source a dot with one short line to its year's
 * hub, the year's name under it; the twelve cross-year lines as soft curves; the chain through the four years the brightest line; the
 * project's dot under the title with four faint lines; each year's list of his names (one place per name, laid clear of every line);
 * the Lexicon's star alone below the middle, in its costume.
 *
 * HOW IT IS DRAWN, CHEAPLY. Four meshes, four draw calls, built once per look (a headset, a computer, an upright phone): the lines
 * (GL lines), the dots, the chain's ribbon and the title's cells (eye-facing quads), the words (one atlas), and the Lexicon (its own
 * small entity, so it can grow for its focus). Every vertex carries what it belongs to (`aPick`: its years and its nodes), so pointing
 * lights it by UNIFORMS alone (`uPick`, `uKeep`, `uOther`, `uPickK`), and one small uniform array (`uA`: each word's alpha) shows the
 * words. Nothing is written into a vertex buffer or a texture per frame and nothing is allocated per frame.
 */
import * as pc from 'playcanvas';
import clusterData from '../../data/room/cluster.json';
import graphData from '../../data/room/close_graph.json';
import network from '../../data/strings/close_network.json';
import lexStrings from '../../data/strings/lexicon.json';
import skyStrings from '../../data/strings/close_sky.json';
import entrance from '../../data/strings/entrance.json';
import { FRAME } from '../desktop/theme/chrome';
import { PLACE } from '../desktop/theme/era4';
import { DOT } from '../frame/leavePage';

export type SkyLook = 's1' | 'sC' | 'sL';
type V3 = { x: number; y: number; z: number };
type Ang = [number, number, number];
type LookData = {
  eye: number[]; scale: number; gazePitch: number;
  yearNames: Record<string, Ang>;
  /** a screen's: the camera plane the words lie in (bearing, pitch) — level and undistorted in that framing; null in a headset */
  yearFace: [number, number] | null;
  lexicon: { star: Ang; title: Ang; titleRows: number; titleSplit: number; face: [number, number] | null };
  project: Ang;
  /** ⚑ S451 / point 8 — the title on top: its centre, its letters' height, its cells (3 × 5 a letter) */
  title: { c: Ang; letterDeg: number; cellDeg: number; cols: number; rows: number; face: [number, number] | null };
  /** ⚑ S451 — each name's row in its year's list */
  names: { label: number; node: string; year: string; c: Ang; rows: number; split: number; align: 'left' | 'right'; capDeg: number; face: [number, number] | null }[];
  lists: Record<string, { align: string; bearing: [number, number]; elevation: [number, number] }>;
  sourceLines: { link: number; year: string; node: string; pts: [Ang, Ang] }[];
  curves: { link: number; pair: string; chain: boolean; pts: Ang[] }[];
  projectLines: { link: number; year: string; pts: Ang[] }[];
};
type GNode = { id: string; kind: string; year?: string; label?: number; at?: Ang; atC?: Ang; atL?: Ang };
type Graph = { nodes: GNode[]; links: { a: string; b: string; kind: string }[]; sky: {
  names: number[]; project: string; lexicon: string; drawn: { nodes: string[]; chain: number[] }; looks: Record<SkyLook, LookData> } };
let GRAPH = graphData as unknown as Graph;
/**
 * ⚑ S450 — A PREVIEW, NEVER THE DEFAULT (?debug=1 only, pointCloud `__closeSkyOverride`): another baked sky — tools/gen_close_graph.mjs
 * with `SKY_NAMES` / `SKY_OUT` — for a probe to photograph; the next sky built reads it.
 */
export function overrideCloseGraph(g: unknown): void { GRAPH = g as Graph; }
const PCL = clusterData.pointCloud as unknown as {
  link: string; labelColor: string; backdrop: string; backdropLevel: number;
  labels: { capDeg: number; font: string; row: number };
  sky: { names: number[]; dotDeg: number; hubDeg: number; projectDeg: number; yearCapDeg: number; titleCapDeg: number; chainDeg: number;
    lexStarDeg: number; lexicon: { dim: number; focusScale: number }; looks: Record<SkyLook, { radius: number }> };
};
const SKY = PCL.sky;
const YEARS = ['1997', '2003', '2016', '2026'];
const D2R = Math.PI / 180;
/** the uniform array's slots: the names 0…19 (his fourteen now), the year names 20…23, the Lexicon's title 24 and its star 25, the
 *  title on top 26 */
export const SLOT_YEAR = 20, SLOT_TITLE = 24, SLOT_STAR = 25, SLOT_PROJECT = 26, SLOTS = 28;
const KIND = { dot: 0, hub: 1, project: 2, ribbon: 3, star: 4, text: 5, cell: 6 } as const;
const LKIND = { source: 0, curve: 1, project: 2 } as const;
/** an `aPick` component that matches nothing */
const NONE = -9;

// (pointing, by uniforms: `uPick` = (the year lit, the node lit, the chain lit, the title's lines lit); `uKeep` the year that keeps
//  its light while the others step back to `uOther`; `uPickK` how far it has come in. A vertex's `aPick` = (its year, its other year,
//  its node, its other node), NONE where it has none; a year of NONE never steps back)
const PICK_GLSL = /* glsl */ `
uniform vec4 uPick;
uniform float uKeep;
uniform float uOther;
uniform float uPickK;
float same(float a, float b) { return 1.0 - step(0.5, abs(a - b)); }
float yearHit(vec4 p) { return max(same(p.x, uPick.x), same(p.y, uPick.x)); }
float nodeHit(vec4 p) { return max(same(p.z, uPick.y), same(p.w, uPick.y)); }
float stepBack(vec4 p) {
  float keep = max(step(p.x, -0.5), max(same(p.x, uKeep), same(p.y, uKeep)));
  return mix(1.0, uOther, uPickK * (1.0 - keep));
}`;

const VS_TRI = /* glsl */ `
attribute vec3 aPosition;
attribute vec2 aUv0;
attribute vec4 aInfo;
attribute vec4 aPick;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
uniform float uA[${SLOTS}];
${PICK_GLSL}
varying vec2 vUv;
varying vec4 vInfo;
varying float vSlotA;
varying float vLit;
varying float vDim;
void main(void) {
  vUv = aUv0;
  vInfo = aInfo;
  vSlotA = aInfo.y < -0.5 ? 0.0 : uA[int(aInfo.y + 0.5)];
  float kind = aInfo.z;
  float named = step(-0.5, aInfo.y);
  float chainDot = step(aInfo.w, 1000.0);
  float lit = nodeHit(aPick);
  if (kind < 0.5) lit = max(lit, max(yearHit(aPick) * named, chainDot * uPick.z));
  else if (kind < 1.5) lit = max(lit, yearHit(aPick));
  else if (kind < 2.5) lit = uPick.w;
  else if (kind < 3.5) lit = max(uPick.z, yearHit(aPick));
  else if (kind > 5.5) lit = uPick.w;
  vLit = lit * uPickK;
  vDim = stepBack(aPick);
  gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0);
}`;
const FS_TRI = /* glsl */ `
#include "gammaPS"
uniform sampler2D uAtlas;
uniform float uLevel;
uniform float uDimDots;
uniform float uDimText;
uniform vec3 uCool;
uniform vec3 uBright;
uniform vec3 uGold;
uniform vec3 uCell;
varying vec2 vUv;
varying vec4 vInfo;
varying float vSlotA;
varying float vLit;
varying float vDim;
void main(void) {
  float kind = vInfo.z;
  vec3 col = uCool;
  float a = 0.0;
  if (kind < 0.5) {
    // a source: a small crisp disc, white while it is lit (pointed, its year pointed and it one of his, or the chain pointed)
    float r = length(vUv);
    float chain = step(vInfo.w, 1000.0) * 0.6;
    float lit = max(vLit, chain);
    a = (1.0 - smoothstep(0.62, 0.86, r)) * mix(0.85, 1.0, lit) * uDimDots * vDim;
    col = mix(uCool, uBright, lit);
  } else if (kind < 1.5) {
    // a year's hub: a bright core in a soft glow, the glow fuller while its year is lit
    float r = length(vUv);
    float core = 1.0 - smoothstep(0.2, 0.3, r);
    float glow = exp(-r * r * mix(5.0, 3.6, vLit)) * mix(0.5, 0.7, vLit) * (1.0 - smoothstep(0.75, 1.0, r));
    a = max(core, glow) * uDimDots * vDim;
    col = mix(uCool, uBright, core * 0.8 + 0.2);
  } else if (kind < 2.5) {
    // the project's dot, under the title: a quiet disc
    float r = length(vUv);
    a = (1.0 - smoothstep(0.45, 0.7, r)) * mix(0.8, 1.0, vLit) * uDimDots;
    col = mix(uCool, uBright, mix(0.35, 1.0, vLit));
  } else if (kind < 3.5) {
    // the chain: a ribbon, soft at its edges
    a = (1.0 - smoothstep(0.35, 1.0, abs(vUv.y))) * 0.95 * uDimDots * vDim;
    col = uBright;
  } else if (kind < 4.5) {
    // the Lexicon's star: a gold cross in a warm glow
    float r = length(vUv);
    float cross = max(1.0 - smoothstep(0.014, 0.035, abs(vUv.y)), 1.0 - smoothstep(0.014, 0.035, abs(vUv.x))) * (1.0 - smoothstep(0.38, 0.6, r));
    float glow = exp(-r * r * 4.5) * 0.55 * (1.0 - smoothstep(0.75, 1.0, r));
    float core = 1.0 - smoothstep(0.04, 0.09, r);
    a = max(max(cross, glow), core) * vSlotA * uDimDots;
    col = mix(uGold, uBright, max(core, cross * 0.5));
  } else if (kind < 5.5) {
    vec4 t = texture2D(uAtlas, vUv);
    col = t.rgb;
    a = t.a * vSlotA * uDimText * vDim;
  } else {
    // the title's cells: square, the opening's two colours (its cream, a cool one in nine), a little brighter while its lines are lit
    float inside = step(max(abs(vUv.x), abs(vUv.y)), 1.0);
    col = mix(uBright, uCell, step(0.5, vInfo.w));
    a = inside * vSlotA * uDimText * mix(0.86, 1.0, vLit);
  }
  if (a <= 0.002) discard;
  gl_FragColor = vec4(gammaCorrectOutput(decodeGamma(col)), a * uLevel);
}`;
const VS_LINE = /* glsl */ `
attribute vec3 aPosition;
attribute vec4 aInfo;
attribute vec4 aPick;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
${PICK_GLSL}
varying vec4 vInfo;
varying float vLit;
varying float vDim;
void main(void) {
  vInfo = aInfo;
  float kind = aInfo.z;
  float lit = max(yearHit(aPick), nodeHit(aPick));
  if (kind > 0.5 && kind < 1.5) lit = max(lit, step(0.5, aInfo.w) * uPick.z);
  if (kind > 1.5) lit = max(yearHit(aPick) * 0.55, uPick.w);
  vLit = lit * uPickK;
  vDim = stepBack(aPick);
  gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0);
}`;
const FS_LINE = /* glsl */ `
#include "gammaPS"
uniform float uLevel;
uniform float uDimLines;
uniform vec3 uCool;
uniform vec3 uBright;
varying vec4 vInfo;
varying float vLit;
varying float vDim;
void main(void) {
  float kind = vInfo.z;
  float a = kind < 0.5 ? 0.42 : kind < 1.5 ? 0.5 : 0.24;
  a = mix(a, 0.92, vLit);
  vec3 col = mix(uCool, uBright, vLit);
  a *= uDimLines * vDim;
  if (a <= 0.002) discard;
  gl_FragColor = vec4(gammaCorrectOutput(decodeGamma(col)), a * uLevel);
}`;

export interface SkyWord { slot: number; kind: 'name' | 'year' | 'title' | 'project'; text: string; era: number; c: V3; r: V3; u: V3; hw: number; hh: number; rows: number; capDeg: number }
/** ⚑ S451 — what pointing can land on: a year (its hub, its cluster, its name), one of its stars, the title, the Lexicon */
export type SkyTarget = { kind: 'year' | 'star' | 'title' | 'lex'; year: number; node: string; slot: number; chain: boolean };
/** ⚑ S451 — the points pointing is measured against (root space): each star and each hub */
export interface SkyPoint { kind: 'star' | 'hub'; year: number; node: string; slot: number; chain: boolean; p: V3 }
export interface CloseSky {
  readonly entity: pc.Entity;
  readonly look: SkyLook;
  readonly gazePitch: number;
  /** the look's layout, its words sized for `textScale` (1 = capitals of capDeg); the meshes are built anew (once per change) */
  use(look: SkyLook, textScale: number): void;
  /**
   * one frame (`dt` s): the overall light `level`, the card's step back `card` (0…1), the Restart card's recede `recede` (0…1). Each
   * word's alpha, the pointed thing's light (eased) and the Lexicon's focus
   */
  frame(dt: number, level: number, card: number, recede: number): void;
  /** ⚑ S451 — what is pointed now (null: the calm sky). It reveals; it never selects */
  point(t: SkyTarget | null): void;
  /** what is shown pointed now (the last one asked, once its fade has come round), and how far it has come in */
  readonly pointed: SkyTarget | null;
  readonly pointK: number;
  /** each word's alpha now (names, year names, the title, the title on top), after the folds */
  readonly alphas: Float32Array;
  /** ⚑ S450d — the same before the folds (what a fold asks of) */
  readonly rawAlphas: Float32Array;
  /** fold a word (behind a window's plate, or a card up): its slot shows nothing while true */
  setFolded(slot: number, on: boolean): void;
  /** every word of the look (root space): the names, the four year names, the Lexicon's title, the title on top */
  readonly words: SkyWord[];
  /** the stars and the hubs (root space), for pointing */
  readonly points: SkyPoint[];
  /** the cluster's radius in this look (degrees from the eye): a year is pointed anywhere inside it */
  readonly clusterDeg: number;
  /** the Lexicon's entity (its star and title), for the press and the probes */
  readonly lexicon: pc.Entity;
  /** the title's quad in the Lexicon's own frame (centre, half sizes), the star's half size */
  readonly lexiconLocal: { title: { x: number; y: number; hw: number; hh: number }; starHalf: number };
  /** the network's step back for the Lexicon's focus, 0…1, now */
  readonly focus: number;
  /** a capital's height as a share of a word's row, in the face this device draws */
  readonly capFrac: number;
  /** a read-only account of what is laid (the probes) */
  debug(): unknown;
}

const hex = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const toward = (a: Ang): [number, number, number] => {
  const th = a[0] * D2R, ph = a[1] * D2R, d = a[2];
  return [d * Math.cos(ph) * Math.sin(th), d * Math.sin(ph), -d * Math.cos(ph) * Math.cos(th)];
};
const ease = (k: number): number => k * k * (3 - 2 * k);
/** how long a pointed thing takes to come in, and to go (s): a change goes out first, then the new one in — never two lists at once */
const PICK_IN = 0.2, PICK_OUT = 0.14, FOCUS_IN = 0.45;
const sameTarget = (a: SkyTarget | null, b: SkyTarget | null): boolean =>
  a === b || (!!a && !!b && a.kind === b.kind && a.year === b.year && a.node === b.node);

export function buildCloseSky(app: pc.Application, parent: pc.Entity): CloseSky {
  const device = app.graphicsDevice;
  const ROW = PCL.labels.row, UNIT = ROW / 36;
  const cool = hex(PCL.link), bright = hex(FRAME.bright), gold = hex(PCL.labelColor), cellCool = hex(PLACE.skyLo);
  // ── THE ATLAS: his names (one line, and each in two lines where a look needs it), the four year names, the Lexicon's title ──
  type Entry = { lines: string[]; book: boolean; color: string; row: number; px: number };
  const measure = document.createElement('canvas').getContext('2d');
  const widthOf = (t: string): number => { if (!measure) return t.length * 21.7; measure.font = PCL.labels.font; return measure.measureText(t).width; };
  const capFrac = (() => {
    if (!measure) return 0.525;
    measure.font = PCL.labels.font; measure.textBaseline = 'alphabetic';
    const a = measure.measureText('H').actualBoundingBoxAscent;
    return a > 1 ? a / ROW : 0.525;
  })();
  const BOOK = 34 * UNIT, BOOK_GAP = 10 * UNIT, PAD = 8 * UNIT;
  const entries: Entry[] = [];
  let rowAt = 0;
  const entry = (lines: string[], book: boolean, color: string): Entry => {
    const px = Math.min(1024, Math.max(...lines.map((t, i) => widthOf(t) + (book && i === 0 ? BOOK + BOOK_GAP : 0))) + PAD);
    const e = { lines, book, color, row: rowAt, px }; rowAt += lines.length; entries.push(e); return e;
  };
  const splitAt = (text: string): number => { const mid = text.length / 2; let bi = -1; for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (bi < 0 || Math.abs(i - mid) < Math.abs(bi - mid))) bi = i; return bi; };
  const labelText = (i: number): string => (network.labels as { text: string }[])[i]?.text ?? '';
  const NAMES = GRAPH.sky.names.slice(0, SLOT_YEAR);
  const nameOne = NAMES.map((i) => entry([labelText(i)], false, FRAME.bright));
  const nameTwo = NAMES.map((i) => { const t = labelText(i), k = splitAt(t); return k < 0 ? null : entry([t.slice(0, k), t.slice(k + 1)], false, FRAME.bright); });
  const yearText = (y: string): string => (skyStrings.years as Record<string, string>)[y] ?? y;
  const yearE = YEARS.map((y) => entry([yearText(y)], false, FRAME.dim));
  const titleOne = entry([lexStrings.star], true, PCL.labelColor);
  const ts = splitAt(lexStrings.star);
  const titleTwo = ts < 0 ? titleOne : entry([lexStrings.star.slice(0, ts), lexStrings.star.slice(ts + 1)], true, PCL.labelColor);
  const ATLAS_W = 1024, ATLAS_H = Math.max(64, Math.ceil((rowAt * ROW) / 256) * 256);
  const atlas = document.createElement('canvas');
  atlas.width = ATLAS_W; atlas.height = ATLAS_H;
  const g = atlas.getContext('2d');
  if (g) {
    g.clearRect(0, 0, ATLAS_W, ATLAS_H);
    g.font = PCL.labels.font; g.textBaseline = 'middle'; g.textAlign = 'left';
    // (each glyph in a rim of the sky's own night-blue, S449: nothing should run under a word, and if something ever does it reads)
    const sky = hex(PCL.backdrop), lift = PCL.backdropLevel / 1.25;
    g.lineJoin = 'round'; g.lineWidth = 7 * UNIT;
    g.strokeStyle = `rgb(${Math.round(sky[0] * 255 * lift)}, ${Math.round(sky[1] * 255 * lift)}, ${Math.round(sky[2] * 255 * lift)})`;
    for (const e of entries) {
      e.lines.forEach((t, li) => {
        const y = (e.row + li) * ROW + ROW / 2;
        const lw = widthOf(t) + (e.book && li === 0 ? BOOK + BOOK_GAP : 0);
        // (⚑ S451 — a name stands at its row's left edge, so a list's rows share their left edge; a two-line name's lines too)
        let x = e.book ? (e.px - lw) / 2 : PAD / 2;
        if (e.book && li === 0) {
          // ⚑ S209 / P7-47 — the Lexicon's costume: a small gilt book before a gold title
          const by = y - ROW / 2 + 6 * UNIT, bh = ROW - 12 * UNIT;
          g.fillStyle = PCL.labelColor; g.fillRect(x, by, BOOK, bh);
          g.fillStyle = PCL.link; g.fillRect(x + 3 * UNIT, by + 3 * UNIT, 13 * UNIT, bh - 6 * UNIT); g.fillRect(x + 18 * UNIT, by + 3 * UNIT, 13 * UNIT, bh - 6 * UNIT);
          x += BOOK + BOOK_GAP;
        }
        g.strokeText(t, x, y); g.fillStyle = e.color; g.fillText(t, x, y);
      });
    }
  }
  const tex = new pc.Texture(device, {
    width: ATLAS_W, height: ATLAS_H, format: pc.PIXELFORMAT_RGBA8, mipmaps: true,
    minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR,
    addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE
  });
  tex.setSource(atlas);

  // ── THE MATERIALS ──
  const triMat = new pc.ShaderMaterial({ uniqueName: 'closeSkyTri', vertexGLSL: VS_TRI, fragmentGLSL: FS_TRI,
    attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0, aInfo: pc.SEMANTIC_ATTR8, aPick: pc.SEMANTIC_ATTR9 } });
  const lineMat = new pc.ShaderMaterial({ uniqueName: 'closeSkyLine', vertexGLSL: VS_LINE, fragmentGLSL: FS_LINE,
    attributes: { aPosition: pc.SEMANTIC_POSITION, aInfo: pc.SEMANTIC_ATTR8, aPick: pc.SEMANTIC_ATTR9 } });
  const uA = new Float32Array(SLOTS);
  const uPick = new Float32Array([NONE, NONE, 0, 0]);
  for (const m of [triMat, lineMat]) {
    m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE;
    m.setParameter('uA[0]', uA);
    m.setParameter('uLevel', 0);
    m.setParameter('uCool', new Float32Array(cool)); m.setParameter('uBright', new Float32Array(bright));
    m.setParameter('uPick', uPick); m.setParameter('uKeep', NONE); m.setParameter('uOther', 1); m.setParameter('uPickK', 0);
    m.update();
  }
  triMat.setParameter('uAtlas', tex);
  triMat.setParameter('uGold', new Float32Array(gold));
  triMat.setParameter('uCell', new Float32Array(cellCool));
  triMat.setParameter('uDimDots', 1); triMat.setParameter('uDimText', 1);
  lineMat.setParameter('uDimLines', 1);

  const entity = new pc.Entity('close-sky');
  parent.addChild(entity);
  const mk = (name: string): { e: pc.Entity; mi: pc.MeshInstance | null } => { const e = new pc.Entity(name); entity.addChild(e); return { e, mi: null }; };
  const linesE = mk('close-sky-lines'), dotsE = mk('close-sky-dots'), textE = mk('close-sky-words');
  const lexE = new pc.Entity('close-sky-lexicon'); entity.addChild(lexE);
  let lexMi: pc.MeshInstance | null = null;
  // (back to front: the lines, the dots, the words, the Lexicon — they never stand on one another, but the order is fixed)
  const sortAt = (d: number) => (): number => d;

  // ── THE LOOK ──
  let look: SkyLook = 's1';
  let L: LookData = GRAPH.sky.looks.s1;
  let E = [0, 0, 0];
  const words: SkyWord[] = [];
  const points: SkyPoint[] = [];
  const folded = new Uint8Array(SLOTS);
  const alphas = new Float32Array(SLOTS), rawAlphas = new Float32Array(SLOTS);
  const nameSlot = new Map<number, number>(NAMES.map((l, i) => [l, i]));
  const nodeAt = (n: GNode): Ang | undefined => (look === 'sL' ? n.atL : look === 'sC' ? n.atC : n.at);
  const byId = new Map(GRAPH.nodes.map((n) => [n.id, n]));
  const nodeIdx = new Map(GRAPH.nodes.map((n, i) => [n.id, i]));
  const ni = (id: string | undefined): number => (id === undefined ? NONE : nodeIdx.get(id) ?? NONE);
  const yi = (y: string | undefined): number => (y === undefined ? NONE : YEARS.indexOf(y));
  const drawn = new Set(GRAPH.sky.drawn.nodes);
  let lexLocal = { title: { x: 0, y: 0, hw: 0, hh: 0 }, starHalf: 0 };
  const lexHome = new pc.Vec3(), lexHomeRot = new pc.Quat();
  let textScaleNow = 1;
  let titleBox: { c: number[]; r: number[]; u: number[]; hw: number; hh: number; cap: number } | null = null;
  /** ⚑ S451 — the names of each year (their slots), and the chain's nodes */
  const yearNames: number[][] = YEARS.map(() => []);
  const chainNodes = new Set<string>();
  for (const i of GRAPH.sky.drawn.chain) { const l = GRAPH.links[i]; if (l) { chainNodes.add(l.a); chainNodes.add(l.b); } }
  /** a quad facing the eye E at p (root space): its right and up */
  const frameAt = (p: number[]): { r: number[]; u: number[]; n: number[] } => {
    let nx = E[0] - p[0], ny = E[1] - p[1], nz = E[2] - p[2];
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const rl = Math.hypot(nz, nx) || 1;
    const r = [nz / rl, 0, -nx / rl];
    const u = [ny * r[2], nz * r[0] - nx * r[2], -ny * r[0]];
    return { r, u, n: [nx, ny, nz] };
  };
  /** a screen's camera plane at (bearing, pitch): its right, up and the normal toward the camera */
  const faceOf = (f: [number, number]): { r: number[]; u: number[]; n: number[] } => {
    const cy = Math.cos(f[0] * D2R), sy = Math.sin(f[0] * D2R), cp = Math.cos(f[1] * D2R), sp = Math.sin(f[1] * D2R);
    return { r: [cy, 0, sy], u: [-sy * sp, cp, cy * sp], n: [-sy * cp, -sp, cy * cp] };
  };
  const distE = (p: number[]): number => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]);
  const halfFor = (p: number[], deg: number): number => distE(p) * Math.tan(deg * D2R);
  function destroyMesh(h: { e: pc.Entity; mi: pc.MeshInstance | null }): void {
    if (h.e.render) h.e.removeComponent('render');
    h.mi?.mesh?.destroy();
    h.mi = null;
  }
  function attach(h: { e: pc.Entity; mi: pc.MeshInstance | null }, mesh: pc.Mesh, mat: pc.Material, sortD: number): void {
    const mi = new pc.MeshInstance(mesh, mat);
    mi.calculateSortDistance = sortAt(sortD);
    h.e.addComponent('render', { meshInstances: [mi] });
    h.mi = mi;
  }
  function build(): void {
    const chainLinks = GRAPH.sky.drawn.chain;
    const projIdx = ni(GRAPH.sky.project);
    // ── the lines: each a run of segments; every vertex with what it belongs to ──
    {
      const pos: number[] = [], info: number[] = [], pick: number[] = [];
      const seg = (a: number[], b: number[], kind: number, w: number, pk: number[]): void => {
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        info.push(0, -1, kind, w, 0, -1, kind, w);
        pick.push(...pk, ...pk);
      };
      for (const l of L.sourceLines) {
        const y = yi(l.year);
        seg(toward(l.pts[0]), toward(l.pts[1]), LKIND.source, 0, [y, y, ni(l.node), ni(`y:${l.year}`)]);
      }
      for (const c of L.curves) {
        const lk = GRAPH.links[c.link], ya = yi(byId.get(lk.a)?.year), yb = yi(byId.get(lk.b)?.year);
        const P = c.pts.map(toward), pk = [ya, yb, ni(lk.a), ni(lk.b)];
        for (let k = 0; k + 1 < P.length; k++) seg(P[k], P[k + 1], LKIND.curve, c.chain ? 1 : 0, pk);
      }
      for (const pl of L.projectLines) {
        const P = pl.pts.map(toward), pk = [yi(pl.year), NONE, projIdx, ni(`y:${pl.year}`)];
        for (let k = 0; k + 1 < P.length; k++) seg(P[k], P[k + 1], LKIND.project, 0, pk);
      }
      destroyMesh(linesE);
      const mesh = new pc.Mesh(device);
      mesh.setPositions(pos);
      mesh.setVertexStream(pc.SEMANTIC_ATTR8, info, 4);
      mesh.setVertexStream(pc.SEMANTIC_ATTR9, pick, 4);
      mesh.update(pc.PRIMITIVE_LINES);
      attach(linesE, mesh, lineMat, 30);
    }
    // ── the dots, the hubs, the project's dot, the chain's ribbon and the title's cells ──
    points.length = 0;
    for (const a of yearNames) a.length = 0;
    {
      const pos: number[] = [], uv: number[] = [], info: number[] = [], pick: number[] = [], idx: number[] = [];
      const quadAt = (p: number[], half: number, kind: number, slot: number, w: number, pk: number[], basis?: { r: number[]; u: number[] }): void => {
        const { r, u } = basis ?? frameAt(p), b = pos.length / 3;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          pos.push(p[0] + (r[0] * sx + u[0] * sy) * half, p[1] + (r[1] * sx + u[1] * sy) * half, p[2] + (r[2] * sx + u[2] * sy) * half);
          uv.push(sx, sy); info.push(0, slot, kind, w); pick.push(...pk);
        }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      };
      const NEVER = 1e6;
      for (const id of GRAPH.sky.drawn.nodes) {
        const n = byId.get(id); if (!n) continue;
        const a = nodeAt(n); if (!a) continue;
        if (id === GRAPH.sky.lexicon) continue;   // (its own entity)
        const p = toward(a), y = yi(n.year);
        if (n.kind === 'year') {
          quadAt(p, halfFor(p, SKY.hubDeg * 1.8), KIND.hub, -1, NEVER, [y, y, ni(id), ni(id)]);
          points.push({ kind: 'hub', year: y, node: id, slot: -1, chain: false, p: { x: p[0], y: p[1], z: p[2] } });
          continue;
        }
        if (id === GRAPH.sky.project) { quadAt(p, halfFor(p, SKY.projectDeg), KIND.project, -1, NEVER, [NONE, NONE, projIdx, projIdx]); continue; }
        const slot = n.kind === 'label' && n.label !== undefined ? nameSlot.get(n.label) ?? -1 : -1;
        if (slot >= 0 && y >= 0) yearNames[y].push(slot);
        const s = look === 'sL' ? 0.8 : 1;
        quadAt(p, halfFor(p, SKY.dotDeg * 0.62 * s), KIND.dot, slot, chainNodes.has(id) ? 0 : NEVER, [y, y, ni(id), ni(id)]);
        points.push({ kind: 'star', year: y, node: id, slot, chain: chainNodes.has(id), p: { x: p[0], y: p[1], z: p[2] } });
      }
      // the chain: a ribbon along its curves, as wide as `chainDeg`
      for (const i of chainLinks) {
        const c = L.curves.find((q) => q.link === i); if (!c) continue;
        const lk = GRAPH.links[i], pk = [yi(byId.get(lk.a)?.year), yi(byId.get(lk.b)?.year), ni(lk.a), ni(lk.b)];
        const P = c.pts.map(toward);
        for (let k = 0; k + 1 < P.length; k++) {
          const a = P[k], b = P[k + 1];
          const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dl = Math.hypot(d[0], d[1], d[2]);
          if (dl < 1e-5) continue;
          const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { n } = frameAt(mid);
          let sx = d[1] * n[2] - d[2] * n[1], sy = d[2] * n[0] - d[0] * n[2], sz = d[0] * n[1] - d[1] * n[0];
          const sl = Math.hypot(sx, sy, sz) || 1, hw = halfFor(mid, SKY.chainDeg / 2);
          sx *= hw / sl; sy *= hw / sl; sz *= hw / sl;
          const base = pos.length / 3;
          pos.push(a[0] - sx, a[1] - sy, a[2] - sz, a[0] + sx, a[1] + sy, a[2] + sz, b[0] + sx, b[1] + sy, b[2] + sz, b[0] - sx, b[1] - sy, b[2] - sz);
          uv.push(0, -1, 0, 1, 1, 1, 1, -1);
          for (let v = 0; v < 4; v++) { info.push(0, -1, KIND.ribbon, 0); pick.push(...pk); }
          idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
      }
      // ⚑ S451 / point 8 — THE TITLE ON TOP: entrance.json's title in the opening's 3 × 5 star letters (`DOT`, src/frame/leavePage.ts,
      //   laid as src/room/restoreEntrance.ts lays them: 4 cells a letter, 7 a line), each cell a square in the title's plane, cream, a
      //   cool one in nine as at the opening; one more quad per cell in this same draw
      {
        const T = L.title, c = toward(T.c), d = distE(c), cell = d * Math.tan(T.cellDeg * D2R);
        const basis = T.face ? faceOf(T.face) : frameAt(c);
        const lines = entrance.title as string[];
        const H = (lines.length * 7 - 2) * cell;
        let k = 0;
        lines.forEach((line, li) => {
          [...line].forEach((ch, ci) => {
            const glyph = DOT[ch] ?? DOT[' '];
            for (let i = 0; i < 15; i++) {
              if (glyph[i] !== '1') continue;
              const x = -(line.length * 4 - 1) * cell / 2 + (ci * 4 + (i % 3) + 0.5) * cell;
              const y = H / 2 - (li * 7 + Math.floor(i / 3) + 0.5) * cell;
              const p = [c[0] + basis.r[0] * x + basis.u[0] * y, c[1] + basis.r[1] * x + basis.u[1] * y, c[2] + basis.r[2] * x + basis.u[2] * y];
              quadAt(p, cell * 0.41, KIND.cell, SLOT_PROJECT, k % 9 === 0 ? 1 : 0, [NONE, NONE, projIdx, projIdx], basis);
              k++;
            }
          });
        });
        const W = Math.max(...lines.map((t) => t.length * 4 - 1)) * cell;
        titleBox = { c, r: basis.r, u: basis.u, hw: W / 2, hh: H / 2, cap: T.letterDeg };
      }
      destroyMesh(dotsE);
      const mesh = new pc.Mesh(device);
      mesh.setPositions(pos); mesh.setUvs(0, uv); mesh.setVertexStream(pc.SEMANTIC_ATTR8, info, 4); mesh.setVertexStream(pc.SEMANTIC_ATTR9, pick, 4); mesh.setIndices(idx);
      mesh.update(pc.PRIMITIVE_TRIANGLES);
      attach(dotsE, mesh, triMat, 20);
    }
    // ── the words: the names (each its row in its year's list), the year names, the title on top's box ──
    words.length = 0;
    {
      const pos: number[] = [], uv: number[] = [], info: number[] = [], pick: number[] = [], idx: number[] = [];
      const word = (c: number[], e: Entry, rows: number, capDeg: number, slot: number, kind: SkyWord['kind'], text: string, era: number,
        face: [number, number] | null, pk: number[]): void => {
        const d = distE(c), h = 2 * d * Math.tan((capDeg / 2) * D2R) / capFrac, w = h * e.px / ROW;
        const { r, u } = face ? faceOf(face) : frameAt(c), hw = w / 2, hh = (h * rows) / 2, b = pos.length / 3;
        for (const [sx, sy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
          pos.push(c[0] + r[0] * hw * sx + u[0] * hh * sy, c[1] + r[1] * hw * sx + u[1] * hh * sy, c[2] + r[2] * hw * sx + u[2] * hh * sy);
          info.push(0, slot, KIND.text, 0); pick.push(...pk);
        }
        const v0 = (e.row * ROW) / ATLAS_H, v1 = ((e.row + rows) * ROW) / ATLAS_H, u1 = e.px / ATLAS_W;
        uv.push(0, v0, u1, v0, u1, v1, 0, v1);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
        words.push({ slot, kind, text, era, c: { x: c[0], y: c[1], z: c[2] }, r: { x: r[0], y: r[1], z: r[2] }, u: { x: u[0], y: u[1], z: u[2] }, hw, hh, rows, capDeg });
      };
      for (const nm of L.names) {
        const k = nameSlot.get(nm.label) ?? 0;
        const two = nm.rows === 2 && !!nameTwo[k];
        const e = two ? (nameTwo[k] as Entry) : nameOne[k];
        const era = (network.labels as { era: number }[])[nm.label]?.era ?? 0;
        const y = yi(nm.year);
        word(toward(nm.c), e, two ? 2 : 1, nm.capDeg, k, 'name', labelText(nm.label), era, nm.face ?? null, [y, y, NONE, NONE]);
      }
      YEARS.forEach((y, k) => { const a = L.yearNames[y]; if (a) word(toward(a), yearE[k], 1, SKY.yearCapDeg * textScaleNow, SLOT_YEAR + k, 'year', yearText(y), k + 1, L.yearFace ?? null, [k, k, NONE, NONE]); });
      destroyMesh(textE);
      const mesh = new pc.Mesh(device);
      mesh.setPositions(pos); mesh.setUvs(0, uv); mesh.setVertexStream(pc.SEMANTIC_ATTR8, info, 4); mesh.setVertexStream(pc.SEMANTIC_ATTR9, pick, 4); mesh.setIndices(idx);
      mesh.update(pc.PRIMITIVE_TRIANGLES);
      attach(textE, mesh, triMat, 10);
      // the title on top, as a word (its box): the cards fold it, the probes measure it; it takes no press
      const tb = titleBox;
      if (tb) words.push({ slot: SLOT_PROJECT, kind: 'project', text: (entrance.title as string[]).join(' '), era: 0, c: { x: tb.c[0], y: tb.c[1], z: tb.c[2] },
        r: { x: tb.r[0], y: tb.r[1], z: tb.r[2] }, u: { x: tb.u[0], y: tb.u[1], z: tb.u[2] }, hw: tb.hw, hh: tb.hh, rows: 2, capDeg: tb.cap });
    }
    // ── the Lexicon: its star and its title in its own frame (x right, y up, facing +z: the eye), placed facing the look's eye ──
    {
      const star = toward(L.lexicon.star), title = toward(L.lexicon.title);
      const { r, u, n } = L.lexicon.face ? faceOf(L.lexicon.face) : frameAt(star);
      const rows = L.lexicon.titleRows === 2 && titleTwo !== titleOne ? 2 : 1;
      const e = rows === 2 ? titleTwo : titleOne;
      const cap = SKY.titleCapDeg * textScaleNow;
      const dT = distE(title), h = 2 * dT * Math.tan((cap / 2) * D2R) / capFrac, w = h * e.px / ROW;
      const off = [title[0] - star[0], title[1] - star[1], title[2] - star[2]];
      const tx = off[0] * r[0] + off[1] * r[1] + off[2] * r[2], ty = off[0] * u[0] + off[1] * u[1] + off[2] * u[2];
      const sh = halfFor(star, SKY.lexStarDeg);
      const hw = w / 2, hh = (h * rows) / 2;
      const pos = [-sh, -sh, 0, sh, -sh, 0, sh, sh, 0, -sh, sh, 0,
        tx - hw, ty + hh, 0, tx + hw, ty + hh, 0, tx + hw, ty - hh, 0, tx - hw, ty - hh, 0];
      const v0 = (e.row * ROW) / ATLAS_H, v1 = ((e.row + rows) * ROW) / ATLAS_H, u1 = e.px / ATLAS_W;
      const uv = [-1, -1, 1, -1, 1, 1, -1, 1, 0, v0, u1, v0, u1, v1, 0, v1];
      const info = [0, SLOT_STAR, KIND.star, 0, 0, SLOT_STAR, KIND.star, 0, 0, SLOT_STAR, KIND.star, 0, 0, SLOT_STAR, KIND.star, 0,
        0, SLOT_TITLE, KIND.text, 0, 0, SLOT_TITLE, KIND.text, 0, 0, SLOT_TITLE, KIND.text, 0, 0, SLOT_TITLE, KIND.text, 0];
      const pick: number[] = []; for (let v = 0; v < 8; v++) pick.push(NONE, NONE, NONE, NONE);
      if (lexE.render) lexE.removeComponent('render');
      lexMi?.mesh?.destroy();
      const mesh = new pc.Mesh(device);
      mesh.setPositions(pos); mesh.setUvs(0, uv); mesh.setVertexStream(pc.SEMANTIC_ATTR8, info, 4); mesh.setVertexStream(pc.SEMANTIC_ATTR9, pick, 4); mesh.setIndices([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
      mesh.update(pc.PRIMITIVE_TRIANGLES);
      lexMi = new pc.MeshInstance(mesh, triMat);
      lexMi.calculateSortDistance = sortAt(5);
      lexMi.setParameter('uDimDots', 1); lexMi.setParameter('uDimText', 1);
      lexE.addComponent('render', { meshInstances: [lexMi] });
      lexLocal = { title: { x: tx, y: ty, hw, hh }, starHalf: sh };
      // its home: at the star, facing the eye (local +z toward it, x level right)
      const m = new pc.Mat4();
      const d = m.data;
      d[0] = r[0]; d[1] = r[1]; d[2] = r[2]; d[3] = 0; d[4] = u[0]; d[5] = u[1]; d[6] = u[2]; d[7] = 0; d[8] = n[0]; d[9] = n[1]; d[10] = n[2]; d[11] = 0;
      d[12] = 0; d[13] = 0; d[14] = 0; d[15] = 1;
      lexHomeRot.setFromMat4(m);
      lexHome.set(star[0], star[1], star[2]);
      lexE.setLocalPosition(lexHome); lexE.setLocalRotation(lexHomeRot); lexE.setLocalScale(1, 1, 1);
      words.push({ slot: SLOT_TITLE, kind: 'title', text: lexStrings.star, era: 0, c: { x: title[0], y: title[1], z: title[2] }, r: { x: r[0], y: r[1], z: r[2] }, u: { x: u[0], y: u[1], z: u[2] }, hw, hh, rows, capDeg: cap });
    }
  }

  // ── the frame: the words' alphas, the pointed thing's light, the Lexicon's focus ──
  let want: SkyTarget | null = null, shown: SkyTarget | null = null, pickK = 0, focus = 0, lexScaled = false;
  function frame(dt: number, level: number, card: number, recede: number): void {
    // the pointed thing: a change goes out first, then the new one comes in (two lists never show at once, even crossing)
    const lexWant = want?.kind === 'lex';
    const listWant = lexWant ? null : want;
    if (!sameTarget(listWant, shown)) {
      pickK = Math.max(0, pickK - dt / PICK_OUT);
      if (pickK <= 0) shown = listWant;
    } else if (shown) pickK = Math.min(1, pickK + dt / PICK_IN);
    const k = ease(pickK);
    focus = lexWant ? Math.min(1, focus + dt / FOCUS_IN) : Math.max(0, focus - dt / FOCUS_IN);
    // the words: the names of what is shown pointed; the year names; the Lexicon; the title on top
    for (let s = 0; s < SLOT_YEAR; s++) uA[s] = 0;
    if (shown?.kind === 'year' && shown.year >= 0) for (const s of yearNames[shown.year]) uA[s] = k;
    else if (shown?.kind === 'star' && shown.slot >= 0) uA[shown.slot] = k;
    for (let y = 0; y < YEARS.length; y++) uA[SLOT_YEAR + y] = 1;
    uA[SLOT_TITLE] = 1; uA[SLOT_STAR] = 1; uA[SLOT_PROJECT] = 1;
    for (let s = 0; s < SLOTS; s++) { rawAlphas[s] = uA[s]; if (folded[s]) uA[s] = 0; alphas[s] = uA[s]; }
    // the light: what is lit, who keeps their light, how far the rest steps back
    uPick[0] = shown?.kind === 'year' ? shown.year : NONE;
    uPick[1] = shown?.kind === 'star' ? ni(shown.node) : NONE;
    uPick[2] = shown?.kind === 'star' && shown.chain ? 1 : 0;
    uPick[3] = shown?.kind === 'title' ? 1 : 0;
    const keep = shown && (shown.kind === 'year' || shown.kind === 'star') ? shown.year : NONE;
    for (const m of [triMat, lineMat]) {
      m.setParameter('uPick', uPick); m.setParameter('uKeep', keep); m.setParameter('uOther', keep === NONE ? 1 : 0.4); m.setParameter('uPickK', k);
      m.setParameter('uLevel', level);
    }
    // the network steps back for the Lexicon's focus (to `dim`), and for a card (S448), and goes for the Restart card (S377)
    const fk = ease(focus);
    const net = 1 - (1 - SKY.lexicon.dim) * fk;
    const ck = card * card * (3 - 2 * card), rk = recede * recede * (3 - 2 * recede);
    triMat.setParameter('uDimDots', net * (1 - 0.35 * ck));
    triMat.setParameter('uDimText', net * (1 - 0.7 * ck) * (1 - rk));
    lineMat.setParameter('uDimLines', net * (1 - 0.7 * ck) * (1 - rk));
    lexMi?.setParameter('uDimDots', 1 - 0.35 * ck);
    lexMi?.setParameter('uDimText', (1 - 0.7 * ck) * (1 - rk));
    // ⚑ S451 — the Lexicon's own focus, in every look: it grows where it is (no flight before the eye: nothing is taken anywhere)
    if (fk > 0) {
      const s = 1 + (SKY.lexicon.focusScale - 1) * fk;
      lexE.setLocalScale(s, s, s);
      lexScaled = true;
    } else if (lexScaled) {
      lexE.setLocalPosition(lexHome); lexE.setLocalRotation(lexHomeRot); lexE.setLocalScale(1, 1, 1);
      lexScaled = false;
    }
  }

  function use(next: SkyLook, textScale: number): void {
    // (a phone's words at the size its layout was spaced for — its largest, `scale` — not just the floor: a word the visitor turns
    //  the view to keeps its 12 px when its plane is seen a little off square; a headset's and a computer's at the look's own)
    const ts = next === 'sL' ? (GRAPH.sky.looks[next].scale ?? 1) : Math.min(GRAPH.sky.looks[next].scale ?? 1, Math.max(1, textScale));
    if (next === look && Math.abs(ts - textScaleNow) < 1e-3 && linesE.mi) return;
    look = next; L = GRAPH.sky.looks[next]; E = L.eye; textScaleNow = ts;
    build();
  }

  return {
    entity,
    get look(): SkyLook { return look; },
    get gazePitch(): number { return L.gazePitch; },
    use,
    frame,
    point(t: SkyTarget | null): void { want = t; },
    get pointed(): SkyTarget | null { return want?.kind === 'lex' ? want : shown; },
    get pointK(): number { return want?.kind === 'lex' ? focus : pickK; },
    alphas,
    rawAlphas,
    // (at once, not from the next frame: the uniform array is read at the draw, so a word stepping behind a card never shows for a frame)
    setFolded(slot: number, on: boolean): void { folded[slot] = on ? 1 : 0; uA[slot] = alphas[slot] = on ? 0 : rawAlphas[slot]; },
    get words(): SkyWord[] { return words; },
    get points(): SkyPoint[] { return points; },
    get clusterDeg(): number { return SKY.looks[look]?.radius ?? 5; },
    lexicon: lexE,
    get lexiconLocal() { return lexLocal; },
    get focus(): number { return focus; },
    capFrac,
    debug(): unknown {
      return { look, eye: E, scale: L.scale, textScale: textScaleNow, capFrac, atlas: { w: ATLAS_W, h: ATLAS_H, rows: rowAt },
        slots: { names: NAMES, year: SLOT_YEAR, title: SLOT_TITLE, star: SLOT_STAR, project: SLOT_PROJECT },
        names: L.names, lists: L.lists, title: L.title, yearNames: L.yearNames, lexicon: L.lexicon, project: L.project,
        sourceLines: L.sourceLines, curves: L.curves, projectLines: L.projectLines,
        want, shown, pickK: +pickK.toFixed(3), focus: +focus.toFixed(3),
        dots: GRAPH.sky.drawn.nodes.map((id) => { const n = byId.get(id); return n ? { id, kind: n.kind, year: n.year, label: n.label, at: nodeAt(n) } : null; }).filter(Boolean),
        drawnSet: drawn.size };
    }
  };
}
