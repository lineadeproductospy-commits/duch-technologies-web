/*
 * Cómo se dobla una página web hasta ser un avión de papel.
 * La hoja mide 1,6 x 1, está centrada en el origen y su punta queda en +x.
 * Lo usan la escena 3D de la portada y los dibujos SVG de Proceso y Contacto.
 */
export type Punto = [number, number];
export type P3 = [number, number, number];
export type Faceta = { puntos: Punto[]; lado: 1 | -1; esquina: boolean; filo: boolean; ala: boolean };

export const ANCHO = 1.6;
export const ALTO = 1;
const M = ANCHO / 2;
const TAN = Math.tan(Math.PI / 8);
const COS = Math.cos(Math.PI / 8);
const SEN = Math.sin(Math.PI / 8);
const CUERPO = 0.13;
const R = Math.SQRT1_2;

type Medida = (p: Punto) => number;

/** Parte un polígono convexo por la recta donde `f` vale cero. */
function partir(puntos: Punto[], f: Medida): [Punto[], Punto[]] {
  const mas: Punto[] = [];
  const menos: Punto[] = [];
  puntos.forEach((a, i) => {
    const b = puntos[(i + 1) % puntos.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= -1e-9) mas.push(a);
    if (fa <= 1e-9) menos.push(a);
    if ((fa > 1e-9 && fb < -1e-9) || (fa < -1e-9 && fb > 1e-9)) {
      const k = fa / (fa - fb);
      const c: Punto = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      mas.push(c);
      menos.push(c);
    }
  });
  const conArea = (p: Punto[]) => {
    const area = p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[1] - b[0] * a[1];
    }, 0);
    return p.length > 2 && Math.abs(area) > 1e-7 ? p : [];
  };
  return [conArea(mas), conArea(menos)];
}

/* Dónde cae un punto, en plano, después de cada doblez. `u` es la distancia al eje del avión. */
const trasEsquina = (x: number, u: number, esquina: boolean): Punto => (esquina ? [M - u, M - x] : [x, u]);
const sobreFilo = ([x, u]: Punto) => u - (M - x) * TAN;
function trasFilo([x, u]: Punto, filo: boolean): Punto {
  if (!filo) return [x, u];
  const vx = x - M;
  const d = (vx * -COS + u * SEN) * 2;
  return [M + d * -COS - vx, d * SEN - u];
}

/** Corta un polígono por todas las líneas de doblez. */
export function facetas(puntos: Punto[]): Faceta[] {
  const salida: Faceta[] = [];
  partir(puntos, (p) => p[1]).forEach((mitad, i) => {
    const lado = i ? -1 : 1;
    if (!mitad.length) return;
    partir(mitad, ([x, y]) => x + lado * y - M).forEach((a, j) => {
      const esquina = j === 0;
      if (!a.length) return;
      partir(a, ([x, y]) => sobreFilo(trasEsquina(x, lado * y, esquina))).forEach((b, k) => {
        const filo = k === 0;
        if (!b.length) return;
        partir(b, ([x, y]) => trasFilo(trasEsquina(x, lado * y, esquina), filo)[1] - CUERPO).forEach((c, l) => {
          if (c.length) salida.push({ puntos: c, lado, esquina, filo, ala: l === 0 });
        });
      });
    });
  });
  return salida;
}

/** Gira un punto alrededor de una recta del plano de la hoja. */
function girar(p: P3, ox: number, oy: number, dx: number, dy: number, a: number): P3 {
  const x = p[0] - ox;
  const y = p[1] - oy;
  const z = p[2];
  const c = Math.cos(a);
  const s = Math.sin(a);
  const k = (x * dx + y * dy) * (1 - c);
  return [ox + x * c + dy * z * s + dx * k, oy + y * c - dx * z * s + dy * k, z * c + (dx * y - dy * x) * s];
}

const tramo = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

/** Lleva un punto de la hoja plana (avance 0) al avión terminado (avance 1). */
export function doblar([x, y]: Punto, f: Faceta, avance: number): P3 {
  if (avance <= 0) return [x, y, 0];
  const puntas = tramo(avance, 0, 0.42);
  const filos = tramo(avance, 0.34, 0.7);
  const alas = tramo(avance, 0.62, 1) * 1.36;
  let p: P3 = [x, y * f.lado, 0];
  // Los dobleces caen hacia adelante y muestran el dorso; las capas van apenas separadas para que no se crucen.
  if (f.esquina) {
    p = girar(p, M, 0, -R, R, -puntas * Math.PI);
    p[2] += 0.004 * puntas;
  }
  if (f.filo) {
    p = girar(p, M, 0, -COS, SEN, -filos * Math.PI);
    p[2] += 0.01 * filos;
  }
  if (f.ala) p = girar(p, 0, CUERPO, 1, 0, alas);
  p = girar(p, 0, 0, 1, 0, -alas);
  return [p[0], p[1] * f.lado, p[2]];
}
