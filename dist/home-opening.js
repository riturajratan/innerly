/* The v2 orbit opening, connected to the existing homepage brand. */
(function () {
  const query = new URLSearchParams(location.search);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('start') || query.has('view') || query.has('account') || query.get('intro') === '0' || location.hash) return;
  try { if (JSON.parse(localStorage.getItem('kym4:still'))) return; } catch (_) {}
  const mark = document.querySelector('.mh-header .innerly-mark');
  if (!mark || !window.KYMBrainMark) return;

  const overlay = document.createElement('div');
  overlay.className = 'home-opening';
  overlay.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const brain = document.createElement('canvas');
  canvas.className = 'home-opening-orbits';
  brain.className = 'home-opening-brain';
  overlay.append(canvas, brain);
  document.body.append(overlay);
  const want = Math.max(220, Math.min(400, innerWidth * .66, innerHeight * .46));
  const dpr = Math.min(2, devicePixelRatio || 1), bw = .28 * .95 * want / (2 * 1.32), size = Math.ceil(bw * 2.3);
  brain.width = brain.height = Math.round(size * dpr);
  brain.style.width = brain.style.height = size + 'px';
  window.KYMBrainMark.draw(brain.getContext('2d'), size * dpr / 2, size * dpr / 2, bw * dpr, dpr, {small:true});
  let finished = false, flying = false, api, logo;
  const originalMarkOpacity = mark.style.opacity;
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  const listen = on => events.forEach(event => (on ? window.addEventListener : window.removeEventListener)(event, skip, {capture:true, passive:true}));
  const timeout = setTimeout(skip, 6000);
  function finish() {
    if (finished) return;
    finished = true; clearTimeout(timeout); listen(false);
    if (api) api.dispose();
    mark.style.opacity = originalMarkOpacity;
    overlay.remove();
  }
  function skip() {
    if (finished || flying) return;
    flying = true;
    overlay.classList.add('is-skipping');
    setTimeout(finish, 350);
  }
  function fly() {
    if (finished || flying) return;
    flying = true;
    const m = mark.getBoundingClientRect();
    const scale = m.width * .9 / api.projectedWidth;
    logo = document.createElement('img');
    logo.className = 'home-opening-logo';
    logo.src = mark.currentSrc || mark.src;
    logo.alt = '';
    logo.style.cssText = `left:${m.left}px;top:${m.top}px;width:${m.width}px;height:${m.height}px`;
    overlay.appendChild(logo);
    mark.style.opacity = '0';
    api.tilt(); api.colour(0, .75);
    canvas.style.transition = 'transform 900ms cubic-bezier(.65,0,.25,1), opacity 260ms linear 640ms';
    requestAnimationFrame(() => {
      canvas.style.transform = `translate(${m.left + m.width / 2 - innerWidth / 2}px, ${m.top + m.height / 2 - innerHeight / 2}px) scale(${scale})`;
      canvas.style.opacity = '0';
      logo.classList.add('is-arriving');
    });
    setTimeout(() => overlay.classList.add('is-revealing'), 300);
    setTimeout(finish, 1000);
  }
  listen(true);
  import('./v2/js/3d/sig-stipple.js').then(module => {
    if (finished || flying) return;
    api = module.arcs(canvas, {spin:0, centre:'brain', dist:2 * 1.32 * innerHeight / (want * 2 * Math.tan(11 * Math.PI / 180))});
    api.load().then(fly).catch(skip);
    setTimeout(() => { brain.style.opacity = '0'; }, 120);
  }).catch(skip);
})();
