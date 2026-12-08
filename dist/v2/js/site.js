/* Signature — shared chrome. Every visible word comes from copy.js (window.KYM_COPY). */
(function () {
  const S = window.Signature, K = window.KYM, C = window.KYM_COPY;
  const get = p => p.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  window.copyOf = get;

  // Sentence case for strings the live site stores in capitals (casing only; the words never change).
  const sc = t => (/\p{Ll}/u.test(t) ? t : t.toLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu, (m, p, c) => p + c.toUpperCase()));
  window.sentenceCase = sc;

  // Live copy into [data-c="path.to.string"]; [data-sc] shows it in sentence case.
  const fill = root => (root || document).querySelectorAll('[data-c]').forEach(el => { const v = get(el.dataset.c); if (typeof v === 'string') el.textContent = el.hasAttribute('data-sc') ? sc(v) : v; });
  window.fillCopy = fill;

  // A 'settle' layer resolves once (4 s), then holds still: stop drawing once it has settled rather than loop a still frame.
  window.kymSettleOnce = (h, el, min) => {
    if (!h || !el) return;
    let tm = 0, on = false;
    const halt = () => { clearTimeout(tm); if (h.state.k >= 1) h.stop(); else if (on && !document.documentElement.classList.contains('still')) tm = setTimeout(halt, 500); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting && e.intersectionRatio >= min; halt(); }, { threshold: [0, min] }).observe(el);
    addEventListener('kym:motion', halt); document.addEventListener('visibilitychange', halt);
  };

  // Footer, built from the live columns.
  const HREF = {
    'How it works': 'https://knowyourmind.ai/how-it-works', 'Sample report': 'https://knowyourmind.ai/report-preview',
    'FAQs': 'https://knowyourmind.ai/faq', 'Self-reflection guide': 'https://knowyourmind.ai/self-reflection-check-in',
    'Journaling prompts': 'https://knowyourmind.ai/journaling-prompts-for-overthinking', 'Start a check-in ↗': 'checkin.html',
    'My reports': 'https://knowyourmind.ai/?view=history', 'My account': 'https://knowyourmind.ai/?account=1',
    'Privacy policy': 'https://knowyourmind.ai/privacy', 'Terms of use': 'https://knowyourmind.ai/terms', 'Feedback': 'https://knowyourmind.ai/',
  };
  const foot = document.querySelector('[data-foot]');
  if (foot) {
    const F = C.footer;
    foot.innerHTML = `<div class="wrap">
      <div class="foot-grid">
        <div class="foot-brand">
          <a class="brand" href="#top"><span class="brand-mark" data-mark></span><span class="brand-word">${F.brand}</span></a>
          <p class="foot-tag">${F.tagline}</p><p>${F.body}</p><p class="foot-pace">${F.pace}</p>
        </div>
        ${F.cols.map((col, k) => `<nav aria-labelledby="fh${k}"><h2 id="fh${k}">${sc(col.h)}</h2><ul>${col.links.map(l =>
          l === 'Analytics preferences' ? `<li><button type="button" data-analytics-prefs>${l}</button></li>`
          : l === 'Pause motion' ? `<li><button type="button" data-motion aria-pressed="false">${l}</button></li>`
          : `<li><a href="${HREF[l] || '#'}">${l}</a></li>`).join('')}</ul></nav>`).join('')}
      </div>
      <div class="foot-base"><span>${F.copyright}</span><span>${F.disclaimer}</span><a href="#top">${F.top}</a></div>
    </div>`;
  }

  // Analytics toast
  const toast = document.querySelector('[data-toast]');
  if (toast) {
    const A = C.analytics;
    toast.innerHTML = `<strong id="toast-t">${A.title}</strong><p>${A.body}</p>
      <div class="toast-actions"><button class="btn btn-line btn-s" type="button" data-consent="no">${A.no}</button><button class="btn btn-ink btn-s" type="button" data-consent="yes">${A.yes}</button></div>`;
  }
  fill();

  // Brand marks: a small sample shape.
  document.querySelectorAll('[data-mark]').forEach(el => {
    const sz = el.getBoundingClientRect().width || 30;
    el.replaceChildren(S.markCanvas(K.SAMPLES.everyday.v, sz, { line: 1.3, rings: 0, pad: 0.04 }));
  });

  // A+ (larger text)
  if (K.store.get('kym4:large')) document.documentElement.classList.add('large');
  document.querySelectorAll('[data-aa]').forEach(b => {
    b.setAttribute('aria-pressed', String(document.documentElement.classList.contains('large')));
    b.addEventListener('click', () => {
      const on = document.documentElement.classList.toggle('large');
      K.store.set('kym4:large', on);
      document.querySelectorAll('[data-aa]').forEach(x => x.setAttribute('aria-pressed', String(on)));
      window.dispatchEvent(new Event('resize'));
    });
  });

  // Pause motion (live footer control): stills every shape, network and transition.
  const root = document.documentElement;
  const setStill = on => {
    root.classList.toggle('still', on);
    document.querySelectorAll('[data-motion]').forEach(x => x.setAttribute('aria-pressed', String(on)));
    window.dispatchEvent(new Event('kym:motion'));
  };
  if (K.store.get('kym4:still')) setStill(true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-motion]'); if (!b) return;
    const on = !root.classList.contains('still'); K.store.set('kym4:still', on); setStill(on);
  });

  // Language (the twenty live names)
  const CODES = ['en', 'hi', 'zh', 'es', 'fr', 'ar', 'bn', 'pt', 'ru', 'ur', 'id', 'de', 'ja', 'mr', 'te', 'tr', 'ta', 'vi', 'ko', 'it'];
  const LANGS = C.nav.languages.map((n, i) => [CODES[i], n]);
  const btn = document.querySelector('[data-lang-btn]'), pop = document.querySelector('[data-lang-pop]');
  if (btn && pop) {
    let cur = K.store.get('kym4:lang') || 'en';
    const label = btn.querySelector('.lang-label');
    const render = () => {
      pop.innerHTML = LANGS.map(([c, n]) => `<button type="button" role="option" lang="${c}" data-c-lang="${c}" aria-selected="${c === cur}">${n}</button>`).join('');
      if (label) label.textContent = (LANGS.find(l => l[0] === cur) || LANGS[0])[1];
    };
    const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    render();
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = pop.hidden; pop.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) (pop.querySelector('[aria-selected="true"]') || pop.firstChild).focus();
    });
    pop.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      cur = b.dataset.cLang; K.store.set('kym4:lang', cur); render(); close(); btn.focus();
    });
    pop.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); btn.focus(); } });
    document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target)) close(); });
  }

  // Nav hairline on scroll
  const nav = document.querySelector('.nav');
  if (nav) { const on = () => nav.classList.toggle('scrolled', window.scrollY > 8); on(); window.addEventListener('scroll', on, { passive: true }); }

  // Analytics consent: never over the hero. Appears once the hero has left the viewport.
  if (toast) {
    const show = () => toast.classList.add('show');
    const hide = () => toast.classList.remove('show');
    toast.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', () => { K.store.set('kym4:analytics', b.dataset.consent); hide(); }));
    document.querySelectorAll('[data-analytics-prefs]').forEach(b => b.addEventListener('click', show));
    const hero = document.querySelector('[data-hero]');
    if (K.store.get('kym4:analytics') == null && hero && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) { show(); io.disconnect(); } }, { threshold: 0 });
      setTimeout(() => io.observe(hero), 1500);
    }
  }
})();
