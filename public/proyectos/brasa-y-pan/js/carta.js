/* Portada según el hambre, carta y ventana para cambiar ingredientes. */
(() => {
  const B = window.BURGER;
  const $ = (s, r = document) => r.querySelector(s);
  const gs = (n) => 'Gs. ' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const buscar = (id) => B.hamburguesas.find((h) => h.id === id);
  const el = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  };
  const boton = (texto, clase, alHacerClic, etiqueta) => {
    const b = el('button', clase, texto);
    b.type = 'button';
    if (etiqueta) b.setAttribute('aria-label', etiqueta);
    b.addEventListener('click', alHacerClic);
    return b;
  };
  window.Carta = { gs, buscar, el, boton };

  /* ---------- Portada: ¿cuánta hambre tenés? ---------- */
  const fotoPortada = $('#foto-portada');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  // Todas a la misma escala: el pan mide siempre igual.
  function foto(img, h, chica) {
    const [ancho, alto, pan] = B.fotos[h.id];
    img.width = ancho;
    img.height = alto;
    img.style.setProperty('--r', (ancho / pan).toFixed(3));
    img.src = `${B.ruta || ''}img/platos/${h.id}${chica ? '-s' : ''}.webp`;
  }
  let elegida;
  function hambre(nivel, animar = true) {
    elegida = buscar(B.hambre[nivel]);
    document.documentElement.dataset.hambre = nivel + 1;
    foto(fotoPortada, elegida);
    if (animar && !quieto.matches) {
      fotoPortada.getAnimations().forEach((a) => a.cancel());
      fotoPortada.animate(
        [{ transform: 'scale(.9,.72)', opacity: 0.4 }, { transform: 'scale(.98,1.06)', opacity: 1, offset: 0.55 }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.3,.8,.4,1)' },
      );
    }
    $('#portada-nombre').textContent = elegida.nombre;
    $('#portada-precio').textContent = gs(elegida.precio);
    $('#portada-detalle').textContent = elegida.detalle;
  }
  document.querySelectorAll('input[name=hambre]').forEach((r) => {
    r.addEventListener('change', () => hambre(Number(r.value)));
  });
  hambre(Number($('input[name=hambre]:checked').value), false);
  // Las otras tres se bajan después, para que el cambio sea inmediato.
  addEventListener('load', () => B.hambre.forEach((id) => { new Image().src = `${B.ruta || ''}img/platos/${id}.webp`; }));
  $('#portada-agregar').addEventListener('click', () => window.Pedido.agregar({ id: elegida.id, lleva: elegida.lleva, salsa: true }));
  $('#portada-cambiar').addEventListener('click', () => abrir(elegida));

  /* ---------- Hamburguesas ---------- */
  const mostrador = $('#mostrador');
  B.hamburguesas.forEach((h) => {
    const art = el('article', 'plato' + (h.armar ? ' plato-tuya' : ''));
    const marco = boton('', 'plato-foto', () => abrir(h), `Ver ${h.nombre} y cambiar ingredientes`);
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.className = 'plato-img';
    foto(img, h, true);
    marco.append(img);
    const texto = el('div', 'plato-texto');
    texto.append(el('h3', '', h.nombre), el('p', 'precio', (h.armar ? 'Desde ' : '') + gs(h.precio)), el('p', 'detalle', h.detalle));
    const acciones = el('div', 'acciones');
    if (h.armar) acciones.append(boton('Empezar a armar', 'btn', () => abrir(h)));
    else {
      acciones.append(
        boton('Agregar', 'btn', () => window.Pedido.agregar({ id: h.id, lleva: h.lleva, salsa: true }), `Agregar ${h.nombre} al pedido`),
        boton('Cambiar', 'btn-texto', () => abrir(h), `Cambiar ingredientes de ${h.nombre}`),
      );
    }
    texto.append(acciones);
    art.append(marco, texto);
    mostrador.append(art);
  });

  /* ---------- Acompañar y tomar ---------- */
  for (const grupo of ['acompanar', 'tomar']) {
    B[grupo].forEach((p) => {
      const art = el('article', 'extra');
      const img = new Image();
      img.src = `${B.ruta || ''}img/carta/${p.id}.webp`;
      img.alt = '';
      img.loading = 'lazy';
      const texto = el('div', 'extra-texto');
      texto.append(el('h4', '', p.nombre), el('p', 'detalle', p.detalle));
      const pie = el('div', 'acciones');
      pie.append(el('span', 'precio', gs(p.precio)), boton('Agregar', 'btn btn-chico', () => window.Pedido.agregar({ id: `${grupo}:${p.id}` }), `Agregar ${p.nombre} al pedido`));
      texto.append(pie);
      art.append(img, texto);
      $('#' + grupo).append(art);
    });
  }

  /* ---------- Por dentro: etiquetas a la altura de cada capa ---------- */
  const dentro = $('#pila-dentro');
  const receta = { carne: 1, cheddar: 1, pickles: 1, tomate: 1, lechuga: 1 };
  new IntersectionObserver((vistas, obs) => {
    if (!vistas[0].isIntersecting) return;
    window.Pila.dibujar(dentro, receta, { animar: false });
    obs.disconnect();
  }, { rootMargin: '900px 0px' }).observe(dentro);
  new IntersectionObserver((vistas, obs) => {
    if (!vistas[0].isIntersecting) return;
    $('#dentro').classList.add('abierta');
    obs.disconnect();
  }, { threshold: 0.35 }).observe($('.dentro-escena'));

  /* ---------- Ventana: cambiar ingredientes ---------- */
  const ventana = $('#armar');
  const pilaArmar = $('#pila-armar');
  let actual;
  let lleva;
  const precioDe = (h, cuenta) => h.precio + Object.entries(cuenta).reduce(
    (s, [id, n]) => s + Math.max(0, n - (h.lleva[id] || 0)) * (B.ingredientes[id].extra || 0), 0);
  window.Carta.precioDe = precioDe;

  function ajustarQueso() {
    // El queso va derretido sobre la carne: no puede haber más quesos que carnes.
    let lugar = lleva.carne || 0;
    for (const q of ['cheddar', 'suizo']) {
      lleva[q] = Math.min(lleva[q] || 0, lugar);
      lugar -= lleva[q];
    }
  }
  const topeDe = (id) => {
    const max = B.ingredientes[id].max;
    if (id === 'cheddar') return Math.min(max, (lleva.carne || 0) - (lleva.suizo || 0));
    if (id === 'suizo') return Math.min(max, (lleva.carne || 0) - (lleva.cheddar || 0));
    return max;
  };

  const filas = new Map();
  function filasPara(h) {
    const lista = $('#armar-lista');
    lista.replaceChildren();
    filas.clear();
    const ids = Object.keys(B.ingredientes).filter((id) => B.ingredientes[id].extra);
    const propios = ids.filter((id) => h.lleva[id]);
    const otros = ids.filter((id) => !h.lleva[id]);
    for (const [titulo, grupo] of [[h.armar ? 'Para empezar' : 'Lo que lleva', propios], ['Sumale', otros]]) {
      lista.append(el('h3', 'armar-grupo', titulo));
      const ul = el('ul');
      for (const id of grupo) {
        const { nombre, extra } = B.ingredientes[id];
        const li = el('li');
        const cant = el('output', 'cant');
        const cambiar = (d) => {
          lleva[id] = Math.max(0, Math.min(topeDe(id), (lleva[id] || 0) + d));
          ajustarQueso();
          pintar();
        };
        const menos = boton('−', 'paso', () => cambiar(-1), `Sacar ${nombre}`);
        const mas = boton('+', 'paso', () => cambiar(1), `Sumar ${nombre}`);
        const texto = el('span', 'armar-nombre', nombre);
        texto.append(el('small', '', `+ ${gs(extra)}${['cheddar', 'suizo'].includes(id) ? ', uno por carne' : ''}`));
        li.append(texto, menos, cant, mas);
        ul.append(li);
        filas.set(id, { cant, menos, mas, li });
      }
      lista.append(ul);
    }
  }
  function pintar(animar = true) {
    window.Pila.dibujar(pilaArmar, lleva, { animar });
    for (const [id, f] of filas) {
      const n = lleva[id] || 0;
      f.cant.textContent = n;
      f.li.classList.toggle('sin', !n && !!actual.lleva[id]);
      f.menos.setAttribute('aria-disabled', n === 0);
      f.mas.setAttribute('aria-disabled', n >= topeDe(id));
    }
    $('#armar-precio').textContent = gs(precioDe(actual, lleva));
  }
  function abrir(h) {
    actual = h;
    lleva = { ...h.lleva };
    $('#armar-titulo').textContent = h.nombre;
    $('#armar-salsa').hidden = !h.salsa;
    $('#armar-salsa-nombre').textContent = h.salsa || '';
    $('#armar-con-salsa').checked = true;
    filasPara(h);
    pintar(false);
    ventana.showModal();
    $('.armar-panel').scrollTop = 0;
  }
  $('#armar-cerrar').addEventListener('click', () => ventana.close());
  ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); });
  $('#armar-agregar').addEventListener('click', () => {
    ventana.close();
    window.Pedido.agregar({ id: actual.id, lleva, salsa: !actual.salsa || $('#armar-con-salsa').checked });
  });
})();
