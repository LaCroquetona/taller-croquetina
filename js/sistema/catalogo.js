// Catalogo del sistema: cada cuerpo, su orbita, su modelo y lo que se cuenta
// al acercarse. Fuente: dossier-proyectos.md. Los huecos van marcados con
// { hueco: '...' } y se pintan como pendientes.
import * as sol from '../modelos/sol.js';
import * as olp from '../modelos/caja-olp.js';
import * as bitlatro from '../modelos/bitlatro.js';
import * as croquetium from '../modelos/croquetium.js';
import * as cronolife from '../modelos/cronolife.js';
import * as consola from '../modelos/consola.js';
import * as colony from '../modelos/colony.js';
import * as argos from '../modelos/argos.js';
import * as rubik from '../modelos/rubik.js';
import * as pentominos from '../modelos/pentominos.js';
import * as origenes from '../modelos/origenes.js';
import * as alfil from '../modelos/alfil.js';
import * as cofre from '../modelos/cofre.js';
import * as cometas from '../modelos/cometas.js';
import * as sat from '../modelos/satelites.js';

const H = (texto) => ({ hueco: texto });

export const SOL = {
  id: 'sobre-mi', nombre: 'Javier Meneses Perez', modelo: () => sol.crear(),
  enlaces: [['javier05menesesperez@gmail.com', 'mailto:javier05menesesperez@gmail.com'], ['GitHub · LaCroquetona', 'https://github.com/LaCroquetona']],
  estado: 'Sobre mí', tipo: 'El taller', tec: 'Lua · Python · Java · Kotlin · SQL · C/C++ · GLSL',
  info: {
    entrada: 'Hago juegos, un ordenador de 16 bits con chips TTL, cacharros con ESP32 y Raspberry Pi y las herramientas para probarlo todo. Este sistema es el taller: cada cuerpo es un proyecto y su tamaño, lo grande que es.',
    datos: [['Estudios', 'DAM en MEDAC Málaga'], ['Desde', 'Marbella / Málaga'], ['Alias', 'LaCroquetona · Croquetiña'], ['Firma', 'croquetinha']],
    secciones: [
      { t: 'Lo que digo yo', l: ['Elijo los problemas difíciles y aprendo resolviéndolos.', 'Si no entiendo algo, lo desmonto: así empecé.', 'Quiero que se me conozca por los proyectos que termino.'] },
      { t: 'Con qué trabajo', p: ['LÖVE, TIC-80 PRO, Android Studio, Logisim, Digital y Deeds, Godot (probado), Notion, GitHub, luacheck, impresora 3D, ESP32, Arduino y Raspberry Pi.'] },
      { t: 'Qué me interesa', p: ['Empresas de invención y hardware, de programación y de videojuegos.'] },
      { t: 'El sello', p: ['Un grabado alquímico: el planeta-cubo isométrico con su anillo, la luna y el satélite, y el lema ARS LONGA · VITA BREVIS. El sol de este sistema es ese cubo, con los colores del logo pixel.'] },
    ],
  },
};

