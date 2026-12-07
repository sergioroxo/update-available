/**
 * The point-cloud Close — the piece's last image (R1 confirmed; reference:
 * Gephi-style network, Round 2; Round-18 revisions from Sérgio's review;
 * S92 — THE TWO VISUAL TIERS, REINTERP_THE_CLOSE_TREATMENT_2026-08-17.md §3).
 *
 * After "Restart as you are." the room gives way to an interconnected
 * data-mesh constellation, and the piece's own aesthetic law — *the witness
 * side is the sharp side; surveillance is high-definition, life is soft* —
 * is made literal in what it draws:
 *
 *   APPARATUS nodes — one per entry in data/strings/close_network.json (the
 *   instruments, campaigns, curricula, sources the piece is built from) —
 *   render COOL (data/room/cluster.json's own `link` hue — already the
 *   piece's witness-blue: witnessCold, moonlight — no new hue), sharp,
 *   full-opacity, LABELLED, and linked ONLY
 *   to each other in a guaranteed-connected chain plus a few cross-links:
 *   traceable end to end, by construction (never a random maybe).
 *
 *   PERSON nodes — the dense core + scattered satellites, the same
 *   populations the single-tier build always drew — render WARM (the lamp
 *   pool: the warm light winning after all, at network scale), at a capped,
 *   softer opacity, and carry NO label and NO link to anything: not to the
 *   apparatus, not to each other. The system documents people; the piece
 *   refuses to. A player can trace the apparatus end to end and cannot trace
 *   a single person — there is no line to follow, on that side, at all.
 *
 * Backdrop stays NIGHT-BLUE (Round 18: never black — the space must stay
 * readable), never a new hue.
 *
 * Budget: nodes of one tone share ONE merged mesh (tiny cubes — 90°
 * discipline); the apparatus tier is its own single mesh + its own single
 * link mesh; labels are ONE textured quad mesh. Total draw calls = person
 * tone meshes (≤3) + 1 apparatus mesh + 1 apparatus link mesh + 1 label mesh
 * — measured and reported in the session log, not assumed. Round-18 clipping
 * fixes carry forward: links are TRIMMED back to the node surfaces (no lines
 * stabbing through cubes) and any link whose segment would cross the
 * player's clear bubble is rejected. Geometry topology and label atlas are
 * generated once at build (seeded, deterministic); label positions are
 * rewritten in their one dynamic vertex buffer so every quad billboards
 * toward the camera. All scratch storage is preallocated: nothing allocates
 * per frame. Parameters in data/room/cluster.json. ?reinterp=1 only.
 */
import lexStrings from '../../data/strings/lexicon.json';
import * as pc from 'playcanvas';
import clusterData from '../../data/room/cluster.json';
import graphData from '../../data/room/close_graph.json';
import network from '../../data/strings/close_network.json';
import { buildCloseSky, overrideCloseGraph, SLOTS, SLOT_STAR, type CloseSky, type SkyLook, type SkyTarget } from './closeSky';
export type { SkyTarget } from './closeSky';
import closeCard from '../../data/strings/close_restart.json';
import { drawDossier } from '../witness/dossier';
import { ERA1 } from '../desktop/theme/era1';
import { ERA3 } from '../desktop/theme/era3';
import { ERA4 } from '../desktop/theme/era4';
import { px, setFont, FRAME } from '../desktop/theme/chrome';
import { setFaceEra, faceEra, swapFace, type FaceEra, FACES, fontsReady } from '../desktop/theme/fonts';
import { buildCloseCrt, setCrtTextScale, crtTextSizes, type CloseCrt } from './closeCrt';
import { isPhone } from './teachingTv';

const P = clusterData.pointCloud;
/** S358 / H19 — the seat's eye height (app.ts EYE.y): the Close's panels lean to face it */
const PANEL_EYE_Y = 1.16;

/** deterministic LCG so the constellation is the same on every run */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function hex(c: string): pc.Color {
  const n = parseInt(c.slice(1), 16);
  return new pc.Color(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** the Close's sky — an approved night hue at a lowered light level */
export function closeBackdropColor(): pc.Color {
  const c = hex(P.backdrop);
  return new pc.Color(c.r * P.backdropLevel, c.g * P.backdropLevel, c.b * P.backdropLevel);
}

/** one merged mesh of axis-aligned cubes at the given centers — the 4th
 *  component of each entry scales the node (hub nodes render larger) */
/**
 * ⚑ `aspect` MAKES A NODE A SLOT RATHER THAN A CUBE, and that is not decoration.
 * The piece has ONE grammar for *many rooms* — the relocation choreography's
 * building and the E4 finale's cyclorama both draw it as **vertical lit slots in
 * a dark field, rooms seen edge-on** (`REINTERP_THE_BUILDING_2026-08-02.md`).
 * The Close is that same image, and S92 built the two tiers correctly but left
 * every node a uniform cube: it verified that no SECOND visual language had been
 * invented without ever applying the FIRST. A cube field is a generic point
 * cloud; a slot field is this piece's building. Same mesh, same draw call, one
 * axis.
 */
/** a cube's 8 corners (S449: shared with the layout's rewrite, `useLayout`) */
const CUBE_CORNERS = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
];
function cubesMesh(device: pc.GraphicsDevice, centers: number[][], half: number, aspect = 1, keep?: number[]): pc.Mesh {
  const positions: number[] = keep ?? [];
  const indices: number[] = [];
  // 8 corners / 12 tris per cube, flat-shaded by unlit material (no normals needed)
  const C = CUBE_CORNERS;
  const F = [
    [0, 1, 2, 0, 2, 3], [4, 6, 5, 4, 7, 6], [0, 4, 5, 0, 5, 1],
    [3, 2, 6, 3, 6, 7], [0, 3, 7, 0, 7, 4], [1, 5, 6, 1, 6, 2]
  ];
  centers.forEach(([x, y, z, scale], n) => {
    const base = n * 8;
    const h = half * (scale ?? 1);
    const hy = h * aspect; // the slot's height — its width and depth stay square
    for (const [cx, cy, cz] of C) positions.push(x + cx * h, y + cy * hy, z + cz * h);
    for (const face of F) for (const i of face) indices.push(base + i);
  });
  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setIndices(indices);
  mesh.update(pc.PRIMITIVE_TRIANGLES);
  return mesh;
}

export interface PointCloud {
  /** fade the constellation in (the room's own fade-out is the caller's rig). ⚑ S422 — `yawDeg`: the seat's facing, the
   *  bearing the sky's front (the panels' arc, the machine) is laid out on; the panels wait for `showPanels` */
  show(yawDeg?: number): void;
  /** ⚑ S422 (his order, 10 Nov: the messages first, then the panels) — the stars come down first; the panels and Daniel's
   *  machine fade in when this is called (true), after the cards */
  showPanels(on: boolean): void;
  /** the panels are up (they can be aimed at and pressed) */
  readonly panelsShown: boolean;
  /** ⚑ S144: the player's own lines on each era's panel, set as the Close begins */
  setPlayerLines(linesByEra: Record<number, string[]>): void;
  /** ⚑ 2026-09-12: the Close can be LEFT now (Daniel's monitor's era buttons) —
   *  the sky goes on one frame and the ceiling's stickers come back, so a
   *  return to a room finds the room as it was */
  hide(): void;
  readonly visible: boolean;
  /** 0→1 as the ceiling's stars open out into the sky */
  readonly open: number;
  /** ⚑ S449 / S450 — on a screen, the pitch (deg, up) the camera is taken to as the stars come down: the whole sky in the view (the
   *  look's full framing); taken for the look the sky was shown in */
  readonly gazePitch: number;
  /** ⚑ S448b — a jump lands SETTLED: the sky already opened round the seat, with no 14 s descent from the ceiling (the
   *  coordinator's look at S448's landing: 5 s of an empty screen before anything came into view) */
  openNow(): void;
  /**
   * ⚑ S451 (UiB job 43 B2 point 9; his "Yes, build it" to sketch 16) — POINTING REVEALS; IT NEVER SELECTS. What a world-space ray
   * points at in the sky, nearest first: the Lexicon (its star or its title), the title on top, a year name, a star (within
   * `pickDeg` of the ray), a year's cluster (within its radius of the hub); or null. A question only: nothing changes
   */
  pick(p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }, pickDeg: number): SkyTarget | null;
  /** …and shows it (null: the calm sky). While a card is up nothing is shown. Called each frame by the mouse and the headset's ray,
   *  once a tap by a phone */
  point(t: SkyTarget | null): void;
  /** what is pointed now (the last asked; null: the calm sky) */
  readonly pointed: SkyTarget | null;
  update(dt: number): void;
  /** ⚑ S163 / R3-111 — which panel a world-space ray lands on (0..3), or null.
   *  A press on a panel is the way to its sources (the frame's menu). */
  panelAt(p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }, tMax?: number): number | null;
  /** S358 / H19 — the panel a ray meets and WHERE (world), so a headset's ray can end on it */
  panelHit(p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }, tMax?: number): { i: number; at: { x: number; y: number; z: number } } | null;
  /** ⚑ S283 — which panel's SOURCES BUTTON a world-space ray lands on (0..3), or null. Only on the story face (the
   *  button is drawn there). The button opens that era's website (sites/<year>/index.html); a press elsewhere
   *  on the panel still turns it to its in-room dossier. */
  panelSourcesAt(p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }, tMax?: number): number | null;
  /** the era (1..4) of panel `i`, for the site that its Sources button opens */
  panelEraOf(i: number): number;
  /** ⚑ S378 — the index of the computer's panel (Daniel's machine, the fifth in the row), or -1 */
  readonly machinePanel: number;
  /** ⚑ S451 — every corner of the Close's CRT in the world now (case, tube, neck, foot): the arrow's view keeps all of it in
   *  frame (app.ts `goDownToCrt`). Empty while it is not built */
  crtPoints(): { x: number; y: number; z: number }[];
  /** ⚑ S451 — the CRT's case top in the world now (its middle and its normal), or null */
  crtTop(): { c: { x: number; y: number; z: number }; n: { x: number; y: number; z: number } } | null;
  /** ⚑ S378 — where panel `i`'s centre hangs in the world now (the sky drifts), for the gaze conducted to it */
  panelCentre(i: number): { x: number; y: number; z: number } | null;
  /** ⚑ S163 / R3-112 — the drift pauses while the gaze rests on a panel
   *  ("the constellation should travel only when I am not moving… hard to
   *  read"): the caller says each frame whether the eye line is on one. */
  gazeOnPanel(on: boolean): void;
  /** ⚑ S406 / H1 — the headset's hover: ring panel `i` (or, `button` true, its Sources / Open button) while the ray is on
   *  it; null clears it */
  setFocus(i: number | null, button?: boolean): void;
  /** …and holds still for `seconds` after any press */
  holdDrift(seconds: number): void;
  /** ⚑ S449 — the frame's planes in front of the sky (a window open in the headset, and its close note hung over the window's top
   *  edge): each one's quad in the world (centre, right, up, normal, half sizes; the room's own coordinates). The labels the eye sees
   *  behind any of them (± 0.4°) fold while they are there — no word is left cut in half at a window's edge; an empty list gives them
   *  back */
  setNoteShield(qs: { c: V3; r: V3; u: V3; n: V3; hw: number; hh: number }[]): void;
  /** ⚑ S448 — a card of the Close's message is up: the cloud steps back behind it (its labels and links to a third, its
   *  stars to two thirds) and comes forward again when the cards are done.
   *  ⚑ S450e — and every word of the sky (the year names, the Lexicon's title; the names are long gone by then) steps aside while a
   *  card is up, between two cards too; `wordsBackMs` (off only) keeps them aside that much longer, for a card that fades out */
  setCardDim(on: boolean, wordsBackMs?: number): void;
  /** ⚑ S167 — THE CLEAR CORRIDOR (his 2026-09-21: "occlusion errors on the Close").
   *  Everything of the constellation that stands between the eye and Daniel's
   *  machine is in the way of it: labels and stars on that line of sight
   *  collapse, and so does a panel crossing it; the whole sky dims to `dim`.
   *  `null` clears it.
   *  ⚑ S174 / R4-15 — it was a BOX (|x| ≤ hx, zFar…zNear) and it only ever
   *  collapsed LABELS: the stars are merged meshes with one opacity per tone, so
   *  they could only dim, and the far machine stood speckled with them. And the
   *  panels were exempt ("they are the reading"), so the 1997 panel — whose arc
   *  bearing is exactly the machine's, 5 cm behind its glass — hung across the
   *  machine's top in the receipt frame. It is a SIGHT-LINE now: from `eye`,
   *  does this point land on the machine's silhouette in the glass plane? */
  setClearCorridor(c: SightCorridor | null): void;
  /** ⚑ S174 / R4-18 — which label a world-space ray lands on (a label on the
   *  sight-line to the machine is folded away and cannot be pressed), or null */
  labelAt(p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }, tMax?: number): { era: number; text: string } | null;
  /** ⚑ S175 — a press on panel i: its story → its dossier, page by page → its story again */
  pressPanel(i: number): void;
  /** ⚑ S175 — a label pressed: its room's dossier on its room's panel, the label marked.
   *  Era 0 (the project's own documents) has no room: it opens on the panel you face. */
  openDossierFor(era: number, label: string | null): void;
}

/** the machine as seen from the eye: its silhouette in the plane of its glass */
export interface SightCorridor {
  eye: { x: number; y: number; z: number };
  /** the glass plane's z, the silhouette's centre x and half-width, its y range */
  z: number; x: number; hx: number; yLo: number; yHi: number;
  dim: number;
  /** ⚑ S377 / VISUAL_REVIEW #5 — the Restart card is up: the constellation RECEDES — its labels fade, its link lines
   *  go, the stars stay (dimmed by `dim`). The end card is the piece's last image. */
  recede?: boolean;
  /** ⚑ S377 — fold the PANELS off the sight-line too (default true). False while the machine only stands dark in the
   *  sky under the 1997 panel being read: labels, links and stars keep off it, the panel being read stays (unchanged
   *  from before: panels only ever folded once the machine was lit). */
  panels?: boolean;
  /** ⚑ S380 — the silhouette's own frame (world): its centre, right, up and normal (toward the eye). `x`, `hx`, `yLo`,
   *  `yHi` are then measured along right and up from `c`, and `z` along the normal (0 = the glass's plane). */
  frame?: { c: V3; r: V3; u: V3; n: V3 };
}
type V3 = { x: number; y: number; z: number };

