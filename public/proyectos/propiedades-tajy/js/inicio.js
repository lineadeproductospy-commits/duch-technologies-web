import { PROPIEDADES, enlaceWhatsApp } from './datos.js';
import { esc } from './texto.js';
import { iniciarCatalogo } from './catalogo.js';
import { iniciarCostos, elegirPropiedad } from './costos.js';
import { panelSol } from './plano.js';

const $ = s => document.querySelector(s);

document.querySelectorAll('[data-wa]').forEach(a => { a.href = enlaceWhatsApp(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

iniciarCostos();
iniciarCatalogo(elegirPropiedad);

/* Sol en casa */
const conPlano = PROPIEDADES.filter(p => p.planos.length);
const elegir = $('#sol-propiedad');
elegir.innerHTML = conPlano.map(p => `<option value="${p.c}">${esc(p.t)} en ${esc(p.z)}, ${p.m.toLocaleString('es-PY')} m²</option>`).join('');
if (conPlano.some(p => p.c === 'DP-133')) elegir.value = 'DP-133';
let panel;
const mostrar = () => { panel = panelSol($('#sol-panel'), conPlano.find(p => p.c === elegir.value), 'sol'); };
elegir.addEventListener('change', mostrar);
if (conPlano.length) mostrar();
let ancho = innerWidth;
addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; panel?.redibujar(); } });

/* Sin planos o sin propiedades, esas secciones no tienen nada que mostrar. */
const ocultar = id => { $(`#${id}`).hidden = true; document.querySelectorAll(`a[href="#${id}"]`).forEach(a => { a.hidden = true; }); };
if (!conPlano.length) ocultar('sol');
if (!PROPIEDADES.length) ocultar('costos');

/* Menú del celular */
const boton = $('#hamburguesa');
const menu = abierto => { boton.setAttribute('aria-expanded', abierto); boton.textContent = abierto ? 'Cerrar' : 'Menú'; $('#cabecera').classList.toggle('abierta', abierto); };
boton.addEventListener('click', () => menu(boton.getAttribute('aria-expanded') !== 'true'));
$('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') { menu(false); boton.focus(); } });

/* Vender o alquilar */
$('#form-vender').addEventListener('submit', e => {
  e.preventDefault();
  const zona = $('#v-zona'), m2 = $('#v-m2'), error = $('#v-error');
  const sup = m2.value.trim();
  const falla = zona.value.trim().length < 3 ? [zona, 'Escribí el barrio o la ciudad.'] : sup && !/^\d{1,6}$/.test(sup) ? [m2, 'Escribí la superficie solo con números.'] : null;
  [zona, m2].forEach(c => c.setAttribute('aria-invalid', falla?.[0] === c));
  error.textContent = falla ? falla[1] : '';
  if (falla) { falla[0].focus(); return; }
  const texto = `Hola, quiero ${$('#v-op').value} una propiedad. Tipo: ${$('#v-tipo').value}. Ubicación: ${zona.value.trim()}.${sup ? ` Superficie: ${sup} m².` : ''}`;
  const a = Object.assign(document.createElement('a'), { href: enlaceWhatsApp(texto), target: '_blank', rel: 'noopener' });
  document.body.append(a); a.click(); a.remove();
});
