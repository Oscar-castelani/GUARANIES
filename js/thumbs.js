'use strict';
Art.canastaBG = function () {
      return Art.cache('canastaBG', () => Art.mk(960, 540, x => {
        const r = Art.rng(12);
        x.fillStyle = Art.lg(x, 0, 0, 0, 540, [[0, '#6fa24a'], [.55, '#a4b86a'], [1, '#8a6a3c']]); x.fillRect(0, 0, 960, 540);
        for (let i = 0; i < 110; i++) Art.tuft(x, r() * 960, 20 + r() * 520, 10 + r() * 14, ['#5a9a3a', '#7ab648', '#4a8a30'][i % 3], r);
        // esterilla tejida
        x.save(); x.translate(480, 215); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(6, 12, 430, 150, 0, 0, 7); x.fill();
        x.fillStyle = Art.lg(x, 0, -150, 0, 150, [[0, '#e0c280'], [1, '#c4a05a']]); x.beginPath(); x.ellipse(0, 0, 424, 142, 0, 0, 7); x.fill();
        x.save(); x.clip(); x.strokeStyle = 'rgba(120,80,30,.3)'; x.lineWidth = 2; for (let i = -60; i < 60; i++) { x.beginPath(); x.moveTo(i * 14, -150); x.lineTo(i * 14 + 60, 150); x.stroke(); x.beginPath(); x.moveTo(i * 14 + 60, -150); x.lineTo(i * 14, 150); x.stroke(); } x.restore();
        x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 424, 142, 0, 0, 7); x.stroke(); x.restore();
        for (let i = 0; i < 6; i++) Art.frond(x, i < 3 ? -10 : 970, 80 + (i % 3) * 170, 130, i < 3 ? -.2 + (i % 3) * .2 : Math.PI + .2 - (i % 3) * .2, i < 3 ? .2 : -.2, '#2f7a3a');
      }));
    };

