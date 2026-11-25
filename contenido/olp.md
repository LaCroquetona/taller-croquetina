---
nombre: One Last Pack
estado: En marcha · v0.11.3
tipo: Juego comercial
tec: Lua · LÖVE 11.5
---

Un simulador de abrir sobres de un TCG que me he inventado. Estás en tu cuarto con una mesa, un móvil y un trípode: compras sobres, cajas y ETB, los abres en directo con un chat que reacciona a todo lo que te sale, completas la colección y vendes en un mercado que sube y se hunde. Es mi proyecto más grande y el que quiero sacar en Steam.

```datos
Motor: LÖVE 11.5 (Lua 5.1 / LuaJIT)
Lienzo: 640×360 en pixel art · paleta Sweetie 16 · fuente propia de 3×5
Plataformas: Windows (zip con .exe) · Android (APK, en horizontal) · .love
Código: ~23.000 líneas en src/ y main.lua · 45 archivos en src/ · 22 tablas de datos (~2.600 líneas)
Versiones: 35 en el CHANGELOG, de v0.1.0 (19/10/2026) a v0.11.3 (21/11/2026)
Repositorio: 165 commits · luacheck en cada push · builds en Releases desde la v0.9.3
Objetivo: demo en Steam para el Next Fest de febrero de 2027 · precio previsto 5,55 €
Arte y música: míos (tema de la intro incluido)
```

## El bucle

Compras sobres en la TIENDA, los abres en la MESA (a ser posible en directo), las cartas van al ARMARIO y al álbum, vendes las repetidas desde el MÓVIL y vuelves a por más sobres, cajas y mejoras hasta completar los sets. Cada vuelta del bucle es un día del juego: con la tecla D (o el botón PASAR DÍA) el día avanza, el mercado se mueve, llega stock nuevo a la tienda y salen noticias.

La idea de diseño que lo sostiene todo: abrir un sobre tiene que sentirse bien aunque no ganes nada. Por eso la primera versión ya tenía la animación, el sonido y el temblor bien hechos aunque las cartas fueran cuadrados de colores. Si abrir cuadrados enganchaba, el juego funcionaba.

## Las cuatro pantallas

Se cambia entre ellas con TAB o con la barra de arriba. En móviles muy alargados (19,5:9 o más) la barra pasa a ser una columna de botones grandes a la izquierda, en el hueco que sobra a los lados del 16:9.

### Tienda

Una estantería en 3D con ganchos. Arriba cuelgan los sobres y el blíster de cada set, en medio los tins y las ETB y abajo las cajas. Hay una pestaña por set (los que aún no han salido se ven en gris con su día) y otra MIX con fundas, top loaders y la funda de temporada. Cada producto tiene una ficha con lo que lleva, lo que vale cerrado y qué puede salir en cada hueco del sobre, con una barra de colores y el porcentaje de cada rareza.

La tienda no tiene sobres infinitos: cada día recibe un stock por set (6 sobres sueltos en el lanzamiento, 12 después y 15 en la reimpresión, más blísters, tins, ETB y cajas según las mejoras). Si se acaba, queda el mercado de segunda mano del móvil.

### Mesa

El centro del juego. Tiene un tapete, una balda con las cajas cerradas apiladas por set, un tablero de ganchos con los sobres, los blísters, las fundas y los tops colgados, dos cajitas con las fundas y tops con diseño, y a la derecha el móvil en su trípode para hacer directo.

Coges un sobre del gancho, lo arrastras al tapete y lo mantienes pulsado para rasgarlo. Todo lo que se arrastra (sobres, cajas, fundas, cartas) cuelga del punto por donde lo coges, con física de péndulo, y se asienta poco a poco al soltarlo.

### Armario

Tres cosas en una pantalla:

