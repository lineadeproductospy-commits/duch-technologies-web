/* Dibujo del plano y panel de sol (se usa en la sección «Sol en casa» y en cada ficha). */
import { esc } from './texto.js';
import { sol, manchas, segmento, comoHora } from './sol.js';

const RAD = Math.PI / 180;
const n = v => +v.toFixed(3);
const puntos = p => p.map(a => a.map(n).join(',')).join(' ');

function etiqueta([nombre, x, y, w, h], tam) {
  if (h < 1.8 || (nombre === 'Pasillo' && h < 2.2)) return ''; // en un pasillo el nombre se encima con las puertas
  const ancho = t => t.length * tam * .54;
  const corto = nombre.replace('Dormitorio principal', 'Principal').replace('Dormitorio', 'Dorm.').replace(' comedor', '').replace('Ambiente único', 'Ambiente');
  for (const t of [nombre, corto]) {
    if (ancho(t) < w - .3 && h > tam * 1.4) return `<text x="${n(x + w / 2)}" y="${n(y + h / 2 + tam * .35)}">${esc(t)}</text>`;
    const [a, ...r] = t.split(' '), b = r.join(' ');
    if (b && Math.max(ancho(a), ancho(b)) < w - .3 && h > tam * 2.6)
      return `<text x="${n(x + w / 2)}" y="${n(y + h / 2 - tam * .2)}">${esc(a)}<tspan x="${n(x + w / 2)}" dy="${n(tam * 1.1)}">${esc(b)}</tspan></text>`;
  }
  return '';
}

/* Devuelve el interior de un <svg>. tam: alto de letra en metros (0 = sin nombres). */
export function dibujarPlano(plano, { tam = .45 } = {}) {
  const { w, h } = plano;
  const pared = plano.ambientes.map(([, x, y, a, b]) => `<rect x="${x}" y="${y}" width="${a}" height="${b}"/>`).join('');
  const puertas = plano.puertas.map(([x, y, s, l]) => {
    const abierta = s === 'h' ? `M${x} ${y}v${-l}A${l} ${l} 0 0 1 ${n(x + l)} ${y}` : `M${x} ${y}h${-l}A${l} ${l} 0 0 0 ${x} ${n(y + l)}`;
    const vano = s === 'h' ? `M${x} ${y}h${l}` : `M${x} ${y}v${l}`;
    return `<path class="vano" d="${vano}"/>${l < 1.05 ? `<path class="hoja" d="${abierta}"/>` : ''}`;
  }).join('');
  const vidrios = plano.aberturas.map(a => { const [p, q] = segmento(plano, a); return `<path class="vano" d="M${p}L${q}"/><path class="vidrio" d="M${p}L${q}"/>`; }).join('');
  const balcon = plano.balcon ? `<rect class="balcon" x="${plano.balcon[0]}" y="${plano.balcon[1]}" width="${plano.balcon[2]}" height="${plano.balcon[3]}"/>` : '';
  return `${balcon}<rect class="piso" width="${w}" height="${h}"/><g class="manchas"></g><g class="paredes">${pared}</g>${puertas}${vidrios}
    ${tam ? `<g class="nombres" font-size="${n(tam)}">${plano.ambientes.map(a => etiqueta(a, tam)).join('')}</g>` : ''}`;
}

export function dibujarLote({ w, h }) {
  return `<rect class="lote" width="${w}" height="${h}"/>`;
}

const DESDE = 6, HASTA = 20;
const MARGEN = 3.1;

