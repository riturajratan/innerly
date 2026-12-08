/* A small glance toward the pointer, shared by the 3D heads. The head turns a few degrees toward where the cursor is, measured from
   the head itself (not the middle of the window), and eases back to rest when the cursor leaves the window or stays still for a while.
   On touch a tap is a brief glance toward it. Deliberately small: the head notices you, it does not follow you.
   gaze(canvas, camera, anchor) returns step(dt) → [yaw, pitch] in radians; anchor is the object the head turns about. */
import * as THREE from '../../vendor/three/three.module.js';

export function gaze(canvas, camera, anchor, { yaw = 0.08, pitch = 0.035 } = {}) {
  let cx = null, cy = null, at = 0, hold = 0, gx = 0, gy = 0;
  const v = new THREE.Vector3();
  const look = (e, ms) => { cx = e.clientX; cy = e.clientY; at = performance.now(); hold = ms; };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look(e, 6000); }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') look(e, 2500); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { cx = null; }); // the cursor left the window
  return dt => {
    let tx = 0, ty = 0;
    if (cx !== null && performance.now() - at < hold) {
      const r = canvas.getBoundingClientRect(); anchor.getWorldPosition(v).project(camera);
      const hx = r.left + (v.x + 1) / 2 * r.width, hy = r.top + (1 - v.y) / 2 * r.height, s = Math.max(240, Math.min(r.width, r.height) * 0.6);
      tx = Math.tanh((cx - hx) / s); ty = Math.tanh((hy - cy) / s);
    }
    const k = Math.min(1, dt * 1.2); gx += (tx - gx) * k; gy += (ty - gy) * k;
    return [gx * yaw, gy * pitch];
  };
}
