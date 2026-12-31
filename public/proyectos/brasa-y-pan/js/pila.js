/* Muestra una hamburguesa abierta, con fotos de cada ingrediente, una capa sobre otra. */
(() => {
  const ING = window.BURGER.ingredientes;
  const QUESOS = ['cheddar', 'suizo'];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  /* {carne: 2, cheddar: 1, tomate: 1} → capas de abajo hacia arriba.
     La foto del queso ya trae su carne debajo, por eso cada queso reemplaza a una carne. */
  function capas(lleva) {
    const lista = ['base'];
    const conQueso = QUESOS.flatMap((q) => Array(lleva[q] || 0).fill(q));
    for (let i = 0; i < (lleva.carne || 0); i++) lista.push(conQueso[i] || 'carne');
    for (const id of Object.keys(ING)) {
      if (['base', 'pan', 'carne', ...QUESOS].includes(id)) continue;
      for (let i = 0; i < (lleva[id] || 0); i++) lista.push(id);
    }
    lista.push('pan');
    return lista;
  }

  /* Dibuja o actualiza la pila. Lo que sigue estando se mueve; lo nuevo cae; lo que sobra sale. */
  function dibujar(caja, lleva, { animar = true } = {}) {
    const veces = {};
    const actuales = new Map([...caja.children].filter((n) => !n.dataset.sale).map((n) => [n.dataset.clave, n]));
    const mover = animar && !quieto.matches;
    let y = 0;
    let nuevas = 0;
    capas(lleva).forEach((id, i) => {
      veces[id] = (veces[id] || 0) + 1;
      const clave = `${id}-${veces[id]}`;
      let img = actuales.get(clave);
      actuales.delete(clave);
      const nueva = !img;
      if (nueva) {
        img = new Image(680, Math.round(680 * ING[id].prop));
        img.alt = '';
        img.decoding = 'async';
        img.src = `${window.BURGER.ruta || ''}img/capas/${id}.webp`;
        img.dataset.clave = clave;
        img.dataset.capa = id;
        caja.append(img);
      }
      img.style.zIndex = i;
      // Las porciones repetidas van espejadas y corridas, para que no parezcan copias.
      const par = veces[id] % 2 === 0;
      img.style.scale = par ? '-1 1' : '1 1';
      img.style.setProperty('--x', id === 'pan' || id === 'base' ? 0 : [-0.012, 0.014, 0.004][i % 3]);
      img.style.setProperty('--giro', id === 'base' ? 0 : [1.2, -1, 0.5, -1.4][i % 4]);
      img.style.setProperty('--i', i);
      img.style.setProperty('--y', y.toFixed(3));
      if (nueva && mover) {
        img.animate(
          [{ opacity: 0, translate: '0 -90px' }, { opacity: 1, offset: 0.4 }, { opacity: 1, translate: '0 0' }],
          { duration: 420, delay: nuevas++ * 70, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'backwards' },
        );
      }
      y += ING[id].alto;
    });
    for (const img of actuales.values()) {
      if (!mover) { img.remove(); continue; }
      img.dataset.sale = '1';
      img.animate([{ opacity: 1 }, { opacity: 0, translate: '60px -20px' }], { duration: 200, fill: 'forwards' }).onfinish = () => img.remove();
    }
    caja.style.setProperty('--alto', y.toFixed(3));
    caja.style.setProperty('--capas', capas(lleva).length);
  }

  window.Pila = { capas, dibujar };
})();
