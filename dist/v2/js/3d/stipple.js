/* Shared ink-stipple pieces for the 3D looks (hero and signature).
   - surfacePoints(): candidate dots spread evenly over a mesh (stratified by area, so no clumps or bald patches)
   - linePoints():    candidate dots along the head's contour lines (the "dotted engraving" style)
   - makeSkin():      the engraved head in one of four styles; its live shading decides which dots show
   - makeSwarms():    a swarm of dots round each thought (or area): busy = a tangle of orbits, settled = one neat ring
   Every dot is ink on paper: no glow, no bloom. */
import * as THREE from '../../vendor/three/three.module.js';
import * as H from './head3d.js';

export const rng = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const GOLD = 0.6180339887498949;

export const DOT_FS = `varying float vA; varying vec3 vC;
  void main(){ float d = length(gl_PointCoord - 0.5); float a = vA * (1.0 - smoothstep(0.3, 0.5, d)); if (a < 0.004) discard; gl_FragColor = vec4(vC * a, a); }`;

/* n dots over a triangle mesh (flat WORLD arrays from head3d.mesh()). Triangles are picked by stratified area, positions inside each
   by a low-discrepancy sequence, and each dot's ink threshold steps by the golden ratio: neighbours never share a threshold, so every
   tone dithers evenly instead of clumping. */
