"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Persiana sobre una captura: sube sola cuando el trabajo entra en pantalla.
 * Sin JavaScript, o con movimiento reducido, queda abierta y se ve todo.
 */
export function Persiana({ children, color, className = "" }: { children: ReactNode; color: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cerrada, setCerrada] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.45) {
          setCerrada(false);
          obs.disconnect();
        } else if (e.boundingClientRect.top > 0) setCerrada(true);
      },
      { threshold: [0, 0.45] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`persiana ${className}`} data-cerrada={cerrada || undefined} style={{ "--marco": color } as CSSProperties}>
      <div className="persiana-vano">
        {children}
        <span className="persiana-hoja" aria-hidden="true" />
      </div>
    </div>
  );
}
