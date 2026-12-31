"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Captura impresa en una hoja que aterriza cuando entra en pantalla.
 * Sin JavaScript, o con movimiento reducido, ya está en su lugar.
 */
export function Hoja({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enAire, setEnAire] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.3) {
          setEnAire(false);
          obs.disconnect();
        } else if (e.boundingClientRect.top > 0) setEnAire(true);
      },
      { threshold: [0, 0.3] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`hoja ${className}`} data-en-aire={enAire || undefined}>
      <div className="hoja-papel">
        <span className="hoja-barra" aria-hidden="true"><i /><i /><i /></span>
        {children}
      </div>
    </div>
  );
}