export function buildPointCloud(app: pc.Application, viewCamera?: () => pc.Entity): PointCloud {
  const rng = makeRng(19970704);
  const [ox, oy, oz] = P.center as number[];

  /**
   * ⚑ S422 (UiB job 35 Part B; his headset run of 20 Nov, the Close: C-2 "the stars should be down from the ceiling …
   * they should be floating around us so we can read this", C-7 "why are the panels so high and lopsided? … it should be in
   * front of me, on my eye level", C-6 "the stars in front") — THE SKY IS LAID OUT FROM THE EYE NOW. The constellation's
   * centre is the seat's eye (cluster.json `center`), so every direction below is the direction the visitor looks in, and
   * the whole sky comes down from the ceiling to sit round him (the opening's lerp, `applyOpen`, is unchanged: from the
   * stickers' patch at a third of its size to here):
   *   · the four panels in a FRONT ARC at eye height, level, square to him (`eraBearingDeg` left to right: 1997, 2003,
   *     2016, 2026), at `panel.radius`; nothing leans, nothing is behind him;
   *   · Daniel's machine in front of him, below the panels, nearer, like a monitor on a table (`machinePanel`);
   *   · each year's labelled stars in a column above its own panel, at reading distance (`labels.dist`), one star a line,
   *     its label to its right, the chain running straight up the column (so no link crosses a word); the project's own
   *     documents (era 0) in two columns over the front, higher, where the ceiling was;
   *   · the warm stars everywhere else round him, never on a panel, the machine or a label, at any distance (nothing draws
   *     in front of what is read, and nothing shows through it).
   * The S101 layout (the ring of four bearings 90° apart, the clusters beside each panel, the frame's cap overhead) is in
   * 0ee79d30; its numbers are kept in cluster.json `_retiredS422`.
   */
  const D2R = Math.PI / 180;
  /**
   * ⚑ S450 (UiB job 43 Part B2; his 1 Dec: "B is closer, that draws year by year. The lexicon star, needs to be itself a separate star
   * that appears in the middle, that has a separte focus") — THE SKY IS src/room/closeSky.ts NOW: the four years left to right, drawn
   * year by year, his names one at a time, the chain, the Lexicon's own focus — every place and time baked in data/room/close_graph.json
   * `sky`. This file keeps what stands round it: the panels and Daniel's CRT, the warm people (S92: never named, never linked), the
   * opening from the ceiling's stickers, the press and the frame's plates. The S449 ball (its labels, nodes and links, `placeGraph`)
   * is in git at cd74e861; S446's sizes stand (`capDeg`, the screens' floors, the device's own face).
   */
  const LAY = (P as unknown as { labels: { capDeg: number; floorPx: { computer: number; phone: number }; floorMargin: number;
    maxScale: number; font: string; row: number; gap: number } }).labels;
  /** a point at bearing `th` (deg, + to the right of ahead), elevation `ph` (deg, + up), `d` metres from the eye */
  const toward = (th: number, ph: number, d: number): number[] =>
    [d * Math.cos(ph * D2R) * Math.sin(th * D2R), d * Math.sin(ph * D2R), -d * Math.cos(ph * D2R) * Math.cos(th * D2R)];
  /** the direction of a point from the eye, in degrees */
  const bearingOf = (x: number, z: number): number => Math.atan2(x, -z) / D2R;
  const elevOf = (x: number, y: number, z: number): number => Math.atan2(y, Math.hypot(x, z)) / D2R;
  /** the angular rectangles that are read (panels, the machine, every label): nothing else may stand in them */
  type Rect = { th: number; ph: number; hw: number; hh: number };
  const readRects: Rect[] = [];
  const inRead = (x: number, y: number, z: number, pad = 0): boolean => {
    const th = bearingOf(x, z), ph = elevOf(x, y, z);
    for (const r of readRects) {
      let d = th - r.th;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      if (Math.abs(d) <= r.hw + pad && Math.abs(ph - r.ph) <= r.hh + pad) return true;
    }
    return false;
  };

  // ── the panels' and the machine's rectangles (their geometry is built below, from the same numbers) ──
  const panelsDef = ((network as { panels?: { era: number }[] }).panels ?? []).slice(0, 4);
  const bearings = P.eraBearingDeg as number[];
  for (const pn of panelsDef) {
    const th = bearings[pn.era - 1] ?? 0;
    readRects.push({ th, ph: Math.atan2(P.panel.y, P.panel.radius) / D2R,
      hw: Math.atan2(P.panel.w / 2, P.panel.radius) / D2R + 2.5, hh: Math.atan2(P.panel.h / 2, P.panel.radius) / D2R + 2.5 });
  }
  {
    const mp = (P as { machinePanel?: { bearingDeg: number; dist: number; downDeg: number; scale: number } }).machinePanel;
    if (mp) {
      // the CRT's case at its scale: 0.54 × 0.44 m and its foot below (era1.json), seen from `dist`
      const hw = Math.atan2(0.3 * mp.scale, mp.dist) / D2R + 3, hh = Math.atan2(0.32 * mp.scale, mp.dist) / D2R + 3;
      readRects.push({ th: mp.bearingDeg, ph: -mp.downDeg - 2, hw, hh });
    }
  }

  // ── ⚑ S450 — THE SKY: its look (`s1` a headset, `sC` a computer, `sL` an upright phone), and what the people keep off ──
  type LayoutKey = SkyLook;
  let layoutKey: LayoutKey = 's1';
  const SKY_LOOKS = (graphData as unknown as { sky: { looks: Record<LayoutKey, { eye: number[] }> } }).sky.looks;
  const SKY_CFG = (P as unknown as { sky: { looks: Record<LayoutKey, { hubs: number[][]; radius: number; project: number[]; lexicon: number[] }> } }).sky;
  // ── PERSON nodes: soft, warm, unlabelled, unlinked — no names, no stories, no count a player can read off (S92). ⚑ S450 — they fill
  // the dome round and over the head (his sketch B's faint warm field), each drawn once from the seeded sequence as up to 32 places, and
  // set at the first that keeps off every panel, the machine (`inRead`), and the sky's own words, constellations, project dot and Lexicon
  // star in the look's layout (`inSky`, from that look's eye); a dot with no clear place folds. ──
  const personNodes: number[][] = [];
  const personUnit: number[][] = [];
  const PEOPLE = P.coreCount + P.satelliteCount;
  for (let i = 0; i < PEOPLE; i++) {
    const tries: number[] = [];
    for (let k = 0; k < 32; k++) tries.push(rng(), rng(), rng());
    personUnit.push(tries);
    personNodes.push([0, 0, 0, P.personScaleMin + rng() * (P.personScaleMax - P.personScaleMin) * (i < P.coreCount ? 1 : 0.6)]);
  }
  const personScale = personNodes.map((n) => n[3]);
  /** the sky's own places in this look, as angles from its eye: [bearing, elevation, half width, half height] */
  let skyRects: number[][] = [];
  let skyEye = [0, 0, 0];
  const inSky = (x: number, y: number, z: number, pad: number): boolean => {
    const dx = x - skyEye[0], dy = y - skyEye[1], dz = z - skyEye[2];
    const th = Math.atan2(dx, -dz) / D2R, ph = Math.atan2(dy, Math.hypot(dx, dz)) / D2R;
    for (const r of skyRects) {
      let d = th - r[0]; while (d > 180) d -= 360; while (d < -180) d += 360;
      if (Math.abs(d) * Math.cos(ph * D2R) <= r[2] + pad && Math.abs(ph - r[1]) <= r[3] + pad) return true;
    }
    return false;
  };
  /** the sky's words (root space) as the people keep off them */
  let wordQs: { c: V3; r: V3; u: V3; hw: number; hh: number }[] = [];
  const WORD_PAD = 1.2;
  /** does the line from the look's eye to (x, y, z) cross a word's plane inside the word (± WORD_PAD°, ± the dash's own half height)? */
  /** …from the seat's eye, and (on a screen) from where the camera leans in for the Lexicon's focus, so no dash slides onto a word there */
  let wordEyes: number[][] = [];
  const onWord = (x: number, y: number, z: number): boolean => {
    for (const e of wordEyes) if (onWordFrom(e, x, y, z)) return true;
    return false;
  };
  const onWordFrom = (eye: number[], x: number, y: number, z: number): boolean => {
    const ex = eye[0], ey = eye[1], ez = eye[2], dx = x - ex, dy = y - ey, dz = z - ez;
    for (const w of wordQs) {
      const nx = w.r.y * w.u.z - w.r.z * w.u.y, ny = w.r.z * w.u.x - w.r.x * w.u.z, nz = w.r.x * w.u.y - w.r.y * w.u.x;
      const den = dx * nx + dy * ny + dz * nz; if (Math.abs(den) < 1e-9) continue;
      const t = ((w.c.x - ex) * nx + (w.c.y - ey) * ny + (w.c.z - ez) * nz) / den; if (t <= 0) continue;
      const qx = ex + dx * t - w.c.x, qy = ey + dy * t - w.c.y, qz = ez + dz * t - w.c.z;
      const dist = Math.hypot(w.c.x - ex, w.c.y - ey, w.c.z - ez), pad = Math.tan(WORD_PAD * D2R) * dist;
      if (Math.abs(qx * w.r.x + qy * w.r.y + qz * w.r.z) <= w.hw + pad && Math.abs(qx * w.u.x + qy * w.u.y + qz * w.u.z) <= w.hh + pad) return true;
    }
    return false;
  };
  function placePeople(): void {
    skyEye = SKY_LOOKS[layoutKey].eye;
    const cfg = SKY_CFG.looks[layoutKey];
    skyRects = [];
    for (const h of cfg.hubs) skyRects.push([h[0], h[1], cfg.radius + 1.2, cfg.radius + 1.2]);
    skyRects.push([cfg.project[0], cfg.project[1], 1.5, 1.5], [cfg.lexicon[0], cfg.lexicon[1], 3, 3]);
    // ⚑ S450d — and every WORD by its own quad, not an angle round its middle: a long name laid in a screen's camera plane runs a
    //   degree or two off its middle's elevation at its ends (the coordinator found a dash on the "a" of "van den Aardweg"); a dot
    //   whose line from the eye meets a word's plane inside the word, or `WORD_PAD`° round it, takes another place
    //   (the title grows with the Lexicon's focus on a screen while the camera leans in: its box is kept clear with that room, ×1.45)
    wordQs = sky ? sky.words.map((w) => { const k = w.kind === 'title' ? 1.45 : 1; return { c: w.c, r: w.r, u: w.u, hw: w.hw * k, hh: w.hh * k }; }) : [];
    // (⚑ S451 — from the seat's eye only: no camera leans in any more)
    wordEyes = [skyEye];
    for (let i = 0; i < PEOPLE; i++) {
      const u = personUnit[i], n = personNodes[i];
      let put = false;
      for (let k = 0; k < 32 && !put; k++) {
        const th = u[k * 3] * 360 - 180, sph = -0.22 + u[k * 3 + 1] * 1.2, ph = Math.asin(Math.max(-1, Math.min(0.985, sph))) / D2R;
        const p = toward(th, ph, P.coreRadius + (P.outerRadius - P.coreRadius) * (0.6 + 0.4 * u[k * 3 + 2]) + 1.2);
        if (inRead(p[0], p[1], p[2], 1) || inSky(p[0], p[1], p[2], 0.6) || onWord(p[0], p[1], p[2])) continue;
        n[0] = p[0]; n[1] = p[1]; n[2] = p[2]; n[3] = personScale[i]; put = true;
      }
      if (!put) n[3] = 0;
    }
  }
  let sky: CloseSky | null = null;
  const personHalf = P.nodeSize / 2;
  placePeople();
  // ── build: one mesh per warm (person) tone (⚑ S450: the sky's own four meshes are closeSky.ts's) ──
  const root = new pc.Entity('point-cloud');
  /** ⚑ S174 / R4-15 — each star mesh keeps its centres and its full vertex list,
   *  so a star on the sight-line to the machine can be folded to a point and
   *  given back when the line moves off it. One rewrite per CHANGE, not per frame. */
  const starTiers: { mesh: pc.Mesh; centers: number[][]; full: number[]; hidden: Uint8Array; half: number; aspect: number }[] = [];
  const warmMats: pc.StandardMaterial[] = [];
  const tones = P.warm as string[];
  const byTone: number[][][] = tones.map(() => []);
  personNodes.forEach((nPos, i) => {
    // core skews to the first (lamp-pool) tone; satellites vary more
    const t = i < P.coreCount ? (rng() < 0.7 ? 0 : 1) : Math.floor(rng() * tones.length);
    byTone[t].push(nPos);
  });
  tones.forEach((_tone, t) => {
    if (byTone[t].length === 0) return;
    const mat = new pc.StandardMaterial();
    mat.useLighting = false;
    mat.diffuse = new pc.Color(0, 0, 0);
    mat.emissive = new pc.Color(0, 0, 0); // ramped in by update()
    mat.blendType = pc.BLEND_NORMAL;
    mat.opacity = 0;
    mat.depthWrite = false;
    mat.update();
    warmMats.push(mat);
    const full: number[] = [];
    const mesh = cubesMesh(app.graphicsDevice, byTone[t], personHalf, P.personSlotAspect, full);
    starTiers.push({ mesh, centers: byTone[t], full, hidden: new Uint8Array(byTone[t].length), half: personHalf, aspect: P.personSlotAspect });
    const e = new pc.Entity(`cloud-person-${t}`);
    // (⚑ S450d — drawn first, behind every line, dot and word of the sky, and writing no depth: a dash never covers a letter)
    const pmi = new pc.MeshInstance(mesh, mat);
    pmi.calculateSortDistance = () => 40;
    e.addComponent('render', { meshInstances: [pmi] });
    root.addChild(e);
  });

  /**
   * ⚑ S449 / S450 — ANOTHER LAYOUT FOR THIS LOOK: the sky built for it (closeSky.ts `use`, its words sized for `scale`), the people set
   * round it — written into the same people meshes (their vertex counts never change), once, when the look changes; never per frame.
   */
  function useLayout(key: LayoutKey, scale: number): void {
    const changed = key !== layoutKey || !sky;
    layoutKey = key;
    if (!sky) sky = buildCloseSky(app, root);
    sky.use(key, scale);
    // ⚑ S451 — a phone's CRT carries its smaller words ×`machinePanel.phoneTextScale` (the same five parts in the same places)
    const ck = key === 'sL' ? ((P as { machinePanel?: { phoneTextScale?: number } }).machinePanel?.phoneTextScale ?? 1) : 1;
    if (ck !== crtTextK) { crtTextK = ck; setCrtTextScale(ck); crt?.redraw(); }
    if (!changed && peoplePlacedFor === key) return;
    peoplePlacedFor = key;
    placePeople();
    for (const t of starTiers) {
      const pos: number[] = [];
      for (const [x, y, z, sc] of t.centers) {
        const h = t.half * (sc ?? 1), hy = h * t.aspect;
        for (const [cx, cy, cz] of CUBE_CORNERS) pos.push(x + cx * h, y + cy * hy, z + cz * h);
      }
      t.full = pos; t.hidden.fill(0);
      t.mesh.setPositions(pos); t.mesh.update(pc.PRIMITIVE_TRIANGLES);
    }
  }
  let peoplePlacedFor: LayoutKey | '' = '';

  /**
   * ── ⚑ S101 — THE FOUR PANELS. Sérgio, 2026-09-02: *"the 4 panels with the
   * information"*, which is his own 2026-06-29 framing of the finale — *"four
   * panels (one per era) giving the audience the why/how/what of each"* — asked
   * for again, in the place it actually belongs. One panel hangs over each era's
   * arc, at that era's bearing, and it does NOT billboard: the panel is where it
   * is, and you turn to read it.
   *
   * ⚑ THEY ARE THE ONLY PROSE IN THE CLOSE, and they are deliberately flat —
   * what the apparatus DID, in the register the Dossier uses. No feelings, no
   * numbers of people, no title beat: `Your update has failed.` and `Restart as
   * you are.` belong to the update that brought you here and saying them twice
   * would explain the ending.
   *
   * One atlas, one mesh, one draw call, one material — the same treatment the
   * labels get (grayscale emissive × the texture, opacity ramped by the fade).
   * ──
   */
  type Panel = { era: number; years: string; title: string; text: string; status: string; image?: string };
  const panels = ((network as { panels?: Panel[] }).panels ?? []).slice(0, 4);
  const panelMat = new pc.StandardMaterial();
  let panelRedraw: ((linesByEra: Record<number, string[]>) => void) | null = null;
  /** ⚑ S175 — each panel's face: -1 = its room's story, n ≥ 0 = page n of its dossier */
  let panelFace: number[] = [];
  let panelLabel: (string | null)[] = [];
  let panelEra: number[] = [];
  /** the era whose dossier a panel is showing — its own, or 0 (how this was made) */
  let panelShowEra: number[] = [];
  let showPanel: ((i: number) => void) | null = null;
  let pressPanelImpl: ((i: number) => void) | null = null;
  /**
   * ⚑ 2026-09-12 (Phase D): the card carries the era's ROOM now. Sérgio: *"You
   * see the 4 panels around you that have the explanation and image of the
   * Era."* Each cell is the plate on the left (baked by
   * `tools/bake-close-plates.mjs` to `public/assets/close/era{N}.jpg`, drawn
   * into the atlas as it arrives — asset load, not runtime network), one
   * paragraph on the right in a reading face, and the panel's dossier status
   * in the corner. The card is wider for it (`cluster.json` panel.w 2.2 m) and
   * the atlas cell 1536 × 768. The text is set once, at build; the picture is
   * composited in when its bytes arrive and the texture re-uploaded ONCE.
   */
  const CELL_W = 1536;
  const CELL_H = 768;
  /** each panel's frame in the cloud's own space (centre, normal, right, up, half-sizes) — for `panelAt` */
  const panelFrames: { c: pc.Vec3; n: pc.Vec3; r: pc.Vec3; u: pc.Vec3; hw: number; hh: number }[] = [];
  /** S174 / R4-15: the panels' merged mesh, kept rewritable like the stars */
  let panelMesh: pc.Mesh | null = null;
  let panelFull: number[] = [];
  let panelHidden = new Uint8Array(0);
  /** ⚑ Phase 7 (his: "the panels are flashing on and off") — how far each panel is folded, 0 → 1,
   *  eased toward `panelHidden` over PANEL_FOLD_SECONDS instead of popping on the frame it changes */
  let panelK = new Float32Array(0);
  const PANEL_FOLD_SECONDS = 0.7;
  const PLATE = { x: 40, y: 40, w: 600, h: 688 };
  const TEXT_X = PLATE.x + PLATE.w + 48;
  /** S177 / R4-30 — the Sources button's rect in the cell (px), bottom right, on the hint's line */
  const SRC_BTN = { x: CELL_W - 40 - 300, y: CELL_H - 48 - 39, w: 300, h: 78 };
  const TEXT_W = CELL_W - TEXT_X - 44;
  /**
   * ⚑ S378 (UiB job 20 Part A) — THE COMPUTER'S PANEL: Daniel's machine as a fifth panel in the row, between 2026 and
   * 1997 (cluster.json `machinePanel`). A press on it is the app's (it opens the machine's page in the site viewer); it
   * never turns to a dossier.
   * ⚑ S380 (UiB job 21 Part A, his "more retro and Low-poly … just the CRT no desk") — it is no longer a card in the
   * atlas: it is Daniel's CRT itself, a low-poly object standing in the row (src/room/closeCrt.ts), its glass the
   * machine's face. It keeps a FRAME here (index `machineIdx`, the front of its case) so the press, the aim, the gaze
   * conducted to it and the probes ask it exactly as they ask the rooms' panels; it has no cell and no quad.
   */
  type MachineGeo = { bearingDeg: number; scale: number; yawDeg?: number; dist?: number; downDeg?: number; tiltDeg?: number };
  const MP = (P as unknown as { machinePanel?: MachineGeo }).machinePanel;
  const machineIdx = MP && panels.length > 0 ? panels.length : -1;
  const nCells = panels.length + (machineIdx >= 0 ? 1 : 0);
  let crt: CloseCrt | null = null;
  /** ⚑ S451 — the CRT's smaller words' scale now (1, or a phone's `machinePanel.phoneTextScale`) */
  let crtTextK = 1;
  /** a panel's button in its frame's own metres (centre, half-sizes): the rooms' Sources buttons, the machine's Open */
  const btnLocal = (i: number, f: { hw: number; hh: number }): { x: number; y: number; hw: number; hh: number } => {
    if (i === machineIdx && crt) {
      const S = MP?.scale ?? 1, b = crt.button;
      return { x: b.x * S, y: b.y * S, hw: b.hw * S, hh: b.hh * S };
    }
    return {
      x: ((SRC_BTN.x + SRC_BTN.w / 2) / CELL_W - 0.5) * 2 * f.hw, y: (0.5 - (SRC_BTN.y + SRC_BTN.h / 2) / CELL_H) * 2 * f.hh,
      hw: (SRC_BTN.w / CELL_W) * f.hw, hh: (SRC_BTN.h / CELL_H) * f.hh
    };
  };
  // ⚑ S376 (UiB job 19 Part B, VISUAL_REVIEW_2026-11-12 #4) — the piece's own faces (job 18), not the machine's: the
  //   Close's own face (FACES.close, Fixedsys Excelsior) for the title, the paragraph and the small lines.
  //   "Helvetica Neue / monospace" resolved differently on every machine. His ruling on Part A (12 Nov, T71): "the
  //   Close panels' paragraphs in Fixedsys" — so the reading face IS the Close's face; S146's 28 px floor still holds
  //   (the fit below steps the size down only while it stays above it).
  const CLOSE_FACE = FACES.close.family;
  const READING_FACE = CLOSE_FACE;
  const wrap = (c: CanvasRenderingContext2D, text: string, maxW: number): string[] => {
    const out: string[] = [];
    let line = '';
    for (const w of text.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  };
  if (panels.length > 0) {
    let ptexRef: pc.Texture | null = null;
    const pcan = document.createElement('canvas');
    pcan.width = CELL_W;
    pcan.height = CELL_H * panels.length;   // S380: the computer is a CRT now, not a cell (S378 gave it the last one)
    const pc2 = pcan.getContext('2d');
    if (pc2) {
      pc2.clearRect(0, 0, pcan.width, pcan.height);
      pc2.textBaseline = 'middle';
      /**
       * ⚑ S144 — THE TEXT COLUMN IS REDRAWABLE, because at the Close it carries
       * YOUR OWN LINES: under each era's paragraph, two or three of the entries
       * the player actually filed in that room (THE_RECORD_PLAN §3E). Every
       * player reads a different Close. `drawText` is called once now with no
       * lines, and again from `setPlayerLines` when the Close begins.
       */
      const drawText = (panel: Panel, i: number, mine: string[]): void => {
        const y0 = i * CELL_H;
        // the plate: the sky's own colour, thickened — a card, not a window
        pc2.clearRect(TEXT_X - 24, y0 + 14, CELL_W - (TEXT_X - 24), CELL_H - 22);
        pc2.globalAlpha = 0.9;
        pc2.fillStyle = P.backdrop;
        pc2.fillRect(TEXT_X - 24, y0 + 14, CELL_W - (TEXT_X - 24), CELL_H - 22);
        pc2.globalAlpha = 1;
        pc2.font = `54px ${CLOSE_FACE}`;
        pc2.fillStyle = P.labelColor;
        pc2.fillText(`${panel.years}  ·  ${panel.title}`, TEXT_X, y0 + 96);
        // ⚑ the paragraph FITS its column (2026-09-13, Sérgio: "the text on top of
        //   the speculative"): the size steps down until the rows clear the stamp —
        //   and, at the Close, the player's own lines under it
        // ⚑ S146 — the paragraph keeps 28 px (≈19 headset px at 3.05 m, measured
        //   by tools/quest-e4.mjs) before the player's own lines take space:
        //   the 2026 panel with three lines fell to 26 px. The lines yield first —
        //   three, then two, then one — and only then does the paragraph shrink.
        const TOP = 168;
        const fit = (n: number): { size: number; rows: string[] } => {
          const bottom = CELL_H - 96 - (n ? 34 + n * 30 : 0);
          let size = 34; let rows: string[] = [];
          for (; size >= 22; size -= 2) {
            pc2.font = `${size}px ${READING_FACE}`;
            rows = wrap(pc2, panel.text, TEXT_W);
            if (TOP + rows.length * Math.round(size * 1.3) <= bottom) break;
          }
          return { size, rows };
        };
        let lines = mine;
        let best = fit(lines.length);
        while (best.size < 28 && lines.length > 1) { lines = lines.slice(0, lines.length - 1); best = fit(lines.length); }
        const { size, rows } = best;
        const lineH = Math.round(size * 1.3);
        // ⚑ S145 — the size the fit landed on, published for tools/quest-e4.mjs:
        //   at 3.05 m a 22 px line is ~15 headset px, the floor of legibility
        (window as unknown as { __closePanelSizes: Record<number, { size: number; rows: number; mine: number }> }).__closePanelSizes ??= {};
        (window as unknown as { __closePanelSizes: Record<number, { size: number; rows: number; mine: number }> }).__closePanelSizes[i] = { size, rows: rows.length, mine: lines.length };
        pc2.fillStyle = (P.warm as string[])[2];
        rows.forEach((row, li) => pc2.fillText(row, TEXT_X, y0 + TOP + li * lineH));
        if (lines.length) {
          // your file, in this room: the record's own cold lines, in the web's blue
          // ⚑ S150 — `y0 +`: without it every era's lines were drawn into the FIRST
          //   cell, so the 1997 panel carried 2026's lines twice over and the
          //   others carried none (Sérgio's Close frame, 09-17; OPEN_ITEMS R3-114)
          let my = y0 + TOP + rows.length * lineH + 30;
          pc2.font = `22px ${CLOSE_FACE}`;
          pc2.fillStyle = P.link;
          pc2.fillText(P.panelMineLabel, TEXT_X, my);
          my += 30;
          pc2.font = `24px ${READING_FACE}`;
          pc2.fillStyle = P.labelColor;
          for (const m of lines) { pc2.fillText('· ' + wrap(pc2, m, TEXT_W - 30)[0], TEXT_X, my); my += 30; }
        }
        // ⚑ S163 / R3-111 — no stamp on the panel (Sérgio: "don't want the
        //   'documentary' label"): the status and the sources are the FRAME's to
        //   show — the menu's "The Close's panels — sources", reached by a press
        //   on the panel itself (`panelAt`). The panel says what happened; the
        //   frame says how well it is documented.
      };
      const plates: (HTMLImageElement | null)[] = panels.map(() => null);
      const lastLines: string[][] = panels.map(() => []);
      const drawPlate = (i: number): void => {
        const img = plates[i];
        if (!img) return;
        const y0 = i * CELL_H;
        // cover-fit the picture into its well
        const sc = Math.max(PLATE.w / img.width, PLATE.h / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        pc2.save();
        pc2.beginPath();
        pc2.rect(PLATE.x, y0 + PLATE.y, PLATE.w, PLATE.h);
        pc2.clip();
        pc2.drawImage(img, PLATE.x + (PLATE.w - dw) / 2, y0 + PLATE.y + (PLATE.h - dh) / 2, dw, dh);
        pc2.restore();
      };
      /** the room's face: the plate, the paragraph, your lines — and one frame-voice line under them */
      const drawStoryCell = (panel: Panel, i: number): void => {
        const y0 = i * CELL_H;
        pc2.clearRect(0, y0, CELL_W, CELL_H);
        pc2.globalAlpha = 0.9;
        pc2.fillStyle = P.backdrop;
        pc2.fillRect(0, y0 + 8, CELL_W, CELL_H - 16);
        pc2.globalAlpha = 1;
        // one rule along the top, in the web's own blue
        pc2.fillStyle = P.link;
        pc2.fillRect(0, y0 + 8, CELL_W, 5);
        // where the picture goes: a dark well until it arrives
        pc2.fillStyle = P.backdrop;
        pc2.fillRect(PLATE.x, y0 + PLATE.y, PLATE.w, PLATE.h);
        drawPlate(i);
        drawText(panel, i, lastLines[i]);
        // ⚑ S175: the way in to its sources, said once, small, in the web's blue
        // ⚑ S376 (job 19 B, VISUAL_REVIEW #4) — wrapped into the space LEFT of the Sources button, beside it on its
        //   centre line: drawn on one line it ran under the button and every panel read "…on this panel to ope"
        pc2.font = `24px ${CLOSE_FACE}`;
        pc2.fillStyle = P.link;
        pc2.textBaseline = 'middle';
        {
          const hintW = SRC_BTN.x - TEXT_X - 28;
          const rows = wrap(pc2, closeCard.source.panelHint, hintW);
          const lh = 30, mid = y0 + SRC_BTN.y + SRC_BTN.h / 2;
          rows.forEach((row, li) => pc2.fillText(row, TEXT_X, Math.round(mid + (li - (rows.length - 1) / 2) * lh)));
        }
        drawSourcesButton(panel.era, y0);
      };
      /**
       * ⚑ S177 / R4-30 — THE SOURCES BUTTON, in the room's own OS (his D3, 2026-09-26:
       * "yes" to a real button, the whole panel still pressable). A press anywhere on
       * the panel still turns it (the headset's wand needs no aim); the button is what
       * a visitor LOOKS for. 1997 a grey bevel, 2003 Restorify's blue, 2016 a glass
       * pill, 2026 a dark chip — drawn at ×3, the 1997 desktop's own pixel scale, like
       * the dossier behind it. Its rect is published (`__closePanels`) so the walk can
       * aim a real press at it: the affordance is the target.
       */
      const drawSourcesButton = (era: number, y0: number): void => {
        const S = 3, W = SRC_BTN.w / S, H = SRC_BTN.h / S;
        const was = faceEra();
        setFaceEra(`e${Math.min(4, Math.max(1, era))}` as FaceEra);
        const wasFace = swapFace('mono');   // ⚑ S458: the Close keeps 1997 and 2003's typewriter face on its buttons
        pc2.save();
        pc2.translate(SRC_BTN.x, y0 + SRC_BTN.y);
        pc2.scale(S, S);
        let ink: string = ERA1.black;
        if (era === 1) {
          px(pc2, 0, 0, W, H, ERA1.black);                  // the outer shadow line, bottom-right
          px(pc2, 0, 0, W - 1, H - 1, ERA1.white);
          px(pc2, 1, 1, W - 2, H - 2, ERA1.greyDark);
          px(pc2, 1, 1, W - 3, H - 3, ERA1.silver);
          px(pc2, 2, 2, W - 4, H - 4, ERA1.beige);
        } else if (era === 2) {
          px(pc2, 1, 0, W - 2, H, ERA1.navy);               // corners cut: Restorify's rounded blue
          px(pc2, 0, 1, W, H - 2, ERA1.navy);
          px(pc2, 1, 1, W - 2, H - 2, ERA1.titleBlue);
          px(pc2, 2, 1, W - 4, 1, ERA1.white);
          ink = ERA1.white;
        } else if (era === 3) {
          for (let y = 0; y < H; y++) {                    // the pill: 3 px of curve each end
            const cut = y < 3 ? 3 - y : y > H - 4 ? y - (H - 4) : 0;
            px(pc2, cut, y, W - 2 * cut, 1, y === 0 || y === H - 1 ? ERA3.glassEdge : y < H / 2 ? ERA3.glassHi : ERA3.glass);
          }
          px(pc2, 0, 3, 1, H - 6, ERA3.glassEdge); px(pc2, W - 1, 3, 1, H - 6, ERA3.glassEdge);
          ink = ERA3.titleText;
        } else {
          px(pc2, 0, 0, W, H, ERA4.chipEdge);
          px(pc2, 1, 1, W - 2, H - 2, ERA4.chip);
          ink = ERA4.chipText;
        }
        // ⚑ S365 (job 14 C2): 11 → 15 logical px (45 px in the cell): at 3 m in the headset the label was ~9 px high, under
        //   the floor of legibility; the button's rect is unchanged (the paragraph's bottom edge sits just above it)
        setFont(pc2, 15);
        pc2.fillStyle = ink;
        pc2.textBaseline = 'middle';
        const label = closeCard.source.panelButton;
        const tw = pc2.measureText(label).width;
        pc2.fillText(label, Math.round((W - tw) / 2), Math.round(H / 2));
        pc2.restore();
        pc2.textBaseline = 'middle';
        setFaceEra(was); swapFace(wasFace);
      };
      /**
       * ⚑ S175 — THE ROOM'S DOSSIER, ON ITS OWN PANEL. Sérgio: "the sources open
       * need to be on the 4 panels that make the Close — it is nuisance to go back
       * and forth. Instead of the computer." A press on a panel turns it to its
       * room's dossier, drawn in that room's own OS (witness/dossier.ts), page by
       * page; the last page's press turns it back to the room. Drawn at ×3 into
       * the cell — 512 × 256 logical, the 1997 desktop's own pixel scale.
       */
      const drawDossierCell = (i: number): void => {
        const y0 = i * CELL_H;
        pc2.save();
        pc2.clearRect(0, y0, CELL_W, CELL_H);
        pc2.beginPath();
        pc2.rect(0, y0, CELL_W, CELL_H);
        pc2.clip();
        pc2.translate(0, y0);
        pc2.scale(CELL_W / 512, CELL_H / 256);
        const r = drawDossier(pc2, 512, 256, panelShowEra[i], panelLabel[i], panelFace[i], (pg, n) =>
          pg + 1 < n ? closeCard.source.panelNext.replace('{p}', String(pg + 1)).replace('{n}', String(n))
            : closeCard.source.panelBack);
        pc2.restore();
        panelFace[i] = r.page;
        dossierPages[i] = r.pages;
      };
      const dossierPages: number[] = panels.map(() => 1);
      panelFace = panels.map(() => -1);
      panelLabel = panels.map(() => null);
      panelEra = panels.map((pn) => pn.era);
      panelShowEra = panels.map((pn) => pn.era);
      // ⚑ S378 — the computer's panel: never a dossier; era -1 (it is no room). S380: its face is the CRT's glass
      if (machineIdx >= 0) { dossierPages.push(1); panelFace.push(-1); panelLabel.push(null); panelEra.push(-1); panelShowEra.push(-1); }
      panels.forEach((panel, i) => drawStoryCell(panel, i));
      // ⚑ S376 — the faces are vendored files: if the cloud is built before they have loaded, the cells are drawn
      //   again once they have (the S373 law: a canvas keeps the pixels of the face it first drew)
      void fontsReady().then(() => {
        panels.forEach((panel, i) => { if (panelFace[i] < 0) drawStoryCell(panel, i); });
        crt?.redraw();
        ptexRef?.upload();
      });
      showPanel = (i: number): void => {
        if (i === machineIdx) return;   // S380: the CRT's glass is drawn by the CRT
        if (panelFace[i] < 0) drawStoryCell(panels[i], i);
        else drawDossierCell(i);
        ptex.upload();
      };
      pressPanelImpl = (i: number): void => {
        if (i === machineIdx) return;   // S378: the machine's panel is the app's (its page), never a dossier
        if (panelFace[i] < 0) { panelFace[i] = 0; panelLabel[i] = null; panelShowEra[i] = panelEra[i]; }
        else if (panelFace[i] + 1 >= dossierPages[i]) { panelFace[i] = -1; panelShowEra[i] = panelEra[i]; panelLabel[i] = null; }
        else panelFace[i] += 1;
        showPanel?.(i);
      };
      panelRedraw = (linesByEra) => {
        panels.forEach((panel, i) => {
          lastLines[i] = linesByEra[panel.era] ?? [];
          if (panelFace[i] < 0) drawStoryCell(panel, i);
        });
        ptex.upload();
      };
      const ptex = new pc.Texture(app.graphicsDevice, {
        width: pcan.width, height: pcan.height, format: pc.PIXELFORMAT_RGBA8, mipmaps: false,
        minFilter: pc.FILTER_LINEAR, magFilter: pc.FILTER_LINEAR,
        addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE
      });
      ptex.setSource(pcan);
      ptexRef = ptex;
      // the room plates, composited in as they load — one re-upload each
      panels.forEach((panel, i) => {
        if (!panel.image) return;
        const img = new Image();
        img.onload = (): void => {
          plates[i] = img;
          if (panelFace[i] < 0) { drawPlate(i); ptex.upload(); }
        };
        img.src = panel.image;
      });
      panelMat.useLighting = false;
      panelMat.diffuse = new pc.Color(0, 0, 0);
      panelMat.emissive = new pc.Color(0, 0, 0);
      panelMat.emissiveMap = ptex;
      panelMat.opacityMap = ptex;
      panelMat.blendType = pc.BLEND_NORMAL;
      panelMat.opacity = 0;
      panelMat.cull = pc.CULLFACE_NONE;
      panelMat.depthWrite = false;
      panelMat.update();

      const pp: number[] = [];
      const puv: number[] = [];
      const pidx: number[] = [];
      const pUp = new pc.Vec3(0, 1, 0);
      const pN = new pc.Vec3();
      const pR = new pc.Vec3();
      const pU = new pc.Vec3();
      panels.forEach((panel, i) => {
        const bearing = ((P.eraBearingDeg as number[])[panel.era - 1] ?? 0) * Math.PI / 180;
        const cx = P.panel.radius * Math.sin(bearing);
        const cz = -P.panel.radius * Math.cos(bearing);
        const cy = P.panel.y;
        // ⚑ S358 / H19 (his headset, 10 Nov: "the text on the top is not facing down, so I cannot read it" — "2003 ·
        //   AUDIT" tilted and cut off) — each card hangs ~0.75 m above the eye at 3 m and stood upright, so from the seat
        //   it was seen from below, its title row foreshortened at the top of the view. It now faces the EYE (the seat,
        //   app.ts EYE y 1.16, in the cloud's own space): leaned toward him by ~14°, still level left to right.
        // ⚑ S422 (C-7, his 20 Nov: "too high and lopsided … in front of me, on my eye level") — the cloud's centre is the eye
        //   and the panels hang at its height (`panel.y` 0), so the normal is level: nothing leans
        pN.set(-cx, PANEL_EYE_Y - (P.center as number[])[1] - cy, -cz).normalize();
        pR.cross(pUp, pN);
        if (pR.length() < 1e-3) pR.set(1, 0, 0); else pR.normalize();
        pU.cross(pN, pR).normalize();
        const hw = P.panel.w / 2;
        const hh = P.panel.h / 2;
        panelFrames[i] = { c: new pc.Vec3(cx, cy, cz), n: pN.clone(), r: pR.clone(), u: pU.clone(), hw, hh };
        const base = i * 4;
        for (const [ux, uy] of [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]]) {
          pp.push(cx + pR.x * ux + pU.x * uy, cy + pR.y * ux + pU.y * uy, cz + pR.z * ux + pU.z * uy);
        }
        const v0 = (i * CELL_H) / pcan.height;
        const v1 = ((i + 1) * CELL_H) / pcan.height;
        puv.push(0, v0, 1, v0, 1, v1, 0, v1);
        pidx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
      // ⚑ S378 — the computer's panel: the same row (radius, height, the lean to the eye), its own bearing.
      // ⚑ S380 — Daniel's CRT stands there, its glass's centre on the row's centre line, leaning to the eye like the
      //   panels (its +Z is the panel's normal), at ×scale (cluster.json): its case's front is as tall as a panel.
      //   Its frame is the case's front, so a press anywhere on the machine's face is a press on it.
      if (machineIdx >= 0 && MP) {
        const i = machineIdx;
        // ⚑ S422 (C-7) — in front of him, below the panels and nearer, like a monitor on a table: its glass's centre `dist`
        //   from the eye, `downDeg` under the eye line, square to him and upright (`yawDeg` 0: his "lopsided" was the
        //   S380 turn as much as the height). Until S422 it stood in the ring at 315°, `panel.radius` out, at the row's height.
        const bearing = MP.bearingDeg * Math.PI / 180, down = (MP.downDeg ?? 0) * Math.PI / 180, dist = MP.dist ?? P.panel.radius;
        const cx = dist * Math.cos(down) * Math.sin(bearing);
        const cz = -dist * Math.cos(down) * Math.cos(bearing);
        const cy = -dist * Math.sin(down);
        pN.set(-cx, 0, -cz).normalize();
        pR.cross(pUp, pN);
        if (pR.length() < 1e-3) pR.set(1, 0, 0); else pR.normalize();
        pU.cross(pN, pR).normalize();
        // ⚑ turned a little on its own upright (cluster.json `yawDeg`): dead ahead the eye only ever meets a CRT's front,
        //   and a front alone reads as a cut-out (S174 / R4-14's lesson, when the far machine was moved off the axis);
        //   turned, one side shows, and with it the tube's depth. The frame turns with it (the press is its face's).
        const yaw = (MP.yawDeg ?? 0) * Math.PI / 180;
        if (yaw) {
          const cs = Math.cos(yaw), sn = Math.sin(yaw);
          const nx = pN.x * cs + pR.x * sn, ny = pN.y * cs + pR.y * sn, nz = pN.z * cs + pR.z * sn;
          pR.set(pR.x * cs - pN.x * sn, pR.y * cs - pN.y * sn, pR.z * cs - pN.z * sn).normalize();
          pN.set(nx, ny, nz).normalize();
        }
        crt = buildCloseCrt(app, undefined, { tiltDeg: MP.tiltDeg ?? 0 });
        const S = MP.scale;
        const basis = new pc.Mat4();
        const d = basis.data;
        d[0] = pR.x; d[1] = pR.y; d[2] = pR.z;
        d[4] = pU.x; d[5] = pU.y; d[6] = pU.z;
        d[8] = pN.x; d[9] = pN.y; d[10] = pN.z;
        crt.entity.setLocalPosition(cx, cy, cz);
        crt.entity.setLocalRotation(new pc.Quat().setFromMat4(basis));
        crt.entity.setLocalScale(S, S, S);
        crt.setFade(0);
        root.addChild(crt.entity);
        // ⚑ S451 — the press, the hover and the sight-line follow the glass as it leans (closeCrt.ts `glassFrame`)
        const gn = crt.glassFrame.n, gu = crt.glassFrame.u;
        const fN = new pc.Vec3(pR.x * gn[0] + pU.x * gn[1] + pN.x * gn[2], pR.y * gn[0] + pU.y * gn[1] + pN.y * gn[2], pR.z * gn[0] + pU.z * gn[1] + pN.z * gn[2]).normalize();
        const fU = new pc.Vec3(pR.x * gu[0] + pU.x * gu[1] + pN.x * gu[2], pR.y * gu[0] + pU.y * gu[1] + pN.y * gu[2], pR.z * gu[0] + pU.z * gu[1] + pN.z * gu[2]).normalize();
        const fz = crt.front.z * S;
        panelFrames[i] = { c: new pc.Vec3(cx + fN.x * fz, cy + fN.y * fz, cz + fN.z * fz), n: fN, r: pR.clone(), u: fU,
          hw: crt.front.hw * S, hh: crt.front.hh * S };
      }
      const pmesh = new pc.Mesh(app.graphicsDevice);
      panelMesh = pmesh;
      panelFull = pp.slice();
      panelHidden = new Uint8Array(nCells);
      panelK = new Float32Array(nCells);
      pmesh.setPositions(pp);
      pmesh.setUvs(0, puv);
      pmesh.setIndices(pidx);
      pmesh.update(pc.PRIMITIVE_TRIANGLES);
      const pent = new pc.Entity('cloud-panels');
      pent.addComponent('render', { meshInstances: [new pc.MeshInstance(pmesh, panelMat)] });
      root.addChild(pent);
    }
  }

  root.enabled = false;
  root.setLocalPosition(ox, oy, oz);
  app.root.addChild(root);
  // ⚑ W1-G2 / S450 review aid (read-only): the sky's words where they hang in the world now (the names, the year names, the Lexicon's title),
  //   each with its alpha (a name shows only in its turn) — the probes' handle, and what a real press may aim at
  (window as unknown as { __closeLabels: () => unknown }).__closeLabels = () => {
    if (!sky) return [];
    const M = root.getWorldTransform(), sc = root.getLocalScale().x, w = new pc.Vec3(), v = new pc.Vec3();
    const lexM = sky.lexicon.getWorldTransform();
    return sky.words.map((q) => {
      const isTitle = q.kind === 'title';
      let c: pc.Vec3, r: pc.Vec3, u: pc.Vec3, s = sc;
      if (isTitle) {
        const L = sky!.lexiconLocal.title;
        c = lexM.transformPoint(new pc.Vec3(L.x, L.y, 0)); r = lexM.transformVector(new pc.Vec3(1, 0, 0)); u = lexM.transformVector(new pc.Vec3(0, 1, 0));
        s = r.length(); r.normalize(); u.normalize();
      } else {
        c = M.transformPoint(w.set(q.c.x, q.c.y, q.c.z)).clone(); r = M.transformVector(v.set(q.r.x, q.r.y, q.r.z)).clone().normalize(); u = M.transformVector(v.set(q.u.x, q.u.y, q.u.z)).clone().normalize();
      }
      const hw = isTitle ? sky!.lexiconLocal.title.hw * s : q.hw * sc, hh = isTitle ? sky!.lexiconLocal.title.hh * s : q.hh * sc;
      const alpha = sky!.alphas[q.slot];
      return { i: q.slot, kind: q.kind, era: q.era, text: q.text, x: c.x, y: c.y, z: c.z, w: hw * 2, hw, hh, rows: q.rows,
        // (a word not showing — a name out of its turn — is reported folded, as a word behind a plate is: there is nothing to read)
        folded: wordFolded[q.slot] === 1 || alpha <= 0.01, alpha: +alpha.toFixed(3), shown: alpha > 0.01, receded: recedeK,
        up: { x: u.x, y: u.y, z: u.z }, right: { x: r.x, y: r.y, z: r.z }, scale: labelScale, capFrac: sky!.capFrac, capDeg: q.capDeg };
    });
  };
  // ⚑ S449 / S450 review aid (read-only): the sky as built and as it stands now — its look, what is pointed, every drawn dot (world),
  //   the people (they carry no line)
  (window as unknown as { __closeBall: () => unknown }).__closeBall = () => {
    const M = root.getWorldTransform(), w = new pc.Vec3();
    const at = (q: number[]): { x: number; y: number; z: number } => { M.transformPoint(w.set(q[0], q[1], q[2]), w); return { x: w.x, y: w.y, z: w.z }; };
    const shown = personNodes.filter((q) => (q[3] ?? 1) > 0);
    return {
      layout: layoutKey, gazePitch: sky?.gazePitch ?? 0, pointed: sky?.pointed ?? null,
      // (the drawn dots, as S449's probe asked them of the ball: where each hangs and its kind)
      nodes: ((sky?.debug() as { dots?: { kind: string; at?: number[] }[] } | undefined)?.dots ?? []).filter((d) => d.at).map((d) => {
        const a = d.at as number[], th = a[0] * D2R, ph = a[1] * D2R;
        return { ...at([a[2] * Math.cos(ph) * Math.sin(th), a[2] * Math.sin(ph), -a[2] * Math.cos(ph) * Math.cos(th)]), kind: d.kind };
      }),
      people: shown.map((q) => at(q)),
      counts: { people: shown.length, peopleFolded: personNodes.length - shown.length, peopleLinks: 0 }
    };
  };
  (window as unknown as { __closeSky: () => unknown }).__closeSky = () => {
    if (!sky) return null;
    const M = root.getWorldTransform();
    return { ...(sky.debug() as object), pointed: sky.pointed, pointK: +sky.pointK.toFixed(3), focus: sky.focus, alphas: Array.from(sky.alphas), root: Array.from(M.data),
      lexiconEntity: { world: Array.from(sky.lexicon.getWorldTransform().data), local: sky.lexiconLocal } };
  };
  // ⚑ S451 review aid (read-only): the Close CRT's glass now — its four corners (world) and its words' face and sizes, so a probe can
  //   say how tall its capitals stand on the screen
  (window as unknown as { __closeCrtGlass: () => unknown }).__closeCrtGlass = () => {
    const g = root.findByName('close-crt-glass');
    if (!(g instanceof pc.Entity)) return null;
    const m = g.getWorldTransform().data;
    const at = (u: number, v: number): number[] => [m[12] + u * m[0] + v * m[8], m[13] + u * m[1] + v * m[9], m[14] + u * m[2] + v * m[10]];
    return { corners: [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)], ...crtTextSizes(),
      buttonPx: crt?.buttonPx ?? null, fit: crt?.fit ?? null, tiltDeg: MP?.tiltDeg ?? 0,
      top: crt ? (() => { const W = crt.entity.getWorldTransform(), c = new pc.Vec3(...crt.caseTop.c), n = new pc.Vec3(...crt.caseTop.n);
        W.transformPoint(c, c); W.transformVector(n, n).normalize(); return { c: [c.x, c.y, c.z], n: [n.x, n.y, n.z] }; })() : null,
      points: crt ? (() => { const W = crt.entity.getWorldTransform(), v = new pc.Vec3(); return crt.points.map((q) => { W.transformPoint(v.set(q[0], q[1], q[2]), v); return [v.x, v.y, v.z]; }); })() : [] };
  };
  // ⚑ S451 review aid (read-only): what pointing can land on, in the world now — each star and hub, the title on top, the Lexicon's
  //   star — so a probe aims a REAL pointer (a mouse, a controller's ray, a finger) at it; and what is pointed
  (window as unknown as { __closeTargets: () => unknown }).__closeTargets = () => {
    if (!sky) return null;
    const M = root.getWorldTransform(), w = new pc.Vec3();
    const W = (p: V3): V3 => { M.transformPoint(w.set(p.x, p.y, p.z), w); return { x: w.x, y: w.y, z: w.z }; };
    const lm = sky.lexicon.getWorldTransform().data;
    const title = sky.words.find((q) => q.kind === 'project');
    return {
      points: sky.points.map((q) => ({ kind: q.kind, year: q.year, node: q.node, slot: q.slot, chain: q.chain, at: W(q.p) })),
      title: title ? W(title.c) : null,
      lexicon: { x: lm[12], y: lm[13], z: lm[14] },
      pointed: sky.pointed, pointK: +sky.pointK.toFixed(3), focus: +sky.focus.toFixed(3)
    };
  };
  // ⚑ S450 — ?debug=1 only: another baked sky for a probe's preview (his call on the left-out names), never the
  //   default — the sky is built anew from it, and the people set round it
  if (new URLSearchParams(location.search).get('debug') === '1') (window as unknown as { __closeSkyOverride: (g: unknown) => void }).__closeSkyOverride = (g: unknown) => {
    overrideCloseGraph(g);
    if (sky) { sky.entity.destroy(); sky = null; }
    peoplePlacedFor = '';
    useLayout(layoutKey, labelScale);
  };
  // ⚑ S448 review aid (read-only): how far the cloud has stepped back for a card, and the labels' opacity now
  Object.defineProperty(window, '__closeCloudDim', { configurable: true, get: () => ({ cardK: +cardK.toFixed(3), focus: +(sky?.focus ?? 0).toFixed(3), level: +skyLevel.toFixed(3), people: +(warmMats[0]?.opacity ?? 0).toFixed(3) }) });
  // ⚑ S175 review aid (read-only, like __closePanelSizes): where each panel hangs
  //   in the world right now, and what it shows — so a probe can aim a REAL press
  (window as unknown as { __closePanels: () => unknown }).__closePanels = () => {
    const M = root.getWorldTransform();
    return panelFrames.map((f, i) => {
      const w = M.transformPoint(new pc.Vec3(f.c.x, f.c.y, f.c.z));
      // S177: and where its Sources button is, on the story face — a real press can aim at it (S378: the machine's Open)
      const { x: bx, y: by } = btnLocal(i, f);   // S380: the machine's Open on its CRT's glass
      const b = M.transformPoint(new pc.Vec3(f.c.x + f.r.x * bx + f.u.x * by, f.c.y + f.r.y * bx + f.u.y * by, f.c.z + f.r.z * bx + f.u.z * by));
      return { i, era: panelEra[i], machine: i === machineIdx, face: panelFace[i], hidden: panelHidden[i] === 1, x: w.x, y: w.y, z: w.z,
        hw: f.hw * root.getLocalScale().x, hh: f.hh * root.getLocalScale().x,
        // S398 (job 29 A4): its four corners in the world, so a probe can say whether the whole panel is in the frame
        corners: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => { const q = M.transformPoint(new pc.Vec3(
          f.c.x + f.r.x * f.hw * sx + f.u.x * f.hh * sy, f.c.y + f.r.y * f.hw * sx + f.u.y * f.hh * sy, f.c.z + f.r.z * f.hw * sx + f.u.z * f.hh * sy)); return [q.x, q.y, q.z]; }),
        button: panelFace[i] < 0 ? { x: b.x, y: b.y, z: b.z } : null };
    });
  };

  /**
   * ── ⚑ S101 — THE STARS ON THE CEILING, and they are a real object in the
   * room, not an effect at the ending. Glow-in-the-dark star stickers over the
   * seat: the reference Sérgio's own constellation brief names, up there for the
   * whole piece, unlabelled, never pointed at, and warm — they belong to the
   * person tier, because somebody put them up.
   *
   * At the Close the constellation opens out of exactly this patch (see
   * `update` below) and these fade as it goes. Nothing is swapped and nothing is
   * spawned: the stars a child stuck to a ceiling in 1997 are the shape the
   * network of everything that was done to people is drawn in. ONE merged mesh,
   * one draw call, in every era.
   * ──
   */
  const CEIL = P.ceiling;
  const ceilingStars: number[][] = [];
  for (let i = 0; i < CEIL.count; i++) {
    const th = rng() * Math.PI * 2;
    const rr = CEIL.radius * Math.sqrt(rng());
    ceilingStars.push([rr * Math.cos(th), (rng() - 0.5) * 0.012, rr * Math.sin(th), 0.6 + rng() * 0.8]);
  }
  const ceilingMat = new pc.StandardMaterial();
  ceilingMat.useLighting = false;
  ceilingMat.diffuse = new pc.Color(0, 0, 0);
  const ceilingHue = hex((P.warm as string[])[0]);
  // ⚑ over 1: a sticker that has been charging all day, not a brown chip
  ceilingMat.emissive = new pc.Color(ceilingHue.r * 1.25, ceilingHue.g * 1.25, ceilingHue.b * 1.15);
  ceilingMat.blendType = pc.BLEND_NORMAL;
  ceilingMat.opacity = CEIL.opacity;
  ceilingMat.depthWrite = false;
  ceilingMat.update();
  const ceilingEnt = new pc.Entity('close-ceiling-stars');
  ceilingEnt.addComponent('render', {
    meshInstances: [new pc.MeshInstance(
      cubesMesh(app.graphicsDevice, ceilingStars, CEIL.size / 2, 0.35), ceilingMat
    )]
  });
  const anchor = P.ceilingAnchor as number[];
  ceilingEnt.setLocalPosition(anchor[0], anchor[1], anchor[2]);
  app.root.addChild(ceilingEnt);

  /**
   * ⚑ S446 — THE LABELS' SCALE FOR THIS LOOK (1 = capitals `capDeg`): in a headset 1; on a screen as large as the look's floor needs
   * at the view's centre (CSS px per degree from the camera's own view: a 1280 × 720 window at 42° holds 14 px at 1.1°, an upright
   * phone at its 80° needs ~1.39°), never over `maxScale`, the size the layout is spaced for. Taken when the sky shows and again only
   * if the canvas changes size or a headset session starts or ends (a pinch's zoom keeps it).
   */
  let labelScale = 1, scaleW = -1, scaleH = -1, scaleXr = false;
  function lookScale(): number {
    if (app.xr?.active) return 1;
    const cam = (viewCamera?.() ?? app.systems.camera?.cameras[0]?.entity)?.camera;
    const el = app.graphicsDevice.canvas as HTMLCanvasElement | undefined;
    const h = el?.clientHeight || app.graphicsDevice.height;
    if (!cam || !h) return 1;
    const ppd = (h / 2) / Math.tan((cam.fov / 2) * D2R) * D2R;   // CSS px per degree at the view's centre
    const floor = (isPhone() ? LAY.floorPx.phone : LAY.floorPx.computer) * LAY.floorMargin;
    return Math.min(LAY.maxScale, Math.max(1, floor / ppd / LAY.capDeg));
  }
  function applyScale(force = false): void {
    const el = app.graphicsDevice.canvas as HTMLCanvasElement | undefined;
    const w = el?.clientWidth ?? 0, h = el?.clientHeight ?? 0, xr = !!app.xr?.active;
    if (!force && w === scaleW && h === scaleH && xr === scaleXr) return;
    scaleW = w; scaleH = h; scaleXr = xr;
    const k = lookScale();
    // ⚑ S449 / S450 — the layout fitted to this look: `s1` a headset, `sL` a screen that needs its words larger (an upright phone),
    //   `sC` any other screen (a computer); built once when it changes
    const key: LayoutKey = xr ? 's1' : k > 1.001 ? 'sL' : 'sC';
    if (!force && key === layoutKey && Math.abs(k - labelScale) < 1e-3 && sky) return;
    labelScale = k;
    useLayout(key, k);
  }

  const warmColors = tones.map(hex);
  /** the sky's light now (its fade in with the stars, the corridor's dim) */
  let skyLevel = 0;
  /** ⚑ S451 — what is pointed (null: the calm sky); the ray's scratch */
  let pointedT: SkyTarget | null = null;
  const pkD = new pc.Vec3(), pkP = new pc.Vec3(), pkW = new pc.Vec3(), pkR = new pc.Vec3(), pkU = new pc.Vec3(), pkN = new pc.Vec3();
  /** each word folded behind a frame's plate (a window, its note) this frame */
  const wordFolded = new Uint8Array(SLOTS);
  let fadeLevel = 0;
  let visible = false;
  let yaw = 0;
  /** ⚑ S422 — the panels' (and the machine's) own fade, 0…1, after the stars' (`fadeLevel`) */
  let panelsK = 0, panelsWant = 0;
  /** 0 = gathered on the ceiling, 1 = open around the seat. See `openSeconds`. */
  let openK = 0;
  /** ⚑ S163 / R3-112 — the drift's own gain: eases to 0 while the gaze rests on a
   *  panel or a press has just landed, back to 1 when the eye moves on. Never a
   *  snap: a sky that stops dead reads as a bug, one that settles reads as a hand. */
  let driftK = 1;
  let gazeHeld = false;
  let holdT = 0;
  const DRIFT_EASE_SECONDS = 1.6;
  const invRoot = new pc.Mat4();
  const lp0 = new pc.Vec3(), lp1 = new pc.Vec3(), ld = new pc.Vec3(), lh = new pc.Vec3();
  let corridor: SightCorridor | null = null;
  /** ⚑ S377 — how far the labels and links have receded for the Restart card, 0…1 (eased in `update`) */
  let recedeK = 0;
  /**
   * ⚑ S448 (UiB job 43 Part B, item 5) — THE CLOUD STEPS BACK WHILE A CARD IS READ. Since S446b the card stands on an opaque
   * ground, so nothing of the cloud shows through its words; but the labels it covers were cut at its edges ("NARTH ho|"), a
   * row of half-words framing every card. Chosen over hiding the cloud: the network stays where it is (the cards are read
   * under it, in it), only quieter — its labels and links at CARD_DIM_LABELS, its stars at CARD_DIM_STARS — and it comes
   * forward again, over CARD_DIM_SECONDS, when the last card is turned. One voice at a time: the card speaks.
   */
  let cardK = 0, cardWant = 0;
  /** ⚑ S450e — the words wait aside until then (performance.now(), ms): a screen's card fades out over 0.6 s after the last press */
  let cardWordsUntil = 0;
  const CARD_DIM_STARS = 0.65, CARD_DIM_SECONDS = 0.8;
  const PEOPLE_SKY = (P as unknown as { peopleInSky: { opacity: number; boost: number } }).peopleInSky;
  /** ⚑ S450 — the Lexicon's focus: how far the network (and the people with it) has stepped back, and to what */
  let peopleFocus = 0;
  const RECEDE_SECONDS = 1.2;
  const sw = new pc.Vec3();

  /** ⚑ S174 / R4-15 — from the eye, does world point (x, y, z) land on the
   *  machine's silhouette (± margin) in the plane of its glass? Only what stands
   *  between the eye and the machine counts — or no more than `behind` past its
   *  glass, which the body would otherwise hide on its own. */
  /**
   * ⚑ S380 (UiB job 21 Part A) — THE SIGHT-LINE, IN THE MACHINE'S OWN FRAME. Until S380 the machine stood back in the sky
   * facing the seat along world z, and every test below was written in world x/y/z with its glass in a z-plane. Daniel's
   * CRT stands in the row now, at 315° and leaning to the eye, drifting with the sky: so a corridor may carry a `frame`
   * (the CRT's front: centre, right, up, normal toward the eye) and every point is first written in it — right, up, and
   * the distance in front of the glass — which is exactly the old world x, y, z with the glass at 0. Without a frame the
   * point is the world's, as before.
   */
  let mx = 0, my = 0, mz = 0;
  const ce = { x: 0, y: 0, z: 0 };
  function mapC(x: number, y: number, z: number): void {
    const f = corridor?.frame;
    if (!f) { mx = x; my = y; mz = z; return; }
    const dx = x - f.c.x, dy = y - f.c.y, dz = z - f.c.z;
    mx = dx * f.r.x + dy * f.r.y + dz * f.r.z;
    my = dx * f.u.x + dy * f.u.y + dz * f.u.z;
    mz = dx * f.n.x + dy * f.n.y + dz * f.n.z;
  }
  /** the corridor's eye in its own frame (`ce`), once each time the corridor changes */
  function mapEye(): void {
    if (!corridor) return;
    mapC(corridor.eye.x, corridor.eye.y, corridor.eye.z);
    ce.x = mx; ce.y = my; ce.z = mz;
  }

  function onSight(x0: number, y0: number, z0: number, margin: number, behind = 0.05): boolean {
    const c = corridor;
    if (!c) return false;
    const e = ce;
    mapC(x0, y0, z0);
    const x = mx, y = my, z = mz;
    if (z >= e.z - 0.05 || z < c.z - behind) return false;
    const s = (c.z - e.z) / (z - e.z);
    const hx = e.x + (x - e.x) * s;
    const hy = e.y + (y - e.y) * s;
    return Math.abs(hx - c.x) <= c.hx + margin && hy >= c.yLo - margin && hy <= c.yHi + margin;
  }

  /**
   * ⚑ S377 / VISUAL_REVIEW #5 — R4-15 REGRESSED, and this is half of why. `onSight` asks whether a thing's CENTRE lands
   * on the machine, give or take a fixed margin; but a label 30 cm from the eye covers five times its own width of the
   * machine, and at the Restart card one did — "van den Aardweg", blown up across the bezel, the piece's last image. So:
   * the thing's own half-size (`hw` × `hh`, world metres) is projected with it into the glass plane, from the eye, and
   * its RECTANGLE there is tested against the silhouette (± `pad`). Near things are judged by what they cover.
   */
  function quadOnSight(x0: number, y0: number, z0: number, hw: number, hh: number, pad: number, behind = 0.05): boolean {
    const c = corridor;
    if (!c) return false;
    const e = ce;
    mapC(x0, y0, z0);
    const x = mx, y = my, z = mz;
    if (z >= e.z - 0.02 || z < c.z - behind) return false;
    const s = (c.z - e.z) / (z - e.z);
    const px = e.x + (x - e.x) * s, py = e.y + (y - e.y) * s;
    const ex = hw * s + pad, ey = hh * s + pad;
    return px + ex >= c.x - c.hx && px - ex <= c.x + c.hx && py + ey >= c.yLo && py - ey <= c.yHi;
  }
  /** fold every vertex of a hidden group onto that group's centre (a point
   *  draws nothing), give the rest back — straight into the vertex buffer, as
   *  the labels have always been written */
  function rewrite(mesh: pc.Mesh, full: number[], hidden: Uint8Array, per: number, centre: (g: number) => number[]): void {
    const vb = mesh.vertexBuffer;
    const el = vb?.format.elements.find((element) => element.name === pc.SEMANTIC_POSITION);
    if (!vb || !el) return;
    const data = new Float32Array(vb.lock());
    const off = el.offset / Float32Array.BYTES_PER_ELEMENT;
    const stride = el.stride / Float32Array.BYTES_PER_ELEMENT;
    for (let g = 0; g < hidden.length; g++) {
      const c = hidden[g] ? centre(g) : null;
      for (let k = 0; k < per; k++) {
        const v = g * per + k;
        const at = v * stride + off;
        data[at] = c ? c[0] : full[v * 3];
        data[at + 1] = c ? c[1] : full[v * 3 + 1];
        data[at + 2] = c ? c[2] : full[v * 3 + 2];
      }
    }
    vb.unlock();
  }

  /** per frame while the machine is in view: which stars and panels stand on
   *  the sight-line. The sky drifts, so the answer moves — but the buffers are
   *  rewritten only when it CHANGES (a star crossing in or out), not per frame. */
  function applySight(): void {
    const M = root.getWorldTransform();
    const rs = root.getLocalScale().x;   // the root's own (uniform) scale: sizes in its space are this much bigger in the world
    for (const tier of starTiers) {
      let changed = false;
      for (let i = 0; i < tier.centers.length; i++) {
        let h = 0;
        if (corridor) {
          const c = tier.centers[i];
          M.transformPoint(sw.set(c[0], c[1], c[2]), sw);
          const hs = tier.half * (c[3] ?? 1) * rs;   // S377: the star's own size, projected with it
          h = quadOnSight(sw.x, sw.y, sw.z, hs, hs * tier.aspect, 0.03) ? 1 : 0;
        }
        if (h !== tier.hidden[i]) { tier.hidden[i] = h; changed = true; }
      }
      if (changed) rewrite(tier.mesh, tier.full, tier.hidden, 8, (g) => tier.centers[g]);
    }
    if (panelMesh) {
      for (let i = 0; i < panelFrames.length; i++) {
        let h = 0;
        if (corridor && corridor.panels !== false) {   // S377: not while the machine only stands dark in the sky
          // a panel is big: sample it on a 3 × 3 grid; one sitting just past
          // the glass still hangs across the machine's top, so it counts too
          const f = panelFrames[i];
          for (let a = -1; a <= 1 && !h; a++) {
            for (let b = -1; b <= 1 && !h; b++) {
              M.transformPoint(sw.set(
                f.c.x + f.r.x * a * f.hw + f.u.x * b * f.hh,
                f.c.y + f.r.y * a * f.hw + f.u.y * b * f.hh,
                f.c.z + f.r.z * a * f.hw + f.u.z * b * f.hh), sw);
              // S175: 3 cm, not 18 — panels are pressable now (their dossiers), and a
              //   folded panel cannot be pressed; the 1997 panel clears the machine's
              //   top by ~3 cm, so it folds only on a real overlap
              // ⚑ Phase 7: and a folded one opens again only once it is 8 cm clear — a panel
              //   riding the edge of the sight-line must not blink as the sky drifts
              if (onSight(sw.x, sw.y, sw.z, panelHidden[i] ? 0.08 : 0.03, 0.6)) h = 1;
            }
          }
        }
        if (h !== panelHidden[i]) panelHidden[i] = h;
      }
      // (the panels' buffer is written by `easePanels`, a little each frame, never here at once)
    }
  }

  /** ⚑ Phase 7 — the panels fold toward their centre and open back out, eased (smoothstep over
   *  PANEL_FOLD_SECONDS). Written only on the frames a panel is actually moving. */
  function easePanels(dt: number): void {
    if (!panelMesh) return;
    let moving = false;
    for (let i = 0; i < panelK.length; i++) {
      const want = panelHidden[i];
      const k = panelK[i];
      if (k === want) continue;
      panelK[i] = want ? Math.min(1, k + dt / PANEL_FOLD_SECONDS) : Math.max(0, k - dt / PANEL_FOLD_SECONDS);
      moving = true;
    }
    if (!moving) return;
    const vb = panelMesh.vertexBuffer;
    const el = vb?.format.elements.find((element) => element.name === pc.SEMANTIC_POSITION);
    if (!vb || !el) return;
    const data = new Float32Array(vb.lock());
    const off = el.offset / Float32Array.BYTES_PER_ELEMENT;
    const stride = el.stride / Float32Array.BYTES_PER_ELEMENT;
    for (let g = 0; g < panelK.length; g++) {
      if (g === machineIdx) continue;   // S380: the CRT has no quad in the panels' mesh
      const t = panelK[g], e = t * t * (3 - 2 * t);
      const c = panelFrames[g].c;
      for (let k = 0; k < 4; k++) {
        const v = g * 4 + k, at = v * stride + off;
        data[at] = panelFull[v * 3] + (c.x - panelFull[v * 3]) * e;
        data[at + 1] = panelFull[v * 3 + 1] + (c.y - panelFull[v * 3 + 1]) * e;
        data[at + 2] = panelFull[v * 3 + 2] + (c.z - panelFull[v * 3 + 2]) * e;
      }
    }
    vb.unlock();
  }

  /**
   * ⚑ S449 / S450 — THE FRAME'S PLATES (a window open in the headset, its close note): a word of the sky the eye sees behind one
   * (± 0.4°) folds while it is there, so no word is left cut in half at a window's edge. By its four corners, each carried onto the
   * plate's plane from the eye; asked only for the words showing, and only while a plate is up. Allocation-free.
   */
  let noteQs: { c: V3; r: V3; u: V3; n: V3; hw: number; hh: number }[] = [];
  const nEye = new pc.Vec3(), nCorner = new pc.Vec3(), nw = new pc.Vec3();
  const wc = new pc.Vec3(), wr = new pc.Vec3(), wu = new pc.Vec3();
  function behindPlate(q: { c: V3; r: V3; u: V3; n: V3; hw: number; hh: number }, M: pc.Mat4, cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number, ux: number, uy: number, uz: number, hw: number, hh: number): boolean {
    const ex0 = nEye.x - q.c.x, ey0 = nEye.y - q.c.y, ez0 = nEye.z - q.c.z;
    const ex = ex0 * q.r.x + ey0 * q.r.y + ez0 * q.r.z, ey = ex0 * q.u.x + ey0 * q.u.y + ez0 * q.u.z, ezr = ex0 * q.n.x + ey0 * q.n.y + ez0 * q.n.z;
    const flip = ezr < 0 ? -1 : 1, ez = ezr * flip;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let c = 0; c < 4; c++) {
      const a = c === 0 || c === 3 ? -hw : hw, b = c < 2 ? hh : -hh;
      M.transformPoint(nw.set(cx + rx * a + ux * b, cy + ry * a + uy * b, cz + rz * a + uz * b), nCorner);
      const px0 = nCorner.x - q.c.x, py0 = nCorner.y - q.c.y, pz0 = nCorner.z - q.c.z;
      const px = px0 * q.r.x + py0 * q.r.y + pz0 * q.r.z, py = px0 * q.u.x + py0 * q.u.y + pz0 * q.u.z, pz = (px0 * q.n.x + py0 * q.n.y + pz0 * q.n.z) * flip;
      if (pz >= ez - 0.02 || pz > 0) return false;   // only what stands behind the plate, as the eye sees it
      const k = ez / (ez - pz);
      const X = ex + (px - ex) * k, Y = ey + (py - ey) * k;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    const pad = Math.tan(0.4 * D2R) * ez;
    return x0 <= q.hw + pad && x1 >= -q.hw - pad && y0 <= q.hh + pad && y1 >= -q.hh - pad;
  }
  function foldWords(): void {
    if (!sky) return;
    const cam = viewCamera?.() ?? app.systems.camera?.cameras[0]?.entity;
    let any = false;
    // ⚑ S450e (the coordinator's ruling on after-g, 1 Dec) — while a card of the Close is up, EVERY word of the sky steps aside (a
    //   lone "1997" under the card, or half the year names, read as a fault): the dots and the lines stay, dimmed as they are
    const aside = cardWant === 1 || (cardWordsUntil > 0 && performance.now() < cardWordsUntil);
    for (const w of sky.words) {
      let f = aside ? 1 : 0;
      // (asked of the word's own alpha, before the folds: a folded word reads 0 after them, and would unfold the next frame)
      if (!f && noteQs.length && cam && sky.rawAlphas[w.slot] > 0.001) {
        nEye.copy(cam.getPosition());
        let M = root.getWorldTransform(), cx = w.c.x, cy = w.c.y, cz = w.c.z, rx = w.r.x, ry = w.r.y, rz = w.r.z, ux = w.u.x, uy = w.u.y, uz = w.u.z, hw = w.hw, hh = w.hh;
        if (w.kind === 'title') {
          const L = sky.lexiconLocal.title;
          M = sky.lexicon.getWorldTransform(); cx = L.x; cy = L.y; cz = 0; rx = 1; ry = 0; rz = 0; ux = 0; uy = 1; uz = 0; hw = L.hw; hh = L.hh;
        }
        for (const q of noteQs) if (behindPlate(q, M, cx, cy, cz, rx, ry, rz, ux, uy, uz, hw, hh)) { f = 1; break; }
      }
      if (f !== wordFolded[w.slot]) { wordFolded[w.slot] = f; sky.setFolded(w.slot, f === 1); any = true; }
    }
    void any; void wc; void wr; void wu;
  }

  /**
   * ⚑ S380 (UiB job 21 Part A) — DANIEL'S CRT KEEPS ITS SIGHT-LINE (R4-15's law, moved from the far machine to the CRT):
   * from the eye, whatever of the sky stands in front of the CRT — a label, a link, a star — folds away while it is
   * there, so the machine's face and its foot are never written over ("Genspect parents' survey" across its neck, the
   * first photographs). The panels never fold for it (`panels: false`; none of them reaches it), nothing dims, nothing
   * recedes; behind it, its own body hides the sky. Its frame follows the drift: written every frame, no allocation.
   */
  const shield: SightCorridor & { frame: { c: V3; r: V3; u: V3; n: V3 } } = {
    eye: { x: 0, y: 0, z: 0 }, z: 0, x: 0, hx: 0, yLo: 0, yHi: 0, dim: 1, recede: false, panels: false,
    frame: { c: { x: 0, y: 0, z: 0 }, r: { x: 1, y: 0, z: 0 }, u: { x: 0, y: 1, z: 0 }, n: { x: 0, y: 0, z: 1 } }
  };
  const sv = new pc.Vec3();
  function shieldCrt(): void {
    if (!crt || machineIdx < 0 || !MP || fadeLevel <= 0 || panelsK <= 0) return;
    const cam = viewCamera?.() ?? app.systems.camera?.cameras[0]?.entity;
    const f = panelFrames[machineIdx];
    if (!cam || !f) return;
    const M = root.getWorldTransform();
    const k = root.getLocalScale().x * MP.scale;
    const put = (o: V3, v: pc.Vec3): void => { o.x = v.x; o.y = v.y; o.z = v.z; };
    put(shield.frame.c, M.transformPoint(f.c, sv));
    put(shield.frame.r, M.transformVector(f.r, sv).normalize());
    put(shield.frame.u, M.transformVector(f.u, sv).normalize());
    put(shield.frame.n, M.transformVector(f.n, sv).normalize());
    put(shield.eye, cam.getPosition());
    // the whole machine as the eye meets it: the case's width, from the foot's underside to the case's top
    shield.x = 0;
    shield.hx = crt.front.hw * k;
    shield.yLo = crt.extent.min[1] * k;
    shield.yHi = crt.extent.max[1] * k;
    shield.z = 0;
    corridor = shield;
    mapEye();
  }

  function applyFade(): void {
    const ck = cardK * cardK * (3 - 2 * cardK);   // S448: the card's dimming, eased
    const level = fadeLevel * (corridor ? corridor.dim : 1) * (1 - (1 - CARD_DIM_STARS) * ck)   // S167: dimmed while the card is read
      * (1 - peopleFocus);   // S450d: and they go while the Lexicon has its focus (it comes before the eye in a headset: nothing behind its words)
    // PERSON tier: soft — opacity never reaches 1, even at full fade. This is
    // the whole visual argument: the apparatus gets to be sharp, the rooms
    // where people are do not, on purpose.
    warmMats.forEach((m, t) => {
      const c = warmColors[t];
      // ⚑ S450d (the coordinator's call within "calm", 1 Dec: on the phone they read as confetti, brighter than the sky's own dots) —
      //   quieter, like the faint warm dots of his sketch B: their own light and opacity in the sky (`peopleInSky`), the same colour,
      //   the same slots, never linked (S92). Was ×1.2 and `personOpacityCap` 0.55
      const boost = level * PEOPLE_SKY.boost;
      m.emissive.set(c.r * boost, c.g * boost, c.b * boost);
      m.opacity = level * PEOPLE_SKY.opacity;
      m.update();
    });
    // ⚑ S450 — the sky (closeSky.ts): its light, the card's step back and the Restart card's recede are its uniforms, set each frame in
    //   `update` (they cost nothing: no buffer, no texture); the level here
    skyLevel = fadeLevel * (corridor ? corridor.dim : 1);
    // the four panels (and never dim for the corridor: they are the reading, not the weather)
    // ⚑ S422 — on their own ramp now: the stars come down first, the panels come after the cards (`showPanels`)
    const pk = panelsK * panelsK * (3 - 2 * panelsK), pf = fadeLevel * pk;
    const pl = pf * 1.25;
    panelMat.emissive.set(pl, pl, pl);
    panelMat.opacity = pf;
    panelMat.update();
    crt?.setFade(pf);   // S380: Daniel's CRT arrives with them
  }

  /**
   * ⚑ THE OPENING. The stars gathered over the seat become the sky around it:
   * ONE root, lerped from the ceiling anchor at `openFromScale` to the
   * constellation's own centre at full size, while the ceiling's own patch fades
   * out underneath it. Uniform scale on purpose — the labels and the panels are
   * quads on this root, and a squashed axis would squash their text.
   */
  function applyOpen(): void {
    const k = openK * openK * (3 - 2 * openK); // smoothstep, as everywhere else
    root.setLocalPosition(
      anchor[0] + (ox - anchor[0]) * k,
      anchor[1] + (oy - anchor[1]) * k,
      anchor[2] + (oz - anchor[2]) * k
    );
    const sc = P.openFromScale + (1 - P.openFromScale) * k;
    root.setLocalScale(sc, sc, sc);
    // …and the stickers go out as the thing they became comes up
    ceilingMat.opacity = CEIL.opacity * (1 - k);
    ceilingMat.update();
  }

  /**
   * ⚑ S406 / H1 (his headset run, 20 Nov, the Close: "you can't see what you are pointing at") — THE PANELS' HOVER. A press
   * on a panel turns it (or its button opens the year's website), and the ray named it, but nothing on the panel itself
   * said "this one". While the headset's ray is on a panel, a thin light frame stands just in front of it — round the whole
   * card, or round its Sources (the machine's Open) button when the ray is on that. One small mesh, rebuilt only when what
   * is aimed at changes; one draw call while it shows; the frame's own light grey, unlit.
   */
  const focusMesh = new pc.Mesh(app.graphicsDevice);
  const focusMat = new pc.StandardMaterial();
  focusMat.useLighting = false; focusMat.diffuse = new pc.Color(0, 0, 0); focusMat.emissive = new pc.Color().fromString(FRAME.bright);
  focusMat.cull = pc.CULLFACE_NONE; focusMat.update();
  const focusEntity = new pc.Entity('close-panel-focus');
  focusEntity.addComponent('render', { meshInstances: [new pc.MeshInstance(focusMesh, focusMat)] });
  focusEntity.enabled = false;
  root.addChild(focusEntity);
  let focusKey = '';
  const setFocusImpl = (i: number | null, button = false): void => {
    const f = i === null ? undefined : panelFrames[i];
    const key = f && i !== null && panelK[i] <= 0.5 ? `${i}|${button}` : '';
    if (key === focusKey) return;
    focusKey = key;
    if (!key || !f || i === null) { focusEntity.enabled = false; return; }
    const B = button ? btnLocal(i, f) : { x: 0, y: 0, hw: f.hw, hh: f.hh };
    const t = button ? 0.008 : 0.014, out = 0.012;   // the line's width (m) and how far outside the edge it stands
    const c = f.c.clone().add(f.r.clone().mulScalar(B.x)).add(f.u.clone().mulScalar(B.y)).add(f.n.clone().mulScalar(0.015));
    const hw = B.hw + out, hh = B.hh + out;
    const v: number[] = [], idx: number[] = [];
    const quad = (cx: number, cy: number, qw: number, qh: number): void => {
      const b = v.length / 3;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = c.clone().add(f.r.clone().mulScalar(cx + sx * qw)).add(f.u.clone().mulScalar(cy + sy * qh));
        v.push(p.x, p.y, p.z);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    quad(0, hh - t / 2, hw, t / 2); quad(0, -hh + t / 2, hw, t / 2);
    quad(-hw + t / 2, 0, t / 2, hh - t); quad(hw - t / 2, 0, t / 2, hh - t);
    focusMesh.setPositions(v); focusMesh.setIndices(idx); focusMesh.update(pc.PRIMITIVE_TRIANGLES);
    focusEntity.enabled = true;
  };

  return {
    setFocus(i: number | null, button = false): void { setFocusImpl(visible ? i : null, button); },
    setCardDim(on: boolean, wordsBackMs = 0): void { cardWant = on ? 1 : 0; cardWordsUntil = on || wordsBackMs <= 0 ? 0 : performance.now() + wordsBackMs; },
    setNoteShield(qs): void { noteQs = qs; },
    show(yawDeg = 0): void {
      visible = true;
      root.enabled = true;
      openK = 0;
      yaw = yawDeg;
      panelsK = 0; panelsWant = 0;
      pointedT = null; sky?.point(null);   // S451: the calm sky
      root.setLocalEulerAngles(0, yaw, 0);
      applyScale(true);   // S446
      applyOpen();
    },
    pick(p0, p1, pickDeg): SkyTarget | null {
      if (!visible || !sky || fadeLevel < 0.5 || recedeK > 0.5 || cardWant === 1) return null;
      const NO = -9;
      // the Lexicon and the year names, as a press finds them (`labelAt`): nearest along the ray
      const lb = this.labelAt(p0, p1);
      if (lb && lb.text === lexStrings.star) return { kind: 'lex', year: NO, node: '', slot: -1, chain: false };
      if (lb) return { kind: 'year', year: lb.era - 1, node: `y:${['1997', '2003', '2016', '2026'][lb.era - 1]}`, slot: -1, chain: false };
      const M = root.getWorldTransform();
      pkD.set(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z);
      if (pkD.lengthSq() < 1e-12) return null;
      pkD.normalize();
      // the title on top: its box (it takes no press; pointed, its four lines light)
      for (const w of sky.words) {
        if (w.kind !== 'project' || sky.alphas[w.slot] < 0.5) continue;
        M.transformPoint(pkP.set(w.c.x, w.c.y, w.c.z), pkW);
        const r = M.transformVector(pkP.set(w.r.x, w.r.y, w.r.z), pkR).normalize(), u = M.transformVector(pkP.set(w.u.x, w.u.y, w.u.z), pkU).normalize();
        const sc = root.getLocalScale().x, n = pkN.cross(r, u);
        const den = pkD.dot(n); if (Math.abs(den) < 1e-9) continue;
        const t = (pkW.x - p0.x) * n.x + (pkW.y - p0.y) * n.y + (pkW.z - p0.z) * n.z; const tt = t / den; if (tt <= 0) continue;
        const ox = p0.x + pkD.x * tt - pkW.x, oy = p0.y + pkD.y * tt - pkW.y, oz = p0.z + pkD.z * tt - pkW.z;
        if (Math.abs(ox * r.x + oy * r.y + oz * r.z) <= w.hw * sc * 1.05 && Math.abs(ox * u.x + oy * u.y + oz * u.z) <= w.hh * sc * 1.15) return { kind: 'title', year: NO, node: '', slot: -1, chain: false };
      }
      // a star (the nearest to the ray, within `pickDeg`), else a year's cluster (within its radius of the hub)
      let best: SkyTarget | null = null, bestDeg = pickDeg, hub: SkyTarget | null = null, hubDeg = sky.clusterDeg + 0.6;
      for (const q of sky.points) {
        M.transformPoint(pkP.set(q.p.x, q.p.y, q.p.z), pkW);
        const vx = pkW.x - p0.x, vy = pkW.y - p0.y, vz = pkW.z - p0.z, vl = Math.hypot(vx, vy, vz) || 1;
        const deg = Math.acos(Math.max(-1, Math.min(1, (vx * pkD.x + vy * pkD.y + vz * pkD.z) / vl))) / D2R;
        // (a hub is a year's own point: aimed at, it is the year, if it is nearer than any star)
        if (q.kind === 'star' && deg < bestDeg) { bestDeg = deg; best = { kind: 'star', year: q.year, node: q.node, slot: q.slot, chain: q.chain }; }
        if (q.kind === 'hub' && deg < pickDeg * 1.3 && deg < bestDeg) { bestDeg = deg; best = { kind: 'year', year: q.year, node: q.node, slot: -1, chain: false }; }
        if (q.kind === 'hub' && deg < hubDeg) { hubDeg = deg; hub = { kind: 'year', year: q.year, node: q.node, slot: -1, chain: false }; }
      }
      return best ?? hub;
    },
    point(t: SkyTarget | null): void {
      const next = !visible || !sky || cardWant === 1 ? null : t;
      pointedT = next;
      sky?.point(next);
    },
    get pointed(): SkyTarget | null { return pointedT; },
    showPanels(on: boolean): void { panelsWant = on ? 1 : 0; },
    openNow(): void { if (!visible) return; openK = 1; applyOpen(); },
    get panelsShown(): boolean { return visible && panelsK > 0.5; },
    setPlayerLines(linesByEra: Record<number, string[]>): void { panelRedraw?.(linesByEra); },
    hide(): void {
      visible = false;
      root.enabled = false;
      openK = 0;
      fadeLevel = 0;
      panelsK = 0; panelsWant = 0;
      corridor = null;
      recedeK = 0;
      cardK = 0; cardWant = 0; cardWordsUntil = 0;
      pointedT = null; sky?.point(null); peopleFocus = 0;   // S450 / S451
      applySight();   // S174: every folded star and panel back, for the next Close
      // S175: and every panel back to its room's face
      panelFace.forEach((f, i) => { if (f >= 0) { panelFace[i] = -1; panelShowEra[i] = panelEra[i]; panelLabel[i] = null; showPanel?.(i); } });
      applyFade();
      ceilingMat.opacity = CEIL.opacity;
      ceilingMat.update();
    },
    /** how far the sky has opened, 0→1 — the room holds until this is well under
     *  way, so the stars are still ON a ceiling when they start to move */
    get open(): number { return openK; },
    get gazePitch(): number { return sky?.gazePitch ?? 0; },
    get visible(): boolean { return visible; },
    update(dt: number): void {
      if (!visible) return;
      const recedeTo = corridor?.recede ? 1 : 0;
      const receding = recedeK !== recedeTo;
      if (receding) recedeK = recedeTo > recedeK ? Math.min(1, recedeK + dt / RECEDE_SECONDS) : Math.max(0, recedeK - dt / RECEDE_SECONDS);
      const carding = cardK !== cardWant;
      if (carding) cardK = cardWant > cardK ? Math.min(1, cardK + dt / CARD_DIM_SECONDS) : Math.max(0, cardK - dt / CARD_DIM_SECONDS);
      const panelsMoving = panelsK !== panelsWant;
      if (panelsMoving) panelsK = panelsWant > panelsK ? Math.min(1, panelsK + dt / P.fadeSeconds) : Math.max(0, panelsK - dt / P.fadeSeconds);
      if (fadeLevel < 1 || receding || panelsMoving || carding) {
        fadeLevel = Math.min(1, fadeLevel + dt / P.fadeSeconds);
        applyFade();
      }
      if (openK < 1) {
        openK = Math.min(1, openK + dt / P.openSeconds);
        applyOpen();
      }
      if (holdT > 0) holdT = Math.max(0, holdT - dt);
      const want = gazeHeld || holdT > 0 ? 0 : 1;
      driftK += (want - driftK) * Math.min(1, dt / DRIFT_EASE_SECONDS);
      yaw += P.driftDegPerSec * dt * driftK; // the slow drift — alive, not surveilled; still while read (R3-112)
      root.setLocalEulerAngles(0, yaw, 0);
      applyScale();   // S446: a resized canvas, or a headset session begun or ended
      shieldCrt();
      // ⚑ S451 — the sky's frame: a handful of uniforms (and the Lexicon's own scale while its focus comes and goes); a card up
      //   shows nothing pointed, and the drift holds while something is (a name never slides away while it is read)
      if (cardWant === 1 && pointedT) { pointedT = null; sky?.point(null); }
      if (pointedT) holdT = Math.max(holdT, 0.6);
      if (sky) {
        sky.frame(dt, skyLevel, cardK, recedeK);
        foldWords();
        // (the people step back with the network for the Lexicon's focus: their materials are written only while it moves)
        if (Math.abs(sky.focus - peopleFocus) > 1e-4) { peopleFocus = sky.focus; applyFade(); }
      }
      if (corridor) applySight();
      easePanels(dt);
    },
    panelAt(p0, p1, tMax = 1): number | null { return this.panelHit(p0, p1, tMax)?.i ?? null; },
    panelHit(p0, p1, tMax = 1): { i: number; at: { x: number; y: number; z: number } } | null {
      if (!visible || panelFrames.length === 0 || panelsK < 0.5) return null;   // S422: not before the panels are up
      invRoot.copy(root.getWorldTransform()).invert();
      invRoot.transformPoint(lp0.set(p0.x, p0.y, p0.z), lp0);
      invRoot.transformPoint(lp1.set(p1.x, p1.y, p1.z), lp1);
      ld.sub2(lp1, lp0);
      for (let i = 0; i < panelFrames.length; i++) {
        // ⚑ W1-G2 — a panel folded off the machine's sight-line is not there to be pressed (it was, once it was
        //   asked about at all: nothing asked before the monitor did, so this never mattered). Asked FIRST now, it
        //   must not swallow the press that is meant for the glass behind it.
        if (panelK[i] > 0.5) continue;
        const f = panelFrames[i];
        const denom = ld.dot(f.n);
        if (Math.abs(denom) < 1e-6) continue;
        const t = (f.c.dot(f.n) - lp0.dot(f.n)) / denom;
        if (t < 0 || t > tMax) continue;   // W1-G2: nothing past the glass answers for it
        lh.copy(ld).mulScalar(t).add(lp0).sub(f.c);
        if (Math.abs(lh.dot(f.r)) <= f.hw && Math.abs(lh.dot(f.u)) <= f.hh) {
          // the same t along the world ray (the root's transform is affine)
          return { i, at: { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t, z: p0.z + (p1.z - p0.z) * t } };
        }
      }
      return null;
    },
    panelSourcesAt(p0, p1, tMax = 1): number | null {
      if (!visible || panelFrames.length === 0 || panelsK < 0.5) return null;
      invRoot.copy(root.getWorldTransform()).invert();
      invRoot.transformPoint(lp0.set(p0.x, p0.y, p0.z), lp0);
      invRoot.transformPoint(lp1.set(p1.x, p1.y, p1.z), lp1);
      ld.sub2(lp1, lp0);
      for (let i = 0; i < panelFrames.length; i++) {
        if (panelK[i] > 0.5 || panelFace[i] >= 0) continue;   // folded away, or already turned to its dossier
        const f = panelFrames[i];
        const denom = ld.dot(f.n);
        if (Math.abs(denom) < 1e-6) continue;
        const t = (f.c.dot(f.n) - lp0.dot(f.n)) / denom;
        if (t < 0 || t > tMax) continue;
        lh.copy(ld).mulScalar(t).add(lp0).sub(f.c);
        const hx = lh.dot(f.r), hy = lh.dot(f.u);
        if (Math.abs(hx) > f.hw || Math.abs(hy) > f.hh) continue;
        // the button's rect in the cell (px) → panel-local metres, with a little give for a thumb or a wand
        const B = btnLocal(i, f);   // S378: the machine's Open (S380: on its CRT's glass)
        const bx = B.x, by = B.y, bw = B.hw * 1.15, bh = B.hh * 1.3;
        return Math.abs(hx - bx) <= bw && Math.abs(hy - by) <= bh ? i : null;
      }
      return null;
    },
    panelEraOf(i: number): number { return panelEra[i] ?? i + 1; },
    get machinePanel(): number { return machineIdx; },
    crtTop(): { c: { x: number; y: number; z: number }; n: { x: number; y: number; z: number } } | null {
      if (!crt) return null;
      const M = crt.entity.getWorldTransform(), c = new pc.Vec3(...crt.caseTop.c), n = new pc.Vec3(...crt.caseTop.n);
      M.transformPoint(c, c); M.transformVector(n, n).normalize();
      return { c: { x: c.x, y: c.y, z: c.z }, n: { x: n.x, y: n.y, z: n.z } };
    },
    crtPoints(): { x: number; y: number; z: number }[] {
      if (!crt) return [];
      const M = crt.entity.getWorldTransform(), v = new pc.Vec3();
      return crt.points.map((q) => { M.transformPoint(v.set(q[0], q[1], q[2]), v); return { x: v.x, y: v.y, z: v.z }; });
    },
    panelCentre(i: number): { x: number; y: number; z: number } | null {
      const f = panelFrames[i];
      if (!f) return null;
      const w = root.getWorldTransform().transformPoint(new pc.Vec3(f.c.x, f.c.y, f.c.z));
      return { x: w.x, y: w.y, z: w.z };
    },
    labelAt(p0, p1, tMax = Infinity): { era: number; text: string } | null {
      // ⚑ S450 — the sky's words that take a press: the Lexicon (its star and its title: the Lexicon opens, S448) and the four year
      //   names (that year's site opens, S365); his names show only in their turn, while nothing takes a press
      if (!visible || !sky || fadeLevel < 0.5 || recedeK > 0.5) return null;
      const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
      if (dx * dx + dy * dy + dz * dz < 1e-9) return null;
      let best: { era: number; text: string } | null = null, bestT = Infinity;
      // the Lexicon, in its own frame
      if (sky.alphas[SLOT_STAR] > 0.5) {
        invRoot.copy(sky.lexicon.getWorldTransform()).invert();
        invRoot.transformPoint(lp0.set(p0.x, p0.y, p0.z), lp0);
        invRoot.transformPoint(lp1.set(p1.x, p1.y, p1.z), lp1);
        ld.sub2(lp1, lp0);
        if (Math.abs(ld.z) > 1e-9) {
          const t = -lp0.z / ld.z;
          if (t > 0 && t <= tMax) {
            const x = lp0.x + ld.x * t, y = lp0.y + ld.y * t, L = sky.lexiconLocal, g = L.starHalf * 0.12;
            const onTitle = Math.abs(x - L.title.x) <= L.title.hw + g && Math.abs(y - L.title.y) <= L.title.hh + g;
            const onStar = Math.abs(x) <= L.starHalf * 0.7 && Math.abs(y) <= L.starHalf * 0.7;
            if (onTitle || onStar) { best = { era: 0, text: lexStrings.star }; bestT = t; }
          }
        }
      }
      // the year names (root space; the ray carried into it)
      invRoot.copy(root.getWorldTransform()).invert();
      invRoot.transformPoint(lp0.set(p0.x, p0.y, p0.z), lp0);
      invRoot.transformPoint(lp1.set(p1.x, p1.y, p1.z), lp1);
      ld.sub2(lp1, lp0);
      for (const w of sky.words) {
        if (w.kind !== 'year' || sky.alphas[w.slot] < 0.5 || wordFolded[w.slot]) continue;
        const nx = w.r.y * w.u.z - w.r.z * w.u.y, ny = w.r.z * w.u.x - w.r.x * w.u.z, nz = w.r.x * w.u.y - w.r.y * w.u.x;
        const den = ld.x * nx + ld.y * ny + ld.z * nz;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((w.c.x - lp0.x) * nx + (w.c.y - lp0.y) * ny + (w.c.z - lp0.z) * nz) / den;
        if (t <= 0 || t >= bestT || t > tMax) continue;
        const ox = lp0.x + ld.x * t - w.c.x, oy = lp0.y + ld.y * t - w.c.y, oz = lp0.z + ld.z * t - w.c.z;
        if (Math.abs(ox * w.r.x + oy * w.r.y + oz * w.r.z) <= w.hw + 0.03 && Math.abs(ox * w.u.x + oy * w.u.y + oz * w.u.z) <= w.hh + 0.03) {
          best = { era: w.era, text: w.text }; bestT = t;
        }
      }
      return best;
    },
    pressPanel(i: number): void { pressPanelImpl?.(i); },
    openDossierFor(era: number, label: string | null): void {
      if (!showPanel || panelFrames.length === 0) return;
      let i = panelEra.indexOf(era);
      if (i < 0) {
        // no room of its own: the panel nearest the camera's forward, in the cloud's space
        const camera = viewCamera?.() ?? app.systems.camera?.cameras[0]?.entity;
        if (!camera) return;
        invRoot.copy(root.getWorldTransform()).invert();
        const f = camera.forward;
        invRoot.transformVector(lp0.set(f.x, f.y, f.z), lp0);
        const th = Math.atan2(lp0.x, -lp0.z);
        let best = 0, bestD = Infinity;
        panelFrames.forEach((pf, k) => {
          if (k === machineIdx) return;   // S378: the machine's panel carries no dossier
          let d = Math.atan2(pf.c.x, -pf.c.z) - th;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = k; }
        });
        i = best;
      }
      panelShowEra[i] = era;
      panelLabel[i] = label;
      panelFace[i] = 0;
      showPanel(i);
    },
    gazeOnPanel(on: boolean): void { gazeHeld = on; },
    holdDrift(seconds: number): void { holdT = Math.max(holdT, seconds); },
    setClearCorridor(c): void {
      const same = (c === null && corridor === null) || (!!c && !!corridor && c.dim === corridor.dim && c.hx === corridor.hx
        && !!c.recede === !!corridor.recede && (c.panels !== false) === (corridor.panels !== false)
        && c.yLo === corridor.yLo && c.yHi === corridor.yHi && c.z === corridor.z
        && Math.abs(c.eye.x - corridor.eye.x) < 1e-3 && Math.abs(c.eye.y - corridor.eye.y) < 1e-3 && Math.abs(c.eye.z - corridor.eye.z) < 1e-3
        && !c.frame && !corridor.frame);
      if (same) return;
      const dimChanged = (c?.dim ?? 1) !== (corridor?.dim ?? 1);
      corridor = c;
      mapEye();
      if (dimChanged) applyFade();
      applySight();   // S174: clearing it gives every star and panel back
    }
  };
}
