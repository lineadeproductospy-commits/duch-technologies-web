"use client";

import { useState, type CSSProperties } from "react";

/* Muestras que se tocan. Los datos son de ejemplo y no se envía nada. */

const SIN = ["Hola", "Precio?", "Dónde están?", "Abren hoy?", "Tenés fotos?", "Aceptan tarjeta?"];
const CON = "Hola, quiero la mesa de 6 lugares que vi en la página. ¿Me la mandan a San Lorenzo el viernes?";

export function DemoChat() {
  const [con, setCon] = useState(false);
  return (
    <div className="demo">
      <div className="demo-opciones" role="group" aria-label="Comparar los mensajes que llegan">
        <button type="button" aria-pressed={!con} onClick={() => setCon(false)}>Sin página</button>
        <button type="button" aria-pressed={con} onClick={() => setCon(true)}>Con página</button>
      </div>
      <div className="chat" aria-live="polite" key={String(con)}>
        {(con ? [CON] : SIN).map((m, i) => (
          <p key={m} style={{ "--i": i } as CSSProperties}>{m}</p>
        ))}
      </div>
      <p className="demo-nota">{con ? "Un mensaje, y ya sabe lo que quiere." : "Seis mensajes, y todavía no compró nada."}</p>
    </div>
  );
}

const PAGINAS = [
  { t: "Empresa", h: "Quiénes somos y desde cuándo", c: "var(--acento-claro)" },
  { t: "Servicios", h: "Qué hacemos, uno por uno", c: "#ffd166" },
  { t: "Trabajos", h: "Lo que ya entregamos", c: "#7fe0d2" },
  { t: "Contacto", h: "Dónde estamos y cómo escribirnos", c: "#ffffff" },
];

export function DemoSitio() {
  const [n, setN] = useState(0);
  const p = PAGINAS[n];
  return (
    <div className="demo">
      <div className="demo-opciones" role="group" aria-label="Páginas del sitio de ejemplo">
        {PAGINAS.map((x, i) => (
          <button key={x.t} type="button" aria-pressed={i === n} onClick={() => setN(i)}>{x.t}</button>
        ))}
      </div>
      <div className="sitio" style={{ "--c": p.c } as CSSProperties} aria-live="polite">
        <div className="sitio-hoja" key={n} data-n={n}>
          <strong>{p.h}</strong>
          <span className="sitio-dibujo" aria-hidden="true"><i /><i /><i /><i /></span>
        </div>
      </div>
      <p className="demo-nota">Cada página tiene su título propio para Google.</p>
    </div>
  );
}

const EQUIPO = [
  { n: "Ana", s: "Color", h: ["09:00", "10:30", "15:00"] },
  { n: "Luz", s: "Uñas", h: ["08:00", "11:00", "14:00", "16:30"] },
  { n: "Rubén", s: "Corte", h: ["13:00", "17:00", "18:30"] },
];

export function DemoTurnos() {
  const [e, setE] = useState(0);
  const [h, setH] = useState<string | null>(null);
  const p = EQUIPO[e];
  return (
    <div className="demo">
      <div className="demo-opciones" role="group" aria-label="Elegir profesional">
        {EQUIPO.map((x, i) => (
          <button key={x.n} type="button" aria-pressed={i === e} onClick={() => { setE(i); setH(null); }}>{x.n}</button>
        ))}
      </div>
      <div className="horas" role="group" aria-label={`Horas en que atiende ${p.n}`} key={e}>
        {p.h.map((x) => (
          <button key={x} type="button" aria-pressed={x === h} onClick={() => setH(x)}>{x}</button>
        ))}
      </div>
      <p className="demo-nota" aria-live="polite">
        {h ? `Te llega así: “Quiero turno de ${p.s.toLowerCase()} con ${p.n} el sábado a las ${h}”.` : `${p.n} hace ${p.s.toLowerCase()} y el sábado atiende en estos horarios. Elegí uno.`}
      </p>
    </div>
  );
}

const ESTADOS = ["Disponible", "Reservado", "Vendido"] as const;
const UNIDADES = [2, 0, 0, 1, 0, 2, 1, 0];

export function DemoMaqueta() {
  const [abre, setAbre] = useState(35);
  const [u, setU] = useState(4);
  return (
    <div className="demo">
      <div className="maqueta" style={{ "--a": abre / 100 } as CSSProperties}>
        <div className="maqueta-torre">
          {[0, 1, 2, 3].map((piso) => (
            <div key={piso} className="maqueta-piso" style={{ "--p": piso } as CSSProperties}>
              <span className="maqueta-losa" />
              <span className="maqueta-lado" />
              <div className="maqueta-frente">
                {[0, 1].map((k) => {
                  const id = piso * 2 + k;
                  return (
                    <button
                      key={k}
                      type="button"
                      data-estado={UNIDADES[id]}
                      aria-pressed={u === id}
                      aria-label={`Departamento ${piso + 1}0${k + 1}, ${ESTADOS[UNIDADES[id]].toLowerCase()}`}
                      onClick={() => setU(id)}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <label className="maqueta-control">
        Separar los pisos
        <input type="range" min={0} max={100} value={abre} onChange={(ev) => setAbre(Number(ev.target.value))} />
      </label>
      <p className="demo-nota" aria-live="polite">
        Departamento {Math.floor(u / 2) + 1}0{(u % 2) + 1}: {ESTADOS[UNIDADES[u]].toLowerCase()}. Tocá otra ventana.
      </p>
    </div>
  );
}
