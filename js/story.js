'use strict';
/* Lector de cuentos: lista de cuentos (con carátula) y páginas con flechas a los costados. */
const Story = (function () {
  const $ = id => document.getElementById(id);
  let cur = null, idx = 0, cueT = []; const cache = new Map();
  const AMB = { forest: 'day', dawn: 'day', night: 'night', village: 'farm', river: 'river' };
  /* sonidos por página (índice 0 = carátula): silbidos del Pombero, gruñidos del yaguareté, agua del río, magia, etc. */
  const CUES = {
    yerba: { 1: ['sparkle'], 2: ['magic'], 4: ['growl'], 5: ['shoot'], 7: ['magic'], 8: ['chime'], 9: ['sparkle'] },
    pombero: { 0: ['whistle'], 1: ['whistle', 'owl'], 2: ['owl'], 3: ['chirp'], 4: ['chime'], 5: ['growl', 'whistle'], 6: ['whistle'], 7: ['whistle'] },
    yaguarete: { 0: ['growl'], 1: ['growl'], 3: ['magic'], 4: ['magic'], 5: ['growl'], 6: ['magic'], 7: ['growl'] },
    irupe: { 0: ['sparkle'], 3: ['splash'], 4: ['splash', 'magic'], 5: ['magic'], 6: ['magic'], 7: ['sparkle'] }
  };
  function fit() {   // achica la letra hasta que el recuadro del texto se vea COMPLETO
    const box = $('rtext'), maxH = window.innerHeight * .46; let k = 1;
    box.style.setProperty('--k', 1);
    while (box.offsetHeight > maxH && k > .45) { k -= .05; box.style.setProperty('--k', k.toFixed(2)); }
  }

  function pageCanvas(si, pi) {
    const key = si + ':' + pi;
    if (!cache.has(key)) {
      cache.set(key, StoryArt.render(STORIES[si].pages[pi]));
      if (cache.size > 6) cache.delete(cache.keys().next().value);
    } else { const v = cache.get(key); cache.delete(key); cache.set(key, v); }
    return cache.get(key);
  }

  function buildCards() {
    const box = $('storyCards'); box.style.setProperty('--n', STORIES.length);
    STORIES.forEach((st, si) => {
      const b = document.createElement('button'); b.className = 'card'; b.setAttribute('aria-label', 'Leer ' + st.title);
      const cv = document.createElement('canvas'); cv.width = 440; cv.height = 280;
      b.appendChild(cv); const t = document.createElement('div'); t.className = 't'; t.innerHTML = '<b></b><span></span>';
      t.firstChild.textContent = st.title; t.lastChild.textContent = st.pages.length + ' páginas';
      b.appendChild(t); b.onclick = () => open(si); box.appendChild(b);
      b._draw = () => { const src = pageCanvas(si, 0), c = cv.getContext('2d'), sw = src.height * 440 / 280, sx = (src.width - sw) / 2; c.drawImage(src, sx, 0, sw, src.height, 0, 0, 440, 280); };
    });
    // se dibujan al mostrar la sección por primera vez (evita trabajo al abrir el sitio)
    let drawn = false; const obs = new MutationObserver(() => { if (!$('story').classList.contains('hidden') && !drawn) { drawn = true; [...box.children].forEach(b => b._draw()); } });
    obs.observe($('story'), { attributes: true, attributeFilter: ['class'] });
  }

  function open(si) { cur = si; idx = 0; Sound.ensure(); Sound.music(STORIES[si].id); Core.goFull(true); Core.go('reader'); show(); }
  function close() { cueT.forEach(clearTimeout); cueT = []; Core.showSection('story'); }
  function show() {
    const st = STORIES[cur], pg = st.pages[idx], last = idx === st.pages.length - 1;
    const c = $('rc'), src = pageCanvas(cur, idx);
    if (c.width !== src.width) { c.width = src.width; c.height = src.height; }
    c.getContext('2d').drawImage(src, 0, 0);
    try { $('rbg').getContext('2d').drawImage(src, 0, 0, 64, 36); } catch (e) {}
    const box = $('rtext'); box.classList.toggle('cover', !!pg.cover);
    $('rtitle').textContent = pg.cover ? st.title : '';
    $('rbody').textContent = pg.cover ? st.sub : pg.text || '';
    $('rnote').textContent = pg.note || '';
    $('rpage').textContent = (idx + 1) + ' / ' + st.pages.length;
    $('rprev').disabled = idx === 0; $('rnext').classList.toggle('hidden', last); $('rend').classList.toggle('hidden', !last);
    fit();
    cueT.forEach(clearTimeout); cueT = [];
    Sound.ambience(AMB[pg.bg]);
    ((CUES[st.id] || {})[idx] || []).forEach((n, i) => cueT.push(setTimeout(() => Sound.cue(n), 450 + i * 1700)));
    setTimeout(() => { if (idx + 1 < st.pages.length) pageCanvas(cur, idx + 1); }, 50);   // precarga la siguiente
  }
  const go = d => { Core.goFull(true); const n = idx + d; if (!cur && cur !== 0) return; if (n < 0 || n >= STORIES[cur].pages.length) return; idx = n; show(); };

  function init() {
    buildCards();
    $('rfs').onclick = Core.toggleFull; if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('rfs').classList.add('hidden');
    window.addEventListener('resize', () => { if (!$('reader').classList.contains('hidden')) fit(); });
    $('rprev').onclick = () => go(-1); $('rnext').onclick = () => go(1); $('rclose').onclick = close; $('rend').onclick = close;
    document.addEventListener('keydown', e => { if ($('reader').classList.contains('hidden')) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); });
    let x0 = null; const r = $('reader');
    r.addEventListener('pointerdown', e => { x0 = e.target.closest('button') ? null : e.clientX; });
    r.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); });
  }
  return { init, open };
})();
