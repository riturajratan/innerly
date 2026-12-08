/* Signature shapes in the stipple language of the hero (lab only). Ink and colour dots on paper; light decides where the dots gather.
   Same 36 answers (KYM.classify), same API as report3d.js: create(canvas, { values }) → { set(values), start, stop, resize }.
     bloom    · the brand's own signature (shape.js: strengths round and full, sometimes a soft dip, growth a point still reaching),
                lifted into a soft 3D form and engraved in its six colours. Unanswered answers stay small and in ink.
     portrait · the head from the hero, engraved, with your six areas inside as swarms: an area of strengths settles into one neat ring,
                an area of growth is still a tangle. Each swarm fills in as you answer that area. A picture, not anatomy.
     engraved · the coil-built pot, drawn as an engraving: glazed coils in coloured dots, raw clay in ink with its coil lines showing. */
import * as THREE from '../../vendor/three/three.module.js';
import * as H from './head3d.js';
import { stage, CAT, GLAZE, DEEPC } from './report3d.js';
import { DOT_FS, TONE, rng, surfacePoints, makeSkin, makeSwarms, topicStates } from './stipple.js';
import { HOME, AMP, homes } from './threads.js';
import { brainCloud } from './brain3d.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const INK = new THREE.Color('#1E1A17'), GOLD = 0.6180339887498949;
const FILLC = () => (window.Signature && window.Signature.FILL) || ['#FFC94D', '#FF8E5E', '#FF9BB3', '#A9A6FF', '#6CCBEA', '#9ED870'];
const hexRGB = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const points = (n, attrs) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (const [k, s] of Object.entries(attrs)) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); return g; };

