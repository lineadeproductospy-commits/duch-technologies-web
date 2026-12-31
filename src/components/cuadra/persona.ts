import * as T from "three";

const ZANCADA = 4.2; // radianes de paso por metro: así el pie no patina

/* Quien pasea por la cuadra: acompaña al visitante de local en local,
   y al llegar se para, mira el celular y saluda. */
export function crearPersona() {
  const mat = (color: string, brillo = 0.16) => new T.MeshStandardMaterial({ color, roughness: 0.85, emissive: color, emissiveIntensity: brillo });
  const piel = mat("#d09468", 0.42), pelo = mat("#2a1a14", 0.06), buzo = mat("#5cd6ff", 0.36), forro = mat("#2f9fd0", 0.3), jean = mat("#3b4c9c", 0.3);
  const blanco = mat("#f4f6fb", 0.35), negro = mat("#14121a", 0);
  const pantalla = new T.MeshBasicMaterial({ color: "#dff6ff" });

  const pieza = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => {
    const p = new T.Mesh(g, m);
    p.position.set(x, y, z);
    return p;
  };
  const nodo = (x: number, y: number, z: number, ...hijos: T.Object3D[]) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (hijos.length) g.add(...hijos);
    return g;
  };

  // Todo mira hacia +z
  const cabeza = nodo(0, 0.7, 0.01,
    pieza(new T.SphereGeometry(0.155, 24, 18).scale(0.92, 1.08, 0.96), piel),
    pieza(new T.SphereGeometry(0.17, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(0.96, 1.08, 1).rotateX(-0.42), pelo, 0, 0.012, -0.008),
    pieza(new T.SphereGeometry(0.075, 14, 10).scale(1.5, 0.62, 0.8), pelo, 0.035, 0.135, 0.09),
    pieza(new T.SphereGeometry(0.02, 10, 8), piel, 0, -0.012, 0.152),
  );
  const ojos = [-1, 1].map((s) => {
    cabeza.add(
      pieza(new T.SphereGeometry(0.032, 10, 8), piel, s * 0.145, -0.005, 0),
      pieza(new T.BoxGeometry(0.05, 0.011, 0.012), pelo, s * 0.056, 0.063, 0.139),
    );
    const o = pieza(new T.SphereGeometry(0.019, 10, 8), negro, s * 0.056, 0.022, 0.138);
    cabeza.add(o);
    return o;
  });
  const boca = pieza(new T.TorusGeometry(0.034, 0.007, 6, 14, Math.PI).rotateZ(Math.PI), negro, 0, -0.052, 0.142);
  cabeza.add(boca);

  const brazos = [-1, 1].map((s) => {
    const mano = pieza(new T.SphereGeometry(0.05, 12, 10), piel, 0, -0.29, 0);
    const codo = nodo(0, -0.27, 0, pieza(new T.CapsuleGeometry(0.052, 0.17, 5, 12), buzo, 0, -0.12, 0), mano);
    const hombro = nodo(s * 0.205, 0.46, 0, pieza(new T.CapsuleGeometry(0.06, 0.2, 5, 12), buzo, 0, -0.13, 0), codo);
    hombro.rotation.order = "ZXY";
    return { s, codo, hombro };
  });
  const celular = nodo(0, -0.33, 0.045, pieza(new T.BoxGeometry(0.085, 0.165, 0.014), negro), pieza(new T.PlaneGeometry(0.072, 0.145), pantalla, 0, 0, 0.0085));
  celular.children[1].rotation.y = Math.PI;
  celular.children[1].position.z = -0.0085;
  brazos[0].codo.add(celular);

  const torso = nodo(0, 0.86, 0,
    pieza(new T.CapsuleGeometry(0.165, 0.24, 8, 20).scale(1.12, 1, 0.8), buzo, 0, 0.3, 0),
    pieza(new T.CylinderGeometry(0.172, 0.165, 0.06, 20).scale(1.1, 1, 0.82), forro, 0, 0.075, 0),
    pieza(new T.TorusGeometry(0.105, 0.045, 8, 18).rotateX(Math.PI / 2).scale(1, 0.9, 0.95), forro, 0, 0.52, -0.02),
    pieza(new T.CylinderGeometry(0.055, 0.06, 0.12, 12), piel, 0, 0.55, 0),
    cabeza,
    ...brazos.map((b) => b.hombro),
  );

  const piernas = [-1, 1].map((s) => {
    const pie = nodo(0, -0.385, 0,
      pieza(new T.CapsuleGeometry(0.052, 0.13, 5, 12).rotateX(Math.PI / 2).scale(1, 0.85, 1), blanco, 0, -0.012, 0.045),
      pieza(new T.BoxGeometry(0.105, 0.025, 0.235), forro, 0, -0.052, 0.045),
    );
    const rodilla = nodo(0, -0.4, 0, pieza(new T.CapsuleGeometry(0.063, 0.25, 5, 12), jean, 0, -0.17, 0), pie);
    const cadera = nodo(s * 0.085, 0.86, 0, pieza(new T.CapsuleGeometry(0.078, 0.26, 5, 12), jean, 0, -0.18, 0), rodilla);
    return { cadera, rodilla, pie };
  });

  const cuerpo = nodo(0, 0, 0, torso, pieza(new T.SphereGeometry(0.16, 18, 12).scale(1.08, 0.75, 0.82), jean, 0, 0.87, 0), ...piernas.map((p) => p.cadera));
  const grupo = nodo(0, 0, 0, cuerpo);

  let anda = 0, fase = 0, parado = 0;
  const v = new T.Vector3();
  const suave = (x: number) => x * x * (3 - 2 * x);
  return {
    grupo,
    mover(t: number, dt: number, x: number, camara: T.Vector3, quieto: boolean) {
      const falta = x - grupo.position.x;
      const camina = Math.abs(falta) > 0.03 && !quieto;
      let rapidez = 0;
      if (quieto) grupo.position.x = x;
      else if (camina) {
        rapidez = Math.min(6, Math.max(1.1, Math.abs(falta) * 1.4));
        const avance = Math.min(Math.abs(falta), dt * rapidez);
        grupo.position.x += Math.sign(falta) * avance;
        fase += avance * ZANCADA * (rapidez > 2.4 ? 0.72 : 1);
      }
      parado = camina ? 0 : parado + dt;
      const k = 1 - Math.exp(-dt * 8);
      anda += ((camina ? 1 : 0) - anda) * k;
      v.copy(camara).sub(grupo.position);
      const quiere = camina ? (Math.sign(falta) * Math.PI) / 2 : Math.atan2(v.x, v.z) + 0.3;
      if (quieto) cuerpo.rotation.y = quiere;
      else cuerpo.rotation.y += Math.atan2(Math.sin(quiere - cuerpo.rotation.y), Math.cos(quiere - cuerpo.rotation.y)) * k;

      const corre = Math.min(1, Math.max(0, (rapidez - 2) / 3)) * anda;
      const quietud = 1 - anda;
      const amplitud = (0.5 + corre * 0.3) * anda;

      piernas.forEach((p, i) => {
        const f = fase + i * Math.PI;
        const muslo = -Math.sin(f) * amplitud;
        // La rodilla se dobla mientras la pierna vuelve hacia adelante
        const dobla = (Math.max(0, Math.cos(f)) * (0.85 + corre * 0.6) + 0.06) * anda;
        p.cadera.rotation.x = muslo + (i ? -0.1 : 0.03) * quietud;
        p.cadera.rotation.z = (i ? 0.07 : -0.03) * quietud;
        p.rodilla.rotation.x = dobla + (i ? 0.13 : 0) * quietud;
        p.pie.rotation.x = -(muslo + dobla) * 0.55 * anda;
      });
      // El cuerpo baja cuando las piernas se abren
      cuerpo.position.y = -(1 - Math.cos(Math.sin(fase) * amplitud)) * 0.8 + Math.sin(t * 1.7) * 0.004 * quietud;

      // Al parar mira el celular; cada tanto levanta la vista y saluda
      const ciclo = quieto ? 0 : parado % 9;
      const saluda = quietud * suave(Math.min(1, Math.max(0, Math.min(ciclo - 0.7, 3.4 - ciclo) * 2.5)));
      const mira = quietud * (1 - saluda);
      brazos.forEach(({ s, hombro, codo }, i) => {
        const vaiven = Math.sin(fase + i * Math.PI) * amplitud * 0.85;
        const conCelular = i === 0;
        const alza = conCelular ? quietud * (0.45 + mira * 0.55) : 0;
        hombro.rotation.x = vaiven - alza * 0.55 + (conCelular ? 0 : -0.15 * saluda);
        hombro.rotation.z = s * (0.09 + (conCelular ? 0 : saluda * 2.05)) - (conCelular ? -0.12 * alza : 0);
        codo.rotation.x = -(0.25 + corre * 1.1) * anda - alza * 1.55 - (conCelular ? 0 : 0.12 * quietud * (1 - saluda));
        codo.rotation.z = conCelular ? alza * 0.35 : saluda * (0.75 + Math.sin(t * 9) * 0.38);
      });
      torso.rotation.x = 0.05 * anda + corre * 0.16;
      torso.rotation.y = Math.sin(fase) * 0.13 * anda;
      torso.rotation.z = Math.sin(t * 0.9) * 0.012 * quietud;
      cabeza.rotation.x = mira * 0.36 - saluda * 0.05;
      cabeza.rotation.y = -mira * 0.2 - saluda * 0.25 - torso.rotation.y;
      cabeza.rotation.z = saluda * 0.1;
      const parpadeo = !quieto && t % 3.7 < 0.13 ? 0.12 : 1;
      ojos.forEach((o) => (o.scale.y = parpadeo));
    },
  };
}
