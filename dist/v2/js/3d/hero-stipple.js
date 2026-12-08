/* Hero · "Stipple" (3D). The site's person engraved in ink, the way a stipple portrait is made: more ink where the head turns away from
   the light, less where it is lit. The shading is worked out live, so as the head turns slowly the engraving re-draws itself. Each of
   the ten thoughts flows in from its name as a stream of dots and gathers in the head as a small swarm; busy thoughts swarm wide and
   fast, calm ones drift. Pick a thought: its stream and swarm take its colour, the rest step back. Notice quickens it; Reflect slows the
   swarm into one calm ring. A picture, not anatomy. Same API as the 2D heroes.
   Styles (o.style): classic (the first version) · fine (twice the dots, finer, thoughts light the head from inside) · lines (dotted
   contour engraving) · halftone (a printer's dot screen). */
import * as THREE from '../../vendor/three/three.module.js';
THREE.ColorManagement.enabled = false; // our shaders write colours straight out, so keep the brand's hex values as they are
import * as H from './head3d.js';
import { labelPoint, frame as fitView, HOME, LEFT, RIGHT, AMP, homes } from './threads.js';
import { DOT_FS, makeSkin, makeSwarms, topicStates } from './stipple.js';
import { gaze } from './gaze.js';

const DX = 0.7;
const NT = 10;

