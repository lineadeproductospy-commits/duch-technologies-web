/* Cabecera y portada. Portada: un hilo por destino, desde Asunción (el centro) hasta su lugar real en el mapa. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const { viajes } = window.DUCH_TOUR;
  const lienzo = document.querySelector('.hilos');
  const lectura = document.querySelector('.lectura');
  const rutas = document.querySelector('.rutas');

  const crear = (tipo, atributos, padre) => {
    const nodo = document.createElementNS(NS, tipo);
    for (const [k, v] of Object.entries(atributos)) nodo.setAttribute(k, v);
    padre.append(nodo);
    return nodo;
  };

  const porDistancia = [...viajes].sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y));
  const numero = new Intl.NumberFormat('es-PY', { useGrouping: 'always' });
  const conMovimiento = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let actual;
  let cuenta;

  // La cifra sube mientras el hilo avanza: las dos cosas cuentan la misma distancia.
  const contar = (nodo, total) => {
    cancelAnimationFrame(cuenta);
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min((ahora - inicio) / 800, 1);
      nodo.textContent = numero.format(Math.round(total * (1 - (1 - t) ** 4)));
      if (t < 1) cuenta = requestAnimationFrame(paso);
    };
    cuenta = requestAnimationFrame(paso);
  };

  const elegir = (viaje) => {
    if (viaje === actual) return;
    for (const v of porDistancia) {
      v.hilo.classList.toggle('activo', v === viaje);
      v.boton.setAttribute('aria-pressed', String(v === viaje));
    }
    lienzo.append(viaje.hilo); // el hilo activo queda por encima
    // El lector de pantalla recibe la cifra final; la que se anima es solo visual.
    lectura.innerHTML = `<b aria-hidden="true"><i>${viaje.km}</i> km</b><span class="oculto">${viaje.km} km</span> hasta ${viaje.nombre}. Mejor época: ${viaje.epoca}.`;
    if (actual && conMovimiento.matches) {
      lienzo.classList.add('en-uso');
      contar(lectura.querySelector('i'), Number(viaje.nodo.dataset.km));
    }
    actual = viaje;
  };

  porDistancia.forEach((v, i) => {
    v.hilo = crear('g', { class: 'hilo-ruta', style: `--i:${i}` }, lienzo);
    crear('line', { x1: 0, y1: 0, x2: v.x, y2: v.y, pathLength: 1 }, v.hilo);
    crear('circle', { class: 'nudo', cx: v.x, cy: v.y, r: 7 }, v.hilo);

    v.boton = document.createElement('button');
    v.boton.type = 'button';
    v.boton.textContent = v.nombre;
    v.boton.addEventListener('click', () => elegir(v));
    v.boton.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && elegir(v));
    rutas.append(v.boton);
  });
  crear('circle', { class: 'centro', r: 6 }, lienzo);
  // El menú del celular se cierra al elegir una sección.
  const menu = document.getElementById('menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

  elegir(viajes.find((v) => v.id === 'kioto'));
})();
