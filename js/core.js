'use strict';
/* Base compartida: pantallas, temporizador, puntaje, entrada (Pointer Events), audio, escalado. */
const Core = (function () {
  const W = 960, H = 540;
  const games = {}, order = [];
  let canvas, ctx, k = 1, ambCtx, frameN = 0;
  let cur = null, inst = null, state = 'menu'; // menu | intro | play | ending | end | pause
  let score = 0, timeLeft = 0, goalMax = 0, goalVal = 0;
  let muted = false, last = 0, floats = [], endTimer = null;
  const $ = id => document.getElementById(id);

  function register(def) { games[def.id] = def; order.push(def.id); }

  /* ---------- audio (ver js/sound.js) ---------- */
  function ensureAudio() { Sound.ensure(); }
  function sfx(n, arg) { Sound.cue(n, arg); }
  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('ag_muted', m ? '1' : '0'); } catch (e) {}
    $('muteBtn').textContent = m ? 'Sin sonido' : 'Sonido';
    $('muteBtn').setAttribute('aria-pressed', m);
    $('muteHub').textContent = 'Sonido: ' + (m ? 'no' : 'sí');
    $('muteHub').setAttribute('aria-pressed', m);
    Sound.setMuted(m);
  }

  /* ---------- HUD / puntaje ---------- */
  function setScore(n) { score = Math.max(0, n); $('scoreVal').textContent = score; }
  function addScore(n) { score = Math.max(0, score + n); $('scoreVal').textContent = score; }
  function setGoal(v, max, label) {
    goalVal = v; if (max != null) goalMax = max; if (label) $('goalLbl').textContent = label;
    $('goalVal').textContent = goalVal + '/' + goalMax;
  }
  function float(x, y, text, color) { floats.push({ x, y, text, color: color || '#fff', t: 0 }); }

  /* ---------- flujo ---------- */
  const SCREENS = ['hub', 'menu', 'videos', 'story', 'reader', 'gameScreen'];
  function go(id) { SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== id)); Sound.screen(id); }
  function showSection(id) {
    state = 'menu'; inst = null; cur = null; checkOrient();
    if (endTimer) clearTimeout(endTimer);
    $('overlay').classList.add('hidden'); go(id);
  }
  function showMenu() { showSection('menu'); }   // menú de juegos
  function openGame(id) {
    ensureAudio(); goFull(true); rotSkipped = false; Sound.music(null);
    cur = games[id]; score = 0; floats = [];
    if (endTimer) clearTimeout(endTimer);
    go('gameScreen'); document.querySelector('.hud-item.timer').style.display = cur.noTimer ? 'none' : '';
    resize();
    inst = cur.make(); timeLeft = cur.time;
    $('scoreVal').textContent = '0'; goalMax = cur.goal; setGoal(0, cur.goal, cur.goalLabel);
    inst.reset(); updateTime();
    state = 'intro'; checkOrient();
    showOverlay({ title: cur.title, text: cur.how, edu: '', b1: 'Jugar', f1: startPlay, b2: 'Menú', f2: showMenu, thumb: true });
  }
  function startPlay() {
    ensureAudio(); goFull(true); hideOverlay();
    score = 0; floats = []; timeLeft = cur.time; $('scoreVal').textContent = '0'; setGoal(0, goalMax);
    inst.reset(); if (inst.start) inst.start();
    state = 'play'; Sound.music(null); Sound.ambience(cur.ambience);
  }
  function retry() { state = 'intro'; startPlay(); }
  function finish(win, text, opts) {
    if (state !== 'play') return;
    state = 'ending'; Sound.ambience(null); sfx(win ? 'win' : 'lose');
    endTimer = setTimeout(() => {
      if (state !== 'ending') return;
      state = 'end';
      showOverlay({
        title: win ? '¡Muy bien!' : '¡Se acabó el tiempo!',
        text: text + ' · Puntos: ' + score,
        edu: CONFIG.SHOW_EDU ? EDU[cur.id] : '',
        b1: 'Volver a jugar', f1: retry, b2: 'Menú', f2: showMenu, thumb: false,
        ...(win && opts && opts.next ? { b1: 'Siguiente nivel', f1: () => { inst.nextLevel(); retry(); }, b2: 'Salir' } : {}),
        ...(win && opts && opts.final ? { title: opts.final.title, text: opts.final.text, edu: '', b1: 'Volver a empezar', f1: () => { inst.restart(); retry(); }, b2: 'Menú' } : {})
      });
    }, 900);
  }
  function showOverlay(o) {
    $('ovTitle').textContent = o.title; $('ovText').textContent = o.text; $('ovEdu').textContent = o.edu || '';
    $('ovBtn1').textContent = o.b1; $('ovBtn1').onclick = o.f1;
    $('ovBtn2').textContent = o.b2; $('ovBtn2').onclick = o.f2;
    const t = $('ovThumb'); t.style.display = o.thumb ? '' : 'none';
    if (o.thumb) { const c = t.getContext('2d'); c.clearRect(0, 0, t.width, t.height); cur.thumb(c, t.width, t.height); }
    $('overlay').classList.remove('hidden'); $('ovBtn1').focus({ preventScroll: true });
  }
  function hideOverlay() { $('overlay').classList.add('hidden'); }
  function updateTime() {
    const t = Math.max(0, timeLeft);
    $('timeVal').textContent = Math.ceil(t);
    $('timeBar').style.transform = 'scaleX(' + (cur ? t / cur.time : 1) + ')';
  }

  /* ---------- entrada ---------- */
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * view.visW + view.offX, (e.clientY - r.top) / r.height * view.visH + view.offY];
  }
  function bindInput() {
    canvas.addEventListener('pointerdown', e => {
      if (!e.isPrimary || state !== 'play') return;
      e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      const p = toGame(e); inst.down && inst.down(p[0], p[1], e.pointerType);
    });
    canvas.addEventListener('pointermove', e => {
      if (!e.isPrimary || !inst) return;
      const p = toGame(e); if (state === 'play' || state === 'intro') inst.move && inst.move(p[0], p[1], e.pointerType);
    });
    const up = e => { if (!e.isPrimary || state !== 'play') return; const p = toGame(e); inst.up && inst.up(p[0], p[1], e.type === 'pointercancel'); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ---------- tamaño ---------- */
  const view = { offX: 0, offY: 0, visW: W, visH: H, x0: 0, x1: W };
  /* El juego llena el 100 % de la pantalla: en pantallas anchas se recorta un poco arriba/abajo (hasta 22 %)
     y, si todavía sobra ancho, el escenario se prolonga a los costados (reflejo del fondo). */
  function resize() {
    if (!canvas) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    document.body.classList.toggle('hudov', vw > vh && Math.min(vw, vh) < 700);   // celular horizontal: la barra flota sobre el juego
    const st = $('stage'), sw = st.clientWidth, sh = st.clientHeight;
    if (sw <= 0 || sh <= 0) return;
    const aspect = sw / sh, focus = cur && cur.focus != null ? cur.focus : .5, MAXCROP = .22;
    let cw, ch;
    if (aspect < W / H) { cw = sw; ch = sw * H / W; view.visW = W; view.visH = H; view.offX = 0; view.offY = 0; }
    else {
      cw = sw; ch = sh;
      view.visH = Math.max(W / aspect, H * (1 - MAXCROP)); view.visW = aspect * view.visH;
      view.offY = (H - view.visH) * focus; view.offX = -(view.visW - W) / 2;
    }
    view.x0 = view.offX; view.x1 = view.offX + view.visW;
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2), bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    k = canvas.width / view.visW;
    checkOrient();
  }
  /* Dibuja el fondo del juego y prolonga el escenario a los costados si hace falta. */
  function drawBg(c, img, filler) {
    c.drawImage(img, 0, 0, W, H);
    const m = -view.offX; if (m <= .5) return;
    const f = filler || img;
    for (const side of [-1, 1]) for (let i = 0; i * W < m; i++) {
      const x0 = side < 0 ? -(i + 1) * W : W + i * W;
      c.save();
      if (i % 2 === 0) { c.translate(x0 + W, 0); c.scale(-1, 1); c.drawImage(f, 0, 0, W, H); } else c.drawImage(f, x0, 0, W, H);
      c.restore();
    }
  }

  /* ---------- pantalla completa ---------- */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function lockLandscape() { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
  function goFull(force) {
    const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    if (!coarse && !force) return;
    const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f || fsEl()) return;
    try { const r = f.call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(lockLandscape).catch(() => {}); } catch (e) {}
  }
  function toggleFull() {
    if (fsEl()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} } else goFull(true);
  }

  /* ---------- aviso de girar el celular ---------- */
  let rotSkipped = false;
  function pauseGame(fs) {
    if (state !== 'play') return;
    state = 'pause'; Sound.ambience(null); Sound.pause(true);
    showOverlay({
      title: fs === true ? 'Pantalla completa' : 'Pausa',
      text: fs === true ? 'Este juego se juega a pantalla completa.' : 'El juego quedó en pausa.', edu: '',
      b1: fs === true ? 'Seguir en pantalla completa' : 'Continuar',
      f1: () => { if (fs === true) goFull(true); hideOverlay(); state = 'play'; Sound.pause(false); Sound.ambience(cur && cur.ambience); },
      b2: 'Menú', f2: showMenu, thumb: false
    });
  }
  /* los juegos se juegan a pantalla completa: si se sale de ella, se pausa hasta volver */
  let wasFull = false;
  function onFsChange() { setTimeout(resize, 150); if (fsEl()) wasFull = true; else if (wasFull && state === 'play') pauseGame(true); }
  function checkOrient() {
    const portrait = window.innerHeight > window.innerWidth, phone = Math.min(window.innerWidth, window.innerHeight) < 700;
    if (!portrait) rotSkipped = false;
    const show = portrait && phone && !rotSkipped && state !== 'menu';   // solo al entrar a un juego
    $('rotate').classList.toggle('hidden', !show);
    if (show) pauseGame();
  }

  /* ---------- bucle ---------- */
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (!cur || !inst) return;
    if (state === 'play') {
      if (!cur.noTimer) { timeLeft -= dt; updateTime(); }
      inst.update(dt);
      if (!cur.noTimer && timeLeft <= 0 && state === 'play') { timeLeft = 0; updateTime(); inst.timeUp(); }
    } else if (state === 'ending') inst.update(dt);
    ctx.setTransform(k, 0, 0, k, -view.offX * k, -view.offY * k);
    inst.draw(ctx);
    if ((++frameN & 7) === 0) { try { ambCtx.drawImage(canvas, 0, 0, 64, 36); } catch (e) {} }
    floats = floats.filter(f => (f.t += dt) < 1.1);
    for (const f of floats) {
      ctx.globalAlpha = Math.min(1, 2.2 - f.t * 2); ctx.font = 'bold 26px Georgia,serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,20,10,.85)'; ctx.strokeText(f.text, f.x, f.y - f.t * 46);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - f.t * 46);
    }
    ctx.globalAlpha = 1;
  }

  function buildMenu() {
    const box = $('cards'); box.style.setProperty('--n', order.length);
    order.forEach(id => {
      const g = games[id], b = document.createElement('button'); b.className = 'card';
      const c = document.createElement('canvas'); c.width = 440; c.height = 280; g.thumb(c.getContext('2d'), 440, 280);
      b.appendChild(c);
      const t = document.createElement('div'); t.className = 't'; t.innerHTML = '<b></b><span></span>';
      t.firstChild.textContent = g.title; t.lastChild.textContent = g.blurb; b.appendChild(t);
      b.onclick = () => openGame(id); box.appendChild(b);
    });
  }

  function init() {
    canvas = $('c'); ctx = canvas.getContext('2d'); ambCtx = $('amb').getContext('2d');
    try { muted = localStorage.getItem('ag_muted') === '1'; } catch (e) {}
    buildMenu(); bindInput(); setMuted(muted);
    $('backBtn').onclick = showMenu;
    $('muteBtn').onclick = () => setMuted(!muted); $('muteHub').onclick = () => setMuted(!muted);
    window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseGame();
    });
    $('fsBtn').onclick = toggleFull; document.addEventListener('fullscreenchange', onFsChange); document.addEventListener('webkitfullscreenchange', onFsChange);
    if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('fsBtn').classList.add('hidden');
    try {
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const standalone = window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
      if (ios && !standalone && localStorage.getItem('ag_ios_tip') !== '1') {
        $('iosTip').classList.remove('hidden');
        $('iosTipOk').onclick = () => { $('iosTip').classList.add('hidden'); try { localStorage.setItem('ag_ios_tip', '1'); } catch (e) {} };
      }
    } catch (e) {}
    $('rotSkip').onclick = () => { rotSkipped = true; checkOrient(); };
    checkOrient();
    const sp = $('splash');
    if (sp) { let gone = false; const bye = () => { if (gone) return; gone = true; sp.classList.add('out'); setTimeout(() => sp.remove(), 600); }; sp.addEventListener('pointerdown', bye); setTimeout(bye, (window.innerHeight > window.innerWidth && Math.min(window.innerWidth, window.innerHeight) < 700) ? 4800 : 3000); }
    Sound.screen('hub');
    const unlock = () => { Sound.ensure(); if (Sound.state === 'running') ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => document.removeEventListener(t, unlock, true)); };
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, unlock, true));
    document.addEventListener('click', () => goFull(), { once: true });
    $('fsHub').onclick = toggleFull; if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('fsHub').classList.add('hidden');
    requestAnimationFrame(loop);
  }

  return {
    W, H, view, drawBg, setScore, go, showSection, showMenu, goFull, toggleFull, get inst() { return inst; }, register, init, addScore, setGoal, float, finish, sfx,
    get score() { return score; }, get state() { return state; },
    get timeLeft() { return timeLeft; }, get timeUsed() { return cur ? cur.time - timeLeft : 0; }, get timeTotal() { return cur ? cur.time : 0; }
  };
})();
