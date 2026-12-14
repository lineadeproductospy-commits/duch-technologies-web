/**
 * Logotipo tipográfico: DUCH en serif + Technologies en mono, con el cuadrado ladrillo como único signo.
 */
export function Marca() {
  return (
    <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
      <span className="titulo text-[1.75rem] leading-none">DUCH</span>
      <span
        aria-hidden="true"
        className="inline-block size-[0.4rem] bg-ladrillo"
      />
      <span className="dato hidden text-[0.6875rem] text-piedra uppercase min-[400px]:inline">
        Technologies
      </span>
    </span>
  );
}
