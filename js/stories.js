'use strict';
/* Cuentos: leyendas que se cuentan en la región guaraní, ADAPTADAS para chicos (máx. 10 páginas por cuento, incluida la carátula).
   Son versiones resumidas: existen otras versiones. Ver docs/PENDIENTES.md (revisar con fuentes antes de la exposición).
   Cada página: {bg, tint, dark, fg, items:[...], text}. Posiciones en un lienzo de 960x540 (los pies de los personajes en y≈490-510). */
const NOTE = 'Leyenda adaptada de la tradición guaraní. Existen otras versiones.';
const NIGHT = 'rgba(8,14,50,.5)';
const STORIES = [
  {
    id: 'yerba', title: 'La leyenda de la yerba mate', sub: 'Cómo nació la Caá', pages: [
      { cover: true, bg: 'forest', tint: 'rgba(255,190,110,.22)', items: [{ t: 'cloud', x: 170, y: 190, s: 1.1 }, { t: 'moon', x: 800, y: 200, r: 38, glow: .4 }, { t: 'yerba', x: 480, y: 505, s: 1.7, glow: 1 }] },
      { bg: 'night', items: [{ t: 'moon', x: 260, y: 330, r: 80 }, { t: 'cloud', x: 560, y: 320, s: 1.9, col: 'rgba(235,240,255,.95)' }, { t: 'sparkles', x: 480, y: 330, r: 260, n: 26, seed: 3 }], text: 'Hace mucho tiempo, Yací, la Luna, y Araí, la Nube, eran amigas y vivían en el cielo.' },
      { bg: 'forest', items: [{ t: 'sparkles', x: 470, y: 300, r: 130, n: 22, seed: 4 }, { t: 'cloud', x: 160, y: 210, s: .8 }, { t: 'yaci', x: 380, y: 505, s: .95 }, { t: 'arai', x: 560, y: 505, s: .95 }], text: 'Un día quisieron conocer la selva y bajaron a la Tierra convertidas en dos mujeres.' },
      { bg: 'forest', items: [{ t: 'flower', x: 150, y: 485, s: 1.2 }, { t: 'yaci', x: 330, y: 505, s: .95 }, { t: 'arai', x: 500, y: 505, s: .95 }, { t: 'animal', k: 'carpincho', x: 770, y: 488, s: 1.15, tt: .6 }, { t: 'flower', x: 880, y: 500, s: 1 }], text: 'Caminaron entre árboles y flores, felices de conocer todo lo que veían.' },
      { bg: 'forest', dark: .35, items: [{ t: 'yaci', x: 250, y: 505, s: .9, scared: 1 }, { t: 'arai', x: 400, y: 505, s: .9, scared: 1 }, { t: 'jaguar', x: 720, y: 495, s: 1.05, flip: true }], text: 'De pronto, un yaguareté apareció entre las hojas y se acercó a ellas.' },
      { bg: 'forest', items: [{ t: 'yaci', x: 120, y: 505, s: .85, scared: 1 }, { t: 'arai', x: 240, y: 505, s: .85, scared: 1 }, { t: 'archer', x: 470, y: 505, s: .95, ang: -.03 }, { t: 'jaguar', x: 840, y: 485, s: .75 }], text: 'Un anciano cazador guaraní las vio y corrió a ayudarlas. Con su flecha espantó al yaguareté.' },
      { bg: 'night', tint: 'rgba(30,20,60,.25)', items: [{ t: 'moon', x: 760, y: 120, r: 46 }, { t: 'house', x: 480, y: 480, s: 1.35 }, { t: 'glow', x: 480, y: 390, r: 90 }], text: 'Esa noche, el anciano se durmió en su choza, contento de haberlas salvado.' },
      { bg: 'night', items: [{ t: 'moon', x: 800, y: 100, r: 38 }, { t: 'glow', x: 330, y: 360, r: 200, col: 'rgba(210,225,255,.45)' }, { t: 'yaci', x: 330, y: 505, s: 1.05 }, { t: 'yerba', x: 700, y: 505, s: 1.15, glow: 1 }, { t: 'sparkles', x: 560, y: 380, r: 160, n: 22, seed: 8 }], text: 'En sueños, Yací se le apareció: «Como agradecimiento, hice brotar una planta frente a tu casa: la Caá».' },
      { bg: 'village', items: [{ t: 'elder', x: 330, y: 505, s: 1.05, pose: 'offer' }, { t: 'yerba', x: 640, y: 505, s: 1.1 }, { t: 'sparkles', x: 520, y: 330, r: 100, n: 12, seed: 14 }], text: 'Le enseñó a tostar y moler sus hojas para preparar una bebida que daría fuerza, curaría males y uniría a las personas en amistad.' },
      { end: true, bg: 'village', items: [{ t: 'mate', x: 480, y: 480, s: 1.9 }, { t: 'sparkles', x: 480, y: 330, r: 150, n: 16, seed: 9 }], text: 'Así nació la yerba mate, que hasta hoy se comparte entre amigos y familias.', note: NOTE }
    ]
  },
  {
    id: 'pombero', title: 'El Pombero', sub: 'Kuarahy Jára, el cuidador del monte', pages: [
      { cover: true, bg: 'night', items: [{ t: 'moon', x: 190, y: 120, r: 40 }, { t: 'glow', x: 480, y: 360, r: 220, col: 'rgba(255,230,120,.25)' }, { t: 'pombero', x: 480, y: 515, s: 1.75 }, { t: 'firefly', x: 250, y: 330, t0: 1 }, { t: 'firefly', x: 740, y: 300, gold: 1 }] },
      { bg: 'night', items: [{ t: 'pombero', x: 780, y: 490, s: .75 }, { t: 'firefly', x: 250, y: 360 }, { t: 'firefly', x: 460, y: 300, gold: 1 }, { t: 'firefly', x: 600, y: 400 }], text: 'En el monte del noreste cuentan que vive el Pombero, el cuidador de los pájaros y de la selva.' },
      { bg: 'night', items: [{ t: 'glow', x: 480, y: 380, r: 240, col: 'rgba(255,230,120,.2)' }, { t: 'pombero', x: 480, y: 515, s: 1.5 }], text: 'Es bajito, muy peludo, de brazos largos, y usa un gran sombrero de paja.' },
      { bg: 'night', items: [{ t: 'pombero', x: 270, y: 505, s: 1.05 }, { t: 'bird', k: 'tangara', x: 520, y: 480, s: 1.5 }, { t: 'bird', k: 'guacamayo', x: 650, y: 485, s: 1.5, flip: true }, { t: 'bird', k: 'loro', x: 780, y: 480, s: 1.5 }], text: 'Camina de noche sin hacer ruido y cuida a los pájaros del monte.' },
      { bg: 'village', tint: NIGHT, items: [{ t: 'offering', x: 230, y: 490, s: 1.5 }, { t: 'crop', k: 'maiz', x: 450, y: 440, s: .9 }, { t: 'crop', k: 'zapallo', x: 600, y: 470, s: .95 }, { t: 'crop', k: 'mandioca', x: 750, y: 440, s: .9 }, { t: 'pombero', x: 880, y: 500, s: .75, flip: true }], text: 'Si los campesinos le dejan tabaco, miel o caña por la noche, el Pombero cuida sus cultivos y animales.' },
      { bg: 'night', tint: 'rgba(90,10,10,.18)', items: [{ t: 'glow', x: 480, y: 340, r: 220, col: 'rgba(255,60,40,.3)' }, { t: 'pombero', x: 480, y: 515, s: 1.45 }, { t: 'bird', k: 'tangara', x: 130, y: 470, s: 1.3 }, { t: 'bird', k: 'loro', x: 820, y: 470, s: 1.3, flip: true }], text: 'Pero si alguien caza pájaros por diversión, el Pombero se enoja.' },
      { bg: 'night', items: [{ t: 'hunter', x: 420, y: 510, s: .9 }, { t: 'qmarks', x: 420, y: 250 }, { t: 'pombero', x: 860, y: 500, s: .85, flip: true, a: .85 }], text: 'También se enoja si alguien imita su silbido. Entonces le juega bromas pesadas y hasta puede hacer que se pierda en el monte.' },
      { end: true, bg: 'night', items: [{ t: 'pombero', x: 300, y: 505, s: 1.1 }, { t: 'offering', x: 600, y: 495, s: 1.4 }, { t: 'bird', k: 'tangara', x: 780, y: 485, s: 1.4 }, { t: 'firefly', x: 540, y: 300 }, { t: 'firefly', x: 700, y: 330, gold: 1 }], text: 'Por eso se dice que hay que respetar a la naturaleza y a quienes la cuidan.', note: NOTE }
    ]
  },
  {
    id: 'yaguarete', title: 'El Yaguareté-Abá', sub: 'La leyenda del hombre tigre', pages: [
      { cover: true, bg: 'night', items: [{ t: 'moon', x: 760, y: 130, r: 46 }, { t: 'jaguar', x: 480, y: 510, s: 1.8 }, { t: 'glow', x: 560, y: 410, r: 36, col: 'rgba(255,240,120,.9)' }] },
      { bg: 'forest', fg: 'grass', items: [{ t: 'jaguar', x: 480, y: 505, s: 1.3 }], text: 'Los guaraníes respetaban y temían al yaguareté, el felino más grande de la selva.' },
      { bg: 'village', items: [{ t: 'elder', x: 330, y: 505, s: 1 }, { t: 'hunter', x: 560, y: 510, s: .95 }, { t: 'sparkles', x: 450, y: 300, r: 140, n: 14, seed: 6 }], text: 'Cuentan que algunas personas, como un chamán o un guerrero maldecido, podían convertirse en yaguareté.' },
      { bg: 'night', items: [{ t: 'moon', x: 780, y: 120, r: 42 }, { t: 'elder', x: 300, y: 505, s: .95 }, { t: 'pelt', x: 590, y: 490, s: 1.3 }, { t: 'sparkles', x: 590, y: 420, r: 110, n: 14, seed: 11 }], text: 'Para lograrlo, de noche se revolcaban sobre un cuero de yaguareté mientras rezaban ciertas oraciones.' },
      { bg: 'night', items: [{ t: 'moon', x: 780, y: 120, r: 42 }, { t: 'pelt', x: 480, y: 495, s: 1.2 }, { t: 'elder', x: 400, y: 505, s: 1, a: .55 }, { t: 'jaguar', x: 560, y: 500, s: 1.05, a: .6 }, { t: 'sparkles', x: 480, y: 360, r: 200, n: 40, seed: 12 }], text: 'Entonces su cuerpo cambiaba y se convertía en un yaguareté.' },
      { bg: 'night', tint: NIGHT, items: [{ t: 'moon', x: 160, y: 120, r: 44 }, { t: 'jaguar', x: 520, y: 505, s: 1.3, flip: true }, { t: 'firefly', x: 760, y: 330 }, { t: 'firefly', x: 700, y: 400, gold: 1 }], text: 'Con la fuerza del yaguareté recorría el monte durante la noche.' },
      { bg: 'night', items: [{ t: 'moon', x: 780, y: 120, r: 42 }, { t: 'pelt', x: 360, y: 495, s: 1.15 }, { t: 'jaguar', x: 560, y: 500, s: 1, a: .55 }, { t: 'elder', x: 700, y: 505, s: .95, a: .6 }, { t: 'cycle', x: 480, y: 300, s: 1.2 }], text: 'Para volver a ser persona, repetía el ritual al revés.' },
      { end: true, bg: 'forest', fg: 'grass', items: [{ t: 'jaguar', x: 480, y: 505, s: 1.45 }, { t: 'sparkles', x: 480, y: 330, r: 160, n: 14, seed: 13 }], text: 'Así nació el mito del Yaguareté-Abá, que muestra el respeto y el temor hacia el animal más grande de la selva.', note: NOTE }
    ]
  },
  {
    id: 'irupe', title: 'La leyenda del Irupé', sub: 'La flor de la Luna', pages: [
      { cover: true, bg: 'river', items: [{ t: 'moon', x: 780, y: 110, r: 48 }, { t: 'pad', x: 260, y: 440, r: 120 }, { t: 'pad', x: 700, y: 470, r: 100 }, { t: 'pad', x: 480, y: 410, r: 90 }, { t: 'irupe', x: 480, y: 392, s: 2 }] },
      { bg: 'river', items: [{ t: 'moon', x: 700, y: 120, r: 54 }, { t: 'girl', x: 200, y: 505, s: .95 }, { t: 'sparkles', x: 700, y: 140, r: 120, n: 14, seed: 21 }], text: 'Irupé era una joven guaraní que vivía junto al río y amaba mirar la Luna.' },
      { bg: 'river', items: [{ t: 'moon', x: 700, y: 110, r: 52 }, { t: 'girl', x: 220, y: 505, s: .95 }, { t: 'firefly', x: 420, y: 330 }, { t: 'firefly', x: 560, y: 400, gold: 1 }], text: 'Cada noche salía a la orilla y le contaba sus sueños.' },
      { bg: 'river', items: [{ t: 'moon', x: 700, y: 100, r: 46 }, { t: 'glow', x: 560, y: 400, r: 120, col: 'rgba(220,235,255,.5)' }, { t: 'moon', x: 560, y: 400, r: 34, glow: .2 }, { t: 'girl', x: 330, y: 505, s: .95 }], text: 'Una noche vio la Luna reflejada en el agua y quiso alcanzarla.' },
      { bg: 'river', items: [{ t: 'moon', x: 700, y: 100, r: 46 }, { t: 'girl', x: 420, y: 505, s: .95 }, { t: 'sparkles', x: 600, y: 420, r: 130, n: 20, seed: 22 }], text: 'Se acercó tanto a la orilla que el agua la envolvió.' },
      { bg: 'river', items: [{ t: 'moon', x: 480, y: 160, r: 90 }, { t: 'sparkles', x: 480, y: 330, r: 220, n: 32, seed: 23 }], text: 'La Luna, conmovida, no quiso que Irupé desapareciera.' },
      { bg: 'river', items: [{ t: 'moon', x: 780, y: 100, r: 44 }, { t: 'pad', x: 300, y: 430, r: 110 }, { t: 'pad', x: 680, y: 450, r: 100 }, { t: 'irupe', x: 480, y: 400, s: 1.7 }, { t: 'sparkles', x: 480, y: 360, r: 160, n: 26, seed: 24 }], text: 'Entonces la convirtió en una flor muy bella: el irupé.' },
      { end: true, bg: 'river', items: [{ t: 'moon', x: 760, y: 100, r: 44 }, { t: 'pad', x: 200, y: 450, r: 100 }, { t: 'pad', x: 500, y: 430, r: 80 }, { t: 'pad', x: 790, y: 470, r: 110 }, { t: 'irupe', x: 500, y: 418, s: 1.2 }, { t: 'irupe', x: 220, y: 450, s: .8 }, { t: 'irupe', x: 800, y: 470, s: .9 }], text: 'Hoy el irupé flota sobre el agua con sus grandes hojas redondas y abre su flor bajo la luz de la Luna.', note: NOTE }
    ]
  }
];
