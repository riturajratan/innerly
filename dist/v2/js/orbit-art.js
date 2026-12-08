/* Section background art in the report shape's language: large, faint stipple orbits behind a section (never an object of
   their own). Ink dots, one ring per area, six arcs per ring, seen at a slant; the near half of each ring is denser, like an
   engraving. One canvas per section, drawn in 2D (no WebGL), animating only while the section is on screen.
     settle   · the arcs start as a tangle and settle into calm rings once, then hold still (Notice → Reflect)
     practice · the arcs fill in one at a time, as answers do in the check-in, then fade and begin again
     ties     · two people's orbits, their outer rings crossing (the outer rings in the accent colour)
     breath   · one set of orbits, breathing slowly (one breath every 10 s)
   KYMOrbitArt.mount(host, type, { alpha, accent, cx, cy, r, colours, centerEl, managed }) → { start, stop, draw }. cx, cy, r are shares
   of the host (centerEl: centre on that element instead); managed: the page's motion budget starts and stops it. */
(function () {
  const TAU = Math.PI * 2, INK = [30, 26, 23];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => x * x * (3 - 2 * x);
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const DEFAULTS = {
    settle: { cx: 0.9, cy: 0.16, r: 0.5 },
    practice: { cx: 0.97, cy: 0.1, r: 0.4 },
    ties: { cx: 0.9, cy: 0.16, r: 0.32, cx2: 1.08, cy2: 0.8 },
    breath: { cx: 0.5, cy: 0.5, r: 0.5 },
  };

  function mount(host, type, opts = {}) {
    const o = Object.assign({ alpha: 0.1, accent: '#4F55B5' }, DEFAULTS[type] || DEFAULTS.breath, opts);
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'orbit-art';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still');
    let W = 0, H = 0, dpr = 1, dots = [], raf = 0, running = false, t0 = 0, t = 0, last = 0, seen = false, settleT = null;
    let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const accent = hex(o.accent), cols = (o.colours || []).map(hex);

    // one system: rings round (cx, cy) in CSS px; every dot keeps its ring, arc, angle and place across the ring's thin band
    function system(cx, cy, R, sys) {
      for (let a = 0; a < 6; a++) {
        const Ra = R * (0.34 + 0.132 * a), lean = (((a * 3) % 5) - 2) * 0.045 + (sys ? 0.25 : 0), k = 0.44 + 0.02 * ((a * 2) % 3);
        const len = TAU * Ra * 0.75, n = Math.round(len / 1.15);
        for (let i = 0; i < n; i++) {
          const j = Math.floor(rnd() * 6), u = rnd(), span = TAU / 6 - 0.09, th = (j + 0.5) * TAU / 6 + (u - 0.5) * span + a * 0.6;
          dots.push({ sys, a, j, cx, cy, Ra, lean, k, th, env: Math.pow(Math.sin(Math.PI * u), 0.5), row: (rnd() - 0.5) * 2, ph: rnd() * TAU, s: 0.55 + 0.6 * rnd(), q: rnd() });
        }
      }
    }
    function build() {
      dots = []; sd = 7;
      const m = Math.max(W, H * 1.2);
      system(W * o.cx, H * o.cy, m * o.r, 0);
      if (type === 'ties') system(W * o.cx2, H * o.cy2, m * o.r * 0.9, 1);
    }
    function size() {
      const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (o.centerEl) { const c = o.centerEl.getBoundingClientRect(); o.cx = (c.left + c.width / 2 - r.left) / W; o.cy = (c.top + c.height / 2 - r.top) / H; }
      build();
    }

    // per-type state at time t (seconds since first seen)
    function stateAt(d) {
      let tangle = 0, vis = 1, scale = 1, col = INK, a = 1;
      if (type === 'settle') tangle = settleT == null ? 1 : 1 - ease(clamp((t - settleT) / 5));
      else if (type === 'practice') { const cyc = t % 26, q = d.a * 6 + d.j, on = clamp((cyc - q * 0.5) / 0.6); vis = ease(on) * (1 - ease(clamp((cyc - 23.5) / 2.2))); if (cols.length) col = cols[d.a]; }
      else if (type === 'ties') { if (d.a >= 4) { col = accent; a = 1.25; } }
      else if (type === 'breath') scale = 1 + 0.03 * Math.sin(TAU * t / 10);
      return { tangle, vis, scale, col, a };
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const turn = t * 0.012, fade = 90;
      for (const d of dots) {
        const S = stateAt(d); if (S.vis <= 0.01) continue;
        const th = d.th + turn * (d.sys ? -1 : 1) * (1 + d.a * 0.12);
        const coil = S.tangle * 26 * d.env, ps = d.ph + th * 9 + t * 1.4;
        const rr = (d.Ra + d.row * 1.4 + coil * Math.cos(ps)) * S.scale, lift = coil * Math.sin(ps) * 0.8;
        const lx = Math.cos(th) * rr, ly = Math.sin(th) * rr * d.k - lift;
        const x = d.cx + lx * Math.cos(d.lean) - ly * Math.sin(d.lean), y = d.cy + lx * Math.sin(d.lean) + ly * Math.cos(d.lean);
        if (x < -2 || y < -2 || x > W + 2 || y > H + 2) continue;
        const near = 0.55 + 0.45 * Math.sin(th);                         // the near half is the darker half of the engraving
        if (d.q > 0.35 + 0.65 * near) continue;
        const edge = clamp(Math.min(x, W - x, y, H - y) / fade);
        const al = o.alpha * S.a * S.vis * edge * (0.6 + 0.6 * near) * (1 - 0.35 * S.tangle);
        if (al < 0.004) continue;
        ctx.fillStyle = `rgba(${S.col[0]},${S.col[1]},${S.col[2]},${al.toFixed(3)})`;
        const s = d.s; ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    function frame(now) {
      if (!running) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      if (dt === 0 || now - (frame.prev || 0) >= 33) { t += dt + (frame.acc || 0); frame.acc = 0; frame.prev = now; draw(); } else frame.acc = (frame.acc || 0) + dt;
      if (type === 'settle' && settleT != null && t - settleT > 5.2) { running = false; return; } // settled: hold still
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (reduce()) { t = type === 'practice' ? 20 : 0; settleT = -10; draw(); return; }
      if (type === 'settle' && settleT == null) settleT = t + 0.4;
      if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size(); t = 0; draw();
    new ResizeObserver(() => { size(); draw(); }).observe(host);
    if (!o.managed) new IntersectionObserver(([e]) => { if (e.intersectionRatio >= (o.minRatio || 0.25)) { seen = true; start(); } else stop(); }, { threshold: [0, o.minRatio || 0.25] }).observe(host);
    addEventListener('kym:motion', () => { if (reduce()) { stop(); start(); } });
    return { canvas: cv, start, stop, draw };
  }
  window.KYMOrbitArt = { mount };
})();