- Las copias de cada carta, en montones que se abren en abanico, con una bandeja para elegir copias sueltas y venderlas, publicarlas o enfundarlas.
- La estantería de álbumes: uno por set y edición, el álbum ESPECIALES (colabs y placas del canal) y hasta 12 carpetas propias.
- El armario de SELLADO: 3 estantes de 4 huecos para guardar sobres, blísters, tins, ETB y cajas cerradas. Lo de un hueco se arrastra a otro y ORDENAR lo recoloca por set o por tipo. Si se llena, sale otro armario.

También está el FUNDARIO, con los diseños de fundas y tops conseguidos y los que faltan.

### Móvil

El móvil del juego, con sus apps: CARTERA (valor de la colección y su gráfica), MERCADO, VENTAS, NOTICIAS, CALENDARIO, ENCARGOS, MEJORAS y LOGROS. Se saca desde abajo con un rebote y se arrastra para hacer scroll. Coger el móvil en directo corta la emisión, porque el móvil es el que graba.

## Las cartas

Cada carta lleva un bicho de pixel generado por código, un fondo con la trama de su elemento y un acabado según su rareza. Hay 8 sets:

| Set | Elemento | Sobre | Cartas | Por sobre |
|---|---|---|---|---|
| S1 | (el primero) | 2 € | 80 | 7 |
| S2 | Tierra | 5 € | 60 | 8 |
| S3 | Viento | 3 € | 70 | 7 |
| S4 | Hielo y metal | 8 € | 70 | 10 |
| S5 | Veneno | 6 € | 60 | 8 |
| S6 | Astral | 12 € | 50 | 8 |
| S7 | Luz | 9 € | 80 | 10 |
| S8 | Dragón | 15 € | 50 | 8 |

El orden de la tabla es el de la v0.11.0, que los reordenó para que la subida de precio fuera más suave al principio.

Seis rarezas: común, infrecuente, rara, holo, full art y secreta. Cada una tiene su acabado: reflejo en la rara, foil a rayas en la holo, purpurina en la full art y oro con estrellas en la secreta. En las holo o mejores el bicho respira y parpadea. Además hay dos cartas chase por set (las que todo el mundo busca), god packs (sobres donde todo es holo o mejor) y un sistema de piedad.

Luego están las cartas de fuera de set, que no cuentan para el 100 % del álbum pero sí para el MASTER SET:

- ALT: el mismo bicho con el dibujo de lado a lado y marco dorado. Tienen ALT todas las holo y full art y todas las secretas. Una ALT nunca sale más de 1 de cada 5 veces que sale su carta.
- SILVER y GOLDEN: placas de metal grabadas con el bicho en relieve. Cada secreta tiene su SILVER y la chase, su GOLDEN. La GOLDEN sale más o menos 1 de cada 2.200 sobres del S1.

Cada set pasa por un ciclo: anuncio, 1ª edición (16-20 días), agotado, reventa y reimpresiones. Las cartas de la 1ª edición llevan un sello dorado y tienen su propio precio. Al principio sale un set cada 10 días y luego más espaciados, hasta 20.

## Abrir

Mantener para cargar el sobre y rasgarlo. Si trae algo bueno, el sobre brilla con el aura del color del premio antes de abrirse. Las cartas se revelan de peor a mejor: las normales pasan solas y las buenas tiemblan con latidos antes de girarse. Al girar sale el precio de la carta contando desde cero, y cuanto más vale, más se nota: un número gris si no llega a 0,50 €, monedas y tic-tac hasta 30 € y, por encima, lluvia de monedas, destello y sacudida.

Una SILVER o una GOLDEN tienen su propia apertura: la pantalla se oscurece, los latidos se aceleran y al girarla hay destello, explosión doble y cámara lenta. La cámara lenta no es un efecto aparte: la mesa recibe un `dt` escalado y todo lo que hay en ella va más despacio a la vez.

Una carta nueva sale con su cartel de ¡NUEVA!, confeti y "+1 A TU COLECCIÓN". Si es una de tus cartas buscadas (hasta 5, se marcan con una estrella), sale ¡LA QUE BUSCABAS!

