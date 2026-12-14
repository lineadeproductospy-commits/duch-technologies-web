/** Logotipo tipográfico: DUCH en serif + Technologies en mono, con el cuadrado ladrillo como único signo. */
export function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={`titulo leading-none ${grande ? "text-[clamp(4rem,12vw,9rem)]" : "text-[1.75rem]"}`}>DUCH</span>
      <span
        aria-hidden="true"
        className={`inline-block bg-ladrillo ${grande ? "size-[clamp(0.75rem,1.6vw,1.25rem)]" : "size-[0.4rem]"}`}
      />
      <span className={`dato text-piedra uppercase ${grande ? "text-sm" : "text-[0.6875rem]"}`}>Technologies</span>
    </span>
  );
}
