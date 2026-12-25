/* Movimiento al bajar. Nunca toca el scroll: solo mira qué entra en pantalla y agrega clases.
   Los estilos están en css/movimiento.css. Sin JavaScript, el contenido se ve completo. */
(() => {
  const todos = (selector) => [...document.querySelectorAll(selector)];
  const raiz = document.documentElement;
  const conMovimiento = window.matchMedia('(prefers-reduced-motion: no-preference)');

  /* Sección actual en el menú */
  const enlaces = todos('.menu a');
  const secciones = new IntersectionObserver((entradas) => entradas.forEach(({ target, isIntersecting }) => {
    const enlace = enlaces.find((a) => a.hash === `#${target.id}`);
    if (enlace) enlace.toggleAttribute('aria-current', isIntersecting);
    if (enlace && isIntersecting) enlace.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50%' });
  todos('main section[id]').forEach((s) => secciones.observe(s));

  /* Cabecera: se guarda al bajar y vuelve al subir */
  const cabecera = document.querySelector('.cabecera');
  const menu = document.getElementById('menu');
  let antes = window.scrollY;
  let pendiente = false;
  const ubicarCabecera = () => {
    pendiente = false;
    const y = window.scrollY;
    if (menu.matches(':popover-open')) return;
    if (y < window.innerHeight * 0.8) cabecera.classList.remove('vuelve', 'guardada');
    else if (Math.abs(y - antes) > 6) {
      cabecera.classList.toggle('vuelve', y < antes);
      cabecera.classList.toggle('guardada', y > antes);
    }
    antes = y;
  };
  window.addEventListener('scroll', () => {
    if (!pendiente) requestAnimationFrame(ubicarCabecera);
    pendiente = true;
  }, { passive: true });

  /* La foto de la propuesta acompaña al día que se está leyendo */
  const foto = document.querySelector('.propuesta-foto');
  const dias = new IntersectionObserver((entradas) => entradas.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) foto.classList.toggle('en-la-calle', 'calle' in target.dataset);
  }), { rootMargin: '-50% 0px -49%' });
  todos('.hilo li').forEach((li) => dias.observe(li));
  foto.classList.add('en-la-calle');

  /* El color del botón se abre desde donde entra el puntero */
  todos('.boton').forEach((boton) => boton.addEventListener('pointerenter', (e) => {
    const caja = boton.getBoundingClientRect();
    boton.style.setProperty('--x', `${e.clientX - caja.left}px`);
    boton.style.setProperty('--y', `${e.clientY - caja.top}px`);
  }));

  if (!conMovimiento.matches) return;
  raiz.classList.add('mov');

  /* Títulos: aparecen renglón por renglón, según cómo se cortaron en esta pantalla */
  const partir = (titulo) => {
    const palabras = titulo.textContent.trim().split(/\s+/).map((texto) => {
      const span = document.createElement('span');
      span.className = 'palabra';
      span.textContent = texto;
      return span;
    });
    titulo.replaceChildren(...palabras.flatMap((p, i) => (i ? [' ', p] : [p])));
  };
  const numerarRenglones = (titulo) => {
    let renglon = -1;
    let alto = null;
    for (const p of titulo.children) {
      if (p.offsetTop !== alto) { alto = p.offsetTop; renglon += 1; }
      p.style.setProperty('--l', renglon);
    }
  };

  const revelar = new IntersectionObserver((entradas) => {
    // Lo que entra junto se escalona; lo que ya quedó arriba aparece sin esperar.
    const nuevos = entradas.filter((e) => e.isIntersecting || e.boundingClientRect.bottom < 0).map((e) => e.target);
    nuevos.forEach((nodo, i) => {
      if (nodo.matches('h2')) numerarRenglones(nodo);
      nodo.style.setProperty('--n', Math.min(i, 5));
      nodo.classList.add('visto');
      revelar.unobserve(nodo);
    });
  }, { rootMargin: '0px 0px -12%' });

  todos('main h2').forEach((titulo) => { partir(titulo); revelar.observe(titulo); });
  todos('.viajes-cabeza p, .meses button, .otro-lugar, .entrada, .hilo li, .cierre, .casa-texto > p, .casa dl > div, #formulario, .despues li')
    .forEach((nodo) => { nodo.classList.add('aparece'); revelar.observe(nodo); });
  const viajes = todos('.viaje');
  viajes.forEach((nodo) => revelar.observe(nodo));
  // Al filtrar por mes, los viajes ya no esperan al scroll.
  document.querySelector('.meses').addEventListener('click', () => viajes.forEach((nodo) => {
    nodo.classList.add('visto');
    revelar.unobserve(nodo);
  }), { capture: true });

  const sello = document.querySelector('.sello');
  const tejer = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    sello.classList.add('visto');
    setTimeout(() => sello.classList.add('terminado'), 2500);
    tejer.disconnect();
  }, { threshold: 0.35 });
  tejer.observe(sello);

  const puntillas = new IntersectionObserver((entradas) => entradas.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add('tejida');
    puntillas.unobserve(target);
  }), { rootMargin: '0px 0px -8%' });
  todos('.viajes, .propuesta, .casa, .carta, .pie').forEach((s) => { s.classList.add('puntea'); puntillas.observe(s); });
})();
