import { esc } from '../js/texto.js';
import { api } from './api.js';
import { prepararFoto } from './fotos.js';
import { editorPlano } from './editor-plano.js';

const $ = s => document.querySelector(s);
const vista = $('#vista');
const ESTADOS = { borrador: 'Borrador', disponible: 'Disponible', reservada: 'Reservada', cerrada: 'Vendida o alquilada' };
const TIPOS = ['Casa', 'Departamento', 'Dúplex', 'Terreno', 'Local comercial', 'Oficina'];
const ZONAS = ['Asunción', 'Villa Morra', 'Carmelitas', 'Las Mercedes', 'Ykua Satí', 'Luque', 'San Lorenzo', 'Lambaré', 'Fernando de la Mora', 'Mariano Roque Alonso', 'Ñemby', 'Capiatá'];
let lista = [], sucio = false, correo = '';

const plata = p => `${p.mon} ${p.precio.toLocaleString('es-PY')}${p.op === 'Alquiler' ? ' por mes' : ''}`;
const entero = t => { const s = String(t).replace(/[.\s]/g, ''); return /^\d+$/.test(s) ? +s : NaN; };
const decimal = t => { const s = String(t).trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };

let reloj;
function nota(t, mala) { const n = $('#nota'); n.textContent = t; n.className = `nota ver${mala ? ' mala' : ''}`; clearTimeout(reloj); reloj = setTimeout(() => { n.className = 'nota'; n.textContent = ''; }, mala ? 8000 : 3500); }
const fallo = e => { if (e.estado === 401) { sucio = false; pantallaEntrar(e.message); } else nota(e.message, true); };

function preguntar(texto, si) {
  const d = $('#pregunta');
  d.innerHTML = `<p id="pregunta-texto">${esc(texto)}</p><form method="dialog" class="fila"><button class="boton" value="si">${esc(si)}</button><button class="secundario" value="no" autofocus>Cancelar</button></form>`;
  d.returnValue = ''; d.showModal();
  return new Promise(r => d.addEventListener('close', () => r(d.returnValue === 'si'), { once: true }));
}
async function trabajando(boton, tarea) {
  const t = boton.textContent; boton.disabled = true; boton.textContent = 'Un momento…';
  try { return await tarea(); } catch (e) { fallo(e); return undefined; } finally { boton.disabled = false; if (boton.textContent === 'Un momento…') boton.textContent = t; }
}

/* ---------- Entrar ---------- */
function pantallaEntrar(aviso = '') {
  $('#arriba').hidden = true;
  vista.innerHTML = `<form class="entrar" id="entrar"><h1>Entrar al panel</h1>
    <label class="campo" for="correo">Correo<input id="correo" type="email" autocomplete="username" required></label>
    <label class="campo" for="clave">Contraseña<input id="clave" type="password" autocomplete="current-password" required></label>
    <p class="error" role="alert">${esc(aviso)}</p><button class="boton">Entrar</button>
    <p class="ayuda">¿Te olvidaste la contraseña? Escribile a DUCH y te damos una nueva.</p></form>`;
  $('#entrar').addEventListener('submit', async e => {
    e.preventDefault();
    const b = e.target.querySelector('.boton'), error = e.target.querySelector('.error');
    b.disabled = true; error.textContent = '';
    try { correo = (await api.entrar($('#correo').value, $('#clave').value)).correo; await ir(); } catch (x) { error.textContent = x.message; b.disabled = false; $('#clave').select(); }
  });
}

