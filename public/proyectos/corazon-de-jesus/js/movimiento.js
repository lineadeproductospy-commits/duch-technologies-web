/* Movimiento de la página. Nunca toca el desplazamiento: solo observa qué entra en pantalla.
   Sin JavaScript, o con movimiento reducido, todo se ve quieto y completo. */
const $$ = (s) => [...document.querySelectorAll(s)];

const TARJETAS = '.hoy li, .especialidades li, .duda, .recuadro, .tambien-titulo, .tambien > li, #dias, #dia-resumen, .regla, .turno h2 + p, #formulario, .previa, address, .contacto dl > div, .contacto .boton, .redes-titulo, .redes li';

function separarPalabras(titulo) {
  const partes = titulo.textContent.trim().split(/\s+/).map((texto, n) => {
    const palabra = document.createElement('span');
    palabra.className = 'palabra';
    palabra.style.setProperty('--n', n);
    palabra.textContent = texto;
    return palabra;
  });
  titulo.replaceChildren(...partes.flatMap((p, n) => (n ? [' ', p] : [p])));
}

function mostrar(elementos) {
  const orden = new Map();
  elementos.filter((el) => el.classList.contains('espera')).forEach((el) => {
    const n = orden.get(el.parentElement) ?? 0;
    orden.set(el.parentElement, n + 1);
    el.style.setProperty('--d', `${Math.min(n, 6) * 70}ms`);
    el.classList.replace('espera', 'entra');
  });
}

function aparecer() {
  $$('main h2').forEach(separarPalabras);
  const elementos = $$(`main h2, ${TARJETAS}, #barras`);
  const visibles = (lista) => lista.filter((e) => e.isIntersecting).map((e) => e.target);
  const entra = new IntersectionObserver((lista) => mostrar(visibles(lista)), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  // Se prepara otra vez solo si quedó por debajo de la pantalla: al subir se lee todo quieto y al volver a bajar se repite.
  const sale = new IntersectionObserver((lista) => lista.forEach(({ target, isIntersecting, boundingClientRect }) => {
    if (isIntersecting || boundingClientRect.top < innerHeight) return;
    target.classList.remove('entra');
    target.classList.add('espera');
  }));
  elementos.forEach((el) => { entra.observe(el); sale.observe(el); });
  // Al llegar al final de la página, o al entrar con el teclado, no queda nada sin mostrar.
  new IntersectionObserver((lista) => lista[0].isIntersecting && mostrar(elementos.filter((el) => el.getBoundingClientRect().top < innerHeight)), { threshold: 0.3 })
    .observe(document.querySelector('footer'));
  document.addEventListener('focusin', (e) => {
    const oculto = e.target.closest('.espera');
    if (oculto) mostrar([oculto]);
  });
}

function marcarSeccion() {
  const enlaces = new Map($$('#menu a[href^="#"]:not(.boton)').map((a) => [a.hash.slice(1), a]));
  const activas = new Set();
  const vigia = new IntersectionObserver((lista) => {
    lista.forEach(({ target, isIntersecting }) => (isIntersecting ? activas.add(target.id) : activas.delete(target.id)));
    // Las secciones se superponen unos píxeles: si hay dos a la vez, vale la que va entrando.
    const actual = [...enlaces.keys()].filter((id) => activas.has(id)).at(-1);
    enlaces.forEach((a, id) => (id === actual ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  }, { rootMargin: '-40% 0px -59% 0px' });
  enlaces.forEach((_, id) => vigia.observe(document.getElementById(id)));
}

// El globo del mensaje responde cuando cambia una opción, para que se note que el texto se actualizó.
function avisarMensaje() {
  const mensaje = document.querySelector('#mensaje');
  document.querySelector('#formulario').addEventListener('change', () => mensaje.animate(
    [{ translate: '0 6px', opacity: 0.55 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' },
  ));
}

export function iniciarMovimiento() {
  if (!('IntersectionObserver' in window)) return;
  marcarSeccion();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  aparecer();
  avisarMensaje();
}
