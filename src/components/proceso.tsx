"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { PASOS } from "@/lib/negocio";

/** Los cuatro pasos levantan la persiana de a poco: al final, el local está abierto. */
export function Proceso() {
  const lista = useRef<HTMLOListElement>(null);
  const frente = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const r = lista.current?.getBoundingClientRect();
      if (!r) return;
      const p = Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / (r.height * 0.86)));
      frente.current?.style.setProperty("--sube", p.toFixed(3));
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
    <section id="proceso" className="fondo-lapacho seccion">
      <div className="contenedor proceso">
        <div>
          <h2 className="titulo text-grande">De la charla a la apertura.</h2>
          <p className="mt-6 max-w-[44ch] text-lead">
            Sabés qué pasa en cada etapa, cuánto cuesta y cuándo termina antes de pagar nada.
          </p>
          <ol ref={lista} className="pasos">
            {PASOS.map((p) => (
              <li key={p.titulo} data-hecho>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="proceso-frente" aria-hidden="true">
          <div ref={frente} className="obra" style={{ "--sube": 1 } as CSSProperties}>
            <p className="obra-cartel">Tu negocio</p>
            <div className="obra-vano">
              <div className="obra-web">
                <b>Ya estamos abiertos</b>
                <span /><span /><span />
                <em>Escribinos</em>
              </div>
              <span className="obra-hoja" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