/* ---------- Portadas (miniaturas) de las tarjetas: escenas completas, con todo apoyado en el suelo ---------- */
Art.thumbs = (function () {
  /* dibuja un recorte del fondo (sin deformarlo) y luego los elementos en coordenadas del fondo (iguales a las del juego) */
  function scene(c, w, h, bg, sx, sy, sw, fn) {
    const k = w / sw, sh = h / k; sy = Math.max(0, Math.min(sy, 540 - sh)); sx = Math.max(0, Math.min(sx, 960 - sw));
    c.save(); c.scale(k, k); c.translate(-sx, -sy); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip();
    c.drawImage(bg, 0, 0, 960, 540); if (fn) fn(c, sx, sy, sw, sh); c.restore();
  }
  function shadow(c, x, y, rx) { c.fillStyle = 'rgba(30,15,5,.28)'; c.beginPath(); c.ellipse(x, y, rx, rx * .22, 0, 0, 7); c.fill(); }
  const tucanThumb = Art.cache ? null : null;
  const T = {};
  T.arco = (c, w, h) => scene(c, w, h, Art.huntBG(), 30, 190, 580, c => {
    Art.drawAnimal(c, 'pecari', 540, 478, 1.0, true, 0, 1);
    Art.drawAnimal(c, 'venado', 400, 452, 1.05, true, 0, 1);
    Art.blit(c, Art.hunter(), 150, 528, 1, false, 1, 0, .5, 1);
    Art.drawBow(c, 163, 364, 131, 366, -.05, .75, true);
    c.drawImage(Art.huntFG(), 0, 0, 960, 540);
  });
  T.tucanes = (c, w, h) => {
    const sc = Art.cache('thumbScene', () => Art.tucanScene(777, { decoys: 8 }));
    const s = sc.spots[1] || sc.spots[0];
    scene(c, w, h, sc.canvas, s.x - 170, s.y - 110, 340);
  };
  T.canasta = (c, w, h) => scene(c, w, h, Art.canastaBG(), 110, 100, 740, c => {
    const put = (k, x, y, s, r) => { shadow(c, x, y + 30, 26 * s); Art.blit(c, Art.food(k), x, y, s, false, 1, r || 0); };
    put('maiz', 300, 170, 1.1, -.25); put('manzana', 470, 150, 1.05); put('zapallo', 640, 190, 1.1); put('mandarina', 250, 290, 1.05); put('mandioca', 700, 300, 1, .3); put('pera', 390, 280, 1);
    Art.blit(c, Art.basketBack(), 480, 420, 1, false);
    Art.blit(c, Art.food('maiz'), 440, 408, .62, false, 1, -.3); Art.blit(c, Art.food('zapallo'), 520, 410, .62); Art.blit(c, Art.food('mandioca'), 480, 400, .6, false, 1, .5);
    Art.blit(c, Art.basketFront(), 480, 492, 1, false, 1, 0, .5, 1);
  });
  T.cosecha = (c, w, h) => scene(c, w, h, Art.fieldBG(), 60, 110, 780, c => {
    const P = [['maiz', 230, 270, .8], ['zapallo', 470, 262, .8], ['mandioca', 700, 270, .8], ['mandioca', 330, 372, .92], ['maiz', 600, 372, .92], ['zapallo', 150, 380, .92], ['maiz', 440, 474, 1.04]].sort((a, b) => a[2] - b[2] || a[1] - b[1]);
    P.sort((a, b) => a[2] - b[2]);
    P.forEach(p => { Art.blit(c, Art.mound(), p[1], p[2], p[3] * .95, false, .95); Art.blit(c, Art.crop(p[0]), p[1], p[2] + 6, p[3] * .95, false, 1, 0, .5, 1); });
    Art.blit(c, Art.basketBack(), 770, 455, .7, false); Art.blit(c, Art.basketFront(), 770, 491, .7, false, 1, 0, .5, 1);
  });
  T.fuego = (c, w, h) => scene(c, w, h, Art.villageBG(), 70, 160, 700, c => {
    const H = [{ x: 175, y: 330, d: 0 }, { x: 430, y: 400, d: .55 }, { x: 700, y: 322, d: 0 }, { x: 850, y: 410, d: 0 }];
    H.forEach(o => { const sc = .72 + (o.y - 300) / 400 * .45; Art.blit(c, Art.house(false), o.x, o.y + 4, sc, false, 1, 0, .5, 176 / 190); if (o.d) Art.blit(c, Art.house(true), o.x, o.y + 4, sc, false, o.d, 0, .5, 176 / 190); });
    [[300, 395, .85, 1.2], [560, 440, 1.0, 3.1], [150, 395, .7, 0]].forEach(f => Art.flame(c, f[0], f[1], f[2], f[3], f[3]));
    c.fillStyle = 'rgba(40,40,40,.28)'; [[420, 290, 16], [430, 262, 20], [440, 232, 24]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill(); });
    Art.blit(c, Art.bucket(), 340, 330, 1.2, false, 1, .75);
    c.fillStyle = 'rgba(120,200,245,.95)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(372 + i * 2, 352 + i * 4.4, 3.2, 5.4, .2, 0, 7); c.fill(); }
  });
  T.luciernagas = (c, w, h) => scene(c, w, h, Art.nightBG(), 90, 120, 700, c => {
    [[260, 250, 0, 0], [420, 340, 1.5, 0], [560, 230, 3, 1], [660, 330, .8, 0], [340, 410, 2.2, 0], [500, 300, 4, 0]].forEach(f => Art.drawFirefly(c, f[0], f[1], 1.9, 1, !!f[3], f[2]));
    Art.drawJar(c, 720, 430, .7);
  });
  T.ritmo = (c, w, h) => scene(c, w, h, Art.huntBG(), 120, 150, 600, c => {
    c.fillStyle = 'rgba(120,30,160,.28)'; c.fillRect(0, 0, 960, 540);
    c.fillStyle = Art.lg(c, 0, 420, 0, 540, [[0, '#7a4a24'], [1, '#2a1608']]); c.fillRect(0, 420, 960, 130); c.fillStyle = '#6aa03a'; c.fillRect(0, 420, 960, 7);
    const sp = x => { c.beginPath(); c.moveTo(x, 420); c.lineTo(x + 21, 378); c.lineTo(x + 42, 420); c.closePath(); c.fillStyle = '#26160c'; c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.stroke(); };
    sp(330); sp(372); sp(640); c.fillStyle = Art.lg(c, 0, 336, 0, 420, [[0, '#8a5a2c'], [1, '#5a3a1a']]); c.fillRect(520, 336, 84, 84); c.strokeStyle = '#1a0f08'; c.lineWidth = 3; c.strokeRect(520, 336, 84, 84);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = Art.rg(c, 330, 290, 4, 80, [[0, 'rgba(255,200,80,.6)'], [1, 'rgba(255,200,80,0)']]); c.fillRect(250, 210, 160, 160); c.restore();
    Art.blit(c, Art.food('mandarina'), 360, 292, .9, false, 1, .5);
    c.strokeStyle = '#30c8ff'; c.lineWidth = 6; c.beginPath(); c.ellipse(740, 340, 20, 70, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(740, 340, 12, 58, 0, 0, 7); c.stroke();
  });
  /* tarjetas del inicio */
  T.hubGames = (c, w, h) => {
    const cells = [T.arco, T.tucanes, T.canasta, T.fuego], cw = w / 2, ch = h / 2;
    cells.forEach((f, i) => { c.save(); c.translate((i % 2) * cw, Math.floor(i / 2) * ch); c.beginPath(); c.rect(0, 0, cw - 2, ch - 2); c.clip(); f(c, cw, ch); c.restore(); });
  };
  T.hubVideos = (c, w, h) => {
    scene(c, w, h, Art.villageBG(), 140, 170, 640, c => { Art.blit(c, Art.house(false), 430, 404, 1.15, false, 1, 0, .5, 176 / 190); Art.blit(c, Art.house(false), 700, 340, .85, false, 1, 0, .5, 176 / 190); });
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(w / 2, h / 2, 50, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w / 2 - 15, h / 2 - 26); c.lineTo(w / 2 + 30, h / 2); c.lineTo(w / 2 - 15, h / 2 + 26); c.closePath(); c.fill();
  };
  T.hubStory = (c, w, h) => scene(c, w, h, Art.nightBG(), 140, 140, 640, c => {
    // tocón con un libro abierto encima
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(480, 448, 120, 20, 0, 0, 7); c.fill();
    c.fillStyle = Art.lg(c, 380, 0, 580, 0, [[0, '#4a3220'], [.5, '#7a5230'], [1, '#3a2514']]); c.beginPath(); c.moveTo(392, 390); c.lineTo(392, 436); c.quadraticCurveTo(480, 462, 568, 436); c.lineTo(568, 390); c.closePath(); c.fill();
    c.fillStyle = '#9a6e40'; c.beginPath(); c.ellipse(480, 390, 88, 24, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,35,15,.5)'; c.lineWidth = 2; [30, 52, 72].forEach(r => { c.beginPath(); c.ellipse(480, 390, r, r * .27, 0, 0, 7); c.stroke(); });
    // brillo del libro
    c.globalCompositeOperation = 'lighter'; c.drawImage(Art.fireflyGlow(), 400, 300, 160, 130); c.globalCompositeOperation = 'source-over';
    [[-1, '#e9dcb2'], [1, '#f6ecd0']].forEach(([s, col]) => { c.save(); c.translate(480, 384); c.scale(s, 1); c.fillStyle = col; c.strokeStyle = '#6a4220'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(34, -22, 70, -8); c.lineTo(70, 14); c.quadraticCurveTo(34, 2, 0, 16); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(90,60,30,.35)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(8, -1 + i * 4); c.quadraticCurveTo(34, -12 + i * 4, 62, -1 + i * 4); c.stroke(); } c.restore(); });
    [[360, 300, 0], [610, 280, 1.4], [420, 230, 2.5], [570, 360, 3.4]].forEach(f => Art.drawFirefly(c, f[0], f[1], 1.9, 1, false, f[2]));
  });
  return T;
})();
