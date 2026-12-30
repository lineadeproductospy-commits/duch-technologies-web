/* Vista previa sin servidor: los datos quedan en este navegador. */
import { PROPIEDADES, NEGOCIO, COSTOS } from './ejemplos.js';
const CLAVE = 'duch-propiedades-panel-demo';
const inicial = () => ({
  ajustes: { whatsapp: NEGOCIO.whatsapp, cotizacion: 7000, entrega: COSTOS.entrega, plazo: COSTOS.plazo, tasa: COSTOS.tasa, garantia: COSTOS.garantia, comision: COSTOS.comision },
  propiedades: PROPIEDADES.map((p, i) => ({ ...p, id: i + 1, estado: p.c === 'DP-140' ? 'reservada' : 'disponible', desc: '', fotos: [{ id: `e${i}`, g: `img/${p.foto}.webp`, m: `img/${p.foto}-m.webp` }] })),
});
function leer() {
  try { if (parent !== window && parent.__demo) return parent.__demo; } catch { /* otra página */ }
  try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.propiedades) return d; } catch { /* sin almacenamiento */ }
  return inicial();
}
export const demo = leer();
window.__demo = demo;
export function guardarDemo() {
  try { localStorage.setItem(CLAVE, JSON.stringify(demo)); } catch {
    // En duchweb.com la página se abre aparte y lee lo guardado: si no entra, se deshace y se avisa.
    if (!('sitio' in document.documentElement.dataset)) return;
    Object.assign(demo, leer());
    throw new Error('No entra más en esta muestra, que guarda todo en tu navegador. Borrá alguna foto y probá de nuevo.');
  }
}
export function empezarDeNuevo() { try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } Object.assign(demo, inicial()); }
