import { linkWhatsApp, SECCIONES } from "@/lib/negocio";
import { Boton } from "./boton";
import { Marca } from "./marca";

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-papel/95 backdrop-blur-sm">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:bg-tinta focus:px-4 focus:py-2 focus:text-papel"
      >
        Saltar al contenido
      </a>
      <div className="contenedor flex h-[72px] items-center justify-between gap-6">
        <a href="#inicio">
          <Marca />
        </a>
        <nav aria-label="Secciones" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.9375rem]">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-piedra transition-colors duration-150 hover:text-tinta">
                  {s.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Boton href={linkWhatsApp()} externo tamano="chico" flecha="ninguna">
          <span className="sm:hidden">Presupuesto</span>
          <span className="hidden sm:inline">Pedir presupuesto</span>
        </Boton>
      </div>
    </header>
  );
}
