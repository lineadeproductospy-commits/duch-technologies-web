import type { ReactNode } from "react";

/** Rótulo de sección al estilo de una lámina: número, nombre y una cota (línea de medida). */
export function EncabezadoSeccion({
  numero,
  nombre,
  titulo,
  children,
}: {
  numero: string;
  nombre: string;
  titulo: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="aparecer">
      <div className="cota flex items-baseline justify-between pt-3">
        <p className="etiqueta">
          <span className="text-tinta">{numero}</span> {nombre}
        </p>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-12 md:gap-8">
        <h2 className="titulo text-titulo md:col-span-7">{titulo}</h2>
        {children && (
          <div className="text-lead text-piedra md:col-span-5 md:pt-3">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
