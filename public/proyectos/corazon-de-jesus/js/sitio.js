import { CENTRO, DIAS, ESPECIALIDADES, PROFESIONALES, nombreCompleto, minutos, tramosTexto, atienden, enlaceWhatsapp } from './datos.js';
import { iniciarMovimiento } from './movimiento.js';

const $ = (s, base = document) => base.querySelector(s);
const $$ = (s, base = document) => [...base.querySelectorAll(s)];
const crear = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
};

/* ---------- Hora de Paraguay y próximo día de atención ---------- */
function ahoraEnParaguay() {
  const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Asuncion', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday), min: Number(partes.hour) * 60 + Number(partes.minute) };
}

function jornada({ dia, min }) {
  const hoy = CENTRO.horario[dia];
  if (hoy && min < minutos(hoy[1])) {
    const abierto = min >= minutos(hoy[0]);
    return { dia, abierto, titulo: 'Hoy atienden', estado: abierto ? `Abierto ahora, hasta las ${hoy[1]}` : `Hoy abrimos a las ${hoy[0]}` };
  }
  let sig = dia, saltos = 0;
  do { sig = (sig + 1) % 7; saltos += 1; } while (!CENTRO.horario[sig]);
  const cuando = saltos === 1 ? 'Mañana' : `El ${DIAS[sig].toLowerCase()}`;
  return { dia: sig, abierto: false, titulo: `${cuando} atienden`, estado: `Cerrado. ${cuando} abrimos a las ${CENTRO.horario[sig][0]}` };
}

const reloj = ahoraEnParaguay();
const actual = jornada(reloj);

/* ---------- Portada: quién atiende hoy ---------- */
function iniciarPortada() {
  const estado = $('#estado');
  estado.textContent = actual.estado;
  estado.classList.toggle('abierto', actual.abierto);
  $('#hoy-titulo').textContent = actual.titulo;
  const lista = atienden(actual.dia);
  const fotos = lista.map((p) => {
    const item = crear('li');
    const enlace = crear('a');
    enlace.href = '#turno';
    enlace.dataset.profesional = p.id;
    enlace.dataset.dia = actual.dia;
    const img = crear('img');
    Object.assign(img, { src: `/proyectos/corazon-de-jesus/img/${p.id}.webp`, alt: '', width: 560, height: 560 });
    const horas = crear('span', 'horas');
    horas.append(...p.horario[actual.dia].map((t) => crear('span', '', tramosTexto([t]))));
    enlace.append(img, crear('b', '', nombreCompleto(p)), horas);
    item.append(enlace);
    return item;
  });
  if (lista.length < 6) {
    const item = crear('li', lista.length === 4 ? 'resto doble' : 'resto');
    const enlace = crear('a', '', 'Ver toda la semana');
    enlace.href = '#semana';
    item.append(enlace);
    fotos.push(item);
  }
  $('#hoy').replaceChildren(...fotos);
}

/* ---------- Semana: barras horarias por día ---------- */
const INICIO = 7 * 60, FIN = 19 * 60;
const pct = (min) => ((min - INICIO) / (FIN - INICIO)) * 100;

