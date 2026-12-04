/* Comprueba que los 21 niveles de «Fruta al ritmo» se pueden terminar: un robot que prueba entradas por adelantado los juega con la misma física del juego.
   Uso (desde la raíz): node docs/ritmo-validar.js */
global.window = { addEventListener() {} }; global.Core = { register() {} }; global.Art = {}; global.StoryArt = {};
require('../js/games/ritmo.js'); const R = window.__ritmo; let win = 0;
for (let i = 0; i < R.LEVELS.length; i++) { const L = R.getLevel(i), r = R.bot(L); if (r.won) win++; console.log(String(i + 1).padStart(2), R.LEVELS[i].name.padEnd(24), r.won ? 'GANA' : 'MUERE ' + r.pct + '%'); }
console.log('niveles ganados por el robot:', win, 'de', R.LEVELS.length);
