import * as T from "three";

/* El perro de la cuadra: acompaña al visitante de local en local y se sienta a mirarlo. */
export function crearPerro() {
  const pelo = new T.MeshStandardMaterial({ color: "#c98545", roughness: 0.9, emissive: "#c98545", emissiveIntensity: 0.12 });
  const claro = new T.MeshStandardMaterial({ color: "#f1dcc0", roughness: 0.9, emissive: "#f1dcc0", emissiveIntensity: 0.12 });
  const negro = new T.MeshStandardMaterial({ color: "#1b1412", roughness: 0.4 });
  const pieza = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => {
    const p = new T.Mesh(g, m);
    p.position.set(x, y, z);
    return p;
  };
  const grupo = new T.Group();
  const cuerpo = new T.Group(); // mira hacia +z
  grupo.add(cuerpo);
  const lomo = new T.Group();
  lomo.position.set(0, 0.36, -0.2);
  lomo.add(pieza(new T.CapsuleGeometry(0.13, 0.36, 6, 14).rotateX(Math.PI / 2), pelo, 0, 0, 0.2), pieza(new T.SphereGeometry(0.115, 14, 10), claro, 0, -0.03, 0.4));
  const cola = new T.Group();
  const punta = pieza(new T.CapsuleGeometry(0.028, 0.24, 4, 8), pelo, 0, 0.14, 0);
  cola.add(punta);
  cola.position.set(0, 0.06, -0.08);
  cola.rotation.x = -0.6;
  const cabeza = new T.Group();
  cabeza.position.set(0, 0.24, 0.5);
  cabeza.add(
    pieza(new T.SphereGeometry(0.135, 18, 14), pelo, 0, 0, 0),
    pieza(new T.CapsuleGeometry(0.06, 0.08, 6, 12).rotateX(Math.PI / 2), claro, 0, -0.04, 0.13),
    pieza(new T.SphereGeometry(0.03, 10, 8), negro, 0, -0.015, 0.225),
    pieza(new T.SphereGeometry(0.02, 8, 8), negro, -0.055, 0.035, 0.115),
    pieza(new T.SphereGeometry(0.02, 8, 8), negro, 0.055, 0.035, 0.115),
  );
  const orejas = [-1, 1].map((s) => {
    const o = pieza(new T.ConeGeometry(0.05, 0.15, 8), pelo, s * 0.085, 0.135, -0.01);
    o.rotation.z = -s * 0.25;
    cabeza.add(o);
    return o;
  });
  lomo.add(cola, cabeza);
  cuerpo.add(lomo);
  const patas = [[-0.075, 0.18], [0.075, 0.18], [-0.075, -0.17], [0.075, -0.17]].map(([x, z]) => {
    const p = new T.Group();
    p.position.set(x, 0.3, z);
    p.add(pieza(new T.CapsuleGeometry(0.035, 0.22, 4, 8), z > 0 ? claro : pelo, 0, -0.14, 0));
    cuerpo.add(p);
    return p;
  });

  let sentado = 1;
  const v = new T.Vector3();
  return {
    grupo,
    mover(t: number, dt: number, x: number, camara: T.Vector3, quieto: boolean) {
      const falta = x - grupo.position.x;
      const camina = Math.abs(falta) > 0.05 && !quieto;
      if (quieto) grupo.position.x = x;
      else if (camina) grupo.position.x += Math.sign(falta) * Math.min(Math.abs(falta), dt * Math.max(1.6, Math.abs(falta) * 1.5));
      sentado += ((camina ? 0 : 1) - sentado) * (1 - Math.exp(-dt * 7));
      v.copy(camara).sub(grupo.position);
      const frente = Math.atan2(v.x, v.z);
      const quiere = camina ? (Math.sign(falta) * Math.PI) / 2 : frente + 0.5;
      cuerpo.rotation.y += Math.atan2(Math.sin(quiere - cuerpo.rotation.y), Math.cos(quiere - cuerpo.rotation.y)) * (1 - Math.exp(-dt * 7));
      const paso = t * 13;
      patas.forEach((p, i) => {
        const trote = Math.sin(paso + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.7 * (1 - sentado);
        p.rotation.x = trote + (i > 1 ? -1.35 * sentado : -0.08 * sentado);
        p.position.y = 0.3 - (i > 1 ? 0.22 * sentado : 0);
      });
      lomo.rotation.x = -0.62 * sentado;
      lomo.position.y = 0.36 - 0.2 * sentado + Math.abs(Math.sin(paso)) * 0.03 * (1 - sentado);
      cabeza.rotation.x = 0.55 * sentado;
      cabeza.rotation.z = Math.sin(t * 0.7) * 0.16 * sentado;
      cabeza.rotation.y = -0.5 * sentado;
      cola.rotation.z = Math.sin(t * 11) * 0.6;
      orejas.forEach((o, i) => (o.rotation.x = Math.sin(t * 2.3 + i) * 0.08));
    },
  };
}
