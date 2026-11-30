import './theme.js';
import './telemetry.js';

/** Fecha o menu móvel após navegação, clique externo ou Escape. */
export function configurarMenuDaLanding(menu) {
  menu.ownerDocument.addEventListener('click', (evento) => {
    if (!menu.contains(evento.target) || evento.target.closest('a')) {
      menu.open = false;
    }
  });

  menu.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.open) {
      evento.preventDefault();
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
}

/** Recolhe o cabeçalho na descida e o mostra ao voltar. */
export function configurarRolagemDaLanding(barra, janela) {
  const menu = barra.querySelector('details');
  let posicaoAnterior = janela.scrollY;

  janela.addEventListener('scroll', () => {
    const posicao = janela.scrollY;

    if (posicao < posicaoAnterior || posicao <= 160 || menu.open) {
      barra.classList.remove('is-hidden');
    } else {
      barra.classList.add('is-hidden');
    }

    posicaoAnterior = posicao;
  }, { passive: true });
}
