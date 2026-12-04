'use strict';
/* Juego 7 — Fruta al ritmo: plataformas de ritmo (estilo «runner de un toque»), 21 niveles con cubo, nave, bola, UFO, ola, robot, araña y columpio.
   Niveles y música propios (generados por código a partir de patrones, alineados al ritmo). La física es pura (Sim) para poder probar con un robot. */
(function () {
  /* ================= física ================= */
  const T = 42, G = 420, PX = 220, V = 340, H = 17, GR = 2500, JV = 740, DT = 1 / 120;
  const CORR = { cube: null, robot: null, ship: 7, ufo: 7, wave: 7, swing: 7, ball: 5, spider: 5 };
  const MODE_NAME = { cube: 'Cubo', ship: 'Nave', ball: 'Bola', ufo: 'UFO', wave: 'Ola', robot: 'Robot', spider: 'Araña', swing: 'Columpio' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function secAt(L, x) { const s = L.secs; let lo = 0, hi = s.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (s[m].x0 <= x) lo = m; else hi = m - 1; } return s[lo]; }
  function ceilOf(sec) { return sec.rows ? G - sec.rows * T : null; }
  function newState(L) { return { x: 0, y: G - H, vy: 0, grav: 1, mode: 'cube', sm: L.sm0, held: false, onG: true, rot: 0, sec: null, jt: 0, rising: false, used: [], alive: true, t: 0, ev: 0 }; }
  function clone(S) { const c = Object.assign({}, S); c.used = S.used.slice(); return c; }
  function lowerBound(arr, x) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m].mx < x) lo = m + 1; else hi = m; } return lo; }

  /* avanza un paso; devuelve 'dead' | 'win' | null. Los eventos (sonidos) se anotan en S.evs */
  function step(L, S, held, dt) {
    const edge = held && !S.held; S.held = held; const wasG = S.onG;
    const sec = secAt(L, S.x); if (sec !== S.sec) { S.sec = sec; if (S.mode !== sec.mode) { S.vy *= .4; S.ev |= 2; } S.mode = sec.mode; if (sec.g0 != null) S.grav = sec.g0; }
    const m = S.mode; let g = S.grav; const spd = V * S.sm, prevY = S.y;
    switch (m) {
      case 'cube': if (wasG && held) { S.vy = -JV * g; S.ev |= 1; } else S.vy += GR * g * dt; break;
      case 'robot': if (wasG && held) { S.vy = -560 * g; S.jt = 0; S.ev |= 1; } else { S.jt += dt; S.vy += ((held && S.jt < .32) ? GR * .42 : GR) * g * dt; } break;
      case 'ship': S.vy += (held ? -g : g) * 2300 * dt; S.vy = clamp(S.vy, -440, 440); break;
      case 'ufo': if (edge) { S.vy = -520 * g; S.ev |= 1; } S.vy += 2300 * g * dt; S.vy = clamp(S.vy, -800, 800); break;
      case 'ball': if (edge && wasG) { S.grav = g = -g; S.vy = 140 * g; S.ev |= 1; } S.vy += 3000 * g * dt; S.vy = clamp(S.vy, -900, 900); break;
      case 'wave': S.vy = (held ? -1 : 1) * spd * g; break;
      case 'spider': { if (edge && wasG) { S.grav = g = -g; const cy = ceilOf(S.sec); S.y = g > 0 ? G - H : (cy != null ? cy + H : S.y); S.vy = 0; S.ev |= 1; } S.vy += GR * 1.3 * g * dt; break; }
      case 'swing': if (edge) { S.grav = g = -g; S.vy *= .5; S.ev |= 1; } S.vy += 2000 * g * dt; S.vy = clamp(S.vy, -650, 650); break;
    }
    S.y += S.vy * dt; S.x += spd * dt; S.t += dt; S.onG = false;
    // rotación visual
    if (m === 'cube' || m === 'robot') { if (!wasG && !S.onG) S.rot += (Math.PI / 2) / .55 * dt * g; } else S.rot = Math.atan2(S.vy, spd) * (m === 'ship' || m === 'ufo' || m === 'swing' ? .6 : 1);
    // suelo y techo
    const cy = ceilOf(S.sec);
    if (S.y + H > G) { S.y = G - H; if (S.vy > 0) S.vy = 0; if (g > 0) S.onG = true; }
    if (cy != null && S.y - H < cy) { S.y = cy + H; if (S.vy < 0) S.vy = 0; if (g < 0) S.onG = true; }
    // objetos cercanos
    const objs = L.objs, x0 = S.x - H, x1 = S.x + H; let dead = false;
    for (let i = lowerBound(objs, x0 - 4); i < objs.length && objs[i].x0 <= x1 + 4; i++) {
      const o = objs[i], tp = o.t;
      if (tp === 'b') {
        if (x1 <= o.x0 || x0 >= o.x1) continue; const top = S.y - H, bot = S.y + H; if (bot <= o.y0 || top >= o.y1) continue;
        if (m === 'wave') { dead = true; break; }
        const pTop = prevY - H, pBot = prevY + H;
        if (g > 0 && S.vy >= 0 && (pBot <= o.y0 + 10 || bot - o.y0 <= 9)) { S.y = o.y0 - H; S.vy = 0; S.onG = true; }
        else if (g < 0 && S.vy <= 0 && (pTop >= o.y1 - 10 || o.y1 - top <= 9)) { S.y = o.y1 + H; S.vy = 0; S.onG = true; }
        else if (g > 0 && S.vy < 0 && pTop >= o.y1 - 10) { S.y = o.y1 + H; S.vy = 0; }
        else if (g < 0 && S.vy > 0 && pBot <= o.y0 + 10) { S.y = o.y0 - H; S.vy = 0; }
        else { dead = true; break; }
      } else if (tp === 's') { if (x1 - 2 > o.hx0 && x0 + 2 < o.hx1 && S.y + H - 2 > o.hy0 && S.y - H + 2 < o.hy1) { dead = true; break; } }
      else if (tp === 'w') { const nx = clamp(o.cx, S.x - H, S.x + H), ny = clamp(o.cy, S.y - H, S.y + H); if ((nx - o.cx) ** 2 + (ny - o.cy) ** 2 < (o.r * .8) ** 2) { dead = true; break; } }
      else if (tp === 'o') { if (edge && S.used.indexOf(o.id) < 0 && Math.abs(S.x - o.cx) < T * .75 && Math.abs(S.y - o.cy) < T * .75) { S.used.push(o.id); S.ev |= 4; if (o.k === 'y') S.vy = -700 * S.grav; else if (o.k === 'p') S.vy = -470 * S.grav; else { S.grav = -S.grav; S.vy = 260 * S.grav; } } }
      else if (tp === 'd') { if (S.used.indexOf(o.id) < 0 && x1 > o.x0 && x0 < o.x1 && S.y + H > o.y0 && S.y - H < o.y1) { S.used.push(o.id); S.ev |= 8; if (o.k === 'y') S.vy = -930 * S.grav; else if (o.k === 'p') S.vy = -640 * S.grav; else { S.grav = -S.grav; S.vy = 520 * S.grav; } } }
      else if (tp === 'q') { if (S.used.indexOf(o.id) < 0 && S.x >= o.cx) { S.used.push(o.id); S.ev |= 2; if (o.kind === 'g') S.grav = o.v; else if (o.kind === 'sp') S.sm = o.v; } }
    }
    if (dead) { S.alive = false; return 'dead'; }
    if (S.x >= L.endX) return 'win';
    return null;
  }

  /* ================= niveles ================= */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function builder(L, seed) {
    const r = rng(seed); let id = 0;
    const g = { x: 700, sp: V, f: false, rows: null, r, objs: L.objs };
    const cyOf = () => G - g.rows * T;
    const Y = (row, hT) => g.f ? cyOf() + row * T : G - (row + hT) * T;
    g.s = t => t * g.sp;
    g.spike = (x, n, row, dir) => { for (let i = 0; i < n; i++) { const down = dir != null ? dir < 0 : g.f; const y = down ? (row != null ? Y(row, 1) : cyOf()) : (row != null ? G - (row + 1) * T : G - T); const xx = x + i * T; L.objs.push({ t: 's', x0: xx, x1: xx + T, y0: y, y1: y + T, down, hx0: xx + T * .3, hx1: xx + T * .7, hy0: down ? y : y + T * .4, hy1: down ? y + T * .6 : y + T }); } };
    g.spikeFloor = (x, n) => g.spike(x, n, 0, 1);
    g.spikeCeil = (x, n) => { for (let i = 0; i < n; i++) { const y = cyOf(), xx = x + i * T; L.objs.push({ t: 's', x0: xx, x1: xx + T, y0: y, y1: y + T, down: true, hx0: xx + T * .3, hx1: xx + T * .7, hy0: y, hy1: y + T * .6 }); } };
    g.block = (x, w, h, row) => { const y = Y(row || 0, h); L.objs.push({ t: 'b', x0: x, x1: x + w * T, y0: y, y1: y + h * T, w, h }); };
    g.blockF = (x, w, h) => { const y = G - h * T; L.objs.push({ t: 'b', x0: x, x1: x + w * T, y0: y, y1: G, w, h }); };
    g.blockC = (x, w, h) => { const y = cyOf(); L.objs.push({ t: 'b', x0: x, x1: x + w * T, y0: y, y1: y + h * T, w, h, ceil: true }); };
    g.saw = (x, row) => { const cy = g.f ? cyOf() + (row + .5) * T : G - (row + .5) * T; L.objs.push({ t: 'w', x0: x - T, x1: x + T, cx: x, cy, r: T * .6 }); };
    g.sawAt = (x, rowFromFloor) => { const cy = G - rowFromFloor * T; L.objs.push({ t: 'w', x0: x - T, x1: x + T, cx: x, cy, r: T * .6 }); };
    g.orb = (x, row, k) => { const cy = g.f ? cyOf() + row * T : G - row * T; L.objs.push({ t: 'o', id: id++, x0: x - T, x1: x + T, cx: x, cy, k: k || 'y' }); };
    g.pad = (x, k) => { const y = g.f ? cyOf() : G - 8; L.objs.push({ t: 'd', id: id++, x0: x, x1: x + T, y0: y, y1: y + 8, k: k || 'y' }); };
    g.portal = (x, kind, v, mode, rowsC) => L.objs.push({ t: 'q', id: id++, x0: x - 8, x1: x + 8, cx: x, kind, v, mode, cy: rowsC != null ? G - rowsC * T : G - 3 * T });
    return g;
  }
  /* patrones: cada uno coloca objetos desde g.x y devuelve su duración (s). d = dificultad 0..1 */
  const PAT = {
    cube: [
      g => { g.spike(g.x, 1); return .9; },
      g => { g.spike(g.x, 2); return 1; },
      g => { g.spike(g.x, 3); return 1.15; },
      g => { g.spike(g.x, 1); g.spike(g.x + g.s(.42), 1); return 1.2; },
      g => { g.spike(g.x, 1); g.spike(g.x + g.s(.9), 1); return 1.7; },
      g => { g.blockF(g.x, 3, 1); g.spike(g.x + 3 * T + g.s(.35), 1); return 1.5; },
      g => { g.blockF(g.x, 3, 1); g.blockF(g.x + 3 * T, 3, 2); g.blockF(g.x + 6 * T, 3, 3); g.spike(g.x + 9 * T + g.s(.3), 2); return 2.3; },
      g => { g.saw(g.x, 0); return .95; },
      g => { g.spike(g.x, 4); g.orb(g.x + 2 * T, 2, 'y'); return 1.3; },
      g => { g.spike(g.x, 1); g.spike(g.x + g.s(.42), 1); g.spike(g.x + g.s(.84), 1); return 1.7; },
      g => { g.pad(g.x, 'y'); g.spike(g.x + T, 3); return 1.4; },
      g => { g.blockF(g.x, 5, 1); g.spike(g.x + 2 * T, 1, 1); return 1.6; },
      g => { g.spike(g.x, 2); g.saw(g.x + g.s(.85), 0); g.spike(g.x + g.s(1.7), 1); return 2.4; }
    ],
    ship: [
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x, 2, 2); return 1.2; },
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x + g.s(.9), 2, 2); g.blockF(g.x + g.s(1.8), 2, 3); return 2.4; },
      g => { g.spikeFloor(g.x, 3); g.spikeCeil(g.x + g.s(.6), 3); return 1.5; },
      g => { g.sawAt(g.x, 3.5); g.sawAt(g.x + g.s(.9), 2); g.sawAt(g.x + g.s(1.8), 5); return 2.3; },
      g => { g.blockF(g.x, 6, 2); g.blockC(g.x, 6, 2); return 1.8; },
      g => { for (let i = 0; i < 4; i++) { const fh = [1, 3, 2, 3][i]; g.blockF(g.x + g.s(.8) * i, 2, fh); g.blockC(g.x + g.s(.8) * i, 2, 7 - fh - 3.2 > 0 ? 7 - fh - 3.2 : 1); } return 3.4; },
      g => { g.blockF(g.x, 2, 3); g.blockC(g.x + g.s(.55), 2, 3); g.blockF(g.x + g.s(1.1), 2, 3); g.blockC(g.x + g.s(1.65), 2, 3); return 2.5; }
    ],
    ufo: [
      g => { g.blockF(g.x, 2, 1); g.blockC(g.x, 2, 2); return 1.3; },
      g => { g.spikeFloor(g.x, 2); g.spikeCeil(g.x + g.s(.8), 2); return 1.7; },
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x + g.s(.9), 2, 2); g.blockF(g.x + g.s(1.8), 2, 1); return 2.6; },
      g => { g.spikeFloor(g.x, 3); g.spikeFloor(g.x + g.s(.9), 3); return 1.9; },
      g => { g.blockF(g.x, 4, 1); g.blockC(g.x + T, 4, 1); return 1.6; },
      g => { g.sawAt(g.x, 3.5); g.sawAt(g.x + g.s(1.1), 3.5); return 2.2; }
    ],
    wave: [
      g => { g.spikeFloor(g.x, 2); g.spikeCeil(g.x + g.s(1.0), 2); return 2.0; },
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x + g.s(1.0), 2, 2); g.blockF(g.x + g.s(2.0), 2, 2); return 3.0; },
      g => { g.blockC(g.x, 6, 2); g.blockF(g.x + g.s(.6), 4, 1); return 1.8; },
      g => { for (let i = 0; i < 3; i++) { g.blockF(g.x + g.s(.95) * i * 2, 2, 2); g.blockC(g.x + g.s(.95) * (i * 2 + 1), 2, 2); } return 5.2; },
      g => { g.blockF(g.x, 3, 1); g.blockC(g.x, 3, 2); g.blockF(g.x + g.s(1.3), 3, 2); g.blockC(g.x + g.s(1.3), 3, 1); return 3; }
    ],
    ball: [
      g => { g.spikeFloor(g.x, 1); g.spikeCeil(g.x + g.s(.85), 1); g.spikeFloor(g.x + g.s(1.7), 1); return 2.4; },
      g => { g.spikeFloor(g.x, 2); g.spikeCeil(g.x + g.s(1.0), 2); return 1.9; },
      g => { g.blockF(g.x, 2, 1); g.blockC(g.x + g.s(.9), 2, 1); g.blockF(g.x + g.s(1.8), 2, 2); return 2.6; },
      g => { g.spikeFloor(g.x, 3); g.spikeCeil(g.x + g.s(.55), 1); return 1.3; },
      g => { g.spikeCeil(g.x, 2); g.spikeFloor(g.x + g.s(.8), 2); g.spikeCeil(g.x + g.s(1.6), 2); g.spikeFloor(g.x + g.s(2.4), 2); return 3.3; }
    ],
    robot: [
      g => { g.spike(g.x, 1); return .9; },
      g => { g.blockF(g.x, 2, 2); return 1.2; },
      g => { g.spike(g.x, 3); return 1.3; },
      g => { g.blockF(g.x, 3, 1); g.blockF(g.x + 3 * T, 3, 2); g.blockF(g.x + 6 * T, 3, 3); g.spike(g.x + 9 * T + g.s(.4), 1); return 2.4; },
      g => { g.blockF(g.x, 2, 3); g.spike(g.x + 2 * T + g.s(.3), 2); return 1.8; }
    ],
    spider: [
      g => { g.spikeFloor(g.x, 1); g.spikeCeil(g.x + g.s(.7), 1); g.spikeFloor(g.x + g.s(1.4), 1); return 2.0; },
      g => { g.spikeFloor(g.x, 3); g.spikeCeil(g.x + g.s(1.0), 3); return 1.8; },
      g => { g.blockF(g.x, 2, 1); g.blockC(g.x + g.s(.8), 2, 1); g.blockF(g.x + g.s(1.6), 2, 1); return 2.4; },
      g => { g.spikeCeil(g.x, 2); g.spikeFloor(g.x + g.s(.7), 2); g.spikeCeil(g.x + g.s(1.4), 2); g.spikeFloor(g.x + g.s(2.1), 2); return 2.9; }
    ],
    swing: [
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x, 2, 2); return 1.2; },
      g => { g.spikeFloor(g.x, 2); g.spikeCeil(g.x + g.s(.8), 2); return 1.6; },
      g => { g.blockF(g.x, 2, 2); g.blockC(g.x + g.s(.9), 2, 2); g.blockF(g.x + g.s(1.8), 2, 3); return 2.6; },
      g => { g.sawAt(g.x, 3.5); g.sawAt(g.x + g.s(1.0), 2); g.sawAt(g.x + g.s(2.0), 5); return 2.6; }
    ]
  };
  /* plan: [modo, compases, opciones]. Opciones: f = cubo invertido, sp = multiplicador de velocidad */
  function buildLevel(def, idx) {
    const L = { objs: [], secs: [], sm0: def.sp || 1, endX: 0, def }, g = builder(L, 1000 + idx * 77), bt = 60 / def.bpm, r = g.r;
    let sm = L.sm0; g.sp = V * sm; g.x = V * sm * 1.6;   // arranque tranquilo
    const total = def.plan.reduce((a, p) => a + p[1], 0); let done = 0;
    L.secs.push({ x0: -1e9, mode: 'cube', rows: null, g0: 1 });
    def.plan.forEach((p, pi) => {
      const [mode, bars, opt] = p, o = opt || {};
      if (o.sp && o.sp !== sm) { sm = o.sp; g.portal(g.x, 'sp', sm, null, 3); g.sp = V * sm; g.x += g.s(.7); }
      const flipped = !!o.f, rows = flipped ? 7 : CORR[mode];
      const secStart = g.x; L.secs.push({ x0: secStart, mode, rows, g0: flipped ? -1 : 1, flip: flipped });
      g.f = flipped; g.rows = rows; g.portal(secStart, 'm', 1, mode, rows != null ? rows / 2 : 3);
      if (flipped) g.portal(secStart + 4, 'g', -1, null, 3); else if (pi > 0 && L.secs[L.secs.length - 2].flip) g.portal(secStart + 4, 'g', 1, null, 3);
      g.x += g.s(.9);
      const endX = secStart + bars * 4 * bt * g.sp, lib = PAT[mode];
      while (g.x < endX - g.s(.6)) {
        const d = clamp((def.diff - 1) / 9 * .8 + (done / total) * .2 + (r() - .5) * .2, 0, 1);
        const maxI = Math.min(lib.length - 1, Math.floor(1 + d * (lib.length - 1))), pick = lib[Math.floor(r() * (maxI + 1))];
        const dur = pick(g); g.x += g.s(dur) + g.s(.95 - .55 * d);
      }
      g.x = Math.max(g.x, endX); done += bars;
    });
    g.x += g.s(1.6); L.endX = g.x; L.objs.sort((a, b) => a.x0 - b.x0);
    // x1 máximo acumulado para la búsqueda binaria
    let mx = -1e9; L.objs.forEach(o => { mx = Math.max(mx, o.x1); o.mx = mx; });
    return L;
  }

  /* ===== 21 niveles: del más tranquilo al más difícil; los modos nuevos se van sumando ===== */
  const C = (b, o) => ['cube', b, o], CF = b => ['cube', b, { f: 1 }], S = b => ['ship', b], B = b => ['ball', b], U = b => ['ufo', b], W = b => ['wave', b], R = b => ['robot', b], P = b => ['spider', b], N = b => ['swing', b];
  const TH = {
    selva: { bg: 'forest', tint: null, blk: ['#8a5a2c', '#5a3a1a'], gnd: ['#7a4a24', '#3a2412'], grass: '#6aa03a' },
    chacra: { bg: 'field', tint: null, blk: ['#b0562f', '#6a2e16'], gnd: ['#9a4626', '#4a2010'], grass: '#7ab648' },
    aldea: { bg: 'village', tint: null, blk: ['#c9a864', '#7a5a2a'], gnd: ['#b4532e', '#5a2a14'], grass: '#86b848' },
    noche: { bg: 'night', tint: null, blk: ['#4a5a7a', '#222c44'], gnd: ['#22402c', '#0c1a12'], grass: '#2a8a4a' },
    rio: { bg: 'river', tint: null, blk: ['#3a6a8a', '#1a3a54'], gnd: ['#1a4a3a', '#0a1e18'], grass: '#2a9a6a' }
  };
  const th = (k, tint, o) => Object.assign({}, TH[k], { tint }, o || {});
  const LEVELS = [
    { name: 'Primer Brote', diff: 1, bpm: 112, sp: 1, th: th('selva'), plan: [C(6), S(4), C(4)], mu: { st: 0, sc: 'majp', rt: 0, ld: 'triangle' } },
    { name: 'Camino de Barro', diff: 2, bpm: 116, sp: 1, th: th('chacra'), plan: [C(6), S(4), B(4), C(3)], mu: { st: 1, sc: 'dor', rt: 2, ld: 'square' } },
    { name: 'Río de Luna', diff: 3, bpm: 120, sp: 1, th: th('rio', 'rgba(30,60,160,.25)'), plan: [C(4), CF(4), S(4), B(4)], mu: { st: 2, sc: 'min', rt: -2, ld: 'triangle' } },
    { name: 'Selva Eléctrica', diff: 3, bpm: 124, sp: 1, th: th('selva', 'rgba(0,200,200,.28)'), plan: [C(4), S(3), U(4), C(4)], mu: { st: 3, sc: 'phr', rt: 0, ld: 'sawtooth' } },
    { name: 'Fruta Madura', diff: 4, bpm: 126, sp: 1, th: th('aldea', 'rgba(255,170,40,.18)'), plan: [C(4), W(4), S(3), U(3), C(3)], mu: { st: 1, sc: 'majp', rt: 3, ld: 'square' } },
    { name: 'Cascada', diff: 4, bpm: 128, sp: 1, th: th('rio', 'rgba(60,120,255,.3)'), plan: [C(3), B(4), W(4), R(4)], mu: { st: 2, sc: 'dor', rt: 5, ld: 'triangle' } },
    { name: 'Liana Veloz', diff: 5, bpm: 130, sp: 1.1, th: th('selva', 'rgba(20,120,40,.3)'), plan: [C(3), R(3), S(3), P(4), W(3)], mu: { st: 3, sc: 'min', rt: 0, ld: 'sawtooth' } },
    { name: 'Noche de Luciérnagas', diff: 5, bpm: 128, sp: 1.1, th: th('noche'), plan: [C(3), N(4), S(3), U(4), P(3)], mu: { st: 0, sc: 'dor', rt: -5, ld: 'triangle' } },
    { name: 'Ciclos del Maíz', diff: 5, bpm: 132, sp: 1.1, th: th('chacra', 'rgba(255,220,60,.18)'), plan: [C(3), B(3), W(3), R(3), N(3), C(2)], mu: { st: 2, sc: 'phr', rt: 2, ld: 'square' } },
    { name: 'Pasos del Yaguareté', diff: 6, bpm: 134, sp: 1.1, th: th('selva', 'rgba(255,130,40,.3)'), plan: [R(3), P(3), W(3), S(3), U(3), B(3)], mu: { st: 3, sc: 'min', rt: -3, ld: 'sawtooth' } },
    { name: 'Tambores', diff: 6, bpm: 136, sp: 1.15, th: th('aldea', 'rgba(150,40,200,.3)'), plan: [C(3), CF(3), U(3), N(3), W(3), R(3)], mu: { st: 1, sc: 'dor', rt: 0, ld: 'square' } },
    { name: 'Danza de Hojas', diff: 7, bpm: 138, sp: 1.15, th: th('selva', 'rgba(255,80,160,.26)'), plan: [B(3), P(3), U(3), S(3), W(3), N(3), C(3)], mu: { st: 2, sc: 'harm', rt: 4, ld: 'triangle' } },
    { name: 'Chacra Eléctrica', diff: 7, bpm: 140, sp: 1.2, th: th('chacra', 'rgba(0,220,255,.25)'), plan: [C(3), S(3), W(3), B(3), R(3), P(3), U(3)], mu: { st: 3, sc: 'phr', rt: 5, ld: 'sawtooth' } },
    { name: 'Ritmo del Pombero', diff: 8, bpm: 142, sp: 1.2, th: th('noche', 'rgba(160,20,20,.28)'), plan: [N(3), W(3), CF(3), U(3), P(3), S(3), R(3)], mu: { st: 3, sc: 'harm', rt: -2, ld: 'sawtooth' } },
    { name: 'Volcán', diff: 8, bpm: 144, sp: 1.25, th: th('aldea', 'rgba(255,60,0,.34)'), plan: [C(3), W(3), B(3), U(3), N(3), R(3), S(3)], mu: { st: 2, sc: 'phr', rt: 0, ld: 'square' } },
    { name: 'Hexágono de Paja', diff: 8, bpm: 140, sp: 1.25, th: th('selva', 'rgba(120,60,220,.3)'), plan: [P(3), C(3), W(3), S(3), U(3), B(3), N(3)], mu: { st: 1, sc: 'min', rt: 3, ld: 'triangle' } },
    { name: 'Tormenta Tropical', diff: 9, bpm: 148, sp: 1.3, th: th('rio', 'rgba(10,20,60,.45)'), plan: [R(3), N(3), W(3), U(3), P(3), B(3), S(3)], mu: { st: 3, sc: 'harm', rt: -4, ld: 'sawtooth' } },
    { name: 'Estrellas de Irupé', diff: 9, bpm: 146, sp: 1.3, th: th('noche', 'rgba(40,80,255,.3)'), plan: [CF(3), U(3), W(3), N(3), B(3), R(3), P(3)], mu: { st: 2, sc: 'dor', rt: 2, ld: 'triangle' } },
    { name: 'Dominador de la Selva', diff: 9, bpm: 150, sp: 1.3, th: th('selva', 'rgba(200,20,40,.3)'), plan: [W(3), S(3), P(3), U(3), N(3), B(3), R(3)], mu: { st: 3, sc: 'phr', rt: 0, ld: 'sawtooth' } },
    { name: 'Candado de Raíces', diff: 10, bpm: 150, sp: 1.35, th: th('noche', 'rgba(0,160,60,.3)'), plan: [U(3), P(3), W(3), N(3), CF(3), R(3), S(3), B(3)], mu: { st: 3, sc: 'harm', rt: -1, ld: 'square' } },
    { name: 'Dedos de Fuego', diff: 10, bpm: 154, sp: 1.4, th: th('aldea', 'rgba(255,40,0,.4)'), plan: [N(3), W(3), P(3), U(3), B(3), R(3), S(3), C(3)], mu: { st: 3, sc: 'phr', rt: 3, ld: 'sawtooth' } }
  ];
  const levelCache = {};
  const getLevel = i => levelCache[i] || (levelCache[i] = buildLevel(LEVELS[i], i));

  /* ===== robot de prueba: busca entradas que sobrevivan unos instantes (se usa para comprobar que cada nivel se puede pasar) ===== */
  function bot(L, opt) {
    opt = opt || {}; const S = newState(L); let deathX = -1, won = false; const hz = opt.horizon || .9, F = 1 / 60;
    const cands = [[[false, 9]], [[true, 9]]];
    for (let k = 0; k <= 24; k++) [.03, .06, .1, .16, .24, .34, .5].forEach(d => cands.push(k === 0 ? [[true, d], [false, 9]] : [[false, k * F], [true, d], [false, 9]]));
    for (let k = 1; k <= 12; k++) cands.push([[false, k * F], [true, 9]]);
    [.03, .06, .1, .16, .25, .4].forEach(a => [.03, .06, .1, .16, .25, .4].forEach(b => { cands.push([[true, a], [false, b], [true, 9]]); cands.push([[false, a], [true, b], [false, 9]]); }));
    [.1, .14, .2, .28, .4].forEach(p => { const seg = []; for (let i = 0; i < 9; i++) { seg.push([true, .04]); seg.push([false, p - .04]); } cands.push(seg); const seg2 = [[false, p / 2]]; for (let i = 0; i < 9; i++) { seg2.push([true, .04]); seg2.push([false, p - .04]); } cands.push(seg2); });
    [.04, .06, .08, .1, .14, .2].forEach(p => [true, false].forEach(st => [0, 1].forEach(ph => { const seg = []; if (ph) seg.push([!st, p / 2]); let h = st; for (let i = 0; i < 16; i++) { seg.push([h, p]); h = !h; } cands.push(seg); })));
    const hs = hz / DT | 0;
    function ok(S0, seg) {
      const s = clone(S0); let si = 0, tl = seg[0][1];
      for (let i = 0; i < hs; i++) { while (tl <= 0 && si < seg.length - 1) { si++; tl = seg[si][1]; } tl -= DT; const r = step(L, s, seg[si][0], DT); if (r === 'dead') return false; if (r === 'win') return true; }
      return true;
    }
    let guard = 0;
    while (guard++ < 400000) {
      let chosen = null; for (const c of cands) { if (ok(S, c)) { chosen = c; break; } }
      if (!chosen) {   // último recurso: secuencias al azar de pulsar/soltar
        const rr = rng(S.x | 0); const D = [1 / 30, .05, .08, .12, .2, .3];
        for (let k = 0; k < 1500 && !chosen; k++) { const seg = []; let h = rr() < .5; for (let i = 0; i < 12; i++) { seg.push([h, D[Math.floor(rr() * D.length)]]); h = !h; } if (ok(S, seg)) chosen = seg; }
      }
      if (!chosen) { deathX = S.x; break; }
      let end = null, si = 0, tl = chosen[0][1]; for (let i = 0; i < 2; i++) { while (tl <= 0 && si < chosen.length - 1) { si++; tl = chosen[si][1]; } tl -= DT; end = step(L, S, chosen[si][0], DT); if (end) break; }
      if (end === 'dead') { deathX = S.x; break; } if (end === 'win') { won = true; break; }
    }
    return { won, deathX, pct: Math.round(100 * Math.min(1, (won ? L.endX : Math.max(0, deathX)) / L.endX)), seconds: S.t };
  }
  window.__ritmo = { LEVELS, getLevel, bot, step, newState, T, G, PX };

  /* ================= dibujo ================= */
  const MODE_COL = { cube: '#4ad04a', ship: '#ff7ad0', ball: '#ff8a30', ufo: '#ffd23a', wave: '#30c8ff', robot: '#e6e6e6', spider: '#a060ff', swing: '#ff5a5a' };
  const FRUITS = ['mandarina', 'manzana', 'pera', 'banana', 'zapallo'];
  const ell = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); };
  function modeIcon(c, mode, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
    if (mode === 'cube') c.fillRect(-8, -8, 16, 16);
    else if (mode === 'ship') { c.beginPath(); c.moveTo(-10, 6); c.lineTo(10, 0); c.lineTo(-10, -6); c.closePath(); c.fill(); }
    else if (mode === 'ball') { c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); }
    else if (mode === 'ufo') { ell(c, 0, 3, 11, 4); c.fill(); c.beginPath(); c.arc(0, 0, 6, Math.PI, 0); c.fill(); }
    else if (mode === 'wave') { c.beginPath(); c.moveTo(-10, 8); c.lineTo(-3, -6); c.lineTo(3, 6); c.lineTo(10, -8); c.stroke(); }
    else if (mode === 'robot') { c.fillRect(-7, -9, 14, 10); c.fillRect(-7, 3, 5, 7); c.fillRect(2, 3, 5, 7); }
    else if (mode === 'spider') { c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(i * 12, -8 + k * 8); c.stroke(); } }
    else { c.beginPath(); c.arc(0, -2, 6, 0, 7); c.fill(); c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-4, -8, 0, 2); c.quadraticCurveTo(4, -8, 12, 4); c.stroke(); }
    c.restore();
  }
  const bgCache = {};
  function bgOf(th) { const k = th.bg; if (!bgCache[k]) bgCache[k] = ({ forest: Art.huntBG, field: Art.fieldBG, village: Art.villageBG, night: Art.nightBG, river: StoryArt.riverBG })[k](); return bgCache[k]; }
  function drawWorldBg(c, th, camX) {
    const v = Core.view, img = bgOf(th), sh = camX * .12, b0 = Math.floor((v.x0 + sh) / 960) - 1;
    for (let j = b0; j * 960 - sh < v.x1 + 10; j++) { const x = j * 960 - sh; if (((j % 2) + 2) % 2) { c0.save(); c0.translate(x + 960, 0); c0.scale(-1, 1); c0.drawImage(img, 0, 0, 960, 540); c0.restore(); } else c0.drawImage(img, x, 0, 960, 540); }
    if (th.tint) { c0.fillStyle = th.tint; c0.fillRect(v.x0 - 10, v.offY - 10, v.visW + 20, v.visH + 20); }
    c0.fillStyle = 'rgba(0,0,0,.16)'; c0.fillRect(v.x0 - 10, v.offY - 10, v.visW + 20, v.visH + 20);
  }
  let c0 = null;
  function drawGround(c, th, camX, L, tm) {
    const v = Core.view; c.fillStyle = Art.lg(c, 0, G, 0, 560, [[0, th.gnd[0]], [1, th.gnd[1]]]); c.fillRect(v.x0 - 10, G, v.visW + 20, 200);
    c.fillStyle = th.grass; c.fillRect(v.x0 - 10, G, v.visW + 20, 7); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(v.x0 - 10, G + 7, v.visW + 20, 3);
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; const o = -(camX % (T * 2)); for (let x = v.x0 + (o % (T * 2)) - T * 2; x < v.x1 + T; x += T * 2) { c.beginPath(); c.moveTo(x, G + 10); c.lineTo(x, 560); c.stroke(); }
    c.fillStyle = th.grass; const o2 = -(camX % 36); for (let x = v.x0 + (o2 % 36) - 36; x < v.x1 + 40; x += 36) { c.beginPath(); c.moveTo(x, G + 1); c.lineTo(x + 6, G - 9); c.lineTo(x + 12, G + 1); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(v.x0 - 10, G - 1, v.visW + 20, 2);
    for (let i = 0; i < L.secs.length; i++) { const sc = L.secs[i]; if (!sc.rows) continue; const x0 = sc.x0 - camX, x1 = (L.secs[i + 1] ? L.secs[i + 1].x0 : L.endX + 400) - camX; if (x1 < v.x0 || x0 > v.x1) continue; const cy = G - sc.rows * T, a = Math.max(x0, v.x0 - 10), b = Math.min(x1, v.x1 + 10);
      c.fillStyle = Art.lg(c, 0, cy - 300, 0, cy, [[0, th.gnd[1]], [1, th.gnd[0]]]); c.fillRect(a, cy - 400, b - a, 400); c.fillStyle = th.grass; c.fillRect(a, cy - 7, b - a, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(a, cy, b - a, 2);
      c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a, cy); c.lineTo(b, cy); c.stroke(); }
  }
  function drawObjs(c, th, camX, L, tm, S) {
    const v = Core.view, lo = v.x0 + camX - 120, hi = v.x1 + camX + 120;
    for (const o of L.objs) {
      if (o.x0 > hi) break; if (o.x1 < lo && o.mx < lo) continue; const x = o.x0 - camX;
      if (o.t === 'b') {
        const w = o.x1 - o.x0, h = o.y1 - o.y0; c.fillStyle = Art.lg(c, x, o.y0, x, o.y1, [[0, th.blk[0]], [1, th.blk[1]]]); c.fillRect(x, o.y0, w, h);
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (let i = 1; i < w / T; i++) { c.beginPath(); c.moveTo(x + i * T, o.y0); c.lineTo(x + i * T, o.y1); c.stroke(); } for (let j = 1; j < h / T - .01; j++) { c.beginPath(); c.moveTo(x, o.y0 + j * T); c.lineTo(x + w, o.y0 + j * T); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, o.ceil ? o.y1 - 4 : o.y0, w, 4); c.strokeStyle = '#1a0f08'; c.lineWidth = 3; c.strokeRect(x, o.y0, w, h);
      } else if (o.t === 's') {
        const y = o.y0; c.beginPath(); if (o.down) { c.moveTo(x, y); c.lineTo(x + T, y); c.lineTo(x + T / 2, y + T); } else { c.moveTo(x, y + T); c.lineTo(x + T / 2, y); c.lineTo(x + T, y + T); } c.closePath();
        c.fillStyle = '#26160c'; c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = 'rgba(255,200,120,.5)'; c.beginPath(); if (o.down) { c.moveTo(x + T * .3, y + 3); c.lineTo(x + T * .5, y + T * .6); c.lineTo(x + T * .42, y + 3); } else { c.moveTo(x + T * .5, y + 6); c.lineTo(x + T * .58, y + T * .55); c.lineTo(x + T * .46, y + T * .55); } c.closePath(); c.fill();
      } else if (o.t === 'w') {
        c.save(); c.translate(o.cx - camX, o.cy); c.rotate(tm * 6); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? o.r * .72 : o.r * 1.12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#2a1a10'; c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ff7a2a'; c.beginPath(); c.arc(0, 0, o.r * .22, 0, 7); c.fill(); c.restore();
      } else if (o.t === 'o') {
        const col = o.k === 'y' ? '#ffd23a' : o.k === 'p' ? '#ff7ad0' : '#40a8ff', cx = o.cx - camX, p = 1 + Math.sin(tm * 6) * .08; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = Art.rg(c, cx, o.cy, 2, T, [[0, col], [1, 'rgba(0,0,0,0)']]); c.globalAlpha = .55; c.fillRect(cx - T, o.cy - T, T * 2, T * 2); c.restore(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(cx, o.cy, T * .38 * p, 0, 7); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(cx, o.cy, T * .2, 0, 7); c.fill();
      } else if (o.t === 'd') {
        const col = o.k === 'y' ? '#ffd23a' : o.k === 'p' ? '#ff7ad0' : '#40a8ff'; c.fillStyle = col; c.strokeStyle = '#2a1a10'; c.lineWidth = 2; ell(c, x + T / 2, o.y0 + 4, T * .45, 6); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, x + T / 2, o.y0 + 2, T * .22, 2.5); c.fill();
      } else if (o.t === 'q') {
        const cx = o.cx - camX, cy = o.cy, hh = T * 1.7; let col = '#fff', ic = null; if (o.kind === 'm') { col = MODE_COL[o.mode]; ic = o.mode; } else if (o.kind === 'g') col = o.v < 0 ? '#ffe040' : '#40a8ff'; else col = o.v > 1.1 ? '#ff5a3a' : o.v < 1 ? '#9a9a9a' : '#ffd23a';
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = Art.rg(c, cx, cy, 4, hh, [[0, col], [1, 'rgba(0,0,0,0)']]); c.globalAlpha = .4; c.fillRect(cx - hh, cy - hh, hh * 2, hh * 2); c.restore();
        c.strokeStyle = col; c.lineWidth = 6; ell(c, cx, cy, T * .42, hh); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; ell(c, cx, cy, T * .3, hh * .84); c.stroke();
        if (ic) { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(cx, cy, 15, 0, 7); c.fill(); modeIcon(c, ic, cx, cy, .9); } else { c.fillStyle = col; c.font = 'bold 18px Georgia'; c.textAlign = 'center'; c.fillText(o.kind === 'g' ? (o.v < 0 ? '↑' : '↓') : (o.v > 1 ? '»' : '«'), cx, cy + 6); }
      }
    }
    // línea de meta
    const fx = L.endX - camX; if (fx > v.x0 - 80 && fx < v.x1 + 80) { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#ffd23a' : '#2a1a10'; c.fillRect(fx, 60 + i * 16, 14, 16); } c.fillStyle = Art.lg(c, fx, 0, fx + 160, 0, [[0, 'rgba(255,230,120,.7)'], [1, 'rgba(255,230,120,0)']]); c.fillRect(fx + 14, 0, 160, 560); }
  }
  function drawPlayer(c, S, fruit, tm, alpha) {
    const spr = Art.food(fruit), m = S.mode, y = S.y; c.save(); c.translate(PX, y); if (alpha != null) c.globalAlpha = alpha;
    const fr = (sc, rot) => { c.save(); c.rotate(rot || 0); c.drawImage(spr, -spr.w * sc / 2, -spr.h * sc / 2, spr.w * sc, spr.h * sc); c.restore(); };
    c.fillStyle = 'rgba(0,0,0,.25)'; if (m === 'cube' || m === 'robot' || m === 'ball' || m === 'spider') { /* sombra la dibuja el suelo */ }
    if (m === 'cube') { fr(.56, S.rot); }
    else if (m === 'ship') { c.rotate(S.rot); c.fillStyle = '#3a8a40'; c.strokeStyle = '#1a4a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(0, 26, 28, 2); c.quadraticCurveTo(0, 12, -26, 4); c.closePath(); c.fill(); c.stroke(); fr(.42); }
    else if (m === 'ball') { fr(.58, S.x * .03 * S.grav); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.stroke(); }
    else if (m === 'ufo') { c.fillStyle = '#d8b878'; c.strokeStyle = '#6a4a22'; c.lineWidth = 2; ell(c, 0, 8, 24, 7); c.fill(); c.stroke(); fr(.4); c.fillStyle = 'rgba(180,235,255,.35)'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(0, 4, 16, Math.PI, 0); c.fill(); c.stroke(); }
    else if (m === 'wave') { c.rotate(Math.atan2(S.vy, V * S.sm)); c.fillStyle = '#3a9a50'; c.strokeStyle = '#1a4a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(18, 0); c.lineTo(-14, -12); c.lineTo(-6, 0); c.lineTo(-14, 12); c.closePath(); c.fill(); c.stroke(); c.save(); c.translate(-2, 0); fr(.3); c.restore(); }
    else if (m === 'robot') { const k = Math.sin(tm * 14) * 5; c.strokeStyle = '#3a2412'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 12); c.lineTo(-8 + k, 24); c.moveTo(8, 12); c.lineTo(8 - k, 24); c.stroke(); fr(.52); }
    else if (m === 'spider') { c.scale(1, S.grav); c.strokeStyle = '#3a2412'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) { const a = Math.sin(tm * 12 + k) * 3; c.beginPath(); c.moveTo(i * 8, 6); c.lineTo(i * 20, 12 + k * 5 + a); c.stroke(); } fr(.5); }
    else { c.scale(1, S.grav); const f = Math.sin(tm * 16) * 8; c.strokeStyle = '#3a9a50'; c.lineWidth = 4; c.lineCap = 'round'; c.fillStyle = '#6ac070'; for (const i of [-1, 1]) { c.beginPath(); c.moveTo(i * 8, -2); c.quadraticCurveTo(i * 26, -14 + f, i * 30, 2 + f); c.quadraticCurveTo(i * 18, 4, i * 8, 2); c.fill(); c.stroke(); } fr(.5); }
    c.restore();
  }
  /* ================= el juego ================= */
  function store(key, def) { try { const v = JSON.parse(localStorage.getItem('ag_ritmo_' + key)); return v == null ? def : v; } catch (e) { return def; } }
  function save(key, v) { try { localStorage.setItem('ag_ritmo_' + key, JSON.stringify(v)); } catch (e) {} }

  Core.register({
    id: 'ritmo', title: 'Fruta al ritmo', blurb: 'Saltá y volá al compás: 21 niveles.', time: 99999, noTimer: true, goal: 100, goalLabel: 'Progreso', focus: .5, ambience: null,
    how: 'Tu fruta corre sola: tocá (o mantené apretado) para saltar, volar o cambiar de modo. Esquivá espinas y sierras, usá los pads y las luciérnagas-orbe. ¡21 niveles con naves, UFO, ola, bola, robot, araña y columpio! El modo práctica pone puntos de control.',
    thumb(c, w, h) { Art.thumbs.ritmo(c, w, h); },
    make() {
      let screen = 'select', li = 0, L = null, S = null, att = 1, parts = [], flash = 0, deadT = 0, winT = 0, shake = 0, tm = 0, acc = 0, pending = null, banner = 0, snaps = [], snapT = 0, lastPct = -1;
      let practice = store('practice', true), fruit = store('fruit', 'mandarina'), best = store('best', {});
      let ptr = false, key = false, deaths = 0;
      const api = {};
      const held = () => ptr || key;
      const kd = e => { if (Core.inst !== api || Core.state !== 'play') return; if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { key = true; if (screen === 'play') e.preventDefault(); } };
      const ku = e => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') key = false; };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

      function startLevel(i, fromStart) {
        li = i; L = getLevel(i); S = newState(L); att = fromStart === false ? att : 1; screen = 'play'; parts = []; snaps = []; snapT = 0; banner = 2.2; lastPct = -1; deaths = 0;
        Core.setGoal(0, 100, 'Nivel ' + (i + 1) + ' · progreso'); startMusic();
      }
      function startMusic() { Sound.ensure(); const d = LEVELS[li], m = d.mu; Sound.rhythm({ bpm: d.bpm, root: m.rt, scale: m.sc, style: m.st, lead: m.ld, seed: li * 31 + 7 }); }
      function burst(x, y, n, cols, sp, life) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (.3 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, t: 0, life: life || .8, col: cols[i % cols.length], r: 2 + Math.random() * 4, slice: Math.random() < .35 }); } }
      function die() {
        S.alive = false; screen = 'dead'; deadT = 0; shake = .35; deaths++;
        burst(S.x, S.y, 22, ['#ff9a2a', '#ffd23a', '#ff6a1a', '#fff2b0'], 420, 1.0); Sound.cue('gd_death'); if (!practice) Sound.rhythm(null);
      }
      function respawn() {
        if (practice && snaps.length) { const target = S.t - 1.1; let pick = snaps[0]; for (const sn of snaps) if (sn.S.t <= target) pick = sn; S = clone(pick.S); S.alive = true; S.held = false; }
        else { S = newState(L); att++; startMusic(); }
        screen = 'play'; parts = []; if (!practice) snaps = [];
      }
      function win() {
        screen = 'win'; winT = 0; Sound.rhythm(null); Sound.cue('gd_win'); burst(S.x, S.y, 40, ['#ffd23a', '#ff6a1a', '#6ac070', '#ffffff'], 520, 1.4);
        best[li] = 100; save('best', best); const pts = 100 * LEVELS[li].diff; Core.addScore(pts); Core.setGoal(100);
        const msg = '«' + LEVELS[li].name + '» completado' + (practice ? ' (modo práctica)' : '') + ' · ' + att + ' intento' + (att > 1 ? 's' : '');
        if (li >= LEVELS.length - 1) Core.finish(true, '', { final: { title: '¡Completaste los 21 niveles!', text: 'Sos un campeón del ritmo.\nDESAFÍA A OTRO COMPAÑERO a superarte.' } });
        else Core.finish(true, msg, { next: true });
      }
      Object.assign(api, {
        nextLevel() { pending = Math.min(LEVELS.length - 1, li + 1); },
        restart() { pending = null; },
        reset() { Sound.rhythm(null); key = false; ptr = false; parts = []; if (pending != null) { const p = pending; pending = null; startLevel(p); } else { screen = 'select'; Core.setGoal(0, 100, 'Progreso'); } },
        move() {},
        dbg() { return { screen, li, att, x: S && S.x, end: L && L.endX, mode: S && S.mode, y: S && S.y, practice }; },
        dbgSkip(f) { if (S && L) S.x = L.endX * f; },
        dbgX(x, y) { if (S) { S.x = x; if (y != null) S.y = y; S.vy = 0; } },
        dbgSecs() { return L ? L.secs.map(q => [q.mode, Math.round(q.x0)]) : []; },
        down(x, y) {
          ptr = true; const v = Core.view;
          if (screen === 'select') { handleSelect(x, y); ptr = false; return; }
          if (y > 108 && y < 150 && x > v.x0 + 8 && x < v.x0 + 128) { Sound.rhythm(null); screen = 'select'; ptr = false; Core.setGoal(0, 100, 'Progreso'); }
        },
        up() { ptr = false; },
        update(dt) {
          tm += dt; flash = Math.max(0, flash - dt); shake = Math.max(0, shake - dt); banner = Math.max(0, banner - dt);
          for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; } parts = parts.filter(p => p.t < p.life);
          if (screen === 'play') {
            acc += Math.min(dt, .05); let n = 0;
            while (acc >= DT && n++ < 8) {
              acc -= DT; const r = step(L, S, held(), DT);
              if (S.ev) { if (S.ev & 1) Sound.cue('gd_jump'); if (S.ev & 2) Sound.cue('gd_portal'); if (S.ev & 4) Sound.cue('gd_orb'); if (S.ev & 8) Sound.cue('gd_pad'); S.ev = 0; }
              if (Math.random() < .35 && (S.mode === 'wave' || S.mode === 'ship' || S.mode === 'ufo')) parts.push({ x: S.x - 14, y: S.y + (Math.random() - .5) * 10, vx: -60, vy: 0, t: 0, life: .35, col: '#ffe9a0', r: 3 });
              if (r === 'dead') { die(); break; } if (r === 'win') { win(); break; }
              snapT += DT; if (snapT >= .25) { snapT = 0; snaps.push({ S: clone(S) }); if (snaps.length > 14) snaps.shift(); }
            }
            if (screen === 'play') { const pct = Math.min(99, Math.floor(100 * S.x / L.endX)); if (pct !== lastPct) { lastPct = pct; Core.setGoal(pct); if (pct > (best[li] || 0)) { best[li] = pct; } } }
          } else if (screen === 'dead') { deadT += dt; if (deadT > .85) respawn(); }
          else if (screen === 'win') { winT += dt; }
        },
        draw(c) {
          c0 = c; const v = Core.view;
          if (screen === 'select') return drawSelect(c, v);
          const th = LEVELS[li].th, camX = S.x - PX; c.save();
          if (shake > 0) c.translate((Math.random() - .5) * shake * 30, (Math.random() - .5) * shake * 30);
          drawWorldBg(c, th, camX); drawGround(c, th, camX, L, tm); drawObjs(c, th, camX, L, tm, S);
          c.save(); c.translate(-camX, 0); for (const p of parts) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.col; if (p.slice) { c.beginPath(); c.arc(p.x, p.y, p.r * 1.8, 0, Math.PI); c.fill(); } else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } } c.restore(); c.globalAlpha = 1;
          if (screen === 'play' || screen === 'win') drawPlayer(c, S, fruit, tm);
          c.restore();
          // textos
          c.textAlign = 'left'; c.font = 'bold 15px Georgia,serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#fff';
          const tx = v.x0 + 14; c.strokeText('Intento ' + att + (practice ? ' · práctica' : ''), tx + 120, 124); c.fillText('Intento ' + att + (practice ? ' · práctica' : ''), tx + 120, 124);
          c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect ? c.roundRect(tx - 6, 108, 106, 26, 13) : c.rect(tx - 6, 108, 106, 26); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 14px Georgia,serif'; c.fillText('← Niveles', tx + 6, 126);
          if (banner > 0) { c.globalAlpha = Math.min(1, banner); c.textAlign = 'center'; c.font = 'bold 34px Georgia,serif'; c.lineWidth = 6; const cx = v.x0 + v.visW / 2; c.strokeText('Nivel ' + (li + 1) + ' · ' + LEVELS[li].name, cx, 190); c.fillStyle = '#ffd54a'; c.fillText('Nivel ' + (li + 1) + ' · ' + LEVELS[li].name, cx, 190); c.font = '16px Georgia,serif'; c.fillStyle = '#fff'; c.strokeText(MODE_NAME[S.mode], cx, 216); c.fillText(MODE_NAME[S.mode], cx, 216); c.globalAlpha = 1; }
          if (screen === 'dead') { c.fillStyle = 'rgba(255,255,255,' + Math.max(0, .35 - deadT) + ')'; c.fillRect(v.x0, v.offY, v.visW, v.visH); }
          // barra de progreso
          const bw = 300, bx = v.x0 + v.visW / 2 - bw / 2, by = v.offY + v.visH - 18; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(bx, by, bw, 8); c.fillStyle = '#ffd54a'; c.fillRect(bx, by, bw * Math.min(1, S.x / L.endX), 8);
        }
      });
      /* ---- selector de niveles ---- */
      const CARD = { w: 112, h: 80, gap: 8, cols: 7, y0: 168 };
      function cardPos(i) { const col = i % CARD.cols, row = Math.floor(i / CARD.cols), tw = CARD.cols * CARD.w + (CARD.cols - 1) * CARD.gap; return { x: 480 - tw / 2 + col * (CARD.w + CARD.gap), y: CARD.y0 + row * (CARD.h + CARD.gap) }; }
      function handleSelect(x, y) {
        for (let i = 0; i < LEVELS.length; i++) { const p = cardPos(i); if (x >= p.x && x <= p.x + CARD.w && y >= p.y && y <= p.y + CARD.h) { Sound.ensure(); Sound.cue('gd_click'); startLevel(i); return; } }
        FRUITS.forEach((f, k) => { const fx = 360 + k * 46; if (Math.hypot(x - fx, y - 138) < 22) { fruit = f; save('fruit', f); Sound.cue('pick'); } });
        if (x > 700 && x < 850 && y > 124 && y < 160) { practice = !practice; save('practice', practice); Sound.cue('pick'); }
      }
      function drawSelect(c, v) {
        c.drawImage(Art.nightBG(), 0, 0, 960, 540); c.fillStyle = 'rgba(0,10,20,.55)'; c.fillRect(v.x0 - 10, v.offY - 10, v.visW + 20, v.visH + 20);
        Core.drawBg(c, Art.nightBG());
        c.fillStyle = 'rgba(0,10,20,.55)'; c.fillRect(v.x0 - 10, v.offY - 10, v.visW + 20, v.visH + 20);
        c.textAlign = 'left'; c.fillStyle = '#ffd54a'; c.font = 'bold 26px Georgia,serif'; c.fillText('ELEGÍ UN NIVEL', 40, 142);
        FRUITS.forEach((f, k) => { const fx = 360 + k * 46; c.fillStyle = f === fruit ? 'rgba(255,213,74,.9)' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(fx, 138, 21, 0, 7); c.fill(); Art.blit(c, Art.food(f), fx, 138, .42, false); });
        c.fillStyle = practice ? '#2f9a4a' : '#6a4a3a'; c.beginPath(); c.roundRect ? c.roundRect(700, 122, 160, 34, 17) : c.rect(700, 122, 160, 34); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 14px Georgia,serif'; c.textAlign = 'center'; c.fillText('Práctica: ' + (practice ? 'sí' : 'no'), 780, 144);
        for (let i = 0; i < LEVELS.length; i++) {
          const d = LEVELS[i], p = cardPos(i), done = best[i] === 100, pct = best[i] || 0;
          c.fillStyle = Art.lg(c, p.x, p.y, p.x, p.y + CARD.h, [[0, d.th.blk[0]], [1, d.th.blk[1]]]); c.beginPath(); c.roundRect ? c.roundRect(p.x, p.y, CARD.w, CARD.h, 10) : c.rect(p.x, p.y, CARD.w, CARD.h); c.fill();
          if (d.th.tint) { c.fillStyle = d.th.tint; c.fill(); } c.strokeStyle = done ? '#ffd54a' : 'rgba(255,255,255,.55)'; c.lineWidth = done ? 3 : 2; c.stroke();
          c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = 'bold 22px Georgia,serif'; c.fillText(String(i + 1), p.x + 8, p.y + 26);
          c.font = '11px Georgia,serif'; c.fillText(d.name.length > 17 ? d.name.slice(0, 16) + '…' : d.name, p.x + 8, p.y + 44);
          c.fillStyle = '#ffd54a'; for (let k = 0; k < Math.ceil(d.diff / 2); k++) { c.beginPath(); c.arc(p.x + 12 + k * 11, p.y + 58, 4, 0, 7); c.fill(); }
          c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(p.x + 8, p.y + 68, CARD.w - 16, 5); c.fillStyle = done ? '#ffd54a' : '#6ac070'; c.fillRect(p.x + 8, p.y + 68, (CARD.w - 16) * pct / 100, 5);
          if (done) { c.fillStyle = '#ffd54a'; c.font = 'bold 18px Georgia'; c.textAlign = 'right'; c.fillText('✓', p.x + CARD.w - 8, p.y + 26); }
        }
        c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '13px Georgia,serif'; c.fillText('Tocá un nivel · Fruta: tocá la que quieras · Tocar o ESPACIO = saltar', 480, 160 + 3 * (CARD.h + CARD.gap) + 16);
      }
      return api;
    },
    timeUp() {}
  });
})();
