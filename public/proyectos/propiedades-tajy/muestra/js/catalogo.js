/* Filtros, tarjetas, ficha, guardadas y comparación. */
import { PROPIEDADES, precio, enlaceWhatsApp } from './datos.js';
import { esc } from './texto.js';
import { tardeDeVerano } from './sol.js';
import { dibujarPlano, dibujarLote, panelSol } from './plano.js';

const $ = s => document.querySelector(s);
const ESTADO = { op: '', t: '', z: '', max: '' };
const IMG = new URL('../../img/', import.meta.url).href;
const MAX_GUARDADAS = 3;
const CLAVE = 'duch-propiedades-guardadas';
const TOPES = {
  Venta: [50000, 100000, 200000].map(v => ['v' + v, `Hasta USD ${v.toLocaleString('es-PY')}`]),
  Alquiler: [3500000, 5000000, 8000000].map(v => ['a' + v, `Hasta Gs. ${v.toLocaleString('es-PY')}`]),
};
const unicos = k => [...new Set(PROPIEDADES.map(p => p[k]))].sort((a, b) => a.localeCompare(b, 'es'));
const buscar = c => PROPIEDADES.find(p => p.c === c);

const cumple = p => (!ESTADO.op || p.op === ESTADO.op) && (!ESTADO.t || p.t === ESTADO.t) && (!ESTADO.z || p.z === ESTADO.z)
  && (!ESTADO.max || (p.usd || p.precio) <= +ESTADO.max.slice(1));

const datos = p => [p.d && (p.d === 1 && p.m < 50 ? 'Monoambiente' : `${p.d} ${p.d === 1 ? 'dormitorio' : 'dormitorios'}`), p.b && `${p.b} ${p.b === 1 ? 'baño' : 'baños'}`, `${p.m.toLocaleString('es-PY')} m²`, p.g && `${p.g} ${p.g === 1 ? 'cochera' : 'cocheras'}`].filter(Boolean);

/* ---------- Filtros: el de la portada y el del catálogo comparten estado ---------- */
function armarFiltro(form, conBoton) {
  const id = form.id;
  const lista = (k, texto, todas) => `<label class="campo" for="${id}-${k}">${texto}<select id="${id}-${k}" data-k="${k}"><option value="">${todas}</option>${unicos(k).map(v => `<option>${esc(v)}</option>`).join('')}</select></label>`;
  form.innerHTML = `<div class="opciones" role="group" aria-label="Operación">${[['', 'Todo'], ['Venta', 'Comprar'], ['Alquiler', 'Alquilar']].map(([v, t]) => `<button type="button" data-op="${v}">${t}</button>`).join('')}</div>
    ${lista('t', 'Tipo', 'Todos')}${lista('z', 'Zona', 'Todas')}
    <label class="campo" for="${id}-max">Presupuesto<select id="${id}-max" data-k="max"></select></label>
    ${conBoton ? '<button class="boton" type="submit"></button>' : '<button class="quitar" type="button">Quitar filtros</button>'}`;
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-op]');
    if (b) { ESTADO.op = b.dataset.op; ESTADO.max = ''; pintar(); }
    if (e.target.closest('.quitar')) quitarFiltros();
  });
  form.addEventListener('change', e => {
    const k = e.target.dataset.k;
    ESTADO[k] = e.target.value;
    // Elegir un tope también define si es compra o alquiler.
    if (k === 'max' && ESTADO.max) ESTADO.op = ESTADO.max[0] === 'v' ? 'Venta' : 'Alquiler';
    pintar();
  });
  form.addEventListener('submit', e => { e.preventDefault(); $('#propiedades').scrollIntoView(); });
}

function quitarFiltros() { Object.assign(ESTADO, { op: '', t: '', z: '', max: '' }); pintar(); }

