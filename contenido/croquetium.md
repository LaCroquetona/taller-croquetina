---
nombre: Croquetium-16
estado: CPU completa en simulación · siguiente: chips 74HC
tipo: Hardware · ordenador de 16 bits
tec: Lógica 74HC · Digital · Python
codigo: croquetium
enlace: Repositorio en GitHub | https://github.com/LaCroquetona/croquetium-16
---

Un ordenador de 16 bits diseñado desde cero para montarlo con chips de lógica 74HC, sin microprocesador. Mezcla el ordenador de 8 bits en protoboard de Ben Eater y el ordenador Hack del curso Nand2Tetris. La meta es una máquina completa (CPU, vídeo VGA, teclado, una línea de comandos y un BASIC propio) que funcione en hardware real, como una consola de fantasía al estilo de PICO-8 o TIC-80 pero con chips de verdad.

Lo empecé en 4º de la ESO, sobre 2017, después de ver los vídeos de Ben Eater. La pregunta de la que sale todo: si alguien en los años 50 pudo construir su ordenador, yo también puedo entender cómo funciona uno.

```datos
Ancho: 16 bits de datos, direcciones e instrucciones
Control: cableado, sin microcódigo: una instrucción por ciclo de reloj
Instrucciones: números de 15 bits, 32 operaciones de ALU × 32 destinos × 8 saltos, y 14 de sistema
Memoria: dos RAM de datos de 64K × 16 (M y N), ROM de programa y RAM de programas
Velocidad: ~1 MHz estimado sobre el papel, al nivel de un Apple II o un C64
Herramientas: ensamblador y emulador (1.014 líneas de Python) e IDE (2.246 líneas, Tkinter)
Circuitos: la CPU entera en Digital, 12 bloques, con tests ciclo a ciclo contra el emulador
Estado: fase 1 (CPU simulada) terminada · fase 2 (chips 74HC) en marcha
```

## Qué tiene que hacer

| Parte | Objetivo |
|---|---|
| CPU | ejecutar programas propios, una instrucción por ciclo |
| Entrada | un teclado |
| Vídeo | salida VGA para gráficos sencillos: píxeles, snake, pong |
| Sistema | una línea de comandos mínima en la ROM |
| Lenguaje | CROQUETIUM BASIC para escribir programas por teclado, como en un ordenador de los 80 |

## Cómo lo diseño

Cinco reglas que me puse y que explican casi todas las decisiones de abajo:

- Todo con chips: lógica 74HC, EEPROM y SRAM. Como mucho, un microcontrolador pequeño para un periférico (la tarjeta SD).
- Control cableado: nada de microcódigo. Los bits de la instrucción van directos al hardware y cada instrucción tarda un ciclo.
- Simular antes de montar: primero el emulador en Python, luego el circuito en Digital comparado ciclo a ciclo con el emulador, luego los chips 74HC dentro de Digital y al final la protoboard.
- De la estructura hacia arriba: antes de añadir algo al lenguaje o al IDE, decido cómo se hace en hardware. Así no diseño cosas imposibles o demasiado caras.
- Por módulos: cada bloque con su función y su archivo, como los módulos del ordenador de Ben Eater.

## Registros y memoria

| Nombre | Tamaño | Para qué sirve |
|---|---|---|
| `A` | 16 bits | dato y dirección de la RAM M. Los números solo entran por A |
| `B` | 16 bits | dato y dirección de la RAM N (y de la RAM de programas al grabar) |
| `C` | 16 bits | solo el destino de los saltos |
| `PC` | 16 bits | contador de programa (un 74HC163): suma 1 o carga el C de antes si salta |
| `R` | 16 × 17 bits | pila de 16 vueltas para las funciones, con el banco de cada una |
| `M` | 64K × 16 | RAM M, en la dirección que marca A |
| `N` | 64K × 16 | RAM N, en la dirección que marca B |
| carry | 1 bit | lo que sobró de la última operación de la ALU |
| rotar, encadenar | 1 bit cada uno | modos de la ALU |
| banco | 1 bit | de dónde salen las instrucciones: ROM o RAM de programas |
| `TECLA` | 16 bits | la última tecla pulsada (0 si no hay) |

