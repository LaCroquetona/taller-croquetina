// Entrada del catalogo: abre el explorador de codigo (el mismo del 3D).
// Sin JavaScript queda el boton de descargar el zip.
import { abrirCodigo } from './codigo.js';

for (const b of document.querySelectorAll('[data-codigo]')) {
  b.hidden = false;
  b.addEventListener('click', () => abrirCodigo({ id: b.dataset.codigo, nombre: b.dataset.nombre }, b.dataset.codigo));
}
