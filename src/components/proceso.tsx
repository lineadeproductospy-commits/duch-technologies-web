"use client";

import { useEffect, useRef } from "react";
import { PASOS } from "@/lib/negocio";
import { Avion, type Doblez } from "./avion";

/** Los cuatro pasos doblan la página de a poco: con el último, despega. */
export function Proceso() {
  const lista = useRef<HTMLOListElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const avion = useRef<Doblez>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const r = lista.current?.getBoundingClientRect();
      if (!r) return;
      const p = Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / (r.height * 0.86)));
      // En el celular la hoja queda arriba de la lista, así que se dobla mientras cruza la pantalla.
      const h = pista.current?.getBoundingClientRect();
      const d = innerWidth < 900 && h ? Math.max(0, Math.min(1, (innerHeight * 0.62 - h.top) / (innerHeight * 0.5))) : p / 0.86;
      avion.current?.poner(Math.min(1, d));
      pista.current?.toggleAttribute("data-despega", d > 1.04 || (innerWidth < 900 && d === 1));
      lista.current?.querySelectorAll("li").forEach((li, i) => li.toggleAttribute("data-hecho", p > i / PASOS.length + 0.02));
    };
    const alMover = () => (pedido ||= requestAnimationFrame(medir));
    medir();
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);
    return () => {
      cancelAnimationFrame(pedido);
      removeEventListener("scroll", alMover);
      removeEventListener("resize", alMover);
    };
  }, []);

  return (
    <section id="proceso" className="fondo-acento seccion">
      <div className="contenedor proceso">
        <div>
          <h2 className="titulo text-grande">De la charla al despegue.</h2>
          <p className="mt-6 max-w-[44ch] text-lead">
            Sabés qué pasa en cada etapa, cuánto cuesta y cuándo termina antes de pagar nada.
          </p>
        </div>
        <div ref={pista} className="proceso-pista" aria-hidden="true">
          <Avion ref={avion} dorso="#ffffff" />
        </div>
        <ol ref={lista} className="pasos">
          {PASOS.map((p) => (
            <li key={p.titulo} data-hecho>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
