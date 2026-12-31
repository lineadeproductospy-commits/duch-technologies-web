import Link from "next/link";
import { linkWhatsApp } from "@/lib/negocio";
import { Boton } from "./boton";
import { Marca } from "./marca";
import { MenuMovil, NavSecciones } from "./nav-secciones";

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 encabezado">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:bg-papel focus:px-4 focus:py-2 focus:text-tinta"
      >
        Saltar al contenido
      </a>
      <div className="contenedor flex h-[72px] items-center justify-between gap-4">
        <Link href="/#inicio" aria-label="DUCH, inicio">
          <Marca />
        </Link>
        <NavSecciones />
        <div className="flex items-center gap-2">
          <MenuMovil />
          <Boton href={linkWhatsApp()} externo tamano="chico" flecha="ninguna">
            <span className="sm:hidden">Presupuesto</span>
            <span className="hidden sm:inline">Pedir presupuesto</span>
          </Boton>
        </div>
      </div>
    </header>
  );
}