## Productos sellados

Sobre suelto, blíster de 2, tin (5 sobres y 10 tops), ETB (9 sobres y 10 fundas) y caja de 36 sobres. Cada producto es una línea de `datos/productos.lua`: la tienda, la mesa, el armario y el mercado leen de esa tabla, así que añadir uno es añadir una línea.

Cada uno tiene su animación. El blíster se arrastra al tapete y se abre; la ETB y el tin tiemblan, se abren y sus sobres salen volando en abanico a la esquina. La caja de 36 se queda abierta como un expositor de tienda: la tapa se queda de pie detrás como cartel y los sobres salen de cara en tres columnas de 12, que se gastan de delante a atrás. Cada sobre pequeño es el sobre de verdad en miniatura.

Todos traen su promo. La ETB y la caja, además, un sobrecito promo que se puede abrir o guardar cerrado como producto sellado.

## Fundas y top loaders

Las cartas se protegen como en la vida real: funda y, encima, top loader. La funda básica es transparente; las de diseño (43) y los tops con diseño (17) salen del pack del set, de la ETB, de las fundas de temporada del MIX o de premios. Se arrastran a una carta o se suelta la carta encima de su cajita. Son solo de estilo: no cambian el precio. Un top sin funda se puede poner, pero el juego avisa de que la carta se puede rayar.

INSPECCIONAR enseña cualquier carta en grande: se inclina y brilla al pasar el ratón, se balancea, se mueve al arrastrarla y vuelve con un rebote, y se acerca con la rueda o pellizcando (de x3 a x6). Se gira con clic derecho, F o doble toque, y las flechas cambian de copia.

## El directo

En la mesa le pones nombre al canal y das a EMPEZAR DIRECTO. Al principio no te ve nadie. Con más seguidores hay más espectadores y el chat reacciona a cada carta, se impacienta si no abres, pregunta lo típico y habla con la jerga de los chats de aquí, en español o en inglés. Hay unas 800 frases en `datos/chat.lua` y no se repite ninguna de las últimas 60. Cuando sale algo gordo el chat se pone a copiar lo mismo en cadena, suben emojis (todos dibujados para el juego) y caen propinas.

Hay dos tipos de directo:

- Apertura: abres lo tuyo, ganas seguidores y propinas, y el chat te hace peticiones ("¡ABRE UN S2!") que pagan si las cumples en 2 minutos.
- Venta de sobres: como los directos de internet, el chat te compra sobres o productos enteros que tú abres en cámara. Cada comprador tiene su hueco en PEDIDOS con un post-it ("S1 2/3"). Al completarse, su taco se mete en un sobre acolchado y sale volando con lo cobrado.

En directo las cartas se quedan en zonas pintadas en el tapete: TU TACO para lo normal (con un contador que coge 1 px de grosor cada 4 cartas) y HITS para las holo y lo de encima, ordenado por rareza.

Abrir muy deprisa no rinde más: pasados 4 sobres por minuto, cada sobre trae menos propinas y seguidores. Lo viral (secreta, chase, god pack) cuenta entero.

## Twitch de verdad

El juego puede leer el chat de tu canal de Twitch por IRC, en un hilo aparte, sin iniciar sesión y solo en lectura. Se reconecta solo. En modo MEZCLADO tu chat sale junto al del juego; en SOLO TWITCH el del juego se calla. Los emotes de tu canal sacan un emoji según su nombre (y si no dice nada, uno fijo: el mismo emote siempre da el mismo), y salen los subs, los regalos y los raids.

| Comando | Qué hace |
|---|---|
| `!comprar 3` | En la venta, pide 3 sobres (`!comprar etb`, `!comprar bl`, `!comprar tin`, `!comprar caja`). Como mucho 3 compras del chat a la vez y una por persona. |
| `!soplar` | Cuanta más gente sopla, más tiembla el sobre antes de abrirlo. |
| `!pausa` / `!seguir` | Solo tú y tus mods: paran y vuelven a poner las ventas. |

