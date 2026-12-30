import { demo } from './demo.js';
const a = demo.ajustes;
export const NEGOCIO = { whatsapp: a.whatsapp };
export const COSTOS = { iva: .10, ...a };
export const PROPIEDADES = demo.propiedades.filter(p => ['disponible', 'reservada'].includes(p.estado)).sort((x, y) => (x.estado === 'reservada') - (y.estado === 'reservada'))
  .map(p => ({ ...p, reservada: p.estado === 'reservada', alt: p.ti, ...(p.mon === 'Gs.' && p.op === 'Venta' ? { usd: Math.round(p.precio / a.cotizacion) } : {}) }));
export const precio = (p, conMes = true) => `${p.mon} ${p.precio.toLocaleString('es-PY')}${conMes && p.op === 'Alquiler' ? ' por mes' : ''}`;
export const enlaceWhatsApp = texto => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;
