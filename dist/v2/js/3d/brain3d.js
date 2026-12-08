/* The brain at the centre of the orbits (arcs({ centre: 'brain' }) in sig-stipple.js), in 3D stipple.
   Cerebrum from the traced lateral view in js/brain-shape.js (window.KYMBrain: Gray's Anatomy 1918, Fig. 728, left hemisphere,
   front on the left): each slice along the length is a rounded cross-section between the drawing's top and bottom edge, the
   traced sulci become grooves (mirrored onto the right half), and a groove runs along the top midline between the halves.
   Drawn in, not traced (so the brain reads as one at a glance): the width seen from above (widest at the back third); the
   cerebellum (an ellipsoid under the occipital lobe, about 55 x 40 mm from the side and 100 mm across, with its folia as
   stripes) and the brainstem (a short column under the middle, running down and slightly back); both shared with the flat
   brain in js/brain-mark.js (load it, and brain-shape.js, before this module is used).
     brainCloud(n) → { pos, nrm, rnd, grv, n, occ } world units, about 0.56 long, centred, front toward -x, side toward +z;
                     occ: a slightly shrunk copy of the surface that hides whatever is behind it
     brainMark     → js/brain-mark.js's logo (kept here for the lab) */
import * as THREE from '../../vendor/three/three.module.js';
import { surfacePoints } from './stipple.js';

const HALF = 0.28; // half-length in world units (the dot it replaces has radius 0.1; the inner orbit is at 0.42)
const { CB, STEM, TOP } = window.KYMBrainMark || {}; // the drawn-in parts, shared with the flat brain (js/brain-mark.js)
const CX = 882, CY = STEM ? (TOP + STEM.y1) / 2 : 0; // centre of cerebrum + cerebellum + stem, in drawing px

function extentAt(O, x) {
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < O.length; k++) {
    const [x0, y0] = O[k], [x1, y1] = O[(k + 1) % O.length];
    if (x0 !== x1 && (x0 - x) * (x1 - x) <= 0) { const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  }
  return lo <= hi ? [lo, hi] : null;
}
// half-width seen from above, in drawing px (about 10.4 px per mm): widest (~70 mm) at the back third, narrower at both poles
const halfWidth = (t, b) => Math.min(b * 1.35, 730 * Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.6) / (t < 0.6 ? 0.66 : 0.46), 2))));

// groove map: the traced sulci (and nothing else) drawn into a coarse grid, 1 on a major fold, 0.8 on the others; drawn wide
// (about 3 mm) so a fold stays visible at the size the brain is seen
function grooveMap(B, cell = 6) {
  const W = Math.ceil(B.W / cell) + 1, H = Math.ceil(B.H / cell) + 1, g = new Float32Array(W * H);
  for (const s of B.sulci.slice(0, 45)) { // the major folds and the longest others: at this size the short ones would only add noise
    const p = s.p, r = (s.major ? 34 : 22) / cell, val = s.major ? 1 : 0.8;
    for (let k = 1; k < p.length; k++) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k], L = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(L / cell));
      for (let q = 0; q <= steps; q++) {
        const cx = (x0 + (x1 - x0) * q / steps) / cell, cy = (y0 + (y1 - y0) * q / steps) / cell;
        for (let gy = Math.floor(cy - r); gy <= Math.ceil(cy + r); gy++) for (let gx = Math.floor(cx - r); gx <= Math.ceil(cx + r); gx++) {
          if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
          const d = Math.hypot(gx - cx, gy - cy) / r; if (d < 1) g[gy * W + gx] = Math.max(g[gy * W + gx], val * (1 - d * d));
        }
      }
    }
  }
  return (x, y) => { const gx = Math.round(x / cell), gy = Math.round(y / cell); return gx < 0 || gy < 0 || gx >= W || gy >= H ? 0 : g[gy * W + gx]; };
}