/* ───────────────────────── Bloom ───────────────────────── */
export function bloom(canvas, o = {}) {
  const st = stage(canvas, { fov: 24, dist: 8.2, pitch: 0, target: 0, spin: 0 }); st.yaw = 0;
  const sway = new THREE.Group(); st.pivot.add(sway);
  // the outline follows shape.js exactly: per answer a radius and a tension, neighbours blended so each area reads as one petal
  const PETAL = [0.66, 0.8, 0.88, 0.88, 0.8, 0.66], MOD = { strength: [0.03, 1], sometimes: [-0.14, 1], grow: [0.16, 0.55] };
  const angleOf = i => (-90 + Math.floor(i / 6) * 60 + ((i % 6) - 2.5) * 10) * Math.PI / 180;
  const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  function form(values) {
    const raw = values.map((v, i) => { const base = PETAL[i % 6]; if (v == null) return { r: 0.42, t: 1, own: 0.5 }; const c = CAT(values, i), m = MOD[c]; if (!m) return { r: base * 0.74, t: 1, own: 0.5 }; return { r: base + m[0] + (hash(i, 6) - 0.5) * 0.025, t: m[1], own: c === 'grow' ? 0.72 : 0.5 }; });
    return { r: raw.map((p, i) => { const a = raw[(i + 35) % 36], b = raw[(i + 1) % 36], w = (1 - p.own) / 2; return p.r * p.own + a.r * w + b.r * w; }), t: raw.map(p => p.t) };
  }
  // trace the outline (Catmull–Rom with tension, as in shape.js) and read it back as radius by angle
  const BINS = 1440, RT = new Float32Array(BINS);
  function table(r, t) {
    const xs = r.map((v, i) => Math.cos(angleOf(i)) * v), ys = r.map((v, i) => Math.sin(angleOf(i)) * v), pts = [];
    for (let i = 0; i < 36; i++) {
      const i0 = (i + 35) % 36, i2 = (i + 1) % 36, i3 = (i + 2) % 36;
      let t1x = (xs[i2] - xs[i0]) * t[i] / 6, t1y = (ys[i2] - ys[i0]) * t[i] / 6, t2x = (xs[i3] - xs[i]) * t[i2] / 6, t2y = (ys[i3] - ys[i]) * t[i2] / 6;
      const d = Math.hypot(xs[i2] - xs[i], ys[i2] - ys[i]) * 0.55, l1 = Math.hypot(t1x, t1y), l2 = Math.hypot(t2x, t2y);
      if (l1 > d) { t1x *= d / l1; t1y *= d / l1; } if (l2 > d) { t2x *= d / l2; t2y *= d / l2; }
      const c = [xs[i], ys[i], xs[i] + t1x, ys[i] + t1y, xs[i2] - t2x, ys[i2] - t2y, xs[i2], ys[i2]];
      for (let k = 0; k < 24; k++) { const s = k / 24, u = 1 - s; pts.push([u * u * u * c[0] + 3 * u * u * s * c[2] + 3 * u * s * s * c[4] + s * s * s * c[6], u * u * u * c[1] + 3 * u * u * s * c[3] + 3 * u * s * s * c[5] + s * s * s * c[7]]); }
    }
    RT.fill(0);
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length]; let a0 = Math.atan2(p[1], p[0]), a1 = Math.atan2(q[1], q[0]); if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
      const r0 = Math.hypot(p[0], p[1]), r1 = Math.hypot(q[0], q[1]), b0 = a0 / (2 * Math.PI) * BINS, b1 = a1 / (2 * Math.PI) * BINS;
      for (let b = Math.ceil(Math.min(b0, b1)); b <= Math.floor(Math.max(b0, b1)); b++) { const f = b1 === b0 ? 0 : (b - b0) / (b1 - b0), bi = ((b % BINS) + BINS) % BINS; RT[bi] = Math.max(RT[bi], r0 + (r1 - r0) * f); }
    }
    for (let b = 0; b < BINS; b++) if (!RT[b]) RT[b] = RT[(b + BINS - 1) % BINS];
  }
  const Rat = a => { const f = ((a / (2 * Math.PI)) % 1 + 1) % 1 * BINS, b = Math.floor(f), w = f - b; return RT[b % BINS] * (1 - w) + RT[(b + 1) % BINS] * w; };
  // dots: angle and radius fixed per dot; the outline moves them. Both faces of the form; light decides which show.
  const NP = 140000, SC = 1.55, TH = 0.3, rand = rng(13);
  const PH = new Float32Array(NP), SS = new Float32Array(NP), SD = new Float32Array(NP), IDX = new Int16Array(NP);
  const g = points(NP, { nrm: 3, rnd: 4, cA: 3, cD: 3, keep: 1, st: 1 });
  const F = FILLC().map(hexRGB), D = DEEPC().map(hexRGB);
  for (let k = 0; k < NP; k++) {
    PH[k] = (k + rand()) / NP * 2 * Math.PI; SS[k] = Math.sqrt((k * GOLD * 7.31 + rand() * 0.02) % 1); SD[k] = rand() < 0.62 ? 1 : -1;
    g.attributes.rnd.array.set([(k * GOLD + 0.2) % 1, rand(), rand(), rand()], k * 4);
    // which answer this dot belongs to, and its colour (blended across each area's edge, like the brand's conic fill)
    let deg = PH[k] * 180 / Math.PI; const rel = ((deg + 120) % 360 + 360) % 360, a = Math.floor(rel / 60) % 6, j = Math.floor((rel % 60) / 10); IDX[k] = a * 6 + j;
    const f = (rel % 60) / 60, nb = f < 0.5 ? (a + 5) % 6 : (a + 1) % 6, w = 0.5 * (1 - clamp(Math.min(f, 1 - f) / 0.14));
    for (let c = 0; c < 3; c++) { g.attributes.cA.array[k * 3 + c] = F[a][c] * (1 - w) + F[nb][c] * w; g.attributes.cD.array[k * 3 + c] = D[a][c] * (1 - w) + D[nb][c] * w; }
  }
  const surf = (ph, s, sd, out) => { const R = Rat(ph) * SC, z = sd * TH * SC * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.5); out[0] = Math.cos(ph) * R * s; out[1] = -Math.sin(ph) * R * s; out[2] = z; return out; };
  const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], E = [0, 0, 0];
  function place() {
    const P = g.attributes.position.array, Nn = g.attributes.nrm.array, KP = g.attributes.keep.array; let rmax = 0; for (let b = 0; b < BINS; b++) rmax = Math.max(rmax, RT[b]);
    for (let k = 0; k < NP; k++) {
      const ph = PH[k], s = Math.min(0.995, SS[k]), sd = SD[k]; surf(ph, s, sd, A); P[k * 3] = A[0]; P[k * 3 + 1] = A[1]; P[k * 3 + 2] = A[2];
      if (s < 0.03) { Nn[k * 3] = 0; Nn[k * 3 + 1] = 0; Nn[k * 3 + 2] = sd; } else {
        surf(ph + 0.004, s, sd, B); surf(ph - 0.004, s, sd, C); const tx = B[0] - C[0], ty = B[1] - C[1], tz = B[2] - C[2];
        surf(ph, Math.min(0.999, s + 0.004), sd, B); surf(ph, s - 0.004, sd, E); const ux = B[0] - E[0], uy = B[1] - E[1], uz = B[2] - E[2];
        let nx = ty * uz - tz * uy, ny = tz * ux - tx * uz, nz = tx * uy - ty * ux; const l = Math.hypot(nx, ny, nz) || 1; if (nz * sd < 0) { nx = -nx; ny = -ny; nz = -nz; }
        Nn[k * 3] = nx / l; Nn[k * 3 + 1] = ny / l; Nn[k * 3 + 2] = nz / l;
      }
      const rr = Rat(ph) / rmax; KP[k] = rr * rr; // the same number of dots per area everywhere, however far a petal reaches
    }
    g.attributes.position.needsUpdate = g.attributes.nrm.needsUpdate = g.attributes.keep.needsUpdate = true;
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: { uDpr: st.dpr, uInk: { value: INK } },
    vertexShader: `uniform float uDpr; uniform vec3 uInk; attribute vec3 nrm; attribute vec4 rnd; attribute vec3 cA; attribute vec3 cD; attribute float keep; attribute float st; varying float vA; varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * nrm), v = normalize(-mv.xyz); float nv = dot(n, v);
        vec3 L = normalize(vec3(-0.72, 0.5, 0.48)); float lit = max(dot(n, L), 0.0);
        float tone = clamp(1.0 - lit * 0.95, 0.0, 1.0), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 3.0);
        float dens = (0.1 + 0.85 * tone + 0.7 * rim) * mix(0.35, 1.0, st);
        float on = smoothstep(rnd.x - 0.015, rnd.x + 0.015, dens) * step(rnd.w, keep) * smoothstep(-0.03, 0.08, nv);
        vC = mix(uInk * 1.6, mix(cA, cD, clamp(0.25 + tone * 0.7 + rim * 0.4, 0.0, 1.0)), st);
        vA = on * (0.62 + 0.25 * rnd.y);
        gl_PointSize = (0.95 + 0.35 * rnd.y + 0.5 * tone) * uDpr;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; sway.add(pts);
  let cur = null, tgt = null, stc = new Float32Array(36), sTg = new Float32Array(36);
  st.onFrame = (t, dt) => {
    sway.rotation.set(-0.42 + 0.06 * Math.sin(t * 0.17), 0.4 * Math.sin(t * 0.21), 0.03 * Math.sin(t * 0.13));
    if (!tgt) return; const k = dt ? Math.min(1, dt * 3) : 1; let moving = false;
    for (let i = 0; i < 36; i++) { const dr = tgt.r[i] - cur.r[i], ds = sTg[i] - stc[i]; if (Math.abs(dr) > 1e-4 || Math.abs(ds) > 1e-3) moving = true; cur.r[i] += dr * k; cur.t[i] += (tgt.t[i] - cur.t[i]) * k; stc[i] += ds * k; }
    if (moving || !dt) { table(cur.r, cur.t); place(); const S = g.attributes.st.array; for (let q = 0; q < NP; q++) S[q] = stc[IDX[q]]; g.attributes.st.needsUpdate = true; }
  };
  const api = { set(values, instant) { tgt = form(values); for (let i = 0; i < 36; i++) sTg[i] = values[i] == null ? 0 : 1; if (instant || !cur) { cur = { r: tgt.r.slice(), t: tgt.t.slice() }; stc.set(sTg); st.onFrame(0, 0); } if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}

/* ───────────────────────── Orbits (stipple) ───────────────────────── */
// You are the dot at the centre. Round you, six orbits, one per area, made of the hero's thought-dots. Each answer owns a share of its
// orbit's dots: a strength's dots have settled into the orbit itself, an engraved ring (the hero's Reflect); sometimes, a looser band;
// growth, still a tangle of orbits round it, like a busy thought on the home page. Unanswered: a faint dotted guide.
export function rings(canvas, o = {}) {
  const st = stage(canvas, { fov: 22, dist: 8.3, pitch: 0.5, target: 0, spin: 0.05 }); st.yaw = 0.4;
  // the orbits lie close to one plane round you, each leaning a little its own way: one calm system, like ripples, not an atom
  const RA = [0.42, 0.6, 0.78, 0.96, 1.14, 1.32], PER = 1300, SPH = 0.095, TUBE = 0.016;
  const AX = RA.map((_, a) => new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.07 + 0.035 * ((a * 3) % 5)).applyAxisAngle(new THREE.Vector3(0, 1, 0), a * 2.4).normalize());
  const frame = nv => { const e1 = new THREE.Vector3(1, 0, 0); if (Math.abs(nv.x) > 0.9) e1.set(0, 0, 1); e1.sub(nv.clone().multiplyScalar(nv.dot(e1))).normalize(); return [e1, new THREE.Vector3().crossVectors(nv, e1)]; };
  const n = 36 * PER, g = points(n, { rnd: 4, meta: 2 }), R = g.getAttribute('rnd').array, Mt = g.getAttribute('meta').array, rand = rng(23);
  for (let i = 0; i < n; i++) { const q = Math.floor(i / PER); Mt[i * 2] = Math.floor(q / 6); Mt[i * 2 + 1] = q; R.set([(i * GOLD + 0.21) % 1, rand(), rand(), rand()], i * 4); }
  const uState = { value: Array.from({ length: 36 }, () => new THREE.Vector4()) }, uT = { value: 0 };
  const U = { uE1: { value: AX.map(v => frame(v)[0]) }, uE2: { value: AX.map(v => frame(v)[1]) }, uNv: { value: AX }, uR: { value: RA }, uState, uT,
    uDeep: { value: DEEPC().map(h => new THREE.Color(h)) }, uSoft: { value: GLAZE.map(h => new THREE.Color(h)) }, uDpr: st.dpr, uInk: { value: INK } };
  const orbitsP = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: TONE + `uniform vec3 uE1[6]; uniform vec3 uE2[6]; uniform vec3 uNv[6]; uniform float uR[6]; uniform vec4 uState[36]; uniform vec3 uDeep[6]; uniform vec3 uSoft[6];
      uniform float uT; uniform float uDpr; uniform vec3 uInk; attribute vec4 rnd; attribute vec2 meta; varying float vA; varying vec3 vC;
      void main(){
        int a = int(meta.x + 0.5), q = int(meta.y + 0.5); vec4 S = uState[q]; vec3 e1 = uE1[a], e2 = uE2[a], nv = uNv[a]; float R = uR[a], fa = float(a);
        float th0 = rnd.y * 6.2832, v = rnd.z * 6.2832;
        // settled: on the orbit's surface (a thin tube), turning slowly with it
        float th = th0 + uT * 0.03 * (1.0 + 0.15 * fa), tb = ${TUBE} * (1.0 + 2.2 * S.y);
        vec3 rad = e1 * cos(th) + e2 * sin(th), nS = rad * cos(v) + nv * sin(v);
        vec3 pS = rad * (R + tb * cos(v)) + nv * tb * sin(v);
        // busy: each dot on its own tilted orbit round the centre, as in the hero's busy thoughts
        float tk = th0 + uT * (0.16 + 0.22 * rnd.w), inc = (rnd.z - 0.5) * 2.0, az = (rnd.x - 0.5) * 0.9;
        float r = R * (0.8 + 0.36 * rnd.w) * (1.0 + 0.08 * sin(tk * 3.0 + rnd.x * 6.2832 + uT * 0.5));
        vec3 l = vec3(cos(tk), sin(tk) * cos(inc), sin(tk) * sin(inc)) * r; l = vec3(l.x * cos(az) - l.z * sin(az), l.y, l.x * sin(az) + l.z * cos(az));
        vec3 pW = e1 * l.x + e2 * l.y + nv * l.z;
        // most of a busy answer's dots stay near their orbit, still winding round it (a tangled, unsettled ring); a few stray wide
        float tc = th0 + uT * 0.09, ps = rnd.z * 6.2832 + uT * (0.7 + 0.9 * rnd.w), rho = (0.035 + 0.085 * rnd.w) * (1.0 + 0.35 * sin(tc * 5.0 + uT * 0.8 + rnd.x * 6.2832));
        vec3 rc = e1 * cos(tc) + e2 * sin(tc), pC = rc * (R + rho * cos(ps)) + nv * rho * sin(ps);
        vec3 pB = mix(pC, pW, step(0.85, fract(rnd.x * 7.0)));
        float wS = S.x + S.y, wB = S.z, ans = clamp(S.w, 0.0, 1.0), sum = max(wS + wB, 1e-3);
        vec3 pG = rad * R;                                                     // not answered yet: a dotted guide on the line
        vec3 p = mix(pG, (pS * wS + pB * wB) / sum, ans);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vec3 c0 = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, d = mv.xyz - c0;
        float hidden = step(length(d.xy), ${(SPH * 1.04).toFixed(3)}) * step(d.z, 0.0);   // behind the centre dot
        vec3 n = normalize(normalMatrix * nS), vv = normalize(-mv.xyz); float tone = inkTone(n), rim = pow(1.0 - abs(dot(n, vv)), 3.0);
        float densS = mix(0.35 + 0.65 * tone + 0.3 * rim, 0.5, S.y / max(wS, 1e-3) * 0.8), densB = 0.8, densG = 0.09;
        float dens = mix(densG, (densS * wS + densB * wB) / sum, ans);
        float on = smoothstep(rnd.x - 0.015, rnd.x + 0.015, dens) * (1.0 - hidden);
        float near = smoothstep(-1.6, 1.6, d.z);
        vec3 cS = mix(uDeep[a], uSoft[a], S.y / max(wS, 1e-3) * 0.45), cB = mix(uDeep[a], uSoft[a], 0.35);
        vC = mix(uInk, (cS * wS + cB * wB) / sum, ans);
        vA = on * mix(0.36, (0.92 * wS + 0.72 * wB) / sum, ans) * (0.45 + 0.55 * near);
        gl_PointSize = mix(1.0, (1.05 + 0.4 * tone + 0.2 * rnd.w) * wS / sum + (0.85 + 0.45 * rnd.w) * wB / sum, ans) * uDpr;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  }));
  orbitsP.frustumCulled = false; st.pivot.add(orbitsP);
  // the centre dot: you, a small engraved sphere (same light as the head)
  const sg = new THREE.SphereGeometry(SPH, 96, 64), SP = surfacePoints({ pos: sg.getAttribute('position').array, nrm: sg.getAttribute('normal').array, idx: sg.getIndex().array }, 5200, 31);
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(SP.pos, 3)); yg.setAttribute('nrm', new THREE.BufferAttribute(SP.nrm, 3)); yg.setAttribute('rnd', new THREE.BufferAttribute(SP.rnd, 4));
  const you = new THREE.Points(yg, new THREE.ShaderMaterial({
    uniforms: { uDpr: st.dpr, uInk: { value: INK } },
    vertexShader: TONE + `uniform float uDpr; uniform vec3 uInk; attribute vec3 nrm; attribute vec4 rnd; varying float vA; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * nrm); float nv = dot(n, normalize(-mv.xyz));
        float tone = inkTone(n), dens = 0.3 + 0.8 * tone + 0.5 * pow(1.0 - clamp(nv, 0.0, 1.0), 4.0);
        vA = smoothstep(rnd.x - 0.02, rnd.x + 0.02, dens) * smoothstep(-0.02, 0.12, nv) * 0.9; vC = uInk;
        gl_PointSize = (0.95 + 0.4 * tone) * uDpr; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  }));
  you.frustumCulled = false; you.renderOrder = 2; st.pivot.add(you);
  let tgt = Array.from({ length: 36 }, () => [0, 0, 0, 0]);
  st.onFrame = (t, dt) => { uT.value = t; const k = dt ? Math.min(1, dt * 1.6) : 1; uState.value.forEach((v, i) => { const T = tgt[i]; v.set(v.x + (T[0] - v.x) * k, v.y + (T[1] - v.y) * k, v.z + (T[2] - v.z) * k, v.w + (T[3] - v.w) * k); }); };
  const api = { set(values, instant) { tgt = Array.from({ length: 36 }, (_, i) => { const c = CAT(values, i); return [c === 'strength' ? 1 : 0, c === 'sometimes' ? 1 : 0, c === 'grow' ? 1 : 0, values[i] != null ? 1 : 0]; }); if (instant) uState.value.forEach((v, i) => v.set(...tgt[i])); if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}

/* ───────────────────────── Orbits, one arc per answer ───────────────────────── */
// One object for the whole journey. The dot at the centre is you; six orbits round it, one per area; each orbit is six arcs, one per
// answer. Loading: the centre alone, then the dots are released from it and swirl out into six orbits, then become the logo. Check-in: each
// answer sends its dots out from you onto its arc, the same for everyone (shows THAT you answered, never how); six answers close a ring.
// Report: the arcs show your answers: a strength stays a crisp engraved arc, sometimes loosens, growth is still a tangle round its arc.
export const ORBIT = { RA: [0.42, 0.6, 0.78, 0.96, 1.14, 1.32], PITCH: 0.74, LOGO_PITCH: 1.3, YAW: 0.4, GAP: 0.085, SPH: 0.1, TUBE: 0.016 };
ORBIT.AX = ORBIT.RA.map((_, a) => new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.07 + 0.035 * ((a * 3) % 5)).applyAxisAngle(new THREE.Vector3(0, 1, 0), a * 2.4).normalize());
ORBIT.frame = nv => { const e1 = new THREE.Vector3(1, 0, 0); if (Math.abs(nv.x) > 0.9) e1.set(0, 0, 1); e1.sub(nv.clone().multiplyScalar(nv.dot(e1))).normalize(); return [e1, new THREE.Vector3().crossVectors(nv, e1)]; };
const orbitTargets = (values, mode) => Array.from({ length: 36 }, (_, i) => {
  if (values[i] == null) return [1, 0, 0, 0];
  if (mode === 'checkin') return [1, 0, 0, 1];
  const c = CAT(values, i); if (!c) return [1, 0, 0, 0]; // skipped: stays a guide
  return [c === 'strength' ? 1 : 0, c === 'sometimes' ? 1 : 0, c === 'grow' ? 1 : 0, 1];
});

export function arcs(canvas, o = {}) {
  const { RA, AX, PITCH, YAW, GAP, SPH, TUBE } = ORBIT;
  const st = stage(canvas, { fov: 22, dist: o.dist || 8.3, pitch: PITCH, target: 0, spin: o.spin != null ? o.spin : 0.04 }); st.yaw = YAW;
  const PER = 1300, n = 36 * PER, g = points(n, { rnd: 4, meta: 3 }), R = g.getAttribute('rnd').array, Mt = g.getAttribute('meta').array, rand = rng(41);
  for (let i = 0; i < n; i++) { const q = Math.floor(i / PER), r = [(i * GOLD + 0.21) % 1, rand(), rand(), rand()]; R.set(r, i * 4); Mt.set([Math.floor(q / 6), q, rand() < 0.1 ? 1 : 0], i * 3); }
  const arr = f => ({ value: Array.from({ length: 6 }, f) });
  const U = { uE1: { value: AX.map(v => ORBIT.frame(v)[0]) }, uE2: { value: AX.map(v => ORBIT.frame(v)[1]) }, uNv: { value: AX }, uR: { value: RA },
    uState: { value: Array.from({ length: 36 }, () => new THREE.Vector4(1, 0, 0, 0)) }, uFocus: arr(() => 0), uPulse: arr(() => 0),
    uDeep: { value: DEEPC().map(h => new THREE.Color(h)) }, uSoft: { value: GLAZE.map(h => new THREE.Color(h)) },
    uT: { value: 0 }, uRot: { value: 0 }, uDpr: st.dpr, uInk: { value: INK }, uColor: { value: 1 }, uFade: { value: 1 }, uAnyFocus: { value: 0 }, uMark: { value: new THREE.Vector4() }, uPx: { value: 100 }, uHide: { value: o.centre === 'brain' ? 0 : SPH * 1.04 },
    uRel: { value: 0 }, uR0: { value: o.centre === 'brain' ? 0.12 : 0.06 } };
  const body = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: TONE + `uniform vec3 uE1[6]; uniform vec3 uE2[6]; uniform vec3 uNv[6]; uniform float uR[6]; uniform vec4 uState[36];
      uniform vec3 uDeep[6]; uniform vec3 uSoft[6]; uniform float uFocus[6]; uniform float uPulse[6];
      uniform float uT; uniform float uRot; uniform float uDpr; uniform float uColor; uniform float uFade; uniform float uAnyFocus; uniform vec4 uMark; uniform vec3 uInk; uniform float uPx; uniform float uHide; uniform float uRel; uniform float uR0;
      attribute vec4 rnd; attribute vec3 meta; varying float vA; varying vec3 vC;
      void main(){
        int a = int(meta.x + 0.5), q = int(meta.y + 0.5); float guide = meta.z, fa = float(a);
        vec4 S = uState[q]; vec3 e1 = uE1[a], e2 = uE2[a], nv = uNv[a]; float R = uR[a] * (1.0 + 0.02 * uPulse[a]);
        float span = 1.0472 - ${GAP.toFixed(3)}, cj = (mod(meta.y, 6.0) + 0.5) * 1.0472 + fa * 0.6 + uRot * 0.025 * (1.0 + 0.18 * fa);
        float u = rnd.y, env = pow(sin(3.1416 * u), 0.5), th = cj + (u - 0.5) * span, v = rnd.z * 6.2832;
        vec3 rad = e1 * cos(th) + e2 * sin(th);
        float tube = clamp(2.8 / uPx, ${TUBE}, 0.03); // about 5-6 px across on screen: room for the stipple to show
        // strength: a crisp engraved arc (a thin tube, shaded like the head)
        vec3 nS = rad * cos(v) + nv * sin(v), pS = rad * R + nS * tube * (0.55 + 0.45 * env);
        // sometimes: the arc breathes as a gentle wave
        float wv = sin(u * 6.2832 * 2.0 + uRot * 0.9 + fa) * env;
        vec3 pL = rad * (R + 0.012 * wv) + nv * (0.04 * wv) + nS * tube * 0.8;
        // growth: the arc is still winding, a coil of thread round its orbit that keeps turning (the hero's busy thought)
        float ps = u * 6.2832 * 6.5 + uT * 1.3 + fa, rho = 0.05 * env * (1.0 + 0.3 * sin(u * 19.0 + uT * 0.7));
        vec3 pT = rad * (R + rho * cos(ps)) + nv * rho * sin(ps) + nS * tube * 0.6;
        float sum = max(S.x + S.y + S.z, 1e-3);
        vec3 pb = (pS * S.x + pL * S.y + pT * S.z) / sum;
        // arriving: the dots leave you (the centre) and travel out to their arc, a few at a time
        float w = clamp((S.w - rnd.z * 0.35) / 0.65, 0.0, 1.0), we = 1.0 - pow(1.0 - w, 3.0);
        vec3 from = normalize(rnd.wzy - 0.5 + 1e-3) * ${(SPH * 0.7).toFixed(3)};
        // loading (uRel): released from inside the centre, each dot swirls out along a short spiral to its place on the arc
        float thA = th - (1.0 - we) * 2.4; vec3 rel = (e1 * cos(thA) + e2 * sin(thA)) * mix(uR0 * (0.6 + 0.4 * rnd.w), R, we) + (pb - rad * R) * we;
        vec3 p = guide > 0.5 ? rad * R : mix(mix(from, pb, we), rel, uRel);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vec3 c0 = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, d = mv.xyz - c0;
        float hidden = step(length(d.xy), uHide) * step(d.z, 0.0);
        vec3 n = normalize(normalMatrix * nS), vv = normalize(-mv.xyz); float tone = inkTone(n), rim = pow(1.0 - abs(dot(n, vv)), 3.0);
        float dens = ((0.55 + 0.45 * tone + 0.3 * rim) * S.x + 0.8 * S.y + 0.85 * S.z) / sum;
        // a stipple at every size: how many of the arc's dots show follows the arc's size on screen (about 0.65 dots per square px,
        // never fewer than two per px of length), so a short arc never fills in solid and a long one never thins out
        float Lpx = R * span * uPx, band = max(1.5, 2.0 * tube * uPx) * (S.x + 1.5 * S.y + 2.6 * S.z) / sum;
        float keep = clamp(max(0.65 * Lpx * band, 2.0 * Lpx) / ${(PER * 0.9).toFixed(1)}, 0.0, 1.0);
        float on = (guide > 0.5 ? 1.0 : smoothstep(rnd.x - 0.01, rnd.x + 0.01, min(dens, 1.0) * keep)) * (1.0 - hidden);
        vec3 col = (uDeep[a] * S.x + mix(uDeep[a], uSoft[a], 0.25) * S.y + mix(uDeep[a], uSoft[a], 0.15) * S.z) / sum;
        vC = guide > 0.5 ? uInk : mix(uInk, col, uColor);
        float aBody = (1.0 * S.x + 0.85 * S.y + 0.8 * S.z) / sum * smoothstep(0.0, 0.3, w);
        float mk = mix(1.0, 0.18, uMark.w * (1.0 - (uMark.x * S.x + uMark.y * S.y + uMark.z * S.z) / sum));
        float aGuide = 0.3 * (1.0 - clamp(S.w, 0.0, 1.0)) * (1.0 - uRel); // no faint guides while loading: the orbits come out of the centre
        float near = smoothstep(-1.8, 1.8, d.z), focus = mix(1.0, 0.2, uAnyFocus * (1.0 - uFocus[a]));
        vA = on * (guide > 0.5 ? aGuide : aBody * mk) * focus * (0.6 + 0.4 * near) * uFade * (1.0 + 0.5 * uPulse[a]);
        gl_PointSize = (guide > 0.5 ? 1.0 : (1.25 + 0.3 * rnd.w)) * uDpr;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: o.centre === 'brain', // brain: hidden behind it by depth
  }));
  body.frustumCulled = false; st.pivot.add(body);
  // you: a small engraved sphere. Lab experiment, o.centre 'brain': a stipple brain instead (js/3d/brain3d.js), its folds engraved
  const BR = o.centre === 'brain', sg = new THREE.SphereGeometry(SPH, 96, 64);
  const SP = BR ? brainCloud() : surfacePoints({ pos: sg.getAttribute('position').array, nrm: sg.getAttribute('normal').array, idx: sg.getIndex().array }, 6000, 31);
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(SP.pos, 3)); yg.setAttribute('nrm', new THREE.BufferAttribute(SP.nrm, 3)); yg.setAttribute('rnd', new THREE.BufferAttribute(SP.rnd, 4));
  yg.setAttribute('grv', new THREE.BufferAttribute(SP.grv || new Float32Array(SP.n), 1));
  const you = new THREE.Points(yg, new THREE.ShaderMaterial({
    uniforms: { uDpr: st.dpr, uInk: { value: INK }, uFade: U.uFade, uPx: U.uPx, uSize: { value: BR ? 1.15 : 0.95 } },
    vertexShader: TONE + `uniform float uDpr; uniform vec3 uInk; uniform float uFade; uniform float uPx; uniform float uSize; attribute vec3 nrm; attribute vec4 rnd; attribute float grv; varying float vA; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * nrm); float nv = dot(n, normalize(-mv.xyz));
        float tone = inkTone(n), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 4.0);
        ${BR ? `float edge = pow(1.0 - clamp(nv, 0.0, 1.0), 4.0); // a thin firm outline, so the shape reads first; a light surface, so the folds read next
        float dens = ((0.02 + 0.2 * tone + 1.3 * pow(grv, 0.6)) * clamp(nv * 3.0, 0.3, 1.0) + 0.55 * edge) * clamp(pow(uPx / 170.0, 1.5), 0.35, 1.0); // dots pile up where the surface turns away; fewer there, and fewer when small`
             : `float dens = 0.3 + 0.8 * tone + 0.5 * rim;`}
        vA = smoothstep(rnd.x - 0.02, rnd.x + 0.02, dens) * smoothstep(-0.02, 0.12, nv) * 0.9 * min(1.0, uFade * 1.6); vC = uInk;
        gl_PointSize = (uSize + 0.4 * tone) * uDpr; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: BR,
  }));
  you.frustumCulled = false; you.renderOrder = 2;
  // brain: always seen from the side (the view people know a brain by), turning a little; a hidden copy of its surface, drawn only
  // into depth, hides its far side and the arcs behind it
  let bg = null;
  if (BR) {
    bg = new THREE.Group(); bg.add(you); st.scene.add(bg);
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(SP.occ.position, 3)); og.setIndex(SP.occ.index);
    const occ = new THREE.Mesh(og, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); occ.renderOrder = -1; occ.frustumCulled = false; bg.add(occ);
  } else st.pivot.add(you);
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0), YA = new THREE.Vector3(0, 1, 0);
  const faceBrain = t => { if (!bg) return; qa.setFromAxisAngle(YA, -0.32 + 0.22 * Math.sin(t * 0.21)); qb.setFromAxisAngle(XA, 0.22); bg.quaternion.copy(st.camera.quaternion).multiply(qb).multiply(qa); bg.scale.copy(st.pivot.scale); };

  let mode = o.mode || 'report', vals = o.values || [], tgt = orbitTargets(vals, mode), rate = 1.6, anim = null, focusA = null;
  const areaDone = v => Array.from({ length: 6 }, (_, a) => [0, 1, 2, 3, 4, 5].every(j => v[a * 6 + j] != null));
  let done = areaDone(vals);
  let pitch = PITCH, tilt = null, breath = null, colTw = null; const dist = o.dist || 8.3;
  const aim = p => { st.camera.position.set(0, Math.sin(p) * dist, Math.cos(p) * dist); st.camera.lookAt(0, 0, 0); };
  st.onFrame = (t, dt) => {
    U.uT.value = t; U.uRot.value += dt || 0; U.uPx.value = (canvas.clientHeight || 400) / (2 * dist * Math.tan(11 * Math.PI / 180)); // CSS px per unit
    if (anim) anim(dt);
    if (colTw) { colTw.t += dt || 0; const k = clamp(colTw.t / colTw.d); U.uColor.value = colTw.from + (colTw.to - colTw.from) * k * k * (3 - 2 * k); if (k >= 1) colTw = null; }
    if (breath != null) st.pivot.scale.setScalar(1 + 0.035 * Math.sin((t - breath) * Math.PI * 2 / 10)); // one slow breath every 10 s
    if (tilt) { tilt.t += dt || 0; const k = clamp(tilt.t / tilt.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; pitch = tilt.from + (tilt.to - tilt.from) * e; aim(pitch); if (k >= 1) tilt = null; }
    faceBrain(t);
    const k = dt ? Math.min(1, dt * rate) : 1;
    U.uState.value.forEach((v, i) => { const T = tgt[i]; v.set(v.x + (T[0] - v.x) * k, v.y + (T[1] - v.y) * k, v.z + (T[2] - v.z) * k, v.w + (T[3] - v.w) * k); });
    U.uPulse.value.forEach((p, a) => (U.uPulse.value[a] = p * Math.exp(-(dt || 0) * 2.2)));
    const kf = dt ? Math.min(1, dt * 5) : 1; U.uFocus.value.forEach((f, a) => (U.uFocus.value[a] = f + ((focusA === a ? 1 : 0) - f) * kf));
    U.uAnyFocus.value += ((focusA == null ? 0 : 1) - U.uAnyFocus.value) * kf;
  };
  const snapState = () => U.uState.value.forEach((v, i) => v.set(...tgt[i]));
  const api = {
    set(values, instant) {
      vals = values.slice(); tgt = orbitTargets(vals, mode);
      const now = areaDone(vals); now.forEach((d, a) => { if (d && !done[a] && !instant) U.uPulse.value[a] = 1; }); done = now; // a ring closes
      if (instant) snapState(); if (!st.running) st.render();
    },
    mode(m) { if (U.uRel.value) { anim = null; U.uRel.value = 0; U.uFade.value = 1; } mode = m; tgt = orbitTargets(vals, mode); if (!st.running) { snapState(); st.render(); } },
    highlight(a) { focusA = a; if (!st.running) st.render(); },
    mark(cat) { U.uMark.value.set(cat === 'strength' ? 1 : 0, cat === 'sometimes' ? 1 : 0, cat === 'grow' ? 1 : 0, cat ? 1 : 0); if (!st.running) st.render(); },
    nudge(a) { U.uPulse.value[a] = 0.7; },
    // turn the orbits to face you (as the logo does), or back
    tilt(to = ORBIT.LOGO_PITCH, d = 0.9) { if (!d) { pitch = to; aim(to); tilt = null; if (!st.running) st.render(); return; } tilt = { from: pitch, to, d, t: 0 }; },
    // loading: the centre (the brain) alone, then the orbits come out of it: each arc's dots are released and swirl out to their
    // place, inner orbit first, taking their colours as they land. Resolves when all have landed (~2 s; the flight to the logo follows).
    load() {
      return new Promise(res => {
        const END = 1.8; let t = 0;
        tgt = Array.from({ length: 36 }, () => [1, 0, 0, 0]); snapState(); U.uFade.value = 0; U.uColor.value = 0; U.uRel.value = 1; rate = 1.6;
        const T = END + 0.9, sp = o.spin != null ? o.spin : 0.04; api.tilt(PITCH, 0); U.uRot.value = -T; st.yaw = YAW - sp * T; // ends (after the 0.9 s flight) exactly in the logo's pose
        anim = dt => {
          t += dt; U.uFade.value = clamp(t / 0.25); U.uColor.value = clamp((t - 0.9) / 1.0);
          for (let i = 0; i < 36; i++) { const w = clamp((t - 0.3 - Math.floor(i / 6) * 0.1 - (i % 6) * 0.025) / 0.8); tgt[i][3] = w; U.uState.value[i].w = w; }
          if (t > END) { anim = null; U.uRel.value = 0; rate = 1.6; res(); }
        };
        if (!st.running) st.start();
      });
    },
    colour(to, d = 0.6) { colTw = { from: U.uColor.value, to, d, t: 0 }; }, // ease the area colours in (1) or back to ink (0)
    breathe(on) { breath = on ? st.t : null; if (!on) st.pivot.scale.setScalar(1); },
    dispose() { st.stop(); st.renderer.dispose(); st.renderer.forceContextLoss(); },
    get projectedWidth() { const h = canvas.clientHeight || 400, d = o.dist || 8.3; return 2 * RA[5] * h / (2 * d * Math.tan(11 * Math.PI / 180)); },
    start: st.start, stop: st.stop, resize: st.resize,
  };
  api.set(vals, true); st.resize(); st.start();
  return api;
}

