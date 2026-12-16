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
