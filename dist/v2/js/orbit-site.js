/* Orbits across the site: the one shape for the opening, the logo, the check-in progress and the report.
   A brain at the centre (a stipple brain seen from the side); six orbits round it, one per area; each orbit is six arcs, one per
   answer.
   This script swaps the earlier signature shape out wherever the pages use it (load it after shape.js, kym-progress.js,
   opening.js, brain-shape.js and brain-mark.js, before site.js).
     Signature.markCanvas → the brand mark (logo, buttons, names: the brain, or the dot, inside ink orbits), or the flat orbits (pictures)
     Signature.glyph      → the three answer kinds as tiny arcs: strength a clean arc, sometimes a gentle wave, growth a coil
     Signature.MindShape  → the live 3D orbits (js/3d/sig-stipple.js arcs()): 'neutral' = check-in (every answer looks the same),
                            'reveal' = report (each arc shows its answer)
     KYMProgress.create   → the check-in progress: answer n sends its dots out to arc n
     C4Opening.play       → the opening: the brain alone, then the orbits' dots are released from it and swirl out into six orbits,
                            which turn to face you, fade to ink and land as the logo */
(function () {
  const S = window.Signature; if (!S) return;
  document.documentElement.classList.add('orbit-shape');
  /* the area names: the earlier shape set them round its six petals; orbits are rings, so the names sit in one row under the
     picture, inner ring first, each in its ring's colour (phones too) */
  const css = document.createElement('style');
  css.textContent = `html.orbit-shape #readBox, html.orbit-shape #rBox { aspect-ratio: auto; display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; gap: 0 14px; padding-top: 88%; } /* the tilted rings leave the square's lower edge empty; the names sit up into it */
    html.orbit-shape #readBox > canvas, html.orbit-shape #rBox > canvas { position: absolute; left: 0; top: 0; right: auto; bottom: auto; width: 100%; height: auto; aspect-ratio: 1; }
    html.orbit-shape .stage-box > .breath-field { display: none; } /* the earlier shape's glow; the orbits keep their own calm */
    html.orbit-shape .alabel { position: relative; z-index: 1; left: auto !important; top: auto !important; display: inline-flex; transform: none !important; }`;
  document.head.appendChild(css);
  const MOD = new URL('3d/sig-stipple.js', document.currentScript.src).href;
  let mod = null; const load = () => mod || (mod = import(MOD));
  const TAU = Math.PI * 2;
  const CENTRE = 'brain';
  const BRAIN = CENTRE === 'brain' && !!(window.KYMBrain && window.KYMBrainMark), CENTRE3D = BRAIN ? 'brain' : 'you';
  const BRAIN_HALF = 0.28 * 0.95; // the 3D brain's half-length (js/3d/brain3d.js HALF), a little shorter as it turns

  /* geometry: keep in step with ORBIT in js/3d/sig-stipple.js */
  const RA = [0.42, 0.6, 0.78, 0.96, 1.14, 1.32], YAW = 0.4, LOGO_PITCH = 1.3, GAP = 0.085;
  const AX = RA.map((_, a) => { const f = 0.07 + 0.035 * ((a * 3) % 5), p = a * 2.4; return [Math.sin(f) * Math.sin(p), Math.cos(f), Math.sin(f) * Math.cos(p)]; });
  const sub = (u, v, k) => [u[0] - v[0] * k, u[1] - v[1] * k, u[2] - v[2] * k], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const norm = u => { const l = Math.hypot(u[0], u[1], u[2]); return [u[0] / l, u[1] / l, u[2] / l]; };
  const FR = AX.map(n => { let e1 = Math.abs(n[0]) > 0.9 ? [0, 0, 1] : [1, 0, 0]; e1 = norm(sub(e1, n, dot(n, e1))); return [e1, [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]]]; });
  function proj(a, th, r, pitch) {
    const [e1, e2] = FR[a], p = [0, 1, 2].map(k => (e1[k] * Math.cos(th) + e2[k] * Math.sin(th)) * r);
    const x = p[0] * Math.cos(YAW) + p[2] * Math.sin(YAW), z = -p[0] * Math.sin(YAW) + p[2] * Math.cos(YAW);
    return [x, -(p[1] * Math.cos(pitch) - z * Math.sin(pitch))];
  }

  /* the flat orbits, drawn in 2D from the same geometry. Used for the small marks, and in place of the live orbits where WebGL
     is not available. o: mode 'neutral' = answered arcs settled, the rest a faint dotted guide; otherwise each arc shows its answer. hi / cat (live fallback) dim everything but one ring or one kind. */
  function paint(c, w, h, dpr, values, o = {}) {
    const z = Math.min(w, h), pad = o.pad == null ? 0.04 : o.pad, sc = z * dpr * (1 - 2 * pad) / (2 * RA[5] * 1.02), cx = w * dpr / 2, cy = h * dpr / 2;
    const brand = false, small = z < 40, lw = (small ? 1.05 : z > 160 ? 2 : 1.4) * dpr * (o.line ? o.line / 1.3 : 1), pitch = o.pitch || LOGO_PITCH;
    const stip = !brand && z >= 100; // big enough for dots: the same stipple as the live orbits; small marks stay as lines
    c.clearRect(0, 0, w * dpr, h * dpr); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let a = 0; a < 6; a++) for (let j = 0; j < 6; j++) {
      const i = a * 6 + j, v = values ? values[i] : 2, kind = brand ? 'strength' : v == null ? null : o.mode === 'neutral' ? 'strength' : window.KYM.classify(i, v); // skipped: a guide
      const cj = (j + 0.5) * TAU / 6 + a * 0.6, span = TAU / 6 - GAP * (small ? 1.6 : 1), R = RA[a];
      const pts = [];
      for (let k = 0, K = kind === 'grow' ? 120 : 40; k <= K; k++) {
        const u = k / K, env = Math.sqrt(Math.sin(Math.PI * u));
        let th = cj + (u - 0.5) * span, r = R;
        if (kind === 'sometimes') r += 0.035 * env * Math.sin(u * TAU * 2);
        if (kind === 'grow') { const ps = u * TAU * 6.5, amp = 0.045 * env; r += amp * Math.cos(ps); th += amp * Math.sin(ps) / R; } // small loops along the arc
        const [x, y] = proj(a, th, r, pitch); pts.push([cx + x * sc, cy + y * sc]);
      }
      const dim = (o.hi != null && a !== o.hi) || (o.cat && kind !== o.cat);
      c.globalAlpha = dim ? 0.22 : 1;
      if (kind && stip) { stipple(c, pts, S.DEEP[a], dpr, i); continue; }
      c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      if (!kind) { c.setLineDash([0.01, 3.2 * dpr]); c.strokeStyle = 'rgba(30,26,23,.35)'; c.lineWidth = lw * 0.9; }
      else { c.setLineDash([]); c.strokeStyle = S.DEEP[a]; c.lineWidth = lw; }
      c.stroke();
    }
    c.globalAlpha = 1; c.setLineDash([]);
    if (BRAIN && z >= 100) { window.KYMBrainMark.draw(c, cx, cy, BRAIN_HALF * sc, dpr, { clear: true, small: z < 260 }); return; } // big enough to read as a brain
    c.fillStyle = S.INK; c.beginPath(); c.arc(cx, cy, Math.max(1.5 * dpr, 0.1 * sc * 1.05), 0, TAU); c.fill();
  }
  // dots scattered along a path (device px), about 0.65 per square CSS px across a band ~5 px wide, never fewer than two per px of length
  function stipple(c, pts, col, dpr, seed) {
    let sd = 977 + seed * 131; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const L = cum[cum.length - 1] / dpr, band = 5 * dpr, n = Math.round(Math.max(0.65 * L * 5, 2 * L)), d = 1.25 * dpr;
    c.fillStyle = col;
    for (let m = 0, k = 1; m < n; m++) {
      const t = rnd() * cum[cum.length - 1]; k = 1; while (k < cum.length - 1 && cum[k] < t) k++;
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], f = (t - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      const off = (rnd() + rnd() - 1) * band / 2; // denser at the centre line, like the engraved tube
      c.fillRect(x0 + dx * f - dy / l * off - d / 2, y0 + dy * f + dx / l * off - d / 2, d, d);
    }
  }
  /* the brand mark (logo, buttons, names): kept simple. You, a small stipple sphere lit from the upper left, and two of the
     orbits as fine even dots (a little closer together on the near half), seen slightly from above. Ink only. Same seed every
     time, so every mark is identical. */
  function brandMark(c, z, dpr) {
    let sd = 97; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), m = z * dpr / 2, rot = -0.35, k = 0.84, hide = 0.22 * z * dpr;
    c.fillStyle = S.INK;
    const ring = a => {
      const ds = dpr; let th = 0;
      while (th < TAU) {
        const near = Math.sin(th), lx = Math.cos(th) * a, ly = Math.sin(th) * a * k;
        if (!(near < 0 && Math.hypot(lx, ly) < hide)) c.fillRect(m + lx * Math.cos(rot) - ly * Math.sin(rot) - ds / 2, m + lx * Math.sin(rot) + ly * Math.cos(rot) - ds / 2, ds, ds);
        th += (near > 0 ? 1.6 : 2.6) * dpr / Math.max(1, Math.hypot(Math.sin(th) * a, Math.cos(th) * a * k));
      }
    };
    ring(0.46 * z * dpr); ring(0.31 * z * dpr);
    const r = 0.2 * z * dpr, s = Math.max(1, dpr * 0.75), L = [-0.55, -0.65, 0.52], ll = Math.hypot(L[0], L[1], L[2]);
    for (let y = -r; y <= r; y += s) for (let x = -r; x <= r; x += s) {
      const jx = x + (R() - 0.5) * s, jy = y + (R() - 0.5) * s, d = (jx * jx + jy * jy) / (r * r); if (d > 1) continue;
      const nz = Math.sqrt(1 - d), lam = Math.max(0, (jx / r * L[0] + jy / r * L[1] + nz * L[2]) / ll);
      if (R() < 1.05 - 1.12 * Math.pow(lam, 2.8) + 0.3 * Math.pow(1 - nz, 3)) c.fillRect(m + jx - s / 2, m + jy - s / 2, s, s);
    }
  }
  function markCanvas(values, size, o = {}) {
    if (o.rings === 0 && (o.centre ? o.centre === 'brain' && window.KYMBrainMark : BRAIN)) return window.KYMBrainMark.mark(size);
    const dpr = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), z = Math.round(size);
    cv.width = cv.height = Math.round(z * dpr); cv.style.width = cv.style.height = z + 'px'; cv.setAttribute('aria-hidden', 'true');
    if (o.rings === 0) brandMark(cv.getContext('2d'), z, dpr); else paint(cv.getContext('2d'), z, z, dpr, values, o);
    return cv;
  }

  /* answer kinds as tiny arcs (same drawing as the arcs themselves) */
  function glyph(cat, area, size) {
    const col = area == null ? S.INK : S.DEEP[area], pts = [];
    for (let k = 0; k <= 96; k++) {
      const u = k / 96, th = Math.PI * (1.18 + 0.64 * u), env = Math.sqrt(Math.sin(Math.PI * u));
      let r = 9.2; if (cat === 'sometimes') r += 1.4 * env * Math.sin(u * TAU * 2);
      let x = 8 + Math.cos(th) * r, y = 15.2 + Math.sin(th) * r * 0.82;
      if (cat === 'grow') { // a coil seen from the side: small loops along the arc
        const ps = u * TAU * 4.5, tx = -Math.sin(th), ty = Math.cos(th) * 0.82, nx = Math.cos(th), ny = Math.sin(th) * 0.82, amp = 1.35 * env;
        x += amp * (nx * Math.cos(ps) + tx * Math.sin(ps)); y += amp * (ny * Math.cos(ps) + ty * Math.sin(ps));
      }
      pts.push(x.toFixed(2) + ' ' + y.toFixed(2));
    }
    return `<svg class="glyph" viewBox="0 0 16 16" width="${size || 16}" height="${size || 16}" aria-hidden="true" focusable="false"><path d="M${pts.join(' L')}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  /* the live orbits, with the earlier shape's methods. Calls made before three.js arrives are remembered. */
  class OrbitShape {
    constructor(canvas, o = {}) {
      this.q = { values: [], mode: o.mode === 'reveal' ? 'report' : 'checkin', hi: null, cat: null, breathe: false };
      this.real = null; this.flat = null; this.gone = false;
      load().then(m => {
        if (this.gone) return;
        this.real = m.arcs(canvas, { values: this.q.values, mode: this.q.mode, spin: o.spin == null ? 0.04 : o.spin, dist: o.dist, centre: CENTRE3D });
        this.real.highlight(this.q.hi); this.real.mark(this.q.cat); if (this.q.breathe) this.real.breathe(true);
      }).catch(e => { // no WebGL here: the same orbits, drawn flat and still
        console.warn('Orbits: drawing flat (' + (e && e.message) + ')');
        if (this.gone) return; this.flat = canvas; this.draw(); this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(canvas);
      });
    }
    draw() {
      const cv = this.flat; if (!cv) return; const c = cv.getContext('2d'); if (!c) return;
      const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 300, h = cv.clientHeight || w;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      paint(c, w, h, dpr, this.q.values, { mode: this.q.mode === 'report' ? 'reveal' : 'neutral', pitch: 0.74, pad: 0.08, hi: this.q.hi, cat: this.q.cat });
    }
    set(values, mode) { this.q.values = values.slice(); if (mode) this.q.mode = mode === 'reveal' ? 'report' : 'checkin'; if (this.real) { this.real.mode(this.q.mode); this.real.set(this.q.values); } else this.draw(); }
    snap() { this.real && this.real.set(this.q.values, true); }
    highlight(a) { this.q.hi = a == null ? null : a; this.real ? this.real.highlight(this.q.hi) : this.draw(); }
    mark(cat) { this.q.cat = cat || null; this.real ? this.real.mark(this.q.cat) : this.draw(); }
    nudge(a) { this.real && this.real.nudge(a); }
    breathe(on) { this.q.breathe = !!on; this.real && this.real.breathe(!!on); }
    setGhost() {} mood() {}
    resize() { this.real ? this.real.resize() : this.draw(); } start() { this.real && this.real.start(); } stop() { this.real && this.real.stop(); }
    dispose() { this.gone = true; this.real && this.real.dispose(); this.ro && this.ro.disconnect(); }
  }

  /* check-in progress: n answers so far, each one's dots out on its arc; the same for everyone */
  if (window.KYMProgress) window.KYMProgress.create = (canvas) => {
    const sh = new OrbitShape(canvas, { spin: 0.03 }); let n = 0;
    return { set(m, animate = true) { n = m; sh.set(Array.from({ length: 36 }, (_, i) => (i < m ? 2 : null)), 'neutral'); if (!animate) sh.snap(); }, resize: () => sh.resize(), destroy: () => sh.dispose(), get n() { return n; } };
  };

  /* the opening: same contract as opening.js (play({ onReveal })); the page waits under it, any click, key or scroll skips it */
  window.C4Opening = {
    play(o = {}) {
      const root = document.documentElement, page = [...document.querySelectorAll('.nav, main, .foot')], mark = document.querySelector('.nav .brand-mark');
      let ended = false, flying = false, api = null;
      function reveal(ms) {
        page.forEach(el => { el.style.transition = `opacity ${ms}ms cubic-bezier(.22, 1, .36, 1)`; });
        root.classList.remove('c4op'); if (o.onReveal) o.onReveal();
        setTimeout(() => page.forEach(el => { el.style.transition = ''; }), ms + 60);
      }
      if (!mark) { requestAnimationFrame(() => reveal(600)); return; }
      mark.style.opacity = '0';
      const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:60;pointer-events:none;';
      document.body.appendChild(cv);
      // the centre (the brain, or the dot) is there at once, drawn flat; the orbits grow out of it when three.js arrives
      const want = Math.max(220, Math.min(400, innerWidth * 0.66, innerHeight * 0.46)), upx = want / (2 * RA[5]);
      let you;
      if (BRAIN) {
        const dpr = Math.min(2, devicePixelRatio || 1), bw = BRAIN_HALF * upx, z = Math.ceil(bw * 2.3); you = document.createElement('canvas');
        you.width = you.height = Math.round(z * dpr); window.KYMBrainMark.draw(you.getContext('2d'), z * dpr / 2, z * dpr / 2, bw * dpr, dpr, { small: true });
        you.style.cssText = `position:fixed;left:50%;top:50%;width:${z}px;height:${z}px;margin:${-z / 2}px 0 0 ${-z / 2}px;z-index:61;pointer-events:none;transition:opacity 420ms linear;`;
      } else {
        const r = Math.round(upx * 0.1 * 1.04); you = document.createElement('div');
        you.style.cssText = `position:fixed;left:50%;top:50%;width:${2 * r}px;height:${2 * r}px;margin:${-r}px 0 0 ${-r}px;border-radius:50%;z-index:61;pointer-events:none;background:radial-gradient(circle at 36% 32%, #7a7068, #1E1A17 72%);transition:opacity 420ms linear;`;
      }
      you.setAttribute('aria-hidden', 'true'); document.body.appendChild(you);
      const listen = on => ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(ev => (on ? addEventListener : removeEventListener)(ev, skip, { capture: true, passive: true }));
      function finish() { if (ended) return; ended = true; listen(false); mark.style.opacity = '1'; mark.style.transition = ''; if (api) api.dispose(); cv.remove(); you.remove(); }
      function skip() { if (ended || flying) return; flying = true; cv.style.transition = 'opacity 250ms linear'; cv.style.opacity = '0'; you.style.opacity = '0'; mark.style.opacity = '1'; reveal(300); setTimeout(finish, 300); }
      function fly() { // the settled orbits turn to face you and shrink into the logo; the page arrives under them
        if (flying) return; flying = true;
        const m = mark.getBoundingClientRect(), s = m.width * 0.9 / api.projectedWidth;
        api.tilt(); api.colour(0, 0.75); // it lands as the ink logo
        cv.style.transformOrigin = '50% 50%';
        cv.style.transition = 'transform 900ms cubic-bezier(.65, 0, .25, 1), opacity 260ms linear 640ms'; mark.style.transition = 'opacity 260ms linear 640ms';
        requestAnimationFrame(() => { cv.style.transform = `translate(${m.left + m.width / 2 - innerWidth / 2}px, ${m.top + m.height / 2 - innerHeight / 2}px) scale(${s})`; cv.style.opacity = '0'; mark.style.opacity = '1'; });
        setTimeout(() => reveal(700), 300); // the page arrives once the orbits have left the middle
        setTimeout(finish, 1000);
      }
      listen(true);
      const late = setTimeout(() => { if (!api) skip(); }, 4000); // three.js did not arrive in time: show the page
      load().then(m => {
        if (ended || flying) return; clearTimeout(late);
        api = m.arcs(cv, { spin: 0, centre: CENTRE3D, dist: 2 * RA[5] * innerHeight / (want * 2 * Math.tan(11 * Math.PI / 180)) }); // want: the outer orbit's width on screen
        api.load().then(fly);
        setTimeout(() => { you.style.opacity = '0'; }, 120);
      }).catch(() => skip()); // no WebGL: no opening, just the page
    },
  };

  Object.assign(S, { markCanvas, glyph, MindShape: OrbitShape });
  window.KYMOrbitSite = { markCanvas, glyph, OrbitShape, load, centre: CENTRE3D };
})();
