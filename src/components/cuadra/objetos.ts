import * as T from "three";
import type { Objeto } from "@/lib/cuadra";

/* Los objetos que cada local tiene sobre el techo, armados con formas simples. */
const mat = (color: string, brillo = 0) =>
  new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, emissive: color, emissiveIntensity: brillo });

function pieza(g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
  const p = new T.Mesh(g, m);
  p.position.set(x, y, z);
  return p;
}

/** Devuelve el objeto (apoyado en y = 0) y su animación. */
export function crearObjeto(tipo: Objeto): { grupo: T.Group; mover: (t: number, noche: number) => void } {
  const g = new T.Group();
  let mover: (t: number, noche: number) => void = () => {};

  if (tipo === "hamburguesa") {
    const pan = mat("#e08a34", 0.32);
    const arriba = pieza(new T.SphereGeometry(0.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), pan, 0, 0.62);
    arriba.scale.y = 0.72;
    const capas = [
      pieza(new T.CylinderGeometry(0.7, 0.62, 0.2, 32), pan, 0, 0.12),
      pieza(new T.CylinderGeometry(0.75, 0.75, 0.16, 32), mat("#6d351c", 0.25), 0, 0.3),
      pieza(new T.BoxGeometry(1.12, 0.05, 1.12), mat("#ffc02e", 0.3), 0, 0.41),
      pieza(new T.CylinderGeometry(0.7, 0.7, 0.07, 32), mat("#d8362a", 0.2), 0, 0.48),
      pieza(new T.CylinderGeometry(0.8, 0.74, 0.07, 14), mat("#63b33b", 0.4), 0, 0.56),
      arriba,
    ];
    capas[2].rotation.y = 0.6;
    g.add(...capas);
    const semilla = mat("#fff0c9", 0.3);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.13 + (i / 16) * 0.42;
      const s = pieza(new T.SphereGeometry(0.035, 6, 5), semilla, Math.cos(a) * r, 0.63 + 0.52 * Math.sqrt(1 - (r / 0.72) ** 2), Math.sin(a) * r);
      g.add(s);
    }
    const base = capas.map((c) => c.position.y);
    mover = (t) => {
      g.rotation.y = t * 0.5;
      const salto = Math.max(0, Math.sin(t * 1.1)) ** 6;
      capas.forEach((c, i) => (c.position.y = base[i] + salto * i * 0.05));
    };
  } else if (tipo === "poste") {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    x.fillStyle = "#fff";
    x.fillRect(0, 0, 128, 128);
    x.lineWidth = 22;
    ["#d3202c", "#1d4ed8"].forEach((col, k) => {
      x.strokeStyle = col;
      for (let i = -2; i < 4; i++) {
        x.beginPath();
        x.moveTo(-20, i * 128 + k * 64 - 20);
        x.lineTo(148, i * 128 + k * 64 + 148);
        x.stroke();
      }
    });
    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(1, 1.4);
    const metal = mat("#d5dbe6", 0.1);
    g.add(
      pieza(new T.CylinderGeometry(0.26, 0.26, 1.15, 28), new T.MeshBasicMaterial({ map: tx }), 0, 0.82),
      pieza(new T.CylinderGeometry(0.34, 0.38, 0.24, 28), metal, 0, 0.13),
      pieza(new T.CylinderGeometry(0.34, 0.34, 0.12, 28), metal, 0, 1.45),
      pieza(new T.SphereGeometry(0.27, 24, 16), mat("#fff6df", 0.7), 0, 1.68),
    );
    mover = (t) => (tx.offset.y = -t * 0.35);
  } else if (tipo === "ojo") {
    const globo = new T.Group();
    const iris = pieza(new T.SphereGeometry(0.62, 32, 24), mat("#fbf7f2", 0.25));
    const color = pieza(new T.CircleGeometry(0.33, 32), mat("#8a6250", 0.3), 0, 0, 0.6);
    const pupila = pieza(new T.CircleGeometry(0.16, 32), mat("#140d0a"), 0, 0, 0.64);
    const luz = pieza(new T.CircleGeometry(0.06, 16), mat("#ffffff", 1), 0.12, 0.12, 0.66);
    globo.add(iris, color, pupila, luz);
    globo.position.y = 0.72;
    const parpado = pieza(new T.SphereGeometry(0.68, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat("#c99a83", 0.12), 0, 0.72);
    g.add(globo, parpado);
    const pestana = mat("#1c1210");
    for (let i = 0; i < 9; i++) {
      const a = -0.95 + i * 0.2375;
      const p = pieza(new T.ConeGeometry(0.035, 0.32, 6), pestana, Math.sin(a) * 0.72, 0.04, Math.cos(a) * 0.72);
      p.rotation.set(1.25, 0, -a, "YXZ");
      p.rotation.y = a;
      p.rotation.z = 0;
      parpado.add(p);
    }
    mover = (t) => {
      const cierre = Math.max(0, 1 - Math.abs((t % 4.2) - 0.18) / 0.18);
      parpado.rotation.x = -0.5 + cierre * 1.35;
      globo.rotation.y = Math.sin(t * 0.6) * 0.45;
    };
  } else if (tipo === "diente") {
    const m = mat("#f6fbff", 0.35);
    const corona = pieza(new T.SphereGeometry(0.6, 32, 24), m, 0, 1);
    corona.scale.set(1, 0.82, 0.82);
    g.add(corona);
    [[-0.27, 0.22], [0.27, 0.22]].forEach(([x, z]) => {
      const cuspide = pieza(new T.SphereGeometry(0.33, 24, 16), m, x, 1.33, 0);
      const raiz = pieza(new T.ConeGeometry(0.27, 0.95, 24), m, x, 0.42, 0);
      raiz.rotation.set(Math.PI, 0, x > 0 ? -z : z);
      g.add(cuspide, raiz);
    });
    mover = (t) => {
      g.rotation.y = Math.sin(t * 0.8) * 0.7;
      g.position.x = Math.sin(t * 1.6) * 0.03;
    };
  } else if (tipo === "sillon") {
    const tela = mat("#b8432f", 0.35), madera = mat("#6d4322");
    g.add(
      pieza(new T.BoxGeometry(1.7, 0.32, 0.8), tela, 0, 0.42),
      pieza(new T.BoxGeometry(1.7, 0.75, 0.24), tela, 0, 0.88, -0.32),
      pieza(new T.CapsuleGeometry(0.16, 0.5, 6, 16).rotateX(Math.PI / 2), tela, -0.88, 0.7),
      pieza(new T.CapsuleGeometry(0.16, 0.5, 6, 16).rotateX(Math.PI / 2), tela, 0.88, 0.7),
      ...[-0.7, 0.7].map((x) => pieza(new T.CylinderGeometry(0.05, 0.03, 0.26, 10), madera, x, 0.13, 0.25)),
    );
    const almohadon = pieza(new T.BoxGeometry(0.5, 0.5, 0.16), mat("#f2c14e", 0.2), 0.4, 0.85, 0);
    almohadon.rotation.z = 0.3;
    g.add(almohadon);
    mover = (t) => {
      almohadon.position.y = 0.85 + Math.max(0, Math.sin(t * 1.3)) ** 4 * 0.35;
      almohadon.rotation.z = 0.3 + Math.sin(t * 1.3) * 0.15;
    };
  } else if (tipo === "edificio") {
    const muro = mat("#f3ecdc", 0.12), madera = mat("#b5692f", 0.15), vidrio = mat("#ffdf9e", 0.85);
    const pisos: T.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const p = new T.Group();
      p.add(pieza(new T.BoxGeometry(1.5, 0.08, 1), muro, 0, 0), pieza(new T.BoxGeometry(1.34, 0.3, 0.8), muro, 0, 0.18, -0.06));
      [-0.42, 0.42].forEach((x) => p.add(pieza(new T.PlaneGeometry(0.42, 0.2), vidrio, x, 0.18, 0.345)));
      p.add(pieza(new T.BoxGeometry(0.2, 0.32, 0.1), madera, 0, 0.18, 0.35));
      pisos.push(p);
      g.add(p);
    }
    mover = (t) => {
      const abre = T.MathUtils.smoothstep(Math.sin(t * 0.55), -0.2, 0.7);
      pisos.forEach((p, i) => {
        p.position.y = 0.05 + i * (0.36 + abre * 0.2);
        p.rotation.y = Math.sin(t * 0.3) * 0.35;
      });
    };
  } else if (tipo === "globo") {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const x = c.getContext("2d")!;
    x.fillStyle = "#1c6fa8";
    x.fillRect(0, 0, 512, 256);
    x.fillStyle = "#9bd67a";
    // Continentes a grandes rasgos (proyección plana)
    [
      [[70, 45], [150, 38], [175, 70], [140, 100], [118, 118], [95, 85]],
      [[132, 122], [178, 135], [170, 170], [150, 220], [140, 170]],
      [[238, 70], [285, 45], [420, 38], [470, 70], [400, 112], [372, 135], [340, 100], [262, 88]],
      [[240, 95], [300, 100], [322, 125], [292, 195], [272, 150], [242, 128]],
      [[410, 160], [455, 158], [462, 190], [418, 192]],
    ].forEach((pts) => {
      x.beginPath();
      pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
      x.closePath();
      x.lineJoin = "round";
      x.lineWidth = 12;
      x.strokeStyle = "#9bd67a";
      x.stroke();
      x.fill();
    });
    const tx = new T.CanvasTexture(c);
    const esfera = pieza(
      new T.SphereGeometry(0.66, 40, 28),
      new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: "#ffffff", emissiveIntensity: 0.35, roughness: 0.6 }),
      0, 0.9,
    );
    esfera.rotation.z = 0.35;
    const avion = new T.Group();
    const blanco = mat("#ffffff", 0.6);
    avion.add(
      pieza(new T.ConeGeometry(0.05, 0.3, 10).rotateX(Math.PI / 2), blanco),
      pieza(new T.BoxGeometry(0.34, 0.015, 0.08), blanco),
      pieza(new T.BoxGeometry(0.14, 0.015, 0.05), blanco, 0, 0.03, -0.12),
    );
    g.add(esfera, avion, pieza(new T.CylinderGeometry(0.05, 0.3, 0.26, 20), mat("#e9d9a8", 0.1), 0, 0.12));
    mover = (t) => {
      esfera.rotation.y = t * 0.4;
      const a = t * 0.9;
      avion.position.set(Math.cos(a) * 0.95, 0.95 + Math.sin(a) * 0.32, Math.sin(a) * 0.95);
      avion.lookAt(g.localToWorld(new T.Vector3(Math.cos(a + 0.1) * 0.95, 0.95 + Math.sin(a + 0.1) * 0.32, Math.sin(a + 0.1) * 0.95)));
    };
  } else if (tipo === "casa") {
    const ventana = mat("#ffd97a", 0.4);
    const techo = pieza(new T.ConeGeometry(0.92, 0.62, 4), mat("#a63c25", 0.12), 0, 1.08);
    techo.rotation.y = Math.PI / 4;
    g.add(
      pieza(new T.BoxGeometry(1.1, 0.8, 1), mat("#fff3e0", 0.15), 0, 0.4),
      techo,
      pieza(new T.BoxGeometry(0.26, 0.46, 0.04), mat("#7a4a26"), 0, 0.23, 0.51),
      pieza(new T.BoxGeometry(0.24, 0.24, 0.04), ventana, -0.36, 0.45, 0.51),
      pieza(new T.BoxGeometry(0.24, 0.24, 0.04), ventana, 0.36, 0.45, 0.51),
      pieza(new T.BoxGeometry(0.16, 0.4, 0.16), mat("#a63c25"), 0.32, 1.25, -0.1),
    );
    mover = (t, noche) => {
      g.rotation.y = Math.sin(t * 0.5) * 0.5;
      ventana.emissiveIntensity = 0.2 + noche * (0.8 + Math.sin(t * 5) * 0.08);
    };
  } else if (tipo === "tijera") {
    const metal = new T.MeshStandardMaterial({ color: "#f4d9a4", metalness: 0.4, roughness: 0.3, emissive: "#d9a24d", emissiveIntensity: 0.35 });
    const brazos = [1, -1].map((s) => {
      const b = new T.Group();
      const hoja = pieza(new T.ConeGeometry(0.1, 1.05, 4), metal, 0, 0.5);
      hoja.scale.z = 0.35;
      b.add(hoja, pieza(new T.CylinderGeometry(0.05, 0.05, 0.4, 10), metal, 0, -0.18), pieza(new T.TorusGeometry(0.2, 0.05, 10, 28), metal, s * 0.06, -0.55));
      b.position.y = 0.82;
      g.add(b);
      return b;
    });
    mover = (t) => {
      const a = 0.22 + Math.abs(Math.sin(t * 2.2)) * 0.3;
      brazos[0].rotation.z = a;
      brazos[1].rotation.z = -a;
    };
  } else if (tipo === "tele") {
    const barras = ["#ffe600", "#19d3e6", "#33cc4a", "#e83fb8", "#e8322a", "#2a50e8"].map((c, i) => {
      const m = mat(c, 0.8);
      g.add(pieza(new T.PlaneGeometry(0.15, 0.66), m, -0.55 + i * 0.15, 0.68, 0.36));
      return m;
    });
    const caja = mat("#8a4b2a", 0.15), oscuro = mat("#2b1a12");
    g.add(pieza(new T.BoxGeometry(1.5, 1, 0.68), caja, 0, 0.68), pieza(new T.BoxGeometry(0.98, 0.76, 0.03), oscuro, -0.17, 0.68, 0.34));
    [0.85, 0.6].forEach((y) => g.add(pieza(new T.CylinderGeometry(0.08, 0.08, 0.06, 16).rotateX(Math.PI / 2), mat("#ffd76a", 0.4), 0.53, y, 0.36)));
    [-0.45, 0.45].forEach((x) => g.add(pieza(new T.CylinderGeometry(0.04, 0.03, 0.2, 8), oscuro, x, 0.1)));
    [0.5, -0.5].forEach((r) => {
      const a = pieza(new T.CylinderGeometry(0.018, 0.018, 0.75, 6), mat("#d5dbe6", 0.3), -r * 0.6, 1.48);
      a.rotation.z = r;
      g.add(a);
    });
    mover = (t) => {
      barras.forEach((m, i) => (m.emissiveIntensity = 0.55 + 0.45 * Math.sin(t * 6 + i * 1.3)));
      g.rotation.z = Math.sin(t * 9) * 0.012;
    };
  } else {
    const m = mat("#ff7eb0", 0.75);
    const cruz = new T.Group();
    cruz.add(pieza(new T.BoxGeometry(1.1, 0.3, 0.3), m), pieza(new T.BoxGeometry(0.3, 1.1, 0.3), m));
    cruz.position.y = 0.85;
    g.add(cruz);
    mover = (t) => {
      cruz.rotation.y = t * 0.9;
      cruz.position.y = 0.85 + Math.sin(t * 1.8) * 0.08;
    };
  }
  return { grupo: g, mover };
}
