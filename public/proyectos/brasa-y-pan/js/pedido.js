/* El pedido: se guarda en este navegador y sale como mensaje de WhatsApp. */
(() => {
  const B = window.BURGER;
  const { gs, buscar, el, boton, precioDe } = window.Carta;
  const $ = (s) => document.querySelector(s);
  const CLAVE = 'duch-burger-pedido';
  const TOPE = 20;

  /* ---------- Datos ---------- */
  const producto = (id) => {
    const [grupo, clave] = String(id).split(':');
    return clave ? (B[grupo === 'tomar' ? 'tomar' : 'acompanar']).find((p) => p.id === clave) : buscar(id);
  };
  const limpiar = (l) => {
    const p = producto(l && l.id);
    const cant = Math.min(TOPE, Math.floor(Number(l && l.cant)));
    if (!p || !(cant > 0)) return null;
    if (!p.lleva) return { id: l.id, cant };
    const lleva = {};
    for (const [id, i] of Object.entries(B.ingredientes)) {
      const n = Math.floor(Number(l.lleva && l.lleva[id])) || 0;
      if (i.extra && n > 0) lleva[id] = Math.min(i.max, n);
    }
    return { id: l.id, cant, lleva, salsa: l.salsa !== false };
  };
  let lineas = [];
  try { lineas = JSON.parse(localStorage.getItem(CLAVE) || '[]').map(limpiar).filter(Boolean); } catch { lineas = []; }

  const precio = (l) => (l.lleva ? precioDe(producto(l.id), l.lleva) : producto(l.id).precio);
  const total = () => lineas.reduce((s, l) => s + precio(l) * l.cant, 0);
  const cuantas = () => lineas.reduce((s, l) => s + l.cant, 0);
  const firma = (l) => JSON.stringify([l.id, l.salsa, l.lleva && Object.keys(B.ingredientes).map((i) => l.lleva[i] || 0)]);

  function cambios(l) {
    if (!l.lleva) return [];
    const h = producto(l.id);
    const lista = [];
    for (const [id, i] of Object.entries(B.ingredientes)) {
      const antes = h.lleva[id] || 0;
      const ahora = l.lleva[id] || 0;
      const nombre = i.nombre.toLowerCase();
      if (h.armar) { if (ahora) lista.push(ahora > 1 ? `${ahora} × ${nombre}` : nombre); }
      else if (antes && !ahora) lista.push(`sin ${nombre}`);
      else if (ahora < antes) lista.push(`${nombre}: ${ahora} en vez de ${antes}`);
      else if (ahora > antes) lista.push(`+ ${ahora - antes > 1 ? ahora - antes + ' × ' : ''}${nombre}`);
    }
    if (h.salsa && !l.salsa) lista.push(`sin ${h.salsa.toLowerCase()}`);
    return lista;
  }

  /* ---------- Horario (Paraguay es UTC-3 todo el año) ---------- */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const hora = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  function estado(ahora = new Date()) {
    const py = new Date(ahora.getTime() - 3 * 3600e3);
    const dia = py.getUTCDay();
    const min = py.getUTCHours() * 60 + py.getUTCMinutes();
    const hoy = B.horarios[dia];
    const ayer = B.horarios[(dia + 6) % 7];
    if (ayer && min + 1440 < ayer[1]) return { abierto: true, texto: `Abierto hasta las ${hora(ayer[1])}` };
    if (hoy && min >= hoy[0] && min < hoy[1]) return { abierto: true, texto: `Abierto hasta las ${hora(hoy[1])}` };
    for (let i = 0; i < 8; i++) {
      const h = B.horarios[(dia + i) % 7];
      if (!h || (i === 0 && min >= h[0])) continue;
      const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DIAS[(dia + i) % 7]}`;
      return { abierto: false, texto: `Cerrado. Abrimos ${cuando} a las ${hora(h[0])}` };
    }
    return { abierto: false, texto: 'Cerrado' };
  }
  function pintarEstado() {
    const e = estado();
    document.querySelectorAll('[data-estado]').forEach((n) => {
      n.textContent = e.texto;
      n.classList.toggle('abierto', e.abierto);
    });
    $('#aviso-cerrado').hidden = e.abierto;
  }

  /* ---------- Formulario ---------- */
  const form = $('#form-pedido');
  const enviar = $('#enviar');
  const valor = (n) => String(new FormData(form).get(n) || '').trim();
  const esDelivery = () => valor('entrega') === 'delivery';

  function mensaje() {
    const t = ['Hola, quiero hacer un pedido:', ''];
    for (const l of lineas) {
      t.push(`${l.cant} × ${producto(l.id).nombre} (${gs(precio(l) * l.cant)})`);
      const c = cambios(l);
      if (c.length) t.push(`   ${c.join(', ')}`);
    }
    t.push('', `Total: ${gs(total())}${esDelivery() ? ' + envío' : ''}`, '');
    t.push(`Nombre: ${valor('nombre')}`);
    t.push(esDelivery() ? `Delivery a: ${valor('direccion')}` : 'Paso a retirar');
    t.push(`Pago: ${valor('pago')}`);
    if (valor('nota')) t.push(`Nota: ${valor('nota')}`);
    if (!estado().abierto) t.push('', 'Sé que ahora está cerrado. Es para cuando abran.');
    return t.join('\n');
  }
  function preparar() {
    $('#campo-direccion').hidden = !esDelivery();
    $('#envio').hidden = !esDelivery();
    enviar.href = `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(mensaje())}`;
  }
  function revisar() {
    const faltan = [['nombre', valor('nombre').length < 2, 'Escribí tu nombre para saber de quién es el pedido.'],
      ['direccion', esDelivery() && valor('direccion').length < 5, 'Escribí la dirección para el delivery.']];
    let primero;
    for (const [id, falta, texto] of faltan) {
      const campo = $(`#p-${id}`);
      campo.setAttribute('aria-invalid', falta);
      $(`#error-${id}`).textContent = falta ? texto : '';
      if (falta && !primero) primero = campo;
    }
    if (primero) primero.focus();
    return !primero;
  }
  enviar.addEventListener('click', (e) => {
    preparar();
    if (!lineas.length || !revisar()) e.preventDefault();
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); enviar.click(); });
  form.addEventListener('input', (e) => {
    preparar();
    if (e.target.getAttribute('aria-invalid') === 'true') {
      e.target.setAttribute('aria-invalid', 'false');
      $(`#error-${e.target.name}`).textContent = '';
    }
  });

  /* ---------- Dibujo ---------- */
  function pintar() {
    const lista = $('#lineas');
    lista.replaceChildren(...lineas.map((l) => {
      const p = producto(l.id);
      const li = el('li');
      const texto = el('div', 'linea-texto');
      texto.append(el('strong', '', p.nombre));
      const c = cambios(l);
      if (c.length) texto.append(el('small', '', c.join(', ')));
      const pasos = el('div', 'pasos');
      const sumar = (d) => {
        l.cant = Math.min(TOPE, l.cant + d);
        lineas = lineas.filter((x) => x.cant > 0);
        const indice = [...lista.children].indexOf(li);
        guardar();
        const fila = lista.children[Math.min(indice, lista.children.length - 1)];
        (fila ? fila.querySelectorAll('button')[d > 0 ? 1 : 0] : $('#vacio a')).focus();
      };
      pasos.append(boton('−', 'paso', () => sumar(-1), `Sacar una ${p.nombre}`), el('span', 'cant', l.cant), boton('+', 'paso', () => sumar(1), `Sumar una ${p.nombre}`));
      li.append(texto, el('span', 'precio', gs(precio(l) * l.cant)), pasos);
      return li;
    }));
    const n = cuantas();
    $('#comanda').classList.toggle('vacia', !n);
    $('#vacio').hidden = !!n;
    $('#con-pedido').hidden = !n;
    $('#total').textContent = gs(total());
    $('#barra').hidden = !n;
    $('#barra-texto').textContent = `Ver pedido (${n})`;
    $('#barra-total').textContent = gs(total());
    $('#cabecera-pedido').textContent = n ? `Tu pedido (${n})` : 'Tu pedido';
    preparar();
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(lineas)); } catch { /* sin almacenamiento, el pedido dura lo que dure la página */ }
    pintar();
  }

  function agregar(nueva) {
    const l = limpiar({ ...nueva, cant: 1 });
    if (!l) return;
    const igual = lineas.find((x) => firma(x) === firma(l));
    if (igual) igual.cant = Math.min(TOPE, igual.cant + 1);
    else lineas.push(l);
    guardar();
    $('#aviso').textContent = '';
    requestAnimationFrame(() => { $('#aviso').textContent = `${producto(l.id).nombre} está en tu pedido`; });
    const aviso = $('#aviso');
    aviso.classList.add('visible');
    clearTimeout(agregar.reloj);
    agregar.reloj = setTimeout(() => aviso.classList.remove('visible'), 2200);
  }

  $('#vaciar').addEventListener('click', () => { lineas = []; guardar(); $('#vacio a').focus(); });

  // La barra de abajo no tapa la comanda cuando ya se está viendo.
  new IntersectionObserver(([v]) => $('#barra').classList.toggle('oculta', v.isIntersecting)).observe($('#pedido'));

  window.Pedido = { agregar, estado, mensaje };
  pintarEstado();
  setInterval(pintarEstado, 60000);
  pintar();
})();
