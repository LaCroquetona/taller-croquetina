// Catalogo del sistema: cada cuerpo, su orbita y su modelo. Lo que se cuenta
// de cada uno esta en contenido/<id>.md y se descarga al abrirlo.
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

export const SOL = {
  id: 'sobre-mi', nombre: 'Javier Meneses Perez', modelo: () => sol.crear(),
  estado: 'Estudiante de DAM',
};

// oculto: true deja el cuerpo fuera de la web sin borrar su modelo
const TODOS = [
  {
    id: 'olp', mira: true, nombre: 'One Last Pack', modelo: () => olp.crear(),
    orbita: { a: 22.6, e: 0.03, i: 0.02, nodo: 0.4, peri: 0.3 },
    estado: 'En marcha · v0.11.3',
    satelites: [
      { id: 'olp-mercado', mira: true, nombre: 'Mercado', modelo: () => sat.mercado(), orbita: { a: 4.5, e: 0.05, i: 0.3, periodo: 34 } },
      { id: 'olp-bichos', mira: true, nombre: 'Bichos procedurales', modelo: () => sat.bichos(), orbita: { a: 5.75, e: 0.04, i: -0.25, periodo: 46, fase: 2 } },
      { id: 'olp-carta', nombre: 'Shader de carta', modelo: () => sat.cartaHolo(), orbita: { a: 3.5, e: 0.02, i: 0.6, periodo: 26, fase: 4 } },
      { id: 'olp-arnes', nombre: 'Arnés de pruebas', modelo: () => sat.luna({ semilla: 'arnes', radio: 0.42, color: '#b8b3a8', oscuro: '#6b6660' }), orbita: { a: 7.0, e: 0.08, i: 0.12, periodo: 60, fase: 1 } },
      { id: 'olp-bots', nombre: 'Bots de economía', modelo: () => sat.luna({ semilla: 'bots', radio: 0.34, color: '#c9b79c', oscuro: '#7a6a55' }), orbita: { a: 8.25, e: 0.1, i: -0.08, periodo: 75, fase: 3.5 } },
    ],
  },
  {
    id: 'bitlatro', nombre: 'Bitlatro', modelo: () => bitlatro.crear(),
    orbita: { a: 32.2, e: 0.05, i: -0.03, nodo: 1.2, peri: 2.0 },
    estado: 'Publicado · v0.5.1',
    satelites: [
      { id: 'bit-puntos', mira: true, nombre: 'Motor de puntuación', modelo: () => sat.puntuacion(), orbita: { a: 5.5, e: 0.04, i: 0.35, periodo: 40 } },
      { id: 'bit-ojo', nombre: 'Ojo de Dios', modelo: () => sat.ojo(), orbita: { a: 7.0, e: 0.06, i: -0.3, periodo: 55, fase: 2 } },
    ],
  },
  {
    id: 'croquetium', mira: true, nombre: 'Croquetium-16', modelo: () => croquetium.crear(),
    orbita: { a: 41.9, e: 0.04, i: 0.04, nodo: 2.3, peri: 1.1 },
    estado: 'CPU completa en simulación · siguiente: chips 74HC',
    satelites: [
      { id: 'cq-alu', nombre: 'ALU de 32 operaciones', modelo: () => sat.alu(), orbita: { a: 4.5, e: 0.03, i: 0.4, periodo: 38 } },
      { id: 'croquetos', mira: true, nombre: 'CroquetOS', modelo: () => sat.croquetos(), orbita: { a: 6.12, e: 0.05, i: -0.2, periodo: 52, fase: 2.5 },
        estado: 'Terminado · v1.0' },
    ],
  },
  {
    id: 'cronolife', mira: true, nombre: 'Cronolife', modelo: () => cronolife.crear(),
    orbita: { a: 52.7, e: 0.03, i: -0.05, nodo: 3.1, peri: 0.4 },
    estado: 'En marcha · era Fundacional',
    satelites: [
      { id: 'pulsor', nombre: 'Pulsor', modelo: () => sat.satelite({ escala: 0.45 }), orbita: { a: 3.0, e: 0.02, i: 1.1, periodo: 18 } },
      { id: 'polaris', nombre: 'Polaris', modelo: () => sat.satelite({ escala: 0.45 }), orbita: { a: 3.38, e: 0.02, i: Math.PI / 2, periodo: 22, fase: 3 } },
    ],
  },
  {
    id: 'mp3', mira: true, nombre: 'Reproductor MP3', modelo: () => consola.crear(),
    orbita: { a: 62.3, e: 0.05, i: 0.06, nodo: 4.0, peri: 2.2 },
    estado: 'En marcha · v1',
  },
  {
    id: 'colony', nombre: 'Colony-Craft', modelo: () => colony.crear(),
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
        id, nombre, modelo: () => sat.fase(forma),
        orbita: { a: 4.4 + k * 1.15, e: 0.03, i: (k % 2 ? 1 : -1) * (0.15 + k * 0.07), periodo: 38 + k * 12, fase: k * 1.25 },
      })),
      { id: 'colony-enlace', nombre: 'Enlace con Cronolife', modelo: () => sat.repetidor(), orbita: { a: 3.25, e: 0.02, i: 0.25, periodo: 30 }, enlace: 'cronolife' },
    ],
  },
  {
    id: 'argos', mira: true, nombre: 'ARGOS λ', modelo: () => argos.crear(),
    orbita: { a: 80.6, e: 0.05, i: 0.05, nodo: 5.8, peri: 3.0 },
    estado: 'En diseño',
    satelites: [
      { id: 'argos-cam', nombre: 'Cámara NoIR', modelo: () => sat.picam(), orbita: { a: 3.25, e: 0.03, i: 0.5, periodo: 28 } },
    ],
  },
  {
    id: 'rubik', nombre: 'Cubo de Rubik', modelo: () => rubik.crear(),
    orbita: { a: 90.3, e: 0.04, i: -0.06, nodo: 0.9, peri: 4.1 },
    estado: 'Programa terminado (v1.0) · resolvedor en marcha',
  },
  {
    id: 'pentominos', mira: true, oculto: true, nombre: 'Pentóminos', modelo: () => pentominos.crear(),
    orbita: { a: 106.4, e: 0.03, i: 0.04, nodo: 2.0, peri: 1.0, fase: 3.6 },
    estado: 'Hecho',
  },
  {
    id: 'origenes', nombre: 'Orígenes', modelo: () => origenes.crear(),
    orbita: { a: 108.6, e: 0.02, i: -0.03, nodo: 0.2, peri: 2.6, fase: 0.8 },
    estado: 'Historia',
  },
  {
    id: 'alfil', nombre: 'ALFIL TCG', modelo: () => alfil.crear(),
    orbita: { a: 124.7, e: 0.06, i: 0.12, nodo: 3.6, peri: 5.0 },
    estado: 'En diseño · parado',
  },
  {
    id: 'coleccion', mira: true, oculto: true, nombre: 'Colección One Piece', modelo: () => cofre.crear(),
    orbita: { a: 135.4, e: 0.05, i: -0.08, nodo: 1.7, peri: 0.5 },
    estado: 'Personal',
  },
  // cometas: orbitas muy excentricas, lo personal
  {
    id: 'zhaghirov', nombre: "Zh'aghirov", modelo: () => cometas.crearZhaghirov(), cometa: true,
    orbita: { a: 81.7, e: 0.7, i: 0.42, nodo: 1.0, peri: 2.4, fase: 2.6 },
    estado: 'Retirado (más o menos)',
  },
  {
    id: 'gafas', mira: true, oculto: true, nombre: 'Las Gafas', modelo: () => cometas.crearGafas(), cometa: true,
    orbita: { a: 88.1, e: 0.66, i: -0.3, nodo: 3.8, peri: 0.7, fase: 4.9 },
    estado: 'En curso',
  },
  {
    id: 'solitario', nombre: 'Solitario en terminal', modelo: () => cometas.crearSolitario(), cometa: true,
    orbita: { a: 66.6, e: 0.6, i: 0.22, nodo: 5.4, peri: 1.6, fase: 1.4 },
    estado: 'Terminado · v1.0',
  },
];

export const CUERPOS = TODOS.filter((c) => !c.oculto);
