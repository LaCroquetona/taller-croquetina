// Catalogo del sistema: cada cuerpo, su orbita y su modelo. Lo que se cuenta
// de cada uno esta en contenido/<id>.md y se descarga al abrirlo.
// los modelos se importan solo cuando el motor los pide (al empezar, los
// planetas poco a poco; los satelites, al acercarse a su planeta). radio es el
// tamano del modelo, para elegirlo y encuadrarlo antes de que llegue.
const carga = (archivo, fn, ...args) => () => import(`../modelos/${archivo}`).then((m) => m[fn](...args));

export const SOL = {
  id: 'sobre-mi', radio: 3.6, nombre: 'Javier Meneses Perez', modelo: carga('sol.js', 'crear'),
  estado: 'Estudiante de DAM',
};

// oculto: true deja el cuerpo fuera de la web sin borrar su modelo
const TODOS = [
  {
    id: 'olp', radio: 1.9, mira: true, nombre: 'One Last Pack', modelo: carga('caja-olp.js', 'crear'),
    orbita: { a: 22.6, e: 0.03, i: 0.02, nodo: 0.4, peri: 0.3 },
    estado: 'En marcha · v0.11.3',
    satelites: [
      { id: 'olp-mercado', radio: 1.08, mira: true, nombre: 'Mercado', modelo: carga('satelites.js', 'mercado'), orbita: { a: 4.5, e: 0.05, i: 0.3, periodo: 34 } },
      { id: 'olp-bichos', radio: 1.08, mira: true, nombre: 'Bichos procedurales', modelo: carga('satelites.js', 'bichos'), orbita: { a: 5.75, e: 0.04, i: -0.25, periodo: 46, fase: 2 } },
      { id: 'olp-carta', radio: 0.6, nombre: 'Shader de carta', modelo: carga('satelites.js', 'cartaHolo'), orbita: { a: 3.5, e: 0.02, i: 0.6, periodo: 26, fase: 4 } },
      { id: 'olp-arnes', radio: 0.42, nombre: 'Arnés de pruebas', modelo: carga('satelites.js', 'luna', { semilla: 'arnes', radio: 0.42, color: '#b8b3a8', oscuro: '#6b6660' }), orbita: { a: 7.0, e: 0.08, i: 0.12, periodo: 60, fase: 1 } },
      { id: 'olp-bots', radio: 0.34, nombre: 'Bots de economía', modelo: carga('satelites.js', 'luna', { semilla: 'bots', radio: 0.34, color: '#c9b79c', oscuro: '#7a6a55' }), orbita: { a: 8.25, e: 0.1, i: -0.08, periodo: 75, fase: 3.5 } },
    ],
  },
  {
    id: 'bitlatro', radio: 2.2, nombre: 'Bitlatro', modelo: carga('bitlatro.js', 'crear'),
    orbita: { a: 32.2, e: 0.05, i: -0.03, nodo: 1.2, peri: 2.0 },
    estado: 'Publicado · v0.5.1',
    satelites: [
      { id: 'bit-puntos', radio: 1.08, mira: true, nombre: 'Motor de puntuación', modelo: carga('satelites.js', 'puntuacion'), orbita: { a: 5.5, e: 0.04, i: 0.35, periodo: 40 } },
      { id: 'bit-ojo', radio: 0.45, nombre: 'Ojo de Dios', modelo: carga('satelites.js', 'ojo'), orbita: { a: 7.0, e: 0.06, i: -0.3, periodo: 55, fase: 2 } },
    ],
  },
  {
    id: 'croquetium', radio: 2, mira: true, nombre: 'Croquetium-16', modelo: carga('croquetium.js', 'crear'),
    orbita: { a: 41.9, e: 0.04, i: 0.04, nodo: 2.3, peri: 1.1 },
    estado: 'CPU completa en simulación · siguiente: chips 74HC',
    satelites: [
      { id: 'cq-alu', radio: 0.8, nombre: 'ALU de 32 operaciones', modelo: carga('satelites.js', 'alu'), orbita: { a: 4.5, e: 0.03, i: 0.4, periodo: 38 } },
      { id: 'croquetos', radio: 0.99, mira: true, nombre: 'CroquetOS', modelo: carga('satelites.js', 'croquetos'), orbita: { a: 6.12, e: 0.05, i: -0.2, periodo: 52, fase: 2.5 },
        estado: 'Terminado · v1.0' },
    ],
  },
  {
    id: 'cronolife', radio: 1.3, mira: true, nombre: 'Cronolife', modelo: carga('cronolife.js', 'crear'),
    orbita: { a: 52.7, e: 0.03, i: -0.05, nodo: 3.1, peri: 0.4 },
    estado: 'En marcha · era Fundacional',
    satelites: [
      { id: 'pulsor', radio: 0.315, nombre: 'Pulsor', modelo: carga('satelites.js', 'satelite', { escala: 0.45 }), orbita: { a: 3.0, e: 0.02, i: 1.1, periodo: 18 } },
      { id: 'polaris', radio: 0.315, nombre: 'Polaris', modelo: carga('satelites.js', 'satelite', { escala: 0.45 }), orbita: { a: 3.38, e: 0.02, i: Math.PI / 2, periodo: 22, fase: 3 } },
    ],
  },
  {
    id: 'mp3', radio: 1.15, mira: true, nombre: 'Reproductor MP3', modelo: carga('consola.js', 'crear'),
    orbita: { a: 62.3, e: 0.05, i: 0.06, nodo: 4.0, peri: 2.2 },
    estado: 'En marcha · v1',
  },
  {
    id: 'colony', radio: 1.7, nombre: 'Colony-Craft', modelo: carga('colony.js', 'crear'),
    orbita: { a: 71.0, e: 0.04, i: -0.04, nodo: 5.0, peri: 0.9 },
    estado: 'En diseño · fase 0',
    satelites: [
      // lo que el juego quiere ser: todavia son planos, porque esta en fase 0
      ...[
        ['cc-estaciones', 'Estaciones', 'orbital'],
        ['cc-colonias', 'Colonias', 'colonial'],
        ['cc-lateral', 'Vista lateral', 'lateral'],
        ['cc-pruebas', 'Banco de pruebas', 'interplanetaria'],
        ['cc-rutas', 'Rutas automáticas', 'profunda'],
      ].map(([id, nombre, forma], k) => ({
        id, nombre, radio: 0.55, modelo: carga('satelites.js', 'fase', forma),
        orbita: { a: 4.4 + k * 1.15, e: 0.03, i: (k % 2 ? 1 : -1) * (0.15 + k * 0.07), periodo: 38 + k * 12, fase: k * 1.25 },
      })),
      { id: 'colony-enlace', radio: 0.63, nombre: 'Enlace con Cronolife', modelo: carga('satelites.js', 'repetidor'), orbita: { a: 3.25, e: 0.02, i: 0.25, periodo: 30 }, enlace: 'cronolife' },
    ],
  },
  {
    id: 'argos', radio: 1.43, mira: true, nombre: 'ARGOS λ', modelo: carga('argos.js', 'crear'),
    orbita: { a: 80.6, e: 0.05, i: 0.05, nodo: 5.8, peri: 3.0 },
    estado: 'En diseño',
    satelites: [
      { id: 'argos-cam', radio: 0.55, nombre: 'Cámara NoIR', modelo: carga('satelites.js', 'picam'), orbita: { a: 3.25, e: 0.03, i: 0.5, periodo: 28 } },
    ],
  },
  {
    id: 'rubik', radio: 3, nombre: 'Cubo de Rubik', modelo: carga('rubik.js', 'crear'),
    orbita: { a: 90.3, e: 0.04, i: -0.06, nodo: 0.9, peri: 4.1 },
    estado: 'Programa terminado (v1.0) · resolvedor en marcha',
  },
  {
    id: 'pentominos', radio: 1.7, mira: true, oculto: true, nombre: 'Pentóminos', modelo: carga('pentominos.js', 'crear'),
    orbita: { a: 106.4, e: 0.03, i: 0.04, nodo: 2.0, peri: 1.0, fase: 3.6 },
    estado: 'Hecho',
  },
  {
    id: 'origenes', radio: 2.2, nombre: 'Orígenes', modelo: carga('origenes.js', 'crear'),
    orbita: { a: 108.6, e: 0.02, i: -0.03, nodo: 0.2, peri: 2.6, fase: 0.8 },
    estado: 'Historia',
  },
  {
    id: 'alfil', radio: 1, nombre: 'ALFIL TCG', modelo: carga('alfil.js', 'crear'),
    orbita: { a: 124.7, e: 0.06, i: 0.12, nodo: 3.6, peri: 5.0 },
    estado: 'En diseño · parado',
  },
  {
    id: 'coleccion', radio: 1.3, mira: true, oculto: true, nombre: 'Colección One Piece', modelo: carga('cofre.js', 'crear'),
    orbita: { a: 135.4, e: 0.05, i: -0.08, nodo: 1.7, peri: 0.5 },
    estado: 'Personal',
  },
  // cometas: orbitas muy excentricas, lo personal
  {
    id: 'zhaghirov', radio: 1.04, nombre: "Zh'aghirov", modelo: carga('cometas.js', 'crearZhaghirov'), cometa: true,
    orbita: { a: 81.7, e: 0.7, i: 0.42, nodo: 1.0, peri: 2.4, fase: 2.6 },
    estado: 'Retirado (más o menos)',
  },
  {
    id: 'gafas', radio: 1, mira: true, oculto: true, nombre: 'Las Gafas', modelo: carga('cometas.js', 'crearGafas'), cometa: true,
    orbita: { a: 88.1, e: 0.66, i: -0.3, nodo: 3.8, peri: 0.7, fase: 4.9 },
    estado: 'En curso',
  },
  {
    id: 'solitario', radio: 0.96, nombre: 'Solitario en terminal', modelo: carga('cometas.js', 'crearSolitario'), cometa: true,
    orbita: { a: 66.6, e: 0.6, i: 0.22, nodo: 5.4, peri: 1.6, fase: 1.4 },
    estado: 'Terminado · v1.0',
  },
];

export const CUERPOS = TODOS.filter((c) => !c.oculto);
