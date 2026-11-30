'use strict';
/* Sonido: efectos, ambientes y música suave, todo sintetizado con Web Audio (sin archivos de audio).
   Solo suena tras un toque del usuario y respeta el botón de silencio. */
const Sound = (function () {
  let an = null, ctx = null, master = null, noise = null, muted = false, paused = false;
  let ambName = null, ambTimer = null, bed = null, musicTimer = null, musicWanted = false, mi = 2, mcount = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function mkNoise() { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  /* iPhone: el interruptor de silencio apaga el audio web; reproducir un <audio> casi mudo lo habilita */
  let silent = null;
  function unlockIOS() {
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
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1.9;
    const comp = ctx.createDynamicsCompressor(); an = ctx.createAnalyser(); an.fftSize = 1024; master.connect(comp); comp.connect(an); an.connect(ctx.destination); noise = mkNoise();
    if (musicWanted) startMusic(); if (ambName) startAmb(ambName);
    return true;
  }
  const now = () => ctx.currentTime;
  function env(g, t, att, dur, vol) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur); }
  function osc(type, f0, f1, t, dur, vol, att) {
    const o = ctx.createOscillator(), g = ctx.createGain(); att = att || .01; o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + att + dur);
    env(g, t, att, dur, vol); o.connect(g); g.connect(master); o.start(t); o.stop(t + att + dur + .05); return o;
  }
  function nz(t, dur, vol, type, f0, f1, q) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type || 'bandpass';
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, .01, dur, vol); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function whistle(t, scale, vol) {
    scale = scale || 1; const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(900 * scale, t); o.frequency.linearRampToValueAtTime(1750 * scale, t + .35); o.frequency.linearRampToValueAtTime(1500 * scale, t + .6); o.frequency.linearRampToValueAtTime(950 * scale, t + 1.1);
    l.frequency.value = 6.5; lg.gain.value = 28 * scale; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .08); g.gain.setValueAtTime(vol || .2, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
    o.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + 1.3); l.stop(t + 1.3);
  }
  function toucan(t, vol) {
    vol = vol || .09;
    for (let i = 0; i < 3; i++) { const tt = t + i * .2; osc('sawtooth', 430 - i * 35, 300 - i * 25, tt, .13, vol, .015); nz(tt, .12, vol * .8, 'bandpass', 900, 600, 3); }
  }
  const chirp = (t, v) => { const b = rnd(2200, 3600), n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) osc('sine', b, b * 1.35, t + i * .1, .07, v || .035); };
  const cricket = (t, v) => { for (let i = 0; i < 3; i++) osc('sine', 4300, 4300, t + i * .07, .035, v || .02); };
  const owl = (t, v) => { osc('sine', 430, 380, t, .35, v || .05, .06); osc('sine', 410, 340, t + .5, .5, v || .05, .06); };
  const frog = (t, v) => { for (let i = 0; i < 3; i++) osc('sine', 170, 250, t + i * .12, .09, v || .05); };
  const CUES = {
    shoot: t => { osc('triangle', 230, 120, t, .25, .2); nz(t, .2, .12, 'bandpass', 1800, 500, 2); },
    twang: t => CUES.shoot(t),
    hit: t => { osc('triangle', 660, 660, t, .14, .15); osc('triangle', 990, 990, t + .08, .2, .13); osc('sine', 120, 60, t, .18, .2); },
    chime: t => { osc('sine', 1320, 1320, t, .5, .13); osc('sine', 1980, 1980, t + .05, .45, .08); },
    sparkle: t => [1046, 1318, 1568, 2093].forEach((f, i) => osc('sine', f, f, t + i * .07, .4, .1)),
    magic: t => { osc('sine', 220, 330, t, 1.3, .08, .25); [784, 988, 1175, 1568, 1976].forEach((f, i) => osc('triangle', f, f * 1.01, t + i * .12, .6, .06)); },
    pick: t => osc('sine', 500, 900, t, .08, .14),
    plop: t => osc('sine', 420, 160, t, .16, .2),
    wrong: t => osc('square', 200, 130, t, .25, .06),
    miss: t => nz(t, .22, .09, 'highpass', 3000, 2000, .7),
    rustle: t => CUES.miss(t),
    splash: t => { nz(t, .4, .22, 'bandpass', 2200, 500, .8); osc('sine', 400, 150, t, .2, .08); },
    hiss: t => nz(t, .5, .1, 'highpass', 4500, 3000, .5),
    squeak: t => { osc('triangle', 1900, 1200, t, .12, .13); osc('triangle', 2100, 1300, t + .13, .1, .1); },
    growl: t => { osc('sawtooth', 82, 58, t, 1.0, .12, .12); osc('sawtooth', 90, 62, t, 1.0, .08, .12); nz(t, 1, .1, 'lowpass', 320, 140, .7); },
    whistle: t => { whistle(t, 1, .2); whistle(t + 1.5, 1.15, .16); },
    tucan: t => { toucan(t, .1); osc('sine', 1320, 1320, t + .65, .35, .09); },
    chirp: t => chirp(t, .05), owl: t => owl(t, .07),
    win: t => [523, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, t + i * .11, .25, .12)),
    lose: t => [392, 330, 262].forEach((f, i) => osc('triangle', f, f, t + i * .15, .28, .1))
  };
  function cue(name) { if (muted || !ensure() || !CUES[name]) return; try { CUES[name](now()); } catch (e) {} }

  /* ---- ambientes ---- */
  function bedStart(kind) {
    bedStop(); const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    f.type = kind === 'water' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'water' ? 700 : kind === 'fire' ? 220 : 380; f.Q.value = kind === 'water' ? .8 : .5;
    g.gain.value = kind === 'water' ? .06 : kind === 'fire' ? .05 : .035; l.frequency.value = kind === 'water' ? .35 : .12; lg.gain.value = kind === 'water' ? 250 : 130; l.connect(lg); lg.connect(f.frequency);
    s.connect(f); f.connect(g); g.connect(master); s.start(); l.start(); bed = { s, l, g };
  }
  function bedStop() { if (!bed) return; try { bed.g.gain.setTargetAtTime(0, now(), .15); bed.s.stop(now() + .6); bed.l.stop(now() + .6); } catch (e) {} bed = null; }
  const PROFILES = {
    day: { bed: 'wind', tick: t => { if (Math.random() < .3) chirp(t, .03); } },
    jungle: { bed: 'wind', tick: t => { if (Math.random() < .35) chirp(t, .03); if (Math.random() < .06) toucan(t, .05); if (Math.random() < .12) cricket(t, .012); } },
    farm: { bed: 'wind', tick: t => { if (Math.random() < .2) chirp(t, .025); } },
    night: { bed: 'wind', tick: t => { if (Math.random() < .75) cricket(t, .018); if (Math.random() < .04) owl(t, .04); if (Math.random() < .1) frog(t, .035); } },
    river: { bed: 'water', tick: t => { if (Math.random() < .45) cricket(t, .015); if (Math.random() < .12) frog(t, .035); } },
    fire: { bed: 'fire', tick: t => { const n = Math.random() < .6 ? 1 : 2; for (let i = 0; i < n; i++) nz(t + Math.random() * .25, .05, .09, 'highpass', rnd(1500, 4000), null, .6); } }
  };
  function startAmb(name) {
    const p = PROFILES[name]; if (!p || !ctx) return; bedStart(p.bed);
    clearInterval(ambTimer); ambTimer = setInterval(() => { if (muted || paused || !ctx) return; try { p.tick(now()); } catch (e) {} }, name === 'fire' ? 160 : 600);
  }
  function ambience(name) { ambName = name || null; clearInterval(ambTimer); bedStop(); if (name && ctx) startAmb(name); }

  /* ---- música suave (pentatónica) ---- */
  const SCALE = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3];
  function startMusic() {
    if (musicTimer || !ctx) return;
    musicTimer = setInterval(() => {
      if (muted || paused || !ctx) return; const t = now();
      mi = Math.max(0, Math.min(SCALE.length - 1, mi + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      osc('triangle', SCALE[mi], SCALE[mi], t, 1.1, .11, .03); if (Math.random() < .35) osc('sine', SCALE[mi] * 2, SCALE[mi] * 2, t + .02, .8, .045, .03);
      if (mcount++ % 4 === 0) osc('sine', SCALE[0] / 2, SCALE[0] / 2, t, 2.2, .09, .2);
    }, 760);
  }
  function music(on) { musicWanted = !!on; if (!on) { clearInterval(musicTimer); musicTimer = null; } else if (ctx) startMusic(); }
  function screen(id) { music(id === 'hub' || id === 'story' || id === 'reader'); if (id !== 'gameScreen' && id !== 'reader') ambience(null); }
  function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 1.9, ctx.currentTime, .05); if (!m) ensure(); }
  function pause(p) { paused = p; if (master && !muted) master.gain.setTargetAtTime(p ? 0 : 1.9, ctx.currentTime, .05); }

  /* prueba sin altavoces: renderiza un efecto y devuelve su volumen (RMS) y frecuencia dominante aprox. */
  async function _render(name, sec) {
    const real = ctx, rm = master, rn = noise, off = new OfflineAudioContext(1, 44100 * sec, 44100);
    ctx = off; master = off.createGain(); master.connect(off.destination); noise = mkNoise();
    try { CUES[name](0); } catch (e) { ctx = real; master = rm; noise = rn; return { error: String(e) }; }
    const buf = await off.startRendering(); ctx = real; master = rm; noise = rn;
    const d = buf.getChannelData(0); let s = 0, zc = 0; for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; if (i && (d[i - 1] < 0) !== (d[i] < 0)) zc++; }
    return { rms: +Math.sqrt(s / d.length).toFixed(4), approxHz: Math.round(zc / 2 / sec) };
  }
  function level() { if (!an) return -1; const d = new Uint8Array(an.fftSize); an.getByteTimeDomainData(d); let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); return m; }
  return { level, get state() { return ctx ? ctx.state : 'sin-contexto'; }, ensure, cue, ambience, music, screen, setMuted, pause, _render, get ctxOk() { return !!ctx; } };
})();
