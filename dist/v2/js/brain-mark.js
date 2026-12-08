/* The brain at the centre of the orbits, drawn flat (2D canvas, ink stipple). Needs js/brain-shape.js (window.KYMBrain).
   The cerebrum's outline and folds are traced (Gray's Anatomy 1918, Fig. 728, left hemisphere, front on the left). The cerebellum
   and brainstem are not in that figure: they are drawn in (an ellipse under the occipital lobe, a short column under the middle) so
   the shape reads as a brain at a glance. js/3d/brain3d.js builds the live 3D brain from the same parts.
     KYMBrainMark.mark(size, o)              → a canvas: the logo, the brain inside dotted orbits (one orbit below 48 px)
     KYMBrainMark.draw(c, cx, cy, bw, dpr, o) → the brain alone onto a canvas (device px; bw = half its length); o.small: fewer folds
     KYMBrainMark.CB, .STEM, .TOP            → the drawn-in parts, in the traced figure's px (about 10.4 px per mm) */
(function () {
  const TAU = Math.PI * 2, INK = '#1E1A17';
  const CB = { x: 1400, y: 1010, rx: 290, ry: 200, rz: 500 }; // cerebellum (rz: half its width across the head)
  const STEM = { x0: 1070, y0: 880, x1: 1160, y1: 1330, r: 96 }; // brainstem axis and radius
  const TOP = 19; // the cerebrum's top edge; the whole brain spans TOP .. STEM.y1

  // the three parts as paths, in canvas px, centred on (cx, cy)
  function parts(cx, cy, bw) {
    const B = window.KYMBrain, sc = 2 * bw / B.W, ox = cx - B.W / 2 * sc, oy = cy - (TOP + STEM.y1) / 2 * sc, P = (x, y) => [ox + x * sc, oy + y * sc];
    const line = (path, pts, close) => { pts.forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](...P(x, y))); if (close) path.closePath(); return path; };
    const cer = line(new Path2D(), B.outline, true), cb = new Path2D(); cb.ellipse(...P(CB.x, CB.y), CB.rx * sc, CB.ry * sc, 0, 0, TAU);
    const ax = STEM.x1 - STEM.x0, ay = STEM.y1 - STEM.y0, L = Math.hypot(ax, ay), nx = -ay / L, ny = ax / L, r0 = STEM.r, r1 = STEM.r * 0.82;
    const stem = line(new Path2D(), [[STEM.x0 + nx * r0, STEM.y0 + ny * r0], [STEM.x1 + nx * r1, STEM.y1 + ny * r1], [STEM.x1 - nx * r1, STEM.y1 - ny * r1], [STEM.x0 - nx * r0, STEM.y0 - ny * r0]], true);
    const [x0, y0] = P(0, TOP), [x1, y1] = P(B.W, STEM.y1);
    return { B, sc, P, line, cer, cb, stem, box: [x0 - 2, y0 - 2, x1 + 2, y1 + 2] };
  }
  const tester = document.createElement('canvas').getContext('2d'); // identity transform, for point-in-path tests
  const insideOf = Q => (x, y) => tester.isPointInPath(Q.cer, x, y) || tester.isPointInPath(Q.cb, x, y) || tester.isPointInPath(Q.stem, x, y);

  /* the brain alone: a crisp outline first (the cerebrum whole; the cerebellum and stem only where they show), then the folds (when
     small only the two best known, the lateral and central sulci), on a light surface shaded toward the lower back */
  function draw(c, cx, cy, bw, dpr, o = {}) {
    const Q = parts(cx, cy, bw), small = !!o.small, inside = insideOf(Q), [bx0, by0, bx1, by1] = Q.box;
    const W = Math.ceil(bx1 - bx0) + 1, H = Math.ceil(by1 - by0) + 1, off = document.createElement('canvas'); off.width = W; off.height = H;
    const oc = off.getContext('2d'); oc.translate(-bx0, -by0); oc.strokeStyle = '#000'; oc.lineCap = 'round'; oc.lineJoin = 'round';
    const outside = p => { const q = new Path2D(); q.rect(bx0 - 4, by0 - 4, W + 8, H + 8); q.addPath(p); return q; }; // clip to outside a part (evenodd)
    oc.save(); oc.clip(Q.cer);
    Q.B.sulci.forEach(s => { if (small ? !(s.major && s.p.length >= 15) : (!s.major && s.p.length < 6)) return; oc.lineWidth = Math.max(dpr * (small ? 1 : 0.8), (s.major ? 1.6 : 1) * bw / 58); oc.stroke(Q.line(new Path2D(), s.p)); });
    oc.restore();
    if (!small) { // the cerebellum's folia: fine stripes running front to back, bowed a little
      oc.save(); oc.clip(outside(Q.cer), 'evenodd'); oc.clip(Q.cb); oc.lineWidth = Math.max(dpr * 0.7, bw / 90);
      for (let r = 700; r < 1400; r += 26 * Math.PI) { oc.beginPath(); oc.arc(...Q.P(CB.x - 200, CB.y - 900), r * Q.sc, 0, TAU); oc.stroke(); }
      oc.restore();
    }
    oc.lineWidth = Math.max(dpr * (small ? 1.2 : 1), bw / 36); oc.stroke(Q.cer);
    oc.save(); oc.clip(outside(Q.cer), 'evenodd'); oc.stroke(Q.cb); oc.clip(outside(Q.cb), 'evenodd'); oc.stroke(Q.stem); oc.restore();
    const map = oc.getImageData(0, 0, W, H).data, step = Math.max(1, dpr * 0.75);
    let sd = 61; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    c.save(); c.fillStyle = INK;
    if (o.clear) { c.globalCompositeOperation = 'destination-out'; c.fill(Q.cer); c.fill(Q.cb); c.fill(Q.stem); c.globalCompositeOperation = 'source-over'; } // hide what is behind
    for (let y = by0; y <= by1; y += step) for (let x = bx0; x <= bx1; x += step) {
      const jx = x + (R() - 0.5) * step, jy = y + (R() - 0.5) * step, f = map[(Math.round(jy - by0) * W + Math.round(jx - bx0)) * 4 + 3] / 255 || 0;
      if (!f && !inside(jx, jy)) continue;
      const u = (jx - bx0) / (bx1 - bx0), v = (jy - by0) / (by1 - by0), p = (small ? 0.06 : 0.1) + 0.4 * Math.max(0, 0.6 * u + 0.8 * v - 0.45) + 0.95 * f;
      if (R() < p) c.fillRect(jx - step / 2, jy - step / 2, step, step);
    }
    c.restore();
    return Q;
  }

  /* the logo: the brain inside dotted orbits, like the brand mark; the orbits' far half hides behind the brain */
  function mark(size, o = {}) {
    const dpr = Math.min(2, devicePixelRatio || 1), z = Math.round(size), Z = Math.round(z * dpr), small = z < 48, cv = document.createElement('canvas');
    cv.width = cv.height = Z; cv.style.width = cv.style.height = z + 'px'; cv.setAttribute('aria-hidden', 'true');
    const c = cv.getContext('2d'), m = Z / 2, bw = (o.brain || (small ? 0.38 : 0.3)) * Z, Q = parts(m, m, bw), inside = insideOf(Q), rot = -0.35, k = 0.84;
    c.fillStyle = INK; tester.lineWidth = 3 * dpr;
    for (const a of small ? [0.47 * Z] : [0.47 * Z, 0.4 * Z]) {
      let th = 0;
      while (th < TAU) {
        const near = Math.sin(th), lx = Math.cos(th) * a, ly = Math.sin(th) * a * k, x = m + lx * Math.cos(rot) - ly * Math.sin(rot), y = m + lx * Math.sin(rot) + ly * Math.cos(rot);
        if (!(near < 0 && (inside(x, y) || tester.isPointInStroke(Q.cer, x, y) || tester.isPointInStroke(Q.cb, x, y)))) c.fillRect(x - dpr / 2, y - dpr / 2, dpr, dpr);
        th += (near > 0 ? 1.6 : 2.6) * dpr / Math.max(1, Math.hypot(Math.sin(th) * a, Math.cos(th) * a * k));
      }
    }
    draw(c, m, m, bw, dpr, { small });
    return cv;
  }

  window.KYMBrainMark = { CB, STEM, TOP, mark, draw };
})();