/* the same orbits as a flat mark (logo, buttons): drawn from the same geometry and view, six arcs per ring round the dot */
export function orbitMark(size, o = {}) {
  const { RA, AX, YAW, GAP } = ORBIT, PITCH = o.pitch || ORBIT.LOGO_PITCH, dpr = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas');
  cv.width = cv.height = Math.round(size * dpr); cv.style.width = cv.style.height = size + 'px';
  const c = cv.getContext('2d'), deep = o.ink ? null : DEEPC(), pad = o.pad == null ? 0.04 : o.pad;
  const proj = p => { const x = p.x * Math.cos(YAW) + p.z * Math.sin(YAW), z = -p.x * Math.sin(YAW) + p.z * Math.cos(YAW); return [x, -(p.y * Math.cos(PITCH) - z * Math.sin(PITCH))]; };
  const sc = size * dpr * (1 - 2 * pad) / (2 * RA[5] * 1.02), cx = size * dpr / 2, cy = size * dpr / 2;
  const lw = (o.line || (size < 40 ? 1.05 : 1.4)) * dpr, rings = o.rings || [0, 1, 2, 3, 4, 5];
  c.lineCap = 'round';
  rings.forEach(a => {
    const [e1, e2] = ORBIT.frame(AX[a]); c.strokeStyle = deep ? deep[a] : '#1E1A17'; c.lineWidth = lw;
    for (let j = 0; j < 6; j++) {
      if (o.values && o.values[a * 6 + j] == null) continue;
      const cj = (j + 0.5) * Math.PI / 3 + a * 0.6, span = Math.PI / 3 - GAP * (size < 40 ? 1.6 : 1); c.beginPath();
      for (let k = 0; k <= 24; k++) { const th = cj + (k / 24 - 0.5) * span, P = e1.clone().multiplyScalar(Math.cos(th) * RA[a]).add(e2.clone().multiplyScalar(Math.sin(th) * RA[a])), [x, y] = proj(P); k ? c.lineTo(cx + x * sc, cy + y * sc) : c.moveTo(cx + x * sc, cy + y * sc); }
      c.stroke();
    }
  });
  c.fillStyle = '#1E1A17'; c.beginPath(); c.arc(cx, cy, Math.max(1.6 * dpr, ORBIT.SPH * sc * 1.05), 0, Math.PI * 2); c.fill();
  return cv;
}