export function create(canvas, o = {}) {
  const topics = (o.topics || []).filter(t => HOME[t.id]).slice(0, NT), style = o.style || 'classic';
  const INK = new THREE.Color(o.ink || '#1E1A17');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), FOV = 20, camera = new THREE.PerspectiveCamera(FOV, 1.6, 1, 200);
  camera.position.set(0, 0, 5 / Math.tan(FOV * Math.PI / 360)); camera.lookAt(0, 0, 0);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turn = new THREE.Group(); turn.position.set(H.PIVOT[0] + DX, H.PIVOT[1], H.PIVOT[2]); scene.add(turn);
  const head = new THREE.Group(); head.position.set(-H.PIVOT[0], -H.PIVOT[1], -H.PIVOT[2]); turn.add(head);
  const U = { uT: { value: 0 }, uAlpha: { value: o.startHidden ? 0 : 1 }, uDpr: { value: 2 }, uInk: { value: INK }, uReveal: { value: o.startHidden ? 0 : 1.2 } };
  const home = homes(topics);
  const colors = Array.from({ length: NT }, (_, i) => new THREE.Color(topics[i] ? topics[i].fg : '#000'));

  /* 1 · the engraved head, lit from inside by the thoughts (except in the classic style) */
  const glow = { n: NT, P: { value: Array.from({ length: NT }, (_, i) => (topics[i] ? home[topics[i].id].clone() : new THREE.Vector3(99, 99, 99))) }, S: { value: new Array(NT).fill(0) }, C: { value: colors } };
  makeSkin(head, U, { style, glow });

  /* 2 · the thoughts inside: a swarm of dots round each topic's place */
  const SW = makeSwarms(head, U, { n: NT, PER: style === 'classic' ? 300 : 380 });
  topics.forEach((tp, i) => { const a = AMP[tp.id] / 15; SW.uHome.value[i].copy(home[tp.id]); SW.uAmp.value[i] = a; SW.uR.value[i] = 0.24 + 0.3 * a; SW.uCol.value[i].copy(colors[i]); });
  for (let i = topics.length; i < NT; i++) SW.uOn.value[i] = 0;
  const { uSel, uAmp, uNotice, uAny, uIn } = SW, uCol = SW.uCol, uCalm = { value: 0 };
  uIn.value = o.startHidden ? 0 : 1;
  const uOut = { value: 1 }; let outT = 1; // 0: the threads are withdrawn into the head (their names are elsewhere on the page)

  /* 3 · the streams: dots flowing from each name, along a soft curve, into the head */
  const SPER = 560, uB = { value: Array.from({ length: NT * 4 }, () => new THREE.Vector3()) };
  {
    const n = topics.length * SPER, tid = new Float32Array(n), rnd = new Float32Array(n * 4); let seed = 23; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { tid[i] = Math.floor(i / SPER); rnd.set([rand(), rand(), rand(), rand()], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('tid', new THREE.BufferAttribute(tid, 1)); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4));
    const stream = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: Object.assign({ uB, uSel, uAmp, uCol, uCalm, uNotice, uAny, uIn, uOut }, U),
      vertexShader: `uniform float uT; uniform float uAlpha; uniform float uDpr; uniform vec3 uInk; uniform vec3 uB[${NT * 4}]; uniform float uSel[${NT}]; uniform float uAmp[${NT}]; uniform vec3 uCol[${NT}];
        uniform float uCalm; uniform float uNotice; uniform float uAny; uniform float uIn; uniform float uOut;
        attribute float tid; attribute vec4 rnd; varying float vA; varying vec3 vC;
        vec3 bz(vec3 a, vec3 b, vec3 c, vec3 d, float u){ float v = 1.0 - u; return a*v*v*v + b*3.0*v*v*u + c*3.0*v*u*u + d*u*u*u; }
        vec3 bzd(vec3 a, vec3 b, vec3 c, vec3 d, float u){ float v = 1.0 - u; return (b - a)*3.0*v*v + (c - b)*6.0*v*u + (d - c)*3.0*u*u; }
        void main(){
          int i = int(tid + 0.5); float s = uSel[i], amp = uAmp[i];
          vec3 a = uB[i*4], b = uB[i*4+1], c = uB[i*4+2], d = uB[i*4+3];
          float speed = (0.045 + 0.02 * amp) * (0.8 + 0.4 * rnd.w) * (1.0 + 0.9 * uNotice * s) * (1.0 - 0.6 * uCalm * s);
          float u = fract(rnd.x + uT * speed);
          vec3 p = bz(a, b, c, d, u), tg = bzd(a, b, c, d, u); vec2 nn = normalize(vec2(-tg.y, tg.x) + 1e-6);
          float sp = pow(sin(3.1416 * min(1.0, u * 1.05)), 0.85);
          float wav = amp * 0.15 * (1.0 - uCalm * s) * (1.0 - 0.6 * uCalm) * sin(u * 26.0 - uT * (0.55 + amp * 0.5) + rnd.z * 2.0);
          float lane = (rnd.y - 0.5) * (0.12 + 0.05 * amp);
          p.xy += nn * sp * (lane + wav);
          float ends = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.86, 1.0, u));
          float others = uAny * (1.0 - s);
          vA = (0.3 + 0.6 * s) * (1.0 - 0.6 * others) * ends * uAlpha * clamp(uIn * 1.6 - u * 0.6, 0.0, 1.0) * clamp(uOut * 1.6 - (1.0 - u) * 0.6, 0.0, 1.0);
          vC = uCol[i]; // every stream in its thought's colour, faint until chosen
          gl_PointSize = (1.05 + 0.6 * rnd.z + 0.45 * s) * uDpr;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: DOT_FS, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
    }));
    stream.renderOrder = 3; stream.frustumCulled = false; scene.add(stream);
  }
  // the four control points of each stream: from the name, out sideways, then into the topic's place in the (turning) head
  const P0 = new THREE.Vector3(), P3 = new THREE.Vector3();
  function curves() {
    head.updateMatrixWorld(true);
    topics.forEach((tp, i) => {
      const Lp = LEFT[tp.id] || RIGHT[tp.id], lw = H.toWorld([Lp[0], Lp[1], 0]), dirX = LEFT[tp.id] ? 1 : -1;
      P0.set(lw[0], lw[1], 0); P3.copy(home[tp.id]).applyMatrix4(head.matrixWorld);
      uB.value[i * 4].copy(P0);
      uB.value[i * 4 + 1].set(P0.x + dirX * 1.5, P0.y + (P3.y - P0.y) * 0.15, 0.5);
      uB.value[i * 4 + 2].set(P3.x - dirX * 1.2 + (P0.x - P3.x) * 0.12, P3.y + (P0.y - P3.y) * 0.25 + 0.25, P3.z + 0.6);
      uB.value[i * 4 + 3].copy(P3);
    });
  }

  // Reflect settles only the picked thought; the picked thought lights the head most
  // report mode (o.report): no picking; every thought shows your state (see topicStates)
  let rep = null;
  function settle() {
    if (rep) { rep.forEach((T, i) => { const k = 0.06; SW.uOn.value[i] += (T.on - SW.uOn.value[i]) * k; SW.uSet.value[i] += (T.settle - SW.uSet.value[i]) * k; uAmp.value[i] += (T.busy - uAmp.value[i]) * k; uSel.value[i] = 0.2 + 0.6 * SW.uOn.value[i]; glow.S.value[i] = 0.1 + 0.6 * SW.uOn.value[i]; }); uAny.value = 0; return; }
    topics.forEach((tp, i) => { SW.uSet.value[i] = uCalm.value * uSel.value[i]; glow.S.value[i] = 0.14 + 0.86 * uSel.value[i]; });
  }
  let topic = null, phase = 'pattern', running = false, visible = true, raf = 0, last = 0, t = 0, showT = U.uAlpha.value;
  const glance = gaze(canvas, camera, turn); let g = [0, 0]; // a few degrees toward the cursor, no more
  function pose() { turn.rotation.set(0.2 + 0.025 * Math.sin(t * 0.11), -0.55 + 0.16 * Math.sin(t * 0.12) + g[0], g[1]); curves(); }
  function frame(now) {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; t += dt; U.uT.value = t;
    U.uAlpha.value += (showT - U.uAlpha.value) * Math.min(1, dt * 2.2);
    if (showT > 0.5) U.uReveal.value = Math.min(1.2, U.uReveal.value + dt * 0.45);
    if (U.uAlpha.value > 0.6) uIn.value = Math.min(1, uIn.value + dt * 0.5);
    uOut.value += Math.sign(outT - uOut.value) * Math.min(Math.abs(outT - uOut.value), dt * 1.4);
    let any = 0; if (!rep) topics.forEach((tp, i) => { uSel.value[i] += ((tp.id === topic ? 1 : 0) - uSel.value[i]) * Math.min(1, dt * 2.2); any = Math.max(any, uSel.value[i]); });
    uAny.value = any;
    uCalm.value += ((phase === 'reflect' ? 1 : 0) - uCalm.value) * Math.min(1, dt * 0.7); settle();
    uNotice.value += ((phase === 'notice' ? 1 : 0) - uNotice.value) * Math.min(1, dt * 1.6);
    g = glance(dt);
    pose(); renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }
  const paused = () => document.documentElement.classList.contains('motion-paused') || document.documentElement.classList.contains('still');
  function still() {
    U.uAlpha.value = showT; U.uReveal.value = showT ? 1.2 : 0; uIn.value = 1; uOut.value = outT; if (!t) t = 6; U.uT.value = t;
    if (!rep) { topics.forEach((tp, i) => (uSel.value[i] = tp.id === topic ? 1 : 0)); uAny.value = topic ? 1 : 0; }
    uCalm.value = phase === 'reflect' ? 1 : 0; uNotice.value = phase === 'notice' ? 1 : 0; settle();
    last = 0; pose(); renderer.render(scene, camera);
  }
  function start() { if (running || !visible || document.hidden) return; if (reduce || paused()) { still(); return; } running = true; last = 0; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function resize() {
    const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500, d = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(d); renderer.setSize(w, h, false); U.uDpr.value = d;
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
    threads(on = true) { outT = on ? 1 : 0; if (!running) still(); },
    setReport(values) { rep = topicStates(values, topics); if (!running) { for (let q = 0; q < 80; q++) settle(); still(); } },
    start, stop, resize, draw: () => still(), labelPoint: id => labelPoint(canvas, id), get topic() { return topic; },
  };
  resize(); start();
  return api;
}
