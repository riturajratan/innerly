/* Check-in progress: one neutral six-lobed outline, the same for everyone, traced a stroke per answer. Each answered
   question's slice is drawn in the report shape's own material and colours (paper, the six area colours at 82%, light in the
   centre, contour lines, soft shadow, hairline edge), so the last answer completes the full mark.
   · show THAT you answered, never WHAT: colour marks which areas are covered, the same for everyone; the personal shape
     belongs to the report (context effects: Tourangeau, Rips & Rasinski 2000)
   · honest, steady progress: every answer moves it by the same amount (Villar, Callegaro & Yang 2013)
   KYMProgress.create(canvas, { areas, ink, font, fills:[6 colours] }) → { set(n), resize(), destroy(), n } */
(function () {
  const TAU = Math.PI * 2, DUR = 0.7;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  const hex = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  const mix = (h1, h2, k) => { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(p(h1, i) + (p(h2, i) - p(h1, i)) * k).toString(16).padStart(2, '0')).join(''); };
  const fs = (W, H, base) => Math.round(clamp(Math.min(W, H) / 28, 12, base));

  const STYLES = {
    traced(c, W, H, n, k, done, o) {
      const cx = W / 2, cy = H * 0.52, R = Math.min(W, H) * 0.33, ink = o.ink, A = o.areas, cur = Math.min(5, Math.floor(n / 6));
      const rad = (t) => R * (0.78 + 0.16 * Math.cos(6 * t) + 0.04 * Math.cos(12 * t + 0.6)); // the same neutral outline for everyone
      const pt = (t) => [cx + Math.cos(t) * rad(t), cy + Math.sin(t) * rad(t)];
      const t0 = (a) => -Math.PI / 2 + (a - 0.5) * TAU / 6;
      const loop = () => { c.beginPath(); for (let i = 0; i <= 240; i++) { const [x, y] = pt(i / 240 * TAU); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
      if (o.fills && n > 0) { // each answered slice is drawn in the report shape's own material (shape.js drawShape)
        const F = o.fills, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
        const STOPS = [[0, mix(F[5], F[0], 0.5)]].concat(F.map((h, a) => [(30 + a * 60) / 360, h]), [[1, mix(F[5], F[0], 0.5)]]);
        const colAt = (u) => { let j = 1; while (j < STOPS.length - 1 && STOPS[j][0] < u) j++; const [ua, ca] = STOPS[j - 1], [ub, cb] = STOPS[j]; return mix(ca, cb, (u - ua) / ((ub - ua) || 1)); };
        const cov = (q) => (q < n ? ease(k(q)) : 0); // how much of each question's slice is in
        const rgba = (h, a) => `rgba(${rgb(h).join(',')},${a.toFixed(3)})`;
        const conic = (ctx, col, al) => { // a conic fill with one stop per question
          if (!ctx.createConicGradient) return col(0.5, 1);
          const g = ctx.createConicGradient(t0(0), cx, cy), seam = (al(35) + al(0)) / 2;
          g.addColorStop(0, col(0, seam)); for (let q = 0; q < 36; q++) { const u = (q + 0.5) / 36; g.addColorStop(u, col(u, al(q))); } g.addColorStop(1, col(1, seam));
          return g;
        };
        // the full material on its own layer: paper, colour (82%), light in the centre, contour lines, inner light rim
        const L = o._layer || (o._layer = document.createElement('canvas'));
        if (L.width !== c.canvas.width || L.height !== c.canvas.height) { L.width = c.canvas.width; L.height = c.canvas.height; }
        const x = L.getContext('2d'); x.setTransform(c.getTransform()); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
        const path = (ctx, sc) => { ctx.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * TAU, r = rad(t) * sc; i ? ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r) : ctx.moveTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } ctx.closePath(); };
        path(x, 1); x.fillStyle = '#FFFDF9'; x.fill();
        path(x, 1); x.globalAlpha = 0.82; x.fillStyle = conic(x, (u, a) => rgba(colAt(u), a), () => 1); x.fill(); x.globalAlpha = 1;
        const dg = x.createRadialGradient(cx - R * 0.08, cy - R * 0.12, R * 0.05, cx, cy, R * 1.02);
        dg.addColorStop(0, 'rgba(255,253,249,0.72)'); dg.addColorStop(0.45, 'rgba(255,253,249,0.18)'); dg.addColorStop(0.8, 'rgba(255,253,249,0)'); dg.addColorStop(1, 'rgba(30,26,23,0.07)');
        path(x, 1); x.fillStyle = dg; x.fill();
        x.strokeStyle = ink; x.lineWidth = 1; x.globalAlpha = 0.075; for (let r = 1; r <= 3; r++) { path(x, 1 - r * 0.21); x.stroke(); } x.globalAlpha = 1;
        x.save(); path(x, 1); x.clip(); path(x, 1); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.stroke(); x.restore();
        // keep only the answered slices, then set the layer on the page with the report shape's soft shadow
        x.globalCompositeOperation = 'destination-in';
        if (x.createConicGradient) { x.fillStyle = conic(x, (u, a) => `rgba(0,0,0,${a.toFixed(3)})`, cov); x.fillRect(0, 0, W, H); }
        else { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R * 1.4, t0(0), t0(0) + TAU * n / 36); x.closePath(); x.fill(); }
        x.globalCompositeOperation = 'source-over';
        c.save(); c.shadowColor = 'rgba(30,26,23,0.13)'; c.shadowBlur = R * 0.16 * (c.getTransform().a || 1); c.shadowOffsetY = R * 0.05 * (c.getTransform().a || 1);
        c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L, 0, 0); c.restore();
      }
      c.setLineDash([2, 5]); c.strokeStyle = hex(ink, 0.22); c.lineWidth = 1; loop(); c.stroke(); c.setLineDash([]);
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (let q = 0; q < n; q++) {
        const a = Math.floor(q / 6), s = q % 6, kk = ease(k(q)), Aa = t0(a) + s * TAU / 36, B = Aa + TAU / 36 * kk;
        const live = n < 36 && a === cur; c.strokeStyle = live ? A[a].color : hex(ink, 0.78); c.lineWidth = live ? 1.6 : 1.1; c.beginPath();
        for (let i = 0; i <= 10; i++) { const [x, y] = pt(Aa + (B - Aa) * i / 10); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      }
      if (n < 36) { const [x, y] = pt(t0(cur) + (n % 6) * TAU / 36); c.fillStyle = A[cur].color; c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); } // the pen
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (o.labels) A.forEach((ar, a) => { const th = -Math.PI / 2 + a * TAU / 6; c.font = `500 ${fs(W, H, 14)}px ${o.font}`; c.fillStyle = a === cur && n < 36 ? ink : hex(ink, 0.6); c.fillText(ar.short, cx + Math.cos(th) * R * 1.27, cy + Math.sin(th) * R * 1.17); });
      if (o.count) { c.font = `500 ${fs(W, H, 18) + 2}px ${o.countFont}`; c.fillStyle = hex(ink, 0.85); c.fillText(`${n} / 36`, cx, cy); }
    },
  };

  function create(canvas, opts = {}) {
    const o = Object.assign({ style: 'traced', ink: '#1E2330', font: 'system-ui, sans-serif', countFont: null, count: true, labels: true, bg: null }, opts);
    o.areas = o.areas || (window.KYM && window.KYM.AREAS); o.countFont = o.countFont || o.font;
    const draw1 = STYLES.traced, c = canvas.getContext('2d'), usesDone = /\bdone > 0/.test(String(draw1)); // 'ink' and 'dawn' have no completion animation
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-paused') || document.documentElement.classList.contains('still');
    const born = new Array(36).fill(-10); let n = 0, doneAt = null, raf = 0, W = 0, H = 0;
    const now = () => performance.now() / 1000;
    function size() { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); }
    function render() {
      const t = now(), still = reduce(), k = (q) => (still ? 1 : clamp((t - born[q]) / DUR)), done = doneAt == null ? 0 : still ? 1 : clamp((t - doneAt - 0.5) / 2.5);
      c.clearRect(0, 0, W, H); if (o.bg) { c.fillStyle = o.bg; c.fillRect(0, 0, W, H); }
      if (W && H) draw1(c, W, H, n, k, done, o);
      const shown = W > 0 && H > 0 && canvas.isConnected && canvas.getClientRects().length > 0; // hidden: stop; the ResizeObserver redraws when it shows
      const busy = !still && shown && (born.some((b) => t - b < DUR) || (usesDone && doneAt != null && t - doneAt < 3.1));
      raf = busy ? requestAnimationFrame(render) : 0;
    }
    function set(m, animate = true) {
      m = clamp(Math.round(m), 0, 36); const t = now();
      for (let q = n; q < m; q++) born[q] = animate && m - n === 1 ? t : -10; // one new answer animates in; jumps land at once
      for (let q = m; q < n; q++) born[q] = -10;
      n = m; doneAt = n === 36 ? (doneAt ?? (animate ? t : -10)) : null;
      if (!raf) raf = requestAnimationFrame(render);
    }
    size(); const ro = new ResizeObserver(() => { size(); if (!raf) raf = requestAnimationFrame(render); }); ro.observe(canvas);
    addEventListener('kym:motion', () => { if (!raf) raf = requestAnimationFrame(render); });
    raf = requestAnimationFrame(render);
    return { set, resize: () => { size(); render(); }, destroy: () => { cancelAnimationFrame(raf); ro.disconnect(); }, get n() { return n; } };
  }

  window.KYMProgress = { create, STYLES: Object.keys(STYLES) };
})();
