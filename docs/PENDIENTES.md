# Pendientes y advertencias

## Arte (importante)
Todas las ilustraciones (cazador, animales, tucanes, cultivos, casas, fondos, llamas) están **dibujadas por código** con degradados, volumen y detalle, y se renderizan una vez a sprites. Son bastante mejores que figuras básicas, pero **no equivalen a ilustración profesional**. El cazador y los animales tienen animación limitada (patas oscilantes, arco que se tensa). Para el nivel final conviene encargar o generar spritesheets/PNG y reemplazar las funciones de `js/art*.js` manteniendo su API (`Art.toucan()`, `Art.drawAnimal()`, `Art.food()`, etc.). Usar solo recursos con licencia clara.

## Historia / cultura (sin verificar)
- Vestimenta del cazador (túnica con guarda geométrica, diadema con plumas, collar), arco, carcaj y viviendas de paja son **representaciones genéricas inventadas**, no reconstrucción verificada de un pueblo guaraní específico. Revisar con fuentes y comunidades.
- Textos educativos en `js/content.js` (`EDU`): borradores sin fuente. Registrar fuente, enlace y fecha antes de presentarlos.
- Los distractores de la canasta (manzana, mandarina, pera, banana) son elementos de juego, no afirmación histórica.
- «Apagá el fuego» es ficticio; no atribuirlo a una práctica ancestral.

## Balance provisional
Metas de canasta (6), cosecha (15) y umbral de fuego (≥2 casas), puntos por especie en arco (10/20/15). Probar con visitantes nuevos, sobre todo niños en celular.

## Otros
Sonidos: solo tonos sintéticos simples, sin música. Portada: la integra el usuario. URL final: se define al publicar.

## Cuentos (nuevo)
- Los 4 cuentos (yerba mate, Pombero, Yaguareté-Abá, Irupé) son **versiones adaptadas y resumidas** para chicos, escritas a partir de lo que pasó el equipo y de versiones conocidas. Existen otras versiones; **revisar con fuentes** antes de presentarlos.
- En la leyenda de la yerba mate el anciano **espanta** al yaguareté con su flecha (el texto original decía que lo mataba): se suavizó por la regla de no mostrar violencia.
- En el Yaguareté-Abá se omitió la parte de «vengarse de sus enemigos» por la misma razón.
- Las ilustraciones de personajes (mujeres, anciano, Pombero, yaguareté) están dibujadas por código, igual que el resto: son una aproximación, no ilustración profesional ni verificada culturalmente.
- Los textos se editan en `js/stories.js` (máx. 10 páginas por cuento, incluida la carátula).

## Sonido (nuevo)
Todos los sonidos están **sintetizados por código** (js/sound.js), no son grabaciones: silbido del Pombero, canto/graznido de tucán, gruñido del yaguareté, crujir del fuego, agua, grillos, pájaros, música suave. Verifiqué por software que cada efecto produce sonido, pero **no pude escucharlos**: probar con auriselares/parlante y ajustar volúmenes. Si querés sonidos reales, se pueden reemplazar por archivos de audio con licencia libre.

## Fruta al ritmo (nuevo)
- Es un juego de ritmo del estilo «un toque, esquivar y cambiar de modo». **Niveles, arte, nombres y música son originales**: no copian ningún nivel ni la música de un juego comercial. Los 21 niveles siguen la **progresión de dificultad y de modos** de una serie de niveles principales (del más fácil al más difícil), pero están generados por código con patrones propios.
- **Validación:** `node docs/ritmo-validar.js` hace que un robot (con la misma física) termine los 21 niveles. Eso prueba que se **pueden** pasar, no que sean cómodos para una persona: la dificultad real para chicos hay que probarla jugando. El modo práctica (puntos de control) viene activado por defecto.
- La música y los efectos están sintetizados por código (no se pudieron escuchar desde acá).
- Pendiente probable: ajustar la dificultad de los niveles altos y la cantidad de puntos de control tras probar con visitantes.