function mostrarDia(dia) {
  $$('#dias button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dia) === dia)));
  const [abre, cierra] = CENTRO.horario[dia];
  $('#dia-resumen').textContent = `${DIAS[dia]}: el centro abre de ${abre} a ${cierra}.`;
  $('#barras').replaceChildren(...atienden(dia).map((p, orden) => {
    const fila = crear('li');
    fila.style.setProperty('--fila', orden);
    const boton = crear('button', 'fila');
    boton.type = 'button';
    boton.dataset.profesional = p.id;
    boton.dataset.dia = dia;
    const img = crear('img');
    Object.assign(img, { src: `/proyectos/corazon-de-jesus/img/${p.id}-s.webp`, alt: '', width: 48, height: 48, loading: 'lazy' });
    const quien = crear('span', 'fila-quien');
    quien.append(crear('b', '', nombreCompleto(p)), crear('span', '', tramosTexto(p.horario[dia])));
    const pista = crear('span', 'pista');
    p.horario[dia].forEach(([a, b]) => {
      const barra = crear('i', p.esp.length ? '' : 'suave');
      barra.style.left = `${pct(minutos(a))}%`;
      barra.style.width = `${pct(minutos(b)) - pct(minutos(a))}%`;
      pista.append(barra);
    });
    if (dia === reloj.dia && actual.abierto) {
      const linea = crear('em');
      linea.style.left = `${pct(reloj.min)}%`;
      pista.append(linea);
    }
    boton.append(img, quien, pista, crear('span', 'fila-ir', 'Pedir turno'));
    fila.append(boton);
    return fila;
  }));
}

/* ---------- Turno: arma el mensaje de WhatsApp ---------- */
const f = { motivo: $('#motivo'), profesional: $('#profesional'), dia: $('#dia'), momento: $('#momento'), nombre: $('#nombre') };
const INDIFERENTE = 'Me da igual';
const buscar = (id) => PROFESIONALES.find((p) => p.id === id);

function opciones(select, lista, vacia) {
  const previo = select.value;
  select.replaceChildren(new Option(vacia, ''), ...lista.map(([v, t]) => new Option(t, v)));
  select.value = lista.some(([v]) => String(v) === previo) ? previo : '';
}

const candidatos = () => PROFESIONALES.filter((p) => !f.motivo.value || p.esp.includes(f.motivo.value));

function actualizarProfesionales() {
  opciones(f.profesional, candidatos().map((p) => [p.id, nombreCompleto(p)]), INDIFERENTE);
}

function actualizarDias() {
  const base = f.profesional.value ? [buscar(f.profesional.value)] : candidatos();
  opciones(f.dia, Object.entries(DIAS).filter(([d]) => base.some((p) => p.horario[d])), 'Elegí un día');
}

function actualizarMomentos() {
  const base = f.profesional.value ? [buscar(f.profesional.value)] : candidatos();
  const tramos = base.flatMap((p) => p.horario[f.dia.value] ?? []);
  const lista = [];
  if (!f.dia.value || tramos.some(([a]) => minutos(a) < 720)) lista.push(['por la mañana', 'Por la mañana']);
  if (!f.dia.value || tramos.some(([, b]) => minutos(b) > 780)) lista.push(['por la tarde', 'Por la tarde']);
  opciones(f.momento, lista, INDIFERENTE);
}

function componerMensaje() {
  const motivo = ESPECIALIDADES.find((e) => e.id === f.motivo.value);
  const p = buscar(f.profesional.value);
  const nombre = f.nombre.value.trim().replace(/\s+/g, ' ');
  const lineas = [`Hola${nombre ? `, soy ${nombre}` : ''}. Quiero pedir un turno.`];
  lineas.push(`Motivo: ${motivo ? motivo.nombre : 'necesito orientación'}.`);
  if (p) lineas.push(`Con: ${nombreCompleto(p)}.`);
  if (f.dia.value) lineas.push(`Día: ${DIAS[f.dia.value].toLowerCase()}${f.momento.value ? `, ${f.momento.value}` : ''}.`);
  return lineas.join('\n');
}

function actualizarTurno() {
  actualizarProfesionales();
  actualizarDias();
  actualizarMomentos();
  const mensaje = componerMensaje();
  $('#mensaje').textContent = mensaje;
  $('#enviar').href = enlaceWhatsapp(mensaje);
}

function marcarError(campo, hay) {
  campo.setAttribute('aria-invalid', String(hay));
  $(`#${campo.id}-error`).hidden = !hay;
}

function irAlTurno({ motivo = '', profesional = '', dia = '' }) {
  f.motivo.value = motivo;
  actualizarProfesionales();
  f.profesional.value = profesional;
  actualizarDias();
  f.dia.value = String(dia);
  if (dia) marcarError(f.dia, false);
  actualizarTurno();
  $('#turno').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  (dia ? f.nombre : f.motivo).focus({ preventScroll: true });
}

function iniciarTurno() {
  Object.values(f).forEach((campo) => campo.addEventListener('input', () => {
    if (campo.value.trim() && $(`#${campo.id}-error`)) marcarError(campo, false);
    actualizarTurno();
  }));
  $('#formulario').addEventListener('submit', (e) => { e.preventDefault(); $('#enviar').click(); });
  $('#enviar').addEventListener('click', (e) => {
    const faltan = [f.dia, f.nombre].filter((c) => !c.value.trim());
    [f.dia, f.nombre].forEach((c) => marcarError(c, faltan.includes(c)));
    if (faltan.length) { e.preventDefault(); faltan[0].focus(); }
  });
  document.addEventListener('click', (e) => {
    const origen = e.target.closest('[data-profesional], [data-motivo]');
    if (!origen) return;
    e.preventDefault();
    irAlTurno(origen.dataset);
  });
  actualizarTurno();
}

/* ---------- Menú móvil ---------- */
function iniciarMenu() {
  const boton = $('#menu-boton');
  const cerrar = () => { boton.setAttribute('aria-expanded', 'false'); $('#menu').classList.remove('abierto'); };
  boton.addEventListener('click', () => {
    const abrir = boton.getAttribute('aria-expanded') !== 'true';
    boton.setAttribute('aria-expanded', String(abrir));
    $('#menu').classList.toggle('abierto', abrir);
  });
  $('#menu').addEventListener('click', (e) => e.target.closest('a') && cerrar());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') { cerrar(); boton.focus(); } });
}

iniciarPortada();
$$('#dias button').forEach((b) => b.addEventListener('click', () => mostrarDia(Number(b.dataset.dia))));
mostrarDia(actual.dia);
iniciarTurno();
iniciarMenu();
iniciarMovimiento();
