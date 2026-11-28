/**
 * ⚑ S437 (UiB job 41 B13; his headset, 26 and 28 Nov: "the wick is not present on the table … the poster, the mouse, the mug …
 * LambyVision popping in … all the things that are facing to the side"; the tour's side panels "clipping out and in") — WHAT BOTH
 * EYES SEE IS DRAWN.
 *
 * THE CAUSE (measured, tools/s437-frame-probe.mjs `pop`): in a headset PlayCanvas culls ONCE for both eyes, against one frustum it
 * builds from the two (`Renderer.updateCameraFrustum`: the left eye's six planes, then `Frustum.add` with the right eye's). `add`
 * keeps, plane by plane, whichever of the two has the larger `distance`. That is the union only when the two planes are PARALLEL.
 * A headset's eyes are not: each eye sees further OUTWARD than inward (the lens centres sit inside the panels' centres), so the left
 * eye's left plane and the right eye's left plane differ by that asymmetry (on the plate his Quest reports 94° across per eye). For
 * planes that are not parallel `distance` is only how far each plane passes from the WORLD'S ORIGIN, so which one is kept depends on
 * where the seat is in the building and on the head's turn — not on which is wider. Facing away from the origin (Vera's seat is
 * 4.4 m west of it, Maya's 4.6 m east) both sides keep the INNER plane: the cull is narrower than either eye, and whatever lies in
 * an eye's outer wedge (the Wick card on the desk's left, LambyVision by the door, the mug, the posters at the side) is not drawn —
 * and pops back as the head turns past the angle where the other plane wins. Daniel's seat is near the origin, and there it
 * happens to keep the right planes: 1997 measured clean, 2016 and 2026 not (the probe's numbers are in BUILD_LOG, S437).
 * Neither the batching nor the seat's cull was it (his A/B of 28 Nov, `?nobatch=1` and `?noseatcull=1`: "same as before").
 *
 * THE FIX: before the engine culls (Scene EVENT_PRECULL, after it has built its frustum), the camera's frustum is rebuilt as one
 * that holds BOTH eyes' frustums whole. For each of the six planes, each eye's own plane is a candidate; every corner of both eyes'
 * frustums (near and far) is tested against it, and the candidate is pushed out just far enough to hold them all. The candidate
 * that needed the least push is kept (for the left side that is the left eye's own left plane, which already holds the right eye's
 * frustum, so nothing is pushed). A frustum that holds both is never narrower than either eye: nothing either eye sees is culled.
 * It costs two 4 × 4 inversions and 96 dot products a frame. It changes nothing outside a headset (one view: the engine's own).
 *
 * A/B for his next run: `?eyecull=0` puts the engine's own two-eye frustum back (as before S437: the popping should return).
 * Only his Quest can say the popping is gone: headless Chrome emulates the views, not the Quest's own projections.
 */
import * as pc from 'playcanvas';
import { runtimeQuery } from '../edition';

type View = { projMat: pc.Mat4; viewOffMat: pc.Mat4 };

export interface XrEyeCull {
  /** false = the engine's own frustum (the A/B; `?eyecull=0` starts it false) */
  enabled: boolean;
  /** what the last headset frame did: its eyes' half-angles as the views report them, and how many planes it changed */
  readonly last: { eyes: string; changed: number };
  destroy(): void;
}

/** 4 × 4 column-major inverse in doubles (pc.Mat4 is float32: far corners at 1000 m lose centimetres) */
function invert(m: Float64Array, out: Float64Array): boolean {
  const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (!det) return false;
  const d = 1 / det;
  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * d; out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * d;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * d; out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * d;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * d; out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * d;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * d; out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * d;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * d; out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * d;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * d; out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * d;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * d; out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * d;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * d; out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * d;
  return true;
}

