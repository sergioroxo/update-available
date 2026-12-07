/**
 * ⚑ S489 (UiB job 45 Part A) — THE CAMP'S TV SPOT, DRAWN IN CODE. Runs in a browser page (tools/spot97/stills.mjs loads it into
 * headless Chrome). Every shot is drawn at 320 × 240 (twice the film's 160 × 120) and brought down afterwards with the 1997
 * web-movie look (Cinepak). Nothing here runs in the piece.
 *
 *   window.SPOT.draw(canvas, shot, manner, t)   shot 1–8; manner 'poly' (a low-poly figure, like the room's) | 'paint' (flat 1997
 *                                               video paint: the same figure, smooth and two-toned); t = 0..1 inside the shot
 *
 * One invented young man of about eighteen, the camp's oldest: never Daniel, Caleb or anyone else in the piece. Not traced from
 * the reference's actor; the twelve are not traced from the poster's crowd. The joke is the programme's polish (the foam, the
 * pasted twelve, the late reflection), never the young man. Colours are the film's own, as the teaching tapes' pictures are.
 */
(function () {
  const W = 320, H = 240;
  // ── vectors ──
  const v3 = (x, y, z) => ({ x, y, z });
  const add = (a, b) => v3(a.x + b.x, a.y + b.y, a.z + b.z);
  const sub = (a, b) => v3(a.x - b.x, a.y - b.y, a.z - b.z);
  const mul = (a, s) => v3(a.x * s, a.y * s, a.z * s);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const cross = (a, b) => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const norm = (a) => { const l = Math.hypot(a.x, a.y, a.z) || 1; return v3(a.x / l, a.y / l, a.z / l); };
  const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return v3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); };
  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return v3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); };
  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return v3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ── meshes: a face is { p: [v3…], c: [r,g,b], o: v3 (the part's centre, to point the normal outward), two?: true (no cull),
  //    glow?: true (unlit), decal?: number (drawn this much nearer) } ──
  function ellipsoid(rx, ry, rz, nLon, nLat, col, opt = {}) {
    const P = (i, j) => {
      const th = (i / nLon) * Math.PI * 2, ph = (j / nLat) * Math.PI;
      let p = v3(Math.sin(ph) * Math.sin(th) * rx, Math.cos(ph) * ry, Math.sin(ph) * Math.cos(th) * rz);
      return opt.deform ? opt.deform(p, th, ph) : p;
    };
    const out = [];
    for (let i = 0; i < nLon; i++) for (let j = 0; j < nLat; j++) {
      const th = ((i + 0.5) / nLon) * Math.PI * 2, ph = ((j + 0.5) / nLat) * Math.PI;
      if (opt.keep && !opt.keep(th, ph)) continue;
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      const pts = j === 0 ? [a, c, d] : j === nLat - 1 ? [a, b, c] : [a, b, c, d];
      out.push({ p: pts, c: typeof col === 'function' ? col(th, ph) : col, o: v3(0, 0, 0), two: !!opt.two });
    }
    return out;
  }
  function box(w, h, d, col) {
    const x = w / 2, y = h / 2, z = d / 2;
    const V = [v3(-x, -y, -z), v3(x, -y, -z), v3(x, y, -z), v3(-x, y, -z), v3(-x, -y, z), v3(x, -y, z), v3(x, y, z), v3(-x, y, z)];
    return [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]].map((f) => ({ p: f.map((i) => V[i]), c: col, o: v3(0, 0, 0) }));
  }
  /** a tube between two points (an arm, a neck, a paddle shaft) */
  function tube(a, b, r0, r1, seg, col, caps = true) {
    const ax = norm(sub(b, a));
    const t0 = Math.abs(ax.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0);
    const u = norm(cross(ax, t0)), w = cross(ax, u);
    const ring = (c, r) => Array.from({ length: seg }, (_, i) => { const t = (i / seg) * Math.PI * 2; return add(c, add(mul(u, Math.cos(t) * r), mul(w, Math.sin(t) * r))); });
    const A = ring(a, r0), B = ring(b, r1), o = mul(add(a, b), 0.5), out = [];
    for (let i = 0; i < seg; i++) out.push({ p: [A[i], A[(i + 1) % seg], B[(i + 1) % seg], B[i]], c: col, o });
    if (caps) { out.push({ p: [...A].reverse(), c: col, o }); out.push({ p: B, c: col, o }); }
    return out;
  }
  /** a loft of horizontal ellipses (the torso): rings [[y, rx, rz, dz]] */
  function loft(rings, seg, col) {
    const R = rings.map(([y, rx, rz, dz = 0]) => Array.from({ length: seg }, (_, i) => { const t = (i / seg) * Math.PI * 2; return v3(Math.sin(t) * rx, y, Math.cos(t) * rz + dz); }));
    const out = [];
    for (let k = 0; k < R.length - 1; k++) {
      const o = v3(0, (rings[k][0] + rings[k + 1][0]) / 2, 0);
      for (let i = 0; i < seg; i++) out.push({ p: [R[k][i], R[k][(i + 1) % seg], R[k + 1][(i + 1) % seg], R[k + 1][i]], c: typeof col === 'function' ? col(i / seg, k) : col, o });
    }
    out.push({ p: [...R[0]], c: typeof col === 'function' ? col(0, 0) : col, o: v3(0, rings[0][0] - 1, 0) });
    return out;
  }
  const map = (faces, fn) => faces.map((f) => ({ ...f, p: f.p.map(fn), o: fn(f.o) }));
  const at = (faces, d) => map(faces, (p) => add(p, d));

  // ── camera and drawing ──
  function camera(pos, target, fov = 50) {
    const f = norm(sub(target, pos)), r = norm(cross(f, v3(0, 1, 0))), u = cross(r, f);
    const foc = (H / 2) / Math.tan((fov * Math.PI) / 360);
    return { pos, f, r, u, foc, view: (p) => { const d = sub(p, pos); return v3(dot(d, r), dot(d, u), dot(d, f)); } };
  }
  const proj = (cam, q) => [W / 2 + (q.x / q.z) * cam.foc, H / 2 - (q.y / q.z) * cam.foc];

  /** lights: [{ p: v3 (a lamp) | d: v3 (a direction it comes from), c: [r,g,b] 0..1, k }] ; amb [r,g,b] */
  function render(ctx, cam, faces, light, manner, opt = {}) {
    const outline = opt.outline && manner === 'paint';
    const list = [];
    for (const f of faces) {
      const q = f.p.map(cam.view);
      if (q.some((v) => v.z < 0.02)) continue;
      let n = norm(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      const cen = mul(f.p.reduce((s, p) => add(s, p), v3(0, 0, 0)), 1 / f.p.length);
      if (dot(n, sub(cen, f.o)) < 0) n = mul(n, -1);
      const toCam = sub(cam.pos, cen);
      if (!f.two && dot(n, toCam) < 0) continue;
      if (f.two && dot(n, toCam) < 0) n = mul(n, -1);
      const depth = q.reduce((s, v) => s + v.z, 0) / q.length - (f.decal || 0);
      list.push({ f, q, n, cen, depth });
    }
    list.sort((a, b) => b.depth - a.depth);
    if (outline) {
      ctx.save(); ctx.fillStyle = ctx.strokeStyle = '#2a1a1a'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
      for (const it of list) { if (it.f.decal) continue; ctx.beginPath(); it.q.forEach((v, i) => { const [x, y] = proj(cam, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    for (const it of list) {
      const { f, q, n, cen } = it;
      let col;
      if (f.glow) col = f.c;
      else {
        let r = light.amb[0], g = light.amb[1], b = light.amb[2];
        for (const L of light.l) {
          const dir = L.p ? norm(sub(L.p, cen)) : norm(L.d);
          const fall = L.p ? 1 / (1 + 1.6 * dot(sub(L.p, cen), sub(L.p, cen))) : 1;   // a lamp's light falls off with distance
          let k = Math.max(0, dot(n, dir)) * L.k * fall;
          r += k * L.c[0]; g += k * L.c[1]; b += k * L.c[2];
        }
        if (manner === 'paint') {   // flat paint: the light's colour kept, its strength cut to two tones
          const lum = (r + g + b) / 3, tone = lum > 0.6 ? 1.0 : 0.66;
          r *= tone / lum; g *= tone / lum; b *= tone / lum;
        }
        col = [f.c[0] * r, f.c[1] * g, f.c[2] * b];
      }
      ctx.fillStyle = `rgb(${clamp(col[0], 0, 255) | 0},${clamp(col[1], 0, 255) | 0},${clamp(col[2], 0, 255) | 0})`;
      ctx.beginPath();
      q.forEach((v, i) => { const [x, y] = proj(cam, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.closePath(); ctx.fill();
      if (manner === 'poly' || opt.seams) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke(); }   // no hairline gaps
      else { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.9; ctx.stroke(); }
    }
  }

  // ── the young man ──
  const SKIN = hex('#e2a98c'), SKIN_D = hex('#c98c70'), LIP = hex('#b86a62'), HAIR = hex('#6a4a30'), HAIR_WET = hex('#4a3220');
  const TEE = hex('#8d9296'), POLO = hex('#9fd0ee'), TIE = hex('#c22f3a'), WHITE = hex('#f4f4f0'), DARK = hex('#2a2020');
  const RX = 0.075, RY = 0.1, RZ = 0.09;
  const surf = (x, y, lift = 0.003) => { const k = 1 - (x / RX) ** 2 - (y / RY) ** 2; return v3(x, y, RZ * Math.sqrt(Math.max(0.02, k)) * (y < 0 ? 1 + 0.06 * (-y / RY) : 1) + lift); };
  /** a flat shape laid on the face: pts in face x/y */
  const decal = (pts, col, lift = 0.003, glow = false) => ({ p: pts.map(([x, y]) => surf(x, y, lift)), c: col, o: v3(0, 0, 0), decal: 0.02, glow });

  /**
   * opt: { look: 'before'|'after', mouth: 'unsure'|'smile'|'flat', eyes: 'open'|'shut', arms: { r: [shoulderRot…], l: … } (poses below),
   *        razor: bool, foam: 0|1|2, gleam: bool, seg: detail }
   * Origin: the head's centre; the face looks along +z; `arms.r` is the arm on +x (his left, as he faces +z).
   */
  function youngMan(opt) {
    const hi = opt.manner === 'paint';
    const nl = hi ? 40 : 9, nt = hi ? 28 : 7, after = opt.look === 'after';
    const F = [];
    // the head: a jaw that narrows, a chin a little forward
    F.push(...ellipsoid(RX, RY, RZ, nl, nt, SKIN, { deform: (p) => {
      if (p.y < 0) { const t = -p.y / RY; p = v3(p.x * (1 - 0.3 * t * t), p.y, p.z > 0 ? p.z * (1 + 0.06 * t) : p.z * (1 - 0.35 * t)); }
      return p;
    } }));
    // the nose
    const nb = [v3(-0.013, -0.012, 0.086), v3(0.013, -0.012, 0.086), v3(0, 0.022, 0.087)], tip = v3(0, -0.014, 0.112);
    const no = v3(0, 0, 0.07);
    F.push({ p: [nb[0], tip, nb[2]], c: SKIN, o: no }, { p: [nb[1], nb[2], tip], c: SKIN, o: no }, { p: [nb[0], nb[1], tip], c: SKIN_D, o: no });
    // the ears
    for (const s of [-1, 1]) F.push(...at(ellipsoid(0.012, 0.026, 0.018, hi ? 10 : 5, hi ? 6 : 4, SKIN_D), v3(s * 0.074, -0.004, -0.008)));
    // the neck
    F.push(...tube(v3(0, -0.07, -0.015), v3(0, -0.18, -0.02), 0.05, 0.055, hi ? 18 : 7, SKIN, false));
    // the hair: a cap with a hairline high at the front, low at the back
    const hairCol = after ? HAIR_WET : HAIR;
    F.push(...ellipsoid(RX * 1.08, RY * (after ? 1.04 : 1.1), RZ * 1.07, nl, nt, hairCol, {
      keep: (th, ph) => { const y = Math.cos(ph), f = Math.cos(th); return y > (f > 0 ? 0.28 + 0.3 * f ** 1.5 : 0.28 + 0.62 * f); },
      deform: (p, th) => after ? p : v3(p.x > 0 ? p.x * 0.93 : p.x * 1.04, p.y * (p.x > 0 ? 0.97 : 1.05), p.z),   // flat on the side he slept on
    }));
    if (!after) {   // the crown sticking up from sleep
      const cw = v3(-0.01, 0.108, -0.035);
      for (const [dx, dz, h] of [[0, 0, 0.05], [0.02, 0.015, 0.035], [-0.022, 0.01, 0.04], [0.005, -0.025, 0.032]]) {
        const b = [v3(cw.x + dx - 0.012, cw.y - 0.01, cw.z + dz - 0.01), v3(cw.x + dx + 0.012, cw.y - 0.01, cw.z + dz - 0.01), v3(cw.x + dx, cw.y - 0.01, cw.z + dz + 0.014)];
        const t = v3(cw.x + dx * 1.8, cw.y + h, cw.z + dz * 1.8 - 0.02), o = v3(cw.x + dx, cw.y - 0.02, cw.z + dz);
        F.push({ p: [b[0], b[1], t], c: HAIR, o }, { p: [b[1], b[2], t], c: HAIR, o }, { p: [b[2], b[0], t], c: HAIR, o });
      }
    } else {   // the wet-combed side parting: a pale line and two shines
      const part = (z) => { const y = RY * 1.04 * Math.sqrt(Math.max(0, 1 - (0.032 / (RX * 1.08)) ** 2 - (z / (RZ * 1.07)) ** 2)); return v3(0.032, y + 0.002, z); };
      for (let i = 0; i < 6; i++) { const z0 = 0.07 - i * 0.022, z1 = z0 - 0.022; F.push({ p: [part(z0), add(part(z0), v3(0.004, -0.001, 0)), add(part(z1), v3(0.004, -0.001, 0)), part(z1)], c: hex('#d8b890'), o: v3(0, 0, 0), decal: 0.03, glow: true }); }
      for (const dx of [-0.03, -0.005]) for (let i = 0; i < 4; i++) { const z0 = 0.05 - i * 0.025; const p0 = v3(dx, RY * 1.02, z0 - 0.01); F.push({ p: [add(p0, v3(0, 0.004, 0.012)), add(p0, v3(0.006, 0.004, 0.012)), add(p0, v3(0.006, 0.002, -0.006)), add(p0, v3(0, 0.002, -0.006))], c: hex('#a88a6a'), o: v3(0, 0, 0), decal: 0.03, glow: true }); }
    }
    // the eyes, the brows, the mouth
    for (const s of [-1, 1]) {
      const ex = s * 0.031, ey = 0.012;
      if (opt.eyes === 'shut') F.push(decal([[ex - 0.008, ey], [ex + 0.008, ey], [ex + 0.008, ey - 0.0025], [ex - 0.008, ey - 0.0025]], DARK));
      else {
        F.push(decal([[ex - 0.01, ey], [ex - 0.005, ey + 0.0055], [ex + 0.005, ey + 0.0055], [ex + 0.01, ey], [ex + 0.005, ey - 0.0048], [ex - 0.005, ey - 0.0048]], WHITE));
        const ix = ex + (opt.gaze ?? 0) * 0.003;
        F.push(decal([[ix - 0.0035, ey + 0.0035], [ix + 0.0035, ey + 0.0035], [ix + 0.0035, ey - 0.0035], [ix - 0.0035, ey - 0.0035]], hex('#3a2a22'), 0.0045));
      }
      const inner = opt.mouth === 'unsure' ? 0.011 : opt.mouth === 'smile' ? 0.003 : -0.002;
      const bx0 = s * 0.017, bx1 = s * 0.044, by = 0.03;
      F.push(decal([[bx0, by + inner], [bx1, by], [bx1, by - 0.004], [bx0, by + inner - 0.004]], hairCol, 0.004));
    }
    if (opt.mouth === 'smile') {   // the catalogue smile: all the teeth
      F.push(decal([[-0.026, -0.04], [-0.012, -0.052], [0.012, -0.052], [0.026, -0.04], [0.012, -0.045], [-0.012, -0.045]], hex('#7a2a2a'), 0.004));
      F.push(decal([[-0.022, -0.041], [-0.011, -0.049], [0.011, -0.049], [0.022, -0.041], [0.011, -0.044], [-0.011, -0.044]], WHITE, 0.005, true));
    } else F.push(decal([[-0.016, -0.045], [0.016, -0.045], [0.016, -0.049], [-0.016, -0.049]], LIP, 0.004));
    // the body: a grey t-shirt before; after, a polo and a tie (only his face is bare)
    const shirt = after ? POLO : TEE, seg = hi ? 24 : 8;
    F.push(...at(loft([[-0.17, 0.07, 0.06, -0.02], [-0.2, 0.16, 0.09, -0.02], [-0.25, 0.21, 0.11, -0.02], [-0.45, 0.19, 0.11, -0.01], [-0.72, 0.17, 0.1, 0]], seg, shirt), v3(0, 0, 0)));
    if (after) {
      const o = v3(0, -0.2, 0);
      F.push({ p: [v3(-0.055, -0.165, 0.03), v3(-0.005, -0.205, 0.07), v3(-0.07, -0.215, 0.06)], c: WHITE, o: v3(0, -0.3, -0.05), decal: 0.02 });
      F.push({ p: [v3(0.055, -0.165, 0.03), v3(0.005, -0.205, 0.07), v3(0.07, -0.215, 0.06)], c: WHITE, o: v3(0, -0.3, -0.05), decal: 0.02 });
      F.push({ p: [v3(-0.014, -0.19, 0.075), v3(0.014, -0.19, 0.075), v3(0.01, -0.215, 0.085), v3(-0.01, -0.215, 0.085)], c: TIE, o: v3(0, -0.3, -0.05), decal: 0.025 });
      F.push({ p: [v3(-0.01, -0.215, 0.085), v3(0.01, -0.215, 0.085), v3(0.026, -0.4, 0.11), v3(0, -0.43, 0.112), v3(-0.026, -0.4, 0.11)], c: TIE, o: v3(0, -0.3, -0.05), decal: 0.025 });
      for (let i = 0; i < 4; i++) { const y = -0.25 - i * 0.042; F.push({ p: [v3(-0.016 - i * 0.002, y, 0.092 + i * 0.004), v3(0.016 + i * 0.002, y - 0.014, 0.092 + i * 0.004), v3(0.016 + i * 0.002, y - 0.02, 0.093 + i * 0.004), v3(-0.016 - i * 0.002, y - 0.006, 0.093 + i * 0.004)], c: hex('#f0c040'), o: v3(0, -0.3, -0.05), decal: 0.03 }); }
    } else F.push({ p: Array.from({ length: 10 }, (_, i) => { const t = Math.PI * (0.15 + 0.7 * i / 9); return v3(-Math.cos(t) * 0.07, -0.172 - Math.sin(t) * 0.012, 0.045 + Math.sin(t) * 0.02); }), c: hex('#6d7276'), o: v3(0, -0.3, -0.05), decal: 0.02 });
    // the arms: shoulder → elbow → wrist, each { e: v3 elbow, w: v3 wrist, hand: 'fist'|'thumb'|'razor'|'open' }
    for (const side of ['r', 'l']) {
      const A = opt.arms?.[side]; if (!A) continue;
      const s = side === 'r' ? 1 : -1, sh = v3(s * 0.19, -0.23, -0.01);
      F.push(...tube(sh, A.e, 0.045, 0.04, hi ? 14 : 6, after && !A.bare ? POLO : (A.sleeve === false ? SKIN : TEE)));
      if (!after && A.sleeve !== false) F.push(...tube(add(sh, mul(sub(A.e, sh), 0.55)), A.e, 0.04, 0.037, hi ? 14 : 6, SKIN));
      if (after) F.push(...tube(add(sh, mul(sub(A.e, sh), 0.5)), A.e, 0.041, 0.037, hi ? 14 : 6, SKIN));
      F.push(...tube(A.e, A.w, 0.036, 0.03, hi ? 14 : 6, SKIN));
      const ax = norm(sub(A.w, A.e)), hc = add(A.w, mul(ax, 0.04));
      F.push(...at(map(box(0.06, 0.07, 0.05, SKIN), (p) => p), hc));
      if (A.hand === 'thumb') F.push(...tube(add(hc, v3(0, 0.03, 0.01)), add(hc, v3(0, 0.085, 0.012)), 0.012, 0.011, hi ? 10 : 5, SKIN));
      if (A.hand === 'razor') {
        const r0 = add(hc, v3(0, 0.02, 0.02)), r1 = add(r0, mul(norm(A.razorDir ?? v3(0, 1, 0.3)), 0.11));
        F.push(...tube(r0, r1, 0.008, 0.008, 5, hex('#2b6fd0')));
        const head = at(box(0.045, 0.018, 0.012, hex('#d8dde4')), r1);
        F.push(...head);
        if (opt.gleam) F.push({ p: [add(r1, v3(-0.022, 0.006, 0.008)), add(r1, v3(0.022, 0.006, 0.008)), add(r1, v3(0.022, 0.002, 0.008)), add(r1, v3(-0.022, 0.002, 0.008))], c: [255, 255, 255], o: r1, glow: true, two: true, decal: 0.02 });
      }
    }
    // the foam
    if (opt.foam) {
      const blobs = opt.foam === 2
        ? [[-0.06, -0.02, 0.05, 0.035], [-0.07, 0.01, 0.03, 0.035], [-0.075, 0.04, 0.0, 0.03], [-0.065, 0.065, -0.01, 0.028], [-0.05, -0.05, 0.06, 0.035], [-0.03, -0.075, 0.07, 0.03], [-0.085, -0.01, -0.01, 0.03], [-0.04, -0.03, 0.08, 0.025], [-0.09, 0.03, -0.03, 0.03], [-0.07, -0.06, 0.03, 0.03], [-0.02, -0.06, 0.085, 0.022]]
        : [[-0.05, -0.04, 0.06, 0.02], [-0.06, -0.015, 0.05, 0.018], [-0.035, -0.058, 0.07, 0.017]];
      for (const [x, y, z, r] of blobs) F.push(...at(ellipsoid(r, r * 0.85, r, hi ? 12 : 6, hi ? 8 : 4, hex('#fbfdff')), v3(x, y, z)));
    }
    if (opt.gleam) {   // the catalogue jaw: one clean stroke and its sparkle
      F.push({ p: [surf(0.035, -0.055, 0.006), surf(0.06, -0.03, 0.006), surf(0.063, -0.024, 0.006), surf(0.038, -0.05, 0.006)], c: hex('#fff3e0'), o: v3(0, 0, 0), glow: true, decal: 0.03 });
    }
    return F;
  }
  /** place a model: turn it (yaw) and stand its head at `head` */
  const place = (F, head, yaw = 0, roll = 0, pitch = 0) => map(F, (p) => add(rotY(rotX(rotZ(p, roll), pitch), yaw), head));

  // ── 2D helpers: chrome, gold, flare, stars, sunrise ──
  function chrome(ctx, text, x, y, size, opt = {}) {
    ctx.save(); ctx.translate(x, y); if (opt.rot) ctx.rotate(opt.rot); if (opt.sx) ctx.scale(opt.sx, 1);
    ctx.font = `${size}px ${opt.font || 'Impact'}`; ctx.textAlign = opt.align || 'center'; ctx.textBaseline = 'alphabetic';
    const depth = Math.max(2, Math.round(size * 0.14));
    for (let i = depth; i > 0; i--) { ctx.fillStyle = i === depth ? '#0c0820' : '#2a2050'; ctx.fillText(text, i * 0.55, i * 0.8); }
    const g = ctx.createLinearGradient(0, -size * 0.78, 0, size * 0.04);
    g.addColorStop(0, '#f4fbff'); g.addColorStop(0.3, '#8cc4f4'); g.addColorStop(0.49, '#ffffff'); g.addColorStop(0.51, '#4a2c18');
    g.addColorStop(0.7, '#c88a48'); g.addColorStop(0.9, '#ffe8b8'); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.fillText(text, 0, 0);
    ctx.lineWidth = Math.max(1, size * 0.035); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.strokeText(text, 0, 0);
    const w = ctx.measureText(text).width;
    ctx.restore();
    return w * (opt.sx || 1);
  }
  function gold(ctx, text, x, y, size, opt = {}) {
    ctx.save(); ctx.font = `${opt.weight || 'bold italic'} ${size}px ${opt.font || 'Georgia'}`; ctx.textAlign = opt.align || 'center';
    ctx.fillStyle = '#2a1608'; ctx.fillText(text, x + 1.5, y + 1.5);
    const g = ctx.createLinearGradient(0, y - size, 0, y);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.45, '#f0c040'); g.addColorStop(0.55, '#a8701a'); g.addColorStop(1, '#ffe08a');
    ctx.fillStyle = g; ctx.fillText(text, x, y); ctx.restore();
  }
  function sparkle(ctx, x, y, r, a = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.16, y - r * 0.16); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.16, y + r * 0.16);
    ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.16, y + r * 0.16); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.16, y - r * 0.16); ctx.closePath(); ctx.fill();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function flare(ctx, x, y, s = 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const core = ctx.createRadialGradient(x, y, 0, x, y, 46 * s); core.addColorStop(0, 'rgba(255,255,240,1)'); core.addColorStop(0.15, 'rgba(255,240,200,0.8)'); core.addColorStop(1, 'rgba(255,180,120,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, 46 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,230,0.7)'; ctx.beginPath(); ctx.ellipse(x, y, 150 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, 2 * s, 40 * s, 0, 0, Math.PI * 2); ctx.fill();
    const cx = W / 2, cy = H / 2, dx = cx - x, dy = cy - y;
    for (const [k, r, c] of [[0.5, 10, '120,200,255'], [0.9, 18, '255,120,200'], [1.25, 7, '160,255,160'], [1.6, 26, '255,200,90'], [2.0, 12, '150,140,255']]) {
      const px = x + dx * k * 1.2, py = y + dy * k * 1.2;
      ctx.fillStyle = `rgba(${c},0.22)`; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; const qx = px + Math.cos(a) * r * s, qy = py + Math.sin(a) * r * s; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function starPath(ctx, cx, cy, R, rot = -Math.PI / 2, fresh = true) {
    if (fresh) ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.42 : R, a = rot + (i / 10) * Math.PI * 2; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }
  function sunrise(ctx, horizon = 150, rays = true, turn = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, '#3a2a78'); g.addColorStop(0.45, '#c8508a'); g.addColorStop(0.75, '#ff8a50'); g.addColorStop(1, '#ffd870');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
    if (rays) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,160,0.13)';
      for (let i = 0; i < 16; i++) { const a0 = turn + (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16; ctx.beginPath(); ctx.moveTo(W / 2, horizon); ctx.lineTo(W / 2 + Math.cos(a0) * 500, horizon + Math.sin(a0) * 500); ctx.lineTo(W / 2 + Math.cos(a1) * 500, horizon + Math.sin(a1) * 500); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    const s = ctx.createRadialGradient(W / 2, horizon, 0, W / 2, horizon, 60); s.addColorStop(0, '#fffbe0'); s.addColorStop(0.35, '#ffe890'); s.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = s; ctx.beginPath(); ctx.arc(W / 2, horizon, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a3a'; ctx.beginPath(); ctx.moveTo(0, horizon + 4);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, horizon - 6 + Math.sin(x * 0.03) * 7 + Math.sin(x * 0.11) * 3);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }

  // ── the bathroom ──
  const WALL_Z = -0.45;
  function bathroom(after, mirrorOnly = false) {
    const F = [];
    // the tiles, warm green, and the grout behind them
    F.push({ p: [v3(-1.4, 0.6, WALL_Z - 0.01), v3(1.4, 0.6, WALL_Z - 0.01), v3(1.4, 2.6, WALL_Z - 0.01), v3(-1.4, 2.6, WALL_Z - 0.01)], c: hex('#c8cfb0'), o: v3(0, 1.5, 0), two: true });
    if (!mirrorOnly) for (let i = -9; i < 9; i++) for (let j = 0; j < 13; j++) {
      const x = i * 0.15, y = 0.6 + j * 0.15;
      if (x > -0.34 && x < 0.32 && y > 1.28 && y < 1.98) continue;   // behind the mirror
      const shade = 0.92 + (((i * 7 + j * 13) % 5) / 40);
      F.push({ p: [v3(x + 0.006, y + 0.006, WALL_Z), v3(x + 0.144, y + 0.006, WALL_Z), v3(x + 0.144, y + 0.144, WALL_Z), v3(x + 0.006, y + 0.144, WALL_Z)], c: hex('#6f9e72').map((c) => c * shade), o: v3(0, 1.5, 0), two: true });
    }
    // the side walls (the camera sees them in the side shots): plain on the left, tiled on the right
    if (!mirrorOnly) for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) {
      const z = WALL_Z + i * 0.15, y = 0.6 + j * 0.15, x = 0.75, shade = 0.9 + (((i * 5 + j * 11) % 5) / 40);
      F.push({ p: [v3(x, y + 0.006, z + 0.006), v3(x, y + 0.006, z + 0.144), v3(x, y + 0.144, z + 0.144), v3(x, y + 0.144, z + 0.006)], c: hex('#5f8c62').map((c) => c * shade), o: v3(0, 1.5, 0), two: true });
    }
    if (!mirrorOnly) F.push({ p: [v3(0.751, 0.6, WALL_Z), v3(0.751, 0.6, 0.9), v3(0.751, 2.6, 0.9), v3(0.751, 2.6, WALL_Z)], c: hex('#c8cfb0'), o: v3(0, 1.5, 0), two: true });
    F.push({ p: [v3(-0.75, 0.6, WALL_Z), v3(-0.75, 0.6, 0.9), v3(-0.75, 2.6, 0.9), v3(-0.75, 2.6, WALL_Z)], c: hex('#86ab84'), o: v3(0, 1.5, 0), two: true });
    // the back wall and the door (seen from the mirror)
    if (!mirrorOnly) {
      F.push({ p: [v3(-0.75, 0.6, 0.9), v3(0.75, 0.6, 0.9), v3(0.75, 2.6, 0.9), v3(-0.75, 2.6, 0.9)], c: hex('#9cb894'), o: v3(0, 1.5, 0), two: true });
      F.push({ p: [v3(-0.5, 0.6, 0.89), v3(0.1, 0.6, 0.89), v3(0.1, 2.15, 0.89), v3(-0.5, 2.15, 0.89)], c: hex('#e6dcc8'), o: v3(0, 1.5, 0), two: true });
      F.push({ p: [v3(-0.44, 0.7, 0.88), v3(0.04, 0.7, 0.88), v3(0.04, 2.08, 0.88), v3(-0.44, 2.08, 0.88)], c: hex('#d8ccb4'), o: v3(0, 1.5, 0), two: true });
    }
    // the mirror's frame
    const fr = hex('#d8d0c0');
    F.push({ p: [v3(-0.33, 1.3, WALL_Z + 0.01), v3(0.33, 1.3, WALL_Z + 0.01), v3(0.33, 1.33, WALL_Z + 0.01), v3(-0.33, 1.33, WALL_Z + 0.01)], c: fr, o: v3(0, 1.6, 0), two: true });
    F.push({ p: [v3(-0.33, 1.97, WALL_Z + 0.01), v3(0.33, 1.97, WALL_Z + 0.01), v3(0.33, 2.0, WALL_Z + 0.01), v3(-0.33, 2.0, WALL_Z + 0.01)], c: fr, o: v3(0, 1.6, 0), two: true });
    F.push({ p: [v3(-0.33, 1.3, WALL_Z + 0.01), v3(-0.3, 1.3, WALL_Z + 0.01), v3(-0.3, 2.0, WALL_Z + 0.01), v3(-0.33, 2.0, WALL_Z + 0.01)], c: fr, o: v3(0, 1.6, 0), two: true });
    F.push({ p: [v3(0.3, 1.3, WALL_Z + 0.01), v3(0.33, 1.3, WALL_Z + 0.01), v3(0.33, 2.0, WALL_Z + 0.01), v3(0.3, 2.0, WALL_Z + 0.01)], c: fr, o: v3(0, 1.6, 0), two: true });
    // the round light over the mirror (and after, a second one comes on)
    for (const x of after ? [-0.2, 0.2] : [0]) {
      F.push(...at(ellipsoid(0.06, 0.06, 0.035, 10, 6, [255, 246, 214]).map((f) => ({ ...f, glow: true })), v3(x, 2.1, WALL_Z + 0.04)));
      F.push(...at(box(0.03, 0.03, 0.05, hex('#c8c0a8')), v3(x, 2.1, WALL_Z + 0.015)));
    }
    // the basin, its tap, the can of foam on its edge
    F.push(...at(box(0.62, 0.1, 0.42, hex('#eef0ea')), v3(0, 1.02, WALL_Z + 0.21)));
    F.push(...at(box(0.5, 0.04, 0.32, hex('#b8c4c4')), v3(0, 1.075, WALL_Z + 0.22)));
    F.push(...tube(v3(0, 1.08, WALL_Z + 0.05), v3(0, 1.17, WALL_Z + 0.05), 0.014, 0.014, 6, hex('#c8d4dc')));
    F.push(...tube(v3(0, 1.17, WALL_Z + 0.05), v3(0, 1.16, WALL_Z + 0.14), 0.012, 0.01, 6, hex('#c8d4dc')));
    F.push(...tube(v3(0.24, 1.07, WALL_Z + 0.33), v3(0.24, 1.25, WALL_Z + 0.33), 0.032, 0.032, 8, (after ? hex('#e8f0ff') : hex('#dfe6f0'))));
    F.push(...tube(v3(0.24, 1.15, WALL_Z + 0.33), v3(0.24, 1.19, WALL_Z + 0.33), 0.0325, 0.0325, 8, hex('#3070c8'), false));
    F.push(...tube(v3(0.24, 1.25, WALL_Z + 0.33), v3(0.24, 1.29, WALL_Z + 0.33), 0.02, 0.016, 6, hex('#f0f0f0')));
    return F;
  }
  const MIRROR = [v3(-0.3, 1.33, WALL_Z + 0.012), v3(0.3, 1.33, WALL_Z + 0.012), v3(0.3, 1.97, WALL_Z + 0.012), v3(-0.3, 1.97, WALL_Z + 0.012)];
  const reflect = (F) => map(F, (p) => v3(p.x, p.y, 2 * (WALL_Z + 0.012) - p.z));

  function bathLight(after, asMirror = false) {
    if (asMirror) return { amb: [0.4, 0.42, 0.4], l: [   // the mirror's own view: the lamps above the lens kept soft, a frontal light, the basin's bounce
      { p: v3(-0.2, 2.1, WALL_Z + 0.12), c: [1.05, 0.98, 0.85], k: 0.55 }, { p: v3(0.2, 2.1, WALL_Z + 0.12), c: [1.05, 0.98, 0.85], k: 0.55 },
      { d: v3(0, 0.1, -1), c: [0.6, 0.58, 0.55], k: 0.6 }, { d: v3(0, -0.6, -1), c: [0.5, 0.48, 0.44], k: 0.55 }] };
    const l = [{ p: v3(0, 2.1, WALL_Z + 0.12), c: [1.05, 0.92, 0.72], k: 1.5 }, { d: after ? v3(-0.4, 0.25, -1) : v3(-1, 0.35, -0.4), c: after ? [0.55, 0.53, 0.5] : [0.45, 0.55, 0.72], k: after ? 0.55 : 0.9 }, { d: v3(0, -0.6, -1), c: [0.5, 0.48, 0.44], k: 0.8 }];
    if (after) l.push({ p: v3(-0.2, 2.1, WALL_Z + 0.12), c: [1.05, 0.98, 0.85], k: 0.9 }, { p: v3(0.2, 2.1, WALL_Z + 0.12), c: [1.05, 0.98, 0.85], k: 0.9 });
    return { amb: after ? [0.34, 0.36, 0.34] : [0.26, 0.31, 0.3], l };
  }
  /** the room, the reflection in the mirror, then the young man; `real` and `mirrored` are his two models (the reflection may run late) */
  function bathScene(ctx, cam, after, real, mirrored, manner, asMirror = false) {
    const L = bathLight(after, asMirror);
    ctx.fillStyle = after ? '#b8c8a8' : '#7c9070'; ctx.fillRect(0, 0, W, H);
    render(ctx, cam, asMirror ? bathroom(after).filter((f) => f.p.every((p) => p.z > -0.3)) : bathroom(after), L, manner);
    // the mirror: its glass, then what it shows (not when the camera stands where the glass is)
    if (!asMirror) {
    ctx.save();
    ctx.beginPath(); MIRROR.map(cam.view).forEach((q, i) => { const [x, y] = proj(cam, q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.clip();
    ctx.fillStyle = after ? '#a6c0a4' : '#6a8466'; ctx.fillRect(0, 0, W, H);
    const room = bathroom(after, true).filter((f) => f.p.every((p) => p.z > WALL_Z + 0.02));
    render(ctx, cam, reflect(room), L, manner);
    render(ctx, cam, reflect(mirrored), L, manner, { outline: true });
    ctx.fillStyle = after ? 'rgba(230,255,250,0.10)' : 'rgba(160,200,190,0.16)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    }
    render(ctx, cam, real, L, manner, { outline: true });
    // the lamps' glow
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const x of asMirror ? [] : after ? [-0.2, 0.2] : [0]) {
      const q = cam.view(v3(x, 2.1, WALL_Z + 0.06)); if (q.z <= 0.05) continue;
      const [sx, sy] = proj(cam, q), r = Math.min(70, 90 * (0.6 / q.z));
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, 'rgba(255,240,200,0.75)'); g.addColorStop(0.3, 'rgba(255,220,160,0.25)'); g.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // poses (in the model's frame: the face looks +z; `r` is the arm on +x)
  const ARMS = {
    razorUnsure: { l: { e: v3(-0.24, -0.36, 0.14), w: v3(-0.15, -0.1, 0.27), hand: 'razor', razorDir: v3(0.15, 0.95, 0.1) } },
    thumbUp: { l: { e: v3(-0.33, -0.3, 0.05), w: v3(-0.29, -0.02, 0.1), hand: 'thumb' } },
    thumbHalf: { l: { e: v3(-0.33, -0.34, 0.05), w: v3(-0.34, -0.24, 0.16), hand: 'thumb' } },
    thumbDown: { r: { e: v3(0.22, -0.48, 0.06), w: v3(0.21, -0.62, 0.1), hand: 'fist' } },
    yes: { r: { e: v3(0.3, -0.08, 0.02), w: v3(0.36, 0.12, 0.03), hand: 'fist' }, l: { e: v3(-0.3, -0.08, 0.02), w: v3(-0.36, 0.12, 0.03), hand: 'fist' } },
    paddle: { r: { e: v3(0.2, -0.38, 0.2), w: v3(0.08, -0.32, 0.32), hand: 'fist' }, l: { e: v3(-0.2, -0.3, 0.16), w: v3(-0.04, -0.12, 0.3), hand: 'fist' } },
    guitar: { r: { e: v3(0.22, -0.45, 0.12), w: v3(0.08, -0.5, 0.25), hand: 'fist' }, l: { e: v3(-0.25, -0.4, 0.18), w: v3(-0.32, -0.36, 0.34), hand: 'fist' } },
  };

  // ── the shots ──
  const HEAD = v3(0.0, 1.63, -0.06);
  const CAMS = {   // [position, target, fov]
    side: [[-0.6, 1.62, -0.3], [-0.12, 1.66, -0.16], 46],
    shoulder: [[0.15, 1.95, 0.36], [-0.03, 1.58, -0.62], 42],
    mirror: [[0.0, 1.66, -0.95], [0.0, 1.58, -0.06], 30],
  };
  const cam = (k) => { const [p, t, f] = CAMS[k]; return camera(v3(...p), v3(...t), f); };
  const SHOTS = {};
  // 1 · the mirror, before: dawn, one round light; he looks at the razor as if it were a test
  SHOTS[1] = (ctx, m) => {
    const c = cam('side');
    const man = youngMan({ manner: m, look: 'before', mouth: 'unsure', arms: ARMS.razorUnsure, foam: 1, gaze: 1 });
    const real = place(man, HEAD, Math.PI + 0.6, -0.03, 0.1);
    bathScene(ctx, c, false, real, real, m);
  };
  // 5 · the mirror, after: two lights; a cloud of foam to the ear, one clean stroke, a thumbs-up; the reflection's thumb comes a frame late
  SHOTS[5] = (ctx, m) => {
    const c = cam('shoulder');
    const real = place(youngMan({ manner: m, look: 'after', mouth: 'smile', arms: ARMS.thumbUp, foam: 2, gleam: true }), HEAD, Math.PI);
    const late = place(youngMan({ manner: m, look: 'after', mouth: 'smile', arms: ARMS.thumbHalf, foam: 2, gleam: true }), HEAD, Math.PI);
    bathScene(ctx, c, true, real, late, m);
    // the "ting": the blade-glint and the jaw's sparkle, in the mirror
    const jaw = c.view(reflect([{ p: [add(HEAD, rotY(v3(0.05, -0.05, 0.075), Math.PI))], o: v3(0, 0, 0) }])[0].p[0]);
    const [jx, jy] = proj(c, jaw); sparkle(ctx, jx, jy, 16); sparkle(ctx, jx + 9, jy - 10, 6, 0.8);
  };
  // 8 · the second they forgot to cut: the same mirror, after; his thumb down, the smile gone
  SHOTS[8] = (ctx, m) => {
    const c = cam('mirror');
    const real = place(youngMan({ manner: m, look: 'after', mouth: 'flat', arms: ARMS.thumbDown }), HEAD, Math.PI, 0.0, 0.02);
    bathScene(ctx, c, true, real, real, m, true);
  };
  // 2 · a star wipe from the mirror to a sunrise; the chrome title spins to a stop; a lens flare; gold under it
  SHOTS[2] = (ctx, m, t = 0.68) => {
    const a = document.createElement('canvas'); a.width = W; a.height = H; SHOTS[1](a.getContext('2d'), m);
    titleCard(ctx, 0.85);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); starPath(ctx, W / 2, H / 2 + 6, 40 + t * 260, -Math.PI / 2 + t * 0.6, false);
    ctx.clip('evenodd'); ctx.drawImage(a, 0, 0); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 3; starPath(ctx, W / 2, H / 2 + 6, 40 + t * 260, -Math.PI / 2 + t * 0.6); ctx.stroke(); ctx.restore();
  };
  function titleCard(ctx, spin = 1) {
    sunrise(ctx, 168, true, 0.2);
    const r = (1 - spin) * 0.6;
    chrome(ctx, 'SUMMER YOUTH', W / 2, 92, 46, { rot: -r * 0.6, sx: 0.4 + 0.6 * spin });
    chrome(ctx, 'WEEKEND', W / 2, 140, 52, { rot: r * 0.4, sx: 0.5 + 0.5 * spin });
    flare(ctx, 70, 52, 1);
    gold(ctx, "Who's he becoming?", W / 2, 186, 24);
    sparkle(ctx, 262, 102, 12);
  }
  // 3 · the montage: two boys paddling in perfect unison; a page curls over to the campfire
  SHOTS[3] = (ctx, m, t = 0.12) => {
    const a = document.createElement('canvas'); a.width = W; a.height = H; canoe(a.getContext('2d'), m);
    const b = document.createElement('canvas'); b.width = W; b.height = H; campfire(b.getContext('2d'), m);
    ctx.drawImage(b, 0, 0);
    // the page curl, from the bottom right: the fold line moves up and left
    const k = 60 + t * 400, fx = W - k, fy = H - k;   // the fold runs from (W, fy) to (fx, H)
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, fy); ctx.lineTo(fx, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); ctx.drawImage(a, 0, 0); ctx.restore();
    // the page's back, folded over
    const back = ctx.createLinearGradient(W, fy, W - k / 2, H - k / 2);
    back.addColorStop(0, '#f8f4ec'); back.addColorStop(0.6, '#d8d0c0'); back.addColorStop(1, '#8a8070');
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = -4; ctx.shadowOffsetY = -4;
    ctx.fillStyle = back; ctx.beginPath(); ctx.moveTo(W, fy); ctx.lineTo(fx, H); ctx.lineTo(W - k * 0.95, fy + k * 0.05 - k * 0.0); ctx.closePath();
    ctx.beginPath(); ctx.moveTo(W, fy); ctx.lineTo(fx, H); ctx.quadraticCurveTo(fx - k * 0.25, fy + k * 0.2, W - k * 0.98, fy - k * 0.02); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  function canoe(ctx, m) {
    sunrise(ctx, 120, false);
    const lake = ctx.createLinearGradient(0, 120, 0, H); lake.addColorStop(0, '#f0a868'); lake.addColorStop(0.3, '#8a5a8a'); lake.addColorStop(1, '#2a2a5a');
    ctx.fillStyle = lake; ctx.fillRect(0, 118, W, H - 118);
    ctx.fillStyle = '#1e3428'; for (let x = -10; x < W + 20; x += 13) { ctx.beginPath(); ctx.moveTo(x, 122); ctx.lineTo(x + 7, 96 - ((x * 7) % 13)); ctx.lineTo(x + 14, 122); ctx.closePath(); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,150,0.35)';
    for (let i = 0; i < 9; i++) ctx.fillRect(W / 2 - 30 + ((i * 17) % 40), 128 + i * 9, 30 - i * 2, 2); ctx.restore();
    const cam = camera(v3(0.05, 1.25, 4.3), v3(0.05, 0.72, 0), 34);
    const L = { amb: [0.45, 0.36, 0.42], l: [{ d: v3(0.2, 0.4, -1), c: [1.2, 0.85, 0.6], k: 0.9 }, { d: v3(0.3, 0.6, 1), c: [0.6, 0.6, 0.8], k: 0.5 }] };
    const F = [];
    // the canoe: a red hull, in side view
    const hull = []; for (let i = 0; i <= 12; i++) { const x = -1.3 + i * (2.6 / 12); const lift = (Math.abs(x) / 1.3) ** 3 * 0.18; hull.push([x, 0.32 + lift, 0.08 - 0.02 * Math.abs(x)]); }
    for (let i = 0; i < 12; i++) {
      const [x0, y0] = hull[i], [x1, y1] = hull[i + 1];
      F.push({ p: [v3(x0, y0, 0.25), v3(x1, y1, 0.25), v3(x1, 0.14, 0.18), v3(x0, 0.14, 0.18)], c: hex('#c8362e'), o: v3(0, 0.25, 0), two: true });
      F.push({ p: [v3(x0, y0 + 0.02, 0.26), v3(x1, y1 + 0.02, 0.26), v3(x1, y1 - 0.02, 0.26), v3(x0, y0 - 0.02, 0.26)], c: hex('#f0e0c0'), o: v3(0, 0.25, 0), two: true, decal: 0.05 });
    }
    for (const x of [-0.55, 0.45]) {
      const man = place(youngMan({ manner: m, look: 'after', mouth: 'smile', arms: ARMS.paddle }), v3(x, 0.98, 0), Math.PI / 2 + 0.25);
      F.push(...man.filter((f) => f.p.every((p) => p.y > 0.3)));
      const top = v3(x + 0.3, 0.95, 0.42), bot = v3(x - 0.05, 0.05, 0.5);
      F.push(...tube(top, bot, 0.016, 0.016, 5, hex('#c89a5a')));
      F.push(...at(box(0.05, 0.28, 0.14, hex('#c89a5a')), add(bot, v3(-0.02, 0.02, 0))));
    }
    render(ctx, cam, F, L, m, { outline: true });
    ctx.fillStyle = 'rgba(40,30,70,0.55)'; ctx.fillRect(0, 168, W, 10);
    ctx.fillStyle = 'rgba(255,230,180,0.6)'; for (const x of [90, 150, 200]) ctx.fillRect(x, 172, 22, 1.5);
  }
  function campfire(ctx, m) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10183a'); g.addColorStop(0.7, '#2a2048'); g.addColorStop(1, '#3a2418');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 37) % 110, 1, 1);
    ctx.fillStyle = '#0a1210'; for (let x = -10; x < W + 20; x += 18) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x + 9, 108 - ((x * 5) % 22)); ctx.lineTo(x + 18, 160); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#20140e'; ctx.fillRect(0, 158, W, H - 158);
    const cam = camera(v3(0.2, 1.0, 2.6), v3(0, 0.75, 0), 42);
    const fire = v3(0.62, 0.12, 0.7);
    const L = { amb: [0.18, 0.18, 0.32], l: [{ p: add(fire, v3(0, 0.3, 0)), c: [1.4, 0.75, 0.35], k: 1.2 }] };
    const F = place(youngMan({ manner: m, look: 'after', mouth: 'smile', arms: ARMS.guitar }), v3(-0.15, 1.02, 0), 0.5).filter((f) => f.p.every((p) => p.y > 0.28));
    // the guitar: a body and a neck
    const gb = v3(-0.12, 0.55, 0.32);
    F.push(...map(ellipsoid(0.17, 0.2, 0.05, m === 'paint' ? 16 : 8, m === 'paint' ? 8 : 4, hex('#b86a28')), (p) => add(rotZ(rotY(p, -0.55), 0.9), gb)));
    F.push(...tube(add(gb, v3(-0.08, 0.06, 0.06)), add(gb, v3(-0.5, 0.38, 0.32)), 0.022, 0.02, 5, hex('#5a3418')));
    F.push(...at(box(0.6, 0.1, 0.1, hex('#5a3a22')), v3(-0.15, 0.2, 0)));
    render(ctx, cam, F, L, m, { outline: true });
    // the fire
    const [fx, fy] = proj(cam, cam.view(fire));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 120); glow.addColorStop(0, 'rgba(255,170,60,0.6)'); glow.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(fx, fy, 120, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    for (const [c, s] of [['#c83a10', 1], ['#ff8a20', 0.7], ['#ffe070', 0.4]]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - 28 * s, fy + 10);
      for (let i = 0; i <= 6; i++) ctx.lineTo(fx - 28 * s + i * (56 * s / 6), fy + 10 - (i % 2 ? 70 : 40) * s * (1 - Math.abs(i - 3) / 4));
      ctx.lineTo(fx + 28 * s, fy + 10); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#3a2010'; ctx.fillRect(fx - 34, fy + 8, 68, 7);
  }
  // 4 · YES! Twelve boys, plainly one boy pasted twelve times (one blinks out of step), before a waterfall; a giant chrome YES slams down
  SHOTS[4] = (ctx, m) => {
    waterfall(ctx);
    // the burst and the YES!, behind them
    ctx.save(); ctx.translate(W / 2, 74); ctx.fillStyle = '#ffe23a';
    ctx.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 52 : 108, a = (i / 28) * Math.PI * 2; i ? ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.62) : ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.62); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 118, Math.sin(a) * 60); ctx.lineTo(Math.cos(a) * 160, Math.sin(a) * 80); ctx.stroke(); }
    ctx.restore();
    chrome(ctx, 'YES!', W / 2 + 4, 112, 92, { rot: -0.05 });
    // one boy, drawn once, pasted twelve times (one copy blinks out of step)
    const sprite = (eyes) => {
      const full = document.createElement('canvas'); full.width = W; full.height = H;
      const cam = camera(v3(0, 1.36, 1.5), v3(0, 1.36, 0), 40);
      const L = { amb: [0.5, 0.52, 0.56], l: [{ d: v3(0.4, 0.8, 1), c: [1.0, 0.98, 0.9], k: 0.8 }] };
      render(full.getContext('2d'), cam, place(youngMan({ manner: m, look: 'after', mouth: 'smile', eyes, arms: ARMS.yes }), v3(0, 1.62, 0), 0).filter((f) => f.p.every((p) => p.y > 0.98)), L, m, { outline: true });
      return full;
    };
    const one = sprite('open'), blink = sprite('shut');
    const SW = 56, SH = 84;   // each paste: the middle of the drawing, cut at the waist
    const rows = [[96, 6, 0], [128, 6, 1]];
    rows.forEach(([y, n, ri]) => { for (let i = 0; i < n; i++) { const x = (ri ? 22 : 0) + i * 47; const img = ri === 0 && i === 4 ? blink : one; ctx.drawImage(img, W / 2 - 80, 0, 160, 240, x - 10, y, SW + 20, SH * 1.5); } });
    // the flash
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fl = ctx.createRadialGradient(W - 30, 24, 0, W - 30, 24, 120); fl.addColorStop(0, 'rgba(255,255,255,0.95)'); fl.addColorStop(0.2, 'rgba(255,255,255,0.4)'); fl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fl; ctx.fillRect(0, 0, W, H); ctx.restore();
    sparkle(ctx, W - 30, 24, 26);
  };
  function waterfall(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, '#5aa0e8'); sky.addColorStop(1, '#c8e8ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a5a3a'; ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(110, 34); ctx.lineTo(118, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 14); ctx.lineTo(206, 30); ctx.lineTo(200, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e5a2a'; for (const [x, y] of [[20, 26], [60, 30], [250, 22], [290, 18], [230, 30]]) { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); }
    const fall = ctx.createLinearGradient(108, 0, 210, 0); fall.addColorStop(0, '#9ac8e8'); fall.addColorStop(0.5, '#ffffff'); fall.addColorStop(1, '#a8d0ee');
    ctx.fillStyle = fall; ctx.fillRect(108, 30, 100, H);
    ctx.strokeStyle = 'rgba(120,170,220,0.6)'; ctx.lineWidth = 1.5; for (let x = 112; x < 206; x += 7) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x + 2, H); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(70 + i * 14, 132 + (i % 3) * 5, 16, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#4a86c0'; ctx.fillRect(0, 196, W, H - 196);
  }
  // 6 · the end card: the title shrinks to the top; the lower third rolls up (the number, then "ext.")
  const CARD = { title: 'SUMMER YOUTH WEEKEND', when: '12–13 JULY · YOUNG MEN 13–18', number: '(304) 555-0142', ext: 'ext. "Becoming"',
    address: ['members.homepage.com/', 'fellowshiplinks/weekend.html'], small: 'Paid for by TriedPath Fellowship, a non-profit corporation.' };
  function endCard(ctx, stage) {
    sunrise(ctx, 150, true, 0.5);
    chrome(ctx, 'SUMMER YOUTH', W / 2, 42, 32);
    chrome(ctx, 'WEEKEND', W / 2, 76, 34);
    gold(ctx, CARD.when, W / 2, 104, 15, { weight: 'bold', font: '"Times New Roman"' });
    flare(ctx, 262, 30, 0.6);
    // the lower third: a navy band with a gold rule
    const y0 = 124;
    const band = ctx.createLinearGradient(0, y0, 0, y0 + 74); band.addColorStop(0, 'rgba(14,20,60,0.92)'); band.addColorStop(1, 'rgba(6,8,30,0.96)');
    ctx.fillStyle = band; ctx.fillRect(0, y0, W, 74); ctx.fillStyle = '#e8b830'; ctx.fillRect(0, y0, W, 3); ctx.fillRect(0, y0 + 71, W, 2);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    if (stage === 'number') {
      ctx.font = 'bold 34px "Times New Roman"'; ctx.fillText(CARD.number, W / 2, y0 + 40);
      ctx.font = 'bold 22px "Times New Roman"'; ctx.fillText(CARD.ext, W / 2, y0 + 64);
    } else {
      ctx.font = 'bold 21px "Times New Roman"'; ctx.fillText(CARD.address[0], W / 2, y0 + 30); ctx.fillText(CARD.address[1], W / 2, y0 + 56);
    }
    if (stage === 'small') { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(0, 210, W, 30); ctx.fillStyle = '#e8e8e8'; ctx.font = '10px "Times New Roman"'; ctx.fillText(CARD.small, W / 2, 226); }
  }
  SHOTS[6] = (ctx) => endCard(ctx, 'number');
  SHOTS[7] = (ctx) => endCard(ctx, 'small');

  window.SPOT = {
    W, H, CARD, CAMS,
    draw(canvas, shot, manner = 'poly', t) {
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = true;
      ctx.save(); SHOTS[shot](ctx, manner, t); ctx.restore();
      if (manner === 'paint') { const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x = c2.getContext('2d'); x.filter = 'blur(0.7px)'; x.drawImage(canvas, 0, 0); ctx.clearRect(0, 0, W, H); ctx.drawImage(c2, 0, 0); }
    },
  };
})();
