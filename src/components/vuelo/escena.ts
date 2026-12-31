import * as T from "three";
import { ALTO, ANCHO, doblar, facetas, type Faceta, type Punto } from "@/lib/pliegue";
import { PAGINAS } from "@/lib/vuelo";
import { hojaEnBlanco, hojaWeb } from "./lienzos";

/*
 * Las páginas web flotan en el cielo como hojas de papel. La que está al frente, cuando le toca
 * irse, se dobla sola en avión y se va volando; la siguiente se acerca y ocupa su lugar.
 */
export type Escena = { ir: (i: number, sentido?: 1 | -1) => void; destruir: () => void };

type Opciones = {
  caja: HTMLElement;
  inicial: number;
  quieto: boolean;
  familia: string;
  alEnfocar: (i: number) => void;
  alTocar: (i: number) => void;
};

const N = PAGINAS.length;
const FOV = 32;
const LEJOS = 10; // distancia de la cámara al plano de la página principal
const DOBLA = 0.95; // segundos que tarda en hacerse avión
const VUELA = 2.3; // segundos de vuelo hasta perderse en el cielo

/** Lugar en la pantalla: x e y en fracciones, profundidad, ancho en fracción de pantalla y giro. */
type Lugar = [x: number, y: number, z: number, ancho: number, giroY: number, giroZ: number];

const ANCHA: Lugar[] = [
  [0.725, 0.44, 0, 0.43, -0.2, 0.035],
  [1.0, 0.7, -5, 0.17, -0.55, 0.12],
  [0.97, 0.13, -8, 0.13, -0.4, -0.12],
  [0.41, 0.77, -6, 0.15, 0.35, -0.1],
  [0.13, 0.76, -9, 0.13, 0.5, 0.1],
  [0.57, 0.07, -13, 0.075, 0.2, 0.16],
  [0.27, 0.68, -16, 0.06, 0.3, -0.16],
  [0.79, 0.05, -18, 0.055, -0.3, -0.1],
  [0.02, 0.6, -20, 0.055, 0.5, -0.12],
  [0.52, 0.66, -22, 0.045, 0.3, 0.14],
  [0.48, 0.05, -26, 0.035, 0.2, 0.1],
];
const PARADA: Lugar = [0.58, 0.6, 0, 0.7, -0.15, 0.03];
const ANGOSTA: Lugar[] = [
  [0.5, 0.615, 0, 0.87, -0.12, 0.03],
  [1.0, 0.815, -5, 0.34, -0.5, 0.14],
  [0.04, 0.82, -7, 0.3, 0.5, -0.12],
  [0.93, 0.455, -9, 0.2, -0.4, -0.12],
  [0.08, 0.45, -12, 0.17, 0.4, 0.12],
  [0.55, 0.455, -16, 0.12, 0.2, -0.1],
  [0.6, 0.8, -18, 0.13, -0.2, 0.12],
  [0.32, 0.8, -22, 0.1, 0.3, 0.1],
  [0.73, 0.44, -24, 0.08, -0.3, 0.14],
  [0.3, 0.44, -26, 0.08, 0.3, -0.1],
  [0.46, 0.79, -30, 0.06, 0, 0.1],
];

type Hoja = {
  i: number;
  malla: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
  pliegue: number;
  escala: number;
  /** Segundos desde que empezó a irse, o -1 si está flotando */
  sale: number;
  curva: T.CatmullRomCurve3 | null;
  giroInicial: T.Quaternion;
  espera: number;
  nitida: boolean;
};

const VERTICE = /* glsl */ `
uniform float t, viento, fase, pliegue;
varying vec2 vUv;
varying vec3 vVer;
void main() {
  vUv = uv;
  vec3 p = position;
  float a = viento * (1.0 - smoothstep(0.0, 0.12, pliegue));
  p.z += a * (sin(uv.x * 4.6 - t * 1.7 + fase) * 0.6 + sin(uv.x * 2.2 + uv.y * 3.1 - t * 1.2 + fase * 2.0) * 0.5);
  vec4 enVista = modelViewMatrix * vec4(p, 1.0);
  vVer = enVista.xyz;
  gl_Position = projectionMatrix * enVista;
}`;