function sincronizar(cuantas) {
  const opciones = Object.entries(TOPES).filter(([op]) => !ESTADO.op || op === ESTADO.op)
    .map(([op, l]) => `<optgroup label="${op === 'Venta' ? 'Comprar' : 'Alquilar, por mes'}">${l.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</optgroup>`).join('');
  document.querySelectorAll('.filtro').forEach(f => {
    f.querySelectorAll('[data-op]').forEach(b => b.setAttribute('aria-pressed', b.dataset.op === ESTADO.op));
    f.querySelector('[data-k=max]').innerHTML = `<option value="">Sin límite</option>${opciones}`;
    f.querySelectorAll('[data-k]').forEach(s => { s.value = ESTADO[s.dataset.k]; });
    const b = f.querySelector('[type=submit]');
    if (b) b.textContent = cuantas ? `Ver ${cuantas} ${cuantas === 1 ? 'propiedad' : 'propiedades'}` : 'Sin resultados';
    const q = f.querySelector('.quitar');
    if (q) q.hidden = !Object.values(ESTADO).some(Boolean);
  });
}

/* Las fotos vienen de la carpeta img o, con el panel, de p.fotos: [{ g, m }]. */
const fotos = p => p.fotos || [{ g: `${IMG}${p.foto}.webp`, m: `${IMG}${p.foto}-m.webp` }];

/* ---------- Tarjetas ---------- */
function tarjeta(p, ancho) {
  const tarde = tardeDeVerano(p);
  return `<article class="tarjeta" style="--ancho:${ancho}">
    <a href="#${p.c.toLowerCase()}" data-ver="${p.c}">
      <div class="foto">${fotos(p).length ? `<img src="${esc(fotos(p)[0][ancho > 5 ? 'g' : 'm'])}" loading="lazy" alt="${esc(p.alt)}" style="object-position:${p.foco ?? 50}% 50%">` : ''}${p.reservada ? '<b class="reservada">Reservada</b>' : ''}</div>
      <p class="precio">${precio(p)}<span>${p.op === 'Venta' ? 'En venta' : 'En alquiler'}</span></p>
      <h3 id="t-${p.c}">${esc(p.ti)}</h3>
      <p class="zona">${esc(p.z)}. ${datos(p).join(', ')}</p>
      ${tarde ? `<p class="tarde ${tarde.fresca ? 'fresca' : ''}">${esc(tarde.texto)}</p>` : ''}
    </a>
    <button class="guardar" type="button" data-guardar="${p.c}" aria-pressed="${guardadas.includes(p.c)}" aria-describedby="t-${p.c}">${guardadas.includes(p.c) ? 'Guardada' : 'Guardar'}</button>
  </article>`;
}

const RITMO = [7, 5, 4, 4, 4];
function pintar() {
  const r = PROPIEDADES.filter(cumple);
  sincronizar(r.length);
  $('#cuantas').textContent = r.length === PROPIEDADES.length ? `${r.length} propiedades, con el precio a la vista.` : r.length ? `${r.length} de ${PROPIEDADES.length} con esos filtros.` : 'Ninguna con esos filtros.';
  let fila = 0;
  const html = r.map((p, i) => { const a = RITMO[i % 5]; fila = (fila + a) % 12; return tarjeta(p, a); }).join('');
  const busco = [ESTADO.op === 'Venta' ? 'comprar' : ESTADO.op === 'Alquiler' ? 'alquilar' : '', ESTADO.t.toLowerCase(), ESTADO.z && `en ${ESTADO.z}`].filter(Boolean).join(' ');
  const mensaje = `Hola, busco ${busco || 'una propiedad'} y quiero que me avisen cuando entre algo.`;
  $('#fichas').innerHTML = `${html}<aside class="aviso" style="--ancho:${12 - fila}"><h3>${r.length ? '¿Buscás otra cosa?' : 'Todavía no tenemos una así'}</h3><p>Decinos zona y presupuesto, y te escribimos cuando entre una.</p><a class="boton claro" href="${enlaceWhatsApp(mensaje)}" target="_blank" rel="noopener">Avisarme por WhatsApp</a></aside>`;
}

/* ---------- Guardadas y comparación ---------- */
let guardadas = [];
try { guardadas = JSON.parse(localStorage.getItem(CLAVE) || '[]').filter(buscar).slice(0, MAX_GUARDADAS); } catch { /* sin almacenamiento */ }

function alternar(c) {
  const lleno = !guardadas.includes(c) && guardadas.length >= MAX_GUARDADAS;
  if (!lleno) guardadas = guardadas.includes(c) ? guardadas.filter(x => x !== c) : [...guardadas, c];
  try { localStorage.setItem(CLAVE, JSON.stringify(guardadas)); } catch { /* sin almacenamiento */ }
  pintarGuardadas(lleno ? `Podés comparar hasta ${MAX_GUARDADAS}. Quitá una para sumar otra.` : '');
}

