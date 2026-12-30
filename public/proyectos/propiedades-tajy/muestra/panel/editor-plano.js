/* Editor de planos: ambientes que se dibujan, se mueven y se estiran, con ventanas y puertas.
   Adentro, ventanas y puertas van pegadas a un ambiente; al guardar se pasan al formato de la página. */
import { esc } from '../js/texto.js';
import { dibujarPlano, panelSol } from '../js/plano.js';

const PASO = .25, MIN = 1;
const ajustar = v => Math.round(v / PASO) * PASO;
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = v => Math.round(v * 100) / 100;
const NOMBRES = ['Living comedor', 'Cocina', 'Dormitorio principal', 'Dormitorio 2', 'Dormitorio 3', 'Baño', 'Baño 2', 'Lavadero', 'Escritorio', 'Quincho', 'Entrada', 'Pasillo', 'Depósito'];
const RUMBOS = [[0, 'Al norte'], [45, 'Al nordeste'], [90, 'Al este'], [135, 'Al sudeste'], [180, 'Al sur'], [225, 'Al sudoeste'], [270, 'Al oeste'], [315, 'Al noroeste']];

export const PLANTILLAS = {
  'Un ambiente': { nombre: 'Planta', norte: 0, w: 7, h: 6, ambientes: [['Ambiente único', 0, 0, 7, 3.75], ['Cocina', 0, 3.75, 4.5, 2.25], ['Baño', 4.5, 3.75, 2.5, 2.25]], aberturas: [[0, 'a', 1, 3, 'p', 1.2]], puertas: [[1, 3.75, 'h', 2], [5.25, 3.75, 'h', .8]] },
  'Dos dormitorios': { nombre: 'Planta', norte: 0, w: 10, h: 6.5, ambientes: [['Living comedor', 0, 0, 5, 4], ['Cocina', 0, 4, 3, 2.5], ['Baño', 3, 4, 2, 2.5], ['Dormitorio principal', 5, 0, 5, 3.5], ['Dormitorio 2', 5, 3.5, 5, 3]], aberturas: [[0, 'a', 1, 3, 'p', 1.2], [3, 'a', 1.5, 2, 'v', .3], [4, 'd', .75, 1.5, 'v', .3]], puertas: [[1, 4, 'h', 1], [3.5, 4, 'h', .8], [5, 2.25, 'v', .9]] },
  'Tres dormitorios': { nombre: 'Planta', norte: 0, w: 15, h: 10, ambientes: [['Living comedor', 0, 0, 7, 6], ['Cocina', 7, 0, 4, 4], ['Pasillo', 7, 4, 4, 2], ['Dormitorio principal', 11, 0, 4, 5], ['Dormitorio 2', 0, 6, 4, 4], ['Lavadero', 4, 6, 3, 4], ['Baño', 7, 6, 2, 4], ['Baño 2', 9, 6, 2, 4], ['Dormitorio 3', 11, 5, 4, 5]], aberturas: [[0, 'a', 1.5, 4, 'p', 1.2], [1, 'a', 1, 2, 'v', .6], [3, 'a', 1, 2, 'v', .6], [4, 'i', 1, 2, 'v', .6], [8, 'd', 1.5, 2, 'v', .6]], puertas: [[7, 1.5, 'v', 1.2], [7, 4.5, 'v', 1], [11, 4, 'v', .9], [11, 5, 'v', .9], [7.5, 6, 'h', .8], [9.5, 6, 'h', .8], [2, 6, 'h', .9], [5, 6, 'h', .9]] },
};

const LADOS = { a: r => ({ x: r.x, y: r.y, s: 'h', l: r.w }), b: r => ({ x: r.x, y: r.y + r.h, s: 'h', l: r.w }), i: r => ({ x: r.x, y: r.y, s: 'v', l: r.h }), d: r => ({ x: r.x + r.w, y: r.y, s: 'v', l: r.h }) };