Tener dos RAM de datos separadas, cada una con su puntero, deja hacer en una sola instrucción cosas que en Hack cuestan varias: operar con un dato de M y otro de N, o copiar de una a otra moviendo los dos punteros a la vez. No hay registro de dirección aparte: A y B son los punteros.

No hay registro de flags. Z, N y P salen solos del resultado de la misma instrucción, como en Hack, y el salto mira esos.

## Formato de instrucción

Cada instrucción ocupa 16 bits y hay tres tipos:

| Tipo | 15 | 14 | 13 | 12-8 | 7-3 | 2-0 | Ejemplo |
|---|---|---|---|---|---|---|---|
| Número | 1 | n | n | nnnnn | nnnnn | nnn | `@20` |
| ALU | 0 | X | Y | OOOOO | DDDDD | JJJ | `M-1 => AM >0` |
| Sistema | 0 | s | s | sssss | 00000 | 000 | `PARA` |

- Bit 15 a 1: los otros 15 bits son un número (de 0 a 32767) que entra en A. Los campos de destino y salto se bloquean con un mux para que los bits del número no escriban ni salten.
- X elige la primera entrada de la ALU (A o M) e Y la segunda (B o N). A y M nunca entran juntos, B y N tampoco.
- OOOOO es la operación de la ALU (32).
- DDDDD dice dónde se guarda el resultado. Cada bit es un sitio (A, B, C, M, N) y se pueden encender varios a la vez: `M+1 => ABCMN` escribe en los cinco en el mismo ciclo.
- JJJ es la condición de salto: cada bit es un flag (P, Z, N) y se salta si alguno de los pedidos está encendido. Con los 8 valores salen nunca, `>0`, `=0`, `>=0`, `<0`, `!=0`, `<=0` y siempre.

Así se desmonta una instrucción: `M-1 => AM >0` es `0 1 0 10001 01001 001`, en hexadecimal `5149`. Bit 15 a 0 porque es una operación; X a 1 porque usa M; operación 10001 porque `x-1` es la 0x11; destino 01001 porque escribe en M (D3) y en A (D0); salto 001 porque es `>0`.

El primer formato, de marzo de 2026, dejaba el bit 15 libre sin saber para qué. En noviembre lo usé para los números: así un `@20` es una sola instrucción y no hace falta una instrucción aparte para cargar constantes.

## La ALU

16 bits y 32 operaciones. Funciona como la de Hack (cada entrada se puede poner a 0 y negar, luego se suman o se hace AND y el resultado se puede negar), con dos cosas más: cada entrada se puede doblar antes de operar y el resultado se puede dividir entre 2 a la salida.

| Señal | Efecto |
|---|---|
| `SX` / `SY` | dobla x / y (desplaza a la izquierda) |
| `ZX` / `ZY` | pone x / y a 0 |
| `NX` / `NY` | niega x / y bit a bit |
| `F` | 1: x + y · 0: x & y |
| `NO` | niega el resultado |
| `/2` | divide el resultado entre 2 |

Una ROM de 32 × 8 traduce los 5 bits de la operación a las 8 señales. Cambiar una operación es regrabar la ROM. La novena señal, `/2`, no sale de la ROM: una puerta detecta las cuatro operaciones que dividen (O3 = 1, O4 = 0, O0 = 0), así no hace falta un segundo chip.

Doblar no necesita sumador: es cablear cada bit una posición a la izquierda y poner un 74HC157 para elegir si se dobla o no. Dividir es lo mismo hacia la derecha, con cuatro 74HC157 a la salida. Suma unos 20 ns y no añade ciclo.

