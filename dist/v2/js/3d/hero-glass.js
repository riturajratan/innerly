/* Hero · "Glass" (3D). The same person as clear glass, softly lit, turning very slowly. Inside, each of the ten thoughts is a fine loop
   circling its own place; the loops drift and tangle like a busy mind. Pick a thought: its thread from the name lights up, its loop takes
   its colour and the others step back. Notice brightens the loop; Reflect slowly unwinds it into a calm, open circle.
   Glass is faked on purpose (fresnel edges + a soft studio reflection), so it sits on the page's own paper instead of a black box. */
import * as THREE from '../../vendor/three/three.module.js';
THREE.ColorManagement.enabled = false; // our shaders write colours straight out, so keep the brand's hex values as they are
import * as H from './head3d.js';
import { RIBBON_VS, RIBBON_FS_AA, ribbonGeometry, writeRibbon } from './ribbon.js';
import { makeThreads, labelPoint, frame as fitView, HOME, AMP } from './threads.js';
import { gaze } from './gaze.js';

const DX = 0.7;

export function create(canvas, o = {}) {
  const topics = (o.topics || []).filter(t => HOME[t.id]);
  const INK = new THREE.Color(o.ink || '#1E1A17');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), FOV = 20, camera = new THREE.PerspectiveCamera(FOV, 1.6, 1, 200);
  camera.position.set(0, 0, 5 / Math.tan(FOV * Math.PI / 360)); camera.lookAt(0, 0, 0);
  const uRes = { value: new THREE.Vector2(1600, 1000) }, dprU = { value: 2 }, uAlpha = { value: o.startHidden ? 0 : 1 }, uT = { value: 0 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turn = new THREE.Group(); turn.position.set(H.PIVOT[0] + DX, H.PIVOT[1], H.PIVOT[2]); scene.add(turn);
  const head = new THREE.Group(); head.position.set(-H.PIVOT[0], -H.PIVOT[1], -H.PIVOT[2]); turn.add(head);
  const yBotW = H.toWorld([0, H.Y_BOT, 0])[1];

  /* glass: inner surface first, then the outer surface; both only edges and reflections, so the page shows through */
  const M = H.mesh(230, 160), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(M.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M.nrm, 3)); g.setIndex(new THREE.BufferAttribute(M.idx, 1));
  const glassMat = (back) => new THREE.ShaderMaterial({
    uniforms: { uAlpha, uYBot: { value: yBotW }, uBack: { value: back ? 1 : 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uAlpha; uniform float uYBot; uniform float uBack; varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        vec3 n = normalize(vN) * (uBack > 0.5 ? -1.0 : 1.0), v = normalize(vV);
        float fr = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 4.0);
        vec3 r = reflect(-v, n);
        float box = smoothstep(0.35, 0.9, r.y) * smoothstep(0.9, 0.2, abs(r.x + 0.25));                          // a soft light above
        float strip = exp(-pow((r.x + 0.62) / 0.09, 2.0)) * smoothstep(-0.4, 0.4, r.y);                            // a tall window on the left
        float side = exp(-pow((r.x - 0.78) / 0.07, 2.0)) * smoothstep(-0.6, 0.2, r.y) * 0.6;                       // a thin rim light on the right
        float hi = clamp(box * 0.55 + strip * 0.8 + side, 0.0, 1.0);
        vec3 edge = vec3(0.5, 0.55, 0.63);
        float aEdge = fr * (uBack > 0.5 ? 0.1 : 0.26), aHi = hi * (uBack > 0.5 ? 0.18 : 0.7), aBase = 0.018;
        vec3 col = (edge * aEdge + vec3(1.0) * aHi + vec3(0.95, 0.97, 1.0) * aBase) / max(aEdge + aHi + aBase, 1e-3);
        float a = clamp(aEdge + aHi + aBase, 0.0, 1.0) * uAlpha * smoothstep(uYBot + 0.2, uYBot + 2.4, vY);
        gl_FragColor = vec4(col * a, a);
      }`,
    transparent: true, premultipliedAlpha: true, depthWrite: false, side: back ? THREE.BackSide : THREE.FrontSide,
  });
  // an invisible depth-only copy of the head, so the ink outline below shows only round the silhouette, never across the glass
  const depthOnly = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
  depthOnly.renderOrder = -1; head.add(depthOnly);
  const innerMat = glassMat(true); innerMat.depthTest = false;
  const inner = new THREE.Mesh(g, innerMat); inner.renderOrder = 1; head.add(inner);
  const outer = new THREE.Mesh(g, glassMat(false)); outer.renderOrder = 3; head.add(outer);

  /* the thoughts inside: one loop per topic around its home, drifting; busy topics tangle more */
  const TH = makeThreads(scene, { topics, ink: INK, uRes, dprU, uAlpha, renderOrder: 4, insideAlpha: [0.18, 0.5] }), home = TH.home;
  const LP = 420, loops = topics.map(() => ({ pts: Array.from({ length: LP }, () => [0, 0, 0]), closed: true, attrs: { col: Array.from({ length: LP }, () => [0, 0, 0]), al: new Array(LP).fill(0), hw: new Array(LP).fill(1) } }));
  const gl = ribbonGeometry(loops, { col: 3, al: 1, hw: 1 });
  const loopMesh = new THREE.Mesh(gl, new THREE.ShaderMaterial({
    uniforms: { uRes, uWidth: { value: 0 }, uDpr: dprU, uAlpha },
    vertexShader: RIBBON_VS + `uniform float uDpr; attribute vec3 col; attribute float al; attribute float hw; varying vec3 vC; varying float vA;
      void main(){ vC = col; vA = al; gl_Position = ribbonClip(position, prev, next, hw * uDpr); }`,
    fragmentShader: RIBBON_FS_AA + `uniform float uAlpha; varying vec3 vC; varying float vA; void main(){ float a = vA * ribbonAA() * uAlpha; gl_FragColor = vec4(vC * a, a); }`,
    transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  }));
  loopMesh.renderOrder = 2; loopMesh.frustumCulled = false; head.add(loopMesh);
  // each thought is an orbit round its home: an ellipse that slowly turns as it goes round, so busy thoughts trace a tangle of
  // overlapping turns (overthinking, stress) and calm ones a single clean loop (rest). Reflect opens the orbit into one quiet circle.
  const ORB = topics.map((tp, i) => ({ turns: AMP[tp.id] >= 12 ? 4 : AMP[tp.id] >= 9 ? 3 : AMP[tp.id] >= 7 ? 2 : 1, tilt: [0.5, -0.4, 0.9, -0.8, 0.2, 1.1, -0.2, 0.7, -0.6, 0.35][i % 10], spin: [0.3, -0.5, 1.2, 2.1, -1.0, 0.8, 2.6, -2.2, 1.7, 0.1][i % 10], R: 0.5 + 0.12 * (AMP[tp.id] / 15) }));
  function updateLoops(t, sel, calm, notice) {
    const anySel = Object.values(sel).some(v => v > 0.5);
    topics.forEach((tp, i) => {
      const s = sel[tp.id], c0 = home[tp.id], O = ORB[i], fg = new THREE.Color(tp.fg), L = loops[i], settle = calm * s;
      const ecc = 0.42 + 0.58 * settle, R = O.R * (1 + 0.08 * settle), drift = t * (0.05 + 0.03 * O.turns) + O.spin;
      const ct = Math.cos(O.tilt), st = Math.sin(O.tilt), others = anySel ? 1 - s : 0;
      const a = (0.22 + 0.54 * s + 0.15 * notice * s) * (1 - 0.7 * others), mixc = 1; // its thought's colour, faint until chosen, like its thread
      for (let k = 0; k < LP; k++) {
        const u = k / LP * Math.PI * 2 * O.turns, prec = u / O.turns + drift; // the ellipse turns once over all its turns, so the orbit closes
        const ex = Math.cos(u) * R, ey = Math.sin(u) * R * ecc;
        const x = ex * Math.cos(prec) - ey * Math.sin(prec), y = ex * Math.sin(prec) + ey * Math.cos(prec), z = 0.12 * R * Math.sin(u * 0.5 + drift) * (1 - settle);
        L.pts[k][0] = c0.x + x; L.pts[k][1] = c0.y + y * ct - z * st; L.pts[k][2] = c0.z + y * st + z * ct;
        const cc = L.attrs.col[k]; cc[0] = INK.r + (fg.r - INK.r) * mixc; cc[1] = INK.g + (fg.g - INK.g) * mixc; cc[2] = INK.b + (fg.b - INK.b) * mixc;
        L.attrs.al[k] = a; L.attrs.hw[k] = 0.45 + 0.35 * s + 0.3 * notice * s;
      }
    });
    writeRibbon(gl, loops);
  }

  /* a faint ink outline keeps the person readable on very light paper */
  const outline = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uAlpha, uRes, uDpr: dprU, uInk: { value: INK }, uYBot: { value: yBotW } },
    vertexShader: `uniform vec2 uRes; uniform float uDpr; varying float vY;
      void main(){ vY = position.y; mat4 m = projectionMatrix * modelViewMatrix; vec4 c = m * vec4(position, 1.0); vec4 e = m * vec4(position + normal * 0.02, 1.0);
        vec2 d = e.xy / e.w - c.xy / c.w; vec2 asp = vec2(uRes.x / uRes.y, 1.0); d *= asp; d = length(d) > 1e-6 ? normalize(d) : vec2(0.0); d /= asp;
        c.xy += d * 0.9 * uDpr * 2.0 / uRes.y * c.w; gl_Position = c; }`,
    fragmentShader: `uniform float uAlpha; uniform vec3 uInk; uniform float uYBot; varying float vY;
      void main(){ float a = 0.42 * uAlpha * smoothstep(uYBot + 0.2, uYBot + 2.2, vY); gl_FragColor = vec4(uInk * a, a); }`,
    side: THREE.BackSide, transparent: true, premultipliedAlpha: true, depthWrite: false,
  }));
  outline.renderOrder = 0; head.add(outline);

  let topic = null, phase = 'pattern', running = false, visible = true, raf = 0, last = 0, t = 0, threadIn = o.startHidden ? 0 : 1, showT = uAlpha.value;
  let threadOut = 1, threadOutT = 1; // 0: the threads are withdrawn into the head (their names are elsewhere on the page)
  const sel = {}; topics.forEach(tp => (sel[tp.id] = 0));
  let calm = 0, notice = 0;
  const glance = gaze(canvas, camera, turn); // a few degrees toward the cursor, no more
  function frame(now) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; t += dt; uT.value = t;
    uAlpha.value += (showT - uAlpha.value) * Math.min(1, dt * 2.2);
    if (uAlpha.value > 0.6) threadIn = Math.min(1, threadIn + dt * 0.6);
    threadOut += Math.sign(threadOutT - threadOut) * Math.min(Math.abs(threadOutT - threadOut), dt * 1.4);
    topics.forEach(tp => { sel[tp.id] += ((tp.id === topic ? 1 : 0) - sel[tp.id]) * Math.min(1, dt * 2.2); });
    calm += ((phase === 'reflect' ? 1 : 0) - calm) * Math.min(1, dt * 0.8);
    notice += ((phase === 'notice' ? 1 : 0) - notice) * Math.min(1, dt * 1.6);
    const [gy, gp] = glance(dt);
    // nearly side on: the head has no eyes or ears, so turned toward us it reads as an egg; from the side its outline is the brand's profile
    turn.rotation.set(0.06 + 0.02 * Math.sin(t * 0.11), -0.15 + 0.05 * Math.sin(t * 0.14) + gy, gp);
    updateLoops(t, sel, calm, notice); TH.update(t, head, sel, calm, threadIn, threadOut);
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }
  const paused = () => document.documentElement.classList.contains('motion-paused') || document.documentElement.classList.contains('still');
  function still() { threadIn = 1; threadOut = threadOutT; uAlpha.value = showT; topics.forEach(tp => (sel[tp.id] = tp.id === topic ? 1 : 0)); calm = phase === 'reflect' ? 1 : 0; notice = phase === 'notice' ? 1 : 0; last = 0; frame(performance.now()); }
  function start() { if (running || !visible || document.hidden) return; if (reduce || paused()) { still(); return; } running = true; last = 0; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function resize() {
    const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500, d = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(d); renderer.setSize(w, h, false); uRes.value.set(w * d, h * d); dprU.value = d;
    fitView(camera, w, h, FOV, 610 + DX * 100); if (!running) still(); o.onLayout && o.onLayout();
  }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  addEventListener('kym:motion', () => { if (paused()) { stop(); still(); } else start(); });
  const api = {
    setTopic(id) { topic = id || null; if (!running) still(); }, setOption() {},
    setPhase(p) { phase = p || 'pattern'; if (!running) still(); },
    show(on = true) { showT = on ? 1 : 0; if (!running) still(); },
    threads(on = true) { threadOutT = on ? 1 : 0; if (!running) still(); },
    start, stop, resize, draw: () => still(), labelPoint: id => labelPoint(canvas, id), get topic() { return topic; },
  };
  resize(); start();
  return api;
}