## El mercado

El mercado es lo que más veces he reescrito. Ahora mismo cada carta persigue cada día un precio objetivo que sale de su valor, de la fase de su set, de las noticias y de las burbujas. Los movimientos se calculan en logaritmos, así que una subida del 10 % y una bajada del 10 % pesan igual sea cual sea el precio.

Tiene memoria:

- Rachas: cada carta y cada set van una temporada subiendo, bajando o quietos. Lo que sube no vuelve solo a la media.
- Noticias: un vídeo viral, un torneo, copias falsas o un rumor de reimpresión dan un golpe al precio que se va deshaciendo, pero un 30 % se queda para siempre.
- Burbujas en las chase: suben durante una o dos semanas, se venden muchísimo y pinchan.
- Vintage: la 1ª edición agotada sube cada vez más despacio pero sin techo (unas x2 a los 100 días, x5 a los 600).
- Tirada: cada set imprime al menos 2.000 sobres de 1ª edición y lo que compras tú nunca pasa de entre un 5 % y un 15 % de la tirada. Si compras más, se imprimen más. No se puede acaparar un set.
- Crashes: a veces aparece un almacén lleno de sobres de un set agotado y su 1ª edición se hunde.
- Torneo nacional: se anuncia con días de antelación y el mazo ganador dispara tres cartas de un set.

El mercado no reacciona a cada cosa que haces tú. Encima de los precios hay vendedores de segunda mano con nombre, estrellas y precio en campana alrededor del valor (de vez en cuando un chollo o alguien carísimo), compradores que te hacen ofertas por lo que publicas y colabs de broma (ONE LAST PACK X una marca inventada) que se venden 2-4 días a precio oficial y luego solo en reventa.

## Mejoras

Desde la v0.11.2 las mejoras son un árbol en la app MEJORAS, con cinco ramas: SUERTE, VENTA, DIRECTO, TIENDA y MESA. Algunas piden antes una mejora de otra rama y se ven punteadas. Hay de todo: tirar dos veces el hueco de rara, una carta extra, imán de god packs, rebajas de comisión, más anuncios, más compradores en la venta, cámara HD, micro, aro de luz, más stock en la tienda, abrir más rápido (MANOS RÁPIDAS) o rechazar compradores en la venta (LISTA NEGRA).

Las mejoras de suerte están medidas abriendo 20.000 sobres de cada set: con las tres al máximo, un sobre trae como mucho lo que cuesta. Ayudan, pero no regalan dinero.

## Colección y progreso

- Álbum por set, en 1ª edición y reimpresión, con las páginas de FUERA DE SET, MASTER SET y PROMOS. Al completar el MASTER SET la página lleva marco dorado y el lomo del álbum se vuelve dorado.
- Premios en sobres al llegar al 25, 50, 75, 90 y 100 % de un set.
- Encargos: gente que te paga por abrir sobres concretos, enfundar cartas o sacar cartas de una rareza en un plazo.
- Promos de cada set (preventa, blíster, tin, ETB, caja y torneo) y placas del canal que One Last Pack te manda por correo al llegar a 100, 500, 1.000, 5.000 y 10.000 seguidores.
- 3 partidas a la vez y 20 logros.
- Desbloqueos por hitos: al empezar solo hay sobres, la mesa y el directo. Lo demás sale jugando, cada cosa con un aviso.
- Una mascota (una croqueta con traje negro y corbata roja) explica cada pantalla la primera vez. El tutorial se puede apagar.

## Cómo está programado

### Datos separados de la lógica

Cartas, sobres, sets, productos, mercado, chat, mejoras y casi todo lo que se ajusta se declaran como tablas en `datos/`, sin lógica. Tocar la economía es tocar números, no código. Todo el dinero va en céntimos enteros para no arrastrar errores de coma flotante.

