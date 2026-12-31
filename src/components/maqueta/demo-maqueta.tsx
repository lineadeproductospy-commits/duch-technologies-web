"use client";

import { useEffect, useRef, useState } from "react";
import type { Edificio } from "./edificio";
import { PISOS } from "./pisos";

const ESTADOS = ["disponible", "reservado", "vendido"] as const;
const INICIO = 55;

const departamento = (piso: number, k: number) => `${piso + 1}0${k + 1}`;

/** Edificio de ejemplo: se gira, se le separan los pisos y cada piso se saca para ver los departamentos. */
export function DemoMaqueta() {
  const caja = useRef<HTMLDivElement>(null);
  const edificio = useRef<Edificio | null>(null);
  const [abre, setAbre] = useState(INICIO);
  const [elegido, setElegido] = useState<{ piso: number; k: number | null } | null>(null);
  const [estado, setEstado] = useState<"cargando" | "lista" | "sin3d">("cargando");

  useEffect(() => {
    const lugar = caja.current;
    if (!lugar) return;
    let vivo = true;
    const cargar = async () => {
      try {
        const { crearEdificio } = await import("./edificio");
        if (!vivo) return;
        edificio.current = crearEdificio({
          caja: lugar,
          quieto: matchMedia("(prefers-reduced-motion: reduce)").matches,
          alTocar: (piso, k) => setElegido((a) => (a?.piso === piso && a.k === k ? null : { piso, k })),
        });
        setEstado("lista");
      } catch (error) {
        console.warn("La maqueta 3D no pudo abrirse:", error);
        if (vivo) setEstado("sin3d");
      }
    };
    // Se carga recién cuando el visitante se acerca, y los pisos se abren cuando ya la ve.
    const cerca = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      cerca.disconnect();
      void cargar();
    }, { rootMargin: "500px" });
    cerca.observe(lugar);
    return () => {
      vivo = false;
      cerca.disconnect();
      edificio.current?.destruir();
      edificio.current = null;
    };
  }, []);

  useEffect(() => {
    if (estado !== "lista" || !caja.current) return;
    const vista = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vista.disconnect();
      edificio.current?.abrir(abre / 100);
    }, { threshold: 0.6 });
    vista.observe(caja.current);
    return () => vista.disconnect();
  }, [abre, estado]);

  useEffect(() => {
    edificio.current?.sacar(elegido?.piso ?? null, elegido?.k ?? null);
  }, [elegido, estado]);

  const nota = !elegido
    ? "Arrastrá para girar el edificio y tocá un piso para sacarlo."
    : elegido.k === null
      ? `Piso ${elegido.piso + 1}: ${PISOS[elegido.piso].map((e, k) => `${departamento(elegido.piso, k)} ${ESTADOS[e]}`).join(", ")}.`
      : `Departamento ${departamento(elegido.piso, elegido.k)}: ${ESTADOS[PISOS[elegido.piso][elegido.k]]}.`;

  return (
    <div className="demo">
      <div ref={caja} className="maqueta" data-estado={estado} />
      <ul className="maqueta-leyenda" aria-label="Colores">
        {ESTADOS.map((e, i) => <li key={e} data-estado={i}>{e}</li>)}
      </ul>
      {estado !== "sin3d" && (
        <label className="maqueta-control">
          Separar los pisos
          <input type="range" min={0} max={100} value={abre} onChange={(ev) => setAbre(Number(ev.target.value))} />
        </label>
      )}
      <div className="demo-opciones" role="group" aria-label="Sacar un piso">
        {PISOS.map((_, piso) => (
          <button
            key={piso}
            type="button"
            aria-pressed={elegido?.piso === piso}
            onClick={() => setElegido((a) => (a?.piso === piso ? null : { piso, k: null }))}
          >
            Piso {piso + 1}
          </button>
        ))}
      </div>
      <p className="demo-nota" aria-live="polite">{nota}</p>
    </div>
  );
}
