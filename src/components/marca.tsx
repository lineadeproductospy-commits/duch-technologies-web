/**
 * Logotipo tipográfico: DUCH en serif + Technologies en mono, con el cuadrado ladrillo como único signo.
 * La versión grande se ajusta al ancho disponible y, si no entra, "Technologies" baja de línea:
 * nunca se sale de su caja ni se monta sobre otro texto.
 */
export function Marca({ grande = false }: { grande?: boolean }) {
  if (!grande) {
    return (
      <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
        <span className="titulo text-[1.75rem] leading-none">DUCH</span>
        <span aria-hidden="true" className="inline-block size-[0.4rem] bg-ladrillo" />
        <span className="dato text-[0.6875rem] text-piedra uppercase">Technologies</span>
      </span>
    );
  }
  return (
    <span className="flex max-w-full flex-wrap items-baseline gap-x-4 gap-y-2">
      <span className="titulo text-[clamp(4.5rem,19vw,13rem)] leading-[0.8]">DUCH</span>
      <span className="inline-flex items-baseline gap-3">
        <span aria-hidden="true" className="inline-block size-[clamp(0.7rem,1.4vw,1.1rem)] bg-ladrillo" />
        <span className="dato text-sm text-piedra uppercase">Technologies · Paraguay</span>
      </span>
    </span>
  );
}