`datos/cartas.lua` tiene una línea por carta. Las variantes de fuera de set no se escriben a mano: se generan al final del archivo copiando la carta original con id + 1000 o + 2000 y su misma semilla, así la ALT sale con el mismo bicho.

### Pantallas y bucle

Las pantallas son una máquina de estados en `main.lua`. `nav.ir` cambia de escena con callbacks (por ejemplo, guardar el estado del móvil antes de salir). El `dt` se limita a 1/20 de segundo para que un alt-tab o un tirón no haga saltar todo, y la cámara lenta se hace pasando un `dt` escalado a la mesa.

### Dibujo

El juego se pinta a 640×360 y se escala con pixel duro. Lo que llevas en la mano se pinta encima a la resolución real de la pantalla para que no salgan escalones al girarlo (`encima.lua`). Todo lo que está en 3D (estanterías, baldas, ganchos, cajas, álbumes) usa la misma perspectiva que la caja, definida en `muebles.lua`, para que no haya dos perspectivas distintas en la misma pantalla.

Las cartas usan un shader GLSL dentro de `carta.lua`: el vertex shader las inclina en 3D con perspectiva y el fragment shader les da el brillo según la rareza.

### Bichos procedurales

`bicho.lua` genera cada bicho a partir de una semilla con un RNG propio. Primero decide la densidad, lo estrecho, lo redondo y dónde cae el centro de masa (cabezón o panzudo), rellena media rejilla y la refleja para que sea simétrica, como los space invaders. Dos pasadas de suavizado rellenan huecos y quitan píxeles sueltos. Luego añade cuernos, patas, ojos (a veces uno solo) y panza. Hay una versión con los ojos cerrados para que parpadee.

### Física de la mesa

Lo que arrastras cuelga del punto donde lo coges, con un muelle amortiguado. El par depende de la velocidad del dedo y de dónde lo cogiste, así que lo pesado (una caja) se mece menos que una carta.

### Guardado

La partida se serializa a texto Lua con las claves ordenadas, así el archivo sale siempre igual si no cambia nada y se puede comparar con git. Se guarda como mucho una vez por segundo y siempre al salir. Cada copia de cada carta se guarda por separado desde la v0.6.0, y hay funciones de migración para convertir partidas de versiones anteriores.

### Organización

```
main.lua        escenas, entradas, barra de arriba y riel lateral
conf.lua        ventana y versión de LÖVE
datos/          tablas sin lógica: cartas, sets, sobres, mercado, mejoras, chat...
src/            lógica y pantallas (mesa, apertura, tienda, armario, móvil...)
sprites/        logo y mascota
musica/         tema de la intro
herramientas/   arnés, bots, simulador de mercado y APK
```

## Herramientas

No forman parte del juego, pero sin ellas no habría podido medir nada.

- Arnés de pruebas: arranca el juego en una pantalla virtual, pulsa botones por su id, arrastra, comprueba la lógica y saca capturas, también con el formato de un móvil alargado. Va con semilla y reloj fijos a 60 fps, así que dos pasadas dan las mismas capturas. Para ir rápido solo pinta 1 de cada 4 fotogramas.
- Bots de economía: juegan 240 días con 12 estrategias (desde no hacer nada hasta revender en directos, el ludópata, el especulador o el novato) y dicen cuánto dinero, patrimonio y seguidores tienen. Mi referencia: un buen jugador tiene para unas 2 cajas el día 20 y un novato no se arruina.
- Simulador de mercado: 600 días sin jugar, con los precios a CSV para dibujar las gráficas y ver si las burbujas y los crashes quedan bien.
- Simulador de ALT: abre 100.000 sobres por set y comprueba que ninguna ALT pasa de 1 de cada 5 copias.
- Reportes de bugs: el juego guarda un reporte con la partida, la versión, el dispositivo y las últimas 200 acciones. Un script lo abre, saca la partida y la carga en el arnés.
- APK: un script mete el juego en una APK base de love-android, pone la versión, la alinea y la firma.
- En cada push, GitHub pasa `luacheck` al código.