export function mountXrEyeCull(app: pc.AppBase, enabled = runtimeQuery().get('eyecull') !== '0'): XrEyeCull {
  const vp = new Float64Array(16), inv = new Float64Array(16);
  const vpMat = { data: vp } as unknown as pc.Mat4;
  const eyeF: pc.Frustum[] = [];
  /** both eyes' frustum corners, world space: 8 a view, flat x,y,z */
  const corners = new Float64Array(8 * 3 * 4);
  const last = { eyes: '', changed: 0 };
  let eyesFrame = -1;

  /** an eye's four half-angles (degrees), from its projection: what the next run's log reads */
  const angles = (p: Float32Array): string => {
    const deg = (r: number): number => Math.round(r * 180 / Math.PI);
    return `L${deg(Math.atan((1 - p[8]) / p[0]))}/R${deg(Math.atan((1 + p[8]) / p[0]))}/U${deg(Math.atan((1 + p[9]) / p[5]))}/D${deg(Math.atan((1 - p[9]) / p[5]))}`;
  };

  const onPreCull = (cc: pc.CameraComponent): void => {
    if (!api.enabled) return;
    const cam = cc?.camera as unknown as { xr?: { views?: { list?: View[] } } | null; frustum: pc.Frustum } | undefined;
    const views = cam?.xr?.views?.list;
    if (!cam || !views || views.length < 2) return;
    const n = Math.min(views.length, 4);
    // each eye: its own frustum (the engine's planes) and its eight corners in world space
    for (let k = 0; k < n; k++) {
      const P = views[k].projMat.data, V = views[k].viewOffMat.data;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let i = 0; i < 4; i++) s += P[i * 4 + r] * V[c * 4 + i];
        vp[c * 4 + r] = s;
      }
      (eyeF[k] ??= new pc.Frustum()).setFromMat4(vpMat);   // the engine's own planes, from the doubles (it reads `.data` only)
      if (!invert(vp, inv)) return;   // a degenerate view: leave the engine's frustum as it is
      for (let i = 0; i < 8; i++) {
        const x = i & 1 ? 1 : -1, y = i & 2 ? 1 : -1, z = i & 4 ? 1 : -1;
        const w = inv[3] * x + inv[7] * y + inv[11] * z + inv[15];
        const o = (k * 8 + i) * 3;
        corners[o] = (inv[0] * x + inv[4] * y + inv[8] * z + inv[12]) / w;
        corners[o + 1] = (inv[1] * x + inv[5] * y + inv[9] * z + inv[13]) / w;
        corners[o + 2] = (inv[2] * x + inv[6] * y + inv[10] * z + inv[14]) / w;
      }
    }
    if (eyesFrame !== app.frame && app.frame % 30 === 0) { eyesFrame = app.frame; last.eyes = views.slice(0, n).map((v) => angles(v.projMat.data)).join(' · '); }
    // each plane: of the eyes' own, the one that holds every corner of every eye with the least push outward
    let changed = 0;
    const out = cam.frustum.planes;
    for (let p = 0; p < 6; p++) {
      let best = -1, bestPush = Infinity, bestD = 0;
      for (let k = 0; k < n; k++) {
        const pl = eyeF[k].planes[p], nx = pl.normal.x, ny = pl.normal.y, nz = pl.normal.z;
        let need = -Infinity;
        for (let i = 0; i < n * 8; i++) { const v = -(nx * corners[i * 3] + ny * corners[i * 3 + 1] + nz * corners[i * 3 + 2]); if (v > need) need = v; }
        const d = Math.max(pl.distance, need + 1e-4), push = d - pl.distance;
        if (push < bestPush) { bestPush = push; best = k; bestD = d; }
      }
      const src = eyeF[best].planes[p];
      if (!src.normal.equals(out[p].normal) || Math.abs(out[p].distance - bestD) > 1e-6) changed++;
      out[p].normal.copy(src.normal); out[p].distance = bestD;
    }
    last.changed = changed;
  };
  app.scene.on('precull', onPreCull);
  const api: XrEyeCull = {
    enabled,
    last,
    destroy() { app.scene.off('precull', onPreCull); }
  };
  return api;
}
