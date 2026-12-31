import * as T from "three";
import { PISOS } from "./pisos";

export interface Edificio {
  abrir(cuanto: number): void;
  sacar(piso: number | null, unidad: number | null): void;
  destruir(): void;
}

interface Opciones {
  caja: HTMLElement;
  quieto: boolean;
  alTocar(piso: number, unidad: number): void;
}

const ANCHO = 4.4, FONDO = 2.9, PARED = 0.82, PASO = 0.9, PLANTA_BAJA = 1.05, SEPARACION = 1.05;
const COLOR_ESTADO = ["#26a269", "#f0b429", "#d8432f"];
const FOV = 24;

type Medida = [ancho: number, alto: number, fondo: number];
type Punto = [x: number, y: number, z: number];

/** Edificio de cinco pisos armado con cajas: cada piso es un grupo que se levanta o se saca como un cajón. */
export function crearEdificio({ caja, quieto, alTocar }: Opciones): Edificio {
  const render = new T.WebGLRenderer({ antialias: true, alpha: true });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  render.domElement.setAttribute("aria-hidden", "true");
  caja.appendChild(render.domElement);

  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(FOV, 1, 1, 80);
  const giro = new T.Group();
  escena.add(giro, new T.HemisphereLight("#ffffff", "#b9cdf5", 2.1));
  const sol = new T.DirectionalLight("#fff3dc", 2.3);
  sol.position.set(7, 13, 9);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.radius = 3;
  sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 9, bottom: -7, near: 1, far: 34 });
  sol.target.position.set(0, 4, 0);
  escena.add(sol, sol.target);

  /* ---------- Materiales y piezas ---------- */
  const cubo = new T.BoxGeometry(1, 1, 1);
  const bola = new T.IcosahedronGeometry(1, 2);
  const tubo = new T.CylinderGeometry(1, 1, 1, 40);
  const usados: T.Material[] = [];
  const mate = (color: string) => {
    const m = new T.MeshLambertMaterial({ color });
    usados.push(m);
    return m;
  };
  const vidrio = (color: string, opacity: number) => {
    const m = new T.MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false });
    usados.push(m);
    return m;
  };
  const m = {
    muro: mate("#fbf8f1"), losa: mate("#ffffff"), madera: mate("#b5743c"), marco: mate("#1b2544"), claro: mate("#e8dcc6"),
    tela: mate("#2350e0"), sabana: mate("#ffffff"), celeste: mate("#5cd6ff"), pasto: mate("#8fd08a"), vereda: mate("#e9edf5"),
    hoja: mate("#2f8f5b"), hoja2: mate("#46a86d"), maceta: mate("#d98a5b"), agua: mate("#5cd6ff"),
    baranda: vidrio("#bfe9ff", 0.42), ventana: vidrio("#8fd4f5", 0.5),
  };
  const vidrioEstado = COLOR_ESTADO.map((c) => vidrio(c, 0.62));
  const pisoEstado = COLOR_ESTADO.map((c) => mate(`#${new T.Color(c).lerp(new T.Color("#fff4df"), 0.5).getHexString()}`));

  const pieza = (padre: T.Object3D, forma: T.BufferGeometry, material: T.Material, medida: Medida, en: Punto) => {
    const p = new T.Mesh(forma, material);
    p.scale.set(...medida);
    p.position.set(...en);
    p.castShadow = !material.transparent;
    p.receiveShadow = !material.transparent;
    padre.add(p);
    return p;
  };
  /** Caja apoyada: `y` es la altura de la base. */
  const bloque = (padre: T.Object3D, material: T.Material, [w, h, d]: Medida, [x, y, z]: Punto) =>
    pieza(padre, cubo, material, [w, h, d], [x, y + h / 2, z]);

  const arbol = (padre: T.Object3D, x: number, z: number, alto: number) => {
    pieza(padre, tubo, m.madera, [0.05, alto, 0.05], [x, alto / 2, z]);
    pieza(padre, bola, m.hoja, [0.42, 0.5, 0.42], [x, alto + 0.25, z]);
    pieza(padre, bola, m.hoja2, [0.28, 0.32, 0.28], [x + 0.24, alto + 0.05, z + 0.12]);
  };
  const planta = (padre: T.Object3D, x: number, y: number, z: number) => {
    pieza(padre, tubo, m.maceta, [0.09, 0.14, 0.09], [x, y + 0.07, z]);
    pieza(padre, bola, m.hoja, [0.13, 0.17, 0.13], [x, y + 0.27, z]);
  };

  /* ---------- Terreno y planta baja ---------- */
  pieza(giro, tubo, m.pasto, [4.3, 0.16, 4.3], [0, -0.08, 0]);
  bloque(giro, m.vereda, [ANCHO + 0.7, 0.05, FONDO + 1.3], [0, 0, 0.2]);
  bloque(giro, m.vereda, [1.3, 0.04, 1.6], [0, 0, 3.2]);
  arbol(giro, -3.2, 1.3, 0.8);
  arbol(giro, 3.25, 0.7, 1);
  arbol(giro, 3, -1.9, 0.7);
  arbol(giro, -2.9, -2, 1.05);
  for (const x of [-1.7, 1.7]) {
    bloque(giro, m.maceta, [1.2, 0.2, 0.3], [x, 0.05, 2]);
    for (const d of [-0.4, 0, 0.4]) pieza(giro, bola, m.hoja2, [0.2, 0.2, 0.17], [x + d, 0.33, 2]);
  }
  const alto = PLANTA_BAJA - 0.1;
  bloque(giro, m.madera, [ANCHO * 0.94, alto, 0.1], [0, 0.05, -FONDO / 2 + 0.1]);
  bloque(giro, m.madera, [0.1, alto, FONDO * 0.7], [-ANCHO / 2 + 0.2, 0.05, -0.35]);
  bloque(giro, m.madera, [0.1, alto, FONDO * 0.7], [ANCHO / 2 - 0.2, 0.05, -0.35]);
  bloque(giro, m.ventana, [ANCHO * 0.9, alto, 0.04], [0, 0.05, 0.7]);
  for (const x of [-2, -0.42, 0.42, 2]) bloque(giro, m.marco, [0.05, alto, 0.07], [x, 0.05, 0.7]);
  bloque(giro, m.celeste, [1.1, 0.07, 0.8], [0, 0.82, 1.1]);
  bloque(giro, m.tela, [0.9, 0.35, 0.3], [0, 0.05, -0.5]);
  for (const x of [-2, 2]) bloque(giro, m.losa, [0.16, alto, 0.16], [x, 0.05, 1.3]);

  /* ---------- Pisos ---------- */
  const amueblar = (g: T.Group, lado: 1 | -1, variante: boolean) => {
    const x = (v: number) => lado * v;
    // Dormitorio al fondo, cocina contra la medianera, estar al frente.
    bloque(g, m.muro, [1.15, PARED * 0.8, 0.05], [x(1.58), 0.02, -0.18]);
    bloque(g, m.madera, [0.95, 0.4, 0.06], [x(1.55), 0.02, -1.3]);
    bloque(g, m.claro, [0.85, 0.14, 0.9], [x(1.55), 0.02, -0.83]);
    bloque(g, variante ? m.celeste : m.tela, [0.87, 0.08, 0.58], [x(1.55), 0.16, -0.67]);
    for (const d of [-0.2, 0.2]) bloque(g, m.sabana, [0.3, 0.08, 0.2], [x(1.55) + d, 0.16, -1.12]);
    bloque(g, m.marco, [0.32, 0.34, 1.1], [x(0.26), 0.02, -0.8]);
    bloque(g, m.sabana, [0.34, 0.04, 1.12], [x(0.26), 0.36, -0.8]);
    bloque(g, m.sabana, [1.1, 0.02, 0.8], [x(1.1), 0.02, 0.62]);
    bloque(g, variante ? m.tela : m.maceta, [0.34, 0.2, 0.95], [x(1.8), 0.02, 0.62]);
    bloque(g, variante ? m.tela : m.maceta, [0.12, 0.38, 0.95], [x(1.98), 0.02, 0.62]);
    bloque(g, m.madera, [0.36, 0.14, 0.5], [x(1.15), 0.04, 0.62]);
    planta(g, x(0.3), 0.02, 1.05);
  };

  const zonas: T.Mesh[] = [];
  const oculto = new T.MeshBasicMaterial({ visible: false });
  usados.push(oculto);
  const borde = new T.LineSegments(new T.EdgesGeometry(cubo), new T.LineBasicMaterial({ color: "#1d3fdb" }));
  borde.scale.set(ANCHO / 2 - 0.02, PARED + 0.06, FONDO + 0.04);
  borde.visible = false;

  const pisos = PISOS.map((estados, n) => {
    const g = new T.Group();
    giro.add(g);
    bloque(g, m.losa, [ANCHO + 0.14, 0.08, FONDO + 0.14], [0, -0.08, 0]);
    bloque(g, m.losa, [ANCHO + 0.14, 0.08, 0.6], [0, -0.08, FONDO / 2 + 0.35]);
    bloque(g, m.muro, [ANCHO, PARED, 0.08], [0, 0, -FONDO / 2 + 0.04]);
    bloque(g, m.muro, [0.07, PARED, FONDO - 0.1], [0, 0, -0.04]);
    bloque(g, m.madera, [0.3, PARED, 0.12], [0, 0, FONDO / 2 - 0.02]);
    bloque(g, m.madera, [0.05, PARED, 0.58], [0, 0, FONDO / 2 + 0.33]);
    for (const lado of [-1, 1] as const) {
      const k = lado < 0 ? 0 : 1, e = estados[k], cx = (lado * ANCHO) / 4, px = lado * (ANCHO / 2 - 0.04);
      bloque(g, pisoEstado[e], [ANCHO / 2 - 0.1, 0.02, FONDO - 0.1], [cx, 0, 0]);
      // Medianera con una ventana.
      bloque(g, m.muro, [0.08, PARED, 0.75], [px, 0, -1.07]);
      bloque(g, m.muro, [0.08, PARED, 1.2], [px, 0, 0.85]);
      bloque(g, m.muro, [0.08, 0.26, 0.95], [px, 0, -0.22]);
      bloque(g, m.muro, [0.08, 0.14, 0.95], [px, PARED - 0.14, -0.22]);
      bloque(g, vidrioEstado[e], [0.03, 0.42, 0.95], [px, 0.26, -0.22]);
      // Frente vidriado, pintado según el estado, y balcón.
      bloque(g, vidrioEstado[e], [ANCHO / 2 - 0.25, PARED, 0.04], [cx + lado * 0.04, 0, FONDO / 2 - 0.05]);
      for (const f of [0.17, 1.15, ANCHO / 2 - 0.05]) bloque(g, m.marco, [0.04, PARED, 0.06], [lado * f, 0, FONDO / 2 - 0.03]);
      bloque(g, m.baranda, [ANCHO / 2 - 0.08, 0.3, 0.03], [cx, 0, FONDO / 2 + 0.6]);
      bloque(g, m.marco, [ANCHO / 2 - 0.04, 0.03, 0.05], [cx, 0.3, FONDO / 2 + 0.6]);
      if ((n + k) % 2) planta(g, lado * 1.95, 0, FONDO / 2 + 0.38);
      amueblar(g, lado, (n + k) % 2 === 0);
      const zona = pieza(g, cubo, oculto, [ANCHO / 2, PARED, FONDO + 0.7], [cx, PARED / 2, 0.32]);
      zona.castShadow = false;
      zona.userData = { piso: n, unidad: k };
      zonas.push(zona);
    }
    return { g, y: 0, z: 0 };
  });

  /* ---------- Terraza ---------- */
  const techo = new T.Group();
  giro.add(techo);
  bloque(techo, m.losa, [ANCHO + 0.2, 0.1, FONDO + 0.2], [0, -0.08, 0]);
  bloque(techo, m.claro, [ANCHO - 0.1, 0.02, FONDO - 0.1], [0, 0.02, 0]);
  for (const z of [-1, 1]) bloque(techo, m.losa, [ANCHO + 0.2, 0.2, 0.08], [0, 0, z * (FONDO / 2 + 0.06)]);
  for (const x of [-1, 1]) bloque(techo, m.losa, [0.08, 0.2, FONDO + 0.2], [x * (ANCHO / 2 + 0.06), 0, 0]);
  bloque(techo, m.muro, [1, 0.62, 0.9], [-1.4, 0.02, -0.75]);
  bloque(techo, m.madera, [1.1, 0.06, 1], [-1.4, 0.64, -0.75]);
  bloque(techo, m.vereda, [1.7, 0.1, 1.05], [1.05, 0.02, 0.55]);
  bloque(techo, m.agua, [1.5, 0.03, 0.85], [1.05, 0.11, 0.55]);
  for (const x of [0.4, 1.95]) for (const z of [-1.1, -0.4]) bloque(techo, m.madera, [0.05, 0.6, 0.05], [x, 0.02, z]);
  for (let i = 0; i < 6; i++) bloque(techo, m.madera, [0.05, 0.05, 0.95], [0.4 + i * 0.31, 0.62, -0.75]);
  planta(techo, -1.9, 0.02, 1);
  planta(techo, -1.5, 0.02, 1.1);
  planta(techo, -0.3, 0.02, -1.1);

  /* ---------- Movimiento ---------- */
  const meta = { abre: 0, giro: -0.56, sacado: null as number | null };
  let abre = 0, angulo = quieto ? meta.giro : -1.15, techoY = 0;
  let cuadro = 0, antes = 0, visible = false, arrastre: { x: number; giro: number; movio: boolean } | null = null;

  const acomodar = (paso: number) => {
    const ir = (de: number, a: number) => (Math.abs(a - de) < 0.0006 ? a : de + (a - de) * paso);
    abre = ir(abre, meta.abre);
    angulo = ir(angulo, meta.giro);
    let quietos = abre === meta.abre && angulo === meta.giro;
    pisos.forEach((p, n) => {
      p.y = PLANTA_BAJA + 0.08 + n * PASO + (n + 1) * abre * SEPARACION;
      const z = meta.sacado === n ? 2.1 : 0;
      p.z = ir(p.z, z);
      if (p.z !== z) quietos = false;
      p.g.position.set(0, p.y, p.z);
    });
    techoY = PLANTA_BAJA + 0.08 + pisos.length * PASO + (pisos.length + 1) * abre * SEPARACION;
    techo.position.y = techoY;
    giro.rotation.y = angulo;
    // La cámara se aleja lo justo para que entre todo el edificio.
    const total = techoY + 1.1, medio = total / 2 - 0.8;
    const t = Math.tan(T.MathUtils.degToRad(FOV / 2));
    const lejos = Math.max((total * 0.45 + 1.55) / t, 4.3 / (t * camara.aspect)) + 2.4;
    camara.position.set(0, medio + lejos * 0.469, lejos * 0.883);
    camara.lookAt(0, medio, 0);
    return quietos;
  };
  const pintar = (ahora: number) => {
    cuadro = 0;
    if (!visible) return;
    const dt = Math.min(0.05, antes ? (ahora - antes) / 1000 : 0.016);
    antes = ahora;
    const listo = acomodar(quieto ? 1 : 1 - Math.exp(-dt * 6));
    render.render(escena, camara);
    if (listo) antes = 0;
    else pedir();
  };
  /** Dibuja solo mientras algo se mueve. */
  const pedir = () => {
    if (!cuadro && visible) cuadro = requestAnimationFrame(pintar);
  };

  const medir = () => {
    const w = caja.clientWidth, h = caja.clientHeight;
    if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(w, h);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    pedir();
  };
  const tamano = new ResizeObserver(medir);
  tamano.observe(caja);
  const vista = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    pedir();
  });
  vista.observe(caja);

  /* ---------- Dedo y mouse ---------- */
  const rayo = new T.Raycaster(), punta = new T.Vector2();
  const tocado = (ev: PointerEvent) => {
    const r = caja.getBoundingClientRect();
    punta.set(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2);
    rayo.setFromCamera(punta, camara);
    return rayo.intersectObjects(zonas)[0]?.object.userData as { piso: number; unidad: number } | undefined;
  };
  const corte = new AbortController();
  const con = { signal: corte.signal };
  caja.addEventListener("pointerdown", (ev) => {
    arrastre = { x: ev.clientX, giro: meta.giro, movio: false };
  }, con);
  caja.addEventListener("pointermove", (ev) => {
    if (!arrastre) {
      if (ev.pointerType === "mouse") caja.style.cursor = tocado(ev) ? "pointer" : "grab";
      return;
    }
    const dx = ev.clientX - arrastre.x;
    if (!arrastre.movio && Math.abs(dx) > 6) {
      arrastre.movio = true;
      caja.setPointerCapture(ev.pointerId);
      caja.style.cursor = "grabbing";
    }
    if (arrastre.movio) {
      meta.giro = arrastre.giro + dx * 0.009;
      pedir();
    }
  }, con);
  caja.addEventListener("pointerup", (ev) => {
    const u = arrastre && !arrastre.movio ? tocado(ev) : undefined;
    arrastre = null;
    if (u) alTocar(u.piso, u.unidad);
  }, con);
  for (const nombre of ["pointercancel", "pointerleave"] as const)
    caja.addEventListener(nombre, () => { if (!arrastre?.movio || nombre === "pointercancel") arrastre = null; }, con);

  return {
    abrir(cuanto) {
      meta.abre = cuanto;
      pedir();
    },
    sacar(piso, unidad) {
      meta.sacado = piso;
      borde.visible = piso !== null && unidad !== null;
      if (piso !== null && unidad !== null) {
        pisos[piso].g.add(borde);
        borde.position.set(((unidad ? 1 : -1) * ANCHO) / 4, PARED / 2, 0);
      }
      pedir();
    },
    destruir() {
      corte.abort();
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      vista.disconnect();
      for (const g of [cubo, bola, tubo, borde.geometry]) g.dispose();
      borde.material.dispose();
      usados.forEach((x) => x.dispose());
      sol.shadow.map?.dispose();
      render.dispose();
      render.domElement.remove();
    },
  };
}