## La economía

La regla principal: un sobre vale de media como mucho el 80 % de lo que cuesta (el S1, el 90 %). Abrir pierde dinero de media, como en la vida real. Se gana con el cómo: directos, propinas, ventas, guardar 1ª ediciones y acertar rachas.

Probé el camino contrario, con sobres que daban un 120-130 %, y un bot llegaba a 184.000 €. Ahí decidí qué juego era: un simulador, no un incremental.

Otras decisiones:

- Las probabilidades se enseñan en %, no en "1 de cada X" (salvo el god pack).
- La cartera no te dice cuándo vender.
- No hay reloj en tiempo real: el día pasa cuando tú quieres.
- Ningún producto sellado da más del 105 % de lo que cuesta.
- Validado con una simulación de 400.000 sobres por set y con los bots.

## Todas las versiones

La numeración es `0.X.Y`: el último número sube con cada versión de prueba y el del medio cuando termino una fase entera. El juego se queda por debajo de 1.0 hasta que esté completo. Casi todo el principio salió el mismo día.

### v0.1 a v0.5: el prototipo (19/10/2026)

- v0.1.0, prototipo de apertura: cargar y rasgar el sobre, revelado de peor a mejor, 6 rarezas con brillo por shader, god pack, piedad, álbum de 40 cartas y sonidos generados por código.
- v0.2.0, tienda, armario y cartas nuevas: sobres por huecos como los de Pokémon (7 cartas: 3 comunes fijas, 2 infrecuentes que pueden subir a rara, 1 comodín y 1 rara o mejor), sin cartas repetidas dentro de un sobre. Dinero y tienda (se empieza con $1.000 y un sobre a $120), armario con tres vistas (copias, rareza y álbum de 3×3), vender repes sin tocar nunca la última copia, hover estilo Balatro, cartas con la paleta Sweetie 16 y un bicho de pixel generado para cada una, la fuente de 3×5, dorso y sobre redibujados y sonidos de interfaz.
- v0.2.1, pantalla de firma: al arrancar, el logo aparece pixel a pixel y el nombre se escribe letra a letra. El logo en pixel art sale del sello, solo el cubo-planeta con su anillo y la luna, y la fuente gana una Ñ que se distingue de la N.
- v0.3.0, mercado, móvil y fundas: todo pasa a euros con céntimos (sobre a 2,00 €, se empieza con 20,00 €). Mercado que avanza por días: vender muchas copias hunde el precio, cada elemento tiene su tendencia y las noticias mueven precios. El móvil con Mercado, Ventas y Noticias, vender publicando cartas y recibiendo ofertas, venta rápida a la mitad del valor, fundas, arrastrar cartas, menú principal y las herramientas de desarrollador (F1).
- v0.3.1, pantalla completa con F11 o Alt+Enter: la imagen llena cualquier pantalla (también con el escalado de Windows al 125 % o 150 %) ampliando con pixel duro y ajustando suavizado al tamaño exacto, y sin bordes en pantallas que no son 16:9.
- v0.4.0, set 2 y escritorio: 70 cartas nuevas con hielo y metal y un sobre de 10 cartas a 8,00 €, más difícil que el primero pero con cartas que valen más. Cartas con paisaje de fondo y el número en su set, una mesa de madera que se tiñe con las cartas buenas, el móvil que se saca y se guarda con rebote, vender sobres cerrados, fundas de pago y compradores que solo hacen una oferta por anuncio.
- v0.5.0, ciclo de sets: sets que salen, se agotan y se reimprimen, 1ª edición, precio objetivo, chase y burbujas, cartas que se inclinan en 3D y acabado por rareza.
- v0.5.1, arreglo de god packs que repetían carta.
- v0.5.2, vender repes que no vendía las enfundadas.
- v0.5.3, precio al revelar y cartel de carta nueva.

### v0.6 a v0.8: las fases (20-22/10/2026)

