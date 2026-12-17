document.documentElement.classList.add('js');

const boton = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
boton?.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  boton.setAttribute('aria-expanded', abierto);
});

document.querySelector('.ver-clave')?.addEventListener('change', (ev) => {
  document.querySelectorAll('input[name^="clave"]').forEach((i) => {
    i.type = ev.target.checked ? 'text' : 'password';
  });
});

document.querySelectorAll('.sub-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const item = b.closest('.menu-item');
    b.setAttribute('aria-expanded', item.classList.toggle('abierto'));
  });
});

const raiz = document.documentElement;
const btnTema = document.querySelector('.tema-btn');
function etiquetaTema() {
  btnTema?.setAttribute('aria-label', raiz.dataset.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo noche');
}
etiquetaTema();
btnTema?.addEventListener('click', () => {
  raiz.dataset.theme = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('tema', raiz.dataset.theme); } catch (e) {}
  etiquetaTema();
});
// Si no hay elección guardada, sigue el cambio del navegador/sistema.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (ev) => {
  let guardado = null;
  try { guardado = localStorage.getItem('tema'); } catch (e) {}
  if (guardado !== 'dark' && guardado !== 'light') {
    raiz.dataset.theme = ev.matches ? 'dark' : 'light';
    etiquetaTema();
  }
});
