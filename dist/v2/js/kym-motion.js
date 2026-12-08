/* Know Your Mind · research-based section backgrounds (shared, no text). Quiet canvas layers behind content.
   One shared 10 s clock (0.1 Hz: resonance breathing ≈5.5–6 breaths/min, Lehrer & Gevirtz 2014; Mayer waves, Julien 2006).
   Types (each maps to one finding; metaphors are labelled as such in the lab):
   · breath   0.1 Hz breathing: a soft disc grows 4 s, shrinks 6 s (scale 0.84→1), sine easing (Lehrer & Gevirtz 2014; Van Diest 2014: longer exhale)
   · wave     one broad soft band every 30–50 s (Raut 2021 infraslow global wave), shares the hero brain's clock if present
   · practice one of five paths is used every 10 s (a light runs along it); used paths thicken, unused fade ~10× slower (Bliss & Lømo 1973; Draganski 2004) [metaphor]
   · wander   a point leaves its track for 46.9% of each 20 s loop, leaving a fading line, then returns (Killingsworth & Gilbert 2010) [proportion only]
   · settle   a restless field resolves into order when the section is reached (affect labelling, Lieberman 2007) [metaphor]
   · ties     ties grow one at a time from point to point; tied points brighten (social connection, Holt-Lunstad 2010) [metaphor]
   Endings (foot of the home page, one per concept): replay (Foster & Wilson 2006; Liu 2019) · dusk (Gooley 2011; Walker & van der Helm 2009)
   · fade (Ebbinghaus 1885; Murre & Dros 2015; Cepeda 2006) · rest (the hero brain at rest: default network, Raichle 2001)
   · newday (Sunward: Dai, Milkman & Riis 2014) · section type broaden (Sunward: Fredrickson & Branigan 2005)
   KYMMotion.mount(section, type, { ink, accent, alpha, cx, cy, minRatio }) → { start, stop, draw, resize } · resizes with its host, pauses off-screen, on html.motion-paused / 'kym:motion',
   and draws a still frame under prefers-reduced-motion (WCAG 2.2.2, 2.3.1: nothing flashes). */
