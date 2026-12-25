/* Lee los viajes del HTML, escribe su mejor época y filtra por mes. */
(() => {
  const { meses } = window.DUCH_TOUR;
  const lista = new Intl.ListFormat('es', { type: 'conjunction' });
  const numero = new Intl.NumberFormat('es-PY', { useGrouping: 'always' });

  // [11,12,1,2,3] → "noviembre a marzo"; [3,4,5,10,11] → "marzo a mayo y octubre a noviembre"
  const enPalabras = (numeros) => {
    const hay = new Set(numeros);
    const antes = (m) => (m === 1 ? 12 : m - 1);
    const sigue = (m) => (m === 12 ? 1 : m + 1);
    const tramos = [];
    for (const inicio of numeros.filter((m) => !hay.has(antes(m)))) {
      let fin = inicio;
      while (hay.has(sigue(fin))) fin = sigue(fin);
      const union = sigue(inicio) === fin ? 'y' : 'a';
      tramos.push(inicio === fin ? meses[inicio - 1] : `${meses[inicio - 1]} ${union} ${meses[fin - 1]}`);
    }
    return tramos.length > 1 && tramos.some((t) => t.includes(' y ')) ? tramos.join(', ') : lista.format(tramos);
  };

  const viajes = [...document.querySelectorAll('.viaje')].map((nodo) => {
    const d = nodo.dataset;
    const cuando = d.meses.split(',').map(Number);
    return { nodo, id: d.id, nombre: d.nombre, km: numero.format(d.km), x: +d.x, y: +d.y, meses: cuando, epoca: enPalabras(cuando) };
  });
  window.DUCH_TOUR.viajes = viajes;
  for (const v of viajes) {
    const epoca = v.nodo.querySelector('.epoca');
    epoca.textContent = v.epoca[0].toUpperCase() + v.epoca.slice(1);
  }

  const barra = document.querySelector('.meses');
  const aviso = document.querySelector('.meses-aviso');
  const suave = window.matchMedia('(prefers-reduced-motion: no-preference)');

  const mostrar = (mes) => {
    for (const b of barra.children) b.setAttribute('aria-pressed', String(Number(b.value) === mes));
    const elegidos = viajes.filter((v) => !mes || v.meses.includes(mes));
    for (const v of viajes) v.nodo.hidden = !elegidos.includes(v);
    aviso.textContent = mes ? `En ${meses[mes - 1]} conviene ${lista.format(elegidos.map((v) => v.nombre))}.` : '';
  };
  const elegirMes = (mes) => {
    if (document.startViewTransition && suave.matches) document.startViewTransition(() => mostrar(mes));
    else mostrar(mes);
    if (mes) document.dispatchEvent(new CustomEvent('mes-elegido', { detail: mes }));
  };

  ['todo el año', ...meses].forEach((nombre, i) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.value = i;
    boton.textContent = nombre;
    boton.addEventListener('click', () => elegirMes(i));
    barra.append(boton);
  });
  viajes.forEach((v) => { v.nodo.style.viewTransitionName = `viaje-${v.id}`; });
  mostrar(0);
})();
