/** Logotipo: DUCH en letra ancha, con una hoja de esquina doblada como signo. */
export function Marca() {
  return (
    <span className="marca">
      <svg className="marca-signo" viewBox="0 0 26 24" aria-hidden="true">
        <path d="M6 1h19l-5 22H1z" fill="#fff" />
        <path className="marca-doblez" d="M25 1 13.5 1 22.4 12.5z" fill="var(--acento)" />
      </svg>
      DUCH
    </span>
  );
}
