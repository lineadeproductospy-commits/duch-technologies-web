import * as T from "three";
import { LOCALES } from "@/lib/cuadra";
import { ALTO, altoRemate, ANCHO, asfalto, cartel, fachada, horizonte, interior, paginaLibre, resplandor, VANO, vereda } from "./lienzos";
import { crearObjeto } from "./objetos";
import { crearPersona } from "./persona";

/*
 * La cuadra. De día los locales atienden; de noche bajan la persiana y sobre cada una
 * se enciende la página web del negocio. Todo se dibuja en el momento: solo se descargan
 * las capturas de las páginas.
 */
const PASO = ANCHO + 0.12;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const PERSIANA = /* glsl */ `
  uniform sampler2D mapa;
  uniform float baja, luz, noche, t, fuerza;
  uniform vec2 dedo;
  varying vec2 vUv;
  const float N = 24.0;
  void main() {
    float s = vUv.y - (1.0 - baja);
    if (s < 0.0) discard;
    float id = floor(s * N), f = fract(s * N);
    vec2 c = vec2(vUv.x, (id + 0.5) / N);
    float d = distance(c * vec2(1.6, 1.0), dedo * vec2(1.6, 1.0));
    float ola = sin(d * 20.0 - t * 8.0) * exp(-d * 3.2) * fuerza;
    // Metal: cada lama es un cuarto de cilindro
    float curva = sin((f * 0.86 + 0.1) * 3.1416);
    float brillo = smoothstep(0.5, 0.72, f) * smoothstep(0.92, 0.72, f);
    vec3 metal = mix(vec3(0.33, 0.37, 0.47), vec3(0.74, 0.78, 0.86), curva) + brillo * 0.16;
    metal *= mix(1.0, 0.5, noche) * (1.0 + ola * 0.5) * (0.86 + 0.14 * sin(vUv.x * 3.1416));
    // La página aparece lama por lama, de arriba hacia abajo
    float r = clamp((luz * (N + 7.0) - (N - id)) / 7.0, 0.0, 1.0);
    float giro = abs(r * 2.0 - 1.0);
    vec2 p = vec2(vUv.x + ola * 0.006, (id + 0.5 + (f - 0.5) / max(giro, 0.12)) / N + ola * 0.02);
    vec3 web = texture2D(mapa, clamp(p, 0.0, 1.0)).rgb;
    web *= mix(0.86, 1.05, curva) * (1.0 + ola * 0.35);
    vec3 col = mix(metal, web, step(0.5, r));
    col *= mix(0.35, 1.0, giro);
    col += vec3(0.35, 0.5, 1.0) * (1.0 - giro) * 0.55;
    float junta = fwidth(s * N);
    col *= mix(1.0, smoothstep(0.0, max(0.09, junta * 1.6), f) * 0.45 + 0.55, clamp(1.3 - junta * 2.2, 0.0, 1.0));
    // Zócalo de la persiana
    if (s < 0.022) col = vec3(0.2, 0.23, 0.3) * mix(1.0, 0.7, noche);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export type Escena = {
  ir: (i: number) => void;
  noche: (si: boolean) => void;
  destruir: () => void;
};

type Opciones = {
  caja: HTMLElement;
  inicial: number;
  quieto: boolean;
  familia: string;
  alEnfocar: (i: number) => void;
  alTocar: (i: number) => void;
  alCambiarLuz: (noche: number) => void;
};

export function crearEscena(o: Opciones): Escena {
  T.ColorManagement.enabled = false;
  const render = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  render.outputColorSpace = T.LinearSRGBColorSpace;
  render.domElement.setAttribute("aria-hidden", "true");
  o.caja.append(render.domElement);

  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(36, 1, 0.1, 120);
  const cielo = new T.HemisphereLight("#ffffff", "#8a7a90", 2);
  const sol = new T.DirectionalLight("#fff0d0", 2);
  sol.position.set(-4, 6, 7);
  escena.add(cielo, sol);

  const cargador = new T.TextureLoader();
  const tintes: { m: T.MeshBasicMaterial; dia: T.Color; noche: T.Color }[] = [];
  const tenir = (m: T.MeshBasicMaterial, dia: string, noche: string) => {
    tintes.push({ m, dia: new T.Color(dia), noche: new T.Color(noche) });
    return m;
  };

  const halo = resplandor();
  const brillo = (color: string) =>
    new T.MeshBasicMaterial({ map: halo, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 });

  const geo = {
    fachada: new T.PlaneGeometry(ANCHO, ALTO).translate(0, ALTO / 2, 0),
    persiana: new T.PlaneGeometry(VANO.w, VANO.h),
    cartel: new T.PlaneGeometry(3.3, 0.77),
    jamba: new T.PlaneGeometry(1.2, VANO.h),
    cuerpo: new T.BoxGeometry(ANCHO, 3.5, 3).translate(0, 1.75, -2.75),
  };
  const yVano = VANO.y + VANO.h / 2;

  const locales = LOCALES.map((l, i) => {
    const g = new T.Group();
    g.position.x = i * PASO;
    const mapa = l.imagen
      ? cargador.load(l.imagen, () => pedir())
      : paginaLibre(o.familia);
    mapa.anisotropy = 8;
    const u = {
      mapa: { value: mapa }, baja: { value: 0 }, luz: { value: 0 }, noche: { value: 0 },
      t: { value: 0 }, fuerza: { value: 0 }, dedo: { value: new T.Vector2(0.5, 0.5) },
    };
    const mPersiana = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: PERSIANA, uniforms: u, side: T.DoubleSide });
    const mFachada = tenir(new T.MeshBasicMaterial({ map: fachada(l, i), alphaTest: 0.5, side: T.DoubleSide }), "#ffffff", "#868cc6");
    const mCartel = tenir(new T.MeshBasicMaterial({ map: cartel(l.cartel, l, o.familia), alphaTest: 0.4, side: T.DoubleSide }), "#e2e2e6", "#ffffff");
    const mInterior = tenir(new T.MeshBasicMaterial({ map: interior(l, i) }), "#ffffff", "#5a4a50");
    const mJamba = tenir(new T.MeshBasicMaterial({ color: l.pared }), l.pared, "#20264a");
    const mCuerpo = tenir(new T.MeshBasicMaterial(), l.zocalo, "#0e1435");

    const frente = new T.Group();
    const persiana = new T.Mesh(geo.persiana, mPersiana);
    persiana.position.set(0, yVano, -0.1);
    persiana.userData.i = i;
    const fr = new T.Mesh(geo.fachada, mFachada);
    const ca = new T.Mesh(geo.cartel, mCartel);
    ca.position.set(0, 3.02, 0.1);
    frente.add(persiana, fr, ca);
    const reflejo = frente.clone();
    reflejo.scale.y = -1;
    reflejo.position.y = -0.06;

    const fondo = new T.Mesh(geo.persiana, mInterior);
    fondo.position.set(0, yVano, -1.2);
    const jambas = [-1, 1].map((s) => {
      const j = new T.Mesh(geo.jamba, mJamba);
      j.position.set((s * VANO.w) / 2, yVano, -0.6);
      j.rotation.y = (-s * Math.PI) / 2;
      return j;
    });
    const cuerpo = new T.Mesh(geo.cuerpo, mCuerpo);

    const mHalo = brillo(l.luz);
    const h = new T.Mesh(new T.PlaneGeometry(6, 3.4), mHalo);
    h.position.set(0, 3.05, 0.06);
    const mPiso = brillo(l.luz);
    const piso = new T.Mesh(new T.PlaneGeometry(5.4, 3).rotateX(-Math.PI / 2), mPiso);
    piso.position.set(0, 0.135, 0.8);

    const { grupo, mover } = crearObjeto(l.objeto);
    grupo.scale.setScalar(0.92);
    const sobre = new T.Group();
    sobre.add(grupo);
    sobre.position.set(0, altoRemate[l.remate] - 0.06, l.objeto === "sillon" || l.objeto === "tele" ? -0.3 : -0.15);

    g.add(frente, reflejo, fondo, ...jambas, cuerpo, h, piso, sobre);
    escena.add(g);
    return { g, u, persiana, mHalo, mPiso, mover, l, sobre, vel: 0 };
  });

  const largo = LOCALES.length * PASO;
  const medio = ((LOCALES.length - 1) * PASO) / 2;

  // Vereda, cordón y calle mojada
  const tv = vereda();
  tv.repeat.set(110, 2.6);
  const mv = tenir(new T.MeshBasicMaterial({ map: tv }), "#ffffff", "#5661a0");
  const piso = new T.Mesh(new T.PlaneGeometry(largo + 60, 1.75).rotateX(-Math.PI / 2), mv);
  piso.position.set(medio, 0.12, 0.875);
  const cordon = new T.Mesh(new T.PlaneGeometry(largo + 60, 0.16), tenir(new T.MeshBasicMaterial(), "#b9bcc6", "#3b467f"));
  cordon.position.set(medio, 0.04, 1.75);
  const ta = asfalto();
  ta.repeat.set(9, 1);
  const calle = new T.Mesh(
    new T.PlaneGeometry(largo + 60, 12).rotateX(-Math.PI / 2),
    tenir(new T.MeshBasicMaterial({ map: ta, transparent: true }), "#a9b2cc", "#8f9ad8"),
  );
  calle.position.set(medio, -0.03, 7.75);
  const fosa = new T.Mesh(new T.PlaneGeometry(largo + 80, 9), tenir(new T.MeshBasicMaterial(), "#6f7fb8", "#0a1132"));
  fosa.position.set(medio, -4.55, -0.4);
  escena.add(piso, cordon, calle, fosa);

  // Ciudad al fondo
  const th = horizonte();
  th.repeat.set(3, 1);
  const lejos = new T.Mesh(new T.PlaneGeometry(190, 9.5), tenir(new T.MeshBasicMaterial({ map: th, transparent: true }), "#f2b8b0", "#6f86e0"));
  lejos.position.set(medio, 4, -34);
  escena.add(lejos);

  // Postes, faroles y cables
  const mPoste = tenir(new T.MeshBasicMaterial(), "#6b5a52", "#161d44");
  const mFarol = tenir(new T.MeshBasicMaterial(), "#c9ccd6", "#ffe9b8");
  const haloFarol = brillo("#ffd58a");
  const faroles: T.SpriteMaterial[] = [];
  const postes: number[] = [];
  for (let k = 0; k <= LOCALES.length; k += 2) postes.push((k - 0.5) * PASO);
  const farol = new T.CylinderGeometry(0.06, 0.09, 5.5, 8).translate(0, 2.75, 0);
  postes.forEach((x, k) => {
    const p = new T.Mesh(farol, mPoste);
    p.position.set(x, 0.12, 0.22);
    // El segundo poste queda detrás del texto de la portada: va sin farol para que se lea bien
    if (k === 1) {
      escena.add(p);
      return;
    }
    const brazo = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 1), mPoste);
    brazo.position.set(x, 5.4, 0.7);
    const l = new T.Mesh(new T.BoxGeometry(0.24, 0.08, 0.42), mFarol);
    l.position.set(x, 5.36, 1.2);
    const h = new T.Sprite(new T.SpriteMaterial({ map: halo, color: "#ffd58a", transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    h.material.opacity = 0;
    h.position.set(x, 5.2, 1.2);
    h.scale.setScalar(2.6);
    faroles.push(h.material);
    const charco = new T.Mesh(new T.PlaneGeometry(5, 3.4).rotateX(-Math.PI / 2), haloFarol);
    charco.position.set(x, 0.14, 1);
    escena.add(p, brazo, l, h, charco);
  });
  const mCable = new T.LineBasicMaterial({ color: "#0b1330" });
  postes.slice(1).forEach((x, k) => {
    [5.62, 5.2, 4.95].forEach((y, c) => {
      const a = postes[k];
      const pts = Array.from({ length: 17 }, (_, q) => {
        const f = q / 16;
        return new T.Vector3(a + (x - a) * f, y - Math.sin(f * Math.PI) * (0.34 + c * 0.1), 0.22);
      });
      escena.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), mCable));
    });
  });

  // Árboles en flor, con pétalos que caen
  const mFlor = new T.MeshStandardMaterial({ emissiveIntensity: 0.42, flatShading: true, roughness: 0.8 });
  const mPetalo = new T.MeshBasicMaterial({ side: T.DoubleSide });
  function pintarFlores() {
    const c = getComputedStyle(o.caja).getPropertyValue("--flor").trim() || "#7f9dff";
    mFlor.color.set(c);
    mFlor.emissive.set(c).multiplyScalar(0.7);
    mPetalo.color.set(c).lerp(new T.Color("#ffffff"), 0.3);
  }
  pintarFlores();
  const copa = new T.InstancedMesh(new T.IcosahedronGeometry(0.42, 1), mFlor, 120);
  const m4 = new T.Matrix4();
  const arboles = [4.5 * PASO, 8.5 * PASO];
  let semilla = 7;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
  for (let k = 0; k < 120; k++) {
    const a = rnd() * 6.28, e = rnd(), rad = 1.5 * Math.cbrt(rnd());
    const s = 0.55 + rnd() * 0.75;
    m4.makeRotationY(a).scale(new T.Vector3(s, s, s));
    m4.setPosition(arboles[k % 2] + Math.cos(a) * rad, 5 + (e - 0.4) * 1.9, -3.6 + Math.sin(a) * rad * 0.75);
    copa.setMatrixAt(k, m4);
  }
  escena.add(copa);
  arboles.forEach((x) => {
    const tronco = new T.Mesh(new T.CylinderGeometry(0.08, 0.15, 4.8, 7).translate(0, 2.4, 0), mPoste);
    tronco.position.set(x, 0.12, -3.6);
    escena.add(tronco);
  });
  const NP = 70;
  const petalos = new T.InstancedMesh(new T.PlaneGeometry(0.09, 0.07), mPetalo, NP);
  petalos.frustumCulled = copa.frustumCulled = false;
  const pt = Array.from({ length: NP }, (_, k) => ({ x: arboles[k % 2] + (rnd() - 0.5) * 3.4, z: 0.4 + rnd() * 2.6, f: rnd() * 7, v: 0.45 + rnd() * 0.4 }));
  escena.add(petalos);
  const eu = new T.Euler(), qu = new T.Quaternion(), v1 = new T.Vector3(), uno = new T.Vector3(1, 1, 1);

  const persona = crearPersona();
  persona.grupo.position.set(o.inicial * PASO - 1.2, 0.12, 1.15);
  escena.add(persona.grupo);

  /* ---------- Estado ---------- */
  let foco = o.inicial;
  let cx = o.quieto ? foco * PASO : (foco + 1.6) * PASO;
  let destino = foco * PASO;
  let noche = o.quieto ? 1 : 0;
  let deNoche = o.quieto;
  let ancho = 1, alto = 1, movil = false;
  const puntero = new T.Vector2(0, 0), suave = new T.Vector2(0, 0);
  let sobreLocal = -1;
  let arrastre: { x: number; cx: number; mov: number; id: number } | null = null;
  let t = 0, antes = 0, cuadro = 0, visible = true;
  const inicio = o.quieto ? undefined : window.setTimeout(() => (deNoche = true), 1100);

  function medir() {
    ancho = o.caja.clientWidth;
    alto = o.caja.clientHeight;
    movil = ancho < 760;
    render.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.6 : 1.75));
    render.setSize(ancho, alto);
    camara.aspect = ancho / alto;
    // El local elegido queda a la derecha del texto en pantallas anchas, y abajo en el celular.
    const dx = movil ? 0 : -ancho * 0.22;
    const dy = movil ? -alto * 0.155 : -alto * 0.155;
    camara.setViewOffset(ancho, alto, dx, dy, ancho, alto);
    pedir();
  }

  function ubicarCamara() {
    // px por metro que queremos en el frente del local
    const ppm = movil ? Math.min(ancho / 4.7, alto * 0.088) : Math.min(ancho * 0.08, alto * 0.108);
    const dist = alto / (2 * Math.tan((camara.fov * Math.PI) / 360) * ppm);
    const giro = (movil ? 0.2 : 0.5) + suave.x * 0.07;
    camara.position.set(cx + Math.sin(giro) * dist, 1.75 + suave.y * 0.25, Math.cos(giro) * dist);
    camara.lookAt(cx, 1.95, 0);
  }

  const rayo = new T.Raycaster();
  function apuntar(ev: PointerEvent) {
    const r = render.domElement.getBoundingClientRect();
    puntero.set(((ev.clientX - r.left) / r.width) * 2 - 1, -(((ev.clientY - r.top) / r.height) * 2 - 1));
    rayo.setFromCamera(puntero, camara);
    const g = rayo.intersectObjects(locales.map((l) => l.persiana))[0];
    sobreLocal = g ? (g.object.userData.i as number) : -1;
    if (g?.uv) locales[sobreLocal].u.dedo.value.copy(g.uv);
    o.caja.style.cursor = arrastre && arrastre.mov > 6 ? "grabbing" : sobreLocal >= 0 ? "pointer" : "grab";
  }

  function enfocar(i: number) {
    const n = Math.max(0, Math.min(LOCALES.length - 1, i));
    destino = n * PASO;
    if (n !== foco) {
      foco = n;
      o.alEnfocar(n);
    }
    if (o.quieto) cx = destino;
    pedir();
  }

  const mueve = (ev: PointerEvent) => {
    if (arrastre) {
      const d = ev.clientX - arrastre.x;
      arrastre.mov = Math.max(arrastre.mov, Math.abs(d));
      if (arrastre.mov > 6) {
        const ppm = movil ? ancho / 4.55 : ancho * 0.085;
        destino = Math.max(-1, Math.min(largo - PASO + 1, arrastre.cx - d / ppm));
        const n = Math.max(0, Math.min(LOCALES.length - 1, Math.round(destino / PASO)));
        if (n !== foco) {
          foco = n;
          o.alEnfocar(n);
        }
      }
    }
    if (ev.pointerType === "mouse" || arrastre) apuntar(ev);
    pedir();
  };
  const baja = (ev: PointerEvent) => {
    if (ev.button) return;
    arrastre = { x: ev.clientX, cx: destino, mov: 0, id: ev.pointerId };
    apuntar(ev);
  };
  const suelta = (ev: PointerEvent) => {
    if (!arrastre) return;
    const fue = arrastre;
    arrastre = null;
    if (ev.type === "pointerup" && fue.mov <= 6) {
      apuntar(ev);
      if (sobreLocal >= 0) {
        if (sobreLocal === foco) o.alTocar(foco);
        else enfocar(sobreLocal);
      }
    } else enfocar(Math.round(destino / PASO));
    if (ev.pointerType !== "mouse") sobreLocal = -1;
    o.caja.style.cursor = "grab";
  };
  const sale = () => {
    if (!arrastre) sobreLocal = -1;
  };
  o.caja.addEventListener("pointerdown", baja);
  o.caja.addEventListener("pointerleave", sale);
  window.addEventListener("pointermove", mueve, { passive: true });
  window.addEventListener("pointerup", suelta);
  window.addEventListener("pointercancel", suelta);

  /* ---------- Bucle ---------- */
  function pintar(ahora: number) {
    cuadro = 0;
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016);
    antes = ahora;
    if (!o.quieto) t += dt;
    const k = (v: number) => 1 - Math.exp(-dt * v);
    const meta = deNoche ? 1 : 0;
    noche = o.quieto ? meta : noche + Math.sign(meta - noche) * Math.min(Math.abs(meta - noche), dt / 2.2);
    const n = noche * noche * (3 - 2 * noche);
    o.alCambiarLuz(n);
    cx += (destino - cx) * k(arrastre ? 14 : 3.4);
    suave.lerp(o.quieto ? new T.Vector2() : puntero, k(3));
    ubicarCamara();

    tintes.forEach(({ m, dia, noche: no }) => m.color.lerpColors(dia, no, n));
    cielo.intensity = 2.3 - n * 1.25;
    cielo.color.set("#fff3e2").lerp(new T.Color("#93a6ff"), n);
    sol.intensity = 1.6 - n * 0.9;
    faroles.forEach((m) => (m.opacity = n * 0.75));
    haloFarol.opacity = n * 0.3;

    locales.forEach((l, i) => {
      const u = l.u;
      // Baja en cadena desde el local elegido; rebota apenas al tocar el piso
      const lejosDe = Math.abs(i - o.inicial) * 0.09;
      const quiere = deNoche ? noche > 0.12 + Math.min(lejosDe, 0.45) : u.luz.value > 0.02;
      if (o.quieto) {
        u.baja.value = u.luz.value = deNoche ? 1 : 0.1;
        if (!deNoche) u.luz.value = 0;
      } else if (quiere) {
        l.vel += dt * 2.6;
        u.baja.value += l.vel * dt;
        if (u.baja.value > 1) {
          u.baja.value = 1;
          l.vel = l.vel > 0.5 ? -l.vel * 0.16 : 0;
        }
      } else {
        l.vel = 0;
        u.baja.value += (0.1 - u.baja.value) * k(deNoche ? 0.01 : 2.6);
      }
      if (!o.quieto) {
        const enciende = deNoche && u.baja.value > 0.985;
        u.luz.value = Math.max(0, Math.min(1, u.luz.value + (enciende ? dt / 0.9 : deNoche ? 0 : -dt / 0.45)));
        u.fuerza.value += ((sobreLocal === i ? 1 : 0) - u.fuerza.value) * k(5);
      }
      u.t.value = t;
      u.noche.value = n;
      l.mHalo.opacity = n * 0.34;
      l.mPiso.opacity = u.luz.value * 0.42;
      l.mover(t + i * 1.7, n);
      const s = 1 + (i === foco ? 0.12 : 0);
      l.sobre.scale.setScalar(l.sobre.scale.x + (s - l.sobre.scale.x) * k(6));
    });

    for (let p = 0; p < NP; p++) {
      const q = pt[p];
      const y = 5 - ((t * q.v + q.f) % 5);
      eu.set(t * 2 + q.f, t + q.f, q.f);
      v1.set(q.x + Math.sin(t + q.f * 3) * 0.4 - (5 - y) * 2.1, Math.max(0.14, y), q.z);
      petalos.setMatrixAt(p, m4.compose(v1, qu.setFromEuler(eu), uno));
    }
    petalos.instanceMatrix.needsUpdate = true;
    persona.mover(t, dt, foco * PASO - (movil ? 1.8 : 1.6), camara.position, o.quieto);

    render.render(escena, camara);
    if (!o.quieto) pedir();
  }
  function pedir() {
    if (!cuadro && visible && !document.hidden) cuadro = requestAnimationFrame(pintar);
  }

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
  medir();

  return {
    ir: enfocar,
    noche(si) {
      window.clearTimeout(inicio);
      deNoche = si;
      pedir();
    },
    destruir() {
      window.clearTimeout(inicio);
      cancelAnimationFrame(cuadro);
      visible = false;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vuelve);
      o.caja.removeEventListener("pointerdown", baja);
      o.caja.removeEventListener("pointerleave", sale);
      window.removeEventListener("pointermove", mueve);
      window.removeEventListener("pointerup", suelta);
      window.removeEventListener("pointercancel", suelta);
      escena.traverse((n) => {
        const m = n as T.Mesh;
        m.geometry?.dispose();
        for (const mt of [m.material].flat()) {
          if (!mt) continue;
          (mt as T.MeshBasicMaterial).map?.dispose();
          mt.dispose();
        }
      });
      locales.forEach((l) => l.u.mapa.value.dispose());
      render.dispose();
      render.domElement.remove();
    },
  };
}
