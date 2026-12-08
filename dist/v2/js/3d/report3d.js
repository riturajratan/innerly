/* Report shape, 3D concepts (lab only). Each is an object, not a chart: what it is made of and how it behaves carries the meaning;
   the exact counts stay in the report text. All three take the same 36 answers (6 areas × 6; KYM.classify → strength | sometimes |
   grow; null = not answered yet) and grow while you answer.
     vessel  · a coil-built pot: one coil of clay per answer. Strengths are glazed in the area's colour, sometimes is a thin glaze,
               growth stays raw clay (not yet glazed). The pot rises as you answer.
     orbits  · the hero's language: six rings (areas) round one centre. A strength is a calm, clean arc; growth is an arc still coiled,
               turning; sometimes is a gentle wave. All strengths make a perfect sphere of rings.
     cairn   · six stones balanced one on another, one per area, placed as you finish it. Each stone's six layers are its answers:
               strengths are bright, polished bands, growth is rougher stone; stronger areas are larger stones.
   create(canvas, { values }) → { set(values), start, stop, resize } */
import * as THREE from '../../vendor/three/three.module.js';
THREE.ColorManagement.enabled = false; // our shaders write colours straight out, so keep the brand's hex values as they are
import { RIBBON_VS, RIBBON_FS_AA, ribbonGeometry, writeRibbon } from './ribbon.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => x * x * (3 - 2 * x);
const CAT = (values, i) => (values[i] == null ? null : window.KYM.classify(i, values[i]));
const GLAZE = ['#D6AA55', '#D2875E', '#D497A4', '#9A96D0', '#69ABC4', '#8FB777']; // the signature colours, softened into real glazes
const DEEPC = () => (window.Signature && window.Signature.DEEP) || ['#8A5A00', '#A63E14', '#A8325A', '#4F55B5', '#17708F', '#3B7420'];
const INK = new THREE.Color('#1E1A17');
const NOISE = /* glsl */`
  float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm3(vec3 x){ return 0.55 * vn3(x) + 0.3 * vn3(x * 2.03 + 7.1) + 0.15 * vn3(x * 4.1 + 3.3); }`;
// the same soft studio both glossy materials reflect: a broad light above-left and a tall window on the right
const STUDIO = /* glsl */`
  float studio(vec3 r){ float box = smoothstep(0.5, 0.95, dot(r, normalize(vec3(-0.45, 0.82, 0.35))));
    float strip = exp(-pow((r.x - 0.72) / 0.07, 2.0)) * smoothstep(-0.2, 0.45, r.y); return box * 0.75 + strip * 0.5; }`;