const FRAGMENTO = /* glsl */ `
uniform sampler2D mapa;
uniform vec3 dorso, cielo;
uniform float bruma, opaca;
varying vec2 vUv;
varying vec3 vVer;
void main() {
  vec3 n = normalize(cross(dFdx(vVer), dFdy(vVer)));
  float luz = 0.72 + 0.36 * max(0.0, dot(n, normalize(vec3(-0.25, 0.62, 0.75))));
  vec3 c = gl_FrontFacing ? texture2D(mapa, vUv).rgb : dorso;
  c = mix(min(c * luz, 1.0), cielo, bruma);
  gl_FragColor = vec4(c, opaca);
  #include <colorspace_fragment>
}`;

/** Malla de la hoja, ya cortada por las líneas de doblez. */
function armarHoja() {
  const planos: number[] = [];
  const uvs: number[] = [];
  const caras: Faceta[] = [];
  const PX = 24;
  const PY = 16;
  for (let i = 0; i < PX; i++)
    for (let j = 0; j < PY; j++) {
      const x0 = (i / PX - 0.5) * ANCHO, x1 = ((i + 1) / PX - 0.5) * ANCHO;
      const y0 = (j / PY - 0.5) * ALTO, y1 = ((j + 1) / PY - 0.5) * ALTO;
      facetas([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).forEach((f) => {
        for (let k = 1; k < f.puntos.length - 1; k++)
          [f.puntos[0], f.puntos[k], f.puntos[k + 1]].forEach((p) => {
            planos.push(p[0], p[1], 0);
            uvs.push(p[0] / ANCHO + 0.5, p[1] / ALTO + 0.5);
            caras.push(f);
          });
      });
    }
  return { planos: new Float32Array(planos), uv: new T.Float32BufferAttribute(uvs, 2), caras };
}

const suave = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

type Nube = { g: T.Group; x: number; y: number; z: number; ancho: number; vel: number };

/** Cielo de nubes recortadas en papel: tres bancos abajo y algunas sueltas entre las hojas. */
function armarNubes() {
  const disco = new T.CircleGeometry(1, 40);
  const tira = new T.PlaneGeometry(1, 1);
  const papeles: T.Material[] = [];
  const grupo = new T.Group();
  const nubes: Nube[] = [];
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;

  function recortar(color: string, bultos: number, banco: boolean) {
    const m = new T.MeshBasicMaterial({ color });
    papeles.push(m);
    const g = new T.Group();
    for (let k = 0; k < bultos; k++) {
      const u = (k + 0.5) / bultos;
      const r = (banco ? 0.62 : 0.5) / bultos + Math.sin(u * Math.PI) * (banco ? 0.03 : 0.085) + azar() * 0.035;
      const d = new T.Mesh(disco, m);
      d.scale.set(r * 1.15, r, 1);
      d.position.set(u - 0.5, banco ? azar() * 0.02 : r * 0.62, 0);
      g.add(d);
    }
    const base = new T.Mesh(tira, m);
    base.scale.set(banco ? 1.2 : 0.86, banco ? 0.5 : 0.07, 1);
    base.position.y = banco ? -0.25 : 0.035;
    g.add(base);
    grupo.add(g);
    return g;
  }

  const bancos: [string, number, number][] = [["#8fd4ff", 0.86, -34], ["#c9ecff", 0.93, -15], ["#ffffff", 1, 1.2]];
  bancos.forEach(([color, y, z], f) => {
    for (let k = 0; k < 2; k++)
      nubes.push({ g: recortar(color, 9 - f, true), x: k * 1.12 + 0.02 - f * 0.13, y, z, ancho: 1.16, vel: 0.024 + f * 0.018 });
  });
  const sueltas: [number, number, number, number, string][] = [
    [0.62, 0.24, -24, 0.16, "#3a6be6"],
    [0.98, 0.42, -20, 0.2, "#6fb2f7"],
    [0.33, 0.6, -28, 0.12, "#5c9bf3"],
    [0.06, 0.7, -14, 0.15, "#c9ecff"],
  ];
  sueltas.forEach(([x, y, z, ancho, color]) => nubes.push({ g: recortar(color, 4, false), x, y, z, ancho, vel: 0.03 }));
  return { grupo, nubes, soltar: () => [disco, tira, ...papeles].forEach((x) => x.dispose()) };
}

export function crearEscena(o: Opciones): Escena {
  const render = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  render.domElement.setAttribute("aria-hidden", "true");
  o.caja.appendChild(render.domElement);
  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(FOV, 1, 0.1, 90);
  camara.position.z = LEJOS;

  let ancho = 1, alto = 1, movil = false;
  const angosta = o.caja.clientWidth < 760;

  /* ---------- Hojas ---------- */
  const plano = armarHoja();
  const vacia = new T.DataTexture(new Uint8Array([233, 246, 255, 255]), 1, 1);
  vacia.colorSpace = T.SRGBColorSpace;
  vacia.needsUpdate = true;
  const estilo = getComputedStyle(o.caja);
  const color = (v: string, respaldo: string) => new T.Color(estilo.getPropertyValue(v).trim() || respaldo);
  const dorso = color("--acento", "#5cd6ff");
  const cielo = color("--cielo-medio", "#3f86f0");

  const hojas: Hoja[] = PAGINAS.map((p, i) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(plano.planos.slice(), 3));
    g.setAttribute("uv", plano.uv);
    g.boundingSphere = new T.Sphere(new T.Vector3(), 1.1);
    const m = new T.ShaderMaterial({
      vertexShader: VERTICE,
      fragmentShader: FRAGMENTO,
      side: T.DoubleSide,
      transparent: true,
      uniforms: {
        mapa: { value: p.imagen ? vacia : hojaEnBlanco(o.familia) },
        dorso: { value: dorso },
        cielo: { value: cielo },
        t: { value: 0 },
        fase: { value: i * 1.7 },
        viento: { value: 0.03 },
        pliegue: { value: 0 },
        bruma: { value: 0 },
        opaca: { value: 1 },
      },
    });
    const malla = new T.Mesh(g, m);
    malla.userData.i = i;
    escena.add(malla);
    return { i, malla, pliegue: 0, escala: 1, sale: -1, curva: null, giroInicial: new T.Quaternion(), espera: 0, nitida: false };
  });

  let vivo = true;
  /** Primero la captura liviana para todas; la nítida, solo para las que pasan al frente. */
  function cargar(h: Hoja, nitida: boolean) {
    const p = PAGINAS[h.i];
    if (!p.imagen || (nitida && h.nitida)) return;
    if (nitida) h.nitida = true;
    const mapa = h.malla.material.uniforms.mapa;
    const img = new Image();
    img.onload = () => {
      if (!vivo || (!nitida && h.nitida && mapa.value !== vacia)) return;
      const antes = mapa.value as T.Texture;
      const nueva = hojaWeb(img, p.nombre, o.familia);
      nueva.anisotropy = render.capabilities.getMaxAnisotropy();
      mapa.value = nueva;
      if (antes !== vacia) antes.dispose();
      pedir();
    };
    img.src = `${p.imagen}${nitida ? "" : "-m"}.webp`;
  }

  function plegar(h: Hoja, avance: number) {
    if (h.pliegue === avance) return;
    h.pliegue = avance;
    h.malla.material.uniforms.pliegue.value = avance;
    const pos = h.malla.geometry.attributes.position as T.BufferAttribute;
    const a = pos.array as Float32Array;
    const b = plano.planos;
    plano.caras.forEach((f, k) => {
      const plana: Punto = [b[k * 3], b[k * 3 + 1]];
      a.set(doblar(plana, f, avance), k * 3);
    });
    pos.needsUpdate = true;
  }

  const { grupo, nubes, soltar } = armarNubes();
  escena.add(grupo);

  /* ---------- Estela punteada ---------- */
  const NE = 90;
  const estela = new T.InstancedMesh(new T.CircleGeometry(0.022, 10), new T.MeshBasicMaterial({ color: "#ffffff" }), NE);
  estela.frustumCulled = false;
  const puntos = Array.from({ length: NE }, () => ({ p: new T.Vector3(), nace: -99 }));
  let cual = 0;
  escena.add(estela);

  /* ---------- Medidas ---------- */
  const tanFov = Math.tan((FOV * Math.PI) / 360);
  const altoEn = (z: number) => 2 * tanFov * (LEJOS - z);
  /** De fracciones de pantalla a un punto del cielo a esa profundidad. */
  const enCielo = (x: number, y: number, z: number, v = new T.Vector3()) => {
    const h = altoEn(z);
    return v.set((x - 0.5) * h * camara.aspect, (0.5 - y) * h, z);
  };

  function medir() {
    ancho = o.caja.clientWidth;
    alto = o.caja.clientHeight;
    movil = ancho < 760;
    render.setPixelRatio(Math.min(devicePixelRatio, movil ? 2 : 1.75));
    render.setSize(ancho, alto);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    pedir();
  }

  /* ---------- Estado ---------- */
  let foco = o.inicial;
  let t = 0, antes = 0, cuadro = 0, visible = true, llegada = o.quieto ? 1 : 0;
  let arrastre: { x: number; mov: number; dx: number } | null = null;
  let tira = 0;
  const puntero = new T.Vector2(0, 0), mira = new T.Vector2(0, 0);
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), arriba = new T.Vector3();
  const q1 = new T.Quaternion(), eu = new T.Euler(), base = new T.Matrix4();

  const puesto = (h: Hoja) => (h.i - foco + N) % N;
  /** Dónde tiene que estar una hoja ahora. Devuelve su escala. */
  function meta(h: Hoja, pos: T.Vector3, giro: T.Quaternion) {
    const d = puesto(h);
    // En una tableta parada, la principal va más grande y debajo del texto.
    const parada = !movil && d === 0 && camara.aspect < 1;
    const [x, y, z, w, gy, gz] = parada ? PARADA : (movil ? ANGOSTA : ANCHA)[d];
    enCielo(x, y, z, pos);
    let escala = (w * altoEn(z) * camara.aspect) / ANCHO;
    if (d === 0) escala = Math.min(escala, (altoEn(0) * (movil ? 0.4 : 0.56)) / ALTO);
    const s = h.i * 1.9;
    const vive = o.quieto ? 0 : 1;
    const frente = d === 0 ? 1 : 0;
    pos.y += Math.sin(t * 0.8 + s) * 0.05 * escala * vive;
    pos.x += Math.sin(t * 0.53 + s) * 0.03 * escala * vive + frente * tira * altoEn(0) * camara.aspect * 0.3;
    eu.set(
      Math.sin(t * 0.6 + s) * 0.05 * vive - frente * (mira.y * 0.12 + 0.04),
      gy + Math.sin(t * 0.45 + s) * 0.07 * vive + frente * (mira.x * 0.2 + tira * 0.5),
      gz + Math.sin(t * 0.7 + s) * 0.025 * vive - frente * tira * 0.16,
    );
    giro.setFromEuler(eu);
    return escala;
  }

  /** Sale por la derecha, dobla hacia arriba y se pierde al fondo, por detrás del texto. */
  function despegar(h: Hoja) {
    h.sale = 0;
    h.giroInicial.copy(h.malla.quaternion);
    const ruta = movil
      ? [enCielo(0.72, 0.6, 1), enCielo(0.86, 0.47, -1), enCielo(0.6, 0.42, -7), enCielo(0.2, 0.44, -18), enCielo(-0.1, 0.3, -34)]
      : [enCielo(0.84, 0.45, 1.6), enCielo(0.93, 0.24, 0), enCielo(0.74, 0.1, -7), enCielo(0.4, 0.13, -20), enCielo(-0.04, 0.05, -40)];
    h.curva = new T.CatmullRomCurve3([h.malla.position.clone(), ...ruta], false, "centripetal");
  }

  function ir(i: number, sentido: 1 | -1 = 1) {
    const n = (i + N) % N;
    if (n === foco) return;
    const vieja = hojas[foco];
    const nueva = hojas[n];
    foco = n;
    if (!angosta) [0, 1].forEach((k) => cargar(hojas[(n + k * sentido + N) % N], true));
    nueva.sale = -1;
    nueva.curva = null;
    nueva.espera = o.quieto ? 0 : 0.45;
    if (!o.quieto) despegar(vieja);
    o.alEnfocar(n);
    pedir();
  }

  /* ---------- Puntero ---------- */
  const rayo = new T.Raycaster();
  function bajo(ev: PointerEvent) {
    const r = render.domElement.getBoundingClientRect();
    puntero.set(((ev.clientX - r.left) / r.width) * 2 - 1, -(((ev.clientY - r.top) / r.height) * 2 - 1));
    rayo.setFromCamera(puntero, camara);
    const g = rayo.intersectObjects(hojas.filter((h) => h.sale < 0).map((h) => h.malla))[0];
    return g ? (g.object.userData.i as number) : -1;
  }
  const mueve = (ev: PointerEvent) => {
    if (arrastre) {
      arrastre.dx = ev.clientX - arrastre.x;
      arrastre.mov = Math.max(arrastre.mov, Math.abs(arrastre.dx));
    }
    if (ev.pointerType === "mouse" && visible) {
      const i = bajo(ev);
      o.caja.style.cursor = arrastre && arrastre.mov > 6 ? "grabbing" : i >= 0 ? "pointer" : "grab";
    }
    pedir();
  };
  const baja = (ev: PointerEvent) => {
    if (!ev.button) arrastre = { x: ev.clientX, mov: 0, dx: 0 };
  };
  const suelta = (ev: PointerEvent) => {
    if (!arrastre) return;
    const { mov, dx } = arrastre;
    arrastre = null;
    if (ev.type === "pointerup" && mov <= 6) {
      const i = bajo(ev);
      if (i === foco) o.alTocar(i);
      else if (i >= 0) ir(i);
    } else if (ev.type === "pointerup" && Math.abs(dx) > Math.min(90, ancho * 0.14)) {
      const sentido = dx < 0 ? 1 : -1;
      ir(foco + sentido, sentido);
    }
    pedir();
  };
  o.caja.addEventListener("pointerdown", baja);
  window.addEventListener("pointermove", mueve, { passive: true });
  window.addEventListener("pointerup", suelta);
  window.addEventListener("pointercancel", suelta);

  /* ---------- Bucle ---------- */
  function volar(h: Hoja, dt: number) {
    const m = h.malla;
    h.sale += dt;
    const u = Math.max(0, (h.sale - DOBLA * 0.72) / VUELA);
    if (u >= 1 || !h.curva) {
      // Vuelve a la fila como página, bien al fondo, y crece hasta su lugar.
      h.sale = -1;
      h.curva = null;
      plegar(h, 0);
      h.escala = 0.001;
      meta(h, m.position, m.quaternion);
      return;
    }
    plegar(h, Math.min(1, h.sale / DOBLA));
    const e = u * u * (1.7 - 0.7 * u);
    h.curva.getPointAt(Math.min(1, e), m.position);
    // Mientras se dobla retrocede un poco, como quien toma impulso
    m.position.x -= Math.sin(Math.min(1, h.sale / (DOBLA * 0.9)) * Math.PI) * 0.22 * h.escala;
    h.curva.getTangentAt(Math.min(0.999, e), v1);
    // Se inclina hacia quien mira, para mostrar las alas
    arriba.set(0, 1, 0).addScaledVector(v3.copy(camara.position).sub(m.position).normalize(), 1.25);
    v2.crossVectors(arriba, v1).normalize();
    arriba.crossVectors(v1, v2).normalize();
    base.makeBasis(v1, v2, arriba);
    q1.setFromRotationMatrix(base);
    m.quaternion.copy(h.giroInicial).slerp(q1, suave((h.sale - DOBLA * 0.4) / (DOBLA * 0.75)));
    m.scale.setScalar(h.escala);
    m.material.uniforms.bruma.value = suave((u - 0.45) / 0.55) * 0.55;
    m.material.uniforms.opaca.value = 1 - suave((u - 0.88) / 0.12);
    if (u > 0.06 && t - puntos[(cual + NE - 1) % NE].nace > 0.045) {
      puntos[cual].p.copy(m.position).addScaledVector(v1, -0.75 * h.escala);
      puntos[cual].nace = t;
      cual = (cual + 1) % NE;
    }
  }

  function flotar(h: Hoja, dt: number, k: (v: number) => number) {
    const m = h.malla;
    const un = m.material.uniforms;
    const alFrente = puesto(h) === 0;
    if (h.pliegue) plegar(h, Math.max(0, h.pliegue - dt * 1.6));
    h.espera = Math.max(0, h.espera - dt);
    const escala = meta(h, v1, q1);
    const paso = h.espera > 0 ? 0 : k(alFrente ? 4.2 : 2.2);
    const falta = v1.distanceTo(m.position);
    m.position.lerp(v1, paso);
    m.quaternion.slerp(q1, paso);
    h.escala += (escala - h.escala) * paso;
    m.scale.setScalar(h.escala);
    un.viento.value += ((alFrente ? 0.018 : 0.035) + Math.min(0.09, falta * 0.03) - un.viento.value) * k(5);
    un.bruma.value += (Math.min(0.5, Math.max(0, -v1.z - 3) * 0.022) - un.bruma.value) * k(3);
    un.opaca.value += (1 - un.opaca.value) * k(4);
  }

  function pintar(ahora: number) {
    cuadro = 0;
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016);
    antes = ahora;
    if (!o.quieto) t += dt;
    const k = (v: number) => (o.quieto ? 1 : 1 - Math.exp(-dt * v));
    llegada = Math.min(1, llegada + dt / 1.6);
    if (!o.quieto) mira.lerp(puntero, k(3));
    const quiere = arrastre && arrastre.mov > 6 ? Math.max(-1, Math.min(1, arrastre.dx / (ancho * 0.5))) : 0;
    tira += (quiere - tira) * k(12);

    hojas.forEach((h) => {
      h.malla.material.uniforms.t.value = t;
      if (h.sale >= 0) volar(h, dt);
      else flotar(h, dt, k);
    });

    nubes.forEach((n) => {
      const banco = n.ancho > 1;
      // En el celular el texto ocupa ese lugar del cielo
      n.g.visible = !movil || banco || n.y > 0.65;
      const w = n.ancho * altoEn(n.z) * camara.aspect * (movil ? (banco ? 2.2 : 1.8) : 1);
      const corre = Math.sin(t * n.vel + n.x * 5) * 0.03 - mira.x * 0.004;
      enCielo(n.x * (movil && banco ? 2.1 : 1) + corre, n.y + (banco ? (1 - suave(llegada)) * 0.12 : 0), n.z, n.g.position);
      n.g.scale.set(w, banco ? Math.min(w, altoEn(n.z) * 1.5) : w, 1);
    });

    puntos.forEach((p, i) => {
      const edad = t - p.nace;
      const s = edad > 2.6 ? 0 : suave(edad * 5) * (1 - edad / 2.6) * (1 - p.p.z * 0.06);
      estela.setMatrixAt(i, base.makeScale(s, s, s).setPosition(p.p));
    });
    estela.instanceMatrix.needsUpdate = true;

    render.render(escena, camara);
    if (!o.quieto) pedir();
  }
  function pedir() {
    if (!cuadro && visible && !document.hidden) cuadro = requestAnimationFrame(pintar);
  }

  medir();
  // Al abrir, las hojas entran desde el fondo a su lugar.
  hojas.forEach((h) => {
    h.escala = meta(h, h.malla.position, h.malla.quaternion);
    if (o.quieto) return;
    h.malla.position.z -= 9;
    h.malla.position.y -= 3.5;
    h.escala *= 0.4;
    h.malla.quaternion.multiply(q1.setFromEuler(eu.set(0.7, -0.9, 0.4)));
  });
  cargar(hojas[foco], !angosta);
  const resto = window.setTimeout(() => {
    hojas.forEach((h) => h.i !== foco && cargar(h, false));
    if (!angosta) cargar(hojas[(foco + 1) % N], true);
  }, 350);

  const ro = new ResizeObserver(medir);
  ro.observe(o.caja);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    antes = performance.now();
    pedir();
  });
  io.observe(o.caja);
  const vuelve = () => {
    antes = performance.now();
    pedir();
  };
  document.addEventListener("visibilitychange", vuelve);

  return {
    ir,
    destruir() {
      vivo = false;
      cancelAnimationFrame(cuadro);
      clearTimeout(resto);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vuelve);
      o.caja.removeEventListener("pointerdown", baja);
      window.removeEventListener("pointermove", mueve);
      window.removeEventListener("pointerup", suelta);
      window.removeEventListener("pointercancel", suelta);
      hojas.forEach(({ malla }) => {
        (malla.material.uniforms.mapa.value as T.Texture).dispose();
        malla.material.dispose();
        malla.geometry.dispose();
      });
      soltar();
      estela.geometry.dispose();
      (estela.material as T.Material).dispose();
      render.dispose();
      render.domElement.remove();
    },
  };
}