export function panelSol(caja, prop, id) {
  let hora = 16, estacion = 'verano', piso = 0;
  caja.innerHTML = `<div class="panel-sol">
    <figure><svg class="plano" role="img"></svg><figcaption></figcaption></figure>
    <div class="mandos">
      <div class="linea">
        <div class="opciones" role="group" aria-label="Época del año"><button type="button" data-e="verano">Verano</button><button type="button" data-e="invierno">Invierno</button></div>
        ${prop.planos.length > 1 ? `<div class="opciones" role="group" aria-label="Piso">${prop.planos.map((p, i) => `<button type="button" data-p="${i}">${esc(p.nombre)}</button>`).join('')}</div>` : ''}
      </div>
      <p class="lectura" aria-live="polite"></p>
      <div class="dia">
        <label class="oculto" for="${id}-hora">Hora del día</label>
        <input id="${id}-hora" type="range" min="${DESDE}" max="${HASTA}" step=".25">
        <div class="marcas" aria-hidden="true">${[6, 8, 10, 12, 14, 16, 18, 20].map(h => `<span>${h}</span>`).join('')}</div>
        <div class="franjas"></div>
      </div>
    </div></div>`;
  const $ = s => caja.querySelector(s);
  const svg = $('.plano'), rango = $('input');

  function base() {
    const pl = prop.planos[piso];
    const vista = [-MARGEN, -MARGEN, pl.w + MARGEN * 2, pl.h + MARGEN * 2];
    svg.setAttribute('viewBox', vista.join(' '));
    const pxPorMetro = (svg.clientWidth || 340) / vista[2];
    const tam = Math.max(.4, 12 / pxPorMetro);
    svg.innerHTML = `<path class="rayos"/>${dibujarPlano(pl, { tam })}<g class="astro"><circle r="${n(Math.max(.55, 10 / pxPorMetro))}"/></g>
      <g class="norte" transform="translate(${n(pl.w + MARGEN - 1)} ${n(pl.h + MARGEN - 1.1)}) rotate(${-pl.norte})"><path d="M0-.95.4.5 0 .2-.4.5z"/></g>`;
    // Franjas: cuándo hay sol directo en cada ambiente con ventana.
    const con = [...new Set(pl.aberturas.map(a => pl.ambientes[a[0]][0]))];
    const pasos = [];
    for (let h = DESDE; h < HASTA; h += .25) pasos.push([h, new Set(manchas(pl, h, estacion).filter(m => m.area > .3).map(m => m.ambiente))]);
    $('.franjas').innerHTML = con.map(a => {
      const min = pasos.filter(p => p[1].has(a)).length * 15;
      const tramos = []; let ini = null;
      [...pasos, [HASTA, new Set()]].forEach(([h, s]) => { if (s.has(a) && ini === null) ini = h; if (!s.has(a) && ini !== null) { tramos.push([ini, h]); ini = null; } });
      const pct = v => (v - DESDE) / (HASTA - DESDE) * 100;
      return `<div class="franja" data-a="${esc(a)}"><span>${esc(a)}</span><b>${min ? comoDuracion(min) : 'sin sol'}</b><i>${tramos.map(([x, y]) => `<u style="left:${n(pct(x))}%;width:${n(pct(y) - pct(x))}%"></u>`).join('')}</i></div>`;
    }).join('');
    caja.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === estacion));
    caja.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === piso));
    mover();
  }

  function mover() {
    const pl = prop.planos[piso];
    const { altura, rumbo } = sol(hora, estacion);
    const m = manchas(pl, hora, estacion);
    svg.querySelector('.manchas').innerHTML = m.map(x => `<polygon points="${puntos(x.puntos)}"/>`).join('');
    // El sol se ubica en el borde del dibujo, en su rumbo real.
    const rel = rumbo - pl.norte * RAD, dx = Math.sin(rel), dy = -Math.cos(rel);
    const mx = pl.w / 2 + MARGEN - 1, my = pl.h / 2 + MARGEN - 1;
    const t = Math.min(mx / Math.abs(dx || 1e-6), my / Math.abs(dy || 1e-6));
    const x = pl.w / 2 + dx * t, y = pl.h / 2 + dy * t;
    const astro = svg.querySelector('.astro');
    astro.setAttribute('transform', `translate(${n(x)} ${n(y)})`);
    const dia = altura > 0;
    svg.classList.toggle('noche', !dia);
    svg.querySelector('.rayos').setAttribute('d', dia ? `M${n(x)} ${n(y)}L${n(pl.w / 2)} ${n(pl.h / 2)}` : '');
    const nombres = [...new Set(m.filter(z => z.area > .3).map(z => z.ambiente))];
    const lista = nombres.map(a => a.replace(/^(\p{Lu})/u, c => c.toLowerCase())).join(', ').replace(/, ([^,]*)$/, ' y $1');
    const texto = !dia ? 'ya no hay sol' : nombres.length ? `sol directo en ${lista}` : 'ningún ambiente recibe sol directo';
    $('.lectura').innerHTML = `<b>${comoHora(hora)}</b> ${!dia && hora < 12 ? 'todavía no salió el sol' : esc(texto)}`;
    svg.setAttribute('aria-label', `Plano de ${prop.ti}. A las ${comoHora(hora)} en ${estacion}: ${texto}.`);
    rango.value = hora;
    rango.setAttribute('aria-valuetext', `${comoHora(hora)}, ${texto}`);
    caja.style.setProperty('--hora', (hora - DESDE) / (HASTA - DESDE));
    caja.querySelectorAll('.franja').forEach(f => f.classList.toggle('ahora', nombres.includes(f.dataset.a)));
  }

  $('figcaption').textContent = `${prop.c}, ${prop.m.toLocaleString('es-PY')} m². La flecha marca el norte.`;
  rango.addEventListener('input', () => { hora = +rango.value; mover(); });
  caja.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { estacion = b.dataset.e; base(); }));
  caja.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { piso = +b.dataset.p; base(); }));
  base();
  return { redibujar: base };
}

export function comoDuracion(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
}
