import Link from "next/link";
import { SECCIONES } from "@/lib/negocio";
import { rutaServicio, SERVICIOS } from "@/lib/servicios";
import { Marca } from "./marca";

export function Pie() {
  return (
    <footer className="border-t border-linea py-10">
      <nav aria-label="Servicios" className="contenedor mb-8 border-b border-linea pb-8">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          {SERVICIOS.map((s) => (
            <li key={s.slug}>
              <Link href={rutaServicio(s)} className="hover:text-ladrillo">
                {s.enlace}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="contenedor flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <Marca />
        <nav aria-label="Secciones del pie">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-piedra">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                <a href={`/#${s.id}`} className="hover:text-tinta">
                  {s.texto}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacidad" className="hover:text-tinta">
                Privacidad
              </Link>
            </li>
          </ul>
        </nav>
        <p className="dato text-piedra">© 2026 DUCH Technologies · Paraguay</p>
      </div>
    </footer>
  );
}
