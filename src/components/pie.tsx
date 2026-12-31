import Link from "next/link";
import { SECCIONES } from "@/lib/negocio";
import { rutaServicio, SERVICIOS } from "@/lib/servicios";
import { Marca } from "./marca";

export function Pie() {
  return (
    <footer className="fondo-noche py-12">
      <nav aria-label="Servicios" className="contenedor mb-8 border-b border-papel/25 pb-8">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          {SERVICIOS.map((s) => (
            <li key={s.slug}>
              <Link href={rutaServicio(s)} className="underline-offset-4 hover:underline">
                {s.enlace}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="contenedor flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <Marca />
        <nav aria-label="Secciones del pie">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-papel/75">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                <a href={`/#${s.id}`} className="hover:text-papel">
                  {s.texto}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacidad" className="hover:text-papel">
                Privacidad
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-[0.9375rem] text-papel/75">© 2026 DUCH Technologies, Paraguay</p>
      </div>
    </footer>
  );
}
