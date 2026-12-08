/* Bridge for the 3D hero looks (ES modules, three.js) into the page's classic script. create() returns the same API as the 2D heroes
   at once; calls made before the module loads are remembered and replayed. The names sit at fixed places on the stage, so their
   positions are known before the 3D scene exists. */
(function () {
  const BASE = document.currentScript.src;
  const LOOKS = { dotlines: 'hero-stipple.js', glass: 'hero-glass.js' };
  const STYLE = { dotlines: 'lines' };
  const LABELS = { overthinking: [150, 280], stress: [192, 410], memories: [148, 540], rest: [188, 670], work: [1150, 118], hopes: [1330, 204], focus: [1160, 290], relationships: [1330, 376], decisions: [1150, 462], feelings: [1330, 548] };
  const LEFT = new Set(['overthinking', 'stress', 'memories', 'rest']);
  window.KYM3D = {
    looks: Object.keys(LOOKS),
    create(look, canvas, o = {}) {
      let real = null; const q = { topic: null, opt: 0, phase: 'pattern', show: !o.startHidden, threads: true };
      const api = {
        setTopic(id, v) { q.topic = id; q.opt = v || 0; real && real.setTopic(id, v); },
        setOption(i) { real && real.setOption(i); },
        setPhase(p) { q.phase = p; real && real.setPhase(p); },
        show(on = true) { q.show = on; real && real.show(on); },
        threads(on = true) { q.threads = on; real && real.threads && real.threads(on); },
        start() { real && real.start(); }, stop() { real && real.stop(); }, resize() { real && real.resize(); }, draw() { real && real.draw(); },
        labelPoint(id) { if (real) return real.labelPoint(id); const p = LABELS[id], r = canvas.getBoundingClientRect(); if (!p || r.width / r.height < 1.45) return null; return { x: p[0] / 1600 * r.width, y: p[1] / 1000 * r.height, side: LEFT.has(id) ? 'left' : 'right' }; },
        get topic() { return q.topic; },
      };
      import(new URL(LOOKS[look], BASE).href).then(m => {
        real = m.create(canvas, Object.assign({}, o, { startHidden: !q.show, style: STYLE[look] }));
        if (q.topic) real.setTopic(q.topic, q.opt); real.setPhase(q.phase); if (!q.threads && real.threads) real.threads(false); o.onLayout && o.onLayout();
      }).catch(e => console.error('3D hero failed to load', e));
      return api;
    },
  };
})();
