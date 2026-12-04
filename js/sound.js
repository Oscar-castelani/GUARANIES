'use strict';
/* Sonido: efectos variados, ambientes propios de cada juego/cuento y música distinta por cuento.
   Todo se sintetiza con Web Audio (sin archivos). Solo suena tras un toque del usuario y respeta el botón de silencio.
   La música suena SOLO en el Inicio y en los cuentos; los juegos tienen sus propios sonidos y ambiente. */
const Sound = (function () {
  let an = null, ctx = null, master = null, noise = null, muted = false, paused = false, silent = null;
  let ambName = null, ambTimer = null, bed = null, theme = null, musicTimer = null, mstep = 0, mi = 2;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], R = () => 1 + (Math.random() - .5) * .14;
  const VOL = 1.9;

  function mkNoise() { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function unlockIOS() {   // iPhone: el interruptor de silencio apaga el audio web; un <audio> casi mudo lo habilita
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (silent) { silent.play().catch(() => {}); return; }
    try {
      const sr = 8000, n = 800, b = new Uint8Array(44 + n * 2), dv = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
      silent = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); silent.loop = true; silent.volume = .02; silent.setAttribute('playsinline', ''); silent.play().catch(() => {});
    } catch (e) {}
  }
  function ensure() {
    unlockIOS();
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; return false; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : VOL;
    const comp = ctx.createDynamicsCompressor(); an = ctx.createAnalyser(); an.fftSize = 1024; master.connect(comp); comp.connect(an); an.connect(ctx.destination); noise = mkNoise();
    if (theme) startMusic(); if (ambName) startAmb(ambName);
    return true;
  }
  const now = () => ctx.currentTime;
  function env(g, t, att, dur, vol) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur); }
  function osc(type, f0, f1, t, dur, vol, att, vib) {
    const o = ctx.createOscillator(), g = ctx.createGain(); att = att || .01; o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + att + dur);
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + att + dur + .05); }
    env(g, t, att, dur, vol); o.connect(g); g.connect(master); o.start(t); o.stop(t + att + dur + .05); return o;
  }
  function nz(t, dur, vol, type, f0, f1, q) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type || 'bandpass';
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, .01, dur, vol); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  const PENT = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5];
  function whistle(t, mel, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), f = o.frequency; vol = vol || .2;
    o.type = 'sine'; l.frequency.value = rnd(5.5, 7.5); lg.gain.value = 26; l.connect(lg); lg.connect(f);
    const M = [[[0, 900], [.35, 1750], [.6, 1500], [1.1, 950]], [[0, 1200], [.15, 1900], [.3, 1200], [.45, 1900], [.7, 1400]], [[0, 1800], [.5, 1500], [1.1, 800], [1.3, 700]]][mel % 3], end = M[M.length - 1][0];
    f.setValueAtTime(M[0][1], t); M.slice(1).forEach(p => f.linearRampToValueAtTime(p[1], t + p[0]));
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .07); g.gain.setValueAtTime(vol, t + end - .12); g.gain.exponentialRampToValueAtTime(.0001, t + end + .1);
    o.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + end + .2); l.stop(t + end + .2);
  }
  function toucan(t, vol, kind) {
    vol = vol || .09; kind = kind == null ? Math.floor(Math.random() * 3) : kind;
    if (kind === 0) for (let i = 0; i < 3; i++) { const tt = t + i * .2; osc('sawtooth', 430 * R() - i * 35, 300 - i * 25, tt, .13, vol, .015); nz(tt, .12, vol * .8, 'bandpass', 900, 600, 3); }
    else if (kind === 1) for (let i = 0; i < 2; i++) { const tt = t + i * .42; osc('sawtooth', 360 * R(), 250, tt, .3, vol, .03, [28, 40]); nz(tt, .28, vol * .7, 'bandpass', 700, 500, 2); }
    else for (let i = 0; i < 6; i++) { const tt = t + i * .09; osc('square', 900 * R() - i * 20, 700, tt, .06, vol * .7, .008); }
  }
  function chirp(t, v, kind) {
    v = v || .035; kind = kind == null ? Math.floor(Math.random() * 5) : kind; const b = rnd(2000, 3500);
    if (kind === 0) for (let i = 0; i < 3; i++) osc('sine', b, b * 1.35, t + i * .1, .07, v);            // trino corto
    else if (kind === 1) { osc('sine', b * .8, b * 1.5, t, .16, v); osc('sine', b * 1.5, b * .9, t + .2, .22, v); }   // pi-uu
    else if (kind === 2) for (let i = 0; i < 6; i++) osc('sine', b * (1 + i * .03), b * (1.2 + i * .03), t + i * .055, .04, v * .8);   // trino rápido
    else if (kind === 3) { osc('sine', b * 1.6, b * .7, t, .45, v, .03, [12, 60]); }                       // silbido descendente (sabiá)
    else for (let i = 0; i < 4; i++) osc('triangle', 1400 + i * 160, 1500 + i * 180, t + i * (.18 - i * .02), .08, v * 1.1);   // hornero que se acelera
  }
  const cricket = (t, v) => { const n = 2 + Math.floor(Math.random() * 3), f = rnd(3900, 4800); for (let i = 0; i < n; i++) osc('sine', f, f, t + i * .07, .035, v || .02); };
  const cicada = (t, v) => { osc('sawtooth', rnd(5200, 6200), null, t, rnd(.9, 1.6), (v || .012), .2, [rnd(30, 50), 150]); };
  const owl = (t, v) => { osc('sine', 430, 380, t, .35, v || .05, .06); osc('sine', 410, 340, t + .5, .5, v || .05, .06); };
  const frog = (t, v) => { const n = 2 + Math.floor(Math.random() * 3), f = rnd(150, 210); for (let i = 0; i < n; i++) osc('sine', f, f * 1.4, t + i * .12, .09, v || .05); };
  const bee = (t, v) => { const f = rnd(170, 230); osc('sawtooth', f, f * 1.15, t, rnd(.9, 1.5), v || .015, .3, [rnd(60, 90), 8]); };
  const howler = (t, v) => { osc('sawtooth', 95, 70, t, 1.6, v || .05, .3, [9, 6]); nz(t, 1.6, (v || .05) * .7, 'lowpass', 380, 200, .7); };
  const marimba = (t, f, v) => { osc('sine', f, f, t, .45, v || .12, .005); osc('sine', f * 4, f * 4, t, .12, (v || .12) * .35, .003); };
  const bell = (t, f, v) => { [1, 2.76].forEach((m, i) => osc('sine', f * m, f * m, t, 1.2 / (i + 1), (v || .1) / (i + 1), .005)); };

  const CUES = {
    shoot: t => { const f = rnd(190, 260); osc('triangle', f, f * .5, t, .25, .2); nz(t, .2, .12, 'bandpass', rnd(1500, 2200), 500, 2); },
    hit: t => { const v = Math.floor(Math.random() * 3); osc('sine', 120, 60, t, .18, .2); if (v === 0) { osc('triangle', 660 * R(), null, t, .14, .15); osc('triangle', 990 * R(), null, t + .08, .2, .13); } else if (v === 1) bell(t, pick(PENT), .1); else { osc('square', 700 * R(), 500, t, .05, .08); osc('square', 900 * R(), 700, t + .06, .06, .07); } },
    hit_carpincho: t => { osc('sine', 1500, 1100, t, .12, .12); osc('sine', 1400, 1000, t + .14, .14, .1); osc('sine', 110, 55, t, .16, .18); },
    hit_venado: t => { nz(t, .2, .16, 'bandpass', 700, 400, 1.5); osc('sine', 240, 160, t + .04, .2, .1); osc('sine', 110, 60, t, .16, .16); },
    hit_pecari: t => { osc('sawtooth', 150, 100, t, .16, .12); osc('sawtooth', 140, 95, t + .2, .18, .1); nz(t, .14, .08, 'lowpass', 500, 300, 1); },
    chime: t => { const f = pick(PENT); osc('sine', f, f, t, .5, .13); osc('sine', f * 1.5, f * 1.5, t + .05, .45, .07); },
    sparkle: (t, n) => { const s = Math.floor(Math.random() * 3), k = Math.min(4, n || 0); [0, 2, 4, 6].forEach((d, i) => osc('sine', PENT[Math.min(7, s + d + k)] * 1.0, null, t + i * .07, .4, .1)); },
    magic: t => { osc('sine', 220 * R(), 330, t, 1.3, .08, .25); const s = Math.floor(Math.random() * 3); [0, 1, 2, 4, 5].forEach((d, i) => osc('triangle', PENT[s + d], PENT[s + d] * 1.01, t + i * .12, .6, .06)); },
    pick: t => { const v = Math.floor(Math.random() * 3); if (v === 0) osc('sine', 500 * R(), 900, t, .08, .14); else if (v === 1) { osc('sine', 900 * R(), null, t, .04, .12); nz(t, .03, .06, 'highpass', 3000, null, .5); } else { osc('triangle', 600 * R(), 800, t, .05, .12); osc('triangle', 800 * R(), 1000, t + .05, .05, .09); } },
    plop: (t, n) => { osc('sine', 420, 160, t, .16, .18); marimba(t + .03, PENT[Math.min(7, n || 0)] * .5, .13); },
    wrong: t => { if (Math.random() < .5) osc('square', 200, 130, t, .25, .06); else { osc('sine', 300, 200, t, .06, .15); osc('sine', 280, 190, t + .12, .06, .12); } },
    miss: t => nz(t, rnd(.12, .22), .05, 'bandpass', rnd(1200, 2000), 900, .8),
    rustle: t => CUES.miss(t),
    crunch_maiz: t => { nz(t, .16, .14, 'bandpass', 2600, 1800, 1.2); osc('sine', 600, 300, t, .06, .1); },
    crunch_mandioca: t => { osc('sine', 100, 55, t, .2, .22); nz(t, .14, .12, 'lowpass', 500, 250, 1); },
    crunch_zapallo: t => { osc('sine', 230, 150, t, .14, .2); nz(t, .06, .08, 'bandpass', 1500, 900, 1); },
    splash: t => { const v = Math.floor(Math.random() * 3); nz(t, .35, .1, 'bandpass', 1100 - v * 150, 350, .7); osc('sine', 260 + v * 40, 120, t, .18, .05); },
    hiss: t => nz(t, rnd(.3, .45), .035, 'lowpass', 2200, 1200, .5),
    squeak: t => { const b = rnd(1600, 2300); osc('triangle', b, b * .65, t, .12, .13); osc('triangle', b * 1.1, b * .7, t + .13, .1, .1); },
    growl: t => { const v = Math.random() < .5; osc('sawtooth', v ? 82 : 66, v ? 58 : 44, t, 1.0, .12, .12, v ? null : [14, 5]); osc('sawtooth', 90, 62, t, 1.0, .08, .12); nz(t, 1, .1, 'lowpass', 320, 140, .7); },
    whistle: t => { const a = Math.floor(Math.random() * 3); whistle(t, a, .2); whistle(t + 1.6, a + 1, .16); },
    tucan: t => { toucan(t, .1); bell(t + .7, pick(PENT), .07); },
    chirp: t => chirp(t, .05), owl: t => owl(t, .07), frog: t => frog(t, .06),
    win: t => { const s = pick([[523, 659, 784, 1046], [440, 554, 659, 880], [587, 740, 880, 1175]]); s.forEach((f, i) => osc('triangle', f, f, t + i * .11, .25, .12)); },
    gd_jump: t => osc('triangle', 520 * R(), 880, t, .07, .05, .003),
    gd_click: t => osc('square', 700, 900, t, .04, .06, .003),
    gd_orb: t => { osc('sine', 880, 1320, t, .12, .12, .004); osc('triangle', 1760, null, t + .03, .1, .05, .004); },
    gd_pad: t => { osc('sine', 260, 760, t, .16, .16, .005); },
    gd_portal: t => { osc('sawtooth', 200, 1200, t, .28, .06, .01); nz(t, .25, .05, 'bandpass', 600, 3000, 1.5); },
    gd_death: t => { nz(t, .5, .26, 'lowpass', 1800, 150, .8); osc('sine', 180, 40, t, .45, .3, .003); osc('square', 320, 60, t, .3, .06, .003); },
    gd_win: t => { [523, 659, 784, 1046, 1318].forEach((f, i) => { osc('triangle', f, f, t + i * .09, .3, .1, .005); osc('sine', f * 2, f * 2, t + i * .09, .25, .04, .005); }); },
    lose: t => { const s = pick([[392, 330, 262], [349, 294, 233]]); s.forEach((f, i) => osc('triangle', f, f, t + i * .15, .28, .1)); }
  };
  /* ---- motor de ritmo (juego «Fruta al ritmo»): bombo, tambor, bajo y melodía que cambian por nivel ---- */
  const SCALES = { majp: [0, 2, 4, 7, 9], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11] };
  let rh = null;
  function rhythm(cfg) {
    if (rh) { clearInterval(rh.timer); rh = null; } if (!cfg || muted) return; if (!ensure()) return;
    rh = { cfg, step: 0, next: now() + .08, timer: null }; rh.timer = setInterval(rhTick, 25);
  }
  function rhTick() {
    if (!rh || !ctx) return; if (muted || paused) { rh.next = Math.max(rh.next, now() + .05); return; }
    const spb = 60 / rh.cfg.bpm / 4; let guard = 0; while (rh.next < now() + .15 && guard++ < 8) { try { rhStep(rh.step, rh.next); } catch (e) {} rh.step++; rh.next += spb; }
  }
  function rhStep(i, t) {
    const c = rh.cfg, st = c.style, bar = Math.floor(i / 16), j = i % 16, sc = SCALES[c.scale] || SCALES.min;
    const rootF = 110 * Math.pow(2, ((c.root || 0) + [0, 0, -4, -2, 0, -5, -4, -2][bar % 8]) / 12);
    const kicks = [[0, 8], [0, 6, 8, 14], [0, 4, 8, 12], [0, 3, 6, 8, 11, 14]][st] || [0, 8];
    if (kicks.indexOf(j) >= 0) { osc('sine', 150, 45, t, .17, .24, .003); nz(t, .02, .04, 'lowpass', 600, null, 1); }
    if (j === 4 || j === 12) { nz(t, .13, .07, 'bandpass', 1800, 900, 1.2); osc('triangle', 230, 160, t, .07, .05, .003); }
    if (j % 2 === 0 || st >= 2) nz(t, .03, st >= 2 ? .035 : .025, 'highpass', 7000, null, .6);
    if ((st === 1 || st === 3) && (j === 2 || j === 10)) osc('sine', 210, 130, t, .1, .08, .003);   // tambor de la selva
    const bass = [[0, 8], [0, 3, 6, 8, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 3, 4, 6, 8, 9, 11, 12, 14]][st] || [0, 8];
    if (bass.indexOf(j) >= 0) osc(st >= 3 ? 'sawtooth' : 'square', rootF / 2, null, t, .15, .08, .005);
    if (j % 2 === 0 || st === 3) {
      const k = (c.seed * 7 + i * 3 + bar * 5) % 11, idx = (k + (j >> 1) * 2 + bar) % sc.length, oct = (k % 4 === 0) ? 4 : 2;
      if (k % 3 !== 0 || st === 3) osc(c.lead || 'triangle', rootF * oct * Math.pow(2, sc[idx] / 12), null, t, .11, .035, .004);
    }
  }
  function cue(name, arg) { if (muted || !ensure() || !CUES[name]) return; try { CUES[name](now(), arg); } catch (e) {} }

  /* ---- ambientes (uno distinto por juego / escena) ---- */
  function bedStart(kind) {
    bedStop(); const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    f.type = kind === 'water' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'water' ? 700 : kind === 'fire' ? 220 : 380; f.Q.value = kind === 'water' ? .8 : .5;
    g.gain.value = kind === 'water' ? .06 : kind === 'fire' ? .022 : .035; l.frequency.value = kind === 'water' ? .35 : .12; lg.gain.value = kind === 'water' ? 250 : 130; l.connect(lg); lg.connect(f.frequency);
    s.connect(f); f.connect(g); g.connect(master); s.start(); l.start(); bed = { s, l, g };
  }
  function bedStop() { if (!bed) return; try { bed.g.gain.setTargetAtTime(0, now(), .15); bed.s.stop(now() + .6); bed.l.stop(now() + .6); } catch (e) {} bed = null; }
  const P = Math.random;
  const PROFILES = {
    day: { bed: 'wind', tick: t => { if (P() < .3) chirp(t, .03); } },
    savanna: { bed: 'wind', tick: t => { if (P() < .5) cicada(t, .01); if (P() < .15) chirp(t, .03, pick([1, 3, 4])); } },
    jungle: { bed: 'wind', tick: t => { if (P() < .3) chirp(t, .03); if (P() < .07) toucan(t, .05); if (P() < .12) cricket(t, .012); if (P() < .03) howler(t, .04); if (P() < .06) frog(t, .03); } },
    field: { bed: 'wind', tick: t => { if (P() < .25) bee(t, .014); if (P() < .2) chirp(t, .025); if (P() < .15) cricket(t, .01); } },
    orchard: { bed: 'wind', tick: t => { if (P() < .2) chirp(t, .028, pick([0, 1, 3])); if (P() < .18) nz(t, .3, .025, 'bandpass', 2500, 1500, .8); } },
    farm: { bed: 'wind', tick: t => { if (P() < .2) chirp(t, .025); } },
    night: { bed: 'wind', tick: t => { if (P() < .75) cricket(t, .018); if (P() < .04) owl(t, .04); if (P() < .1) frog(t, .035); } },
    river: { bed: 'water', tick: t => { if (P() < .45) cricket(t, .015); if (P() < .12) frog(t, .035); } },
    fire: { bed: 'fire', tick: t => { if (P() < .3) nz(t + P() * .2, .035, .03, 'bandpass', rnd(600, 1300), null, 1.4); if (P() < .08) osc('sine', rnd(90, 130), null, t, .25, .03, .05); } }
  };
  function startAmb(name) {
    const p = PROFILES[name]; if (!p || !ctx) return; bedStart(p.bed);
    clearInterval(ambTimer); ambTimer = setInterval(() => { if (muted || paused || !ctx) return; try { p.tick(now()); } catch (e) {} }, name === 'fire' ? 420 : 600);
  }
  function ambience(name) { ambName = name || null; clearInterval(ambTimer); bedStop(); if (name && ctx) startAmb(name); }

  /* ---- música: un tema distinto por cuento (solo Inicio y cuentos) ---- */
  const MIN = [220, 246.9, 261.6, 329.6, 349.2, 440, 493.9], MAJ = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3];
  const THEMES = {
    hub: { ms: () => 760, play(t) { const S = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3]; mi = Math.max(0, Math.min(7, mi + pick([-2, -1, -1, 0, 1, 1, 2]))); osc('triangle', S[mi], null, t, 1.1, .11, .03); if (P() < .35) osc('sine', S[mi] * 2, null, t + .02, .8, .045, .03); if (mstep % 4 === 0) osc('sine', 110, null, t, 2.2, .09, .2); } },
    yerba: { ms: () => rnd(600, 1100), play(t) { mi = Math.max(0, Math.min(6, mi + pick([-2, -1, 0, 1, 2]))); osc('sine', MAJ[mi], null, t, .9, .13, .09, [5.5, 4]); if (P() < .3) osc('sine', MAJ[mi] * 1.5, null, t + .1, .7, .05, .1, [5.5, 4]); if (mstep % 6 === 0) osc('sine', 130.8, null, t, 3, .08, .3); } },
    pombero: { ms: () => rnd(650, 1300), play(t) {
      // bajo continuo y disonante (tritono) que se mueve despacio
      if (mstep % 4 === 0) { osc('sine', 55, 52, t, 4.2, .2, .8, [.35, 3]); osc('triangle', 77.8, 74, t, 4.2, .09, .9, [.3, 2]); }
      // latido grave
      if (mstep % 2 === 0) { osc('sine', 62, 38, t, .22, .3, .005); osc('sine', 58, 36, t + .26, .2, .22, .005); }
      // quejido agudo que baja, con temblor
      if (P() < .4) osc('sine', rnd(700, 1100), rnd(280, 420), t + rnd(0, .3), rnd(1.4, 2.4), .05, .3, [rnd(4, 7), 22]);
      // cluster de segunda menor (muy inquietante)
      if (P() < .3) { const f = pick([220, 247, 330]); osc('triangle', f, null, t, 1.8, .05, .4); osc('triangle', f * 1.0595, null, t, 1.8, .05, .4); }
      // susurro entre los árboles y silbido lejano
      if (P() < .25) nz(t, .9, .05, 'bandpass', 2400, 1500, 3);
      if (mstep % 9 === 5) whistle(t + .3, Math.floor(Math.random() * 3), .06);
      // golpe seco con chillido corto (sobresalto)
      if (mstep % 14 === 11) { osc('sawtooth', 1300, 260, t, .5, .05, .01); osc('sine', 48, 30, t, .8, .3, .01); }
    } },
    yaguarete: { ms: () => 340, play(t) { const k = mstep % 8; if (k === 0 || k === 3 || k === 5) { osc('sine', 90, 45, t, .3, .3, .005); nz(t, .1, .1, 'lowpass', 400, 200, 1); } if (k === 4) { osc('sine', 140, 80, t, .2, .18, .005); } if (k === 7) nz(t, .12, .08, 'bandpass', 1800, 1200, 2); if (mstep % 16 === 0) osc('sawtooth', 98, null, t, 2.4, .05, .4); if (mstep % 16 === 8) osc('triangle', pick(MIN) , null, t, .8, .08, .05); } },
    irupe: { ms: () => rnd(450, 800), play(t) { const f = pick(PENT) * pick([1, 1, 2]); bell(t, f, .09); if (P() < .5) bell(t + .28, f * 1.5, .045); if (mstep % 6 === 0) osc('sine', 196, null, t, 3, .06, .5); } }
  };
  function musicLoop() {
    clearTimeout(musicTimer); musicTimer = null; if (!theme || !ctx) return; const T = THEMES[theme]; if (!T) return;
    if (!muted && !paused) { try { T.play(now()); } catch (e) {} mstep++; }
    musicTimer = setTimeout(musicLoop, T.ms());
  }
  function startMusic() { if (!ctx) return; clearTimeout(musicTimer); mstep = 0; mi = 2; musicLoop(); }
  function music(name) { if (name === theme) return; theme = name || null; clearTimeout(musicTimer); musicTimer = null; if (theme && ctx) startMusic(); }
  /* Inicio y lista de cuentos: tema «hub». El lector lo elige cada cuento. Juegos, videos y menú de juegos: sin música. */
  function screen(id) { if (id !== 'gameScreen') rhythm(null); if (id === 'hub' || id === 'story') music('hub'); else if (id !== 'reader') music(null); if (id !== 'gameScreen' && id !== 'reader') ambience(null); }
  function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : VOL, ctx.currentTime, .05); if (!m) ensure(); }
  function pause(p) { paused = p; if (master && !muted) master.gain.setTargetAtTime(p ? 0 : VOL, ctx.currentTime, .05); }

  async function _render(name, sec) {
    const real = ctx, rm = master, rn = noise, off = new OfflineAudioContext(1, 44100 * sec, 44100);
    ctx = off; master = off.createGain(); master.connect(off.destination); noise = mkNoise();
    try { CUES[name](0, 0); } catch (e) { ctx = real; master = rm; noise = rn; return { error: String(e) }; }
    const buf = await off.startRendering(); ctx = real; master = rm; noise = rn;
    const d = buf.getChannelData(0); let s = 0, zc = 0; for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; if (i && (d[i - 1] < 0) !== (d[i] < 0)) zc++; }
    return { rms: +Math.sqrt(s / d.length).toFixed(4), approxHz: Math.round(zc / 2 / sec) };
  }
  function level() { if (!an) return -1; const d = new Uint8Array(an.fftSize); an.getByteTimeDomainData(d); let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); return m; }
  return { level, get state() { return ctx ? ctx.state : 'sin-contexto'; }, get theme() { return theme; }, get amb() { return ambName; }, ensure, cue, ambience, music, rhythm, screen, setMuted, pause, _render, CUES: () => Object.keys(CUES), THEMES: () => Object.keys(THEMES), PROFILES: () => Object.keys(PROFILES) };
})();
