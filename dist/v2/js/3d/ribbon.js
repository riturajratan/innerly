/* Screen-space ribbons: smooth, anti-aliased lines of a set pixel width (WebGL's own lines are a single hairline pixel).
   Each polyline point becomes two vertices pushed apart in screen space; joins are mitred and clamped. */
import * as THREE from '../../vendor/three/three.module.js';

export const RIBBON_VS = /* glsl */`
  uniform vec2 uRes; uniform float uWidth;
  attribute vec3 prev; attribute vec3 next; attribute float side;
  varying float vSidePx; varying float vHalf;
  vec4 ribbonClip(vec3 p, vec3 pv, vec3 nx, float halfPx) {
    mat4 m = projectionMatrix * modelViewMatrix;
    vec4 c = m * vec4(p, 1.0), a = m * vec4(pv, 1.0), b = m * vec4(nx, 1.0);
    vec2 asp = vec2(uRes.x / uRes.y, 1.0);
    vec2 sc = c.xy / c.w * asp, sa = a.xy / a.w * asp, sb = b.xy / b.w * asp;
    vec2 d1 = sc - sa, d2 = sb - sc;
    if (length(d1) < 1e-7) d1 = d2; if (length(d2) < 1e-7) d2 = d1;
    d1 = normalize(d1 + 1e-9); d2 = normalize(d2 + 1e-9);
    vec2 s = d1 + d2; vec2 dir = length(s) < 1e-4 ? d1 : normalize(s);
    vec2 n = vec2(-dir.y, dir.x);
    float mit = 1.0 / max(0.4, dot(n, vec2(-d1.y, d1.x)));
    float tot = halfPx + 1.0;
    vec2 off = n * side * tot * min(mit, 2.5) * 2.0 / uRes.y; off.x /= asp.x;
    c.xy += off * c.w;
    vSidePx = side * tot; vHalf = halfPx;
    return c;
  }`;
export const RIBBON_FS_AA = /* glsl */`
  varying float vSidePx; varying float vHalf;
  float ribbonAA() { return clamp(vHalf + 0.5 - abs(vSidePx), 0.0, 1.0); }`;

/* lines: [{ pts: [[x,y,z]…], closed, attrs: { name: [per-point values (number or array)] } }]; attrSizes: { name: itemSize } */
export function ribbonGeometry(lines, attrSizes = {}) {
  let nv = 0, ni = 0; const meta = [];
  for (const L of lines) { const m = L.pts.length + (L.closed ? 1 : 0); meta.push(m); nv += m * 2; ni += (m - 1) * 6; }
  const g = new THREE.BufferGeometry();
  const mk = (n, size) => new THREE.BufferAttribute(new Float32Array(n * size), size);
  g.setAttribute('position', mk(nv, 3)); g.setAttribute('prev', mk(nv, 3)); g.setAttribute('next', mk(nv, 3)); g.setAttribute('side', mk(nv, 1)); g.setAttribute('u', mk(nv, 1));
  for (const [k, s] of Object.entries(attrSizes)) g.setAttribute(k, mk(nv, s));
  const idx = new Uint32Array(ni); let v = 0, q = 0;
  lines.forEach((L, li) => { const m = meta[li]; for (let i = 0; i < m - 1; i++) { const a = v + i * 2; idx.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], q); q += 6; } v += m * 2; });
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.userData = { meta, attrSizes };
  writeRibbon(g, lines);
  g.computeBoundingSphere(); g.boundingSphere.radius += 50; // ribbons move; never cull them
  return g;
}
/* rewrite positions (and any extra per-point attributes) in place; the shape of every line must stay the same */
export function writeRibbon(g, lines) {
  const P = g.attributes.position.array, PV = g.attributes.prev.array, NX = g.attributes.next.array, SD = g.attributes.side.array, U = g.attributes.u.array;
  const extra = Object.entries(g.userData.attrSizes).map(([k, s]) => [k, s, g.attributes[k].array]);
  let v = 0;
  lines.forEach((L, li) => {
    const pts = L.pts, n = pts.length, m = g.userData.meta[li], closed = !!L.closed;
    for (let i = 0; i < m; i++) {
      const j = i % n, p = pts[j];
      const pv = closed ? pts[(j - 1 + n) % n] : pts[Math.max(0, i - 1)], nx = closed ? pts[(j + 1) % n] : pts[Math.min(n - 1, i + 1)];
      for (let s = 0; s < 2; s++) {
        const o = v * 3; P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2]; PV[o] = pv[0]; PV[o + 1] = pv[1]; PV[o + 2] = pv[2]; NX[o] = nx[0]; NX[o + 1] = nx[1]; NX[o + 2] = nx[2];
        SD[v] = s ? 1 : -1; U[v] = i / (m - 1);
        for (const [k, size, arr] of extra) { const val = L.attrs && L.attrs[k] ? L.attrs[k][j] : 0; if (size === 1) arr[v] = val; else for (let c = 0; c < size; c++) arr[v * size + c] = val[c]; }
        v++;
      }
    }
  });
  g.attributes.position.needsUpdate = g.attributes.prev.needsUpdate = g.attributes.next.needsUpdate = true;
  for (const [k] of extra) g.attributes[k].needsUpdate = true;
}
