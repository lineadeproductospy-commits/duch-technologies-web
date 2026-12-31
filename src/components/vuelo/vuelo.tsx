"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PAGINAS } from "@/lib/vuelo";
import type { Escena } from "./escena";

const CADA = 7000;

/** Cielo de la portada: carga la escena 3D cuando la página ya se puede leer. */
export function Vuelo({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<Escena | null>(null);
  const [foco, setFoco] = useState(0);
  const [solo, setSolo] = useState(false);
  const [estado, setEstado] = useState<"cargando" | "lista" | "sin3d">("cargando");
  const pagina = PAGINAS[foco];
  const interna = pagina.href.startsWith("#");

  useEffect(() => {
    let vivo = true;
    const preparar = async () => {
      try {
        const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const familia = getComputedStyle(document.body).fontFamily;
        const letra = document.fonts?.load(`700 40px ${familia.split(",")[0]}`).catch(() => null);
        const [{ crearEscena }] = await Promise.all([import("./escena"), letra]);
        if (!vivo || !caja.current) return;
        escena.current = crearEscena({
          caja: caja.current,
          inicial: 0,
          quieto,
          familia,
          alEnfocar: setFoco,
          alTocar: (i) => {
            const { href } = PAGINAS[i];
            if (href.startsWith("#")) document.querySelector(href)?.scrollIntoView();
            else window.open(href, "_blank", "noopener,noreferrer");
          },
        });
        setEstado("lista");
        setSolo(!quieto);
      } catch (error) {
        console.warn("El cielo 3D no pudo abrirse:", error);
        // Sin WebGL queda la imagen fija y los mismos botones.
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

  const ir = useCallback((i: number, sentido: 1 | -1) => {
    if (escena.current) escena.current.ir(i, sentido);
    else setFoco((i + PAGINAS.length) % PAGINAS.length);
  }, []);

  // Pasa de página sola. Cada cambio reinicia la cuenta, y no corre si la portada no se ve.
  useEffect(() => {
    if (!solo) return;
    const reloj = window.setInterval(() => {
      const r = caja.current?.getBoundingClientRect();
      if (!document.hidden && r && r.bottom > innerHeight * 0.35) ir(foco + 1, 1);
    }, CADA);
    return () => clearInterval(reloj);
  }, [solo, foco, ir]);

  return (
    <div className="cielo" data-estado={estado}>
      <div ref={caja} className="cielo-lienzo" />
      {children}
      <div className="vuelo-barra" role="group" aria-label="Pasar de página web">
        <button type="button" className="vuelo-boton" onClick={() => ir(foco - 1, -1)} aria-label="Página anterior">
          <ArrowLeft aria-hidden="true" />
        </button>
        <p className="vuelo-nombre" aria-live={solo ? "off" : "polite"}>
          <strong>{pagina.nombre}</strong>
          <span>{pagina.detalle}</span>
        </p>
        <a
          href={pagina.href}
          className="vuelo-abrir"
          {...(interna ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        >
          {interna ? "Quiero la mía" : "Abrir la página"}
          {!interna && <span className="sr-only"> de {pagina.nombre} (se abre en otra pestaña)</span>}
        </a>
        <button type="button" className="vuelo-boton" onClick={() => ir(foco + 1, 1)} aria-label="Página siguiente">
          <ArrowRight aria-hidden="true" />
        </button>
        {estado !== "sin3d" && (
          <button
            type="button"
            className="vuelo-boton vuelo-pausa"
            onClick={() => setSolo(!solo)}
            aria-label={solo ? "Pausar el cambio de páginas" : "Pasar las páginas solas"}
          >
            {solo ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}
