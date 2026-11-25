---
nombre: One Last Pack
estado: En marcha · v0.11.1
tipo: Juego comercial
tec: Lua · LÖVE 11.5
---

Un simulador de abrir sobres de un TCG propio. Estás en tu cuarto con una mesa, un móvil y un trípode: compras sobres, cajas y ETB, los abres en directo con un chat que reacciona, completas la colección y vendes en un mercado que sube y se hunde.

```datos
Motor: LÖVE 11.5 (Lua 5.1 / LuaJIT)
Lienzo: 640×360 pixel art · Sweetie 16 · fuente propia de 3×5
Plataformas: Windows · Android (APK, horizontal) · .love
Código: ~22.600 líneas en src/ y main.lua · 44 módulos · 22 tablas de datos
Versiones: 33 en el CHANGELOG, de v0.1.0 a v0.11.1 (11/11/2026)
Empezado: 19/10/2026
Objetivo: Demo en Steam · Next Fest de febrero de 2027 · 5,55 € previsto
```

## El bucle

Comprar sobres en la TIENDA, abrirlos en la MESA (a ser posible en directo), guardar las cartas en el ARMARIO, vender las repes desde el MÓVIL y volver a por más sobres, cajas y mejoras hasta completar los sets.

## Las cuatro pantallas

- TIENDA: estantería 3D con ganchos.
- MESA: tapete, seis ganchos, balda de cajas y el trípode con el directo.
- ARMARIO: álbumes, carpetas propias y el armario de sellado de 3×4.
- MÓVIL: cartera, mercado, ventas, noticias, calendario, encargos, mejoras y logros.

## Contenido

- 8 sets de 50 a 80 cartas, de 2 a 15 €. Cada uno pasa por 1ª edición, agotado, reventa y reimpresiones.
- 6 rarezas (común, infrecuente, rara, holo, full art y secreta), más chase, god pack y piedad.
- Fuera de set: ALT, SILVER y GOLDEN. La GOLDEN sale más o menos 1 de cada 2.200 sobres del S1.
- Sobre, blíster de 2, tin, ETB y caja de 36, cada uno con su animación y su promo.
- 43 fundas y 17 top loaders con diseño. 3 partidas a la vez y 20 logros.
- Twitch de verdad: lee el chat de tu canal por IRC y entiende !comprar, !soplar, !pausa y !seguir.

## Cómo está programado

- Datos separados de la lógica: cartas, sobres, sets y mercado se declaran como tablas. Tocar la economía es tocar números. Todo el dinero va en céntimos enteros.
- Variantes derivadas: ALT, SILVER y GOLDEN se generan al final copiando la semilla de la original (id + 1000 / + 2000), así salen con el mismo bicho.
- Pantallas como máquina de estados en main.lua; nav.ir cambia de escena con callbacks.
- Física de péndulo: lo que arrastras cuelga del punto donde lo coges, con un muelle amortiguado; lo pesado se mece menos.
- Revelado con suspense de peor a mejor carta, y cámara lenta para la GOLDEN pasando un dt escalado a la mesa.
- dt limitado a 1/20 s para que un alt-tab no haga saltar todo. Una sola perspectiva para todo lo 3D.
- Guardado serializado a texto Lua con claves ordenadas (el archivo sale siempre igual) y migración entre versiones.

## Economía

- El valor medio de un sobre es como mucho el 80 % de su precio (el S1, el 90 %): abrir pierde dinero de media, como en la vida real. Se gana con el cómo: directos, propinas y ventas.
- Se probó el camino incremental, con sobres al 120-130 %, y un bot llegaba a 184.000 €. Decisión de identidad: simulador, no incremental.
- Probabilidades en %, no en "1 de cada X" (salvo el god pack). La cartera no te dice cuándo vender y no hay reloj en tiempo real.
- Validado con una simulación de 400.000 sobres por set y bots que juegan 240 días.

## Historia corta

- v0.1 (19/10): prototipo con cuadrados de colores, pero con animación, sonido y temblor bien hechos. Si abrir cuadrados ya engancha, el juego funciona.
- v0.6-0.7 (20/10): aparece el núcleo, mesa más directos.
- v0.8 (21-22/10): el móvil de verdad, pensado para pantallas alargadas.
- v0.9.4 (28/10): rediseño 3D con perspectiva única.
- v0.9.5 (28/10): fuera de set y la regla del 80 %.
- v0.10.x (1-10/11): productos nuevos, fundas con diseño, carpetas, Twitch real y la caja de 36.
- v0.11.x (11/11): sets reordenados, calendario, colabs y cartas en la mesa durante el directo.

## Lo que aprendí

- La sensación primero.
- La economía se mide, no se intuye.
- Las reglas simples aguantan más.
- Hay que probar en el aparato real.
- Lo que no se guarda se pierde: las versiones v0.2 a v0.4 se perdieron.

## Lo siguiente

La demo de Steam. Después: gradeo tipo PSA, daño y misprints, falsificaciones de vendedores, evoluciones, jugar con las cartas y una versión para TIC-80.

## Descargas

[[hueco: dónde se alojan las builds v0.11.1 (zip de Windows y APK): el repositorio es privado]]