export function brainCloud(n = 30000, seed = 53) {
  const B = window.KYMBrain; if (!B) throw new Error('brain-shape.js not loaded');
  if (!CB) throw new Error('brain-mark.js not loaded');
  const O = B.outline, NX = 140, NA = 96, s = HALF / CX, W = (x, y) => [(x - CX) * s, -(y - CY) * s];
  const parts = [], rows = [];
  { // cerebrum
    const pos = [], idx = [];
    for (let i = 0; i <= NX; i++) {
      const x = Math.min(B.W - 1, Math.max(1, B.W * (0.5 - 0.5 * Math.cos(Math.PI * i / NX)))), e = extentAt(O, x) || [B.H / 2, B.H / 2];
      const yc = (e[0] + e[1]) / 2, b = (e[1] - e[0]) / 2, w = halfWidth(x / B.W, b); rows.push([x, yc, b, w]);
      for (let a = 0; a <= NA; a++) { const f = a / NA * Math.PI * 2, [wx, wy] = W(x, yc - b * Math.cos(f)); pos.push(wx, wy, w * Math.sin(f) * s); }
    }
    for (let i = 0; i < NX; i++) for (let a = 0; a < NA; a++) { const p = i * (NA + 1) + a, q = p + NA + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); } // wound so the normals face out
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g);
  }
  { // cerebellum
    const g = new THREE.SphereGeometry(1, 72, 48); g.scale(CB.rx * s, CB.ry * s, CB.rz * s); const [x, y] = W(CB.x, CB.y); g.translate(x, y, 0); parts.push(g);
  }
  { // brainstem
    const [x0, y0] = W(STEM.x0, STEM.y0), [x1, y1] = W(STEM.x1, STEM.y1), L = Math.hypot(x1 - x0, y1 - y0);
    const g = new THREE.CylinderGeometry(STEM.r * s, STEM.r * s * 0.82, L, 40, 6, true); g.rotateZ(Math.atan2(x1 - x0, -(y1 - y0))); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); parts.push(g);
  }
  // one surface from the three parts
  let P = [], N = [], I = [], off = 0;
  for (const g of parts) { const gi = g.index ? g.index.array : [...Array(g.attributes.position.count).keys()]; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const k of gi) I.push(k + off); off += g.attributes.position.count; g.dispose(); }
  const SP = surfacePoints({ pos: P, nrm: N, idx: I }, n, seed);
  const sulc = grooveMap(B), grv = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const x = SP.pos[k * 3] / s + CX, y = -SP.pos[k * 3 + 1] / s + CY, z = SP.pos[k * 3 + 2] / s;
    const ce = Math.hypot((x - CB.x) / CB.rx, (y - CB.y) / CB.ry, z / CB.rz);
    const ax = STEM.x1 - STEM.x0, ay = STEM.y1 - STEM.y0, t = ((x - STEM.x0) * ax + (y - STEM.y0) * ay) / (ax * ax + ay * ay);
    const sd = Math.hypot(x - (STEM.x0 + ax * t), y - (STEM.y0 + ay * t), z);
    if (Math.abs(ce - 1) < 0.02) { // cerebellum: its folia, fine stripes running front to back, bowed a little (inferred)
      const r = Math.hypot(x - (CB.x - 200), y - (CB.y - 900)); grv[k] = Math.pow(Math.abs(Math.sin(r / 26)), 8) * 0.9;
    } else if (t > -0.05 && t < 1.05 && Math.abs(sd - STEM.r * (1 - 0.18 * t)) < 6) grv[k] = 0.35; // brainstem: plain, a light even tone
    else { // cerebrum: the traced folds, and the groove between the two halves
      const r = rows[Math.max(0, Math.min(NX, Math.round(Math.acos(1 - 2 * Math.min(1, Math.max(0, x / B.W))) / Math.PI * NX)))];
      const mid = (r[1] - y > 0 ? 1 : 0) * Math.exp(-Math.pow(z / 26, 2));
      grv[k] = Math.min(1, Math.max(sulc(x, y), mid));
    }
    if (grv[k] > 0.05) { const d = 0.004 * grv[k]; for (let o = 0; o < 3; o++) SP.pos[k * 3 + o] -= SP.nrm[k * 3 + o] * d; } // sunk a little
  }
  // the hider: the same surface pulled in a little, drawn only into depth
  const occP = new Float32Array(P.length); for (let i = 0; i < P.length; i++) occP[i] = P[i] - N[i] * 0.012;
  return Object.assign(SP, { grv, occ: { position: occP, index: I } });
}

// the flat brain lives in js/brain-mark.js (a plain script, so the logo needs no three.js)
export const brainMark = (size, o) => window.KYMBrainMark.mark(size, o);