function pintarGuardadas(nota = '') {
  document.querySelectorAll('[data-guardar]').forEach(b => {
    const si = guardadas.includes(b.dataset.guardar);
    b.setAttribute('aria-pressed', si); b.textContent = si ? 'Guardada' : 'Guardar';
  });
  const caja = $('#guardadas');
  caja.hidden = !guardadas.length;
  document.body.classList.toggle('con-guardadas', !!guardadas.length);
  caja.innerHTML = `<p role="status">${nota || (guardadas.length === 1 ? '1 guardada. Sumá otra para comparar.' : `${guardadas.length} guardadas`)}</p>
    ${guardadas.length > 1 ? '<button class="boton claro" type="button" data-comparar>Comparar</button>' : ''}
    <a class="boton" href="${enlaceWhatsApp(`Hola, me interesan estas propiedades: ${guardadas.map(c => `${c} (${buscar(c).ti})`).join('; ')}. ¿Puedo visitarlas?`)}" target="_blank" rel="noopener">Consultar</a>`;
}

function comparar() {
  const l = guardadas.map(buscar);
  if (l.length < 2) { $('#comparar').close(); return; }
  // Un solo factor de escala para todos: así se nota la diferencia de tamaño.
  const piezas = l.map(p => p.lote ? [p.lote] : p.planos);
  const margen = pl => pl.balcon ? -pl.balcon[1] : 0;
  const anchoMax = Math.max(...piezas.flat().map(x => x.w));
  const fila = (t, f) => `<tr><th scope="row">${t}</th>${l.map(p => `<td>${f(p)}</td>`).join('')}</tr>`;
  $('#comparar').innerHTML = `<div class="barra"><h2 id="comparar-titulo">Comparar a la misma escala</h2><button class="cerrar" type="button" data-cerrar>Cerrar</button></div>
    <div class="tabla"><table style="--n:${l.length}"><thead><tr><td></td>${l.map(p => `<th scope="col"><a href="#${p.c.toLowerCase()}" data-ver="${p.c}">${esc(p.ti)}</a></th>`).join('')}</tr></thead><tbody>
    <tr class="planos"><th scope="row">Plano</th>${piezas.map((q, i) => `<td>${q.map(x => { const e = margen(x); return `<svg class="plano" role="img" aria-label="Plano de ${esc(l[i].ti)}, ${x.w} por ${x.h} metros" viewBox="-.2 ${-e - .2} ${x.w + .4} ${x.h + e + .4}" style="width:${x.w / anchoMax * 100}%">${l[i].lote ? dibujarLote(x) : dibujarPlano(x, { tam: 0 })}</svg>`; }).join('')}</td>`).join('')}</tr>
    ${fila('Precio', p => `<b>${precio(p)}</b>`)}${fila('Superficie', p => `${p.m.toLocaleString('es-PY')} m²`)}
    ${fila('Precio por m²', p => `${p.mon} ${Math.round(p.precio / p.m).toLocaleString('es-PY')}`)}
    ${fila('Zona', p => esc(p.z))}${fila('Dormitorios', p => p.d || 'No tiene')}${fila('Baños', p => p.b || 'No tiene')}${fila('Cocheras', p => p.g || 'No tiene')}
    ${fila('Tarde de verano', p => esc(tardeDeVerano(p)?.texto || (p.lote ? 'Terreno sin construir' : 'Sin plano cargado')))}
    ${fila('Lista', p => `<button class="quitar" type="button" data-guardar="${p.c}" aria-label="Quitar ${esc(p.ti)}">Quitar</button>`)}</tbody></table></div>`;
  if (!$('#comparar').open) $('#comparar').showModal();
}

/* ---------- Ficha ---------- */
function galeria(p) {
  const l = fotos(p);
  if (!l.length) return '';
  const img = (f, i) => `<img class="grande" src="${esc(f.g)}" ${i ? 'loading="lazy"' : ''} alt="${esc(p.alt)}${l.length > 1 ? `, foto ${i + 1} de ${l.length}` : ''}">`;
  return l.length === 1 ? img(l[0], 0) : `<div class="galeria"><div class="tira" tabindex="0" role="group" aria-label="${l.length} fotos">${l.map(img).join('')}</div>
    <div class="pasar"><button type="button" data-foto="-1">Anterior</button><span>1 de ${l.length}</span><button type="button" data-foto="1">Siguiente</button></div></div>`;
}

