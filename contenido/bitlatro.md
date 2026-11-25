---
nombre: Bitlatro
estado: Publicado · v0.5.1
tipo: Juego (fan)
tec: Python · TIC-80 PRO
codigo: bitlatro
enlace: Repositorio en GitHub | https://github.com/LaCroquetona/Bitlatro
---

Una versión compacta y fiel de Balatro para la consola fantasía TIC-80, escrita en Python. Es un roguelike de póker: formas una mano, la juegas por fichas × multiplicador, encadenas jokers con sinergias, subes de nivel tus manos con planetas y superas ciegas cada vez más duras. Todo en una pantalla de 240×136 con 16 colores. Es un proyecto fan sin ánimo de lucro.

```datos
Código: un solo script, python/bitlatro.py: 3.833 líneas, ~140 KB, 25 secciones comentadas con índice
Intérprete: pocketpy (el Python que lleva TIC-80)
Documentación: 1.039 líneas de documentación técnica, función por función
Licencia: MIT · README y CHANGELOG en español e inglés
Arte y música: todo mío, con fuente de píxeles propia
Versiones: 13, de v0.0.0 (junio de 2025) a v0.5.1 (15/10/2026)
```

## Qué tiene

- 8 barajas, cada una con su regla: descarte extra, mano extra, economía sin intereses, 10 $ más al empezar, un hueco de joker más a cambio de una mano, baraja de dos palos, solo del 1 al 10 y rangos aleatorios.
- 93 jokers, todos del juego real: 75 fieles y 18 con un efecto provisional. Hay de mult plano y ×mult, por palo, por rango, por tipo de mano, retriggers, jokers que escalan, bonus por cartas en mano, de economía y de destrucción (Gros Michel se convierte en Cavendish).
- 12 manos de póker, con las secretas Repóker, Full de color y Color de cinco, cada una con su nivel y sus 12 planetas.
- 8 mejoras de carta (Bonus, Mult, Wild, Glass, Steel, Stone, Gold y Lucky), ediciones foil y holo, y 4 sellos.
- Tienda con rerolls, rerolls gratis y sobres normal, jumbo y mega.
- Ciegas pequeña, grande y jefe, antes que escalan más allá de los 8 base y cash out con intereses.
- Arrastrar y soltar cartas y jokers, tooltips con la descripción de cada joker y planeta, y un visor del mazo con estadísticas en vivo.

## Cómo funciona por dentro

### Un bucle a 60 fps y una máquina de estados

TIC-80 llama a la función `TIC()` 60 veces por segundo y ahí se dibuja y se procesa todo. No hay hilos ni temporizadores: todo el tiempo se mide en fotogramas. El estado de la partida vive en un diccionario global, `gs`, y `gs["gm"]` dice qué pantalla toca: menú, juego, visor del mazo, tienda, selección de ciega o game over.

Cada pantalla dibuja y procesa en la misma pasada: pinta el botón y justo después mira si se ha pulsado. Para que un clic no se dispare 60 veces por segundo, guardo si el ratón estaba pulsado en el fotograma anterior y solo cuenta el flanco (pulsado ahora y no antes). Los tooltips y lo que se está arrastrando no se pintan donde se detectan: las pantallas solo apuntan qué hay que enseñar y `TIC()` lo pinta al final, así siempre queda por encima de todo.

### Jokers por familias

Programar 93 jokers uno a uno era inviable. Casi todos siguen unos pocos patrones, así que cada patrón es una familia (`F_*`) y cada joker se declara en la tabla `JDEFS` como nombre, familia y parámetros:

```python
("Joker", F_FMUL, 4)                 # +4 mult siempre
("Greedy Joker", F_SMUL, 3, 3)       # +3 mult por cada diamante
("Scholar", F_RCM, 20, 4, (1,))      # por cada As: +20 fichas y +4 mult
("Baron", F_HELD_R, 1.5, (13,), 1)   # x1.5 mult por cada Rey que se queda en la mano
```

Toda la lógica está en funciones que miran la familia. Un joker nuevo que encaje en una familia es una línea; uno con un comportamiento nuevo es una familia nueva. Hay unas 50 familias, desde las simples (+mult fijo) hasta las raras: jokers que acumulan un valor entre manos según una condición, que decaen al descartar y se destruyen solos, que salvan la partida una vez, que convierten las figuras en oro o que se comen las mejoras de las cartas.

Lo que aporta un joker sale de una única función, `joker_aporte`, que devuelve una lista de (tipo, valor). La usan el cálculo, las partículas y el tooltip. Antes el efecto y la partícula se calculaban por separado y a veces no coincidían.

### El motor de puntuación por cola de eventos

En Balatro la puntuación no aparece de golpe: cada carta bota y suma sus fichas, luego actúa cada joker y los contadores suben uno a uno. Para hacerlo sin parar el bucle, al pulsar jugar la puntuación entera se descompone en una lista de eventos, cada uno con su duración en fotogramas, y se reproducen de uno en uno:

| Evento | Qué es | Fotogramas |
|---|---|---|
| `E_RISE` | las cartas jugadas suben | 35 |
| `E_CSCORE` | una carta suma sus fichas | 50 |
| `E_OSCORE` | un joker actúa por esa carta | 42 |
| `E_HELD` | una carta que se queda en la mano actúa (Steel ×1.5, Baron...) | 42 |
| `E_IND` | un joker independiente actúa | 45 |
| `E_FINAL` | cierre | 80 |

