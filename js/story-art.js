'use strict';
/* Arte de los cuentos: personajes y escenas ilustradas (dibujadas por código, igual que el resto del juego).
   Cada página es {bg, tint, items:[...]} y StoryArt.render(page) devuelve un lienzo de 960x540. */
const StoryArt = (function () {
  const { cache, rng, mk, shade, lg, rg, ell, blit, leaf, frond, tuft } = Art;
  const SKIN = ['#bd6a3c', '#8f4d27'];

  /* ---------- personajes ---------- */
  function woman(key, dress, dress2, hair) {
    return cache(key, () => mk(150, 272, x => {
      x.fillStyle = hair; x.beginPath(); x.moveTo(56, 56); x.bezierCurveTo(36, 100, 42, 170, 58, 214); x.lineTo(96, 208); x.bezierCurveTo(104, 150, 100, 100, 94, 56); x.closePath(); x.fill();
      [58, 80].forEach(px => { x.fillStyle = lg(x, px - 8, 0, px + 8, 0, [[0, SKIN[0]], [1, SKIN[1]]]); x.beginPath(); x.moveTo(px - 7, 220); x.lineTo(px + 7, 220); x.lineTo(px + 5, 262); x.lineTo(px - 5, 262); x.closePath(); x.fill(); x.fillStyle = shade(SKIN[1], -.1); ell(x, px + 3, 265, 13, 5); x.fill(); });
      x.fillStyle = lg(x, 36, 100, 112, 240, [[0, dress], [1, dress2]]); x.beginPath(); x.moveTo(50, 104); x.quadraticCurveTo(72, 96, 98, 104); x.lineTo(114, 238); x.quadraticCurveTo(74, 250, 34, 238); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(50, 104); x.quadraticCurveTo(72, 96, 98, 104); x.lineTo(94, 118); x.quadraticCurveTo(72, 112, 54, 118); x.closePath(); x.fill();
      x.fillStyle = '#e0a54a'; x.fillRect(48, 150, 54, 6);
      [[46, 108, 38, 170, 9], [102, 108, 112, 168, 9]].forEach(a => { x.strokeStyle = SKIN[0]; x.lineWidth = a[4]; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(a[2], a[3]); x.stroke(); });
      x.fillStyle = SKIN[1]; x.fillRect(68, 86, 14, 18);
      x.fillStyle = lg(x, 56, 40, 92, 84, [[0, '#c9824f'], [1, '#9a5a30']]); ell(x, 76, 64, 18, 22); x.fill();
      x.fillStyle = hair; x.beginPath(); x.moveTo(56, 66); x.bezierCurveTo(48, 34, 70, 34, 80, 38); x.bezierCurveTo(96, 40, 98, 54, 95, 62); x.bezierCurveTo(88, 52, 70, 50, 62, 58); x.lineTo(58, 80); x.closePath(); x.fill();
      x.fillStyle = '#fff'; ell(x, 83, 63, 3.4, 2.6); x.fill(); x.fillStyle = '#1a0f08'; ell(x, 84, 63, 1.9, 1.9); x.fill();
      x.strokeStyle = '#1a0f08'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(78, 57.5); x.quadraticCurveTo(83, 55, 88, 57); x.stroke();
      x.strokeStyle = '#7a4524'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(90, 66); x.quadraticCurveTo(93, 70, 89, 72); x.stroke();
      x.strokeStyle = '#8a3a22'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(81, 77); x.quadraticCurveTo(86, 80, 90, 76); x.stroke();
      x.fillStyle = '#fff6e0'; for (let i = 0; i < 5; i++) { x.save(); x.translate(64, 44); x.rotate(i * 1.256); ell(x, 0, -5, 2.6, 5); x.fill(); x.restore(); } x.fillStyle = '#f2c230'; ell(x, 64, 44, 2.4, 2.4); x.fill();
    }));
  }
  const yaci = () => woman('w_yaci', '#e9f1ff', '#9db8e6', '#14161c');
  const arai = () => woman('w_arai', '#f4f6fa', '#b9c4d6', '#2a2630');

  const jaguar = () => cache('jaguar', () => mk(240, 130, x => {
    const r = rng(12), gold = ['#e2b14e', '#b98320'];
    x.strokeStyle = gold[1]; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(34, 62); x.bezierCurveTo(6, 60, 4, 30, 22, 22); x.stroke(); x.strokeStyle = '#2a1a0a'; x.lineWidth = 4; x.beginPath(); x.moveTo(8, 38); x.lineTo(14, 44); x.stroke();
    [[70, 1], [100, 0], [156, 0], [186, 1]].forEach(l => { x.strokeStyle = l[1] ? shade(gold[1], -.2) : gold[0]; x.lineWidth = 15; x.beginPath(); x.moveTo(l[0], 80); x.lineTo(l[0] + (l[1] ? -6 : 6), 120); x.stroke(); x.fillStyle = l[1] ? shade(gold[1], -.25) : gold[0]; ell(x, l[0] + (l[1] ? -6 : 8), 121, 12, 6); x.fill(); });
    x.fillStyle = lg(x, 0, 40, 0, 100, [[0, gold[0]], [.7, gold[0]], [1, '#f2e2b8']]); ell(x, 110, 70, 84, 32, -.04); x.fill();
    x.fillStyle = lg(x, 170, 30, 220, 70, [[0, gold[0]], [1, gold[1]]]); ell(x, 192, 52, 30, 26); x.fill();
    x.fillStyle = '#f2e2b8'; ell(x, 214, 62, 16, 12); x.fill(); x.fillStyle = '#2a1a0a'; ell(x, 226, 56, 5, 4); x.fill();
    x.fillStyle = gold[1]; ell(x, 178, 30, 8, 10); x.fill(); x.fillStyle = '#2a1a0a'; ell(x, 178, 31, 4, 5); x.fill();
    x.fillStyle = '#fff6c8'; ell(x, 202, 46, 6, 5); x.fill(); x.fillStyle = '#1a1208'; ell(x, 203, 46, 2.4, 3.2); x.fill();
    x.strokeStyle = '#2a1a0a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(214, 66); x.lineTo(226, 70); x.moveTo(214, 68); x.lineTo(224, 76); x.stroke();
    for (let i = 0; i < 46; i++) { const px = 24 + r() * 160, py = 44 + r() * 50; if (Math.hypot((px - 110) / 84, (py - 70) / 32) > .95) continue; x.strokeStyle = '#3a2410'; x.lineWidth = 2.2; ell(x, px, py, 5 + r() * 2, 3.6 + r() * 1.6, r()); x.stroke(); x.fillStyle = '#1a1006'; ell(x, px, py, 1.6, 1.4); x.fill(); }
    for (let i = 0; i < 12; i++) { x.fillStyle = '#2a1a0a'; ell(x, 186 + r() * 22, 36 + r() * 30, 1.6, 1.6); x.fill(); }
  }));

  const pombero = () => cache('pombero', () => mk(150, 190, x => {
    const r = rng(7);
    x.fillStyle = lg(x, 0, 60, 0, 180, [[0, '#4a3624'], [1, '#2a1c10']]); x.beginPath(); x.moveTo(40, 90); x.quadraticCurveTo(75, 76, 110, 90); x.lineTo(124, 172); x.quadraticCurveTo(75, 188, 26, 172); x.closePath(); x.fill();
    [[40, 96, 8, 160], [110, 96, 142, 158]].forEach(a => { x.strokeStyle = '#3a2816'; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo((a[0] + a[2]) / 2 + (a[0] < 75 ? -10 : 10), 130, a[2], a[3]); x.stroke(); });
    x.strokeStyle = 'rgba(130,95,60,.55)'; x.lineWidth = 1.4; for (let i = 0; i < 220; i++) { const px = 12 + r() * 126, py = 82 + r() * 100; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 6, py + 5 + r() * 5); x.stroke(); }
    x.fillStyle = lg(x, 50, 40, 100, 100, [[0, '#6a4e34'], [1, '#3a2814']]); ell(x, 75, 70, 26, 26); x.fill();
    x.fillStyle = '#f7d96a'; ell(x, 66, 68, 4, 5); x.fill(); ell(x, 85, 68, 4, 5); x.fill(); x.fillStyle = '#1a1006'; ell(x, 66.5, 69, 1.6, 2.4); x.fill(); ell(x, 85.5, 69, 1.6, 2.4); x.fill();
    x.strokeStyle = '#1a1006'; x.lineWidth = 2; x.beginPath(); x.moveTo(66, 84); x.quadraticCurveTo(76, 90, 86, 84); x.stroke();
    x.fillStyle = lg(x, 0, 20, 0, 52, [[0, '#f0dca0'], [1, '#c9a860']]); ell(x, 75, 48, 62, 12); x.fill(); x.beginPath(); x.moveTo(44, 48); x.quadraticCurveTo(48, 14, 75, 12); x.quadraticCurveTo(102, 14, 106, 48); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(120,85,30,.5)'; x.lineWidth = 1; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(20 + i * 4.2, 48 + (r() - .5) * 4); x.lineTo(24 + i * 4.2, 54); x.stroke(); }
    x.fillStyle = '#8a3a1e'; x.fillRect(46, 40, 58, 6);
    x.fillStyle = '#3a2814'; ell(x, 60, 178, 18, 8); x.fill(); ell(x, 94, 178, 18, 8); x.fill();
  }));

  const yerba = () => cache('yerba', () => mk(160, 150, x => {
    const r = rng(3);
    x.strokeStyle = '#6a4a2a'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(80, 146); x.quadraticCurveTo(76, 100, 80, 60); x.stroke();
    for (let i = 0; i < 30; i++) { const t = r(), py = 140 - t * 100, side = i % 2 ? 1 : -1, len = 30 + r() * 14; leaf(x, 80 + (r() - .5) * 6, py, len, 8.5, side > 0 ? -0.5 - t * .5 + (r() - .5) * .5 : Math.PI + .5 + t * .5 + (r() - .5) * .5, ['#2f7a34', '#3f8a3c', '#276a2c'][i % 3]); }
    x.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { ell(x, 62 + r() * 38, 52 + r() * 40, 2.2, 2.2); x.fill(); }
    x.strokeStyle = '#7a5a30'; x.lineWidth = 2; x.beginPath(); x.moveTo(66, 146); x.lineTo(94, 146); x.stroke();
  }));

  const mate = () => cache('mate', () => mk(90, 110, x => {
    x.fillStyle = lg(x, 14, 0, 76, 0, [[0, '#b0884a'], [.5, '#d2ab68'], [1, '#8a6532']]); x.beginPath(); x.moveTo(18, 38); x.quadraticCurveTo(8, 84, 44, 100); x.quadraticCurveTo(80, 84, 70, 38); x.closePath(); x.fill();
    x.strokeStyle = '#6a4a22'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(18, 38); x.quadraticCurveTo(8, 84, 44, 100); x.quadraticCurveTo(80, 84, 70, 38); x.stroke();
    x.fillStyle = '#c9c5bc'; x.fillRect(14, 36, 60, 7); x.fillStyle = '#4a7a34'; ell(x, 44, 36, 28, 7); x.fill(); x.fillStyle = '#3a6a28'; ell(x, 44, 35, 22, 4); x.fill();
    x.strokeStyle = '#d6d6d0'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(52, 38); x.lineTo(70, 6); x.stroke(); x.fillStyle = '#d6d6d0'; ell(x, 71, 5, 4, 3); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(34 + i * 10, 28); x.bezierCurveTo(28 + i * 10, 20, 40 + i * 10, 14, 34 + i * 10, 4); x.stroke(); }
  }));

  /* ---------- escenarios propios ---------- */
  const riverBG = () => cache('riverBG', () => mk(960, 540, x => {
    const r = rng(41);
    x.fillStyle = lg(x, 0, 0, 0, 300, [[0, '#0a1740'], [.6, '#1b3a6a'], [1, '#2a5a7a']]); x.fillRect(0, 0, 960, 540);
    for (let i = 0; i < 80; i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + r() * .6) + ')'; ell(x, r() * 960, r() * 200, .7 + r() * .9, .7 + r() * .9); x.fill(); }
    // orillas con árboles oscuros
    for (let i = 0; i < 16; i++) { const px = i * 64 + r() * 30, h = 70 + r() * 70; x.fillStyle = '#0c2a24'; x.fillRect(px - 3, 250 - h * .5, 6, h * .5); x.fillStyle = rg(x, px, 250 - h * .6, 4, 44, [[0, '#14403a'], [1, '#0a2420']]); x.beginPath(); x.arc(px, 250 - h * .6, 36 + r() * 16, 0, 7); x.fill(); }
    x.fillStyle = lg(x, 0, 250, 0, 540, [[0, '#183e5a'], [.5, '#10304a'], [1, '#081c30']]); x.fillRect(0, 252, 960, 288);
    for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(170,210,255,' + (.08 + r() * .14) + ')'; x.lineWidth = 1.4; const px = r() * 960, py = 270 + r() * 260; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 20, py - 3, px + 44, py); x.stroke(); }
    x.fillStyle = lg(x, 0, 470, 0, 540, [[0, '#0e2a1c'], [1, '#06150d']]); x.beginPath(); x.moveTo(0, 500); x.quadraticCurveTo(480, 470, 960, 500); x.lineTo(960, 540); x.lineTo(0, 540); x.closePath(); x.fill();
    for (let i = 0; i < 60; i++) tuft(x, r() * 960, 500 + r() * 40, 12 + r() * 14, ['#1d5a30', '#164a28'][i % 2], r);
  }));

  /* ---------- elementos sueltos ---------- */
  function moon(c, x, y, rad, glow) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, x, y, rad * .6, rad * 3, [[0, 'rgba(210,230,255,' + (glow || .55) + ')'], [1, 'rgba(210,230,255,0)']]); c.fillRect(x - rad * 3, y - rad * 3, rad * 6, rad * 6); c.restore();
    c.fillStyle = rg(c, x - rad * .3, y - rad * .3, rad * .1, rad, [[0, '#fffdf0'], [1, '#e6e2c8']]); c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    c.fillStyle = 'rgba(160,155,130,.28)'; [[-.3, -.2, .22], [.25, .1, .16], [-.1, .4, .12]].forEach(k => { c.beginPath(); c.arc(x + k[0] * rad, y + k[1] * rad, k[2] * rad, 0, 7); c.fill(); });
  }
  function cloud(c, x, y, s, col) { c.fillStyle = col || 'rgba(255,255,255,.92)'; [[0, 0, 40], [38, -10, 34], [76, 0, 38], [38, 12, 40], [-30, 10, 26], [104, 12, 26]].forEach(p => { c.beginPath(); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 7); c.fill(); }); }
  function sparkles(c, x, y, rad, n, seed, col) { const r = rng(seed || 1); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * rad, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, s = 3 + r() * 6; c.fillStyle = col || 'rgba(255,245,170,.9)'; c.beginPath(); c.moveTo(px, py - s * 2); c.lineTo(px + s * .5, py - s * .5); c.lineTo(px + s * 2, py); c.lineTo(px + s * .5, py + s * .5); c.lineTo(px, py + s * 2); c.lineTo(px - s * .5, py + s * .5); c.lineTo(px - s * 2, py); c.lineTo(px - s * .5, py - s * .5); c.closePath(); c.fill(); } c.restore(); }
  function pad(c, x, y, rx) { c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, x + 4, y + 6, rx, rx * .26); c.fill(); c.fillStyle = lg(c, 0, y - rx * .3, 0, y + rx * .3, [[0, '#4aa05a'], [1, '#1f6a3a']]); c.beginPath(); c.ellipse(x, y, rx, rx * .27, 0, .18, Math.PI * 2 - .18); c.lineTo(x, y); c.closePath(); c.fill(); c.strokeStyle = '#8fd48a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, rx, rx * .27, 0, .18, Math.PI * 2 - .18); c.stroke(); c.strokeStyle = 'rgba(20,70,35,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(.5 + i * .72) * rx * .92, y + Math.sin(.5 + i * .72) * rx * .24); c.stroke(); } }
  function irupe(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { c.save(); c.rotate(i * .698 + ring * .35 + Math.PI); c.fillStyle = lg(c, 0, 0, 0, -34 - ring * -6, [[0, ring ? '#fff8f0' : '#ffe6ee'], [1, ring ? '#ffffff' : '#f4a8c2']]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-10, -12, -9, -(30 - ring * 8), 0, -(36 - ring * 8)); c.bezierCurveTo(9, -(30 - ring * 8), 10, -12, 0, 0); c.fill(); c.strokeStyle = 'rgba(190,110,140,.35)'; c.lineWidth = 1; c.stroke(); c.restore(); } c.fillStyle = '#f7d96a'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, x, y, 4, 70 * s, [[0, 'rgba(255,230,250,.5)'], [1, 'rgba(255,230,250,0)']]); c.fillRect(x - 70 * s, y - 70 * s, 140 * s, 140 * s); c.restore(); }
  function pelt(c, x, y, s) { const r = rng(5); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, 6, 8, 78, 20); c.fill(); c.fillStyle = lg(c, 0, -20, 0, 20, [[0, '#e2b14e'], [1, '#b98320']]); c.beginPath(); c.moveTo(-76, 0); c.bezierCurveTo(-80, -24, -30, -26, 0, -20); c.bezierCurveTo(30, -26, 80, -22, 76, 0); c.bezierCurveTo(80, 20, 30, 26, 0, 20); c.bezierCurveTo(-30, 26, -80, 22, -76, 0); c.closePath(); c.fill(); for (let i = 0; i < 26; i++) { c.strokeStyle = '#3a2410'; c.lineWidth = 2; ell(c, -60 + r() * 120, -14 + r() * 28, 4 + r() * 2, 3 + r() * 1.5, r()); c.stroke(); } c.restore(); }
  function bird(c, kind, x, y, s, flip) { blit(c, Art.bird(kind), x, y, s, flip, 1, 0, Art.BIRD_FEET.x / 76, Art.BIRD_FEET.y / 92); }
  function basketOffering(c, x, y, s) { blit(c, Art.basketBack(), x, y - 14 * s, .55 * s, false); blit(c, Art.food('maiz'), x - 14 * s, y - 22 * s, .4 * s, false, 1, -.3); blit(c, Art.food('mandioca'), x + 14 * s, y - 20 * s, .4 * s, false, 1, .4); blit(c, Art.basketFront(), x, y + 14 * s, .55 * s, false, 1, 0, .5, 1);
    c.fillStyle = lg(c, 0, y - 40 * s, 0, y, [[0, '#e0a020'], [1, '#a86a10']]); c.beginPath(); c.roundRect ? c.roundRect(x + 38 * s, y - 34 * s, 22 * s, 30 * s, 5 * s) : c.rect(x + 38 * s, y - 34 * s, 22 * s, 30 * s); c.fill(); c.fillStyle = '#6a3a10'; c.fillRect(x + 36 * s, y - 40 * s, 26 * s, 8 * s); }
  function qmarks(c, x, y) { c.font = 'bold 44px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = '#fff6c8'; c.strokeStyle = 'rgba(30,20,10,.8)'; c.lineWidth = 5; [['?', 0, 0, 1], ['?', 38, -16, .8], ['?', -36, -8, .8]].forEach(q => { c.save(); c.translate(x + q[1], y + q[2]); c.scale(q[3], q[3]); c.strokeText(q[0], 0, 0); c.fillText(q[0], 0, 0); c.restore(); }); }
  function arrows(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#fff6c8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 40, .3, 3.9); c.stroke(); c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(-34, 22); c.lineTo(-50, 6); c.lineTo(-18, 2); c.closePath(); c.fill(); c.restore(); }

  /* ---------- dibujo de una página ---------- */
  function bgImg(k) { return { forest: Art.huntBG, dawn: Art.huntBG, night: Art.nightBG, village: Art.villageBG, field: Art.fieldBG, river: riverBG }[k](); }
  const DRAW = {
    elder: (c, o) => blit(c, Art.elder(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    hunter: (c, o) => blit(c, Art.hunter(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    yaci: (c, o) => blit(c, yaci(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    arai: (c, o) => blit(c, arai(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    jaguar: (c, o) => blit(c, jaguar(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    pombero: (c, o) => blit(c, pombero(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    yerba: (c, o) => { blit(c, yerba(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1); if (o.glow) { const R = 130 * (o.s || 1), gy = o.y - 70 * (o.s || 1); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, o.x, gy, 6, R, [[0, 'rgba(255,255,200,.55)'], [1, 'rgba(255,255,200,0)']]); c.fillRect(o.x - R, gy - R, R * 2, R * 2); c.restore(); } },
    mate: (c, o) => blit(c, mate(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    house: (c, o) => blit(c, Art.house(false), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 176 / 190),
    animal: (c, o) => Art.drawAnimal(c, o.k, o.x, o.y, o.s || 1, o.flip, o.t || 0, o.a),
    bird: (c, o) => bird(c, o.k, o.x, o.y, o.s || 1, o.flip),
    toucan: (c, o) => blit(c, Art.toucan(), o.x, o.y, o.s || 1, o.flip, 1, 0, .5, .8),
    moon: (c, o) => moon(c, o.x, o.y, o.r || 40, o.glow),
    cloud: (c, o) => cloud(c, o.x, o.y, o.s || 1, o.col),
    sparkles: (c, o) => sparkles(c, o.x, o.y, o.r || 80, o.n || 18, o.seed, o.col),
    pad: (c, o) => pad(c, o.x, o.y, o.r || 60),
    irupe: (c, o) => irupe(c, o.x, o.y, o.s || 1),
    pelt: (c, o) => pelt(c, o.x, o.y, o.s || 1),
    offering: (c, o) => basketOffering(c, o.x, o.y, o.s || 1),
    qmarks: (c, o) => qmarks(c, o.x, o.y),
    cycle: (c, o) => arrows(c, o.x, o.y, o.s || 1),
    firefly: (c, o) => Art.drawFirefly(c, o.x, o.y, o.s || 1.6, 1, !!o.gold, o.t || 0),
    flower: (c, o) => hib(c, o),
    girl: (c, o) => blit(c, woman('w_irupe', '#fbe2ec', '#d890ae', '#14161c'), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    archer: (c, o) => { const s = o.s || 1; c.translate(o.x, o.y); c.scale(o.flip ? -s : s, s); blit(c, Art.elder(), 0, 0, 1, false, o.a, 0, .5, 1); Art.drawBow(c, 13, -164, -19, -162, o.ang == null ? -.1 : o.ang, .85, true); },
    crop: (c, o) => { blit(c, Art.mound(), o.x, o.y, (o.s || 1) * .9, false); blit(c, Art.crop(o.k), o.x, o.y + 6, (o.s || 1) * .9, false, 1, 0, .5, 1); },
    glow: (c, o) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, o.x, o.y, 4, o.r || 100, [[0, o.col || 'rgba(255,240,170,.6)'], [1, 'rgba(255,240,170,0)']]); c.fillRect(o.x - (o.r || 100), o.y - (o.r || 100), (o.r || 100) * 2, (o.r || 100) * 2); c.restore(); }
  };
  function hib(c, o) { c.save(); c.translate(o.x, o.y); c.scale(o.s || 1, o.s || 1); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); c.fillStyle = lg(c, 0, 0, 0, -26, [[0, '#d8341a'], [1, '#ff9a2a']]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-14, -8, -14, -26, 0, -28); c.bezierCurveTo(14, -26, 14, -8, 0, 0); c.fill(); c.restore(); } c.restore(); }

  function render(page) {
    return mk(960, 540, c => {
      c.drawImage(bgImg(page.bg), 0, 0, 960, 540);
      if (page.tint) { c.fillStyle = page.tint; c.fillRect(0, 0, 960, 540); }
      (page.items || []).forEach(o => { const f = DRAW[o.t]; if (f) { c.save(); f(c, o); c.restore(); } });
      if (page.fg === 'grass') c.drawImage(Art.huntFG(), 0, 0, 960, 540);
      if (page.dark) { c.fillStyle = rg(c, 480, 300, 200, 640, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,10,' + page.dark + ')']]); c.fillRect(0, 0, 960, 540); }
    }, 1.4);
  }
  return { render, riverBG, DRAW };
})();
