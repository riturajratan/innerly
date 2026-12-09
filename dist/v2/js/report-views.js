/* Report picture: the sample report's 36 answers as the full report's own wheel (six areas round a centre, one mark per
   answer), drawn as glass. It reads the same data as the rest of the page (six areas × six answers; each answer is a strength,
   sometimes, or room to grow, via KYM.classify) and has these pieces round it:
     the count      "20 / 36 answers show strengths" (live copy)
     the readout    the answer that is chosen: its area, its label, its answer and group, so on a phone you see what you tapped
     the tiles      the three groups with their counts; they are the legend, and choosing one picks its first answer
   KYMReportViews.create(name, host, ctx) → { render(vals, sel), mark(cat) }
     ctx = { K, C, pickQ(i), answer(v), pickGroup(cat), reduced() }    sel = { q, group, changed }  (changed: the answer that just changed) */
(function () {
  const CATS = ['strength', 'sometimes', 'grow'];
  const COL = { strength: '#9ED870', sometimes: '#FFFDF9', grow: '#FF9BB3' }; // the report's three colours (as in the bar)
  const HI = { strength: '#E6F7D6', sometimes: '#FFFFFF', grow: '#FFE0E8' }, LO = { strength: '#7DBA4F', sometimes: '#E4DCCF', grow: '#EE7895' };
  const INK = '#1E1A17', NS = 'http://www.w3.org/2000/svg';
  // the same marks as Signature.glyph(): round = strength, bowl = sometimes, drop = room to grow (shape as well as colour)
  const GLYPH = {
    strength: 'M8 2.2a5.8 5.8 0 1 1 0 11.6A5.8 5.8 0 0 1 8 2.2Z',
    sometimes: 'M2.2 7.6C4.6 6 6.2 6.9 8 6.9s3.4-.9 5.8.7A5.8 5.8 0 0 1 2.2 7.6Z',
    grow: 'M8 1.4c1.4 2.6 5.3 5.6 5.3 8.7a5.3 5.3 0 0 1-10.6 0C2.7 7 6.6 4 8 1.4Z',
  };
  const v = (k, a) => `var(--${k}${a + 1})`; // a = fill, d = deep (text), t = tint (grounds)
  const states = (K, vals) => vals.map((x, i) => K.classify(i, x));

  // one set of glossy fills for every picture: lit from the top left, like the glass head
  function defs() {
    if (document.getElementById('rv-defs')) return;
    const box = document.createElement('div');
    box.innerHTML = `<svg id="rv-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
      ${CATS.map(c => `<radialGradient id="rvg-${c}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${HI[c]}"/><stop offset=".5" stop-color="${COL[c]}"/><stop offset="1" stop-color="${LO[c]}"/></radialGradient>`).join('')}
      <filter id="rv-lift" x="-50%" y="-50%" width="200%" height="210%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.1" flood-color="${INK}" flood-opacity=".22"/></filter>
    </defs></svg>`;
    document.body.appendChild(box.firstElementChild);
  }
  const bead = (c, cls = 'rv-mk') => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${GLYPH[c]}" fill="url(#rvg-${c})" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" filter="url(#rv-lift)"/></svg>`;

  /* ---------- the pieces round every picture ---------- */
  function countLine(ctx, sum) {
    return `<p class="strong-line rv-count"><b>${ctx.C.checkin.count.replace('{n}', sum.strength)}</b><span>${ctx.C.report.showStrengths}</span></p>`;
  }
  function readout(ctx, vals, i, st) {
    if (i == null) return '';
    const { K } = ctx, q = K.QUESTIONS[i], c = st[i], ar = K.AREAS[q.area];
    // on a phone the question card sits two screens below the picture, so the answer can be changed right here (shown ≤960px)
    const scale = `<span class="dscale rv-read-scale" role="radiogroup" aria-label="${ctx.C.report.change}">${K.SCALE.map((s, n) =>
      `<button type="button" role="radio" data-v="${n}" aria-checked="${n === vals[i]}">${s}</button>`).join('')}</span>`;
    return `<div class="rv-read" style="--d:${v('d', q.area)};--t:${v('t', q.area)}"><span class="rv-read-area"><i style="background:${v('a', q.area)}"></i>${ar.name}</span>` +
      `<span class="rv-read-q">${bead(c)}<b>${q.label}</b></span><span class="rv-read-a"><span class="rv-read-v">${K.SCALE[vals[i]]} · </span>${ctx.C.report.cats[c]}</span>${scale}</div>`;
  }
  function tiles(ctx, sum, group, mark) {
    return `<div class="cats rv-tiles">${CATS.map(c => `<button class="cat" type="button" data-cat="${c}" aria-pressed="${c === group}">${mark(c)}<b>${sum[c]}</b><span>${ctx.C.report.cats[c]}</span></button>`).join('')}</div>`;
  }
  const note = ctx => `<p class="rv-note">${ctx.C.report.dotNote}</p>`;
  const label = (ctx, vals, i, c) => `${ctx.K.QUESTIONS[i].label}: ${ctx.K.SCALE[vals[i]]}, ${ctx.C.report.cats[c]}`;
  function pulse(el, ctx) { if (!el || ctx.reduced()) return; el.classList.remove('pulse'); void el.getBoundingClientRect(); el.classList.add('pulse'); }
  function wire(root, ctx, api) {
    root.addEventListener('click', e => {
      const n = e.target.closest('.rv-read [data-v]');
      if (n) { ctx.answer(+n.dataset.v); const f = root.querySelector(`.rv-read [data-v="${n.dataset.v}"]`); if (f && !e.detail) f.focus({ preventScroll: true }); return; } // the card is redrawn; a keyboard keeps its place
      const q = e.target.closest('[data-q]'); if (q) { ctx.pickQ(+q.dataset.q); return; }
      const c = e.target.closest('[data-cat]'); if (c) { ctx.pickGroup(c.dataset.cat); return; }
      const a = e.target.closest('[data-area]'); if (a) ctx.pickQ(+a.dataset.area * 6); // an area: its first answer
    });
    root.addEventListener('keydown', e => { // svg marks are not buttons, so Enter and Space choose them here
      const q = e.target.closest('g[data-q]'); if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ctx.pickQ(+q.dataset.q); }
    });
    root.addEventListener('pointerover', e => { const c = e.target.closest('[data-cat]'); api.mark(c ? c.dataset.cat : null); });
    root.addEventListener('pointerleave', () => api.mark(null));
  }
  function shell(host, cls, picture, withNote) {
    defs();
    host.innerHTML = `<div class="rv ${cls}"><div class="rv-head"></div>${picture}<div class="rv-readbox"></div><div class="rv-foot"></div>${withNote ? '<div class="rv-notebox"></div>' : ''}</div>`;
    return host.firstElementChild;
  }
  function frame(root, ctx, vals, sel, st, sum, mark) {
    root.querySelector('.rv-head').innerHTML = countLine(ctx, sum);
    root.querySelector('.rv-readbox').innerHTML = readout(ctx, vals, sel.q, st);
    if (mark) root.querySelector('.rv-foot').innerHTML = tiles(ctx, sum, sel.group, mark);
    const nb = root.querySelector('.rv-notebox'); if (nb && !nb.firstChild) nb.innerHTML = note(ctx);
    if (sel.changed != null) pulse(root.querySelector('.rv-read'), ctx);
  }

  /* ---------- wheel: the full report's own picture, as glass ---------- */
  function wheel(host, ctx) {
    const { K } = ctx, R = 170, H = 230;
    const root = shell(host, 'rv-wheel', `<div class="rv-wheel-box"><svg viewBox="${-H} ${-H} ${2 * H} ${2 * H}" role="group" aria-label="${ctx.C.report.picture}"><defs>${K.AREAS.map((ar, a) =>
      `<radialGradient id="rvp-${a}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}"><stop offset=".2" stop-color="#fff"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".62"/></radialGradient>`).join('')}</defs></svg>
      <div class="rv-hub" aria-hidden="true"><canvas></canvas></div>${K.AREAS.map((ar, a) => `<button class="rv-alabel" type="button" data-area="${a}" style="--d:${v('d', a)};--t:${v('t', a)}">${ar.short}</button>`).join('')}</div>`, true);
    const svg = root.querySelector('svg'), sectors = [], dots = [];
    // CSS variables do not resolve inside SVG gradient stops everywhere, so each petal's tint is read once and written in
    const cs = getComputedStyle(document.documentElement);
    svg.querySelectorAll('radialGradient stop:first-child').forEach((s, a) => s.setAttribute('stop-color', cs.getPropertyValue(`--t${a + 1}`).trim() || '#fff'));
    const mk = (tag, at, parent) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); parent.appendChild(n); return n; };
    mk('circle', { r: R + 14, class: 'rv-rim' }, svg);
    K.AREAS.forEach((ar, a) => {
      const base = (-90 + a * 60) * Math.PI / 180, w = 26.5 * Math.PI / 180, r0 = 0.24 * R, r1 = R;
      const p = (r, t) => `${(Math.cos(t) * r).toFixed(2)} ${(Math.sin(t) * r).toFixed(2)}`;
      const g = mk('g', { class: 'rv-sector', 'data-area': a, style: `--lx:${(Math.cos(base) * 7).toFixed(2)}px;--ly:${(Math.sin(base) * 7).toFixed(2)}px;--dd:${v('d', a)}` }, svg);
      mk('path', { class: 'rv-petal', fill: `url(#rvp-${a})`, d: `M${p(r0, base - w * 0.7)} L${p(r1, base - w)} A${r1} ${r1} 0 0 1 ${p(r1, base + w)} L${p(r0, base + w * 0.7)} A${r0} ${r0} 0 0 0 ${p(r0, base - w * 0.7)} Z` }, g);
      sectors.push(g);
    });
    K.QUESTIONS.forEach((q, i) => {
      const pt = K.wheelPoint(i, R), g = mk('g', { class: 'rv-dot', 'data-q': i, transform: `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`, tabindex: 0, role: 'button' }, sectors[q.area]);
      mk('circle', { r: 18, class: 'rv-ring' }, g);
      const inner = mk('g', { class: 'rv-pop' }, g);
      const path = mk('path', { transform: 'translate(-13 -13) scale(1.625)', 'stroke-width': 1.05, stroke: INK, 'stroke-linejoin': 'round', filter: 'url(#rv-lift)' }, inner);
      dots.push({ g, path });
    });
    // area names just beyond each petal's tip
    root.querySelectorAll('.rv-alabel').forEach((el, a) => { const p = K.areaLabelPoint(a, R + 40); el.style.left = (50 + p.x / (2 * H) * 100) + '%'; el.style.top = (50 + p.y / (2 * H) * 100) + '%'; });
    // the hub: the site's small stipple brain, in a glass disc
    const hub = root.querySelector('.rv-hub canvas'); let hw = 0;
    const drawHub = () => { const B = window.KYMBrainMark, s = hub.clientWidth; if (!B || !s || s === hw) return; hw = s; const r = Math.min(2, devicePixelRatio || 1); hub.width = hub.height = Math.round(s * r); B.draw(hub.getContext('2d'), hub.width / 2, hub.height / 2, hub.width * 0.34, r * 1.1, { small: true }); };
    if ('ResizeObserver' in window) new ResizeObserver(drawHub).observe(hub); else setTimeout(drawHub, 0);
    const api = {
      render(vals, sel) {
        const st = states(K, vals), sum = K.summarize(vals), area = sel.q != null ? K.QUESTIONS[sel.q].area : null;
        dots.forEach((d, i) => {
          const c = st[i]; d.path.setAttribute('d', GLYPH[c]); d.path.setAttribute('fill', `url(#rvg-${c})`); d.g.dataset.c = c;
          d.g.classList.toggle('on', i === sel.q); d.g.setAttribute('aria-label', label(ctx, vals, i, c)); d.g.setAttribute('aria-pressed', String(i === sel.q));
          if (i === sel.changed) pulse(d.g, ctx);
        });
        sectors.forEach((g, a) => g.classList.toggle('on', a === area));
        root.querySelectorAll('.rv-alabel').forEach((l, a) => l.setAttribute('aria-pressed', String(a === area)));
        frame(root, ctx, vals, sel, st, sum, c => bead(c));
      },
      mark(cat) { root.dataset.mark = cat || ''; },
    };
    wire(root, ctx, api);
    return api;
  }

  window.KYMReportViews = { names: ['wheel'], create(name, host, ctx) { return { wheel }[name](host, ctx); } };
})();