/* one canvas, one renderer: soft auto-turn, drag to turn, pauses off-screen and for reduced motion */
function stage(canvas, { fov = 24, dist = 8, pitch = 0.2, target = 0, spin = 0.18 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, target + Math.sin(pitch) * dist, Math.cos(pitch) * dist); camera.lookAt(0, target, 0);
  const pivot = new THREE.Group(); scene.add(pivot);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { renderer, scene, camera, pivot, t: 0, dt: 0, yaw: 0.5, uRes: { value: new THREE.Vector2(800, 800) }, dpr: { value: 2 }, onFrame: null, running: false };
  let vel = 0, drag = null, raf = 0, last = 0, visible = true;
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw: st.yaw, lx: e.clientX, lt: performance.now() }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; vel = 0; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(); st.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; vel = (e.clientX - drag.lx) * 0.01 / Math.max(0.008, (now - drag.lt) / 1000); drag.lx = e.clientX; drag.lt = now; if (!st.running) st.render(); });
  const up = () => { drag = null; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  st.render = () => { pivot.rotation.y = st.yaw; st.onFrame && st.onFrame(st.t, 0); renderer.render(scene, camera); };
  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; st.t += dt; st.dt = dt;
    if (!drag) { st.yaw += (spin + vel) * dt; vel *= Math.exp(-dt * 2.5); }
    pivot.rotation.y = st.yaw; st.onFrame && st.onFrame(st.t, dt); renderer.render(scene, camera);
    if (st.running) raf = requestAnimationFrame(frame);
  }
  st.start = () => { if (st.running || !visible) return; if (reduce) { st.render(); return; } st.running = true; last = 0; raf = requestAnimationFrame(frame); };
  st.stop = () => { st.running = false; cancelAnimationFrame(raf); };
  st.resize = () => { const w = canvas.clientWidth || 400, h = canvas.clientHeight || 400, d = Math.min(2, devicePixelRatio || 1); renderer.setPixelRatio(d); renderer.setSize(w, h, false); st.uRes.value.set(w * d, h * d); st.dpr.value = d; camera.aspect = w / h; camera.updateProjectionMatrix(); if (!st.running) st.render(); };
  new ResizeObserver(() => st.resize()).observe(canvas);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? st.start() : st.stop(); }).observe(canvas);
  return st;
}
/* a soft contact shadow on the paper under an object */
function shadow(r = 1, a = 0.16, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.6, r * 2.6), new THREE.ShaderMaterial({
    uniforms: { uA: { value: a } }, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: `varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uA; varying vec2 vU; void main(){ float d = length(vU); float a = uA * (exp(-d * d * 7.0) * 0.8 + exp(-d * d * 2.2) * 0.35); gl_FragColor = vec4(vec3(0.118, 0.102, 0.09) * a, a); }`,
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = -1; return m;
}

/* ───────────────────────── Vessel ───────────────────────── */
export function vessel(canvas, o = {}) {
  const H = 2.3, N = 36, st = stage(canvas, { fov: 22, dist: 9.2, pitch: 0.2, target: H * 0.47, spin: 0.22 });
  // the jar's outline from foot to lip (radius by height 0…1), before the answers shape it
  const TPL = [[0, 0.42], [0.03, 0.5], [0.16, 0.66], [0.34, 0.8], [0.52, 0.78], [0.68, 0.64], [0.8, 0.47], [0.89, 0.38], [0.95, 0.39], [1, 0.45]];
  const tpl = u => { u = clamp(u); let k = 0; while (k < TPL.length - 2 && TPL[k + 1][0] < u) k++;
    const p0 = TPL[Math.max(0, k - 1)], p1 = TPL[k], p2 = TPL[k + 1], p3 = TPL[Math.min(TPL.length - 1, k + 2)], s = (u - p1[0]) / (p2[0] - p1[0]);
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * (p2[0] - p1[0]);
    const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * p1[1] + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * p2[1] + (s3 - s2) * m2; };
  const SEG = 160, NO = 300, NI = 200, NL = 8, NP = 2 + NO + NL + NI + 1; // profile points: bottom centre, foot, outer wall, lip, inner wall, floor centre
  const pos = new Float32Array(NP * (SEG + 1) * 3), nrm = new Float32Array(NP * (SEG + 1) * 3), side = new Float32Array(NP * (SEG + 1)), idx = [];
  for (let k = 0; k < NP - 1; k++) for (let j = 0; j < SEG; j++) { const a = k * (SEG + 1) + j, b = a + 1, c = a + SEG + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('side', new THREE.BufferAttribute(side, 1)); g.setIndex(idx);
  const uS = { value: new Array(6).fill(0) }, uSo = { value: new Array(6).fill(0) }, uTop = { value: 6 }, uGl = { value: GLAZE.map(h => new THREE.Color(h)) }, uH = { value: H };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uS, uSo, uTop, uGl, uH }, side: THREE.DoubleSide,
    vertexShader: `attribute float side; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vSide;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position; vSide = side; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: NOISE + STUDIO + `uniform float uS[6]; uniform float uSo[6]; uniform float uTop; uniform vec3 uGl[6]; uniform float uH; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vSide;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV); if (!gl_FrontFacing) n = -n;
        float cu = clamp(vP.y / uH * 36.0, 0.0, 35.999), f = fract(cu), ang = atan(vP.z, vP.x);
        // each area's six coils were dipped from the top: the glaze reaches as far down as that area has strengths, a thinner glaze
        // as far again for its sometimes answers, and runs on in a few drips. Below it the clay stays raw.
        float bu = clamp(vP.y / uH * 6.0, 0.0, 5.999), ab = floor(bu), b = fract(bu); int ai = int(ab);
        float d = clamp(uTop - ab, 0.0, 1.0) - b;
        float drip = 0.05 + 0.2 * pow(vn3(vec3(ang * 4.0 + ab * 2.3, ab * 1.7, 0.5)), 3.0), edge = 0.022 * (vn3(vec3(ang * 13.0, ab * 5.0, 1.0)) - 0.5);
        float s1 = uS[ai], s2 = uSo[ai];
        float gS = s1 > 0.005 ? 1.0 - smoothstep(-0.004, 0.004, d - s1 - drip * min(1.0, s1 * 4.0) - edge) : 0.0;
        // sometimes answers: the glaze thins out below the dip line, fading into the clay rather than stopping
        float gT = s2 > s1 + 0.005 ? 1.0 - smoothstep(s1 - 0.02, s2 + 0.04 + drip * 0.4, d - edge) : 0.0;
        float gl = max(gS, 0.55 * gT); vec3 gc = uGl[ai];
        if (vSide > 1.5) gl = 0.0;                                             // the inside stays bare clay
        float ridge = 0.5 - 0.5 * cos(6.2832 * f);
        vec3 clay = vec3(0.885, 0.83, 0.755) * (0.95 + 0.08 * fbm3(vP * 3.0));
        clay = mix(clay, vec3(0.55, 0.47, 0.39), step(0.978, h31(floor(vP * 150.0))) * 0.55);     // iron speckles in the clay
        vec3 glaze = gc * (0.9 + 0.1 * fbm3(vP * 5.0)) * (1.0 - 0.1 * smoothstep(0.0, 0.05, d) * (1.0 - smoothstep(0.05, 0.25, d)));  // a touch deeper where it pooled at the dip line
        vec3 base = mix(clay, glaze, gl);
        vec3 L = normalize(vec3(-0.55, 0.72, 0.45));
        float w = clamp(dot(n, L) * 0.55 + 0.45, 0.0, 1.0);
        float foot = 0.78 + 0.22 * smoothstep(0.0, 0.5, vP.y);                    // a little darker towards the foot, where it meets the table
        vec3 col = base * (0.36 + 0.72 * w * w) * mix(1.0, 0.86 + 0.14 * ridge, 1.0 - gl) * foot + base * vec3(0.05, 0.04, 0.03) * max(-n.y, 0.0);
        if (vSide > 1.5) col *= 0.66 + 0.3 * smoothstep(0.0, uH * 0.9, vP.y);
        vec3 r = reflect(-v, n); float fr = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
        col += gl * (studio(r) * 0.3 + fr * 0.1);
        col += (1.0 - gl) * fr * 0.04;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const pot = new THREE.Mesh(g, mat); st.pivot.add(pot); st.scene.add(shadow(0.75, 0.2, 0.001));
  let cur = { top: 0, full: new Array(6).fill(1), gs: new Array(6).fill(0), gso: new Array(6).fill(0), rough: new Array(N).fill(1) }, tgt = null;
  function targets(values) {
    let top = 0; for (let i = 0; i < N; i++) if (values[i] != null) top = i + 1;
    const full = [], gs = [], gso = [], rough = [];
    for (let a = 0; a < 6; a++) {
      let s = 0, so = 0; for (let j = 0; j < 6; j++) { const c = CAT(values, a * 6 + j); s += c === 'strength'; so += c === 'sometimes'; }
      full.push(0.93 + 0.14 * (s + 0.5 * so) / 6); gs.push(s / 6); gso.push((s + so) / 6);
      const bt = clamp(top / 6 - a); for (let j = 0; j < 6; j++) { const dc = bt - (j + 0.5) / 6; rough.push(dc < 0 ? 1 : dc < s / 6 ? 0 : dc < (s + so) / 6 ? 0.35 : 1); }
    }
    return { top: Math.max(0.35, top), full, gs, gso, rough };
  }
  function build() {
    const top = cur.top / N, ytop = top * H;
    const fullAt = u => { let s = 0, w = 0; for (let a = 0; a < 6; a++) { const d = (u - (a + 0.5) / 6) / 0.12, k = Math.exp(-d * d); s += cur.full[a] * k; w += k; } return s / w; };
    const rOut = u => { const cu = clamp(u * N, 0, N - 0.001), c = Math.floor(cu), f = cu - c; return tpl(u) * fullAt(u) + 0.009 * cur.rough[c] * (0.5 - 0.5 * Math.cos(2 * Math.PI * f)) * (u > 0.004 ? 1 : 0); };
    const P = []; // [r, y, side]
    P.push([0, 0, 3]); P.push([rOut(0) - 0.02, 0, 3]);
    for (let k = 0; k < NO; k++) { const u = top * k / (NO - 1); P.push([rOut(u), u * H, 0]); }
    const T = 0.05, rt = rOut(top);
    for (let k = 1; k <= NL; k++) { const s = k / (NL + 1), a = Math.PI * s; P.push([rt - T / 2 + (T / 2) * Math.cos(a), ytop + (T * 0.45) * Math.sin(a), 1]); }
    const fl = Math.min(0.08, ytop * 0.3);
    for (let k = 0; k < NI; k++) { const y = ytop + (fl - ytop) * k / (NI - 1), u = y / H; P.push([Math.max(0.02, tpl(u) * fullAt(u) - T), y, 2]); }
    P.push([0, fl, 2]);
    for (let k = 0; k < NP; k++) {
      const p = P[k], a = P[Math.max(0, k - 1)], b = P[Math.min(NP - 1, k + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = ty, ny = -tx;
      for (let j = 0; j <= SEG; j++) { const th = j / SEG * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), q = (k * (SEG + 1) + j) * 3;
        pos[q] = p[0] * cs; pos[q + 1] = p[1]; pos[q + 2] = p[0] * sn; nrm[q] = nx * cs; nrm[q + 1] = ny; nrm[q + 2] = nx * sn; side[k * (SEG + 1) + j] = p[2]; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.side.needsUpdate = true; g.computeBoundingSphere();
  }
  st.onFrame = (t, dt) => {
    if (!tgt) return; const k = dt ? Math.min(1, dt * 3.2) : 1; let moving = false;
    const step = (a, b) => { const d = b - a; if (Math.abs(d) > 1e-4) moving = true; return a + d * k; };
    cur.top = step(cur.top, tgt.top); uTop.value = cur.top / 6;
    for (let a = 0; a < 6; a++) { cur.full[a] = step(cur.full[a], tgt.full[a]); cur.gs[a] = step(cur.gs[a], tgt.gs[a]); cur.gso[a] = step(cur.gso[a], tgt.gso[a]); uS.value[a] = cur.gs[a]; uSo.value[a] = cur.gso[a]; }
    for (let i = 0; i < N; i++) cur.rough[i] = step(cur.rough[i], tgt.rough[i]);
    if (moving || !dt) build();
  };
  const api = { set(values, instant) { tgt = targets(values); if (instant) { cur = JSON.parse(JSON.stringify(tgt)); } if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); build(); st.resize(); st.start();
  return api;
}

/* ───────────────────────── Orbits ───────────────────────── */
export function orbits(canvas, o = {}) {
  const st = stage(canvas, { fov: 24, dist: 8.4, pitch: 0.3, target: 0, spin: 0.12 });
  // six nested rings of ink dots round one small point (you), each leaning its own way. Every dot belongs to one answer's arc.
  // A strength's dots sit neatly on the ring; sometimes, a little loose; growth, still swirling round the ring like the hero's busy thoughts.
  const RA = [0.6, 0.82, 1.04, 1.26, 1.48, 1.7], PER = 4200;
  const AX = RA.map((_, a) => new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.55 + 0.16 * a).applyAxisAngle(new THREE.Vector3(0, 1, 0), a * 1.07).normalize());
  const n = 6 * PER, pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4), meta = new Float32Array(n * 2); let seed = 5; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const a = Math.floor(i / PER), k = i % PER; meta[i * 2] = a; meta[i * 2 + 1] = a * 6 + Math.floor(k / (PER / 6)); rnd.set([rand(), rand(), rand(), rand()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4)); g.setAttribute('meta', new THREE.BufferAttribute(meta, 2));
  const frame = nv => { const e1 = new THREE.Vector3(1, 0, 0); if (Math.abs(nv.x) > 0.9) e1.set(0, 0, 1); e1.sub(nv.clone().multiplyScalar(nv.dot(e1))).normalize(); return [e1, new THREE.Vector3().crossVectors(nv, e1)]; };
  const uE1 = { value: AX.map(v => frame(v)[0]) }, uE2 = { value: AX.map(v => frame(v)[1]) }, uNv = { value: AX }, uR = { value: RA };
  const uState = { value: Array.from({ length: 36 }, () => new THREE.Vector4(0, 0, 0, 0)) }; // per answer: strength, sometimes, growth, answered
  const uDeep = { value: DEEPC().map(h => new THREE.Color(h)) }, uSoft = { value: GLAZE.map(h => new THREE.Color(h)) }, uT = { value: 0 };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uE1, uE2, uNv, uR, uState, uDeep, uSoft, uT, uDpr: st.dpr, uInk: { value: INK } },
    vertexShader: `uniform vec3 uE1[6]; uniform vec3 uE2[6]; uniform vec3 uNv[6]; uniform float uR[6]; uniform vec4 uState[36]; uniform vec3 uDeep[6]; uniform vec3 uSoft[6]; uniform float uT; uniform float uDpr; uniform vec3 uInk;
      attribute vec4 rnd; attribute vec2 meta; varying float vA; varying vec3 vC;
      void main(){
        int a = int(meta.x + 0.5), q = int(meta.y + 0.5); vec4 S = uState[q];
        float k = mod(meta.y, 6.0), s = rnd.x;                                     // where along its answer's arc
        float ph = (k + s) / 6.0 * 6.2832 + uT * 0.04 * (1.0 + float(a) * 0.15);    // the whole ring turns slowly
        vec3 rad = uE1[a] * cos(ph) + uE2[a] * sin(ph), nv = uNv[a];
        float env = pow(sin(3.1416 * s), 0.6);                                     // arcs meet cleanly at their ends
        // growth: the dots run round the ring's core in a loose tube; sometimes: a slight scatter; strength: on the line
        float tube = (S.z * 0.11 * (0.4 + 0.6 * rnd.y) + S.y * 0.028 * rnd.y + S.x * 0.006 * rnd.y) * env;
        float sw = rnd.z * 6.2832 + uT * (0.9 + 0.8 * rnd.w) * S.z;
        vec3 p = rad * (uR[a] + tube * cos(sw)) + nv * tube * sin(sw);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float zc = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
        float near = smoothstep(-1.9, 1.9, mv.z - zc);
        vC = mix(uDeep[a], uSoft[a], S.z * 0.6 + S.y * 0.35);
        float shown = S.w, ghost = (1.0 - S.w) * 0.12 * step(0.7, rnd.w);           // unanswered arcs: a faint dotted guide
        vA = (shown * (0.5 + 0.38 * S.x + 0.15 * S.y + 0.1 * S.z) + ghost) * (0.35 + 0.65 * near);
        if (ghost > 0.0 && shown < 0.01) vC = uInk;
        gl_PointSize = (0.9 + 0.7 * rnd.y + 0.5 * S.x) * uDpr * (0.8 + 0.35 * near);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = vA * (1.0 - smoothstep(0.3, 0.5, d)); if (a < 0.004) discard; gl_FragColor = vec4(vC * a, a); }`,
    transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
  }));
  pts.frustumCulled = false; st.pivot.add(pts);
  const you = new THREE.Mesh(new THREE.CircleGeometry(0.04, 40), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.85, depthTest: false }));
  you.renderOrder = 2; st.scene.add(you); you.onBeforeRender = () => you.quaternion.copy(st.camera.quaternion);
  let tgt = Array.from({ length: 36 }, () => [0, 0, 0, 0]);
  st.onFrame = (t, dt) => { uT.value = t; const k = dt ? Math.min(1, dt * 2.2) : 1; uState.value.forEach((v, i) => { const T = tgt[i]; v.set(v.x + (T[0] - v.x) * k, v.y + (T[1] - v.y) * k, v.z + (T[2] - v.z) * k, v.w + (T[3] - v.w) * k); }); };
  const api = { set(values, instant) { tgt = Array.from({ length: 36 }, (_, i) => { const c = CAT(values, i); return [c === 'strength' ? 1 : 0, c === 'sometimes' ? 1 : 0, c === 'grow' ? 1 : 0, values[i] != null ? 1 : 0]; }); if (instant) uState.value.forEach((v, i) => v.set(...tgt[i])); if (!st.running) st.render(); }, start: st.start, stop: st.stop, resize: st.resize };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}