- v0.6.0 (fase 1), copias una a una: cada copia se guarda por separado, bandeja de copias y venta en lote con opciones.
- v0.7.0 (fase 2), mercado con memoria: rachas, huella de las noticias, sets de moda, precio propio de la 1ª edición, vintage, tirada y crashes.
- v0.7.1, premios por completar, el día de salida compensa y picos más largos.
- v0.7.2 (fase 3), la mesa y los directos: los sobres se abren en la mesa, las cartas quedan sueltas, fundas a mano, cajas de 18 y el primer directo con chat.
- v0.7.3, peticiones del chat, encargos, mejoras de suerte, cajas selladas, top loaders y péndulo en las cartas.
- v0.7.4, vendedores de segunda mano, 17 logros, torneo nacional y emojis en el chat.
- v0.8.0 (fase 4), pantallas alargadas de móvil, texto más grande en Android, 4 sets nuevos y dorso nuevo.
- v0.8.1, móvil rediseñado, app MEJORAS con tres pestañas y tutorial guiado.
- v0.8.2, paso del día con fundido, venta de sobres en directo y mejoras reajustadas midiendo 20.000 sobres por set.

### v0.9: el roadmap (25-28/10/2026)

- v0.9.0, desbloqueos por hitos, botones grandes en móviles alargados, umbrales de propinas y espectadores, y bots nuevos.
- v0.9.1, guardar un sobre sin abrir, reportar bugs con la partida, pantalla de error propia y música.
- v0.9.2, la mascota que explica cada pantalla y las cartas buscadas.
- v0.9.3, encargos nuevos, MANOS RÁPIDAS, LISTA NEGRA y las cajas que llegan al abrir 30 sobres.
- v0.9.4, rediseño 3D: tienda, mesa y álbumes con una sola perspectiva.
- v0.9.5, cartas de fuera de set (ALT, SILVER y GOLDEN), MASTER SET y la regla del 80 %.

### v0.10: productos, fundas y Twitch (1-10/11/2026)

- v0.10.0, productos sellados (blíster, tin, ETB), tienda por set y armario de sellado de 3×4.
- v0.10.1, el chat de Twitch por IRC, cadenas en el chat, venta de varios sobres y precio propio de cada producto.
- v0.10.2, 3 partidas, fundas y tops con diseño, mesa en 4 filas, INSPECCIONAR y chat en español con su jerga.
- v0.10.3, inicio nuevo, carpetas propias, promos de cada set, colabs, placas del canal y todas las cartas un 7 % más baratas.
- v0.10.4, caja de 36 como una de verdad, caja expositor y los comandos de Twitch.
- v0.10.5, ALT en todas las holo y full art (y nunca más de 1 de cada 5), productos enteros en la venta y colabs con stock.

### v0.11: calendario, directo y árbol (11-21/11/2026)

- v0.11.0, sets reordenados por precio, calendario nuevo y colabs que solo duran unos días.
- v0.11.1, en directo las cartas se quedan en la mesa: TU TACO, HITS y PEDIDOS.
- v0.11.2, las mejoras pasan a ser un árbol de cinco ramas.
- v0.11.3, repaso a fondo: INSPECCIONAR cobra vida, tins de todos los sets, sobre acolchado nuevo y muchos arreglos de la venta en directo.

## Lo que aprendí

- La sensación primero. Si abrir no engancha, lo demás da igual.
- La economía se mide, no se intuye. Sin los bots habría sacado un juego roto.
- Las reglas simples aguantan más que las listas de excepciones.
- Hay que probar en el aparato real: el móvil alargado me cambió media interfaz.

## Lo siguiente

La demo de Steam, con el S1 y el S2 y corte en el día 30. Después: gradeo tipo PSA, daño y misprints, falsificaciones de vendedores, evoluciones, jugar con las cartas y una versión para TIC-80.

## Descargas

[[hueco: dónde se alojan las builds (zip de Windows y APK) para enlazarlas aquí]]

El código no se enseña: es un juego comercial.