| Op | Operación | Op | Operación | Op | Operación | Op | Operación |
|---|---|---|---|---|---|---|---|
| 00 | `0` | 08 | `x/2` | 10 | `y+1` | 18 | `2x-y` |
| 01 | `1` | 09 | `!y` | 11 | `x-1` | 19 | `x-2y` |
| 02 | `-1` | 0A | `y/2` | 12 | `y-1` | 1A | `2x-2y` |
| 03 | `x` | 0B | `-x` | 13 | `x+y` | 1B | `y-x` |
| 04 | `2x` | 0C | `(x+y)/2` | 14 | `2x+y` | 1C | `y-2x` |
| 05 | `y` | 0D | `-y` | 15 | `x+2y` | 1D | `2y-x` |
| 06 | `2y` | 0E | `(x-y)/2` | 16 | `2x+2y` | 1E | `x&y` |
| 07 | `!x` | 0F | `x+1` | 17 | `x-y` | 1F | `x|y` |

Las cuatro de dividir sustituyen a operaciones poco útiles de la tabla original (`!2x`, `!2y`, `-2x` y `-2y`). Por arriba les entra el bit 17 del sumador, así que `(x+y)/2` da la media bien aunque la suma se pase de 16 bits. Lo que no hacen es dividir negativos: tratan los números como de 0 a 65535, y -4/2 da 32766.

Un 33 % de las combinaciones de X e Y son duplicados (operaciones que no usan una de las entradas, como `x+1`), así que quedan libres para el futuro. Mi estimación a ojo para la ALU en chips es de 40 a 50: una 28C256 de ROM, 74HC157 para doblar, 74HC08 para poner a 0 (un AND con la señal negada, en vez de un mux), 74HC86 para negar (un XOR, en vez de NOT más mux), cuatro 74HC283 de sumador y cuatro 74HC157 para dividir.

![La ALU en Digital](codigo/croquetium/docs/img/alu.png "La ALU en Digital: ROM, núcleo y biestables de carry y modos")

## Carry y modos

El carry es un biestable de 1 bit con lo que sobra de la última operación de ALU: el bit que se lleva una suma, el préstamo de una resta, el bit 15 que se cae al doblar o el bit 0 que se cae al dividir. No lo miran los saltos de JJJ: se mira en la instrucción siguiente con `SI CARRY` o `SI NO CARRY`. Con él se hacen números de varias palabras, se miran bits sueltos y se rota.

Dos modos, cada uno con su instrucción para encenderlo y otra para apagarlo (así siempre se sabe en qué estado queda):

- Rotar: al doblar o dividir, el bit que se cae entra por el otro lado en el mismo ciclo.
- Encadenar: el sumador suma también el carry. Sirve para hacer la misma operación en la mitad de abajo y en la de arriba de un número de 32 bits.

No hay modo con signo: en complemento a 2 se suma igual con o sin signo. Los números con coma y los tipos serán cosa del software.

Al probarlo encontré dos cosas que no me gustan y que están sin decidir. En `x+1` y `x-1` el carry sale al revés (vale 0 cuando se pasa), porque la ALU las hace con negaciones, como Hack. Y cualquier operación de ALU pisa el carry, también las que solo mueven un dato (`A => C`), así que hay que preparar C antes de la operación que da el carry. La opción que tengo apuntada es que el carry solo cambie en las operaciones que suman o desplazan: en hardware es una OR en el enable del biestable.

## Instrucciones de sistema

Una instrucción de ALU que no guarda en ningún sitio (D = 00000) y no salta (J = 000) no hace nada. Hay 128 así, una por cada combinación de `X Y OOOOO`, y las aproveché como instrucciones de sistema. Un 74HC688 compara D y J con 0 (con el bit 15 en su enable) y, si coinciden, el código va a una ROM de sistema donde cada bit de salida es un cable que enciende un circuito. Combinar cables que ya existen es regrabar la ROM; algo nuevo necesita un circuito nuevo en una salida libre.

