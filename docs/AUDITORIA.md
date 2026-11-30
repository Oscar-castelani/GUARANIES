# Auditoría de pantallas y dispositivos

Script: `docs/audit-dispositivos.js` (Playwright + Chromium). Prueba **19 tamaños de pantalla × 3 modos** (vertical, horizontal a pantalla completa y horizontal
con barras del navegador, −56 px de alto): portada y aviso de girar, Inicio / Videos / Cuentos / lista de juegos (sin scroll ni elementos fuera de pantalla),
los 6 juegos (panel de inicio, que llenen la pantalla, barra superior, panel final) y **todas las páginas de los 4 cuentos** (texto completo, flechas visibles).
Además, partidas con toques reales en 800×304, 832×328, 873×337, 915×356 y 844×390.

## Importante: qué es y qué no es
- Es **emulación en Chromium con medidas aproximadas por clase de pantalla**, no los aparatos reales. No tengo las medidas exactas de todos los modelos
  (varios, como Galaxy S26/A27/A37, Moto G77, Razr 70 o Redmi Note 17, no los conozco) y los agrupé por tamaño típico.
- No prueba Safari de iPhone, Samsung Internet ni MIUI/HarmonyOS reales, ni el rendimiento en gamas bajas, ni el sonido real.

## Tamaños usados (CSS px, vertical) y a qué clase de equipos se asignaron
| Tamaño | Equipos (por clase, aproximado) |
|---|---|
| 360×800 / 360×820 | gama de entrada HD+: Galaxy A06/A07, Moto G06/G15/G17, Redmi 14C, Honor X6e/X7e, Infinix Hot 60i/Smart 10, ZTE Blade V80 Max |
| 360×780 / 384×832 | Galaxy S24/S25/S26 y sus «+»/FE |
| 384×854 / 412×915 | Galaxy A15–A57, Moto G37–G86, Honor X7d, TCL 60R/K70 Power/NXTPAPER, Nubia Neo 3 |
| 390×844 / 393×852 | iPhone 16e / 17e |
| 393×873 / 411×906 / 412×898 / 420×907 | Redmi Note Pro, Moto Edge/G Max/Signature, Honor Magic8 Lite, OPPO Reno14/Find X9 Pro, Huawei Pura/Nova/Mate |
| 412×892 | Galaxy S25/S26 Ultra |
| 360×840 / 360×880 | Z Fold7 (pantalla externa), Z Flip7 y Razr (pantalla interna) |
| 352×355 / 360×400 | pantallas externas de plegables tipo Razr / Flip |
| 720×640 / 794×716 | plegables abiertos (Z Fold7, Razr Fold), casi cuadrados |

## Resultado
- **Todos los celulares normales (15 tamaños, 45 combinaciones): sin fallos.** Los juegos llenan el 100 % de la pantalla en horizontal, no hay scroll, los textos
  de los cuentos entran completos y las flechas se ven.
- **Bug real encontrado y corregido:** en celulares horizontales muy bajos (con barras del navegador, ≈ 304–330 px de alto) algunas piezas de «Llená la canasta» y
  de «Luciérnagas» podían quedar **debajo de la barra de arriba** y no se podían tocar. Se reubicaron.
- **Limitaciones que quedan (no son bugs del código, son de forma de pantalla):**
  - **Pantallas casi cuadradas** (plegables abiertos, 720×640 y 794×716): el juego se ve completo pero **no llena el 100 %** (queda ~50–55 % del alto, con fondo
    difuminado). Llenarlo exigiría recortar mucho el escenario.
  - **Pantallas externas de plegables** (352×355, 360×400): el menú de juegos hace un poco de scroll y los juegos quedan chicos. No es un uso previsto.
- Los 3 «fallos» restantes de 720×640 son artefactos de la prueba (ese tamaño ya es horizontal).

## Antes de la exposición
Probar en 2 o 3 celulares reales (un Android, un iPhone y uno modesto) y, si hay un plegable, abrirlo y mirar los juegos.