/* ---------- Lista ---------- */
let filtro = { estado: '', texto: '' };
function pantallaLista() {
  vista.innerHTML = `<div class="titulo-panel"><h1>Propiedades</h1><a class="boton" href="#nueva">Cargar una propiedad</a></div>
    ${lista.length ? `<div class="fila filtros"><label class="campo" for="f-texto">Buscar<input id="f-texto" type="search" placeholder="Código, título o zona" value="${esc(filtro.texto)}"></label>
    <label class="campo" for="f-estado">Estado<select id="f-estado"><option value="">Todos (${lista.length})</option>${Object.entries(ESTADOS).map(([k, t]) => `<option value="${k}" ${filtro.estado === k ? 'selected' : ''}>${t} (${lista.filter(p => p.estado === k).length})</option>`).join('')}</select></label></div>` : ''}
    <ul class="lista" id="lista"></ul>`;
  const pintar = () => {
    const q = filtro.texto.toLowerCase();
    const r = lista.filter(p => (!filtro.estado || p.estado === filtro.estado) && `${p.c} ${p.ti} ${p.z}`.toLowerCase().includes(q));
    $('#lista').innerHTML = r.map(p => `<li><a href="#p-${p.id}">${p.fotos[0] ? `<img src="${esc(p.fotos[0].m)}" alt="" loading="lazy">` : '<span class="sin-foto">Sin foto</span>'}<span><b>${esc(p.ti)}</b><span>${esc(p.c)}, ${esc(p.z)}</span><span class="plata">${plata(p)}</span></span></a>
      <label class="campo" for="e-${p.id}"><span class="oculto">Estado de ${esc(p.ti)}</span><select id="e-${p.id}" data-estado="${p.id}" class="${p.estado}">${Object.entries(ESTADOS).map(([k, t]) => `<option value="${k}" ${p.estado === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></li>`).join('')
      || `<li class="vacia">${lista.length ? 'Ninguna propiedad con ese filtro.' : 'Todavía no hay propiedades. Cargá la primera: con el título, el precio y una foto ya se puede publicar.'}</li>`;
  };
  pintar();
  $('#f-texto')?.addEventListener('input', e => { filtro.texto = e.target.value; pintar(); });
  $('#f-estado')?.addEventListener('change', e => { filtro.estado = e.target.value; pintar(); });
  $('#lista').addEventListener('change', async e => {
    const p = lista.find(x => x.id === +e.target.dataset.estado), antes = p.estado;
    e.target.disabled = true;
    try { await api.guardar(p.id, { ...p, estado: e.target.value }); p.estado = e.target.value; e.target.className = p.estado; nota(`${p.c}: ${ESTADOS[p.estado].toLowerCase()}.`); } catch (x) { e.target.value = antes; fallo(x); }
    e.target.disabled = false;
  });
}

/* ---------- Cargar y editar ---------- */
function codigoLibre() {
  const n = lista.map(p => /^DP-(\d+)$/.exec(p.c)).filter(Boolean).map(m => +m[1]);
  return `DP-${Math.max(100, ...n) + 1}`;
}
function pantallaEditar(id) {
  const p = id ? lista.find(x => x.id === id) : { c: codigoLibre(), estado: 'borrador', op: 'Venta', t: 'Casa', mon: 'USD', z: '', ti: '', desc: '', precio: '', m: '', d: 0, b: 0, g: 0, planos: [], fotos: [] };
  if (!p) { location.hash = '#lista'; return; }
  let actual = id, fotos = [...p.fotos], planos = structuredClone(p.planos || []);
  const op = (l, v) => l.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');
  const nro = (k, t) => `<label class="campo" for="p-${k}">${t}<input id="p-${k}" type="text" inputmode="numeric" maxlength="3" value="${p[k]}"></label>`;
  vista.innerHTML = `<a class="volver" href="#lista">Volver a la lista</a><h1>${id ? esc(p.ti) : 'Nueva propiedad'}</h1>
  <form id="form" novalidate>
    <fieldset><legend>Datos</legend>
      <label class="campo" for="p-ti">Título<input id="p-ti" type="text" maxlength="90" value="${esc(p.ti)}" placeholder="Casa de dos plantas con quincho"></label>
      <div class="tres"><label class="campo" for="p-op">Operación<select id="p-op">${op(['Venta', 'Alquiler'], p.op)}</select></label>
        <label class="campo" for="p-t">Tipo<select id="p-t">${op(TIPOS, p.t)}</select></label>
        <label class="campo" for="p-z">Zona<input id="p-z" type="text" list="zonas" maxlength="40" value="${esc(p.z)}"></label><datalist id="zonas">${[...new Set([...lista.map(x => x.z), ...ZONAS])].map(z => `<option>${esc(z)}</option>`).join('')}</datalist></div>
      <div class="tres"><label class="campo" for="p-mon">Moneda<select id="p-mon">${op(['USD', 'Gs.'], p.mon)}</select></label>
        <label class="campo" for="p-precio"><span id="precio-texto">Precio</span><input id="p-precio" type="text" inputmode="numeric" maxlength="18" value="${p.precio ? p.precio.toLocaleString('es-PY') : ''}"></label>
        <label class="campo" for="p-m">Superficie en m²<input id="p-m" type="text" inputmode="decimal" maxlength="9" value="${String(p.m).replace('.', ',')}"></label></div>
      <div class="tres" id="ambientes">${nro('d', 'Dormitorios')}${nro('b', 'Baños')}${nro('g', 'Cocheras')}</div>
      <div class="dos" id="lote" hidden><label class="campo" for="p-lw">Frente en m (opcional)<input id="p-lw" type="text" inputmode="decimal" maxlength="7" value="${String(p.lote?.w ?? '').replace('.', ',')}"></label><label class="campo" for="p-lh">Fondo en m (opcional)<input id="p-lh" type="text" inputmode="decimal" maxlength="7" value="${String(p.lote?.h ?? '').replace('.', ',')}"></label></div>
      <label class="campo" for="p-desc">Descripción (opcional)<textarea id="p-desc" rows="5" maxlength="1500">${esc(p.desc || '')}</textarea></label>
      <label class="campo codigo" for="p-c">Código<input id="p-c" type="text" maxlength="12" value="${esc(p.c)}"></label>
    </fieldset>
    <fieldset><legend>Fotos</legend><p>Hasta 15. La primera es la que se ve en el catálogo.</p>
      <ul class="fotos" id="fotos"></ul>
      <label class="secundario subir" for="archivos">Agregar fotos<input class="oculto" id="archivos" type="file" accept="image/*" multiple></label></fieldset>
    <fieldset id="caja-plano"><legend>Plano</legend><div id="plano"></div></fieldset>
    <div class="guardar-barra"><label class="campo" for="p-estado"><span class="oculto">Estado</span><select id="p-estado">${Object.entries(ESTADOS).map(([k, t]) => `<option value="${k}" ${k === p.estado ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <button class="boton" type="submit">Guardar</button>${id ? '<button class="enlace-boton" type="button" id="borrar">Borrar propiedad</button>' : ''}</div>
  </form>`;

  const cambio = () => { sucio = true; };
  const segunTipo = () => {
    const terreno = $('#p-t').value === 'Terreno';
    $('#ambientes').hidden = terreno; $('#caja-plano').hidden = terreno; $('#lote').hidden = !terreno;
    $('#precio-texto').textContent = $('#p-op').value === 'Alquiler' ? 'Alquiler por mes' : 'Precio';
  };
  segunTipo();
  $('#form').addEventListener('input', cambio);
  $('#p-t').addEventListener('change', segunTipo);
  $('#p-op').addEventListener('change', segunTipo);
  $('#p-precio').addEventListener('blur', e => { const v = entero(e.target.value); if (v) e.target.value = v.toLocaleString('es-PY'); });

  /* Fotos: las nuevas esperan acá (con .blob) hasta que se guarda la propiedad. */
  const pintarFotos = () => {
    $('#fotos').innerHTML = fotos.map((f, i) => `<li><img src="${esc(f.m)}" alt="Foto ${i + 1}"><div>${i ? `<button type="button" data-f="${i}" data-a="antes" aria-label="Antes, foto ${i + 1}">Antes</button><button type="button" data-f="${i}" data-a="primera" aria-label="Primera, foto ${i + 1}">Primera</button>` : '<span>Portada</span>'}<button type="button" data-f="${i}" data-a="borrar" aria-label="Borrar la foto ${i + 1}">Borrar</button></div></li>`).join('');
  };
  pintarFotos();
  const borradas = [];
  $('#fotos').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.f, [f] = fotos.splice(i, 1);
    if (b.dataset.a === 'antes') fotos.splice(i - 1, 0, f);
    if (b.dataset.a === 'primera') fotos.unshift(f);
    if (b.dataset.a === 'borrar') { if (f.blob) URL.revokeObjectURL(f.m); else borradas.push(f.id); }
    cambio(); pintarFotos();
  });
  $('#archivos').addEventListener('change', async e => {
    const l = [...e.target.files]; e.target.value = '';
    const lugar = 15 - fotos.length;
    if (l.length > lugar) nota(`Entran ${lugar} fotos más. Las demás no se agregaron.`, true);
    for (const a of l.slice(0, lugar)) {
      try { const blob = await prepararFoto(a); fotos.push({ blob, m: URL.createObjectURL(blob.m) }); cambio(); pintarFotos(); } catch (x) { nota(x.message, true); }
    }
  });
  editorPlano($('#plano'), planos, x => { planos = x; cambio(); });

  function leer() {
    const terreno = $('#p-t').value === 'Terreno';
    const mal = [];
    const pide = (k, v, ok, m) => { const c = $(`#p-${k}`); const bien = ok(v); c.setAttribute('aria-invalid', !bien); if (!bien) mal.push([c, m]); return v; };
    const d = {
      c: $('#p-c').value, estado: $('#p-estado').value, op: $('#p-op').value, t: $('#p-t').value, mon: $('#p-mon').value, desc: $('#p-desc').value,
      ti: pide('ti', $('#p-ti').value.trim(), v => v.length >= 8, 'Escribí un título de al menos 8 letras.'),
      z: pide('z', $('#p-z').value.trim(), v => v.length >= 2, 'Escribí la zona.'),
      precio: pide('precio', entero($('#p-precio').value), v => v > 0, 'Escribí el precio solo con números, sin centavos.'),
      m: pide('m', decimal($('#p-m').value), v => v > 0, 'Escribí la superficie en metros.'),
      ...Object.fromEntries(['d', 'b', 'g'].map(k => [k, terreno ? 0 : pide(k, entero($(`#p-${k}`).value || '0'), v => v >= 0, 'Escribí una cantidad en números.')])),
      planos: terreno ? [] : planos,
    };
    if (terreno && ($('#p-lw').value || $('#p-lh').value)) d.lote = { w: pide('lw', decimal($('#p-lw').value), v => v > 0, 'Escribí el frente en metros.'), h: pide('lh', decimal($('#p-lh').value), v => v > 0, 'Escribí el fondo en metros.') };
    if (mal.length) { nota(mal[0][1], true); mal[0][0].focus(); return null; }
    return d;
  }
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const d = leer(); if (!d) return;
    if (['disponible', 'reservada'].includes(d.estado) && !fotos.length) { nota('Para publicarla, agregá al menos una foto. También podés guardarla como borrador.', true); return; }
    const b = e.target.querySelector('[type=submit]');
    const ok = await trabajando(b, async () => {
      // Una propiedad necesita fotos en el servidor para publicarse: si todavía no hay, pasa un instante por borrador.
      const primero = fotos.some(f => !f.blob) ? d : { ...d, estado: d.estado === 'cerrada' ? 'cerrada' : 'borrador' };
      actual = (await api.guardar(actual, primero)).id;
      for (let i = 0; i < fotos.length; i++) if (fotos[i].blob) { b.textContent = `Subiendo foto ${i + 1} de ${fotos.length}`; const vieja = fotos[i].m; fotos[i] = await api.subirFoto(actual, fotos[i].blob); URL.revokeObjectURL(vieja); }
      b.textContent = 'Un momento…';
      while (borradas.length) { await api.borrarFoto(borradas[0]); borradas.shift(); }
      if (fotos.length) await api.ordenarFotos(actual, fotos.map(f => f.id));
      if (primero !== d) await api.guardar(actual, d);
      return true;
    });
    b.textContent = 'Guardar'; pintarFotos();
    if (ok) { sucio = false; nota(['disponible', 'reservada'].includes(d.estado) ? 'Guardada. Ya se ve en la página.' : 'Guardada.'); lista = await api.listar(); location.hash = '#lista'; }
  });
  $('#borrar')?.addEventListener('click', async () => {
    if (!await preguntar(`¿Borrar «${p.ti}» y sus fotos? No se puede deshacer.`, 'Borrar')) return;
    try { await api.borrar(id); sucio = false; lista = lista.filter(x => x.id !== id); nota('Borrada.'); location.hash = '#lista'; } catch (x) { fallo(x); }
  });
}

/* ---------- Ajustes ---------- */
async function pantallaAjustes() {
  const a = await api.ajustes();
  const c = (k, t, v) => `<label class="campo" for="a-${k}">${t}<input id="a-${k}" type="text" inputmode="decimal" maxlength="25" value="${esc(String(v).replace('.', ','))}"></label>`;
  const s = (k, t, l) => `<label class="campo" for="a-${k}">${t}<select id="a-${k}">${l.map(([v, x]) => `<option value="${v}" ${v === a[k] ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
  vista.innerHTML = `<a class="volver" href="#lista">Volver a la lista</a><h1>Ajustes</h1>
    <form id="ajustes" novalidate><fieldset><legend>Contacto</legend>${c('whatsapp', 'WhatsApp, con el código de país', a.whatsapp)}<p class="ayuda">Acá llegan las consultas de la página. Ejemplo: 595 981 123 456.</p></fieldset>
    <fieldset><legend>Calculadora</legend><p>Son los valores con los que arranca. El visitante los puede cambiar.</p>
      <div class="tres">${c('entrega', 'Entrega en %', a.entrega)}${c('plazo', 'Plazo en años', a.plazo)}${c('tasa', 'Interés anual en %', a.tasa)}</div>
      <div class="dos">${s('garantia', 'Garantía de alquiler', [[0, 'Sin garantía'], [1, 'Un mes'], [2, 'Dos meses']])}${s('comision', 'Comisión del inquilino', [[0, 'Nada'], [.5, 'Medio mes más IVA'], [1, 'Un mes más IVA']])}</div>
      ${c('cotizacion', 'Guaraníes por dólar', a.cotizacion)}<p class="ayuda">Solo se usa para que el filtro de presupuesto incluya ventas publicadas en guaraníes.</p></fieldset>
    <button class="boton">Guardar ajustes</button></form>
    <form id="cambiar"><fieldset><legend>Contraseña</legend><input type="text" class="oculto" autocomplete="username" value="${esc(correo)}" tabindex="-1" aria-hidden="true" readonly>
      <div class="dos"><label class="campo" for="k-actual">Contraseña actual<input id="k-actual" type="password" autocomplete="current-password" required></label><label class="campo" for="k-nueva">Contraseña nueva<input id="k-nueva" type="password" autocomplete="new-password" minlength="12" required></label></div>
      <p class="ayuda">Al menos 12 caracteres. Se cierran las sesiones abiertas en otros equipos.</p><button class="secundario">Cambiar contraseña</button></fieldset></form>`;
  $('#ajustes').addEventListener('input', () => { sucio = true; });
  $('#ajustes').addEventListener('submit', e => {
    e.preventDefault();
    const v = k => decimal($(`#a-${k}`).value);
    trabajando(e.target.querySelector('.boton'), async () => {
      await api.guardarAjustes({ whatsapp: $('#a-whatsapp').value, cotizacion: v('cotizacion'), entrega: v('entrega'), plazo: v('plazo'), tasa: v('tasa'), garantia: +$('#a-garantia').value, comision: +$('#a-comision').value });
      sucio = false; nota('Ajustes guardados.');
    });
  });
  $('#cambiar').addEventListener('submit', e => {
    e.preventDefault();
    trabajando(e.target.querySelector('button'), async () => { await api.cambiarClave($('#k-actual').value, $('#k-nueva').value); e.target.reset(); nota('Contraseña cambiada.'); });
  });
}

/* ---------- Navegación ---------- */
let anterior = location.hash;
async function ir() {
  const h = location.hash;
  if (sucio && h !== anterior) {
    history.replaceState(null, '', anterior || '#lista');
    if (!await preguntar('Hay cambios sin guardar. ¿Salir igual?', 'Salir sin guardar')) return;
    sucio = false; history.replaceState(null, '', h);
  }
  anterior = h;
  try {
    lista = await api.listar();
    $('#arriba').hidden = false;
    const m = /^#p-(\d+)$/.exec(h);
    if (m) pantallaEditar(+m[1]); else if (h === '#nueva') pantallaEditar(); else if (h === '#ajustes') await pantallaAjustes(); else pantallaLista();
    scrollTo(0, 0); vista.focus({ preventScroll: true });
  } catch (e) { if (e.estado === 401) pantallaEntrar(); else { vista.innerHTML = '<p>No pudimos cargar el panel.</p><button class="boton" type="button">Probar de nuevo</button>'; vista.querySelector('button').onclick = ir; nota(e.message, true); } }
}
addEventListener('hashchange', ir);
addEventListener('beforeunload', e => { if (sucio) e.preventDefault(); });
$('#salir').addEventListener('click', async () => {
  if (sucio && !await preguntar('Hay cambios sin guardar. ¿Salir igual?', 'Salir sin guardar')) return;
  sucio = false; try { await api.salir(); } catch { /* la sesión ya no estaba */ } pantallaEntrar();
});
api.yo().then(u => { correo = u.correo; return ir(); }, e => pantallaEntrar(e.estado === 401 ? '' : e.message));