(function () {
  const TAU = Math.PI * 2, PERIOD = 10;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = () => (document.documentElement.classList.contains('motion-paused') || document.documentElement.classList.contains('still'));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)].join(',');
  let rs = 7; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

  // breathing phase 0..1 (0 = empty, 1 = full): 4 s rise, 6 s fall, sine-eased
  const breath = (t) => { const p = ((t % PERIOD) + PERIOD) % PERIOD; return p < 4 ? ease(p / 4) : 1 - ease((p - 4) / 6); };

  const A = (rgbS, a) => `rgba(${rgbS},${clamp(a)})`;
  const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };

  // `alpha` is the layer's strength: each type draws its quietest marks near it and its focal mark at a few times it.
  const TYPES = {
    breath: { // a soft disc that grows for 4 s and shrinks for 6 s (scale 0.84 → 1)
      init() {}, still: () => 4,
      draw(s, c, t) {
        const b = breath(t), a = s.o.alpha, R = Math.min(s.W, s.H) * 0.44, r = R * (0.84 + 0.16 * b);
        const x = s.W * s.o.cx, y = s.H * s.o.cy, g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, A(s.acc, a * (1.15 + 0.55 * b))); g.addColorStop(0.55, A(s.acc, a * (0.6 + 0.35 * b))); g.addColorStop(1, A(s.acc, 0));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      },
    },
    wave: {
      init(s) { s.ph = 0.2; s.P = 40; }, step(s, dt) { s.ph += dt / s.P; if (s.ph >= 1) { s.ph -= 1; s.P = 30 + 20 * rnd(); } },
      draw(s, c) {
        const ph = window.__kymWavePhase != null ? window.__kymWavePhase : s.ph; // follow the hero brain when it is running
        const x = (ph * 1.6 - 0.3) * s.W, w = s.W * 0.55;
        const g = c.createLinearGradient(x - w, 0, x + w, 0);
        g.addColorStop(0, A(s.acc, 0)); g.addColorStop(0.5, A(s.acc, s.o.alpha)); g.addColorStop(1, A(s.acc, 0));
        c.fillStyle = g; c.fillRect(0, 0, s.W, s.H);
      },
    },
    practice: { // five paths between two points; every 10 s one is used (a soft light runs along it) and it thickens
      init(s) {
        const x0 = s.W * 0.06, x1 = s.W * 0.94, cy = s.H * s.o.cy, sp = s.H * 0.62;
        s.paths = Array.from({ length: 5 }, (_, i) => {
          const f = (i - 2) / 2; // -1 … 1
          return { x0, x1, y0: cy + f * sp * 0.12, y1: cy + f * sp * 0.12, c1: cy + f * sp * (0.55 + 0.25 * rnd()), c2: cy - f * sp * (0.2 + 0.3 * rnd()) + (rnd() - 0.5) * sp * 0.3, w: 0.06, uses: 1, run: -1 };
        });
        s.paths[2].w = 0.5; s.paths[2].uses = 3; s.next = 1.2;
      },
      still(s) { s.paths.forEach((p, i) => (p.w = [0.15, 0.4, 1, 0.25, 0.08][i])); return 0; },
      step(s, dt, t) {
        if (t >= s.next) { // well-used paths are chosen more often (use begets use)
          s.next = t + PERIOD; const tot = s.paths.reduce((q, p) => q + p.uses, 0); let r = rnd() * tot, k = 0;
          while (r > s.paths[k].uses && k < s.paths.length - 1) { r -= s.paths[k].uses; k++; }
          const p = s.paths[k]; p.uses += 1; p.run = 0;
        }
        s.paths.forEach((p) => {
          if (p.run >= 0) { p.run += dt / 2.2; p.w = Math.min(1, p.w + dt * 0.12); if (p.run > 1.25) p.run = -1; }
          else p.w = Math.max(0.06, p.w - dt * 0.264 / (PERIOD * 10)); // fades about 10× slower than it grows
        });
      },
      draw(s, c) {
        const a = s.o.alpha; c.lineCap = 'round';
        const pt = (p, u) => [bez(p.x0, s.W * 0.36, s.W * 0.64, p.x1, u), bez(p.y0, p.c1, p.c2, p.y1, u)];
        s.paths.slice().sort((p, q) => p.w - q.w).forEach((p) => {
          c.strokeStyle = A(s.ink, a * (0.9 + 2.6 * p.w)); c.lineWidth = 0.8 + 2.4 * p.w;
          c.beginPath(); c.moveTo(p.x0, p.y0); c.bezierCurveTo(s.W * 0.36, p.c1, s.W * 0.64, p.c2, p.x1, p.y1); c.stroke();
          if (p.run >= 0) { // the light runs along the path once, start to end
            const u1 = Math.min(1, p.run), u0 = Math.max(0, p.run - 0.3), fade = p.run > 1 ? 1 - (p.run - 1) / 0.25 : 1;
            c.strokeStyle = A(s.acc, a * 4.2 * ease(fade)); c.lineWidth = 2.2 + 2.4 * p.w; c.beginPath();
            for (let i = 0; i <= 14; i++) { const [x, y] = pt(p, u0 + (u1 - u0) * i / 14); i ? c.lineTo(x, y) : c.moveTo(x, y); }
            c.stroke();
          }
        });
        c.fillStyle = A(s.ink, a * 3.2); [[s.paths[0].x0, s.paths[2].y0], [s.paths[0].x1, s.paths[2].y1]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); });
      },
    },
    wander: { // a point keeps to its track, but for 46.9% of each 20 s loop it drifts away, then comes back; the drift leaves a fading line
      init(s) { s.loop = 2 * PERIOD; }, still: (s) => s.loop * 0.36,
      draw(s, c, t) {
        // sized so the furthest drift (x ×1.44, y ×1.97) still fits inside the layer
        const a = s.o.alpha, cx = s.W * s.o.cx, cy = s.H * s.o.cy, rx = Math.min(s.W * 0.31, s.H * 0.9), ry = Math.min(s.H * 0.22, rx * 0.55), L = s.loop;
        const pos = (u) => { const off = u < 0.469 ? Math.sin(Math.PI * u / 0.469) : 0, ang = u * TAU - Math.PI / 2, d = off * (0.55 + 0.25 * Math.sin(ang * 3 + 0.7));
          return [cx + Math.cos(ang) * rx * (1 + d * 0.55), cy + Math.sin(ang) * ry * (1 + d * 0.9) + off * ry * 0.25 * Math.sin(ang * 2)]; };
        c.strokeStyle = A(s.ink, a * 1.6); c.lineWidth = 1.2; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke();
        const u = ((t % L) + L) % L / L, end = Math.min(u, 0.469); // the drift so far (or the whole last drift, fading)
        c.lineWidth = 1.6; c.lineCap = 'round';
        for (let i = 0; i < 60; i++) {
          const v0 = end * i / 60, v1 = end * (i + 1) / 60, age = (u - v1) * L; if (age > 7) continue;
          const [x0, y0] = pos(v0), [x1, y1] = pos(v1); c.strokeStyle = A(s.acc, a * 3.2 * (1 - age / 7)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        }
        const [x, y] = pos(u); c.fillStyle = A(s.acc, Math.max(0.5, a * 7)); c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill();
      },
    },
    settle: { // a restless field of points resolves into calm order once the section is reached (4 s)
      init(s) {
        const n = 54, cols = 9, rows = Math.ceil(n / cols);
        s.pts = Array.from({ length: n }, (_, i) => ({ x: rnd() * s.W, y: rnd() * s.H, ph: rnd() * TAU, gx: s.W * (0.12 + 0.76 * ((i % cols) / (cols - 1))), gy: s.H * (0.2 + 0.6 * (Math.floor(i / cols) / (rows - 1))) }));
        s.k = 0;
      },
      still(s) { s.k = 1; return 0; },
      step(s, dt) { if (s.seen) s.k = Math.min(1, s.k + dt / 4); },
      draw(s, c, t) {
        const k = ease(s.k), a = s.o.alpha;
        s.pts.forEach((p) => {
          const amp = 26 * (1 - k), jx = Math.sin(t * 0.9 + p.ph) * amp, jy = Math.cos(t * 0.75 + p.ph * 1.3) * amp;
          c.fillStyle = A(s.ink, a * (2.2 + 1.4 * k)); c.beginPath(); c.arc(p.x + (p.gx - p.x) * k + jx, p.y + (p.gy - p.y) * k + jy, 2 + 0.4 * k, 0, TAU); c.fill();
        });
      },
    },
    ties: { // points link one tie at a time; each tie grows from one point to the other and both points brighten
      init(s) {
        const md = Math.min(s.W, s.H) * 0.16, P = []; // points kept apart so every tie reads as a line
        for (let tries = 0; P.length < 14 && tries < 600; tries++) { const x = (0.06 + 0.88 * rnd()) * s.W, y = (0.12 + 0.76 * rnd()) * s.H; if (P.every((p) => Math.hypot(p.x - x, p.y - y) > md)) P.push({ x, y, ph: rnd() * TAU, lit: 0 }); }
        s.pts = P; const d = (i, j) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
        // ties form outward from the middle (Prim's order of the shortest connecting tree), then a few closing loops
        let c0 = 0; P.forEach((p, i) => { if (Math.hypot(p.x - s.W / 2, p.y - s.H / 2) < Math.hypot(P[c0].x - s.W / 2, P[c0].y - s.H / 2)) c0 = i; });
        const inT = new Set([c0]), E = [];
        while (inT.size < P.length) { let best = null; inT.forEach((i) => P.forEach((_, j) => { if (!inT.has(j) && (!best || d(i, j) < best[2])) best = [i, j, d(i, j)]; })); E.push(best); inT.add(best[1]); }
        const used = new Set(E.map((e) => e[0] + '-' + e[1])), X = [];
        P.forEach((_, i) => P.forEach((_, j) => { if (j > i && !used.has(i + '-' + j) && !used.has(j + '-' + i)) X.push([i, j, d(i, j)]); }));
        s.edges = E.concat(X.sort((p, q) => p[2] - q[2]).slice(0, 5)).map((e) => ({ i: e[0], j: e[1], k: 0, on: false })); s.next = 0.8; s.n = 0;
      },
      still(s) { s.edges.slice(0, 10).forEach((e) => { e.on = true; e.k = 1; s.pts[e.i].lit = s.pts[e.j].lit = 1; }); return 0; },
      step(s, dt, t) {
        if (t >= s.next && s.n < s.edges.length) { s.edges[s.n++].on = true; s.next = t + (s.n < 4 ? 2.5 : PERIOD); } // the first few come quickly so the idea reads
        s.edges.forEach((e) => { if (!e.on || e.k >= 1) return; e.k = Math.min(1, e.k + dt / 2.4); if (e.k >= 1) { s.pts[e.i].lit = s.pts[e.j].lit = 1; s.pts[e.i].glow = s.pts[e.j].glow = 1; } });
        s.pts.forEach((p) => { if (p.glow) p.glow = Math.max(0, p.glow - dt / 2.5); });
      },
      draw(s, c, t) {
        const a = s.o.alpha, P = s.pts.map((p) => [p.x + Math.sin(t * 0.21 + p.ph) * 3, p.y + Math.cos(t * 0.17 + p.ph) * 3]);
        c.lineWidth = 1.3; c.lineCap = 'round';
        s.edges.forEach((e) => {
          if (!e.k) return; const [x0, y0] = P[e.i], [x1, y1] = P[e.j], k = ease(e.k), mx = (x0 + x1) / 2 - (y1 - y0) * 0.12, my = (y0 + y1) / 2 + (x1 - x0) * 0.12;
          c.strokeStyle = A(s.ink, a * 2.4); c.beginPath(); c.moveTo(x0, y0);
          for (let i = 1; i <= 16; i++) { const u = k * i / 16, v = 1 - u; c.lineTo(v * v * x0 + 2 * v * u * mx + u * u * x1, v * v * y0 + 2 * v * u * my + u * u * y1); }
          c.stroke();
        });
        s.pts.forEach((p, i) => {
          const [x, y] = P[i];
          if (p.glow) { const g = c.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, A(s.acc, a * 2.2 * p.glow)); g.addColorStop(1, A(s.acc, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fill(); }
          c.fillStyle = A(s.acc, a * (p.lit ? 5 : 2.6)); c.beginPath(); c.arc(x, y, p.lit ? 3.6 : 2.8, 0, TAU); c.fill();
        });
      },
    },

    broaden: { // Sunward: a narrow warm focus widens into an even wash, then rests. Metaphor for broaden: positive emotion widened the scope of attention (Fredrickson & Branigan 2005; partly supported)
      init(s) { // a quiet field of points: the wider the light, the more of the field is seen
        s.pts = []; const cols = Math.max(8, Math.round(s.W / 34)), rows = Math.max(3, Math.round(s.H / 34));
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s.pts.push({ x: s.W * ((i + 0.5) / cols) + (rnd() - 0.5) * 10, y: s.H * ((j + 0.5) / rows) + (rnd() - 0.5) * 10 });
        s.k = 0;
      },
      still(s) { s.k = 1; return 0; },
      idle: (s) => s.k >= 1, // once wide, it rests: nothing redraws
      step(s, dt) { if (s.seen) s.k = Math.min(1, s.k + dt / 5); },
      draw(s, c) {
        const k = ease(s.k), a = s.o.alpha, cx = s.W * s.o.cx, cy = s.H * s.o.cy, Rmax = Math.hypot(Math.max(cx, s.W - cx), Math.max(cy, s.H - cy));
        const R = Rmax * (0.12 + 0.88 * k), peak = a * (5.2 - 3.4 * k); // the same light, spread wider: brighter when narrow, even when wide
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, A(s.acc, peak)); g.addColorStop(0.7, A(s.acc, peak * 0.45)); g.addColorStop(1, A(s.acc, 0));
        c.fillStyle = g; c.fillRect(0, 0, s.W, s.H);
        s.pts.forEach((q) => { const dd = Math.hypot(q.x - cx, q.y - cy) / R, l = clamp(1 - dd * dd); c.fillStyle = A(s.ink, a * (0.5 + 2.6 * l)); c.beginPath(); c.arc(q.x, q.y, 1.5 + 0.5 * l, 0, TAU); c.fill(); });
      },
    },
    /* ---- endings: one per concept, at the foot of the page (mind and memory at rest) ---- */
    replay: { // Thirty-six Points: at rest the brain replays a recent path, fast and often in reverse (Foster & Wilson 2006; Liu 2019)
      init(s) {
        const n = 36; s.pts = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return { x: s.W * (0.06 + 0.88 * u), y: s.H * s.o.cy + Math.sin(u * Math.PI * 2.2 + 0.4) * s.H * 0.22 + (rnd() - 0.5) * s.H * 0.08, lit: 0 }; });
        s.next = 2; s.sweep = -1;
      },
      still: () => 0,
      idle: (s) => s.sweep < 0 && s.pts.every((p) => p.lit === 0), // between sweeps nothing changes: skip the redraw
      step(s, dt, t) {
        if (t >= s.next && s.sweep < 0) { s.sweep = 0; s.next = t + 18 + 6 * rnd(); }
        if (s.sweep >= 0) { s.sweep += dt / 1.4; const i = Math.floor((1 - Math.min(1, s.sweep)) * (s.pts.length - 1) + 0.5); if (s.pts[i]) s.pts[i].lit = 1; if (s.sweep > 1.05) s.sweep = -1; } // right to left, compressed
        s.pts.forEach((p) => { p.lit = Math.max(0, p.lit - dt / 0.6); });
      },
      draw(s, c) {
        const a = s.o.alpha; c.strokeStyle = A(s.ink, a * 0.9); c.lineWidth = 1; c.beginPath(); s.pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
        s.pts.forEach((p) => {
          if (p.lit > 0) { const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 12); g.addColorStop(0, A(s.acc, a * 3.4 * p.lit)); g.addColorStop(1, A(s.acc, 0)); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 12, 0, TAU); c.fill(); }
          c.fillStyle = p.lit > 0 ? A(s.acc, Math.max(a * 2.6, 0.85 * p.lit)) : A(s.ink, a * 2.6); c.beginPath(); c.arc(p.x, p.y, 2.2 + 1.4 * p.lit, 0, TAU); c.fill();
        });
      },
    },
    dusk: { // First Light: the day's light goes down; dim evening light and sleep let the mind settle (Gooley 2011; Walker & van der Helm 2009)
      init() {}, still: () => 8, // half set
      idle: (s, t) => t > 14.2, // set: the last frame stays, nothing redraws
      draw(s, c, t) {
        const k = ease(t / 14), hz = s.H * 0.78, sr = Math.min(s.W, s.H) * 0.16, sx = s.W * s.o.cx, sy = hz - sr * 1.1 + sr * 1.45 * k; // ends on a sliver of sun, not a grey sky
        const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, A(s.ink, 0.03 + 0.05 * k)); sky.addColorStop(1, A(s.acc, (0.22 - 0.04 * k) * s.o.alpha * 6)); c.fillStyle = sky; c.fillRect(0, 0, s.W, hz);
        c.save(); c.beginPath(); c.rect(0, 0, s.W, hz); c.clip();
        const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.2); g.addColorStop(0, A(s.acc, 0.5 * (1 - 0.35 * k))); g.addColorStop(1, A(s.acc, 0)); c.fillStyle = g; c.fillRect(0, 0, s.W, hz);
        c.fillStyle = A(s.acc, 0.9); c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); c.restore();
        c.strokeStyle = A(s.ink, 0.3); c.lineWidth = 1; c.beginPath(); c.moveTo(s.W * 0.04, hz); c.lineTo(s.W * 0.96, hz); c.stroke();
      },
    },
    fade: { // Know Thyself: ink fades as memories do, and each spaced return makes it last longer (Ebbinghaus 1885; Murre & Dros 2015; Cepeda 2006)
      init(s) { // review whenever what remains drops to ~35%; each review makes the next fade 2.4x slower
        s.rev = []; let t = 0.8, S = 2.2; for (let i = 0; i < 5; i++) { t += S * Math.log(1 / 0.35); s.rev.push({ t, S0: S }); S *= 2.4; t += 0.7; }
        s.S0 = 2.2;
      },
      still: () => 120,
      draw(s, c, t) {
        const a = s.o.alpha, y = s.H * s.o.cy, x0 = s.W * 0.12, x1 = s.W * 0.88;
        let last = 0.8, S = s.S0, inkT = 0, n = 0; s.rev.forEach((r) => { if (t >= r.t) { last = r.t + 0.7; S = r.S0 * 2.4; inkT = r.t; n++; } });
        const R = t < 0.8 ? 1 : Math.exp(-Math.max(0, t - last) / S), drawing = t < 0.8 ? t / 0.8 : t - inkT < 0.7 ? (t - inkT) / 0.7 : 1;
        const path = (u1) => { c.beginPath(); for (let i = 0; i <= 60 * u1; i++) { const u = i / 60, x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI * 3 + 0.6) * s.H * 0.12 * (1 - u * 0.4); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } };
        c.lineCap = 'round'; c.lineJoin = 'round';
        const L = Math.min(0.9, a * 4.5); // alpha sets how dark fresh ink is (.12 → .54)
        if (t >= 0.8) { c.strokeStyle = A(s.ink, L * (0.08 + 0.92 * R)); c.lineWidth = 2.4; path(1); c.stroke(); } // what remains (nothing yet while first inked)
        if (drawing < 1) { c.strokeStyle = A(s.ink, L); c.lineWidth = 2.6; path(ease(drawing)); c.stroke(); } // a return re-inks it
        const ty = s.H * 0.9; c.strokeStyle = A(s.ink, a * 1.4); c.lineWidth = 1; c.beginPath(); c.moveTo(x0, ty); c.lineTo(x1, ty); c.stroke();
        const span = s.rev[s.rev.length - 1].t + 4;
        s.rev.forEach((r, i) => { const x = x0 + (x1 - x0) * Math.min(1, r.t / span); c.fillStyle = i < n ? A(s.acc, 0.85) : A(s.ink, a * 2); c.beginPath(); c.arc(x, ty, i < n ? 3 : 2, 0, TAU); c.fill(); }); // returns come further and further apart
      },
    },
    newday: { // Sunward ending: a small sun crosses a slow day and, after a short night, rises again. Every day is a fresh start (Dai, Milkman & Riis 2014)
      init() {}, still: () => 9, // mid-morning: a hopeful still frame
      draw(s, c, t) {
        const DAY = 36, NIGHT = 3, L = DAY + NIGHT, p = ((t % L) + L) % L, u = p / DAY, a = s.o.alpha;
        const hz = s.H * 0.8, x0 = s.W * 0.08, x1 = s.W * 0.92, top = s.H * 0.16, sr = Math.max(6, Math.min(s.W, s.H) * 0.07);
        const path = (v) => [x0 + (x1 - x0) * v, hz - Math.sin(Math.PI * v) * (hz - top)];
        c.fillStyle = A(s.ink, a * 1.6); for (let i = 1; i < 40; i++) { const [x, y] = path(i / 40); c.beginPath(); c.arc(x, y, 1, 0, TAU); c.fill(); } // the day's track
        if (u <= 1) {
          const [sx, sy] = path(u), lift = Math.sin(Math.PI * u); // light follows how high the sun is
          c.save(); c.beginPath(); c.rect(0, 0, s.W, hz); c.clip();
          const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr * 5); g.addColorStop(0, A(s.acc, (0.18 + 0.22 * lift) * a * 6)); g.addColorStop(1, A(s.acc, 0)); c.fillStyle = g; c.fillRect(0, 0, s.W, hz);
          c.fillStyle = A(s.acc, 0.9); c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); c.restore();
        }
        c.strokeStyle = A(s.ink, a * 3.4); c.lineWidth = 1; c.beginPath(); c.moveTo(s.W * 0.04, hz); c.lineTo(s.W * 0.96, hz); c.stroke();
      },
    },
  };

  function mount(host, type, o = {}) {
    if (type === 'rest' && host && window.KYMHero) { // Signature: the page ends with the brain at rest; at rest the default network is active (Raichle 2001)
      const cv = document.createElement('canvas'); cv.className = 'kym-bg kym-rest'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
      host.prepend(cv); const h = window.KYMHero.create(cv, { topics: [], ink: o.ink, fill: o.fill, fieldAlpha: 0.05, pad: 0.06 }); h.setTopic('rest', 0);
      return { canvas: cv, start: h.start, stop: h.stop, draw: h.draw, resize: h.resize, hero: h, state: {} };
    }
    const T = TYPES[type]; if (!T || !host) return null;
    const cv = document.createElement('canvas'); cv.className = 'kym-bg'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.style.isolation = 'isolate'; host.prepend(cv);
    const c = cv.getContext('2d');
    const s = { o: Object.assign({ alpha: 0.08, cx: 0.5, cy: 0.5 }, o), ink: rgb(o.ink || '#2B3040'), acc: rgb(o.accent || o.ink || '#2B3040'), W: 0, H: 0, seen: false };
    let raf = 0, last = 0, t = 0, running = false, visible = false, inited = false;
    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (!r.width || !r.height) return; // mounted while hidden: the ResizeObserver sizes it once it shows
      const big = !inited || Math.abs(r.width - s.W) > 40 || Math.abs(r.height - s.H) > 40; // small reflows keep the animation's state
      s.W = r.width; s.H = r.height; cv.width = Math.round(s.W * d); cv.height = Math.round(s.H * d); c.setTransform(d, 0, 0, d, 0, 0);
      if (!inited || (big && o.reinit !== false)) { rs = 7 + type.length; T.init(s); inited = true; }
    }
    function draw() { if (!inited) return; c.clearRect(0, 0, s.W, s.H); T.draw(s, c, t); }
    function frame(now) { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; t += dt; if (inited) { T.step && T.step(s, dt, t); const idle = T.idle && T.idle(s, t); if (!idle || !s._idle) draw(); s._idle = idle; } if (running) raf = requestAnimationFrame(frame); }
    function start() { if (running || !visible) return; if (reduce() || paused()) { if (inited && T.still) { const ts = T.still(s); if (ts != null) t = ts; } draw(); return; } running = true; last = 0; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    // o.minRatio: share of the host that must be on screen before it animates (default: any part, with a 60px margin)
    const minR = o.minRatio || 0;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting && en.intersectionRatio >= minR; if (visible) { s.seen = true; start(); } else stop(); },
      minR ? { threshold: [0, minR] } : { rootMargin: '60px' }).observe(host);
    let rt = 0; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { size(); if (inited) { if (!running && (reduce() || paused()) && T.still) { const ts = T.still(s); if (ts != null) t = ts; } draw(); } }, 120); }).observe(host); // sized late (mounted hidden): still frame, not the first unsettled one
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    addEventListener('kym:motion', () => (paused() ? (stop(), draw()) : start()));
    return { canvas: cv, start, stop, draw, resize: () => { size(); draw(); }, state: s };
  }

  window.KYMMotion = { mount, TYPES: Object.keys(TYPES), PERIOD, breath };
})();
