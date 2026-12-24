{
  const D = window.BARBERIA, C = window.Calendario, $ = id => document.getElementById(id);
  const gs = n => 'Gs. ' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const durar = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
  const buscar = (lista, id) => lista.find(x => x.id === id);
  const BORRADOR = 'duch-barberia-turno';
  const estado = { corte: 'degradado', altura: 'medio', barba: 'perfilada', extras: [], barbero: 'cualquiera', dia: '', hora: '', paso: 0 };
  const PASOS = [['servicio', 'Servicio'], ['barbero', 'Barbero'], ['dia', 'Día'], ['hora', 'Hora'], ['datos', 'Datos']];

  /* ---------- Lo que se guarda mientras la pestaña está abierta ---------- */
  try {
    const g = JSON.parse(sessionStorage.getItem(BORRADOR)) || {};
    if (buscar(D.cortes, g.corte)) estado.corte = g.corte;
    if (buscar(D.barbas, g.barba)) estado.barba = g.barba;
    if (['bajo', 'medio', 'alto'].includes(g.altura)) estado.altura = g.altura;
    if (Array.isArray(g.extras)) estado.extras = g.extras.filter(id => buscar(D.extras, id));
    if (buscar(D.barberos, g.barbero)) estado.barbero = g.barbero;
    estado.paso = Math.min(Math.max(g.paso | 0, 0), PASOS.length - 1);
    estado.dia = String(g.dia || ''); estado.hora = String(g.hora || '');
    $('nombre').value = g.nombre || ''; $('nota').value = g.nota || '';
  } catch { /* sin almacenamiento, la agenda funciona igual */ }
  const guardar = () => {
    try { sessionStorage.setItem(BORRADOR, JSON.stringify({ ...estado, nombre: $('nombre').value, nota: $('nota').value })); } catch { /* ídem */ }
  };

  /* ---------- Cuentas ---------- */
  function resumen() {
    const corte = buscar(D.cortes, estado.corte), barba = buscar(D.barbas, estado.barba);
    const extras = D.extras.filter(x => estado.extras.includes(x.id));
    const items = [corte, barba, ...extras].filter(x => x.precio).map(x => ({ ...x, nombre: x.id === 'degradado' ? `Degradado ${estado.altura}` : x.nombre }));
    const descuento = corte.precio && barba.precio ? D.descuentoCombo : 0;
    return { items, descuento, total: items.reduce((s, x) => s + x.precio, 0) - descuento, min: items.reduce((s, x) => s + x.min, 0) };
  }

  /* ---------- Opciones fijas ---------- */
  const fila = (tipo, grupo) => x => `<label class="fila"><input type="${tipo}" name="${grupo}" id="${grupo}-${x.id}" value="${x.id}">
    <span class="nombre">${x.nombre}<small>${x.detalle}</small></span>
    <span class="min">${x.min ? durar(x.min) : ''}</span><span class="precio">${x.precio ? gs(x.precio) : ''}</span></label>`;
  const conFoto = D.cortes.filter(x => D.fotos[x.id]);
  $('t-corte').innerHTML = conFoto.map(x => `<label class="tarjeta"><input type="radio" name="corte" id="corte-${x.id}" value="${x.id}">
    <span class="foto">${window.Fotos.html(x.id)}</span><span class="pie"><b>${x.nombre}</b><span class="precio">${gs(x.precio)}</span><small>${x.detalle}</small><small class="min">${durar(x.min)}</small></span></label>`).join('');
  $('l-corte').innerHTML = D.cortes.filter(x => !conFoto.includes(x)).map(fila('radio', 'corte')).join('');
  $('l-barba').innerHTML = D.barbas.map(fila('radio', 'barba')).join('');
  $('l-extras').innerHTML = D.extras.map(fila('checkbox', 'extra')).join('');

  const ficha = grupo => ([id, texto, precio]) => `<label class="ficha"><input type="radio" name="${grupo}" id="${grupo}-${id}" value="${id}"><span>${texto}${precio ? `<b>${gs(precio)}</b>` : ''}</span></label>`;
  const corta = (lista, nombres) => Object.entries(nombres).map(([id, texto]) => [id, texto, buscar(lista, id).precio]);
  $('p-corte').innerHTML = corta(D.cortes, { clasico: 'Clásico', degradado: 'Degradado', rapado: 'Rapado', nino: 'Niño' }).map(ficha('vista-corte')).join('');
  $('p-barba').innerHTML = corta(D.barbas, { no: 'Sin barba', perfilada: 'Perfilada', completa: 'Larga, con toalla' }).map(ficha('vista-barba')).join('');
  $('l-altura').innerHTML = [['bajo', 'Bajo'], ['medio', 'Medio'], ['alto', 'Alto']].map(ficha('altura')).join('');
  document.querySelector('[data-descuento]').textContent = gs(D.descuentoCombo);

  /* ---------- Barberos, días y horas ---------- */
  const elegidos = () => [estado.corte, estado.barba, ...estado.extras];
  const loQueNoHace = b => [...D.cortes, ...D.barbas, ...D.extras].filter(x => b.noHace.includes(x.id) && elegidos().includes(x.id));
  const disponibles = () => D.barberos.filter(b => !loQueNoHace(b).length && (estado.barbero === 'cualquiera' || b.id === estado.barbero));
  const dias = Array.from({ length: D.diasVisibles }, (_, i) => C.sumar(C.ahora(), i));

  function horasLibres(f) {
    const local = C.abre(f);
    if (!local) return [];
    const desde = C.clave(f) === C.clave(C.ahora()) ? C.minutos(C.ahora()) + D.anticipacionMinutos : 0;
    const min = resumen().min, libres = new Set();
    for (const b of disponibles()) {
      const t = b.horario[f.getUTCDay()];
      if (!t) continue;
      const cierre = Math.min(t[1], local[1]) * 60;
      for (let m = Math.max(t[0], local[0]) * 60; m + min <= cierre; m += D.pasoMinutos) if (m >= desde) libres.add(m);
    }
    return [...libres].sort((x, y) => x - y);
  }
  const diasDe = b => {
    const nombres = b.horario.map((h, i) => h && C.DIAS[i].slice(0, 3)).filter(Boolean);
    return nombres.slice(0, -1).join(', ') + ' y ' + nombres.at(-1);
  };
  function pintarBarberos() {
    const opcion = (id, nombre, detalle, dato, no) => `<label class="barbero"><input type="radio" name="barbero" id="barbero-${id}" value="${id}"${no ? ' disabled' : ''}${id === estado.barbero ? ' checked' : ''}><span class="nombre">${nombre}<small>${detalle}</small></span><small class="dato">${dato}</small></label>`;
    const alguno = D.barberos.some(b => !loQueNoHace(b).length);
    $('barberos').innerHTML = opcion('cualquiera', 'El primero disponible', 'Te mostramos todas las horas libres del local.', alguno ? 'Más horarios para elegir' : 'Ningún barbero hace todo lo que marcaste', !alguno)
      + D.barberos.map(b => { const no = loQueNoHace(b); return opcion(b.id, b.nombre, b.detalle, no.length ? `No hace: ${no.map(x => x.nombre.toLowerCase()).join(', ')}` : `Atiende ${diasDe(b)}`, no.length); }).join('');
  }
  function pintarDias() {
    const hoy = C.clave(C.ahora());
    $('dias').innerHTML = dias.map(f => {
      const k = C.clave(f), libre = horasLibres(f).length > 0;
      const atiende = disponibles().some(b => b.horario[f.getUTCDay()]);
      const aviso = C.esFeriado(f) ? 'Feriado' : !C.abre(f) ? 'Cerrado' : !atiende ? 'No atiende' : !libre ? 'Sin horas' : k === hoy ? 'Hoy' : C.MESES[f.getUTCMonth()].slice(0, 3);
      return `<label class="dia"><input type="radio" name="dia" id="dia-${k}" value="${k}"${libre ? '' : ' disabled'}${k === estado.dia ? ' checked' : ''}><span><small>${C.DIAS[f.getUTCDay()].slice(0, 3)}</small><b>${f.getUTCDate()}</b><small>${aviso}</small></span></label>`;
    }).join('');
  }
  function pintarHoras(f) {
    const libres = f ? horasLibres(f) : [], grupo = (titulo, lista) => lista.length ? `<p class="tramo">${titulo}</p><div class="horas">${lista.map(m => { const h = C.hora(m); return `<label class="ficha"><input type="radio" name="hora" id="hora-${m}" value="${h}"${h === estado.hora ? ' checked' : ''}><span>${h}</span></label>`; }).join('')}</div>` : '';
    $('horas').innerHTML = grupo('Mañana', libres.filter(m => m < 720)) + grupo('Tarde', libres.filter(m => m >= 720 && m < 1080)) + grupo('Noche', libres.filter(m => m >= 1080));
  }
  const fechaLarga = f => `${C.DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${C.MESES[f.getUTCMonth()]}`;

  /* ---------- Pantalla ---------- */
  function pintar() {
    if (estado.corte === 'nino') estado.barba = 'no';
    if (estado.barbero !== 'cualquiera' && loQueNoHace(buscar(D.barberos, estado.barbero)).length) estado.barbero = 'cualquiera';
    // Un turno más largo puede dejar afuera la hora o el día que estaba elegido
    const f = dias.find(x => C.clave(x) === estado.dia), libres = f ? horasLibres(f) : [];
    if (!libres.length) estado.dia = '';
    if (!libres.some(m => C.hora(m) === estado.hora)) estado.hora = '';

    const r = resumen(), marcar = (nombre, valor) => document.getElementsByName(nombre).forEach(x => { x.checked = x.value === valor; });
    marcar('corte', estado.corte); marcar('vista-corte', estado.corte);
    marcar('barba', estado.barba); marcar('vista-barba', estado.barba); marcar('altura', estado.altura);
    document.getElementsByName('extra').forEach(x => { x.checked = estado.extras.includes(x.value); });
    document.querySelectorAll('[name=barba],[name=vista-barba]').forEach(x => { x.disabled = estado.corte === 'nino' && x.value !== 'no'; });
    $('alturas').hidden = estado.corte !== 'degradado';

    document.querySelectorAll('[data-total]').forEach(x => { x.textContent = gs(r.total); });
    document.querySelector('[data-duracion]').textContent = r.min ? `${durar(r.min)} de sillón` : 'Elegí al menos un servicio';
    $('renglones').innerHTML = r.items.map(x => `<li><span>${x.nombre}</span><span>${gs(x.precio)}</span></li>`).join('')
      + (r.descuento ? `<li class="menos"><span>Corte y barba juntos</span><span>−${gs(r.descuento)}</span></li>` : '')
      || '<li><span>Todavía no elegiste nada</span></li>';
    const barbero = nombreBarbero();
    $('cuando').innerHTML = [['Barbero', barbero], ['Día', f && estado.dia ? fechaLarga(f) : 'Sin elegir'], ['Hora', estado.hora || 'Sin elegir'], ['Duración', r.min ? durar(r.min) : '']]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    document.querySelector('[data-agenda-de]').textContent = estado.barbero === 'cualquiera' ? 'Días con al menos un barbero disponible.' : `Días en que atiende ${barbero}.`;
    document.querySelector('[data-dia-elegido]').textContent = f ? `${fechaLarga(f)[0].toUpperCase() + fechaLarga(f).slice(1)}, ${durar(r.min)} de sillón.` : '';
    pintarBarberos(); pintarDias(); pintarHoras(f); pintarPaso(); enlazar(r, f); guardar();
  }

  const nombreBarbero = () => estado.barbero === 'cualquiera' ? 'El primero disponible' : buscar(D.barberos, estado.barbero).nombre;

  /* ---------- Pasos ---------- */
  function falta(i) {
    return [
      () => !resumen().items.length && 'Elegí al menos un servicio.',
      () => !disponibles().length && 'Ningún barbero hace todo lo que marcaste. Volvé y sacá un servicio.',
      () => !estado.dia && 'Elegí un día.',
      () => !estado.hora && 'Elegí una hora.',
      () => $('nombre').value.trim().length < 2 && 'Escribí tu nombre para reservar.'
    ][i]();
  }
  const primeraFalta = hasta => { for (let i = 0; i < hasta; i++) if (falta(i)) return i; return -1; };
  function pintarPaso() {
    const tope = primeraFalta(estado.paso);
    if (tope >= 0) estado.paso = tope;
    document.querySelectorAll('.paso').forEach((x, i) => { x.hidden = i !== estado.paso; });
    $('avance').innerHTML = PASOS.map(([id, nombre], i) => `<li><button type="button" id="ir-${id}" data-ir="${i}"${i === estado.paso ? ' aria-current="step"' : ''}${i > estado.paso && primeraFalta(i) >= 0 ? ' disabled' : ''} class="${i < estado.paso ? 'hecho' : ''}">${nombre}</button></li>`).join('');
    const ultimo = estado.paso === PASOS.length - 1;
    $('atras').hidden = estado.paso === 0; $('siguiente').hidden = ultimo; $('enviar').hidden = !ultimo;
  }
  function avisar(texto) { $('error').textContent = texto || ''; $('nombre').toggleAttribute('aria-invalid', false); }
  function ir(i) {
    avisar(); estado.paso = i; pintar();
    $('h-' + PASOS[estado.paso][0]).focus({ preventScroll: true });
    $('precios').querySelector('.pasos').scrollIntoView();
  }

  function enlazar(r, f) {
    const nota = $('nota').value.trim(), texto = [
      `Hola DUCH Barbería, soy ${$('nombre').value.trim()}. Quiero pedir un turno.`, '',
      f ? `Día: ${fechaLarga(f)}` : '', `Hora: ${estado.hora}`, `Barbero: ${nombreBarbero()}`, '',
      ...r.items.map(x => `- ${x.nombre}: ${gs(x.precio)}`),
      r.descuento ? `- Corte y barba juntos: -${gs(r.descuento)}` : null,
      `Total: ${gs(r.total)} (${durar(r.min)})`, nota ? `\nNota: ${nota}` : null
    ].filter(x => x !== null).join('\n');
    $('enviar').href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(texto)}`;
  }

  /* ---------- Eventos ---------- */
  const alCambiar = {
    corte: v => { estado.corte = v; }, 'vista-corte': v => { estado.corte = v; },
    barba: v => { estado.barba = v; }, 'vista-barba': v => { estado.barba = v; },
    altura: v => { estado.altura = v; }, barbero: v => { estado.barbero = v; }, dia: v => { estado.dia = v; }, hora: v => { estado.hora = v; },
    extra: (v, x) => { estado.extras = x.checked ? [...estado.extras, v] : estado.extras.filter(e => e !== v); }
  };
  document.addEventListener('change', e => {
    const x = e.target, id = x.id;
    if (!alCambiar[x.name]) return;
    avisar(); alCambiar[x.name](x.value, x); pintar();
    if (document.activeElement === document.body) $(id)?.focus({ preventScroll: true }); // barberos, días y horas se redibujan
  });
  for (const id of ['nombre', 'nota']) $(id).addEventListener('input', () => {
    avisar(); enlazar(resumen(), dias.find(x => C.clave(x) === estado.dia)); guardar();
  });
  $('siguiente').addEventListener('click', () => { const f = falta(estado.paso); if (f) avisar(f); else ir(estado.paso + 1); });
  $('atras').addEventListener('click', () => ir(estado.paso - 1));
  $('avance').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) ir(Number(b.dataset.ir)); });
  $('seguir').addEventListener('click', e => { e.preventDefault(); ir(1); });
  $('precios').addEventListener('submit', e => { e.preventDefault(); if (estado.paso === PASOS.length - 1) $('enviar').click(); });
  $('enviar').addEventListener('click', e => {
    pintar(); // si la página quedó abierta, la hora elegida puede haber pasado
    if (estado.paso < PASOS.length - 1) { e.preventDefault(); ir(estado.paso); avisar('Esa hora ya no está disponible. Elegí otra.'); return; }
    const f = falta(estado.paso);
    if (!f) return;
    e.preventDefault(); avisar(f); $('nombre').setAttribute('aria-invalid', 'true'); $('nombre').focus();
  });

  /* ---------- Local ---------- */
  const s = C.estado();
  $('estado').textContent = s.texto; $('estado').classList.toggle('abierto', s.abierto);
  $('consulta').href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent('Hola DUCH Barbería, tengo una consulta.')}`;
  $('horario').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const h = D.horario[d], nombre = C.DIAS[d][0].toUpperCase() + C.DIAS[d].slice(1);
    return `<div${d === C.ahora().getUTCDay() ? ' class="hoy"' : ''}><dt>${nombre}</dt><dd>${h ? `<i style="margin-left:${(h[0] - 8) / 13 * 100}%;width:${(h[1] - h[0]) / 13 * 100}%"><span>${C.hora(h[0] * 60)} a ${C.hora(h[1] * 60)}</span></i>` : 'Cerrado'}</dd></div>`;
  }).join('') + '<div class="nota"><dt>Feriados</dt><dd>Cerrado</dd></div>';
  $('barras').innerHTML = [['Degradado', 2, 3], ['Barba perfilada', 2, 3], ['Rapado', 2, 4], ['Clásico a tijera', 4, 6]].map(([n, a, b]) =>
    `<li><span>${n}</span><div><i style="width:${b / 6 * 100}%"><b>${a} a ${b} semanas</b></i></div></li>`).join('');

  /* La barra fija del celular se esconde mientras la agenda está a la vista */
  const vigia = new IntersectionObserver(es => es.forEach(e => { vistas[e.target.id] = e.isIntersecting; document.querySelector('.fija').classList.toggle('ver', !vistas.inicio && !vistas.precios); }));
  const vistas = { inicio: true };
  vigia.observe($('inicio')); vigia.observe($('precios'));

  pintar();
}
