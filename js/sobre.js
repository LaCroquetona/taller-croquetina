// La tarjeta NFC abre esta pagina: un sobre de One Last Pack (el mismo dibujo
// de 30x44 de src/sobre.lua, con los colores del Set 1) que se rasga
// deslizando el dedo por la linea de puntos. Sale la carta de Javier boca
// abajo, se da la vuelta y queda holografica: brilla al inclinar el movil.
(() => {
  const $ = (id) => document.getElementById(id);
  const sobre = $('sobre'), tapa = $('tapa'), cuerpo = $('cuerpo'), corte = $('corte');
  const carta = $('carta'), gira = $('cartaGira'), frente = carta.querySelector('.frente');
  const pie = $('pie'), pista = $('pista'), salidas = $('salidas'), botonAbrir = $('abrir');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ el dibujo
  const C = {
    negro: '#1a1c2c', morado: '#5d275d', rojo: '#b13e53', naranja: '#ef7d57',
    amarillo: '#ffcd75', blanco: '#f4f4f4', grisclaro: '#94b0c2',
  };
  const set1 = { base: C.rojo, rayas: C.naranja, borde: C.morado, letras: C.amarillo };
  // fuente de pixel 3x5 del taller
  const F = {
    T: '111010010010010', A: '010101111101101', L: '100100100100111', E: '111100110100111', R: '110101110101101',
  };
  const W = 30, H = 44, CORTE = 7;

  function pintarSobre() {
    const l = document.createElement('canvas');
    l.width = W; l.height = H;
    const c = l.getContext('2d');
    const px = (x, y, w = 1, h = 1) => c.fillRect(x, y, w, h);
    c.fillStyle = C.grisclaro;
    for (let x = 0; x < W; x++) {
      const diente = x % 2;
      px(x, diente, 1, 3 - diente);
      px(x, H - 3, 1, 3 - diente);
    }
    c.fillStyle = set1.base; px(0, 3, W, H - 6);
    c.fillStyle = set1.rayas;
    for (let y = 3; y <= H - 4; y++) for (let x = 0; x < W; x++) if ((x + y) % 8 < 2) px(x, y);
    c.fillStyle = set1.borde; px(0, 3, 1, H - 6); px(W - 1, 3, 1, H - 6);
    // banda negra con el rombo
    c.fillStyle = C.negro; px(0, 13, W, 15);
    const cx = W / 2, cy = 20;
    for (let y = 13; y < 28; y++) for (let x = 0; x < W; x++) {
      const d = Math.abs(x + 0.5 - cx) + Math.abs(y + 0.5 - cy);
      if (d <= 6) { c.fillStyle = d <= 3 ? set1.base : set1.letras; px(x, y); }
    }
    // banda del nombre
    c.fillStyle = C.negro; px(0, 31, W, 7);
    const texto = 'TALLER', ancho = texto.length * 4 - 1;
    let tx = Math.floor((W - ancho) / 2);
    c.fillStyle = set1.letras;
    for (const ch of texto) {
      const g = F[ch];
      for (let i = 0; i < 15; i++) if (g[i] === '1') px(tx + (i % 3), 32 + Math.floor(i / 3));
      tx += 4;
    }
    // la linea de puntos por donde se rasga
    c.fillStyle = C.blanco;
    for (let x = 1; x <= W - 2; x += 2) px(x, CORTE);

    tapa.getContext('2d').drawImage(l, 0, 0, W, CORTE, 0, 0, W, CORTE);
    cuerpo.getContext('2d').drawImage(l, 0, CORTE, W, H - CORTE, 0, 0, W, H - CORTE);
  }
  pintarSobre();

  // ------------------------------------------------------------ chispas
  const lienzo = $('chispas'), cc = lienzo.getContext('2d');
  let chispas = [], animando = false;
  function medir() {
    const r = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = innerWidth * r; lienzo.height = innerHeight * r;
    cc.setTransform(r, 0, 0, r, 0, 0);
  }
  medir();
  addEventListener('resize', medir);
  const COLORES = [C.amarillo, C.naranja, C.blanco, '#73eff7', '#a7f070', '#c870e0'];
  function estallido(x, y, n, fuerza, ancho = 0) {
    if (quieto) return;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6;
      const v = fuerza * (0.4 + Math.random() * 0.8);
      chispas.push({
        x: x + (Math.random() - 0.5) * ancho, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        vida: 0, max: 0.6 + Math.random() * 0.6, t: 3 + Math.floor(Math.random() * 3),
        col: COLORES[Math.floor(Math.random() * COLORES.length)],
      });
    }
    if (!animando) { animando = true; requestAnimationFrame(pasoChispas); }
  }
  let tPrev = 0;
  function pasoChispas(ahora) {
    const dt = Math.min(0.05, tPrev ? (ahora - tPrev) / 1000 : 0.016);
    tPrev = ahora;
    cc.clearRect(0, 0, innerWidth, innerHeight);
    chispas = chispas.filter((p) => (p.vida += dt) < p.max);
    for (const p of chispas) {
      p.vy += 900 * dt; p.vx *= 0.985;
      p.x += p.vx * dt; p.y += p.vy * dt;
      cc.globalAlpha = 1 - p.vida / p.max;
      cc.fillStyle = p.col;
      cc.fillRect(Math.round(p.x), Math.round(p.y), p.t, p.t);
    }
    cc.globalAlpha = 1;
    if (chispas.length) requestAnimationFrame(pasoChispas);
    else { animando = false; tPrev = 0; cc.clearRect(0, 0, innerWidth, innerHeight); }
  }

  // ------------------------------------------------------------ rasgar
  let abierto = false, tirando = null;
  const rectSobre = () => sobre.getBoundingClientRect();

  function marcarProgreso(p, desdeDerecha) {
    corte.style.transformOrigin = desdeDerecha ? 'right' : 'left';
    corte.style.transform = `scaleX(${p})`;
    tapa.style.transform = `translateY(${-p * 5}px) rotate(${(desdeDerecha ? 1 : -1) * p * 5}deg)`;
    tapa.style.transformOrigin = desdeDerecha ? '0% 100%' : '100% 100%';
  }

  sobre.addEventListener('pointerdown', (e) => {
    if (abierto) return;
    tirando = { x0: e.clientX, y0: e.clientY, max: 0 };
    sobre.setPointerCapture(e.pointerId);
    sobre.classList.add('tira');
    corte.style.transition = tapa.style.transition = 'none';
  });
  sobre.addEventListener('pointermove', (e) => {
    if (!tirando || abierto) return;
    const dx = e.clientX - tirando.x0;
    const p = Math.min(1, Math.abs(dx) / (rectSobre().width * 0.7));
    tirando.max = Math.max(tirando.max, Math.abs(dx));
    marcarProgreso(p, dx < 0);
    if (p >= 1) abrir();
  });
  const soltar = () => {
    if (!tirando || abierto) return;
    const toque = tirando.max < 8;
    tirando = null;
    sobre.classList.remove('tira');
    // si no llego al final, la tira vuelve a su sitio
    corte.style.transition = tapa.style.transition = 'transform 240ms cubic-bezier(0.23, 1, 0.32, 1)';
    marcarProgreso(0, false);
    if (toque) avisar();
  };
  sobre.addEventListener('pointerup', soltar);
  sobre.addEventListener('pointercancel', soltar);
  botonAbrir.addEventListener('click', () => abrir());

  function avisar() {
    if (quieto) return;
    sobre.classList.remove('avisa');
    void sobre.offsetWidth;
    sobre.classList.add('avisa');
    pista.animate([{ color: '#ffcd75' }, { color: '' }], { duration: 900, easing: 'ease-out' });
  }

  // ------------------------------------------------------------ abrir
  function pedirGiroscopio() {
    // en iPhone el giroscopio pide permiso, y solo se puede pedir dentro de un gesto
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then((r) => { if (r === 'granted') escucharGiro(); }).catch(() => {});
    } else if (D) escucharGiro();
  }

  function abrir() {
    if (abierto) return;
    abierto = true;
    tirando = null;
    pedirGiroscopio();
    pie.hidden = true;
    carta.style.visibility = 'visible';
    carta.removeAttribute('aria-hidden');
    const r = rectSobre();
    const yCorte = r.top + r.height * CORTE / 44;

    if (quieto) {
      sobre.style.display = 'none';
      carta.style.transform = 'translateY(-3%) scale(1.04)';
      gira.style.transform = 'rotateY(0deg)';
      terminar();
      return;
    }

    estallido(r.left + r.width / 2, yCorte, 46, 520, r.width);
    corte.style.transition = 'none';
    corte.style.transform = 'scaleX(1)';
    corte.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    // la tira sale despedida
    tapa.animate([
      { transform: getComputedStyle(tapa).transform === 'none' ? 'none' : getComputedStyle(tapa).transform, opacity: 1 },
      { transform: 'translate(45%, -260%) rotate(32deg)', opacity: 0 },
    ], { duration: 560, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
    // la carta asoma por arriba, boca abajo
    const sube = carta.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-58%)' },
    ], { duration: 520, delay: 140, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
    // el resto del sobre cae
    cuerpo.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translateY(115vh) rotate(7deg)', opacity: 1 },
    ], { duration: 640, delay: 520, easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' });

    sube.finished.then(() => {
      // la carta baja al centro y se da la vuelta
      const pos = carta.animate([
        { transform: 'translateY(-58%)' },
        { transform: 'translateY(-3%) scale(1.04)' },
      ], { duration: 780, delay: 120, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)', fill: 'forwards' });
      const vuelta = gira.animate([
        { transform: 'rotateY(180deg) rotateX(0deg)' },
        { transform: 'rotateY(90deg) rotateX(8deg)', offset: 0.45 },
        { transform: 'rotateY(0deg) rotateX(0deg)' },
      ], { duration: 780, delay: 120, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)', fill: 'forwards' });
      Promise.all([pos.finished, vuelta.finished]).then(() => {
        carta.style.transform = 'translateY(-3%) scale(1.04)';
        gira.style.transform = 'rotateY(0deg)';
        pos.cancel(); vuelta.cancel();
        sobre.style.display = 'none';
        const rc = carta.getBoundingClientRect();
        estallido(rc.left + rc.width / 2, rc.top + rc.height * 0.55, 60, 640, rc.width * 0.8);
        frente.animate([
          { boxShadow: 'inset 0 0 0 1cqw #ef7d57, 0 0 0 0 rgba(255,205,117,0.9)' },
          { boxShadow: 'inset 0 0 0 1cqw #ef7d57, 0 0 60px 24px rgba(255,205,117,0)' },
        ], { duration: 700, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        terminar();
      });
    });
  }

  // #abierto: entra con el sobre ya abierto (para volver a ver la carta)
  if (location.hash === '#abierto') addEventListener('load', () => setTimeout(abrir, 300));

  function terminar() {
    salidas.hidden = false;
    inclinar();
  }

  // ------------------------------------------------------------ holo
  // objetivo de inclinacion entre -1 y 1; viene del dedo/raton o del giroscopio
  const obj = { x: 0, y: 0, activo: 0 }, act = { x: 0, y: 0 };
  let giroBase = null, ultimoGiro = 0;
  function escucharGiro() {
    addEventListener('deviceorientation', (e) => {
      if (e.beta == null || e.gamma == null) return;
      if (!giroBase) giroBase = { b: e.beta, g: e.gamma };
      obj.x = Math.max(-1, Math.min(1, (e.gamma - giroBase.g) / 22));
      obj.y = Math.max(-1, Math.min(1, (e.beta - giroBase.b) / 22));
      ultimoGiro = performance.now();
    });
  }
  addEventListener('pointermove', (e) => {
    if (!abierto || performance.now() - ultimoGiro < 1500) return;
    const rc = carta.getBoundingClientRect();
    obj.x = Math.max(-1, Math.min(1, (e.clientX - (rc.left + rc.width / 2)) / (rc.width * 0.7)));
    obj.y = Math.max(-1, Math.min(1, (e.clientY - (rc.top + rc.height / 2)) / (rc.height * 0.7)));
    obj.activo = performance.now();
  });

  function inclinar() {
    let t0 = performance.now();
    const paso = (ahora) => {
      const dt = Math.min(0.05, (ahora - t0) / 1000); t0 = ahora;
      // sin nadie moviendola, la carta se mece sola para que se vea el brillo
      const libre = performance.now() - Math.max(obj.activo, ultimoGiro) > 2500;
      const tx = libre && !quieto ? Math.sin(ahora / 1400) * 0.55 : obj.x;
      const ty = libre && !quieto ? Math.cos(ahora / 1900) * 0.35 : obj.y;
      const k = 1 - Math.exp(-dt * 8);
      act.x += (tx - act.x) * k; act.y += (ty - act.y) * k;
      const amp = quieto ? 4 : 16;
      gira.style.transform = `rotateY(${act.x * amp}deg) rotateX(${-act.y * amp * 0.8}deg)`;
      frente.style.setProperty('--mx', `${50 + act.x * 40}%`);
      frente.style.setProperty('--my', `${50 + act.y * 40}%`);
      frente.style.setProperty('--o', Math.min(1, Math.hypot(act.x, act.y)).toFixed(3));
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
})();
