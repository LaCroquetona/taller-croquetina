// Orbitas de Kepler: elipse con su excentricidad, inclinacion y orientacion.
// El periodo sale de la tercera ley (T proporcional a a^1.5), asi lo de fuera
// va mas despacio y los cometas corren al pasar cerca del sol.
import * as THREE from 'three';

const DOS_PI = Math.PI * 2;

export class Orbita {
  // a: semieje mayor · e: excentricidad · i: inclinacion (rad)
  // nodo: longitud del nodo · peri: argumento del periapsis · fase: anomalia media inicial
  // periodo en segundos; si falta, sale de k * a^1.5
  constructor({ a, e = 0, i = 0, nodo = 0, peri = 0, fase = 0, periodo, k = 2.2, sentido = 1 }) {
    this.a = a; this.e = e; this.fase = fase; this.sentido = sentido;
    this.periodo = periodo || k * Math.pow(a, 1.5);
    this.rot = new THREE.Matrix4()
      .makeRotationY(nodo)
      .multiply(new THREE.Matrix4().makeRotationX(i))
      .multiply(new THREE.Matrix4().makeRotationY(peri));
  }

  // anomalia excentrica por Newton
  excentrica(M) {
    let E = this.e < 0.8 ? M : Math.PI;
    for (let n = 0; n < 8; n++) E -= (E - this.e * Math.sin(E) - M) / (1 - this.e * Math.cos(E));
    return E;
  }

  enPlano(E, out) {
    const x = this.a * (Math.cos(E) - this.e);
    const z = this.a * Math.sqrt(1 - this.e * this.e) * Math.sin(E);
    return out.set(x, 0, -z).applyMatrix4(this.rot);
  }

  posicion(t, out = new THREE.Vector3()) {
    const M = this.fase + this.sentido * DOS_PI * t / this.periodo;
    return this.enPlano(this.excentrica(((M % DOS_PI) + DOS_PI) % DOS_PI), out);
  }

  // linea de la orbita (en el marco del padre)
  linea(puntos = 256) {
    const pos = new Float32Array(puntos * 3), v = new THREE.Vector3();
    for (let n = 0; n < puntos; n++) {
      this.enPlano((n / puntos) * DOS_PI, v);
      pos.set([v.x, v.y, v.z], n * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }
}
