const menu = document.querySelector('nav');
const toggle = document.querySelector('.toggle');
const links = [...menu.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});

function updateNav() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // On tall screens, the final two anchors can share the same scroll position.
  const requested = sections.findIndex(section =>
    '#' + section.id === location.hash && section.getBoundingClientRect().top >= menu.parentElement.offsetHeight - 2);
  const current = atEnd ? (requested >= 0 ? requested : sections.length - 1) :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .32);
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
window.addEventListener('hashchange', updateNav);
updateNav();

const dialog = document.querySelector('dialog');
const form = document.querySelector('#wpp-form');
document.querySelectorAll('[data-wpp-open]').forEach(trigger => {
  trigger.addEventListener('click', event => {
    event.preventDefault();
    if (trigger.dataset.wppOpen) form.elements.servico.value = trigger.dataset.wppOpen;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
dialog.querySelectorAll('[data-wpp-close]').forEach(button => {
  button.addEventListener('click', () => dialog.close());
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const lines = ['Olá, Kaiky! Vim pelo seu site.', ''];
  for (const [name, label] of Object.entries({
    nome: 'Nome', contato: 'Contato', negocio: 'Negócio',
    servico: 'Serviço', prazo: 'Prazo', descricao: 'Descrição'
  })) {
    const value = data.get(name)?.trim();
    if (value) lines.push('*' + label + ':* ' + value);
  }
  const url = document.querySelector('.actions [data-wpp-open]').href;
  window.open(url + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  dialog.close();
});

const copy = document.querySelector('#copy');
let timer;
copy.addEventListener('click', async () => {
  const address = copy.previousElementSibling;
  const message = copy.nextElementSibling;
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    message.textContent = 'E-mail copiado';
  } catch {
    window.getSelection().selectAllChildren(address);
    message.textContent = 'Selecione e copie o e-mail';
  }
  clearTimeout(timer);
  timer = setTimeout(() => { message.textContent = ''; }, 2800);
});

// O conteúdo continua visível se o navegador não oferecer IntersectionObserver.
if ('IntersectionObserver' in window) {
  const hero = document.querySelector('.hero');
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) {
        hero.classList.toggle('paused', entry.intersectionRatio < 0.14);
      } else if (entry.isIntersecting) {
        entry.target.classList.add('arrive');
        visibility.unobserve(entry.target);
      }
    }
  }, { threshold: [0, 0.14] });
  visibility.observe(hero);
  document.querySelectorAll('.block h2, .services article, .project, .channels')
    .forEach(element => visibility.observe(element));
}