El orden es el de Balatro: cartas jugadas (con sus retriggers, que repiten el bloque de la carta), luego cartas en la mano y luego jokers independientes, de izquierda a derecha. Ese orden importa: en una prueba con mult 2, un Rey de acero en la mano y Joker + Baron + Shoot the Moon, el orden bueno da ×30,25 y el que tenía antes daba ×39,75.

Cada evento aplica su efecto una sola vez, en su primer fotograma. Cuando se acaba la cola, `finalize_score()` suma fichas × mult a la ronda, rompe las cartas Glass que tocaba, recalcula el tamaño de mano y decide si has ganado, si sigues o si es game over.

### Detectar manos

`detectar_mano` devuelve solo el índice de la mano y las cartas que puntúan; las fichas y el mult salen después con `hand_score`, que mira el nivel actual de esa mano. Así subir de nivel con un planeta no toca el detector. Las 12 manos se comprueban por prioridad, de Color de cinco a Carta alta, y el análisis común (cuántas hay de cada valor, si es color contando las Wild, si es escalera con A-2-3-4-5 y 10-J-Q-K-A) se hace una sola vez.

### Partículas y temblores

Los números que flotan al puntuar ("+8", "x3", "$1") nacen justo encima de la carta o del joker que los produce, con la misma fórmula de reparto que se usa para dibujarlos. Cada golpe pone un temporizador de temblor en su contador (fichas, mult o dinero) que se amortigua con una onda.

## Historia

Empezó en junio de 2025 como "Balaro", una prueba en Lua con una mano de 8 cartas que se manejaba con el teclado y solo detectaba manos de póker. Sigue guardada en el repositorio, en `prototype/`.

En abril de 2026 empecé de cero en Python. En mayo llegó el motor de puntuación por cola de eventos con los primeros 24 jokers, luego las partículas, los jokers que escalan y los tooltips. En junio, la partida completa (ciegas, cash out, tienda, sobres y game over) y los planetas con los niveles de mano.

Hasta la v0.4.1 usaba la versión gratuita de TIC-80, donde todo el código tiene que caber en un banco de 64 KB. Mandaba el espacio: nombres cortos, sangría de 1 espacio, sin comentarios. La v0.5.0 (8/10/2026) es la primera con TIC-80 PRO, sin ese límite, y la reescribí entera para que se pudiera leer, con comentarios y un índice.

Con esa reescritura hice una auditoría contra la wiki de Balatro: de los 123 jokers que había, 30 me los había inventado yo y los quité. Quedaron 93 reales.

Por el camino hubo dos ports a Lua (junio y julio de 2026) que acabé descartando. El historial anterior a octubre de 2026 lo reconstruí a partir de copias guardadas: varias versiones habían perdido su número o compartían el mismo, así que las ordené por su contenido y las renumeré.

| Versión | Fecha | Lo principal |
|---|---|---|
| v0.0.0 | jun 2025 | Prueba en Lua: mano de 8 cartas y detección de manos |
| v0.0.1 | dic 2025 | Retoques del prototipo |
| v0.1.0 | abr 2026 | De cero en Python: menú de barajas, mano y visor del mazo |
| v0.1.1 | may 2026 | Arreglos |
| v0.2.0 | may 2026 | Motor de puntuación por cola de eventos y 24 jokers |
| v0.2.1 | may 2026 | Partículas, temblor y 29 jokers |
| v0.2.2 | may 2026 | 57 jokers (con los que escalan) y tooltips |
| v0.2.3 | may 2026 | HUD rehecho, dinero y tamaño de mano |
| v0.3.0 | jun 2026 | Partida completa: ciegas, cash out, tienda, sobres y game over |
| v0.4.0 | jun 2026 | Planetas, niveles de mano, 12 manos y vender jokers |
| v0.4.1 | jun 2026 | Mejoras de carta en la puntuación y 123 jokers |
| v0.5.0 | oct 2026 | Reescritura con TIC-80 PRO: código legible y solo jokers reales (93) |
| v0.5.1 | oct 2026 | Descripciones de jokers y planetas, código más limpio y arreglos |

## Ojo de Dios

Mi arnés de pruebas para Bitlatro. Ejecuta el juego fuera de TIC-80 imitando su API, y un bot juega cientos de partidas con semilla fija guardando una huella de cada fotograma: las llamadas de dibujo y el estado. Con eso compara dos versiones fotograma a fotograma, así que si una reescritura cambia algo que no debía, salta. Corre en los pocketpy reales de TIC-80 1.1 y 1.3, mide la cobertura y hace pruebas de mutación.

## Autoría

Las primeras versiones del código y su estructura las escribí yo, y a partir de ahí usé IA (Claude) como asistente de programación para ampliarlo, revisarlo y documentarlo. Todo el pixel art y la música son míos.

Bitlatro está inspirado en Balatro, de LocalThunk (publicado por Playstack), y no tiene relación con ellos. La licencia MIT cubre solo el código y los recursos propios del proyecto.

## Cómo jugarlo

Hace falta TIC-80 con soporte de Python. Se descarga `bitlatro.tic` del repositorio y se arrastra a la ventana de TIC-80, o se escribe `load bitlatro.tic` y `run` en su consola. El cartucho lleva el código, los sprites, el mapa y la música.

## Lo siguiente

Efectos fieles para los 18 jokers provisionales, ciegas jefe, vales, cartas de tarot y espectrales, saltar ciegas, un fondo animado como el de Balatro, guardar la partida y componer la música que falta.