| Se escribe | Qué hace |
|---|---|
| `NOP` | nada (es `0x0000`) |
| `PARA` | para la máquina, como el HLT de Ben Eater |
| `VUELVE` | llama a una función: salta a C en la ROM y apila la vuelta en R |
| `LANZA` | salta a C dentro de la RAM de programas y apila la vuelta |
| `RETORNA` | desapila R y vuelve allí, en su banco |
| `GRABA` | copia M[A] en la RAM de programas, en la dirección B (solo desde la ROM) |
| `PC+1 => C` | guarda en C la dirección de la línea siguiente (inicio de un bucle) |
| `TECLA => A` | lee la tecla pulsada y la borra |
| `SI CARRY` / `SI NO CARRY` | salta a C según el carry |
| `ROTAR` / `NO ROTAR` | modo rotar |
| `ENCADENAR` / `NO ENCADENAR` | modo encadenar |
| `R => A` | desapila R y deja la vuelta en A |

Todas están definidas en un solo archivo, `sistema.json`, que leen el ensamblador, el emulador y el IDE. Así una instrucción nueva no hay que escribirla en tres sitios.

## La pila R y las funciones

R es una pila de 16 vueltas por hardware: una memoria de 16 palabras de 17 bits (la dirección de vuelta y el banco) y un contador arriba/abajo (un 74HC193) que apunta a la cima. Con eso una función puede llamar a otra sin hacer nada a mano:

```
@CUADRUPLICAR
A => C
VUELVE          // llama a CUADRUPLICAR
PARA

(CUADRUPLICAR)
@DOBLAR
A => C
VUELVE
@DOBLAR
A => C
VUELVE
RETORNA

(DOBLAR)
@x
2M => M
RETORNA
```

Con 17 llamadas seguidas se pisa la vuelta más vieja. El emulador lo cuenta y el IDE avisa; el circuito no. Para pasar de 16 niveles, `R => A` saca la vuelta para guardarla en memoria.

## La RAM de programas

Además de la ROM hay una RAM de programas para cargar código mientras la máquina funciona. Un bit de banco elige de dónde salen las instrucciones. `GRABA` copia palabras a esa RAM, pero solo si se está ejecutando desde la ROM: un programa no puede reescribirse a sí mismo mientras corre (la idea W^X de los sistemas de ahora). Reset vuelve al banco de la ROM sin borrar la RAM de programas, así que hace de tecla BREAK.

## Un ciclo de reloj

| Paso | Bloque | Qué pasa |
|---|---|---|
| 1 | PROGRAMA | el PC direcciona la ROM (o la RAM de programas) y sale la instrucción |
| 2 | SISTEMA | mira si es de sistema y saca sus cables de la ROM de sistema |
| 3 | DECODIFICADOR | corta la instrucción en campos y arma la palabra de control |
| 4 | A y M / B y N | X e Y eligen las entradas de la ALU |
| 5 | ALU | la ROM traduce la operación y la ALU calcula |
| 6 | SALTOS | saca Z, N y P del resultado y decide si salta |
| 7 | A y M / B y N | mitad baja del reloj: se escriben M y N con la dirección de la A y la B de antes |
| 8 | todos | flanco de subida: cargan A, B, C, carry, modos, pila y PC |

Algunas decisiones de tiempo con su porqué:

- La RAM se escribe en la mitad baja del reloj porque ahí la dirección y el dato ya están estables.
- El salto va al C de antes: el PC carga la salida de C antes del flanco. Si la misma instrucción escribe C y salta, salta al valor viejo. Es una trampa, pero me ahorra un ciclo.
- `M+1 => AM` escribe M en la dirección de la A de antes, no en la nueva, porque las dos escrituras van en el mismo ciclo.
- `PARA` no corta el reloj directamente. Se guarda en un biestable en el flanco de bajada y el reloj solo se para si ese biestable y `PARA` siguen a 1. En la simulación, un pico de `PARA` mientras cambiaba la instrucción colaba un flanco de más y la máquina se paraba un ciclo antes.

El reloj es como el de Ben Eater: automático o paso a paso con un botón, y en protoboard serán tres 555 y unas puertas.

### Velocidad

