/* The ten thoughts as fine threads (three strands each), from the topic's name on the stage into its place in the head.
   Shared by the 3D hero looks. Names sit at fixed stage points; the head may turn, so homes are re-projected every frame. */
import * as THREE from '../../vendor/three/three.module.js';
import * as H from './head3d.js';
import { RIBBON_VS, RIBBON_FS_AA, ribbonGeometry, writeRibbon } from './ribbon.js';

export const HOME = { work: [560, 190], overthinking: [420, 255], hopes: [690, 230], focus: [805, 330], stress: [362, 380], relationships: [575, 350], decisions: [745, 440], memories: [410, 490], feelings: [625, 470], rest: [520, 570] };
export const ZOFF = { work: -0.25, overthinking: 0.35, hopes: 0.2, focus: -0.3, stress: -0.35, relationships: 0.3, decisions: 0.25, memories: -0.2, feelings: 0.4, rest: -0.1 };
// where the names sit, in stage units. Wide: the whole 1600 × 1000 stage, names well out to both sides. Narrow (phones, a taller
// canvas): the view closes in round the head and the names line the two edges, behind the head and in front of the face, so they
// stay readable and tappable; set by frame() on every resize (LEFT and RIGHT are filled in place, so every user sees the change).
const LEFT_W = { overthinking: [150, 280], stress: [192, 410], memories: [148, 540], rest: [188, 670] };
const RIGHT_W = { work: [1150, 118], hopes: [1330, 204], focus: [1160, 290], relationships: [1330, 376], decisions: [1150, 462], feelings: [1330, 548] };
const LEFT_N = { overthinking: 0.25, stress: 0.42, memories: 0.59, rest: 0.76 }; // narrow: share of the view's height
const RIGHT_N = { work: 0.12, hopes: 0.26, focus: 0.4, relationships: 0.54, decisions: 0.68, feelings: 0.82 };
const EDGE = 10; // narrow: the names start this many CSS px in from the edge; their thread starts there too, under the name
export const LEFT = { ...LEFT_W }, RIGHT = { ...RIGHT_W };
export const VIEW = { x0: 0, y0: 0, w: 1600, h: 1000, narrow: false, px: 1 };
// fit the camera (looking straight at the z = 0 plane) to the view for this canvas size; headX: the head's middle in stage units
export function frame(camera, w, h, fov, headX = 680) {
  const narrow = w / h < 1.45, vh = narrow ? 1340 : 1000, vw = vh * w / h, cx = narrow ? headX + 30 : 800, cy = narrow ? 575 : 500;
  Object.assign(VIEW, { x0: cx - vw / 2, y0: cy - vh / 2, w: vw, h: vh, narrow, px: vw / w });
  if (narrow) {
    for (const k in LEFT_N) LEFT[k] = [VIEW.x0 + EDGE * VIEW.px, VIEW.y0 + LEFT_N[k] * vh];
    for (const k in RIGHT_N) RIGHT[k] = [VIEW.x0 + vw - EDGE * VIEW.px, VIEW.y0 + RIGHT_N[k] * vh];
  } else { Object.assign(LEFT, LEFT_W); Object.assign(RIGHT, RIGHT_W); }
  const tx = (cx - 800) / 100, ty = -(cy - 500) / 100;
  camera.position.set(tx, ty, vh / 200 / Math.tan(fov * Math.PI / 360)); camera.lookAt(tx, ty, 0);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
export const AMP = { stress: 15, overthinking: 13, memories: 10, work: 11, decisions: 11, relationships: 10, feelings: 11, focus: 7, hopes: 8, rest: 5 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function homes(topics) { const o = {}; topics.forEach(t => { const [x, y] = HOME[t.id], z = ZOFF[t.id] * H.Z(x, y) * 1.4 / 100; const w = H.toWorld([x, y, 0]); o[t.id] = new THREE.Vector3(w[0], w[1], z); }); return o; }
// a name's place on the canvas in CSS px; edge: (narrow) the name starts at x (left side) or ends at x (right side) instead of centring on it
export function labelPoint(canvas, id) { const L = LEFT[id] || RIGHT[id]; if (!L) return null; const r = canvas.getBoundingClientRect(); return { x: (L[0] - VIEW.x0) / VIEW.w * r.width, y: (L[1] - VIEW.y0) / VIEW.h * r.height, side: LEFT[id] ? 'left' : 'right', edge: VIEW.narrow }; }

/* opts: { topics, ink (THREE.Color), uRes, dprU, uAlpha, insideAlpha: [base, selected], width: [unselected, selected] } */
export function makeThreads(scene, o) {
  const PER = 150, STR = 3, topics = o.topics, home = homes(topics), ink = o.ink;
  const lines = []; topics.forEach(() => { for (let k = 0; k < STR; k++) lines.push({ pts: Array.from({ length: PER }, () => [0, 0, 0]), attrs: { col: Array.from({ length: PER }, () => [0, 0, 0]), al: new Array(PER).fill(0), hw: new Array(PER).fill(1) } }); });
  const g = ribbonGeometry(lines, { col: 3, al: 1, hw: 1 });
  const mat = new THREE.ShaderMaterial({
    uniforms: { uRes: o.uRes, uWidth: { value: 0 }, uDpr: o.dprU, uAlpha: o.uAlpha },
    vertexShader: RIBBON_VS + `uniform float uDpr; attribute vec3 col; attribute float al; attribute float hw; varying vec3 vC; varying float vA;
      void main(){ vC = col; vA = al; gl_Position = ribbonClip(position, prev, next, hw * uDpr); }`,
    fragmentShader: RIBBON_FS_AA + `uniform float uAlpha; varying vec3 vC; varying float vA; void main(){ float a = vA * ribbonAA() * uAlpha; gl_FragColor = vec4(vC * a, a); }`,
    transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = o.renderOrder || 5; mesh.frustumCulled = false; scene.add(mesh);
  const tmp = new THREE.Vector3(), inv = new THREE.Matrix4(), base = Array.from({ length: PER }, () => new THREE.Vector3());
  const IA = o.insideAlpha || [0.28, 0.5];
  // threadIn draws the threads in from their names (the intro); threadOut < 1 withdraws them into the head, outer end first
  function update(t, head, sel, calm, threadIn, threadOut = 1) {
    head.updateMatrixWorld(true); inv.copy(head.matrixWorld).invert();
    let li = 0;
    topics.forEach((tp, ti) => {
      const s = sel[tp.id], Lp = LEFT[tp.id] || RIGHT[tp.id], lw = H.toWorld([Lp[0], Lp[1], 0]), P0 = new THREE.Vector3(lw[0], lw[1], 0), P3 = home[tp.id].clone().applyMatrix4(head.matrixWorld);
      const dirX = LEFT[tp.id] ? 1 : -1;
      const C1 = new THREE.Vector3(P0.x + dirX * 1.5, P0.y + (P3.y - P0.y) * 0.15, 0.5), C2 = new THREE.Vector3(P3.x - dirX * 1.2 + (P0.x - P3.x) * 0.12, P3.y + (P0.y - P3.y) * 0.25 + 0.25, P3.z + 0.6);
      const fg = new THREE.Color(tp.fg), amp = AMP[tp.id] / 100 * (1 - calm * s) * (1 - 0.6 * calm), spd = 0.55 + AMP[tp.id] / 30;
      const pulse = ((t * 0.09 + ti * 0.37) % 1.6) / 1.6 * 1.25 - 0.1;
      for (let i = 0; i < PER; i++) { const u = i / (PER - 1), a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3; base[i].set(P0.x * a + C1.x * b + C2.x * c + P3.x * d, P0.y * a + C1.y * b + C2.y * c + P3.y * d, P0.z * a + C1.z * b + C2.z * c + P3.z * d); }
      for (let k = 0; k < STR; k++) {
        const Ln = lines[li++];
        for (let i = 0; i < PER; i++) {
          const u = i / (PER - 1), p = base[i], q = base[Math.min(PER - 1, i + 1)], r = base[Math.max(0, i - 1)];
          const tx = q.x - r.x, ty = q.y - r.y, tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
          const sp = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 0.85);
          const off = sp * ((k - 1) * 0.085 + amp * Math.sin(u * 26 - t * spd + k * 2.1));
          Ln.pts[i][0] = p.x + nx * off; Ln.pts[i][1] = p.y + ny * off; Ln.pts[i][2] = p.z;
          tmp.copy(p).applyMatrix4(inv); const st = H.toStage([tmp.x, tmp.y, tmp.z]); const inn = H.inside(st[0], st[1], st[2]);
          const glow = k === 1 ? Math.exp(-(((u - pulse) / 0.045) ** 2)) * (0.5 + 0.5 * s) * (1 - calm * 0.7) : 0;
          const fadeIn = clamp(threadIn * 1.6 - u * 0.6) * clamp(threadOut * 1.6 - (1 - u) * 0.6);
          const a = (0.2 + 0.62 * s) * (inn ? IA[0] + IA[1] * s : 1) * (0.25 + 0.75 * Math.min(1, u * 5)) * fadeIn + glow * 0.55 * fadeIn;
          const c = Ln.attrs.col[i]; c[0] = ink.r + (fg.r - ink.r) * s; c[1] = ink.g + (fg.g - ink.g) * s; c[2] = ink.b + (fg.b - ink.b) * s;
          Ln.attrs.al[i] = Math.min(1, a); Ln.attrs.hw[i] = (k === 1 ? 0.62 : 0.48) + 0.32 * s;
        }
      }
    });
    writeRibbon(g, lines);
  }
  return { update, home, mesh };
}
