/* Shared 3D head for the 3D looks. Built from the brand's own 2D profile (the same HEAD as thought-hero.js), so seen from the side
   it is exactly the person on the site today. Each horizontal slice of the head is a rounded cross-section between the back of the
   head and the face (wider at the back, like a real skull from above); the nose and lips are narrow ridges on the face.
   Units: the hero's 1600 × 1000 stage units (x toward the face, y DOWN, z across the head). toWorld() maps to three.js units. */
const HEAD = [
  [[462, 1010], [462, 930], [466, 850], [452, 790]],
  [[452, 790], [436, 722], [356, 668], [326, 580]],
  [[326, 580], [298, 500], [300, 404], [334, 320]],
  [[334, 320], [384, 198], [478, 138], [592, 136]],
  [[592, 136], [736, 134], [842, 214], [866, 322]],
  [[866, 322], [876, 368], [870, 404], [874, 432]],
  [[874, 432], [877, 452], [866, 462], [868, 478]],
  [[868, 478], [874, 514], [930, 552], [952, 582]],
  [[952, 582], [964, 600], [946, 618], [914, 620]],
  [[914, 620], [898, 621], [898, 636], [902, 650]],
  [[902, 650], [906, 664], [900, 674], [893, 680]],
  [[893, 680], [900, 688], [903, 698], [898, 710]],
  [[898, 710], [893, 720], [884, 724], [886, 736]],
  [[886, 736], [888, 748], [900, 754], [896, 770]],
  [[894, 768], [888, 796], [826, 802], [774, 806]],
  [[774, 806], [726, 812], [704, 846], [702, 900]],
  [[702, 900], [701, 940], [702, 980], [702, 1010]],
];
const bez = (p0, c1, c2, p1, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]; };
export const PROFILE = []; HEAD.forEach((s, j) => { for (let k = j ? 1 : 0; k <= 40; k++) PROFILE.push(bez(s[0], s[1], s[2], s[3], k / 40)); });
export const Y_TOP = Math.min(...PROFILE.map(p => p[1])), Y_BOT = 1010;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// back and front edge of the profile at each height (1-unit rows)
const ROWS = new Map();
function row(y) {
  const k = Math.round(y * 2) / 2; if (ROWS.has(k)) return ROWS.get(k);
  const xs = []; const P = PROFILE, n = P.length;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if ((a[1] > k) !== (b[1] > k)) xs.push(a[0] + (b[0] - a[0]) * (k - a[1]) / (b[1] - a[1])); }
  const r = xs.length >= 2 ? { xb: Math.min(...xs), xf: Math.max(...xs) } : null; ROWS.set(k, r); return r;
}
// the face without the nose and lips: a smooth line from the brow to the chin. The nose, lips and chin are added on top of it as
// rounded features (front() below), so the face keeps its profile in the middle and eases back into the cheeks on each side
const faceX = (y, xf) => {
  if (y < 478 || y > 772) return xf;
  const v = Math.min(xf, 868 + 14 * sstep(478, 742, y));
  return y > 742 ? lerp(v, xf, sstep(742, 772, y)) : v; // the chin and jaw are as wide as the head
};
// width of the head relative to its depth at each height: skull, then the narrower jaw, then the neck
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ratio = y => 0.8 - 0.16 * sstep(540, 780, y) + 0.33 * sstep(760, 880, y); // smooth, so no crease shows at the jaw
// half-width of the nose, lips and chin at each height (a narrow bridge, a wider nose at the nostrils, the mouth wider still)
const FW = [[478, 18], [540, 30], [590, 44], [614, 54], [632, 62], [700, 64], [742, 68], [772, 84]];
const featW = y => { for (let i = 1; i < FW.length; i++) if (y <= FW[i][0]) return lerp(FW[i - 1][1], FW[i][1], sstep(FW[i - 1][0], FW[i][0], y)); return FW[FW.length - 1][1]; };
const N = 2.6; // the back of the skull is fuller; the face side rounds off like an ellipse
// below the chin the profile steps in sharply (the jaw); the head's width follows that step only gradually, so the jaw reads as a soft
// slope on the side of the head instead of a shelf running all the way round it
const HXS = new Map();
function hxSoft(y, hx) {
  if (y < 680) return hx; const k = Math.round(y); if (HXS.has(k)) return HXS.get(k);
  let s = 0, w = 0; for (let d = -60; d <= 60; d += 3) { const r = row(Math.min(Y_BOT - 1, y + d)); if (!r) continue; const ww = Math.exp(-(d * d) / 900); s += ww * (faceX(y + d, r.xf) - r.xb) / 2; w += ww; }
  const v = w ? lerp(hx, s / w, clamp((y - 680) / 60)) : hx; HXS.set(k, v); return v;
}