function fichaLote({ w, h }) {
  const ancho = Math.max(w, h), alto = Math.min(w, h), u = ancho / 30;
  const m = v => `${String(v).replace('.', ',')} m`;
  return `<div class="ficha-sol lote-solo"><h3>Medidas del terreno</h3><svg class="plano" role="img" aria-label="Lote de ${m(w)} por ${m(h)}" viewBox="${-4 * u} ${-.3 * u} ${ancho + 4.6 * u} ${alto + 2.6 * u}"><rect class="lote" width="${ancho}" height="${alto}"/><g font-size="${u}"><text x="${ancho / 2}" y="${alto + 1.7 * u}">${m(ancho)}</text><text x="${-2 * u}" y="${alto / 2 + .4 * u}">${m(alto)}</text></g></svg></div>`;
}

let panel = null;
function abrir(c) {
  const p = buscar(c);
  if (!p) return;
  const dlg = $('#ficha');
  dlg.innerHTML = `<div class="barra"><span>${p.c}</span><button class="guardar" type="button" data-guardar="${p.c}" aria-pressed="${guardadas.includes(p.c)}">${guardadas.includes(p.c) ? 'Guardada' : 'Guardar'}</button><button class="cerrar" type="button" data-cerrar>Cerrar</button></div>
    ${galeria(p)}
    <div class="cuerpo">
      <div><h2 id="ficha-titulo">${esc(p.ti)}</h2><p>${p.reservada ? 'Reservada. ' : ''}${esc(p.t)} en ${esc(p.z)}. ${datos(p).join(', ')}.</p>${p.desc ? `<p class="descripcion">${esc(p.desc)}</p>` : ''}</div>
      <div class="accion"><p class="precio">${precio(p)}</p>
        <a class="boton" href="${enlaceWhatsApp(`Hola, quiero visitar la propiedad ${p.c}: ${p.ti}, en ${p.z} (${precio(p)}).`)}" target="_blank" rel="noopener">Pedir una visita</a>
        <a class="enlace" href="#costos" data-calcular="${p.c}">Calcular cuánto necesito</a></div>
    </div>
    ${p.planos.length ? '<div class="ficha-sol"><h3>Plano y sol según la hora</h3><div id="ficha-panel"></div></div>' : p.lote ? fichaLote(p.lote) : ''}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  const tira = dlg.querySelector('.tira');
  tira?.addEventListener('scroll', () => { dlg.querySelector('.pasar span').textContent = `${Math.round(tira.scrollLeft / tira.clientWidth) + 1} de ${tira.children.length}`; }, { passive: true });
  panel = p.planos.length ? panelSol($('#ficha-panel'), p, 'ficha') : null;
  if (location.hash !== `#${c.toLowerCase()}`) history.replaceState(null, '', `#${c.toLowerCase()}`);
}
const desdeHash = () => { const c = location.hash.slice(1).toUpperCase(); if (buscar(c)) abrir(c); };

export function iniciarCatalogo(alCalcular) {
  armarFiltro($('#filtro-portada'), true);
  armarFiltro($('#filtro-catalogo'), false);
  pintar(); pintarGuardadas();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ver],[data-guardar],[data-comparar],[data-cerrar],[data-calcular],[data-foto]');
    if (!b) return;
    const d = b.dataset;
    if (d.ver) { e.preventDefault(); $('#comparar').close(); abrir(d.ver); }
    if (d.guardar) { alternar(d.guardar); if ($('#comparar').open) comparar(); }
    if (d.foto) { const t = $('#ficha .tira'); t.scrollBy({ left: d.foto * t.clientWidth }); }
    if ('comparar' in d) comparar();
    if ('cerrar' in d) b.closest('dialog').close();
    if (d.calcular) { e.preventDefault(); $('#ficha').close(); alCalcular(d.calcular); $('#costos').scrollIntoView(); }
  });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('#ficha').addEventListener('close', () => { panel = null; if (buscar(location.hash.slice(1).toUpperCase())) history.replaceState(null, '', location.pathname + location.search); });
  addEventListener('hashchange', desdeHash);
  addEventListener('resize', () => panel?.redibujar());
  desdeHash();
}