/* ───────────────────────── Your mind ───────────────────────── */
// the hero's head, engraved, holding the same ten everyday thoughts in the same places, now in YOUR state (see topicStates).
// view: 'turn' (three-quarter, turning slowly) | 'profile' (the site's own side view, still)
export function mind(canvas, o = {}) {
  const view = o.view || 'turn', st = stage(canvas, { fov: 20, dist: 30, pitch: 0.03, target: 0, spin: 0 }); st.yaw = 0;
  const sway = new THREE.Group(); st.pivot.add(sway);
  const c0 = H.toWorld([view === 'profile' ? 610 : 640, 560, 0]), head = new THREE.Group(); head.position.set(-c0[0], -c0[1], -c0[2]); sway.add(head);
  const U = { uT: { value: 0 }, uAlpha: { value: 1 }, uDpr: st.dpr, uInk: { value: INK }, uReveal: { value: 1.2 } };
  const topics = (window.KYM_COPY.explorer.topics || []).filter(t => HOME[t.id]), n = topics.length, home = homes(topics);
  const cols = topics.map(t => new THREE.Color(t.fg));
  const glow = { n, P: { value: topics.map(t => home[t.id].clone()) }, S: { value: new Array(n).fill(0) }, C: { value: cols } };
  makeSkin(head, U, { style: 'fine', glow, count: 170000 });
  const SW = makeSwarms(head, U, { n, PER: 520, colorBase: 0.35, seed: 19 });
  topics.forEach((t, i) => { SW.uHome.value[i].copy(home[t.id]); SW.uCol.value[i].copy(cols[i]); SW.uR.value[i] = 0.24 + 0.3 * AMP[t.id] / 15; });
  let tgt = topics.map(() => ({ on: 0, settle: 0, busy: 0.5 }));
  st.onFrame = (t, dt) => {
    U.uT.value = t;
    if (view === 'profile') sway.rotation.set(0, 0, 0); else sway.rotation.set(0.16 + 0.02 * Math.sin(t * 0.11), -0.55 + 0.18 * Math.sin(t * 0.12), 0);
    const k = dt ? Math.min(1, dt * 1.8) : 1;
    tgt.forEach((T, i) => { const on = SW.uOn.value[i] += (T.on - SW.uOn.value[i]) * k; SW.uSet.value[i] += (T.settle - SW.uSet.value[i]) * k; SW.uAmp.value[i] += (T.busy - SW.uAmp.value[i]) * k; SW.uSel.value[i] = 0.25 + 0.6 * on; glow.S.value[i] = 0.1 + 0.6 * on; });
  };
  const api = { set(values, instant) { tgt = topicStates(values, topics); if (instant) { tgt.forEach((T, i) => { SW.uOn.value[i] = T.on; SW.uSet.value[i] = T.settle; SW.uAmp.value[i] = T.busy; }); st.onFrame(st.t, 0); } if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}
export const profile = (canvas, o = {}) => mind(canvas, Object.assign({}, o, { view: 'profile' }));

/* ───────────────────────── Engraved vessel ───────────────────────── */
export function engraved(canvas, o = {}) {
  const HH = 2.3, N = 36, st = stage(canvas, { fov: 22, dist: 9.2, pitch: 0.2, target: HH * 0.47, spin: 0.2 });
  const TPL = [[0, 0.42], [0.03, 0.5], [0.16, 0.66], [0.34, 0.8], [0.52, 0.78], [0.68, 0.64], [0.8, 0.47], [0.89, 0.38], [0.95, 0.39], [1, 0.45]];
  const tpl = u => { u = clamp(u); let k = 0; while (k < TPL.length - 2 && TPL[k + 1][0] < u) k++;
    const p0 = TPL[Math.max(0, k - 1)], p1 = TPL[k], p2 = TPL[k + 1], p3 = TPL[Math.min(TPL.length - 1, k + 2)], s = (u - p1[0]) / (p2[0] - p1[0]);
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * (p2[0] - p1[0]);
    const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * p1[1] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1] + (s3 - s2) * m2; };
  const NO = 150000, NI = 30000, NG = 14000, NP = NO + NI + NG, rand = rng(31);
  const UU = new Float32Array(NP), TT = new Float32Array(NP), KIND = new Uint8Array(NP); // 0 outer wall, 1 inside, 2 dotted shadow on the table
  const g = points(NP, { nrm: 3, rnd: 4, gl: 1, area: 1, groove: 1, kind: 1, keep: 1 });
  for (let k = 0; k < NP; k++) {
    KIND[k] = k < NO ? 0 : k < NO + NI ? 1 : 2; g.attributes.kind.array[k] = KIND[k];
    UU[k] = KIND[k] === 0 ? (k + rand()) / NO : rand(); TT[k] = rand() * Math.PI * 2;
    g.attributes.rnd.array.set([(k * GOLD + 0.4) % 1, rand(), rand(), rand()], k * 4);
  }
  let cur = { top: 0, full: new Array(6).fill(1), gs: new Array(6).fill(0), gso: new Array(6).fill(0) }, tgt = null;
  const fullAt = u => { let s = 0, w = 0; for (let a = 0; a < 6; a++) { const d = (u - (a + 0.5) / 6) / 0.12, k = Math.exp(-d * d); s += cur.full[a] * k; w += k; } return s / w; };
  const R = u => tpl(u) * fullAt(u);
  function place() {
    const P = g.attributes.position.array, Nn = g.attributes.nrm.array, GL = g.attributes.gl.array, AR = g.attributes.area.array, GR = g.attributes.groove.array, KP = g.attributes.keep.array;
    const top = cur.top / N, Rcache = new Float32Array(401); for (let q = 0; q <= 400; q++) Rcache[q] = R(q / 400);
    const Rq = u => { const f = clamp(u) * 400, b = Math.floor(f), w = f - b; return Rcache[b] * (1 - w) + Rcache[Math.min(400, b + 1)] * w; };
    for (let k = 0; k < NP; k++) {
      const th = TT[k], cs = Math.cos(th), sn = Math.sin(th); let u, r, y, nx, ny, nz, gl = 0, groove = 0, keep = 1, area = 0;
      if (KIND[k] === 2) { // a soft dotted shadow round the foot
        const rr = Math.sqrt(-Math.log(1 - UU[k] * 0.98)) * 0.45; P[k * 3] = cs * rr; P[k * 3 + 1] = 0.002; P[k * 3 + 2] = sn * rr; Nn[k * 3] = 0; Nn[k * 3 + 1] = 1; Nn[k * 3 + 2] = 0;
        KP[k] = clamp(Math.exp(-rr * rr / 0.5) * 1.15 - 0.05) * (cur.top > 0 ? 1 : 0); GL[k] = 0; continue;
      }
      if (KIND[k] === 1) { u = top * (1 - UU[k] * 0.45); r = Math.max(0.02, Rq(u) - 0.05); } else { u = UU[k]; r = Rq(u); }
      y = u * HH; const e = 0.004, drdy = (Rq(u + e) - Rq(u - e)) / (2 * e * HH);
      if (KIND[k] === 0) {
        if (u > top) { KP[k] = 0; P[k * 3 + 1] = -99; continue; }
        nx = cs; ny = -drdy; nz = sn; keep = r / 0.86;
        const cu = Math.min(N - 0.001, u * N), f = cu - Math.floor(cu); groove = Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * f), 8);
        // the dip glaze, exactly as in the ceramic vessel: from the top of each area's band, as far down as its strengths reach
        const bu = Math.min(5.999, u * 6), ab = Math.floor(bu), b = bu - ab, d = clamp(cur.top / 6 - ab) - b; area = ab;
        const drip = 0.05 + 0.2 * Math.pow(0.5 + 0.5 * Math.sin(th * 3 + ab * 2.3) * Math.sin(th * 7 + ab * 1.1), 3), edge = 0.011 * Math.sin(th * 13 + ab * 5);
        const s1 = cur.gs[ab], s2 = cur.gso[ab];
        const gS = s1 > 0.005 && d < s1 + drip * Math.min(1, s1 * 4) + edge ? 1 : 0;
        const gT = s2 > s1 + 0.005 ? 1 - clamp((d - edge - (s1 - 0.02)) / (s2 + 0.04 + drip * 0.4 - (s1 - 0.02))) : 0;
        gl = Math.max(gS, 0.55 * gT);
      } else { nx = -cs; ny = drdy; nz = -sn; keep = (r / 0.86) * (cur.top > 0.5 ? 1 : 0); }
      const l = Math.hypot(nx, ny, nz); P[k * 3] = cs * r; P[k * 3 + 1] = y; P[k * 3 + 2] = sn * r; Nn[k * 3] = nx / l; Nn[k * 3 + 1] = ny / l; Nn[k * 3 + 2] = nz / l;
      GL[k] = gl; GR[k] = groove * (1 - gl); AR[k] = area; KP[k] = keep;
    }
    for (const a of ['position', 'nrm', 'gl', 'groove', 'area', 'keep']) g.attributes[a].needsUpdate = true;
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: { uDpr: st.dpr, uInk: { value: INK }, uGl: { value: GLAZE.map(h => new THREE.Color(h)) }, uDp: { value: DEEPC().map(h => new THREE.Color(h)) } },
    vertexShader: `uniform float uDpr; uniform vec3 uInk; uniform vec3 uGl[6]; uniform vec3 uDp[6];
      attribute vec3 nrm; attribute vec4 rnd; attribute float gl; attribute float area; attribute float groove; attribute float kind; attribute float keep; varying float vA; varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * nrm), v = normalize(-mv.xyz); float nv = dot(n, v);
        vec3 L = normalize(vec3(-0.55, 0.7, 0.5)); float lit = max(dot(n, L), 0.0);
        float tone = pow(clamp(1.0 - lit, 0.0, 1.0), 1.6), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 4.0);
        if (kind > 0.5 && kind < 1.5) tone = max(tone, 0.55);                                            // inside the pot is in shade
        vec3 r = reflect(-v, n); float glint = smoothstep(0.9, 0.985, dot(r, normalize(vec3(-0.4, 0.82, 0.4)))) * gl;   // the glaze shines: a gap in the dots
        float dens = mix(0.02 + 0.5 * tone + 0.4 * groove, 0.52 + 0.46 * tone, gl) * (1.0 - 0.95 * glint) + 0.4 * rim;
        if (kind > 1.5) dens = 0.75;
        float on = smoothstep(rnd.x - 0.015, rnd.x + 0.015, dens) * step(rnd.w, keep) * (kind > 1.5 ? 1.0 : smoothstep(-0.03, 0.08, nv));
        int a = int(area + 0.5);
        vC = mix(uInk, mix(uGl[a], uDp[a], clamp(tone * 0.75 + rim * 0.3, 0.0, 1.0)), gl);
        vA = on * (kind > 1.5 ? 0.5 : 0.62 + 0.25 * rnd.y);
        gl_PointSize = (0.95 + 0.35 * rnd.y + 0.5 * tone) * uDpr;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; st.pivot.add(pts); pts.renderOrder = 1;
  mat.depthTest = true;
  const occ = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4, side: THREE.FrontSide }));
  occ.renderOrder = 0; st.pivot.add(occ);
  function occluder() { const top = cur.top / N, prof = []; for (let q = 0; q <= 120; q++) { const u = top * q / 120; prof.push(new THREE.Vector2(R(u) - 0.004, u * HH)); } occ.geometry.dispose(); occ.geometry = new THREE.LatheGeometry(prof, 96); }
  function targets(values) {
    let top = 0; for (let i = 0; i < N; i++) if (values[i] != null) top = i + 1;
    const full = [], gs = [], gso = [];
    for (let a = 0; a < 6; a++) { let s = 0, so = 0; for (let j = 0; j < 6; j++) { const c = CAT(values, a * 6 + j); s += c === 'strength'; so += c === 'sometimes'; } full.push(0.93 + 0.14 * (s + 0.5 * so) / 6); gs.push(s / 6); gso.push((s + so) / 6); }
    return { top: Math.max(0.35, top), full, gs, gso };
  }
  st.onFrame = (t, dt) => {
    if (!tgt) return; const k = dt ? Math.min(1, dt * 3) : 1; let moving = false;
    const step = (a, b) => { const d = b - a; if (Math.abs(d) > 1e-4) moving = true; return a + d * k; };
    cur.top = step(cur.top, tgt.top); for (let a = 0; a < 6; a++) { cur.full[a] = step(cur.full[a], tgt.full[a]); cur.gs[a] = step(cur.gs[a], tgt.gs[a]); cur.gso[a] = step(cur.gso[a], tgt.gso[a]); }
    if (moving || !dt) { place(); occluder(); }
  };
  const api = { set(values, instant) { tgt = targets(values); if (instant) { cur = JSON.parse(JSON.stringify(tgt)); place(); occluder(); } if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}

export const SIGS = { arcs, rings, mind, profile, bloom, engraved };
