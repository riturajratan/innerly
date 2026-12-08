/* Signature — the generative mind shape.
   36 points around a circle (6 per area, 10° apart). While answering, the shape is a line
   drawing that fills out neutrally. Revealed, each answer takes a form:
     strength  → round, full ("steady")
     sometimes → a soft inward dip ("it depends")
     grow      → a point reaching outward ("still reaching")
   Size never means "better": the reaching points are the longest. */
(function () {
  const FILL = ['#FFC94D', '#FF8E5E', '#FF9BB3', '#A9A6FF', '#6CCBEA', '#9ED870'];
  const DEEP = ['#8A5A00', '#A63E14', '#A8325A', '#4F55B5', '#17708F', '#3B7420'];
  const TINT = ['#FFF5DF', '#FFEBE2', '#FFEDF1', '#F0EFFF', '#E5F6FB', '#EEF8E5'];
  const INK = '#1E1A17';
  const PAPER = '#FFFDF9';
  const N = 36, TAU = Math.PI * 2;
  const FORM = { strength: { r: 0.82, t: 1 }, sometimes: { r: 0.6, t: 1 }, grow: { r: 1, t: 0.28 } };
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Reduced motion: the OS setting, or the site's own "Pause motion" toggle (html.still).
  const reduced = () => mq.matches || document.documentElement.classList.contains('still');

  const angleOf = i => (-90 + Math.floor(i / 6) * 60 + ((i % 6) - 2.5) * 10) * Math.PI / 180;
  const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

  /* Six soft petals. Each answer nudges its point: strength fills it out a touch, sometimes
     dips it, grow lets it reach. Neighbours are blended so every area reads as one petal. */
  const PETAL = [0.66, 0.8, 0.88, 0.88, 0.8, 0.66];
  const MOD = { strength: [0.03, 1], sometimes: [-0.14, 1], grow: [0.16, 0.55] };
  function targets(values, mode) {
    const raw = values.map((v, i) => {
      const base = PETAL[i % 6];
      if (v == null) return { r: mode === 'neutral' ? 0.3 + hash(i, 4) * 0.04 : 0.42, t: 1, k: 0, own: 0.5 };
      if (mode === 'neutral') return { r: base * 0.96, t: 1, k: 1, own: 0.5 };
      const c = KYM.classify(i, v), m = MOD[c];
      if (!m) return { r: base * 0.74, t: 1, k: 1, own: 0.5 }; // skipped: answered, but quiet (no form, no warmth)
      return { r: base + m[0] + (hash(i, 6) - 0.5) * 0.025, t: m[1], k: 1, own: c === 'grow' ? 0.72 : 0.5 };
    });
    const n = raw.length;
    return raw.map((p, i) => {
      const a = raw[(i - 1 + n) % n], b = raw[(i + 1) % n], w = (1 - p.own) / 2;
      return { r: p.r * p.own + a.r * w + b.r * w, t: p.t };
    });
  }

  /* Catmull–Rom with per-point tension, tangents clamped so tiny neighbours never loop. */
  function ctrl(xs, ys, ts, i) {
    const n = xs.length, i0 = (i - 1 + n) % n, i2 = (i + 1) % n, i3 = (i + 2) % n;
    let t1x = (xs[i2] - xs[i0]) * ts[i] / 6, t1y = (ys[i2] - ys[i0]) * ts[i] / 6;
    let t2x = (xs[i3] - xs[i]) * ts[i2] / 6, t2y = (ys[i3] - ys[i]) * ts[i2] / 6;
    const d = Math.hypot(xs[i2] - xs[i], ys[i2] - ys[i]) * 0.55;
    const l1 = Math.hypot(t1x, t1y), l2 = Math.hypot(t2x, t2y);
    if (l1 > d && l1 > 0) { t1x *= d / l1; t1y *= d / l1; }
    if (l2 > d && l2 > 0) { t2x *= d / l2; t2y *= d / l2; }
    return [xs[i] + t1x, ys[i] + t1y, xs[i2] - t2x, ys[i2] - t2y, xs[i2], ys[i2]];
  }
  function trace(ctx, xs, ys, ts) {
    ctx.moveTo(xs[0], ys[0]);
    for (let i = 0; i < xs.length; i++) { const c = ctrl(xs, ys, ts, i); ctx.bezierCurveTo(c[0], c[1], c[2], c[3], c[4], c[5]); }
    ctx.closePath();
  }

  function pts(cx, cy, R, radii, scale) {
    const xs = [], ys = [];
    for (let i = 0; i < N; i++) {
      const a = angleOf(i), r = radii[i] * R * (scale == null ? 1 : scale);
      xs.push(cx + Math.cos(a) * r); ys.push(cy + Math.sin(a) * r);
    }
    return [xs, ys];
  }

  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(',')})`;
  }

  function colorFill(ctx, cx, cy, R, fills) {
    if (!ctx.createConicGradient) return null;
    const F = fills || FILL;
    const g = ctx.createConicGradient(-120 * Math.PI / 180, cx, cy);
    const seam = mix(toHex(F[5]), toHex(F[0]), 0.5);
    g.addColorStop(0, seam);
    F.forEach((h, a) => g.addColorStop((30 + a * 60) / 360, h));
    g.addColorStop(1, seam);
    return g;
  }
  function toHex(c) {
    if (c[0] === '#') return c;
    const m = c.match(/\d+/g).map(Number);
    return '#' + m.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function wedge(ctx, cx, cy, R, a) {
    const a0 = (-120 + a * 60) * Math.PI / 180;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a0 + Math.PI / 3); ctx.closePath();
  }

  /* o: { cx, cy, R, radii, tens, colorT, dim[6], time, dpr, ghost:{radii,tens}, rings, line, inner(ctx, geo) }
     Drawn as a material, not a sticker: a lens of tinted glass resting on paper. Pigment pools at the
     rim, light gathers in the centre, a hairline edge with an inner light rim, a soft contact shadow. */
  function drawShape(ctx, o) {
    const { cx, cy, R, radii, tens, dpr = 1 } = o;
    const colorT = o.colorT == null ? 1 : o.colorT;
    const time = o.time || 0;
    const lw = (o.line || 1.6) * dpr;
    const big = R > 56 * dpr; // material detail only where it can be seen

    if (o.ghost) {
      const [gx, gy] = pts(cx, cy, R, o.ghost.radii);
      ctx.save();
      ctx.setLineDash([3 * dpr, 5 * dpr]); ctx.lineWidth = 1 * dpr;
      ctx.strokeStyle = INK; ctx.globalAlpha = 0.38 * (o.ghostT == null ? 1 : o.ghostT);
      ctx.beginPath(); trace(ctx, gx, gy, o.ghost.tens); ctx.stroke();
      ctx.restore();
    }

    const [xs, ys] = pts(cx, cy, R, radii);
    const body = () => { ctx.beginPath(); trace(ctx, xs, ys, tens); };

    // paper body + contact shadow
    ctx.save();
    if (big) { ctx.shadowColor = 'rgba(30,26,23,0.13)'; ctx.shadowBlur = R * 0.16; ctx.shadowOffsetY = R * 0.05; }
    body(); ctx.fillStyle = PAPER; ctx.fill();
    ctx.restore();

    if (colorT > 0.001) {
      const g = colorFill(ctx, cx, cy, R, o.fills);
      ctx.save(); ctx.globalAlpha = colorT * (big ? 0.82 : 1);
      if (g) { body(); ctx.fillStyle = g; ctx.fill(); }
      else {
        for (let a = 0; a < 6; a++) {
          ctx.save(); wedge(ctx, cx, cy, R * 1.4, a); ctx.clip();
          body(); ctx.fillStyle = (o.fills || FILL)[a]; ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
    }
    if (big) {
      // light gathers in the centre, pigment pools toward the rim
      const depth = ctx.createRadialGradient(cx - R * 0.08, cy - R * 0.12, R * 0.05, cx, cy, R * 1.02);
      depth.addColorStop(0, 'rgba(255,253,249,0.72)');
      depth.addColorStop(0.45, 'rgba(255,253,249,0.18)');
      depth.addColorStop(0.8, 'rgba(255,253,249,0)');
      depth.addColorStop(1, 'rgba(30,26,23,0.07)');
      body(); ctx.fillStyle = depth; ctx.fill();
    } else if (colorT > 0.001) {
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.42);
      core.addColorStop(0, 'rgba(255,253,249,0.8)'); core.addColorStop(1, 'rgba(255,253,249,0)');
      body(); ctx.fillStyle = core; ctx.fill();
    }

    // contour lines, like tide marks in water
    const rings = o.rings == null ? 3 : o.rings;
    ctx.lineWidth = Math.max(1, 0.9 * dpr); ctx.strokeStyle = INK;
    for (let k = 1; k <= rings; k++) {
      const s = 1 - k * 0.21;
      const rr = radii.map((r, i) => r * s * (1 + 0.014 * Math.sin(i * 1.3 + k * 2.3))); // fixed texture: the signature does not drift
      const [rx, ry] = pts(cx, cy, R, rr);
      ctx.globalAlpha = big ? 0.075 : 0.11 + 0.03 * colorT;
      ctx.beginPath(); trace(ctx, rx, ry, tens); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Quiet the other petals with a feathered veil (no hard pie-slice edges).
    if (o.dim && o.dim.some(d => d > 0.01)) {
      const veil = a => `rgba(251,248,243,${(0.62 * o.dim[(a + 6) % 6]).toFixed(3)})`;
      if (ctx.createConicGradient) {
        const g = ctx.createConicGradient(-120 * Math.PI / 180, cx, cy);
        const edge = (veil(5) === veil(0)) ? veil(0) : `rgba(251,248,243,${(0.31 * (o.dim[5] + o.dim[0])).toFixed(3)})`;
        g.addColorStop(0, edge);
        for (let a = 0; a < 6; a++) { g.addColorStop((a * 60 + 21) / 360, veil(a)); g.addColorStop((a * 60 + 39) / 360, veil(a)); }
        g.addColorStop(1, edge);
        body(); ctx.fillStyle = g; ctx.fill();
      } else for (let a = 0; a < 6; a++) {
        if (o.dim[a] < 0.01) continue;
        ctx.save(); wedge(ctx, cx, cy, R * 1.5, a); ctx.clip();
        body(); ctx.fillStyle = veil(a); ctx.fill(); ctx.restore();
      }
    }

    // anything that lives inside the membrane (the heat field), clipped to it
    if (o.inner) { ctx.save(); body(); ctx.clip(); o.inner(ctx, { cx, cy, R: o.innerR || R, dpr }); ctx.restore(); }

    // membrane edge: an inner light rim, then a fine ink hairline
    if (big) {
      ctx.save(); body(); ctx.clip();
      body(); ctx.lineWidth = 5 * dpr; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
      ctx.restore();
    }
    body(); ctx.lineWidth = big ? Math.max(1, lw * 0.7) : lw; ctx.strokeStyle = big ? 'rgba(30,26,23,0.78)' : INK; ctx.lineJoin = 'round'; ctx.stroke();
    return { xs, ys };
  }

  class MindShape {
    constructor(canvas, opts) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ mode: 'reveal', pad: 0.1, cursor: true, rings: 3, line: 1.6 }, opts || {});
      this.values = Array(N).fill(null);
      const tg = targets(this.values, this.o.mode);
      this.p = tg.map((t, i) => ({ r: t.r, v: 0, tr: t.r, t: t.t, tt: t.t, b: 0, ph: hash(i, 2) * TAU, sp: 0.5 + hash(i, 3) }));
      this.colorT = this.colorTarget = this.o.mode === 'reveal' ? 1 : 0;
      this.dim = Array(6).fill(0); this.dimTarget = Array(6).fill(0);
      this.ghost = null; this.ghostT = 0; this.ghostTarget = 0;
      this.cat = null;
      this.scale = 1; this.breathStart = 0;
      this.pace = 1; this.squeeze = 1; this.sq = 1; this.wobT = 1; this.wob = 1; this.inner = null;
      this.time = 0; this.last = 0; this.raf = 0; this.visible = true; this.cursor = null;
      this.tick = this.tick.bind(this);
      this.resize();
      if ('ResizeObserver' in window) new ResizeObserver(() => { this.resize(); this.draw(); }).observe(canvas);
      if ('IntersectionObserver' in window) new IntersectionObserver(e => { this.visible = e[0].isIntersecting; this.kick(); }).observe(canvas);
      if (this.o.cursor) window.addEventListener('pointermove', e => this.pointer(e), { passive: true });
      document.addEventListener('visibilitychange', () => this.kick());
      mq.addEventListener && mq.addEventListener('change', () => { this.snap(); this.kick(); });
      window.addEventListener('kym:motion', () => { this.snap(); this.kick(); });
      this.kick();
    }
    resize() {
      const r = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.max(2, Math.round(r.width * this.dpr));
      this.canvas.height = Math.max(2, Math.round(r.height * this.dpr));
    }
    pointer(e) {
      if (e.pointerType === 'touch') return;
      const r = this.canvas.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(x, y) / (Math.min(r.width, r.height) / 2);
      const next = d < 1.5 ? { a: Math.atan2(y, x), d } : null;
      if (next || this.cursor) { this.cursor = next; this.kick(); }
    }
    set(values, mode) {
      if (values) this.values = values.slice();
      if (mode) { this.o.mode = mode; this.colorTarget = mode === 'reveal' ? 1 : 0; }
      targets(this.values, this.o.mode).forEach((t, i) => { this.p[i].tr = t.r; this.p[i].tt = t.t; });
      if (reduced()) this.snap();
      this.kick();
    }
    setGhost(values) {
      if (values) {
        const tg = targets(values, 'reveal');
        this.ghost = { radii: tg.map(t => t.r), tens: tg.map(t => t.t) };
        this.ghostTarget = 1;
      } else this.ghostTarget = 0;
      if (reduced()) this.ghostT = this.ghostTarget;
      this.kick();
    }
    highlight(area) {
      this.dimTarget = this.dimTarget.map((_, a) => (area == null || a === area ? 0 : 1));
      if (reduced()) this.dim = this.dimTarget.slice();
      this.kick();
    }
    mark(cat) { this.cat = cat; this.kick(); }
    // A gentle push on one area's points; the springs do the rest.
    nudge(area, amt) { if (reduced()) return; for (let s = 0; s < 6; s++) this.p[area * 6 + s].v += (amt == null ? 0.9 : amt) * (0.7 + 0.6 * hash(s, 9)); this.kick(); }
    // Tempo (time multiplier), squeeze (overall size) and wobble (edge noise).
    mood(o) { if (o.pace != null) this.pace = o.pace; if (o.squeeze != null) this.squeeze = o.squeeze; if (o.wob != null) this.wobT = o.wob; this.kick(); }
    breathe(on) { this.breathStart = on ? performance.now() : 0; if (!on) this.scale = 1; this.kick(); }
    breathPhase() {
      if (!this.breathStart) return null;
      // Cyclic sighing: a breath in, a short top-up, then a long breath out (9 s). Balban et al. 2023, Cell Rep Med:
      // five minutes a day of exhale-emphasised cyclic sighing improved mood and lowered respiratory rate more than mindfulness.
      const s = ((performance.now() - this.breathStart) / 1000) % 9;
      return s < 2 ? { label: 'in', k: s / 2 } : s < 3 ? { label: 'top', k: s - 2 } : { label: 'out', k: (s - 3) / 6 };
    }
    snap() {
      this.p.forEach(p => { p.r = p.tr; p.v = 0; p.t = p.tt; });
      this.colorT = this.colorTarget; this.dim = this.dimTarget.slice(); this.ghostT = this.ghostTarget;
    }
    kick() { if (!this.raf && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.tick); }
    tick(ts) {
      this.raf = 0;
      const dt = Math.min(0.05, this.last ? (ts - this.last) / 1000 : 1 / 60); this.last = ts;
      const rm = reduced();
      let moving = false;
      if (!rm) this.time += dt * this.pace;
      const ease = k => Math.min(1, dt * k);
      for (let i = 0; i < N; i++) {
        const p = this.p[i];
        let bt = 0;
        if (this.cursor && !rm) {
          const da = Math.atan2(Math.sin(angleOf(i) - this.cursor.a), Math.cos(angleOf(i) - this.cursor.a));
          const near = Math.max(0, 1 - Math.abs(da) / 0.7);
          bt = 0.07 * near * near * Math.max(0, Math.min(1, 1.5 - this.cursor.d));
        }
        if (rm) { p.r = p.tr; p.t = p.tt; p.v = 0; p.b = 0; continue; }
        const acc = (p.tr - p.r) * 80 - p.v * 17; // near-critical damping: settles, never jiggles
        p.v += acc * dt; p.r += p.v * dt;
        p.t += (p.tt - p.t) * ease(5);
        p.b += (bt - p.b) * ease(7);
        if (Math.abs(p.tr - p.r) > 4e-4 || Math.abs(p.v) > 4e-4 || Math.abs(p.tt - p.t) > 2e-3 || Math.abs(bt - p.b) > 1e-3) moving = true;
      }
      const sm = (cur, tgt, k) => { const n = rm ? tgt : cur + (tgt - cur) * ease(k); if (Math.abs(tgt - n) > 2e-3) moving = true; return n; };
      this.colorT = sm(this.colorT, this.colorTarget, 2.2);
      this.ghostT = sm(this.ghostT, this.ghostTarget, 4);
      this.dim = this.dim.map((d, a) => sm(d, this.dimTarget[a], 6));
      this.sq = sm(this.sq, this.squeeze, 3); this.wob = sm(this.wob, this.wobT, 3);
      const bp = this.breathPhase();
      if (bp) {
        const e = k => 0.5 - 0.5 * Math.cos(Math.PI * k);
        this.scale = bp.label === 'in' ? 0.8 + 0.15 * e(bp.k) : bp.label === 'top' ? 0.95 + 0.05 * e(bp.k) : 1 - 0.2 * e(bp.k);
        moving = true;
      }
      this.draw();
      // No ambient motion: the signature moves only when an answer changes it, on hover, or while breathing with you.
      if (this.visible && !document.hidden && moving) this.kick();
      else this.last = 0;
    }
    draw() {
      const { ctx, canvas } = this, W = canvas.width, H = canvas.height, dpr = this.dpr;
      ctx.clearRect(0, 0, W, H);
      const R = Math.min(W, H) / 2 * (1 - this.o.pad);
      const cx = W / 2, cy = H / 2;
      const rm = reduced(), t = this.time;
      const radii = this.p.map(p => (p.r + p.b) * this.scale * this.sq);
      const tens = this.p.map(p => p.t);
      const ghost = this.ghost && this.ghostT > 0.01 ? this.ghost : null;
      const res = drawShape(ctx, { cx, cy, R, radii, tens, colorT: this.colorT, dim: this.dim, time: t, dpr, ghost, ghostT: this.ghostT, rings: this.o.rings, line: this.o.line, inner: this.inner, innerR: R * this.sq * this.scale });

      if (this.cat) {
        for (let i = 0; i < N; i++) {
          if (this.values[i] == null || KYM.classify(i, this.values[i]) !== this.cat) continue;
          ctx.beginPath(); ctx.arc(res.xs[i], res.ys[i], 5.5 * dpr, 0, TAU);
          ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.75 * dpr; ctx.strokeStyle = INK; ctx.stroke();
          ctx.beginPath(); ctx.arc(res.xs[i], res.ys[i], 2 * dpr, 0, TAU); ctx.fillStyle = INK; ctx.fill();
        }
      }
    }
  }

  /* Static SVG path of a shape, for small marks and illustrations. */
  function pathD(values, mode, size, pad) {
    const R = size / 2 * (1 - (pad == null ? 0.08 : pad)), c = size / 2;
    const tg = targets(values, mode || 'reveal');
    const [xs, ys] = pts(c, c, R, tg.map(t => t.r));
    const ts = tg.map(t => t.t), n = N, f = v => v.toFixed(2);
    let d = `M${f(xs[0])} ${f(ys[0])}`;
    for (let i = 0; i < n; i++) { const c = ctrl(xs, ys, ts, i); d += `C${f(c[0])} ${f(c[1])} ${f(c[2])} ${f(c[3])} ${f(c[4])} ${f(c[5])}`; }
    return d + 'Z';
  }

  /* Coloured static mark: six wedge-clipped copies of the path. */
  let uid = 0;
  function markSVG(values, size, opts) {
    const o = Object.assign({ line: 1.2, mode: 'reveal' }, opts || {});
    const id = 'mk' + (++uid), d = pathD(values, o.mode, size), c = size / 2;
    const wedges = FILL.map((h, a) => {
      const a0 = (-120 + a * 60) * Math.PI / 180, a1 = a0 + Math.PI / 3, r = size;
      const fillA = o.only == null || o.only === a ? h : PAPER;
      return `<path d="M${c} ${c}L${(c + Math.cos(a0) * r).toFixed(2)} ${(c + Math.sin(a0) * r).toFixed(2)}A${r} ${r} 0 0 1 ${(c + Math.cos(a1) * r).toFixed(2)} ${(c + Math.sin(a1) * r).toFixed(2)}Z" fill="${fillA}" clip-path="url(#${id})"/>`;
    }).join('');
    const fill = o.mode === 'neutral' ? `<path d="${d}" fill="${PAPER}"/>` : wedges;
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true" focusable="false"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>${fill}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.line}" stroke-linejoin="round"/></svg>`;
  }

  /* Static canvas mark with the same blended colour as the live shape. */
  function markCanvas(values, size, opts) {
    const o = Object.assign({ line: 1.4, mode: 'reveal', pad: 0.06, rings: 2, only: null, ghost: null }, opts || {});
    const d = Math.min(2, window.devicePixelRatio || 1) * (o.hi ? 2 : 1), c = document.createElement('canvas');
    c.width = Math.round(size * d); c.height = Math.round(size * d);
    c.style.width = size + 'px'; c.style.height = size + 'px'; c.setAttribute('aria-hidden', 'true');
    const tg = targets(values, o.mode), R = size * d / 2 * (1 - o.pad);
    const fills = o.only == null ? null : FILL.map((h, a) => (a === o.only ? h : PAPER));
    let ghost = null;
    if (o.ghost) { const g = targets(o.ghost, 'reveal'); ghost = { radii: g.map(t => t.r), tens: g.map(t => t.t) }; }
    drawShape(c.getContext('2d'), { cx: size * d / 2, cy: size * d / 2, R, radii: tg.map(t => t.r), tens: tg.map(t => t.t), colorT: o.mode === 'neutral' ? 0 : 1, fills, dpr: d, line: o.line, rings: o.rings, ghost });
    return c;
  }

  /* Form glyphs: round = strength, bowl = sometimes, drop = room to grow. */
  const GLYPH = {
    strength: 'M8 2.2a5.8 5.8 0 1 1 0 11.6A5.8 5.8 0 0 1 8 2.2Z',
    sometimes: 'M2.2 7.6C4.6 6 6.2 6.9 8 6.9s3.4-.9 5.8.7A5.8 5.8 0 0 1 2.2 7.6Z',
    grow: 'M8 1.4c1.4 2.6 5.3 5.6 5.3 8.7a5.3 5.3 0 0 1-10.6 0C2.7 7 6.6 4 8 1.4Z',
  };
  function glyph(cat, area, size) {
    const fill = area == null ? PAPER : FILL[area];
    return `<svg class="glyph" viewBox="0 0 16 16" width="${size || 16}" height="${size || 16}" aria-hidden="true" focusable="false"><path d="${GLYPH[cat]}" fill="${fill}" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/></svg>`;
  }

  /* A 1080×1350 poster. Only the shape, a date and the wordmark unless text is opted in. */
  async function poster(values, opts) {
    const o = Object.assign({ text: false, date: new Date() }, opts || {});
    try { await Promise.all([document.fonts.load('500 56px "Red Hat Display"'), document.fonts.load('400 26px "Red Hat Text"')]); } catch (e) {}
    const W = 1080, H = 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FBF8F3'; ctx.fillRect(0, 0, W, H);
    const tg = targets(values, 'reveal');
    const cx = W / 2, cy = 640, R = 360;
    drawShape(ctx, { cx, cy, R, radii: tg.map(t => t.r), tens: tg.map(t => t.t), colorT: 1, dpr: 2, line: 1.5, rings: 3 });
    ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic';
    ctx.font = '600 30px "Red Hat Text", system-ui, sans-serif';
    ctx.fillText('Know Your Mind', 72, 104);
    ctx.font = '400 26px "Red Hat Text", system-ui, sans-serif';
    ctx.fillStyle = '#5A534A'; ctx.textAlign = 'right';
    ctx.fillText(o.date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), W - 72, 104);
    ctx.textAlign = 'left'; ctx.fillStyle = INK;
    ctx.font = '500 56px "Red Hat Display", system-ui, sans-serif';
    ctx.fillText(o.tagline || '', 72, 1220);
    return c;
  }

  /* The outline as 36 cubic segments [x0,y0,c1x,c1y,c2x,c2y,x1,y1], in the same geometry drawShape uses. */
  function outline(cx, cy, R, radii, tens) {
    const [xs, ys] = pts(cx, cy, R, radii), out = [];
    for (let i = 0; i < xs.length; i++) out.push([xs[i], ys[i]].concat(ctrl(xs, ys, tens, i)));
    return out;
  }
  function bodyPath(ctx, cx, cy, R, radii, tens) { const [xs, ys] = pts(cx, cy, R, radii); ctx.beginPath(); trace(ctx, xs, ys, tens); }

  window.Signature = { markCanvas, MindShape, FILL, DEEP, TINT, INK, PAPER, pathD, markSVG, glyph, poster, angleOf, reduced, drawShape, targets, hash, mix, outline, bodyPath };
})();
