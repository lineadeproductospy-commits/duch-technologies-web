/* Calculadora: lo que hace falta para alquilar o comprar. */
import { esc } from './texto.js';
import { PROPIEDADES, COSTOS, precio, enlaceWhatsApp } from './datos.js';

const $ = s => document.querySelector(s);
const campos = { garantia: COSTOS.garantia, comision: COSTOS.comision, entrega: COSTOS.entrega, plazo: COSTOS.plazo, tasa: COSTOS.tasa };
let prop = PROPIEDADES.find(p => p.c === 'DP-118') || PROPIEDADES.find(p => p.op === 'Alquiler') || PROPIEDADES[0];

const plata = v => `${prop.mon} ${Math.round(v).toLocaleString('es-PY')}`;
const lista = (k, texto, ops) => `<label class="campo" for="c-${k}">${texto}<select id="c-${k}" data-c="${k}">${ops.map(([v, t]) => `<option value="${v}" ${+v === campos[k] ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
const rango = (k, texto, min, max, paso, unidad) => `<label class="campo rango" for="c-${k}"><span>${texto}<output for="c-${k}">${String(campos[k]).replace('.', ',')}${unidad}</output></span><input id="c-${k}" data-c="${k}" data-u="${unidad}" type="range" min="${min}" max="${max}" step="${paso}" value="${campos[k]}"></label>`;

function formulario() {
  $('#cuenta-datos').innerHTML = `<label class="campo" for="c-prop">Propiedad<select id="c-prop">${['Alquiler', 'Venta'].map(op => `<optgroup label="${op === 'Venta' ? 'En venta' : 'En alquiler'}">${PROPIEDADES.filter(p => p.op === op).map(p => `<option value="${p.c}" ${p === prop ? 'selected' : ''}>${esc(p.t)} en ${esc(p.z)}, ${precio(p, false)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    ${prop.op === 'Alquiler'
      ? lista('garantia', 'Garantía', [[0, 'Sin garantía'], [1, 'Un mes'], [2, 'Dos meses']]) + lista('comision', 'Comisión que te toca pagar', [[0, 'Nada, la paga el dueño'], [.5, 'Medio mes más IVA'], [1, 'Un mes más IVA']])
      : rango('entrega', 'Entrega inicial', 10, 100, 5, ' %') + rango('plazo', 'Plazo', 5, 30, 1, ' años') + rango('tasa', 'Interés anual', 4, 16, .5, ' %')}`;
}

function calcular() {
  let filas, titulo, total, nota;
  if (prop.op === 'Alquiler') {
    const com = prop.precio * campos.comision * (1 + COSTOS.iva);
    filas = [['Primer mes', prop.precio], ['Garantía', prop.precio * campos.garantia], ['Comisión con IVA', com]];
    total = filas.reduce((s, f) => s + f[1], 0);
    titulo = 'Para entrar necesitás';
    nota = `Después pagás ${plata(prop.precio)} por mes, más servicios y expensas si hay. La garantía se devuelve según lo que diga el contrato.`;
  } else {
    const entrega = prop.precio * campos.entrega / 100, resto = prop.precio - entrega;
    const i = campos.tasa / 1200, meses = campos.plazo * 12;
    const cuota = resto ? resto * i / (1 - (1 + i) ** -meses) : 0;
    total = entrega;
    titulo = 'De entrega necesitás';
    filas = [['Entrega inicial', entrega], ['Parte a financiar', resto]];
    nota = resto ? `Cuota estimada: <b>${plata(cuota)} por mes</b> durante ${campos.plazo} años. No incluye seguros, impuestos ni gastos de escribanía. El interés es un ejemplo: consultá el de tu banco.` : 'Compra al contado. No incluye impuestos ni gastos de escribanía.';
  }
  const suma = filas.reduce((s, f) => s + f[1], 0);
  $('#cuenta-resultado').innerHTML = `<p>${titulo}</p><p class="total">${plata(total)}</p>
    <div class="proporcion" aria-hidden="true">${filas.map(f => `<i style="flex-grow:${f[1] / suma}"></i>`).join('')}</div>
    <dl>${filas.map(f => `<div><dt>${f[0]}</dt><dd>${plata(f[1])}</dd></div>`).join('')}</dl><p>${nota}</p>
    <a class="boton" href="${enlaceWhatsApp(`Hola, hice el cálculo para la propiedad ${prop.c} (${prop.ti}). ${titulo} ${plata(total)}. ¿Me confirman las condiciones?`)}" target="_blank" rel="noopener">Confirmar por WhatsApp</a>`;
}

export function elegirPropiedad(c) { prop = PROPIEDADES.find(p => p.c === c) || prop; formulario(); calcular(); }

export function iniciarCostos() {
  if (!prop) return;
  formulario(); calcular();
  const f = $('#cuenta-datos');
  f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('input', e => {
    if (e.target.id === 'c-prop') { elegirPropiedad(e.target.value); $('#c-prop').focus(); return; }
    campos[e.target.dataset.c] = +e.target.value;
    const o = e.target.closest('.campo').querySelector('output');
    if (o) o.textContent = e.target.value.replace('.', ',') + e.target.dataset.u;
    calcular();
  });
}
