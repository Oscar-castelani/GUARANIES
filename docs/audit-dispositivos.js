/* Auditoría por tamaño de pantalla (emulación en Chromium). Uso: node docs/audit-dispositivos.js <desde> <hasta> <salida.json>
   Cada fila de VP = [ancho, alto] en vertical, en píxeles CSS (aproximados por clase de pantalla). Prueba vertical, horizontal a pantalla completa
   y horizontal con barras del navegador (-56 px de alto). */
const { chromium } = require('playwright');
const VP = [[360,800],[360,820],[360,840],[360,780],[360,880],[384,832],[384,854],[390,844],[393,852],[393,873],[411,906],[412,892],[412,898],[412,915],[420,907],[352,355],[360,400],[720,640],[794,716]];
const GAMES = ['arco','tucanes','canasta','cosecha','fuego','luciernagas','ritmo'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const from = +process.argv[2] || 0, to = +process.argv[3] || VP.length, outF = process.argv[4] || 'audit-out.json';
  const b = await chromium.launch(); const fails = [], ok = [];
  for (const [w0, h0] of VP.slice(from, to)) {
    for (const mode of ['vertical', 'horizontal', 'horizontal+barras']) {
      const land = mode !== 'vertical', w = land ? h0 : w0, h = land ? w0 - (mode === 'horizontal+barras' ? 56 : 0) : h0;
      const tag = `${w0}x${h0} ${mode} (${w}x${h})`, F = (m) => fails.push(tag + ': ' + m);
      const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }); const p = await x.newPage();
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      try {
        await p.goto('file://' + process.cwd() + '/index.html'); await sleep(250);
        const sp = await p.evaluate(() => { const i = document.querySelector('#splash img'); if (!i) return null; const r = i.getBoundingClientRect(); const m = document.querySelector('.sp-msg'); return { img: [r.left, r.top, r.right, r.bottom], msg: m && getComputedStyle(m).display !== 'none' }; });
        if (!sp) F('portada no aparece'); else { if (sp.img[2] > w + 1 || sp.img[3] > h + 1 || sp.img[0] < -1) F('portada fuera de pantalla'); if (!land && Math.min(w, h) < 700 && !sp.msg) F('falta el aviso de girar en la portada'); if (land && sp.msg) F('aviso de girar visible con el celular horizontal'); }
        await p.evaluate(() => document.getElementById('splash').dispatchEvent(new PointerEvent('pointerdown'))); await sleep(650);
        // pantallas de secciones
        for (const sec of ['hub', 'videos', 'story', 'menu']) {
          await p.evaluate(id => Core.showSection(id), sec); await sleep(60);
          const q = await p.evaluate(id => { const m = document.getElementById(id); const bs = [...m.querySelectorAll('.card,.backs,h1,p')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect()); return { sh: m.scrollHeight, ch: m.clientHeight, out: bs.filter(b => b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.left < -1).length }; }, sec);
          if (q.sh > q.ch + 1) F(`${sec}: hace scroll (${q.sh}>${q.ch})`); if (q.out) F(`${sec}: ${q.out} elementos fuera de pantalla`);
        }
        // juegos
        for (let gi = 0; gi < GAMES.length; gi++) {
          await p.evaluate(() => Core.showSection('menu'));
          await p.evaluate(i => document.querySelectorAll('#cards .card')[i].click(), gi); await sleep(130);
          if (!land && Math.min(w, h) < 700) { const sh = await p.evaluate(() => !document.getElementById('rotate').classList.contains('hidden')); if (!sh) F(GAMES[gi] + ': falta aviso de girar al entrar'); await p.evaluate(() => document.getElementById('rotSkip').click()); }
          const ov = await p.evaluate(() => { const e = document.querySelector('.panel').getBoundingClientRect(), b = document.getElementById('ovBtn1').getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, b.height]; });
          if (ov[0] < -1 || ov[1] < -1 || ov[2] > w + 1 || ov[3] > h + 1) F(GAMES[gi] + ': panel de inicio fuera de pantalla'); if (ov[4] < 40) F(GAMES[gi] + ': botón Jugar chico');
          await p.evaluate(() => document.getElementById('ovBtn1').click()); await sleep(260);
          const g = await p.evaluate(() => { const c = document.getElementById('c').getBoundingClientRect(), hd = document.getElementById('hud'); return { c: [c.left, c.top, c.right, c.bottom], fw: c.width / innerWidth, fh: c.height / innerHeight, hud: hd.scrollWidth > hd.clientWidth + 1, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, st: Core.state }; });
          if (g.st !== 'play') F(GAMES[gi] + ': no inicia');
          if (g.c[2] > w + 1 || g.c[3] > h + 1) F(GAMES[gi] + ': lienzo fuera de pantalla'); if (g.hud) F(GAMES[gi] + ': barra superior desbordada');
          if (g.sw > w + 1 || g.sh > h + 1) F(GAMES[gi] + ': la página hace scroll');
          if (land && (g.fw < .99 || g.fh < .99)) F(GAMES[gi] + `: no llena la pantalla (${Math.round(g.fw * 100)}% x ${Math.round(g.fh * 100)}%)`);
          await p.evaluate(nx => Core.finish(true, 't', { next: nx }), gi === 1); await sleep(1050);
          const en = await p.evaluate(() => { const e = document.querySelector('.panel').getBoundingClientRect(), b1 = document.getElementById('ovBtn1').getBoundingClientRect(), b2 = document.getElementById('ovBtn2').getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, b1.bottom, b2.bottom]; });
          if (en[0] < -1 || en[1] < -1 || en[2] > w + 1 || en[3] > h + 1) F(GAMES[gi] + ': panel final fuera de pantalla');
        }
        // cuentos: todas las páginas
        await p.evaluate(() => Core.showSection('story'));
        for (let si = 0; si < 4; si++) {
          await p.evaluate(i => document.querySelectorAll('#storyCards .card')[i].click(), si); await sleep(80);
          for (let k = 0; k < 10; k++) {
            const r = await p.evaluate(() => { const bx = document.getElementById('rtext'), r = bx.getBoundingClientRect(), a1 = document.getElementById('rprev').getBoundingClientRect(), a2 = document.getElementById('rnext').getBoundingClientRect(), nx = !document.getElementById('rnext').classList.contains('hidden'); return { over: r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1, pct: r.height / innerHeight, hscroll: bx.scrollWidth > bx.clientWidth + 1, arrows: a1.left < -1 || (nx && a2.right > innerWidth + 1) || a1.bottom > innerHeight || (nx && a2.bottom > innerHeight), nx }; });
            if (r.over || r.hscroll || r.pct > .52) F(`cuento ${si + 1} pág ${k + 1}: texto no entra (${Math.round(r.pct * 100)}%)`); if (r.arrows) F(`cuento ${si + 1} pág ${k + 1}: flechas fuera de pantalla`);
            if (r.nx) await p.evaluate(() => document.getElementById('rnext').click()); else break;
          }
          await p.evaluate(() => document.getElementById('rclose').click());
        }
        if (errs.length) F('errores de JS: ' + errs.slice(0, 2).join(';'));
        if (!fails.some(f => f.startsWith(tag))) ok.push(tag);
      } catch (e) { F('la prueba falló: ' + String(e).slice(0, 120)); }
      await x.close();
    }
  }
  await b.close(); require('fs').writeFileSync(outF, JSON.stringify({ fails, ok }, null, 1)); console.log(outF, 'ok', ok.length, 'fallos', fails.length);
})();