/* ───────────────────────── Cairn ───────────────────────── */
export function cairn(canvas, o = {}) {
  const st = stage(canvas, { fov: 22, dist: 11.6, pitch: 0.16, target: 1.32, spin: 0.16 });
  st.scene.add(shadow(1.0, 0.24, 0.001));
  const MIN = ['#C9B48B', '#BD8C72', '#C9A0A6', '#9C99B6', '#8CA8B4', '#9AAD8A'].map(h => new THREE.Color(h)); // sandstone, terracotta, rose quartz, slate, blue-grey, serpentine
  const geo = new THREE.SphereGeometry(1, 128, 72);
  const stones = MIN.map((c, a) => {
    const uC = { value: new Array(6).fill(0) }; // per layer: 1 strength, 0.5 sometimes, 0 growth, -1 not yet
    const m = new THREE.Mesh(geo.clone(), new THREE.ShaderMaterial({
      uniforms: { uCol: { value: c }, uL: uC, uSeed: { value: a * 7.3 + 1.1 }, uA: { value: 0 } }, transparent: true,
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vO; void main(){ vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: NOISE + STUDIO + `uniform vec3 uCol; uniform float uL[6]; uniform float uSeed; uniform float uA; varying vec3 vN; varying vec3 vV; varying vec3 vO;
        void main(){
          vec3 n = normalize(vN), v = normalize(vV);
          vec3 q = vO / vec3(1.0, 0.42, 1.0);
          // six layers through the stone, gently bent like real strata
          float yl = clamp((q.y * 0.5 + 0.5) + 0.07 * (fbm3(vO * 1.6 + uSeed) - 0.5), 0.0, 0.999);
          int li = int(floor(yl * 6.0)); float L = uL[li], fl = fract(yl * 6.0);
          float known = step(-0.5, L), polish = known * clamp(L, 0.0, 1.0);
          vec3 base = uCol * (0.9 + 0.16 * fbm3(vO * 2.2 + uSeed));
          base = mix(base * 0.9, mix(base, vec3(0.97, 0.95, 0.92), 0.3), polish);              // strengths are lighter, finer stone
          base *= 1.0 - 0.07 * smoothstep(0.0, 0.05, fl) * smoothstep(0.1, 0.05, fl);          // a fine line between layers
          float grit = step(0.9 - 0.1 * (1.0 - polish) * known, h31(floor(vO * 140.0 + uSeed)));  // rougher stone shows more grit
          base = mix(base, base * 0.68, grit * (0.6 - 0.4 * polish));
          vec3 Ld = normalize(vec3(-0.5, 0.78, 0.42)); float w = clamp(dot(n, Ld) * 0.55 + 0.45, 0.0, 1.0);
          float under = smoothstep(0.0, -0.9, n.y) * 0.45;                                           // the stone below shades its underside
          vec3 col = base * (0.33 + 0.75 * w * w) * (1.0 - 0.35 * under);
          vec3 r = reflect(-v, n); col += polish * smoothstep(0.4, 1.0, dot(r, normalize(vec3(-0.45, 0.82, 0.35)))) * 0.16 + (1.0 - polish) * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0) * 0.05;
          gl_FragColor = vec4(col * uA, uA);
        }`,
    }));
    // a pebble: a flattened sphere with a little irregularity, different for every stone
    const P = m.geometry.attributes.position, Nn = m.geometry.attributes.normal, seed = a * 3.7 + 0.4;
    const nz = (x, y, z) => Math.sin(x * 1.9 + seed) * Math.sin(y * 2.3 + seed * 1.3) * Math.sin(z * 1.7 + seed * 0.7) + 0.5 * Math.sin(x * 3.7 - z * 2.9 + seed * 2.1);
    const f = (dx, dy, dz) => { const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; const pp = 2.7, k = Math.pow(Math.abs(dx) ** pp + Math.abs(dy) ** pp + Math.abs(dz) ** pp, 1 / pp), r = (1 + 0.07 * nz(dx, dy, dz) + 0.04 * dx * Math.sin(seed)) / k; return [dx * r, dy * r * (0.4 + 0.06 * Math.sin(seed * 2.3)) * (dy > 0 ? 1 : 0.82), dz * r * (0.84 + 0.08 * Math.cos(seed))]; };
    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), d = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      d.set(P.getX(i), P.getY(i), P.getZ(i)).normalize(); const p = f(d.x, d.y, d.z); P.setXYZ(i, p[0], p[1], p[2]);
      t1.set(-d.z, 0, d.x); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(d, t1);
      const e = 0.002, a1 = f(d.x + t1.x * e, d.y + t1.y * e, d.z + t1.z * e), b1 = f(d.x - t1.x * e, d.y - t1.y * e, d.z - t1.z * e), a2 = f(d.x + t2.x * e, d.y + t2.y * e, d.z + t2.z * e), b2 = f(d.x - t2.x * e, d.y - t2.y * e, d.z - t2.z * e);
      tmpA.set(a1[0] - b1[0], a1[1] - b1[1], a1[2] - b1[2]); tmpB.set(a2[0] - b2[0], a2[1] - b2[1], a2[2] - b2[2]); const nn = tmpA.cross(tmpB).normalize(); if (nn.dot(d) < 0) nn.negate(); Nn.setXYZ(i, nn.x, nn.y, nn.z);
    }
    P.needsUpdate = Nn.needsUpdate = true; m.geometry.computeBoundingSphere();
    st.pivot.add(m); return { m, uC, a };
  });
  // per stone: size from how strong the area is; placed once the area has answers; settles from just above
  let cur = MIN.map(() => ({ w: 0.8, on: 0, drop: 1 })), tgt = cur, layers = MIN.map(() => new Array(6).fill(-1));
  function place(t) {
    let y = 0;
    stones.forEach((S, a) => {
      const c = cur[a], w = c.w * (1.12 - 0.11 * a), h = w * 0.4, sway = 0.012 * Math.sin(t * 0.55 + a * 0.7) * (a / 5);
      const lift = ease(clamp(c.drop)) * 0.9;
      S.m.scale.set(w, w, w);
      S.m.position.set(Math.sin(a * 2.4 + 0.5) * 0.05 * w + sway * 3, y + h * 0.92 + lift, Math.cos(a * 1.7) * 0.04 * w);
      S.m.rotation.set(Math.sin(a * 1.3) * 0.07, a * 1.9, Math.sin(a * 2.1 + 0.3) * 0.08 + sway);
      S.m.material.uniforms.uA.value = clamp(c.on * 1.4 - c.drop * 0.4); S.m.visible = c.on > 0.01;
      S.uC.value = layers[a];
      y += c.on > 0.01 ? h * 1.7 * clamp(c.on * 1.2) : 0;
    });
  }
  st.onFrame = (t, dt) => { const k = dt ? Math.min(1, dt * 2.4) : 1; cur = cur.map((c, a) => ({ w: c.w + (tgt[a].w - c.w) * k, on: c.on + (tgt[a].on - c.on) * k, drop: c.drop + (tgt[a].drop - c.drop) * (dt ? Math.min(1, dt * 1.6) : 1) })); place(t); };
  const api = {
    set(values, instant) {
      tgt = MIN.map((_, a) => { let s = 0, so = 0, n = 0; for (let j = 0; j < 6; j++) { const i = a * 6 + j, c = CAT(values, i); n += values[i] != null; s += c === 'strength'; so += c === 'sometimes'; layers[a][j] = values[i] == null ? -1 : c === 'strength' ? 1 : c === 'sometimes' ? 0.5 : 0; }
        return { w: 0.62 + 0.42 * (s + 0.5 * so) / 6, on: n ? 1 : 0, drop: n ? 0 : 1 }; });
      if (instant) cur = tgt.map(x => ({ ...x }));
      if (!st.running) st.render();
    }, start: st.start, stop: st.stop, resize: st.resize,
  };
  api.set(o.values || [], true); st.resize(); st.start();
  return api;
}

export const REPORTS = { vessel, orbits, cairn };
export { stage, shadow, CAT, GLAZE, DEEPC };
