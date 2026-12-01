'use strict';
/* Arte de los cuentos: personajes y escenas ilustradas (dibujadas por código, igual que el resto del juego).
   Cada página es {bg, tint, items:[...]} y StoryArt.render(page) devuelve un lienzo de 960x540. */
const StoryArt = (function () {
  const { cache, rng, mk, shade, lg, rg, ell, blit, leaf, frond, tuft } = Art;
  const SKIN = ['#bd6a3c', '#8f4d27'];

  /* ---------- personajes ---------- */
  function woman(key, dress, dress2, hair, scared) {
    return cache(key, () => mk(150, 272, x => {
      x.fillStyle = hair; x.beginPath(); x.moveTo(56, 56); x.bezierCurveTo(36, 100, 42, 170, 58, 214); x.lineTo(96, 208); x.bezierCurveTo(104, 150, 100, 100, 94, 56); x.closePath(); x.fill();
      [58, 80].forEach(px => { x.fillStyle = lg(x, px - 8, 0, px + 8, 0, [[0, SKIN[0]], [1, SKIN[1]]]); x.beginPath(); x.moveTo(px - 7, 220); x.lineTo(px + 7, 220); x.lineTo(px + 5, 262); x.lineTo(px - 5, 262); x.closePath(); x.fill(); x.fillStyle = shade(SKIN[1], -.1); ell(x, px + 3, 265, 13, 5); x.fill(); });
      x.fillStyle = lg(x, 36, 100, 112, 240, [[0, dress], [1, dress2]]); x.beginPath(); x.moveTo(50, 104); x.quadraticCurveTo(72, 96, 98, 104); x.lineTo(114, 238); x.quadraticCurveTo(74, 250, 34, 238); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(50, 104); x.quadraticCurveTo(72, 96, 98, 104); x.lineTo(94, 118); x.quadraticCurveTo(72, 112, 54, 118); x.closePath(); x.fill();
      x.fillStyle = '#e0a54a'; x.fillRect(48, 150, 54, 6);
      const armsPts = scared ? [[[46, 108], [40, 140], [62, 132]], [[102, 108], [112, 140], [92, 130]]] : [[[46, 108], [40, 140], [38, 172]], [[102, 108], [110, 140], [112, 170]]];
      armsPts.forEach(a => { x.strokeStyle = SKIN[0]; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a[0][0], a[0][1]); x.lineTo(a[1][0], a[1][1]); x.lineTo(a[2][0], a[2][1]); x.stroke(); x.fillStyle = SKIN[0]; ell(x, a[2][0], a[2][1] + (scared ? 0 : 4), 5.4, 6); x.fill(); });
      x.fillStyle = SKIN[1]; x.fillRect(68, 86, 14, 18);
      x.fillStyle = lg(x, 56, 40, 92, 84, [[0, '#c9824f'], [1, '#9a5a30']]); ell(x, 76, 64, 18, 22); x.fill();
      x.fillStyle = hair; x.beginPath(); x.moveTo(56, 66); x.bezierCurveTo(48, 34, 70, 34, 80, 38); x.bezierCurveTo(96, 40, 98, 54, 95, 62); x.bezierCurveTo(88, 52, 70, 50, 62, 58); x.lineTo(58, 80); x.closePath(); x.fill();
      if (scared) {   // cara de susto: ojos grandes, cejas arriba, boca abierta y una gota de sudor
        x.fillStyle = '#fff'; ell(x, 83, 62.5, 4.8, 4.5); x.fill(); x.strokeStyle = '#1a0f08'; x.lineWidth = 1; x.stroke(); x.fillStyle = '#1a0f08'; ell(x, 84, 62.5, 1.7, 1.7); x.fill();
        x.strokeStyle = '#1a0f08'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(77, 53); x.quadraticCurveTo(83, 49, 89, 53); x.stroke();
        x.strokeStyle = '#7a4524'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(90, 66); x.quadraticCurveTo(93, 70, 89, 72); x.stroke();
        x.fillStyle = '#4a1410'; ell(x, 85.5, 77.5, 3.2, 4.4); x.fill(); x.strokeStyle = '#8a3a22'; x.lineWidth = 1.2; x.stroke();
        x.fillStyle = '#9fd8f7'; x.beginPath(); x.moveTo(97, 50); x.quadraticCurveTo(100, 56, 97, 58); x.quadraticCurveTo(94, 56, 97, 50); x.fill();
      } else {
        x.fillStyle = '#fff'; ell(x, 83, 63, 3.4, 2.6); x.fill(); x.fillStyle = '#1a0f08'; ell(x, 84, 63, 1.9, 1.9); x.fill();
        x.strokeStyle = '#1a0f08'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(78, 57.5); x.quadraticCurveTo(83, 55, 88, 57); x.stroke();
        x.strokeStyle = '#7a4524'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(90, 66); x.quadraticCurveTo(93, 70, 89, 72); x.stroke();
        x.strokeStyle = '#8a3a22'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(81, 77); x.quadraticCurveTo(86, 80, 90, 76); x.stroke();
      }
      x.fillStyle = '#fff6e0'; for (let i = 0; i < 5; i++) { x.save(); x.translate(64, 44); x.rotate(i * 1.256); ell(x, 0, -5, 2.6, 5); x.fill(); x.restore(); } x.fillStyle = '#f2c230'; ell(x, 64, 44, 2.4, 2.4); x.fill();
    }));
  }
  const yaci = sc => woman(sc ? 'w_yaci_s' : 'w_yaci', '#e9f1ff', '#9db8e6', '#14161c', sc);
  const arai = sc => woman(sc ? 'w_arai_s' : 'w_arai', '#f4f6fa', '#b9c4d6', '#2a2630', sc);

  const jaguar = () => cache('jaguar', () => mk(260, 140, x => {
    const r = rng(21), G0 = '#e0b04c', G1 = '#b8821f', CR = '#f3e2b4', INK = '#1c1208';
    const body = () => { x.beginPath(); x.ellipse(118, 70, 84, 31, -.03, 0, 7); x.ellipse(62, 76, 34, 33, 0, 0, 7); x.ellipse(168, 68, 30, 31, 0, 0, 7); };
    const spot = (px, py, s) => { x.fillStyle = INK; x.save(); x.translate(px, py); x.rotate(r() * 3); ell(x, 0, 0, s * (1 + r() * .5), s * (.75 + r() * .4)); x.fill(); x.restore(); };
    const rosette = (cx, cy, s) => {
      x.fillStyle = 'rgba(160,100,22,.6)'; ell(x, cx, cy, 5.4 * s, 4.2 * s, r() * 3); x.fill();
      const n = 5 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const a = k / n * 6.28 + r() * .5, px = cx + Math.cos(a) * 7.2 * s, py = cy + Math.sin(a) * 5.8 * s; x.save(); x.translate(px, py); x.rotate(a + 1.57); x.fillStyle = INK; ell(x, 0, 0, 3.4 * s, (1.6 + r() * .9) * s); x.fill(); x.restore(); }
      if (r() < .45) { x.fillStyle = INK; ell(x, cx, cy, 1.3 * s, 1.1 * s); x.fill(); }
    };
    x.lineCap = 'round'; const tail = () => { x.beginPath(); x.moveTo(40, 66); x.bezierCurveTo(8, 68, 2, 34, 30, 18); };
    tail(); x.strokeStyle = G1; x.lineWidth = 14; x.stroke(); tail(); x.strokeStyle = G0; x.lineWidth = 9; x.stroke();
    for (let k = 1; k < 6; k++) { const t = k / 6, px = (1 - t) ** 3 * 40 + 3 * (1 - t) ** 2 * t * 8 + 3 * (1 - t) * t * t * 2 + t ** 3 * 30, py = (1 - t) ** 3 * 66 + 3 * (1 - t) ** 2 * t * 68 + 3 * (1 - t) * t * t * 34 + t ** 3 * 18; x.fillStyle = INK; x.save(); x.translate(px, py); x.rotate(t * 2.2); ell(x, 0, 0, 3, 6.5); x.fill(); x.restore(); }
    x.fillStyle = INK; ell(x, 31, 17, 6, 5); x.fill();
    [78, 182].forEach(lx => { const hind = lx < 120; x.strokeStyle = shade(G1, -.15); x.lineWidth = 16; x.beginPath(); x.moveTo(lx, 88); x.lineTo(lx + (hind ? -4 : 5), 124); x.stroke(); x.fillStyle = shade(G1, -.2); ell(x, lx + (hind ? -8 : 9), 126, 13, 6); x.fill(); });
    body(); x.fillStyle = lg(x, 0, 36, 0, 102, [[0, G1], [.3, G0], [.72, G0], [1, CR]]); x.fill();
    x.save(); body(); x.clip();
    for (let gy = 44, row = 0; gy < 96; gy += 14, row++) for (let gx = 34 + (row % 2) * 9; gx < 200; gx += 18) { const px = gx + (r() - .5) * 6, py = gy + (r() - .5) * 5; if (py > 86) spot(px, py, 1.7); else rosette(px, py, .9 + r() * .25); }
    x.restore();
    [88, 176].forEach(lx => { const hind = lx < 120, ox = lx + (hind ? -2 : 4); x.strokeStyle = G0; x.lineWidth = 17; x.beginPath(); x.moveTo(lx, 86); x.lineTo(ox, 124); x.stroke(); x.fillStyle = G0; ell(x, ox, 126, 14, 6.5); x.fill(); x.fillStyle = CR; ell(x, ox + 4, 129, 11, 3.6); x.fill(); for (let k = 0; k < 4; k++) spot(lx + (r() - .5) * 8, 96 + k * 7, 1.6); });
    x.fillStyle = lg(x, 0, 24, 0, 84, [[0, G0], [1, CR]]); x.beginPath(); x.moveTo(176, 44); x.quadraticCurveTo(196, 30, 214, 38); x.lineTo(214, 86); x.quadraticCurveTo(190, 92, 170, 84); x.closePath(); x.fill();
    x.fillStyle = lg(x, 186, 26, 240, 84, [[0, G0], [1, G1]]); ell(x, 208, 54, 30, 27); x.fill();
    x.fillStyle = CR; ell(x, 228, 64, 20, 15); x.fill(); x.fillStyle = lg(x, 0, 66, 0, 84, [[0, CR], [1, '#fff6dc']]); ell(x, 224, 74, 17, 8); x.fill();
    [[192, 28], [218, 26]].forEach((e, k) => { x.fillStyle = INK; ell(x, e[0], e[1], 9.5, 10); x.fill(); x.fillStyle = k ? G0 : G1; ell(x, e[0] + 1, e[1] + 2, 6, 6.5); x.fill(); x.fillStyle = CR; ell(x, e[0] + 1, e[1] + 3, 3, 3.5); x.fill(); });
    [[196, 36], [204, 32], [212, 36], [200, 44], [188, 50], [190, 62], [198, 70]].forEach(p => spot(p[0], p[1], 1.9));
    [[218, 70], [226, 72], [234, 70], [222, 77], [231, 78]].forEach(p => { x.fillStyle = INK; ell(x, p[0], p[1], 1.3, 1.3); x.fill(); });
    x.fillStyle = '#f7f0d8'; ell(x, 212, 50, 7, 5, .1); x.fill();
    x.fillStyle = '#d8962a'; ell(x, 213, 50, 4.6, 4.6); x.fill(); x.fillStyle = INK; ell(x, 213.4, 50, 2.5, 2.5); x.fill(); x.fillStyle = '#fff'; ell(x, 214.4, 48.8, 1, 1); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1.8; x.beginPath(); x.ellipse(212, 50, 7.2, 5.2, .1, 3.5, 6.1); x.stroke(); x.beginPath(); x.moveTo(205, 52); x.quadraticCurveTo(200, 56, 197, 60); x.stroke();
    x.fillStyle = '#4a2a22'; x.beginPath(); x.moveTo(240, 58); x.quadraticCurveTo(247, 60, 244, 66); x.quadraticCurveTo(238, 68, 237, 63); x.closePath(); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.moveTo(242, 66); x.lineTo(240, 74); x.quadraticCurveTo(232, 80, 222, 77); x.stroke();
    x.strokeStyle = 'rgba(255,255,240,.85)'; x.lineWidth = .9; [0, 4, 8].forEach(w => { x.beginPath(); x.moveTo(228, 68 + w); x.lineTo(252, 64 + w); x.stroke(); });
  }));

  const pombero = () => cache('pombero', () => mk(180, 220, x => {
    const r = rng(7), FUR = ['#3a2a1a', '#4a3622', '#2a1c10', '#5a4228'];
    // niebla oscura a sus pies
    x.fillStyle = rg(x, 90, 205, 6, 80, [[0, 'rgba(10,10,20,.5)'], [1, 'rgba(10,10,20,0)']]); ell(x, 90, 205, 80, 16); x.fill();
    // brazos larguísimos y peludos con garras
    [[-1, 46], [1, 134]].forEach(([s, sx]) => {
      x.strokeStyle = '#3a2816'; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(sx, 116); x.bezierCurveTo(sx + s * 22, 150, sx + s * 18, 184, sx + s * 10, 204); x.stroke();
      x.strokeStyle = 'rgba(120,88,52,.6)'; x.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const t = r(), px = sx + s * (22 * t * (1 - t) * 3 + 10 * t) + (r() - .5) * 12, py = 116 + t * 88; x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 3, py + 6 + r() * 5); x.stroke(); }
      for (let k = 0; k < 4; k++) { const ax = sx + s * (10 + k * 4.5 - 7), ay = 204; x.strokeStyle = '#2a1c10'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(ax, ay - 4); x.quadraticCurveTo(ax + s * 2, ay + 8, ax + s * 5 * (k - 1.5) * .6, ay + 16); x.stroke(); x.strokeStyle = '#e8e0cc'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(ax + s * 3 * (k - 1.5) * .45, ay + 10); x.lineTo(ax + s * 5 * (k - 1.5) * .6, ay + 17); x.stroke(); }
    });
    // cuerpo encorvado: silueta con mechones de pelo en punta
    const cx = 90, cy = 150;
    x.fillStyle = lg(x, 0, 96, 0, 205, [[0, '#4a3622'], [1, '#1e140a']]);
    x.beginPath(); for (let k = 0; k <= 56; k++) { const a = Math.PI + k / 56 * Math.PI * 2, spike = k % 2 ? 1.14 : 1, rx = 46 * spike + r() * 5, ry = 54 * spike + r() * 5; const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill();
    for (let i = 0; i < 380; i++) { const px = 40 + r() * 100, py = 98 + r() * 104; x.strokeStyle = FUR[Math.floor(r() * 4)]; x.globalAlpha = .75; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * 7, py + 6 + r() * 7); x.stroke(); } x.globalAlpha = 1;
    // pies pequeños, con los dedos hacia atrás
    [66, 114].forEach(px => { x.fillStyle = '#1a1008'; ell(x, px, 206, 16, 7); x.fill(); x.strokeStyle = '#1a1008'; x.lineWidth = 4; x.lineCap = 'round'; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(px - 10, 204 + k * 3); x.lineTo(px - 20, 205 + k * 4); x.stroke(); } });
    // cabeza oscura
    x.fillStyle = lg(x, 56, 52, 124, 110, [[0, '#33241a'], [1, '#120b06']]); ell(x, 90, 84, 38, 33); x.fill();
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 32 + r() * 6; x.strokeStyle = FUR[Math.floor(r() * 4)]; x.lineWidth = 1.5; x.beginPath(); x.moveTo(90 + Math.cos(a) * d, 84 + Math.sin(a) * d * .85); x.lineTo(90 + Math.cos(a) * (d + 8), 84 + Math.sin(a) * (d + 8) * .85); x.stroke(); }
    // ojos que brillan
    x.save(); x.globalCompositeOperation = 'lighter'; [72, 108].forEach(ex => { x.fillStyle = rg(x, ex, 82, 2, 22, [[0, 'rgba(255,190,40,.5)'], [1, 'rgba(255,120,0,0)']]); x.fillRect(ex - 26, 56, 52, 52); }); x.restore();
    [72, 108].forEach((ex, k) => { x.save(); x.translate(ex, 82); x.rotate(k ? .28 : -.28); x.fillStyle = '#ffd53a'; ell(x, 0, 0, 8.5, 4.6); x.fill(); x.fillStyle = '#e8420a'; ell(x, 0, 0, 5, 3.6); x.fill(); x.fillStyle = '#080402'; ell(x, 0, 0, 1.6, 4.2); x.fill(); x.restore(); });
    x.strokeStyle = '#080402'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(62, 70); x.lineTo(82, 76); x.moveTo(118, 70); x.lineTo(98, 76); x.stroke();
    // sonrisa ancha con dientes
    x.fillStyle = '#0a0504'; x.beginPath(); x.moveTo(66, 98); x.quadraticCurveTo(90, 122, 114, 98); x.quadraticCurveTo(90, 106, 66, 98); x.closePath(); x.fill();
    x.fillStyle = '#efe6d2'; for (let k = 0; k < 8; k++) { const t = (k + .5) / 8, px = 68 + t * 44, py = 100 + Math.sin(t * Math.PI) * 6; x.beginPath(); x.moveTo(px - 2.4, py - 1); x.lineTo(px + 2.4, py - 1); x.lineTo(px, py + (k % 2 ? 5 : 7.5)); x.closePath(); x.fill(); }
    // sombrero de paja grande, roto, con sombra sobre la cara
    x.fillStyle = 'rgba(0,0,0,.55)'; ell(x, 90, 66, 44, 16); x.fill();
    x.fillStyle = lg(x, 0, 18, 0, 64, [[0, '#cdb06a'], [1, '#8a7038']]); x.beginPath(); x.moveTo(50, 56); x.quadraticCurveTo(54, 16, 90, 14); x.quadraticCurveTo(126, 16, 130, 56); x.closePath(); x.fill();
    x.fillStyle = lg(x, 0, 52, 0, 68, [[0, '#bda05a'], [1, '#7a6230']]); ell(x, 90, 58, 82, 13); x.fill();
    x.strokeStyle = 'rgba(70,50,20,.6)'; x.lineWidth = 1; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28; x.beginPath(); x.moveTo(90 + Math.cos(a) * 30, 58 + Math.sin(a) * 4); x.lineTo(90 + Math.cos(a) * 82, 58 + Math.sin(a) * 13); x.stroke(); }
    x.strokeStyle = '#b79a52'; x.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const a = r() * 6.28; x.beginPath(); x.moveTo(90 + Math.cos(a) * 80, 58 + Math.sin(a) * 12.5); x.lineTo(90 + Math.cos(a) * (88 + r() * 6), 58 + Math.sin(a) * (15 + r() * 5)); x.stroke(); }
    x.fillStyle = '#2a140a'; x.fillRect(54, 46, 72, 7);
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
    elder: (c, o) => { blit(c, Art.elder(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1); limbs(c, o); },
    hunter: (c, o) => { blit(c, Art.hunter(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1); limbs(c, o); },
    yaci: (c, o) => blit(c, yaci(o.scared), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    arai: (c, o) => blit(c, arai(o.scared), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    jaguar: (c, o) => blit(c, jaguar(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    pombero: (c, o) => blit(c, pombero(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    yerba: (c, o) => { blit(c, yerba(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1); if (o.glow) { const R = 130 * (o.s || 1), gy = o.y - 70 * (o.s || 1); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, o.x, gy, 6, R, [[0, 'rgba(255,255,200,.55)'], [1, 'rgba(255,255,200,0)']]); c.fillRect(o.x - R, gy - R, R * 2, R * 2); c.restore(); } },
    mate: (c, o) => blit(c, mate(), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 1),
    house: (c, o) => blit(c, Art.house(false), o.x, o.y, o.s || 1, o.flip, o.a, 0, .5, 176 / 190),
    animal: (c, o) => Art.drawAnimal(c, o.k, o.x, o.y, o.s || 1, o.flip, o.tt || 0, o.a),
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

  /* brazos y manos del anciano/cazador (el sprite base no los trae porque el arco los dibuja aparte) */
  function limbs(c, o) {
    const s = o.s || 1, sk = ['#bd6a3c', '#8f4d27']; c.save(); c.translate(o.x, o.y); c.scale(o.flip ? -s : s, s); c.translate(-75, -272); if (o.a != null) c.globalAlpha = o.a;
    c.lineCap = 'round'; c.lineJoin = 'round';
    const arm = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
    const hand = (x, y, col) => { c.fillStyle = col; ell(c, x, y, 6.6, 7.4); c.fill(); c.strokeStyle = shade(col, -.25); c.lineWidth = 1; for (let i = -1; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 2.6 - 1.3, y + 3); c.lineTo(x + i * 2.6 - 1.3, y + 8); c.stroke(); } };
    arm([[56, 112], [48, 142], [46, 170]], sk[1], 10); hand(46, 174, sk[1]);
    if (o.pose === 'offer') { arm([[88, 110], [114, 140], [138, 128]], sk[0], 11); hand(142, 126, sk[0]); blit(c, mate(), 146, 128, .5, false, 1, 0, .5, 1); }
    else { arm([[88, 110], [98, 142], [100, 170]], sk[0], 11); hand(100, 174, sk[0]); }
    c.restore();
  }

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
