"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import { doblar, facetas, type P3, type Punto } from "@/lib/pliegue";

type Bloque = [x: number, y: number, ancho: number, alto: number, color: string];

/* Una página web dibujada con rectángulos que cubren toda la hoja. */
const PAGINA: Bloque[] = [
  [0, 0, 1.6, 0.09, "#0b1330"],
  [0, 0.09, 0.08, 0.91, "#ffffff"],
  [1.52, 0.09, 0.08, 0.91, "#ffffff"],
  [0.08, 0.09, 1.44, 0.07, "#ffffff"],
  [0.08, 0.16, 0.82, 0.38, "#1c43d6"],
  [0.9, 0.16, 0.06, 0.38, "#ffffff"],
  [0.96, 0.16, 0.56, 0.38, "#ffd166"],
  [0.08, 0.54, 1.44, 0.07, "#ffffff"],
  [0.08, 0.61, 0.44, 0.31, "#d9e6ff"],
  [0.52, 0.61, 0.06, 0.31, "#ffffff"],
  [0.58, 0.61, 0.44, 0.31, "#7fe0d2"],
  [1.02, 0.61, 0.06, 0.31, "#ffffff"],
  [1.08, 0.61, 0.44, 0.31, "#d9e6ff"],
  [0.08, 0.92, 1.44, 0.08, "#ffffff"],
];
const EN_BLANCO: Bloque[] = [[0, 0, 1.6, 1, "#ffffff"]];

const cortar = (dibujo: Bloque[]) =>
  dibujo.flatMap(([x, y, w, h, color]) => {
    const izq = x - 0.8;
    const arriba = 0.5 - y;
    return facetas([
      [izq, arriba - h],
      [izq + w, arriba - h],
      [izq + w, arriba],
      [izq, arriba],
    ] satisfies Punto[]).map((cara) => ({ cara, color }));
  });
const CARAS = { pagina: cortar(PAGINA), blanco: cortar(EN_BLANCO) };

const conLuz = (color: string, luz: number) => {
  const n = parseInt(color.slice(1), 16);
  return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, v * luz))).join(",")})`;
};

/** A medida que se dobla, la hoja se inclina para mostrarse como avión. */
function mirar([x, y, z]: P3, avance: number): P3 {
  const k = Math.max(0, Math.min(1, (avance - 0.35) / 0.65));
  const s = k * k * (3 - 2 * k);
  const a = -0.98 * s, b = -0.32 * s, c = 0.42 * s;
  const y1 = y * Math.cos(a) - z * Math.sin(a);
  const z1 = y * Math.sin(a) + z * Math.cos(a);
  const x2 = x * Math.cos(b) + z1 * Math.sin(b);
  const z2 = z1 * Math.cos(b) - x * Math.sin(b);
  return [x2 * Math.cos(c) - y1 * Math.sin(c), x2 * Math.sin(c) + y1 * Math.cos(c), z2];
}

function dibujar(avance: number, dibujo: keyof typeof CARAS, dorso: string) {
  // Se pinta de atrás hacia adelante: primero por parte del avión y, dentro de cada una, por capa de papel.
  const partes = new Map<string, { suma: number; n: number }>();
  const caras = CARAS[dibujo].map(({ cara, color }) => {
      const p = cara.puntos.map((q) => mirar(doblar(q, cara, avance), avance));
      const [a, b, c] = p;
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const deFrente = n[2] >= 0;
      const luz = ((n[1] * 0.6 + n[2] * 0.8 - n[0] * 0.1) / (Math.hypot(n[0], n[1], n[2]) || 1)) * (deFrente ? 1 : -1);
      const parte = `${cara.lado}${cara.ala}`;
      const m = partes.get(parte) ?? { suma: 0, n: 0 };
      p.forEach((q) => (m.suma += q[2]));
      m.n += p.length;
      partes.set(parte, m);
      const capa = cara.filo ? 2 : cara.esquina ? 1 : 0;
      return {
        parte,
        capa: deFrente === (capa === 0) || avance < 0.5 ? capa : -capa,
        puntos: p.map((q) => `${(q[0] * 100).toFixed(1)},${(-q[1] * 100).toFixed(1)}`).join(" "),
        color: conLuz(deFrente ? color : dorso, 0.74 + 0.33 * Math.max(0, luz)),
      };
  });
  const fondo = (parte: string) => (partes.get(parte)?.suma ?? 0) / (partes.get(parte)?.n ?? 1);
  return caras.sort((x, y) => (avance > 0.62 ? fondo(x.parte) - fondo(y.parte) : 0) || x.capa - y.capa);
}

export type Doblez = { poner: (avance: number) => void };

/** Dibujo SVG de la página que se dobla en avión. Se mueve con `ref.poner(0..1)`, sin volver a renderizar. */
export function Avion({
  ref,
  inicial = 0,
  dibujo = "pagina",
  dorso = "#1c43d6",
}: {
  ref?: Ref<Doblez>;
  inicial?: number;
  dibujo?: keyof typeof CARAS;
  dorso?: string;
}) {
  const g = useRef<SVGGElement>(null);
  useImperativeHandle(
    ref,
    () => ({
      poner: (avance) =>
        dibujar(avance, dibujo, dorso).forEach((c, i) => {
          const hijo = g.current?.children[i];
          hijo?.setAttribute("points", c.puntos);
          hijo?.setAttribute("fill", c.color);
          hijo?.setAttribute("stroke", c.color);
        }),
    }),
    [dibujo, dorso],
  );

  return (
    <svg viewBox="-92 -72 184 144" className="avion" aria-hidden="true">
      <g ref={g} strokeWidth="0.35" strokeLinejoin="round">
        {dibujar(inicial, dibujo, dorso).map((c, i) => (
          <polygon key={i} points={c.puntos} fill={c.color} stroke={c.color} />
        ))}
      </g>
    </svg>
  );
}