export function surfacePoints(M, n, seed = 7) {
  const P = M.pos, N = M.nrm, I = M.idx, tri = I.length / 3, cum = new Float64Array(tri); let tot = 0;
  const v = (k, o) => P[I[k] * 3 + o];
  for (let t = 0; t < tri; t++) {
    const a = t * 3, ux = v(a + 1, 0) - v(a, 0), uy = v(a + 1, 1) - v(a, 1), uz = v(a + 1, 2) - v(a, 2), wx = v(a + 2, 0) - v(a, 0), wy = v(a + 2, 1) - v(a, 1), wz = v(a + 2, 2) - v(a, 2);
    tot += 0.5 * Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx); cum[t] = tot;
  }
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), rnd = new Float32Array(n * 4), rand = rng(seed);
  let lo = 0;
  for (let i = 0; i < n; i++) {
    const r = (i + rand()) / n * tot; while (lo < tri - 1 && cum[lo] < r) lo++;
    let b1 = (0.5 + i * 0.7548776662) % 1, b2 = (0.5 + i * 0.5698402910) % 1; if (b1 + b2 > 1) { b1 = 1 - b1; b2 = 1 - b2; } const b0 = 1 - b1 - b2, a = lo * 3;
    for (let o = 0; o < 3; o++) { pos[i * 3 + o] = b0 * P[I[a] * 3 + o] + b1 * P[I[a + 1] * 3 + o] + b2 * P[I[a + 2] * 3 + o]; nrm[i * 3 + o] = b0 * N[I[a] * 3 + o] + b1 * N[I[a + 1] * 3 + o] + b2 * N[I[a + 2] * 3 + o]; }
    rnd.set([(i * GOLD + 0.13) % 1, rand(), rand(), rand()], i * 4);
  }
  return { pos, nrm, rnd, n };
}
/* dots along the head's contour loops, evenly spaced along each loop */
export function linePoints(step = 5.5, spacing = 3.2) {
  const L = H.contours(step, 900), pos = [], nrm = [], rnd = [], rand = rng(29); let k = 0;
  L.forEach(c => {
    const pts = c.pts, m = pts.length, d = [0]; for (let i = 1; i <= m; i++) { const a = pts[i - 1], b = pts[i % m]; d.push(d[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    const len = d[m], cnt = Math.max(8, Math.round(len * 100 / spacing)); let j = 0;
    for (let s = 0; s < cnt; s++) {
      const want = (s + 0.5) / cnt * len; while (j < m - 1 && d[j + 1] < want) j++;
      const f = (want - d[j]) / Math.max(1e-6, d[j + 1] - d[j]), a = pts[j], b = pts[(j + 1) % m], na = c.nrm[j], nb = c.nrm[(j + 1) % m];
      pos.push(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
      nrm.push(na[0] + (nb[0] - na[0]) * f, na[1] + (nb[1] - na[1]) * f, na[2] + (nb[2] - na[2]) * f);
      rnd.push((k++ * GOLD + 0.31) % 1, rand(), rand(), rand());
    }
  });
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), rnd: new Float32Array(rnd), n: pos.length / 3 };
}

/* the light every style shares: a key from the face side and above, a soft fill from behind; tone 0 = lit paper, 1 = deepest ink */
export const TONE = /* glsl */`
  float inkTone(vec3 n){ vec3 L = normalize(vec3(0.78, 0.52, 0.4)); float lit = max(dot(n, L), 0.0);
    float fill = max(dot(n, normalize(vec3(-0.7, 0.25, 0.55))), 0.0) * 0.16; return pow(clamp(1.0 - lit - fill, 0.0, 1.0), 1.8); }`;
/* thoughts light the head from inside: round each, fewer dots, taking its colour; most round the one picked. Depth counts little,
   so the skin in front of a thought opens up. */
const GLOW = n => /* glsl */`
  uniform vec3 uGP[${n}]; uniform float uGS[${n}]; uniform vec3 uGC[${n}];
  float glowAt(vec3 p, out vec3 col){ float g = 0.0; vec3 c = vec3(0.0);
    for (int i = 0; i < ${n}; i++){ vec3 d = p - uGP[i]; d.z *= 0.3; float k = exp(-dot(d, d) / 0.3) * uGS[i]; g += k; c += uGC[i] * k; }
    col = g > 1e-4 ? c / g : vec3(0.0); return clamp(g, 0.0, 1.0); }`;

/* the engraved head. style: classic (the first stipple) | fine | lines | halftone. glow: { n, P, S, C } uniform arrays */
export function makeSkin(parent, U, { style = 'classic', glow, count } = {}) {
  const yBot = H.toWorld([0, H.Y_BOT, 0])[1], G = glow || { n: 1, P: { value: [new THREE.Vector3()] }, S: { value: [0] }, C: { value: [new THREE.Color()] } };
  const uni = Object.assign({ uYBot: { value: yBot }, uGP: G.P, uGS: G.S, uGC: G.C, uCell: { value: 4.2 } }, U);
  if (style === 'halftone') {
    const M = H.mesh(230, 160), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(M.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M.nrm, 3)); g.setIndex(new THREE.BufferAttribute(M.idx, 1));
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, premultipliedAlpha: true, depthWrite: true,
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vL; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vL = position; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: TONE + GLOW(G.n) + `uniform float uAlpha; uniform float uDpr; uniform float uYBot; uniform float uReveal; uniform vec3 uInk; uniform float uCell;
        varying vec3 vN; varying vec3 vV; varying vec3 vL;
        void main(){
          vec3 n = normalize(vN), v = normalize(vV); float nv = clamp(dot(n, v), 0.0, 1.0);
          vec3 gcol; float gl = glowAt(vL, gcol);
          float tone = clamp((0.03 + 0.92 * inkTone(n) + 0.7 * pow(1.0 - nv, 4.0)) * (1.0 - 0.5 * gl), 0.0, 1.0);
          // a printer's screen at 30°: each cell holds one round dot, as large as the tone asks
          float cell = uCell * uDpr; vec2 q = gl_FragCoord.xy / cell; q = mat2(0.866, -0.5, 0.5, 0.866) * q;
          float d = length(fract(q) - 0.5), r = sqrt(tone) * 0.6, aa = 0.8 / cell;
          float dot_ = 1.0 - smoothstep(r - aa, r + aa, d);
          float neck = smoothstep(uYBot + 0.15, uYBot + 2.6, vL.y), rev = smoothstep(0.0, 1.0, uReveal);
          float a = dot_ * neck * rev * uAlpha * 0.9;
          vec3 c = mix(uInk, gcol, gl * 0.85);
          gl_FragColor = vec4(c * a, a);
        }`,
    }));
    mesh.renderOrder = 1; parent.add(mesh); return mesh;
  }
  const SP = style === 'lines' ? linePoints() : surfacePoints(H.mesh(230, 160), count || (style === 'fine' ? 200000 : 90000));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(SP.pos, 3)); g.setAttribute('nrm', new THREE.BufferAttribute(SP.nrm, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(SP.rnd, 4));
  const body = style === 'classic' ? `
        vec3 L = normalize(vec3(0.8, 0.5, 0.42)); float shade = 1.0 - clamp(dot(n, L), 0.0, 1.0);
        float rim = pow(1.0 - clamp(nv, 0.0, 1.0), 4.0);
        float dens = 0.015 + 0.78 * pow(shade, 2.1) + 0.62 * rim;
        float on = smoothstep(rnd.x - 0.03, rnd.x + 0.03, dens);
        vA = on * front * neck * rev * uAlpha * (0.5 + 0.3 * rnd.y); vC = uInk;
        gl_PointSize = (1.15 + 0.75 * rnd.y) * uDpr;` : style === 'lines' ? `
        float tone = inkTone(n), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 5.0);
        vec3 gcol; float gl = glowAt(position, gcol);
        float dens = (0.05 + 0.9 * tone + 0.6 * rim) * (1.0 - 0.6 * gl);
        float on = smoothstep(rnd.x - 0.02, rnd.x + 0.02, dens);
        vA = on * front * neck * rev * uAlpha * 0.82; vC = mix(uInk, gcol, gl * 0.85);
        gl_PointSize = (0.95 + 0.9 * tone + 0.3 * rim) * uDpr;` : `
        float tone = inkTone(n), rim = pow(1.0 - clamp(nv, 0.0, 1.0), 5.0);
        vec3 gcol; float gl = glowAt(position, gcol);
        float dens = (0.008 + 0.84 * tone + 0.55 * rim) * (1.0 - 0.6 * gl);
        float on = smoothstep(rnd.x - 0.012, rnd.x + 0.012, dens);
        vA = on * front * neck * rev * uAlpha * (0.6 + 0.25 * rnd.y); vC = mix(uInk, gcol, gl * 0.85);
        gl_PointSize = (0.95 + 0.3 * rnd.y + 0.45 * tone) * uDpr;`;
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uni,
    vertexShader: TONE + GLOW(G.n) + `uniform float uAlpha; uniform float uDpr; uniform float uYBot; uniform float uReveal; uniform vec3 uInk;
      attribute vec3 nrm; attribute vec4 rnd; varying float vA; varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * nrm), v = normalize(-mv.xyz); float nv = dot(n, v);
        float front = smoothstep(-0.03, 0.1, nv);                         // only the side facing us; the far side would double the dots
        float neck = smoothstep(uYBot + 0.15, uYBot + 2.6, position.y);
        float rev = smoothstep(rnd.z, rnd.z + 0.2, uReveal);              // on arrival the dots settle in, a few at a time
        ${body}
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  }));
  pts.renderOrder = 1; pts.frustumCulled = false; parent.add(pts); return pts;
}

/* swarms: n groups of PER dots. Per group: uHome (centre), uR (radius), uAmp (how busy: speed + spread), uSet (how settled: 1 = one
   neat ring), uSel (picked: colour + weight), uOn (share of its dots shown), uCol (colour). Shared: uAny (something is picked), uNotice. */
export function makeSwarms(parent, U, { n, PER = 300, seed = 11, colorBase = 0.3, tilt, alpha = [0.46, 0.46] }) {
  const arr = (f) => ({ value: Array.from({ length: n }, f) });
  const S = { uHome: arr(() => new THREE.Vector3()), uR: arr(() => 0.3), uAmp: arr(() => 0.5), uSet: arr(() => 0), uSel: arr(() => 0), uOn: arr(() => 1), uCol: arr(() => new THREE.Color('#000')), uBt: arr((_, i) => (tilt ? tilt[i] : 0.9 + i * 0.47)), uAny: { value: 0 }, uNotice: { value: 0 }, uIn: { value: 1 } };
  const cnt = n * PER, tid = new Float32Array(cnt), rnd = new Float32Array(cnt * 4), rand = rng(seed);
  for (let i = 0; i < cnt; i++) { tid[i] = Math.floor(i / PER); rnd.set([rand(), rand(), rand(), rand()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3)); g.setAttribute('tid', new THREE.BufferAttribute(tid, 1)); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4));
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: Object.assign({}, S, U),
    vertexShader: `uniform float uT; uniform float uAlpha; uniform float uDpr; uniform vec3 uInk; uniform vec3 uHome[${n}]; uniform float uR[${n}]; uniform float uAmp[${n}]; uniform float uSet[${n}];
      uniform float uSel[${n}]; uniform float uOn[${n}]; uniform vec3 uCol[${n}]; uniform float uBt[${n}]; uniform float uAny; uniform float uNotice; uniform float uIn;
      attribute float tid; attribute vec4 rnd; varying float vA; varying vec3 vC;
      void main(){
        int i = int(tid + 0.5); float s = uSel[i], amp = uAmp[i], settle = uSet[i], R = uR[i];
        // every dot runs its own orbit round the centre. Settled, the orbits share one plane: a neat ring. Busy, they lie at every angle: a tangle.
        float th = rnd.x * 6.2832 + uT * (0.14 + 0.42 * amp) * (0.7 + 0.6 * rnd.y) * (1.0 + 0.8 * uNotice * s) * (1.0 - 0.75 * settle);
        float r = R * mix(0.72 + 0.28 * rnd.y, 0.95 + 0.05 * rnd.y, settle);
        r *= 1.0 + 0.16 * amp * (1.0 - settle) * sin(th * 3.0 + rnd.w * 6.2832 + uT * 0.6);
        float spread = (0.12 + 0.88 * amp * amp) * (1.0 - settle);
        float inc = (rnd.z - 0.5) * 3.1416 * spread, az = (rnd.w - 0.5) * 3.1416 * spread;
        vec3 p = vec3(cos(th) * r, sin(th) * r * cos(inc), sin(th) * r * sin(inc));
        p = vec3(p.x * cos(az) - p.z * sin(az), p.y, p.x * sin(az) + p.z * cos(az));
        float bt = uBt[i];
        p = vec3(p.x, p.y * cos(bt) - p.z * sin(bt), p.y * sin(bt) + p.z * cos(bt));
        float others = uAny * (1.0 - s);
        float shown = smoothstep(rnd.y - 0.04, rnd.y, uOn[i]);
        vA = (${alpha[0].toFixed(3)} + ${alpha[1].toFixed(3)} * s) * (1.0 - 0.7 * others) * uAlpha * shown * smoothstep(rnd.y * 0.8, rnd.y * 0.8 + 0.2, uIn);
        vC = mix(uInk, uCol[i], ${colorBase.toFixed(3)} + ${(1 - colorBase).toFixed(3)} * s);
        gl_PointSize = (1.1 + 0.6 * rnd.z + 0.5 * s) * uDpr;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(uHome[i] + p, 1.0);
      }`,
    fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  }));
  mesh.renderOrder = 2; mesh.frustumCulled = false; parent.add(mesh);
  return Object.assign(S, { mesh });
}

/* The report in the site's own terms: each of the ten everyday thoughts on the home page belongs to one of the six areas
   (data.js AREAS[].everyday — a design grouping, not scoring). A thought takes its area's answers: mostly strengths, it has
   settled into a calm ring (the hero's Reflect); mostly growth, it is still busy; its dots fill in as that area is answered. */
export function topicStates(values, topics) {
  const K = window.KYM, area = {}; K.AREAS.forEach((A, a) => A.everyday.forEach(l => (area[l] = a)));
  return topics.map(tp => {
    const a = area[tp.label]; let n = 0, s = 0, so = 0, g = 0;
    if (a != null) for (let j = 0; j < 6; j++) { const i = a * 6 + j, v = values[i], c = v == null ? null : K.classify(i, v); n += v != null; s += c === 'strength'; so += c === 'sometimes'; g += c === 'grow'; }
    return { area: a, on: n / 6, settle: n ? 0.9 * (s + 0.4 * so) / n : 0, busy: n ? 0.15 + 0.85 * g / n : 0.5 };
  });
}