function abrirPlano(p) {
  const amb = p.ambientes.map(([n, x, y, w, h]) => ({ n, x, y, w, h }));
  const marcas = p.aberturas.map(([i, lado, o, l, t, alero]) => ({ r: amb[i], lado, o, l, t, alero }));
  for (const [x, y, s, l] of p.puertas) {
    // Pared a la que pertenece cada puerta: la del ambiente que más la contiene.
    let mejor = null;
    for (const r of amb) for (const lado of 'abid') {
      const q = LADOS[lado](r);
      if (q.s !== s || Math.abs(s === 'h' ? q.y - y : q.x - x) > .13) continue;
      const o = s === 'h' ? x - q.x : y - q.y, dentro = Math.min(q.l, o + l) - Math.max(0, o);
      if (dentro > (mejor?.dentro ?? 0)) mejor = { dentro, r, lado, o };
    }
    if (mejor) marcas.push({ r: mejor.r, lado: mejor.lado, o: mejor.o, l, t: 'c', alero: 0 });
  }
  return { nombre: p.nombre, norte: p.norte, balcon: p.balcon, amb, marcas };
}

function cerrarPlano(e) {
  const x0 = Math.min(...e.amb.map(r => r.x)), y0 = Math.min(...e.amb.map(r => r.y));
  const w = r2(Math.max(...e.amb.map(r => r.x + r.w)) - x0), h = r2(Math.max(...e.amb.map(r => r.y + r.h)) - y0);
  return {
    nombre: e.nombre.trim() || 'Planta', norte: e.norte, w, h,
    ambientes: e.amb.map(r => [r.n.trim() || 'Ambiente', r2(r.x - x0), r2(r.y - y0), r.w, r.h]),
    aberturas: e.marcas.filter(m => m.t !== 'c').map(m => [e.amb.indexOf(m.r), m.lado, r2(m.o), r2(m.l), m.t, m.alero]),
    puertas: e.marcas.filter(m => m.t === 'c').map(m => { const q = LADOS[m.lado](m.r); return [r2(q.x - x0 + (q.s === 'h' ? m.o : 0)), r2(q.y - y0 + (q.s === 'v' ? m.o : 0)), q.s, r2(m.l)]; }),
  };
}