// the plain head: a rounded slice between the back of the head and the smooth face line
function zBase(x, y, r) {
  const xfe = faceX(y, r.xf), xc = (r.xb + xfe) / 2, hx = (xfe - r.xb) / 2;
  if (x < r.xb || x > xfe || hx <= 0) return 0;
  const u = (x - xc) / hx, n = u > 0 ? 2.05 : N, base = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), n)), 1 / n);
  return hxSoft(y, hx) * ratio(y) * (1 - 0.13 * u) * base;
}
// the front of each slice with the nose, lips and chin: every point of the plain face moves forward by the profile's lead over the
// face line, d, times a bump that is 1 on the middle line and eases to 0 at the feature's edge with no step, so the middle keeps the
// brand's exact profile and the sides blend into the cheeks. Kept as [x, z] pairs, x rising, one list per half-unit row.
const FRONTS = new Map(), FN = 120;
function front(y) {
  const k = Math.round(y * 2) / 2; if (FRONTS.has(k)) return FRONTS.get(k);
  const r = row(k); let out = null;
  if (r) {
    const xfe = faceX(k, r.xf), d = r.xf - xfe, xc = (r.xb + xfe) / 2, hx = (xfe - r.xb) / 2;
    if (d > 0.25 && hx > 0) {
      const w = featW(k), X = new Float64Array(FN + 1), Zs = new Float64Array(FN + 1);
      for (let i = 0; i <= FN; i++) {
        const t = i / FN, x = xc + hx * (1 - (1 - t) * (1 - t)), z = i === FN ? 0 : zBase(x, k, r), u = z / w;
        X[i] = x + (u < 1 ? d * (1 - u * u) * (1 - u * u) : 0); Zs[i] = z;
      }
      out = { xc, X, Zs };
    }
  }
  FRONTS.set(k, out); return out;
}
/* half-width of the head (|z| of the surface) at stage x, y; 0 outside */
export function Z(x, y) {
  const r = row(y); if (!r || x < r.xb || x > r.xf) return 0;
  const f = front(y); if (!f || x <= f.xc) return zBase(x, y, r);
  const { X, Zs } = f; if (x >= X[FN]) return 0;
  let lo = 0, hi = FN; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (X[m] <= x) lo = m; else hi = m; }
  return Zs[lo] + (Zs[hi] - Zs[lo]) * (x - X[lo]) / ((X[hi] - X[lo]) || 1);
}
export const inside = (x, y, z) => Math.abs(z) < Z(x, y);

/* one closed cross-section loop at height y: K points, from the back, across one side, round the face and back */
export function loop(y, K = 160) {
  const r = row(y); if (!r) return null;
  const out = [];
  for (let k = 0; k < K; k++) {
    const ph = k / K * Math.PI * 2, x = (r.xb + r.xf) / 2 - (r.xf - r.xb) / 2 * Math.cos(ph), z = Z(x, y) * (Math.sin(ph) >= 0 ? 1 : -1);
    out.push([x, y, z]);
  }
  return out;
}
/* outward surface normal (stage units, y down) by central differences on the implicit form |z| - Z(x, y) */
export function normal(x, y, z) {
  const e = 2, f = (a, b, c) => Math.abs(c) - Z(a, b);
  let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
  const l = Math.hypot(nx, ny, nz) || 1; return [nx / l, ny / l, nz / l];
}
/* lofted triangle mesh: rows dense near the crown, K points per row. Returns flat arrays in WORLD units. */
export function mesh(rows = 150, K = 120) {
  const pos = [], nrm = [], idx = [], ys = [];
  for (let i = 0; i < rows; i++) { const t = i / (rows - 1); ys.push(Y_TOP + 0.6 + (Y_BOT - 1.5 - Y_TOP - 0.6) * (1 - Math.cos(t * Math.PI / 2)) ** 0.85); }
  ys.forEach(y => { const L = loop(y, K); L.forEach(p => { const w = toWorld(p); pos.push(w[0], w[1], w[2]); const n = normal(p[0], p[1], p[2]); nrm.push(n[0], -n[1], n[2]); }); });
  for (let i = 0; i < rows - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c = a + K, d = b + K; idx.push(a, c, b, b, c, d); }
  // close the crown with a fan to the topmost point
  const top = toWorld([PROFILE.reduce((m, p) => (p[1] < m[1] ? p : m))[0], Y_TOP, 0]); const ti = pos.length / 3; pos.push(...top); nrm.push(0, 1, 0);
  for (let k = 0; k < K; k++) idx.push(ti, k, (k + 1) % K);
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint32Array(idx) };
}
/* evenly spaced horizontal contour loops (WORLD units) with their normals and stage height */
export function contours(step = 17, K = 180) {
  const out = [];
  for (let y = Y_TOP + step * 0.55; y < Y_BOT - 4; y += step) {
    const L = loop(y, K); if (!L) continue;
    out.push({ y, pts: L.map(toWorld), nrm: L.map(p => { const n = normal(p[0], p[1], p[2]); return [n[0], -n[1], n[2]]; }) });
  }
  return out;
}
export const toWorld = p => [(p[0] - 800) / 100, -(p[1] - 500) / 100, p[2] / 100];
export const toStage = w => [w[0] * 100 + 800, 500 - w[1] * 100, w[2] * 100];
export const PIVOT = toWorld([610, 560, 0]); // the head turns about its own middle
