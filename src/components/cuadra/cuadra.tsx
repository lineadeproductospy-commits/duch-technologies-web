"use client";

import { ArrowLeft, ArrowRight, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LOCAL_INICIAL, LOCALES } from "@/lib/cuadra";
import type { Escena } from "./escena";

/** Escenario de la portada: carga la escena 3D cuando la página ya se puede leer. */
export function Cuadra({ children }: { children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [foco, setFoco] = useState(LOCAL_INICIAL);
  const [noche, setNoche] = useState(true);
  const [estado, setEstado] = useState<"cargando" | "lista" | "sin3d">("cargando");
  const local = LOCALES[foco];

  useEffect(() => {
    let vivo = true;
    const preparar = async () => {
      try {
        const familia = getComputedStyle(document.body).fontFamily;
        const letra = document.fonts?.load(`700 40px ${familia.split(",")[0]}`).catch(() => null);
        const [{ crearEscena }] = await Promise.all([import("./escena"), letra]);
        if (!vivo || !caja.current) return;
        escena.current = crearEscena({
          caja: caja.current,
          inicial: LOCAL_INICIAL,
          quieto: matchMedia("(prefers-reduced-motion: reduce)").matches,
          familia,
          alEnfocar: setFoco,
          alTocar: (i) => {
            const l = LOCALES[i];
            if (l.href.startsWith("#")) document.querySelector(l.href)?.scrollIntoView();
            else window.open(l.href, "_blank", "noopener,noreferrer");
          },
          alCambiarLuz: (n) => raiz.current?.style.setProperty("--noche-n", n.toFixed(3)),
        });
        setEstado("lista");
      } catch (error) {
        console.warn("La cuadra 3D no pudo abrirse:", error);
        // Sin WebGL queda la imagen fija de la cuadra y los mismos botones.
        if (vivo) setEstado("sin3d");
      }
    };
    void preparar();
    return () => {
      vivo = false;
      escena.current?.destruir();
      escena.current = null;
    };
  }, []);

  const ir = (i: number) => {
    const n = (i + LOCALES.length) % LOCALES.length;
    if (escena.current) escena.current.ir(n);
    else setFoco(n);
  };

  return (
    <div ref={raiz} className="cuadra" data-estado={estado}>
      <div className="cuadra-cielo" aria-hidden="true" />
      <div ref={caja} className="cuadra-lienzo" />
      {children}
      <div className="cuadra-barra" role="group" aria-label="Recorrer la cuadra de trabajos">
        <button type="button" className="cuadra-boton" onClick={() => ir(foco - 1)} aria-label="Local anterior">
          <ArrowLeft aria-hidden="true" />
        </button>
        <p className="cuadra-local" aria-live="polite">
          <strong>{local.nombre}</strong>
          <span>{local.detalle}</span>
        </p>
        <a
          href={local.href}
          className="cuadra-abrir"
          {...(local.href.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        >
          {local.href.startsWith("#") ? "Poner mi cartel" : "Abrir la página"}
          {!local.href.startsWith("#") && <span className="sr-only"> de {local.nombre} (se abre en otra pestaña)</span>}
        </a>
        <button type="button" className="cuadra-boton" onClick={() => ir(foco + 1)} aria-label="Local siguiente">
          <ArrowRight aria-hidden="true" />
        </button>
        {estado !== "sin3d" && (
          <button
            type="button"
            className="cuadra-boton cuadra-luz"
            onClick={() => {
              escena.current?.noche(!noche);
              setNoche(!noche);
            }}
          >
            {noche ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            {noche ? "Ver de día" : "Ver de noche"}
          </button>
        )}
      </div>
    </div>
  );
}