Sin medir: son cuentas sobre el papel. La ruta crítica probable, todo en serie en un ciclo, es la ROM de programa (~150 ns), la ROM de la ALU (~150 ns), los caminos de entrada, el sumador, la negación y el /2 (~150-200 ns), y los flags, la lógica de salto y el PC (~50-100 ns). Sale un ciclo de 600 ns a 1 µs: unos 1 MHz. Para ir más rápido hay tres caminos apuntados: ROMs de ~70 ns, sacar la ROM de la ALU del camino grabando las 8 señales ya traducidas en una ROM de programa más ancha, o ejecutar desde una SRAM rápida.

## La palabra de control

Son los cables que le dicen a cada bloque qué hacer en este ciclo: cargar A, escribir en M, qué operación hace la ALU. En el ordenador de Ben Eater la saca una EEPROM de microcódigo en cada paso; en Croquetium sale directamente de la instrucción, en el mismo ciclo. Son 34 bits:

| Bits | Señal |
|---|---|
| 0 | `esALU`: es una operación de ALU de verdad (deja guardar el carry) |
| 1-16 | los 16 cables de sistema |
| 17-18 | `selA`: qué entra en A (la cima de R, el número, la tecla o el resultado de la ALU) |
| 19-23 | escribir A, C, M, B y N |
| 24-26 | la condición de salto |
| 27-31 | la operación de la ALU |
| 32-33 | las entradas X e Y |

El programador nunca la escribe. Sirve para que cada bloque sea simple (solo mira sus bits) y para poder ponerle LEDs y ver en cada ciclo qué ha decidido la CPU.

## La pantalla

Blanco y negro, mapeada en la mitad alta de la RAM N, igual que la pantalla de Hack está dentro de su RAM. Cada palabra son 16 píxeles en horizontal. Hay dos modos: 640×480 (40 palabras por fila, 19.200 palabras) y 320×240 (20 palabras por fila, 4.800 palabras). El píxel (x, y) está en `N[0x8000 + y × palabras por fila + x / 16]`, en el bit `15 - x % 16`.

¿Por qué en N y en la mitad alta? Porque el puntero de N es B, y los `@` no lo machacan como hacen con A. Y en el hardware el bit 15 de B podrá elegir entre la RAM normal y la de vídeo, así que la pantalla puede ser un chip aparte sin tocar el resto de N.

Para escribir texto en 320×240 hay una fuente de 8×8 con 256 caracteres (40 columnas y 30 filas), dibujada a mano en `fuente.txt` con `#` y `.`. Del 0x20 al 0x7E es ASCII; el resto son cajas, marcos, iconos del sistema, símbolos de mates y la croqueta del logo, que también gira para el "cargando". Una palabra de pantalla lleva dos letras, una de la fuente izquierda y otra de la derecha, juntas con `M|N => N`. El programa `arranque.cro` pinta la pantalla de arranque con el logo y la croqueta girando.

## El ensamblador .cro

Cada línea es una instrucción y se lee en el orden en que pasa: calcula, guarda, salta.

```
OPERACIÓN => DESTINO CONDICIÓN
```

| Se escribe | Hace |
|---|---|
| `@20` | A = 20 (también `@0x14` o `@0b10100`) |
| `@vidas` | A = la dirección de la variable vidas (el ensamblador las reparte desde la 16) |
| `@BUCLE` / `(BUCLE)` | A = la dirección de esa línea / marca la línea |
| `M+B => M` | calcula M+B y lo guarda en M |
| `M-1 => AM >0` | calcula M-1, lo guarda en A y en M, y salta a C si es mayor que 0 |
| `M-B <=0` | calcula y salta sin guardar |
| `jmp` | salta a C siempre |

El ensamblador distingue variables y etiquetas mirando si el nombre aparece en algún sitio como `(NOMBRE)`. Por costumbre, variables en minúscula y etiquetas en mayúscula. Una trampa conocida: una etiqueta mal escrita (`@BUCEL`) no da error, se convierte en una variable nueva y el salto acaba en la casilla 16.

Este es el bucle más barato que se puede escribir: `PC+1 => C` apunta C a la línea de abajo y el bucle entero es una instrucción por vuelta.