export function editorPlano(caja, planos, alCambiar) {
  let pisos = planos.map(abrirPlano), n = 0, modo = 'mover', sel = null, arrastre = null, campo = null;
  const piso = () => pisos[n];
  const listo = () => pisos.filter(p => p.amb.length).map(cerrarPlano);
  const avisar = () => { alCambiar(listo()); };

  function pintarTodo() {
    if (!pisos.length) {
      caja.innerHTML = `<p>El plano es opcional. Si lo cargás, la página muestra por dónde entra el sol según la hora. Empezá con el que más se parezca y después lo ajustás.</p>
        <div class="fila">${Object.keys(PLANTILLAS).map(k => `<button type="button" class="secundario" data-plantilla="${k}">${k}</button>`).join('')}</div>`;
      return;
    }
    const p = piso();
    const rumbos = RUMBOS.some(r => r[0] === p.norte) ? RUMBOS : [...RUMBOS, [p.norte, `Otro: ${p.norte}°`]];
    caja.innerHTML = `<div class="fila pisos">${pisos.map((q, i) => `<button type="button" class="secundario" data-piso="${i}" aria-pressed="${i === n}">${esc(q.nombre || 'Piso')}</button>`).join('')}${pisos.length < 4 ? '<button type="button" class="enlace-boton" data-mas>Sumar un piso</button>' : ''}<button type="button" class="enlace-boton" data-sin>Quitar este piso</button></div>
      <div class="editor">
        <div>
          <div class="herramientas" role="group" aria-label="Herramienta">${[['mover', 'Mover'], ['nuevo', 'Ambiente'], ['v', 'Ventana'], ['p', 'Puerta vidriada'], ['c', 'Puerta']].map(([k, t]) => `<button type="button" class="secundario" data-modo="${k}" aria-pressed="${k === modo}">${t}</button>`).join('')}</div>
          <p class="ayuda" id="plano-ayuda" aria-live="polite"></p>
          <svg class="plano lienzo" aria-label="Dibujo del plano" aria-describedby="plano-ayuda" role="group"></svg>
        </div>
        <div class="lado"><div id="plano-sel"></div>
          <label class="campo" for="plano-nombre">Nombre del piso<input id="plano-nombre" type="text" maxlength="30" value="${esc(p.nombre)}"></label>
          <label class="campo" for="plano-norte">¿Hacia dónde mira la pared de arriba?<select id="plano-norte">${rumbos.map(([v, t]) => `<option value="${v}" ${v === p.norte ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <p class="ayuda">Se ve con la brújula del celular, parado adentro y mirando esa pared.</p>
          <p id="plano-suma"></p></div>
      </div>
      <details class="previa"><summary>Ver cómo entra el sol</summary><div id="plano-previa"></div></details>`;
    caja.querySelector('.previa').addEventListener('toggle', previa);
    dibujar(); pintarSeleccion();
  }

  function previa() {
    const d = caja.querySelector('.previa');
    if (d?.open && piso().amb.length) panelSol(caja.querySelector('#plano-previa'), { c: 'Vista previa', ti: 'esta propiedad', m: suma(), planos: listo() }, 'previa');
  }
  const suma = () => r2(pisos.flatMap(p => p.amb).reduce((s, r) => s + r.w * r.h, 0));

  function dibujar() {
    const p = piso(), svg = caja.querySelector('.lienzo');
    if (!arrastre) { // Mientras se arrastra, el campo de dibujo no cambia de tamaño.
      const x1 = Math.max(10, ...p.amb.map(r => r.x + r.w)), y1 = Math.max(8, ...p.amb.map(r => r.y + r.h));
      const x0 = Math.min(0, ...p.amb.map(r => r.x)), y0 = Math.min(0, ...p.amb.map(r => r.y));
      campo = [x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4];
    }
    svg.setAttribute('viewBox', campo.join(' '));
    const px = (svg.clientWidth || 340) / campo[2], tam = Math.max(.4, 12 / px), mano = 22 / px;
    const abs = { w: 0, h: 0, ambientes: p.amb.map(r => [r.n, r.x, r.y, r.w, r.h]), aberturas: p.marcas.filter(m => m.t !== 'c').map(m => [p.amb.indexOf(m.r), m.lado, m.o, m.l, m.t, 0]), puertas: p.marcas.filter(m => m.t === 'c').map(m => { const q = LADOS[m.lado](m.r); return [q.x + (q.s === 'h' ? m.o : 0), q.y + (q.s === 'v' ? m.o : 0), q.s, m.l]; }) };
    const lineas = [];
    for (let x = Math.ceil(campo[0]); x <= campo[0] + campo[2]; x++) lineas.push(`M${x} ${campo[1]}v${campo[3]}`);
    for (let y = Math.ceil(campo[1]); y <= campo[1] + campo[3]; y++) lineas.push(`M${campo[0]} ${y}h${campo[2]}`);
    const linea = m => { const q = LADOS[m.lado](m.r), x = q.x + (q.s === 'h' ? m.o : 0), y = q.y + (q.s === 'v' ? m.o : 0); return `M${x} ${y}${q.s}${m.l}`; };
    svg.innerHTML = `<path class="cuadricula" d="${lineas.join('')}"/>
      ${p.amb.map((r, i) => `<rect class="toque" data-r="${i}" tabindex="0" role="button" aria-label="${esc(r.n)}, ${r.w} por ${r.h} metros" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`).join('')}
      <g class="dibujo">${dibujarPlano(abs, { tam })}</g>
      ${p.marcas.map((m, i) => `<path class="toque-marca ${sel === m ? 'elegida' : ''}" data-m="${i}" stroke-width="${Math.max(.5, mano)}" d="${linea(m)}"/>`).join('')}
      ${sel?.n !== undefined ? `<rect class="elegido" x="${sel.x}" y="${sel.y}" width="${sel.w}" height="${sel.h}"/><circle class="esquina" data-esquina r="${mano / 2}" cx="${sel.x + sel.w}" cy="${sel.y + sel.h}"/>` : ''}`;
    caja.querySelector('#plano-ayuda').textContent = {
      mover: 'Tocá un ambiente para elegirlo. Arrastralo para moverlo, o estirá el círculo de la esquina.',
      nuevo: 'Arrastrá sobre la cuadrícula para dibujar un ambiente. Cada cuadro es un metro.',
      v: 'Tocá la pared de afuera donde va la ventana.', p: 'Tocá la pared de afuera donde va la puerta de vidrio o el ventanal.', c: 'Tocá la pared donde va la puerta.',
    }[modo];
    caja.querySelector('#plano-suma').textContent = `Los pisos suman ${suma().toLocaleString('es-PY')} m².`;
  }

  const num = (id, t, v, min, max, paso = .25) => `<label class="campo" for="${id}">${t}<input id="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${paso}" value="${v}"></label>`;
  function pintarSeleccion() {
    const d = caja.querySelector('#plano-sel');
    if (!sel) { d.innerHTML = ''; return; }
    if (sel.n !== undefined) d.innerHTML = `<label class="campo" for="amb-n">Ambiente<input id="amb-n" type="text" list="amb-nombres" maxlength="30" value="${esc(sel.n)}"></label><datalist id="amb-nombres">${NOMBRES.map(x => `<option>${x}</option>`).join('')}</datalist>
      <div class="dos">${num('amb-w', 'Ancho en m', sel.w, MIN, 40)}${num('amb-h', 'Largo en m', sel.h, MIN, 40)}</div><button type="button" class="enlace-boton" data-borrar>Borrar este ambiente</button>`;
    else d.innerHTML = `<p><b>${{ v: 'Ventana', p: 'Puerta vidriada', c: 'Puerta' }[sel.t]}</b> en ${esc(sel.r.n)}</p><div class="dos">${num('mar-l', 'Largo en m', sel.l, .4, 6, .1)}${sel.t !== 'c' ? num('mar-a', 'Alero en m', sel.alero, 0, 6, .1) : ''}</div><button type="button" class="enlace-boton" data-borrar>Borrar</button>`;
  }

  const encajar = m => { const q = LADOS[m.lado](m.r); m.l = Math.min(m.l, q.l); m.o = r2(limitar(m.o, 0, q.l - m.l)); };
  const punto = e => { const svg = caja.querySelector('.lienzo'); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };

  function ponerMarca(x, y) {
    let mejor = null;
    for (const r of piso().amb) for (const lado of 'abid') {
      const q = LADOS[lado](r), largo = q.s === 'h' ? x - q.x : y - q.y, lejos = Math.abs(q.s === 'h' ? y - q.y : x - q.x);
      if (largo < -.3 || largo > q.l + .3) continue;
      if (lejos < (mejor?.lejos ?? 1.2)) mejor = { lejos, r, lado, o: largo };
    }
    if (!mejor) return;
    const l = { v: 1.5, p: 2.5, c: .9 }[modo];
    sel = { r: mejor.r, lado: mejor.lado, o: ajustar(mejor.o - l / 2), l, t: modo, alero: { v: .3, p: 1, c: 0 }[modo] };
    encajar(sel); piso().marcas.push(sel);
    dibujar(); pintarSeleccion(); avisar();
  }

  caja.addEventListener('pointerdown', e => {
    if (!e.target.closest?.('.lienzo') || e.button) return;
    e.preventDefault();
    const [x, y] = punto(e), d = e.target.dataset;
    if ('vpc'.includes(modo)) return ponerMarca(x, y);
    if (modo === 'nuevo') {
      if (piso().amb.length >= 25) return;
      sel = { n: 'Ambiente', x: ajustar(x), y: ajustar(y), w: MIN, h: MIN };
      piso().amb.push(sel);
      arrastre = { tipo: 'nuevo', x: sel.x, y: sel.y };
    } else if ('esquina' in d) arrastre = { tipo: 'estirar' };
    else if (d.m) sel = piso().marcas[+d.m];
    else if (d.r) { sel = piso().amb[+d.r]; arrastre = { tipo: 'mover', dx: x - sel.x, dy: y - sel.y }; }
    else sel = null;
    if (arrastre) caja.querySelector('.lienzo').setPointerCapture(e.pointerId);
    dibujar(); pintarSeleccion();
  });
  caja.addEventListener('pointermove', e => {
    if (!arrastre) return;
    const [x, y] = punto(e);
    if (arrastre.tipo === 'mover') { sel.x = ajustar(x - arrastre.dx); sel.y = ajustar(y - arrastre.dy); }
    else if (arrastre.tipo === 'estirar') { sel.w = limitar(ajustar(x - sel.x), MIN, 40); sel.h = limitar(ajustar(y - sel.y), MIN, 40); }
    else {
      const a = ajustar(x), b = ajustar(y);
      sel.w = Math.max(MIN, Math.abs(a - arrastre.x)); sel.h = Math.max(MIN, Math.abs(b - arrastre.y));
      sel.x = a < arrastre.x ? arrastre.x - sel.w : arrastre.x; sel.y = b < arrastre.y ? arrastre.y - sel.h : arrastre.y;
    }
    piso().marcas.filter(m => m.r === sel).forEach(encajar);
    dibujar();
  });
  const soltar = () => {
    if (!arrastre) return;
    const nuevo = arrastre.tipo === 'nuevo';
    arrastre = null;
    if (nuevo) { modo = 'mover'; pintarTodo(); caja.querySelector('#amb-n').select(); } else { dibujar(); pintarSeleccion(); }
    avisar();
  };
  caja.addEventListener('pointerup', soltar);
  caja.addEventListener('pointercancel', soltar);
  // Con teclado: Enter elige el ambiente, las flechas lo mueven.
  caja.addEventListener('keydown', e => {
    const i = e.target.dataset?.r;
    if (i === undefined) return;
    const m = { ArrowLeft: [-PASO, 0], ArrowRight: [PASO, 0], ArrowUp: [0, -PASO], ArrowDown: [0, PASO] }[e.key];
    if (!m && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    sel = piso().amb[+i];
    if (m) { sel.x += m[0]; sel.y += m[1]; avisar(); }
    dibujar(); pintarSeleccion();
    caja.querySelector(`[data-r="${i}"]`).focus();
  });
  caja.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.plantilla) { pisos = [abrirPlano(PLANTILLAS[d.plantilla])]; n = 0; sel = null; pintarTodo(); avisar(); }
    if (d.piso) { n = +d.piso; sel = null; pintarTodo(); }
    if ('mas' in d) { pisos.push({ nombre: ['', 'Planta alta', 'Segundo piso', 'Tercer piso'][pisos.length], norte: piso().norte, amb: [], marcas: [] }); n = pisos.length - 1; sel = null; modo = 'nuevo'; pintarTodo(); avisar(); }
    if ('sin' in d) { pisos.splice(n, 1); n = 0; sel = null; pintarTodo(); avisar(); }
    if (d.modo) { modo = d.modo; caja.querySelectorAll('[data-modo]').forEach(x => x.setAttribute('aria-pressed', x === b)); dibujar(); }
    if ('borrar' in d) {
      const p = piso();
      if (sel.n !== undefined) { p.amb = p.amb.filter(r => r !== sel); p.marcas = p.marcas.filter(m => m.r !== sel); } else p.marcas = p.marcas.filter(m => m !== sel);
      sel = null; dibujar(); pintarSeleccion(); avisar();
    }
  });
  caja.addEventListener('change', e => {
    const { id, value } = e.target, v = parseFloat(value);
    if (id === 'plano-nombre') { piso().nombre = value; caja.querySelector(`[data-piso="${n}"]`).textContent = value || 'Piso'; }
    else if (id === 'plano-norte') piso().norte = +value;
    else if (id === 'amb-n') sel.n = value.trim() || 'Ambiente';
    else if (['amb-w', 'amb-h', 'mar-l', 'mar-a'].includes(id)) {
      const [min, max] = [+e.target.min, +e.target.max], x = Number.isFinite(v) ? r2(limitar(v, min, max)) : min;
      sel[{ 'amb-w': 'w', 'amb-h': 'h', 'mar-l': 'l', 'mar-a': 'alero' }[id]] = x;
      if (sel.n === undefined) encajar(sel); else piso().marcas.filter(m => m.r === sel).forEach(encajar);
      e.target.value = id === 'mar-l' ? sel.l : x;
    } else return;
    dibujar(); previa(); avisar();
  });
  pintarTodo();
}
