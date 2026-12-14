import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variante?: "primario" | "secundario";
  tamano?: "normal" | "chico";
  externo?: boolean;
  icono?: ReactNode;
  flecha?: "derecha" | "diagonal" | "ninguna";
  className?: string;
  /** Ocupa todo el ancho disponible */
  ancho?: boolean;
};

/** Botón del sitio: rectangular y sobrio. El primario es el único bloque de color de la página. */
export function Boton({
  href,
  children,
  variante = "primario",
  tamano = "normal",
  externo,
  icono,
  flecha = "derecha",
  className = "",
  ancho = false,
}: Props) {
  const Flecha = flecha === "diagonal" ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={href}
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`boton boton--${variante} ${tamano === "chico" ? "boton--chico" : ""} ${ancho ? "w-full" : ""} ${className}`}
    >
      {icono}
      <span>{children}</span>
      {flecha !== "ninguna" && (
        <Flecha className="size-[1.05em] shrink-0" aria-hidden="true" />
      )}
      {externo && <span className="sr-only">(se abre en otra pestaña)</span>}
    </a>
  );
}