```
@10
PC+1 => C       // C apunta a la línea de abajo
A-1 => A >0     // de 10 a 0, una instrucción por vuelta
```

Y este suma una lista que acaba en 0, a 3 ciclos por elemento:

```
@0
A => B
@100            // la lista empieza en M[100]
PC+1 => C
M+B => B        // suma el elemento
A+1 => A        // siguiente
M !=0           // si no es 0, otra vuelta
```

Tengo un recetario con lo básico probado en el emulador: if, if/else, while, repetir N veces, multiplicar, copiar listas de M a N, la media de dos números, sumar 32 bits con `SI NO CARRY`, contar los bits a 1, funciones que llaman a otras, esperar una tecla y cargar un programa en la RAM de programas para lanzarlo. En el repositorio hay programas más largos: Fibonacci, 200 decimales del número e con el algoritmo spigot, la hormiga de Langton (una versión normal y otra optimizada) y la pantalla de arranque.

## El IDE y el emulador

`croquetium.py` es el ensamblador y el emulador, y además genera la datasheet y las ROMs. Ensambla un `.cro`, deja un `.bin` y un `.hex` (en el formato que leen Logisim y Digital) y lo ejecuta. Con `--traza` enseña cada ciclo.

`croquetium_ide.py` es el IDE de escritorio, en Tkinter:

- Editor con la dirección y el hexadecimal de cada línea, puntos de parada y paso a paso.
- Velocidad de 1 a 250.000 instrucciones por segundo, y 1 MHz, la de la máquina real. Si el PC no llega, enseña la velocidad que consigue de verdad.
- Los registros, las luces de carry, rotar y encadenar, el banco, la pila R y la instrucción siguiente desmontada en campos.
- Las RAM M y N enteras, siguiendo a A o B o fijas, y una vista tablero con los bits como rejilla.
- La pantalla en 640×480 o 320×240 mientras corre el programa, diciendo el píxel, la casilla de N y el bit al pasar el ratón.
- Un editor de la fuente píxel a píxel y una pestaña de diseño para dibujar pantallas de texto de 40×30 con cajas y líneas que se unen solas, como los editores de PICO-8 o TIC-80, que luego se convierten en un `.cro` que las pinta.
- Las ROMs desensambladas, las instrucciones de sistema editables y la datasheet con todas las tablas.

## La CPU en Digital

La CPU entera está dibujada en Digital, un simulador de lógica gratuito, bloque a bloque y con cables de verdad: solo el reloj y el reset van por túnel, como en una protoboard. La palabra de control va por arriba como un bus y cada bloque coge sus bits; el resultado de la ALU baja por el centro y lo que vuelve hacia atrás pasa por abajo.

| Bloque | Qué hace |
|---|---|
| PROGRAMA | PC, ROM de programa, RAM de programas y banco |
| SISTEMA | detecta las instrucciones de sistema y saca sus 16 cables |
| DECODIFICADOR | corta los campos y arma la palabra de control |
| ALU | ROM de la ALU, núcleo de 16 bits y biestables de carry, rotar y encadenar |
| PILA R | la pila de 16 vueltas |
| A y M / B y N | los registros, sus RAM y los mux de entrada a la ALU |
| SALTOS | flags, lógica de salto y registro C |
| RELOJ | automático o paso a paso, con parada |

![La CPU completa en Digital](codigo/croquetium/docs/img/cpu.png "La CPU completa en Digital")

Cada bloque lleva sus tests, sacados del emulador. Los de la CPU completa cargan los programas de prueba y comparan A, B, C y PC en cada ciclo con el emulador, hasta 5.000 ciclos. Todos en verde. Todavía no miran directamente M, N, la pila ni el carry, solo lo que llega a los registros; ampliarlos es una de las tareas de la fase 2.

Hay dos diferencias aceptadas entre el emulador y el circuito: `TECLA => A` borra la tecla en el emulador y no en el circuito, y `RETORNA` con la pila vacía da 0 en el emulador y basura en el circuito. Las acepto porque los programas se escriben y se prueban siempre en el IDE.

