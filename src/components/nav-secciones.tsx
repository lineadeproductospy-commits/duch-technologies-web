"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SECCIONES } from "@/lib/negocio";

/** Marca en el menú la sección que se está leyendo (aria-current), para saber siempre dónde estás. */
function useSeccionActiva() {
  const [activa, setActiva] = useState<string | null>(null);
  useEffect(() => {
    const elementos = SECCIONES.map((s) =>
      document.getElementById(s.id),
    ).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entradas) => {
        const visible = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiva(visible.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    elementos.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return activa;
}

export function NavSecciones() {
  const activa = useSeccionActiva();
  return (
    <nav aria-label="Secciones" className="hidden lg:block">
      <ul className="flex items-center gap-8 text-[0.9375rem]">
        {SECCIONES.map((s) => (
          <li key={s.id}>
            <Link
              href={`/#${s.id}`}
              aria-current={activa === s.id ? "location" : undefined}
              className="relative py-1 text-papel/80 transition-colors duration-150 hover:text-papel aria-[current=location]:text-papel after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-lapacho after:transition-transform after:duration-300 aria-[current=location]:after:scale-x-100"
            >
              {s.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Menú para celular y tablet: se abre con un botón y se cierra al elegir una sección o con Escape. */
export function MenuMovil() {
  const ref = useRef<HTMLDetailsElement>(null);
  const cerrar = () => ref.current?.removeAttribute("open");

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) {
        cerrar();
        ref.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, []);

  return (
    <details ref={ref} className="group lg:hidden">
      <summary className="flex min-h-[2.75rem] cursor-pointer list-none items-center gap-2 rounded-lg border border-papel/50 px-4 font-semibold [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menú</span>
        <span className="hidden group-open:inline">Cerrar</span>
      </summary>
      <nav
        aria-label="Secciones"
        className="absolute inset-x-0 top-full bg-tinta pb-3 text-papel shadow-[0_24px_40px_-24px_rgba(0,0,0,.7)]"
      >
        <ul className="contenedor py-2">
          {SECCIONES.map((s) => (
            <li key={s.id} className="border-b border-papel/20 last:border-b-0">
              <Link
                href={`/#${s.id}`}
                onClick={cerrar}
                className="block py-4 text-xl font-semibold"
              >
                {s.texto}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/#contacto"
              onClick={cerrar}
              className="block py-4 text-xl font-semibold"
            >
              Contacto
            </Link>
          </li>
        </ul>
      </nav>
    </details>
  );
}