// oculto: true deja el cuerpo fuera de la web sin borrar su modelo
const TODOS = [
  {
    id: 'olp', mira: true, nombre: 'One Last Pack', modelo: () => olp.crear(),
    orbita: { a: 22.6, e: 0.03, i: 0.02, nodo: 0.4, peri: 0.3 },
    estado: 'En marcha · v0.11.1', tipo: 'Juego comercial', tec: 'Lua · LÖVE 11.5', tam: 'XL',
    info: {
      entrada: 'Un simulador de abrir sobres de un TCG propio. Estás en tu cuarto con una mesa, un móvil y un trípode: compras sobres, cajas y ETB, los abres en directo con un chat que reacciona, completas la colección y vendes en un mercado que sube y se hunde.',
      datos: [
        ['Motor', 'LÖVE 11.5 (Lua 5.1 / LuaJIT)'], ['Lienzo', '640×360 pixel art · Sweetie 16 · fuente propia de 3×5'],
        ['Plataformas', 'Windows · Android (APK, horizontal) · .love'], ['Código', '~22.600 líneas en src/ y main.lua · 44 módulos · 22 tablas de datos'],
        ['Versiones', '33 en el CHANGELOG, de v0.1.0 a v0.11.1 (11/11/2026)'], ['Empezado', '19/10/2026'],
        ['Objetivo', 'Demo en Steam · Next Fest de febrero de 2027 · 5,55 € previsto'],
      ],
      secciones: [
        { t: 'El bucle', p: ['Comprar sobres en la TIENDA, abrirlos en la MESA (a ser posible en directo), guardar las cartas en el ARMARIO, vender las repes desde el MÓVIL y volver a por más sobres, cajas y mejoras hasta completar los sets.'] },
        { t: 'Las cuatro pantallas', l: [
          'TIENDA: estantería 3D con ganchos.', 'MESA: tapete, seis ganchos, balda de cajas y el trípode con el directo.',
          'ARMARIO: álbumes, carpetas propias y el armario de sellado de 3×4.', 'MÓVIL: cartera, mercado, ventas, noticias, calendario, encargos, mejoras y logros.',
        ] },
        { t: 'Contenido', l: [
          '8 sets de 50 a 80 cartas, de 2 a 15 €. Cada uno pasa por 1ª edición, agotado, reventa y reimpresiones.',
          '6 rarezas (común, infrecuente, rara, holo, full art y secreta), más chase, god pack y piedad.',
          'Fuera de set: ALT, SILVER y GOLDEN. La GOLDEN sale más o menos 1 de cada 2.200 sobres del S1.',
          'Sobre, blíster de 2, tin, ETB y caja de 36, cada uno con su animación y su promo.',
          '43 fundas y 17 top loaders con diseño. 3 partidas a la vez y 20 logros.',
          'Twitch de verdad: lee el chat de tu canal por IRC y entiende !comprar, !soplar, !pausa y !seguir.',
        ] },
        { t: 'Cómo está programado', l: [
          'Datos separados de la lógica: cartas, sobres, sets y mercado se declaran como tablas. Tocar la economía es tocar números. Todo el dinero va en céntimos enteros.',
          'Variantes derivadas: ALT, SILVER y GOLDEN se generan al final copiando la semilla de la original (id + 1000 / + 2000), así salen con el mismo bicho.',
          'Pantallas como máquina de estados en main.lua; nav.ir cambia de escena con callbacks.',
          'Física de péndulo: lo que arrastras cuelga del punto donde lo coges, con un muelle amortiguado; lo pesado se mece menos.',
          'Revelado con suspense de peor a mejor carta, y cámara lenta para la GOLDEN pasando un dt escalado a la mesa.',
          'dt limitado a 1/20 s para que un alt-tab no haga saltar todo. Una sola perspectiva para todo lo 3D.',
          'Guardado serializado a texto Lua con claves ordenadas (el archivo sale siempre igual) y migración entre versiones.',
        ] },
        { t: 'Economía', l: [
          'El valor medio de un sobre es como mucho el 80 % de su precio (el S1, el 90 %): abrir pierde dinero de media, como en la vida real. Se gana con el cómo: directos, propinas y ventas.',
          'Se probó el camino incremental, con sobres al 120-130 %, y un bot llegaba a 184.000 €. Decisión de identidad: simulador, no incremental.',
          'Probabilidades en %, no en "1 de cada X" (salvo el god pack). La cartera no te dice cuándo vender y no hay reloj en tiempo real.',
          'Validado con una simulación de 400.000 sobres por set y bots que juegan 240 días.',
        ] },
        { t: 'Historia corta', l: [
          'v0.1 (19/10): prototipo con cuadrados de colores, pero con animación, sonido y temblor bien hechos. Si abrir cuadrados ya engancha, el juego funciona.',
          'v0.6-0.7 (20/10): aparece el núcleo, mesa más directos.', 'v0.8 (21-22/10): el móvil de verdad, pensado para pantallas alargadas.',
          'v0.9.4 (28/10): rediseño 3D con perspectiva única.', 'v0.9.5 (28/10): fuera de set y la regla del 80 %.',
          'v0.10.x (1-10/11): productos nuevos, fundas con diseño, carpetas, Twitch real y la caja de 36.',
          'v0.11.x (11/11): sets reordenados, calendario, colabs y cartas en la mesa durante el directo.',
        ] },
        { t: 'Lo que aprendí', l: ['La sensación primero.', 'La economía se mide, no se intuye.', 'Las reglas simples aguantan más.', 'Hay que probar en el aparato real.', 'Lo que no se guarda se pierde: las versiones v0.2 a v0.4 se perdieron.'] },
        { t: 'Lo siguiente', p: ['La demo de Steam. Después: gradeo tipo PSA, daño y misprints, falsificaciones de vendedores, evoluciones, jugar con las cartas y una versión para TIC-80.'] },
        { t: 'Descargas', p: [H('dónde se alojan las builds v0.11.1 (zip de Windows y APK): el repositorio es privado')] },
      ],
    },
    satelites: [
      { id: 'olp-mercado', mira: true, nombre: 'Mercado', modelo: () => sat.mercado(), orbita: { a: 4.5, e: 0.05, i: 0.3, periodo: 34 },
        info: { entrada: 'El mercado tiene memoria: cada carta persigue un precio objetivo y todo se calcula en logaritmos.', secciones: [
          { l: ['Rachas, noticias, burbujas y crashes.', 'Las primeras ediciones se vuelven vintage.', 'Un torneo nacional mueve los precios.', 'El mercado no reacciona a cada acción tuya.', 'Hay un simulador que corre 600 días de mercado y lo saca a CSV.'] },
          { p: ['La gráfica de la pantalla es una ilustración del comportamiento, no datos del juego.'] },
        ] } },
      { id: 'olp-bichos', mira: true, nombre: 'Bichos procedurales', modelo: () => sat.bichos(), orbita: { a: 5.75, e: 0.04, i: -0.25, periodo: 46, fase: 2 },
        info: { entrada: 'Cada carta lleva un bicho simétrico, como los space invaders, sacado de una semilla.', secciones: [
          { l: ['El RNG propio elige densidad, estrechez, redondez y dónde cae el centro de masa (cabezón o panzudo).', 'Dos pasadas de suavizado rellenan huecos y quitan píxeles sueltos.', 'Luego salen cuernos, patas, ojos (a veces uno solo) y panza.', 'Hay una versión con los ojos cerrados para que parpadee.'] },
          { p: ['La pantalla usa bicho.lua portado a JavaScript. Usa otro generador de números, así que la misma semilla no da el mismo bicho que en el juego.'] },
        ] } },
      { id: 'olp-carta', nombre: 'Shader de carta', modelo: () => sat.cartaHolo(), orbita: { a: 3.5, e: 0.02, i: 0.6, periodo: 26, fase: 4 },
        info: { entrada: 'Las cartas se inclinan en 3D con un shader GLSL dentro de carta.lua.', secciones: [
          { l: ['El vertex shader inclina la carta con perspectiva.', 'El fragment shader le da el brillo según la rareza.', 'En INSPECCIONAR la carta se ve en grande y se gira.'] },
        ] } },
      { id: 'olp-arnes', nombre: 'Arnés de pruebas', modelo: () => sat.luna({ semilla: 'arnes', radio: 0.42, color: '#b8b3a8', oscuro: '#6b6660' }), orbita: { a: 7.0, e: 0.08, i: 0.12, periodo: 60, fase: 1 },
        info: { entrada: 'Un arnés que juega solo en una pantalla virtual.', secciones: [
          { l: ['Pulsa botones, comprueba la lógica y saca capturas, también en formato de móvil alargado.', 'Corre con reloj y semilla fijos, así cada prueba sale igual.', 'Junto a él: un lector de reportes de bugs y un script que firma la APK.'] },
        ] } },
      { id: 'olp-bots', nombre: 'Bots de economía', modelo: () => sat.luna({ semilla: 'bots', radio: 0.34, color: '#c9b79c', oscuro: '#7a6a55' }), orbita: { a: 8.25, e: 0.1, i: -0.08, periodo: 75, fase: 3.5 },
        info: { entrada: 'Bots que juegan 240 días con varias estrategias para medir la economía.', secciones: [
          { l: ['Así se descartó el camino incremental: un bot llegaba a 184.000 €.', 'La regla del 80 % se validó con 400.000 sobres por set.'] },
        ] } },
    ],
  },
  {
    id: 'bitlatro', nombre: 'Bitlatro', modelo: () => bitlatro.crear(),
    orbita: { a: 32.2, e: 0.05, i: -0.03, nodo: 1.2, peri: 2.0 },
    estado: 'Publicado · v0.5.1', tipo: 'Juego (fan)', tec: 'Python · TIC-80 PRO', tam: 'L',
    enlaces: [['Repositorio', 'https://github.com/LaCroquetona/Bitlatro']],
    info: {
      entrada: 'Una versión compacta y fiel de Balatro para la consola fantasía TIC-80 (240×136, 16 colores), escrita en Python con pocketpy. Proyecto fan sin ánimo de lucro.',
      datos: [
        ['Código', 'Un solo script: 3.833 líneas, ~140 KB, 25 secciones comentadas con índice'], ['Documentación', '91 KB de documentación técnica'],
        ['Licencia', 'MIT · README y CHANGELOG en español e inglés'], ['Arte y música', '100 % suyos'],
      ],
      secciones: [
        { t: 'Qué tiene', l: ['8 barajas y 93 jokers reales: 75 fieles y 18 provisionales.', '12 manos, con Repóker, Full de color y Color de cinco.', '12 planetas, 8 mejoras de carta, foil y holo, 4 sellos.', 'Tienda con rerolls y sobres normal, jumbo y mega; ciegas pequeña, grande y jefe; antes más allá del 8; cash out con intereses.'] },
        { t: 'Cómo funciona por dentro', l: [
          'Máquina de estados en TIC() con 6 pantallas: menú, juego, visor del mazo, tienda, ciega y game over.',
          'Jokers por familias: cada joker se declara como (nombre, familia, parámetros) en JDEFS. ("Greedy Joker", F_SMUL, 3, 3) es +3 mult por cada diamante. Un joker nuevo que encaje es una línea.',
          'Partículas por tipo de efecto (fichas, mult, ×mult y dinero) y temblor amortiguado. Tooltips con la descripción de los 93 jokers.',
        ] },
        { t: 'Historia', l: [
          'Junio de 2025: prototipo "Balaro" en Lua que solo detectaba manos.', 'Abril de 2026: empieza de cero en Python. Mayo: el motor de puntuación. Junio: la partida completa y los planetas.',
          'v0.5.0 (8/10/2026): reescritura legible al pasar a TIC-80 PRO. Antes todo tenía que caber en 64 KB: nombres cortos, sangría de 1 espacio y sin comentarios.',
          'v0.5.1 (15/10). Una auditoría contra la wiki quitó 30 jokers inventados. Dos ports a Lua se descartaron.',
        ] },
        { t: 'Autoría', p: ['Como lo cuenta su README: el código inicial y la estructura son suyos; a partir de ahí usó IA (Claude) como asistente para ampliarlo, revisarlo y documentarlo. El arte y la música son 100 % suyos.'] },
        { t: 'Lo siguiente', p: ['Los 18 jokers provisionales, ciegas jefe, vales, tarots y espectrales, saltar ciegas, fondo animado, guardar partida y componer la música.'] },
      ],
    },
    satelites: [
      { id: 'bit-puntos', mira: true, nombre: 'Motor de puntuación', modelo: () => sat.puntuacion(), orbita: { a: 5.5, e: 0.04, i: 0.35, periodo: 40 },
        info: { entrada: 'Al jugar una mano, la puntuación se descompone en una cola de eventos que se reproducen uno a uno a 60 fps.', secciones: [
          { l: ['Eventos E_RISE, E_CSCORE, E_OSCORE, E_HELD, E_IND y E_FINAL, cada uno con su duración en fotogramas.', 'Orden fiel a Balatro: cartas jugadas (con retriggers), cartas en mano (Steel ×1.5, Baron…) y jokers independientes.'] },
          { p: ['Los números de la pantalla son un ejemplo para enseñar el orden.'] },
        ] } },
      { id: 'bit-ojo', nombre: 'Ojo de Dios', modelo: () => sat.ojo(), orbita: { a: 7.0, e: 0.06, i: -0.3, periodo: 55, fase: 2 },
        info: { entrada: 'Su arnés de pruebas: ejecuta el juego fuera de TIC-80 imitando su API.', secciones: [
          { l: ['Un bot juega cientos de partidas con semilla fija y guarda una huella de cada fotograma: llamadas de dibujo y estado.', 'Compara dos versiones fotograma a fotograma.', 'Corre en los pocketpy reales de TIC-80 1.1 y 1.3.', 'Mide cobertura y hace pruebas de mutación.'] },
        ] } },
    ],
  },
  {
    id: 'croquetium', mira: true, nombre: 'Croquetium-16', modelo: () => croquetium.crear(),
    orbita: { a: 41.9, e: 0.04, i: 0.04, nodo: 2.3, peri: 1.1 },
    estado: 'En diseño', tipo: 'Hardware', tec: 'TTL · Logisim · Digital', tam: 'L',
    info: {
      entrada: 'Un ordenador de 16 bits con chips TTL, diseñado desde cero. Empezó en 4º de la ESO (~2017) tras ver a Ben Eater y siguió con Nand2Tetris. La pregunta de origen: si alguien en los 50 pudo construir su ordenador, yo también puedo entenderlo.',
      datos: [['Control', 'Cableado, de un solo ciclo (sin microcódigo)'], ['Instrucción', '16 bits: [_][X][Y][OOOOO][DDDDD][JJJ]'], ['Reloj', '1-5 MHz objetivo'], ['Meta', 'CPU + VGA + CLI + CROQUETIUM BASIC']],
      secciones: [
        { t: 'Arquitectura', l: [
          'Los bits de la instrucción mandan directamente sobre el hardware. El bit 15 está sin decidir (candidato: cargar inmediatos).',
          'Registros A, B, C (solo dirección de salto) y PC. RAM doble: M direccionada por A y N por B, de 65K×16 cada una.',
          'Doble bus par/impar: las direcciones pares son instrucciones de CPU/ALU; las impares, el bus de periféricos.',
          '3 flags: Z, N y P, sin carry ni overflow. Los saltos comparan JJJ con los flags; si coincide, PC ← C.',
          'El destino DDDDD va en binario puro (N, M, C, B, A): escribe en varios registros a la vez.',
          'VGA con su propio reloj de píxel y vídeo por tiles de 8 y 4 bits seleccionables.',
        ] },
        { t: 'Archivos', p: ['La ALU en Digital (ALU.dig, exportada a VHDL), Logisim (.circ) y Deeds (ALU_16bit_Test.pbs), con una captura de marzo de 2025. La documentación principal está en Notion.'] },
        { t: 'Pendiente', p: ['El formato del bus impar, cargar inmediatos en A, el análisis de ruta crítica, el shift register del vídeo, el BASIC, el teclado y los cartuchos. Aún no está en protoboard: el modelo de aquí es la versión final soñada, con la protoboard al lado.'] },
      ],
    },
    satelites: [
      { id: 'cq-alu', nombre: 'ALU de 32 operaciones', modelo: () => sat.alu(), orbita: { a: 4.5, e: 0.03, i: 0.4, periodo: 38 },
        info: { entrada: 'Un opcode de 5 bits que una ROM traduce a 8 señales de control: SX, ZX, NX, SY, ZY, NY, F y NO.', secciones: [
          { l: ['Desplazador integrado: desplazar a la izquierda es recablear y un 74HC157, sin puertas.', 'Las luces de la pantalla cambian de opcode al azar para enseñar las señales.'] },
        ] } },
      { id: 'croquetos', mira: true, nombre: 'CroquetOS', modelo: () => sat.croquetos(), orbita: { a: 6.12, e: 0.05, i: -0.2, periodo: 52, fase: 2.5 },
        estado: 'Terminado · v1.0', tipo: 'Presentación interactiva', tec: 'Lua · LÖVE',
        info: { entrada: 'Su presentación de marca personal (práctica de DAM) hecha como un sistema operativo de escritorio en vez de diapositivas: el escritorio del Croquetium-16.', datos: [['Código', '~700 líneas en main.lua'], ['Pantalla', '640×360 escalada sin suavizar']], secciones: [
          { l: ['Ventanas que se abren y se arrastran, iconos propios, vídeo de presentación integrado y secuencia de arranque y apagado.', 'Archivos: LEEME.TXT, SOBRE_MI.VID, MAS_ALLA.DOC, PROPUESTA.EXE, VALORES.CFG, AUDIENCIA.DOC, HISTORIA.TXT y RED.NET, más una carpeta de proyectos.'] },
          { p: ['Los colores de la pantalla de aquí son provisionales: no son los de CroquetOS.'] },
        ] } },
    ],
  },
  {
    id: 'cronolife', mira: true, nombre: 'Cronolife', modelo: () => cronolife.crear(),
    orbita: { a: 52.7, e: 0.03, i: -0.05, nodo: 3.1, peri: 0.4 },
    estado: 'En marcha · era Fundacional', tipo: 'Simulación narrativa', tec: 'Spaceflight Simulator 1.6 · Notion', tam: 'M',
    info: {
      entrada: 'Una agencia espacial privada ficticia, jugada en Spaceflight Simulator 1.6 (modo Realista, escala 1:1, atmósferas ×3,33) y documentada entera en Notion como si fuera real. Fundada in-game en 2005, en Canarias. Mandato: un segundo hogar para la humanidad.',
      datos: [['Era actual', 'Fundacional'], ['Programa activo', 'OrbiNet: red de satélites propia en capas (Pulsor, Polaris)'], ['Mods', 'Electricity · More Parts · Utility Pack · Procedural Parts · texture pack propio']],
      secciones: [
        { t: 'Cómo funciona', l: [
          'Las misiones (CRO-XXX) son la narrativa. Los tests (TEST-NNN y CASE-NNN) son la única fuente de datos numéricos, hechos en un mundo sandbox de laboratorio. Los datos de misión nunca alimentan la ficha de un vehículo.',
          'Permadeath de astronautas: una muerte cuesta 10 vuelos con éxito antes de admitir a otro. Sin chetos y sin economía.',
          'Δv por conservación de energía orbital: Δv = √(vᵢ² + 2ΔE) − vᵢ, con E = −μ/2a. El TEST-001 se hizo a ~1 millón de km del Sol para que el encendido fuera puntual.',
          'Vehículos versionados como Semver: Nombre-Linaje.Versión[-Variante] (Obilan-1.0 → Obilan-1.1 → Obilan-1.0-LR). Antenas con nomenclatura formal (IC-S-U3H-1).',
        ] },
        { t: 'Flota', l: [
          'Tempus-1.0: cohete de 532 t, Δv de 7.923 m/s.', 'Obilan-1.0 y 1.1: orbitador, Δv de 8.694 y 8.422 m/s.',
          'Test-Connect-1.0: destruida en la reentrada a 4.400 m/s (CRO-001). La 2.0 sobrevive a 3.800 m/s (CRO-002).', 'Pulsor-1.0 y 2.0, Polaris-1.0.',
        ] },
        { t: 'Las eras', p: ['Fundacional → Orbital → Tripulada → Lunar → Interplanetaria → Colonial → Profunda. Ahora mismo, la Fundacional.'] },
      ],
    },
    satelites: [
      { id: 'pulsor', nombre: 'Pulsor', modelo: () => sat.satelite({ escala: 0.45 }), orbita: { a: 3.0, e: 0.02, i: 1.1, periodo: 18 },
        info: { entrada: 'Satélite del programa OrbiNet. Versiones 1.0 y 2.0.', secciones: [{ p: ['OrbiNet es la red de satélites propia de la agencia, montada en capas.'] }] } },
      { id: 'polaris', nombre: 'Polaris', modelo: () => sat.satelite({ escala: 0.45 }), orbita: { a: 3.38, e: 0.02, i: Math.PI / 2, periodo: 22, fase: 3 },
        info: { entrada: 'Satélite del programa OrbiNet. Versión 1.0.', secciones: [{ p: ['La segunda capa de OrbiNet.'] }] } },
    ],
  },
  {
    id: 'mp3', mira: true, nombre: 'Reproductor MP3', modelo: () => consola.crear(),
    orbita: { a: 62.3, e: 0.05, i: 0.06, nodo: 4.0, peri: 2.2 },
    estado: 'En marcha · v1', tipo: 'Hardware', tec: 'ESP32 · OLED · impresión 3D', tam: 'M',
    info: {
      entrada: 'Un reproductor MP3 tipo llavero con forma de mini consola portátil, que está fabricando como regalo.',
      datos: [['Placa', 'ESP32 WROOM-32'], ['Pantalla', 'OLED de 1,3" por I2C'], ['Carcasa', 'Impresa en 3D'], ['Audio', 'Jack y Bluetooth'], ['Canciones', 'microSD, cargadas por WiFi']],
      secciones: [
        { t: 'Qué lleva', l: [
          'La parte del MP3 la programa él.', 'Minijuegos: solitario y juegos de cartas con los sprites montados por capas (fondo + palo + número en vez de 52 imágenes), un runner, plataformas de unos 10 niveles y hundir la flota.',
          'Varios estilos de menú, una mascota escuchando en la pantalla de música y su logo al arrancar.',
        ] },
        { t: 'Estado', p: ['v1 con 7 juegos. Falta probarlo en el ESP32.'] },
      ],
    },
  },
  {
    id: 'colony', nombre: 'Colony-Craft', modelo: () => colony.crear(),
    orbita: { a: 71.0, e: 0.04, i: -0.04, nodo: 5.0, peri: 0.9 },
    estado: 'En diseño · fase 0', tipo: 'Juego', tec: 'Python → Lua → LÖVE', tam: 'M',
    info: {
      entrada: 'Un simulador 2D de empresa espacial: se siente sólido como SFS, se planifica como KSP y en su versión completa se convierte en un sandbox de gestión.',
      datos: [['Fase', '0: diseño. Sin código aún'], ['Regla', 'Diseña para el futuro, no implementes el futuro'], ['Siempre', '2D. Nada de Unity']],
      secciones: [
        { t: 'Arquitectura decidida', l: [
          'Coordenadas jerárquicas relativas al cuerpo padre: evita el "Kraken" de precisión de KSP sin origen flotante.',
          'Esferas de influencia por la fórmula de Laplace, patched conics y re-parenting al cruzar una SOI.',
          'La nave es una lista de objetos Pieza: un sólido rígido con la masa agregada.',
          'Velocity Verlet para el corte vertical; órbitas keplerianas on-rails más adelante.',
        ] },
        { t: 'Plan', p: ['Fase 0 de diseño → fase 1, física en Python con TDD (pytest + matplotlib) → fase 2, a Lua con busted → fase 3, LÖVE2D. El primer test: la energía se conserva al cruzar una SOI.'] },
        { t: 'Diseño (noviembre de 2026)', p: ['Cohetes técnicos (TWR, Max Q, Isp, staging, cofia), cadencia de lanzamientos y ventanas, estaciones módulo a módulo, economía tipo SpaceX, una capa de I+D con banco de pruebas que estrecha la fiabilidad, registro automático estilo Cronolife, automatización de rutas y especialización de estaciones.'] },
        { t: 'Archivos', p: ['docs/vision.md, checklist.md (lista maestra con etiquetas de tiempo e impacto), futuro.md e inspiracion.md (investigación de KSP, SFS, Orbiter y Principia). Relacionado: Planetcraft, en Godot 4.6, con sprites de piezas de cohete y un planeta, sin lógica todavía.'] },
      ],
    },
    satelites: [
      // lo que el juego quiere ser: todavia son planos, porque esta en fase 0
      ...[
        ['cc-estaciones', 'Estaciones', 'orbital', 'Estaciones montadas módulo a módulo, y más adelante especializadas.'],
        ['cc-colonias', 'Colonias', 'colonial', 'En su versión completa el juego se convierte en un sandbox de gestión con colonias, al estilo de Rimworld o Prison Architect.'],
        ['cc-lateral', 'Vista lateral', 'lateral', 'La otra forma de llevar las colonias: una vista lateral tipo The Blockheads u Oxygen Not Included.'],
        ['cc-pruebas', 'Banco de pruebas', 'interplanetaria', 'Una capa de I+D con banco de pruebas que va estrechando la fiabilidad de las piezas.'],
        ['cc-rutas', 'Rutas automáticas', 'profunda', 'Automatización de rutas, con cadencia de lanzamientos y ventanas.'],
      ].map(([id, nombre, forma, texto], k) => ({
        id, nombre, modelo: () => sat.fase(forma),
        orbita: { a: 4.4 + k * 1.15, e: 0.03, i: (k % 2 ? 1 : -1) * (0.15 + k * 0.07), periodo: 38 + k * 12, fase: k * 1.25 },
        info: { entrada: texto, secciones: [{ p: ['Todavía es un plano: Colony-Craft está en fase 0, de diseño, y esto llegará por fases.'] }] },
      })),
      { id: 'colony-enlace', nombre: 'Enlace con Cronolife', modelo: () => sat.repetidor(), orbita: { a: 3.25, e: 0.02, i: 0.25, periodo: 30 }, enlace: 'cronolife',
        info: { entrada: 'Colony-Craft hereda de Cronolife la idea del registro: el diseño prevé un registro automático de misiones al estilo de la agencia.', secciones: [{ p: ['Por eso este satélite apunta siempre a Cronolife y le va mandando datos.'] }] } },
    ],
  },
  {
    id: 'argos', mira: true, nombre: 'ARGOS λ', modelo: () => argos.crear(),
    orbita: { a: 80.6, e: 0.05, i: 0.05, nodo: 5.8, peri: 3.0 },
    estado: 'En diseño', tipo: 'Hardware y visión', tec: 'Raspberry Pi · visión', tam: 'M',
    info: {
      entrada: 'Una cámara inteligente para su hormiguero de Camponotus barbaricus: grabar, detectar momentos interesantes, distinguir hormigas sin marcarlas y vigilar la salud de la colonia.',
      datos: [['Placa', 'Raspberry Pi 3B+'], ['Cámara', 'NoIR, con film rojo en el nido'], ['Además', 'Cámara cenital del forrajeo'], ['Directo', 'Privado, en web o app propia']],
      secciones: [
        { t: 'Hacia dónde va', p: ['Se está convirtiendo en una guía pública modular: varios tipos de hormiguero, especies soportadas y cómo entrenar nuevas.'] },
        { t: 'La libreta', p: ['Una libreta tipo sketchbook con láminas técnicas isométricas. Inspiró el estilo de cuaderno de ingeniero. El plan avanza por hitos cortos.'] },
      ],
    },
    satelites: [
      { id: 'argos-cam', nombre: 'Cámara NoIR', modelo: () => sat.picam(), orbita: { a: 3.25, e: 0.03, i: 0.5, periodo: 28 },
        info: { entrada: 'Raspberry Pi 3B+ con la cámara NoIR, la que no lleva filtro de infrarrojos.', secciones: [{ p: ['El nido lleva film rojo y hay otra cámara cenital para el forrajeo.'] }] } },
    ],
  },
  {
    id: 'rubik', nombre: 'Cubo de Rubik', modelo: () => rubik.crear(),
    orbita: { a: 90.3, e: 0.04, i: -0.06, nodo: 0.9, peri: 4.1 },
    estado: 'En marcha', tipo: 'Programa y cubos', tec: 'Python puro', tam: 'S',
    info: {
      entrada: 'Un cubo de Rubik en la terminal, en Python sin librerías externas, y alrededor todo lo que tiene que ver con cubos: el resolvedor, el cubo a ciegas, el 6×6 y el mosaico.',
      datos: [['Código', '721 líneas'], ['Tamaños', 'De 1 a 10 capas'], ['Registro', 'resoluciones.jsonl']],
      secciones: [
        { t: 'Cómo funciona', l: [
          'Cada pegatina tiene posición 3D y normal. Un giro rota posiciones y normales de las capas afectadas (girar_posicion, girar_normal, girar_capas), así vale para cualquier N.',
          'Notación completa: caras, primas y dobles, rotaciones x, y, z, capas centrales M, E, S, giros anchos (r, Rw, 3Rw) y capas internas (2R).',
          '21 PLL más sune, antisune, sexy y sledge, con análisis de ciclos del algoritmo y vista previa.',
          'Sin cronómetro a propósito: cuenta giros y mensajes y guarda el récord de giros. Cada resolución va a resoluciones.jsonl con fecha, tamaño, giros, mezcla y lo que escribiste.',
        ] },
        { t: 'El resolvedor', p: ['La segunda parte, en marcha: un resolvedor propio por fases (cruz, F2L, cruz superior, OLL reducida y PLL) que detecta qué estructura está formada si algo se rompe. El 3×3 grande de aquí se mezcla y se deshace capa a capa.'] },
        { t: 'Fuera de la pantalla', l: ['Resuelve a ciegas con un cubo de Lego raspado para resolverlo al tacto: es el cubo gris con las pegatinas en relieve.', 'A una mano, Square-1, Ghost y 6×6.'] },
        { t: 'El mosaico', p: ['Una idea: un dibujo de ~1 × 1 m hecho con mini cubos de 3×3. Está buscando proveedor barato al por mayor. El de aquí dibuja el logo del taller.'] },
        { t: 'Planos para descargar', p: [H('planos o archivos del cubo para que la gente se los descargue')] },
      ],
    },
  },
  {
    id: 'pentominos', mira: true, oculto: true, nombre: 'Pentóminos', modelo: () => pentominos.crear(),
    orbita: { a: 106.4, e: 0.03, i: 0.04, nodo: 2.0, peri: 1.0, fase: 3.6 },
    estado: 'Hecho', tipo: 'Puzle de madera', tec: 'Madera', tam: 'S',
    info: {
      entrada: 'En un pueblo con muchos puzles de madera vio un tablero que había que rellenar entero con pentóminos sin que sobrara ningún hueco. Investigó a fondo los pentóminos y los tetróminos, y acabó haciéndose el suyo.',
      datos: [['Piezas', 'Listones de madera clara cuadrados, lijados hasta quedar redondeados'], ['Caja', 'De madera: un cajón que se desliza dentro de otro'], ['Extra', 'Un librito hecho de papel']],
      secciones: [
        { t: 'Las figuras', figuras: true },
        { t: 'El tablero', p: ['Las soluciones de estos tableros ya están todas calculadas y publicadas. El de aquí es un 6×10 de ilustración.', H('qué tablero era el tuyo, de dónde salió el puzle y fotos de la caja')] },
      ],
    },
  },
  {
    id: 'origenes', nombre: 'Orígenes', modelo: () => origenes.crear(),
    orbita: { a: 108.6, e: 0.02, i: -0.03, nodo: 0.2, peri: 2.6, fase: 0.8 },
    estado: 'Historia', tipo: 'Infancia y proyectos perdidos', tec: '—', tam: 'XS',
    info: {
      entrada: 'El cinturón de asteroides: lo que hizo de pequeño y lo que se perdió por el camino.',
      secciones: [
        { t: 'Perspectiva.py', p: ['Dibujaba la perspectiva de un objeto a partir de sus esquinas, la línea de tierra y el horizonte, cortando rectas: mates y dibujo técnico. Se perdió.'] },
        { t: 'Papel y engranajes', p: ['En 1º de la ESO arreglaba los Típex de clase a cambio del engranaje y hacía peonzas. En 2º, una estructura de churros de papel sin pegamento que aguantaba a una persona. El proyecto se canceló en clase; él lo hizo igual.'] },
        { t: 'C y robótica', p: ['Un curso de verano de C y robótica con Lego en 2º de la ESO.'] },
        { t: 'Astronomía', p: ['Tres telescopios: el de la comunión, uno pagado con un verano de trabajo y uno de mesa rescatado de la basura. Y la foto de Andrómeda, que le costó varios días y muchas horas de capturas.'] },
      ],
    },
  },
  {
    id: 'alfil', nombre: 'ALFIL TCG', modelo: () => alfil.crear(),
    orbita: { a: 124.7, e: 0.06, i: 0.12, nodo: 3.6, peri: 5.0 },
    estado: 'En diseño · olvidado', tipo: 'Juego de cartas físico', tec: 'Diseño', tam: 'S',
    info: {
      entrada: 'Un juego de cartas coleccionables físico con la gente de Alfil. Él coordina al equipo.',
      secciones: [
        { t: 'Hecho', p: ['El dorso de las cartas y el reparto de rarezas.'] },
        { t: 'Falta', p: ['Las reglas, la maqueta de carta y la lista de cartas. La carta de aquí es provisional.'] },
      ],
    },
  },
  {
    id: 'coleccion', mira: true, oculto: true, nombre: 'Colección One Piece', modelo: () => cofre.crear(),
    orbita: { a: 135.4, e: 0.05, i: -0.08, nodo: 1.7, peri: 0.5 },
    estado: 'Personal', tipo: 'Colección', tec: '—', tam: 'XS',
    info: { entrada: 'El cofre de la colección.', secciones: [{ p: [H('qué hay en la colección, desde cuándo y fotos')] }] },
  },
  // cometas: orbitas muy excentricas, lo personal
  {
    id: 'zhaghirov', nombre: "Zh'aghirov", modelo: () => cometas.crearZhaghirov(), cometa: true,
    orbita: { a: 81.7, e: 0.7, i: 0.42, nodo: 1.0, peri: 2.4, fase: 2.6 },
    estado: 'Retirado (más o menos)', tipo: 'Personaje de campaña de D&D', tec: 'Ent bonsai', tam: '—',
    info: {
      entrada: 'Zh\'aghirov Thun\'draxxis Vaal\'koreth: un ent bonsai de 5.135 años, ermitaño, ex-aventurero y adicto funcional al xilópalo.',
      datos: [['Alineamiento', 'Bueno / Neutral Caótico'], ['Edad', '5.135 años']],
      secciones: [
        { l: ['"Cada grano de arena fue una meditación, cada paso una eternidad."'] },
        { p: ['Nacido en Sylvannor con una mente demasiado rápida para su enclave, traicionado por los suyos a los 450 años antes de ser nombrado druida. En una cueva olvidada descubrió el legado prohibido de su tío Sh\'unaris y una pipa de xilópalo que cambiaría los siguientes cinco mil años. Desde entonces: guerras que no eran suyas, treinta años adorado como dios halfling, un demonio vencido a base de setas y un desierto cruzado sin droga durante siglo y medio. Cascarrabias, arrogante y más sabio de lo que jamás admitirá.'] },
        { p: [H('la historia completa, por capítulos (está en la web anterior)')] },
      ],
    },
  },
  {
    id: 'gafas', mira: true, oculto: true, nombre: 'Las Gafas', modelo: () => cometas.crearGafas(), cometa: true,
    orbita: { a: 88.1, e: 0.66, i: -0.3, nodo: 3.8, peri: 0.7, fase: 4.9 },
    estado: 'En curso', tipo: 'Fotos', tec: '—', tam: '—',
    info: {
      entrada: 'Un proyecto sin ninguna pretensión técnica: fotos con gente aleatoria, todos con las mismas gafas puestas. Desconocidos, amigos de amigos, gente en la calle. No tiene más explicación que esa.',
      secciones: [{ p: ['En la web anterior ponía que iban más de 500 fotos.', H('cuántas van ahora y las fotos')] }],
    },
  },
  {
    id: 'solitario', nombre: 'Solitario en terminal', modelo: () => cometas.crearSolitario(), cometa: true,
    orbita: { a: 66.6, e: 0.6, i: 0.22, nodo: 5.4, peri: 1.6, fase: 1.4 },
    estado: 'Cerrado', tipo: 'Juego', tec: 'Python', tam: 'S',
    info: {
      entrada: 'Su primer programa grande, en 1º de bachillerato, cuando solo sabía terminal y listas: descubrió que Python podía pintar los emojis de la baraja Unicode e hizo el solitario entero.',
      datos: [['Código', '105 líneas en GITHUB/solitario_terminal']],
      secciones: [{ p: ['Refactorizado con una clase Carta, mazo y descarte, fundaciones, columnas alternando color, solo Reyes en columna vacía y detección de victoria.'] }],
    },
  },
];

export const CUERPOS = TODOS.filter((c) => !c.oculto);

// figuras para el panel de los pentominos (y los tetrominos)
export const PENTOMINOS = {
  F: ['.##', '##.', '.#.'], I: ['#####'], L: ['####', '#...'], N: ['##..', '.###'], P: ['##', '##', '#.'], T: ['###', '.#.', '.#.'],
  U: ['#.#', '###'], V: ['#..', '#..', '###'], W: ['#..', '##.', '.##'], X: ['.#.', '###', '.#.'], Y: ['.#..', '####'], Z: ['##.', '.#.', '.##'],
};
export const TETROMINOS = { I: ['####'], O: ['##', '##'], T: ['###', '.#.'], L: ['###', '#..'], S: ['.##', '##.'] };