## Historia

- 2017, 4º de la ESO: veo el ordenador de 8 bits de Ben Eater y empiezo a pensar el mío. Sigo con Nand2Tetris.
- Marzo de 2025: la primera ALU de 16 bits en Digital (exportada a VHDL), en Logisim y en Deeds.
- 18 de marzo de 2026: empiezo a documentarlo en Notion y cierro el formato de instrucción: registros A, B, C, M, N y PC, las 32 operaciones, los 32 destinos y los 8 saltos. Quito los flags de carry y overflow. La idea entonces era un doble bus par/impar para los periféricos.
- 18 de noviembre de 2026: vuelvo al proyecto. El bit 15 pasa a ser el de los números, PC y C se separan, los flags se quedan sin registro, y salen el primer ensamblador, el emulador y el IDE.
- 19 de noviembre: los 128 huecos sin efecto pasan a ser instrucciones de sistema, llegan la RAM de programas y la sintaxis nueva (`OPERACIÓN => DESTINO CONDICIÓN`). Quito el bus par/impar porque gastaba la mitad de los ciclos.
- 21 de noviembre: la carpeta del IDE pasa a ser un repositorio y se sube a GitHub. Preparo un temario para aprender a programarlo: patrones básicos, bucles con datos, bits, funciones y pantalla.
- 22 de noviembre: el /2 a la salida de la ALU, el carry con sus modos y la pila R de 16 vueltas. Primeros circuitos en Digital.
- 23 de noviembre: la CPU entera en Digital, con los tests ciclo a ciclo contra el emulador en verde.

## Lo que falta

| Fase | Qué | Estado |
|---|---|---|
| 1 | CPU simulada: arquitectura, ensamblador, emulador, IDE y CPU en Digital con tests | hecha |
| 2 | Pasar los bloques a chips 74HC (empezando por la ALU), contar chips, ruta crítica con los datasheets, tests de M, N y carry | siguiente |
| 3 | Comprar los chips y montar la CPU mínima en protoboard, por módulos; más adelante, una PCB propia | |
| 4 | Entrada y salida: `ENTRADA => A`, `A => SALIDA`, `A => CTRL`, `ESPERA`, un teclado físico y el mapa de memoria | |
| 5 | Vídeo: la señal VGA de 640×480 a 60 Hz y cómo comparten la CPU y el vídeo la RAM de pantalla | |
| 6 | Línea de comandos en la ROM, el intérprete de BASIC y almacenamiento en una tarjeta SD | |

### CROQUETIUM BASIC

Está sin diseñar a propósito: va al final, cuando haya CPU en chips, teclado y vídeo. Lo que busco es un BASIC de los 80 interpretado desde la ROM, con acceso directo a la memoria y a la pantalla para hacer juegos sencillos. Tengo apuntadas algunas ideas: variables con una palabra delante que dice su tipo, números con coma de dos palabras con la coma donde se quiera y bloques de memoria que empiezan con un número que dice qué son (una lista, un sprite, una matriz de puntos, un programa). Para los nombres barajo Rebozado para el ensamblador, Bechamel para el BASIC y Freidora para el IDE.

## De dónde sale cada idea

| Referencia | Qué tomo |
|---|---|
| Ben Eater, ordenador de 8 bits | montaje por módulos con chips 74xx, reloj con 555, la instrucción HLT y la palabra de control |
| Hack (Nand2Tetris) | la ALU con sus señales, A como puntero a M, saltos sin registro de flags, pantalla mapeada en memoria |
| JAM-1, de James Sharman | una CPU TTL más grande, como referencia |
| Gigatron | VGA hecho con chips TTL |
| Commodore 64 y Apple II | la velocidad objetivo, el BASIC por teclado y el vídeo que comparte la RAM |
| NES, PICO-8 y TIC-80 | tiles, paleta limitada, consola de fantasía |

El libro de consulta es *Introduction to Digital Systems Design* (Donzellini y otros, Springer, 2019).
