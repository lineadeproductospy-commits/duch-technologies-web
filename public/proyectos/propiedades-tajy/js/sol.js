/* Posición del sol en Asunción y luz que entra por cada abertura.
   Cálculo geométrico: no tiene en cuenta árboles, edificios vecinos ni nubes. */
const RAD = Math.PI / 180;
const LAT = -25.29 * RAD;
const LON = -57.6;
const HUSO = -3; // Paraguay usa UTC-3 todo el año.
export const ESTACIONES = {
  verano: { decl: -23.44, ecuacion: 1.8 },  // 21 de diciembre
  invierno: { decl: 23.44, ecuacion: -1.8 }, // 21 de junio
};

/* hora: hora de reloj en Asunción. Devuelve altura y rumbo (0 norte, 90 este) en radianes. */
export function sol(hora, estacion) {
  const { decl, ecuacion } = ESTACIONES[estacion];
  const d = decl * RAD;
  const solar = hora + (LON - HUSO * 15) / 15 + ecuacion / 60;
  const H = (solar - 12) * 15 * RAD;
  const altura = Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H));
  const rumbo = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.sin(LAT) * Math.cos(H));
  return { altura, rumbo: (rumbo + 2 * Math.PI) % (2 * Math.PI) };
}

const NORMAL = { a: [0, -1], d: [1, 0], b: [0, 1], i: [-1, 0] };

export function segmento(plano, [amb, lado, desde, largo]) {
  const [, x, y, w, h] = plano.ambientes[amb];
  if (lado === 'a') return [[x + desde, y], [x + desde + largo, y]];
  if (lado === 'b') return [[x + desde, y + h], [x + desde + largo, y + h]];
  if (lado === 'i') return [[x, y + desde], [x, y + desde + largo]];
  return [[x + w, y + desde], [x + w, y + desde + largo]];
}

function recortar(poli, [x0, y0, x1, y1]) {
  const bordes = [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]];
  return bordes.reduce((p, [eje, lim, s]) => {
    const r = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      const da = (a[eje] - lim) * s, db = (b[eje] - lim) * s;
      if (da >= 0) r.push(a);
      if (da * db < 0) { const t = da / (da - db); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    return r;
  }, poli);
}

const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

/* Manchas de sol sobre el piso: [{ ambiente, puntos, area }] */
export function manchas(plano, hora, estacion) {
  const { altura, rumbo } = sol(hora, estacion);
  if (altura < 2 * RAD) return [];
  const rel = rumbo - plano.norte * RAD;
  const hacia = [Math.sin(rel), -Math.cos(rel)];
  const salida = [];
  for (const ab of plano.aberturas) {
    const [amb, lado, , , tipo, alero] = ab;
    const n = NORMAL[lado];
    const frente = hacia[0] * n[0] + hacia[1] * n[1];
    if (frente <= .02) continue;
    const bajo = tipo === 'p' ? 0 : .9;
    // El alero está a 2,5 m y tapa los rayos que llegarían a la parte alta de la abertura.
    const alto = Math.min(tipo === 'p' ? 2.2 : 2.1, 2.5 - alero * Math.tan(altura) / frente);
    if (alto <= bajo) continue;
    const k = 1 / Math.tan(altura);
    const [p, q] = segmento(plano, ab);
    const mover = (pt, z) => [pt[0] - hacia[0] * z * k, pt[1] - hacia[1] * z * k];
    const [, x, y, w, h] = plano.ambientes[amb];
    const puntos = recortar([mover(p, bajo), mover(q, bajo), mover(q, alto), mover(p, alto)], [x, y, x + w, y + h]);
    if (puntos.length > 2) { const a = area(puntos); if (a > .05) salida.push({ ambiente: plano.ambientes[amb][0], puntos, area: a }); }
  }
  return salida;
}

/* Minutos de sol directo por ambiente entre dos horas. */
export function minutosDeSol(planos, estacion, desde, hasta) {
  const r = {};
  for (const plano of planos) for (let h = desde; h < hasta; h += .25) {
    const vistos = new Set(manchas(plano, h, estacion).filter(m => m.area > .3).map(m => m.ambiente));
    vistos.forEach(a => { r[a] = (r[a] || 0) + 15; });
  }
  return r;
}

/* Frase corta sobre la tarde de verano, que es cuando el sol molesta. */
export function tardeDeVerano(p) {
  if (!p.planos.length) return null;
  const min = minutosDeSol(p.planos, 'verano', 15, 19.5);
  const nombres = p.planos.flatMap(x => x.ambientes.map(a => a[0]));
  const dorm = nombres.filter(n => /^Dormitorio|Ambiente|Salón/.test(n));
  const conSol = dorm.filter(n => (min[n] || 0) >= 45);
  const que = p.d === 1 ? 'el ambiente' : p.t === 'Local comercial' ? 'el salón' : 'los dormitorios';
  if (!conSol.length) return { fresca: true, texto: `Sin sol de tarde en ${que}` };
  const cual = conSol.length === dorm.length ? que
    : conSol.length > 1 ? `${conSol.length} dormitorios` : conSol[0].toLowerCase();
  return { fresca: false, texto: `Sol de tarde en ${cual.replace(/^dormitorio/, 'el dormitorio')}` };
}

export const comoHora = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
