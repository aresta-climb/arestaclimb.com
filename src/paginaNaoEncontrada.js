import { inicializarFallback } from './fallbackApp.js';
import { extrairPrefixoIdiomaWeb } from './seletorIdioma.js';
import './analiticosUmami.js';

/**
 * Módulo de Controle da Página 404 do Aresta Climb.
 * Gerencia contagem regressiva, redirecionamento automático para a raiz e fallback de deep links.
 */

/**
 * Inicia contagem regressiva em segundos invocando callbacks a cada tick e na conclusão.
 *
 * @param {number} segundos
 * @param {(restantes: number) => void} aoAtualizar
 * @param {() => void} aoConcluir
 * @returns {ReturnType<typeof setInterval> | null}
 */
export function iniciarContagemRegressiva(segundos, aoAtualizar, aoConcluir) {
  if (segundos <= 0) {
    aoConcluir();
    return null;
  }

  let tempoRestante = segundos;
  const intervaloId = setInterval(() => {
    tempoRestante -= 1;
    aoAtualizar(tempoRestante);

    if (tempoRestante <= 0) {
      clearInterval(intervaloId);
      aoConcluir();
    }
  }, 1000);

  return intervaloId;
}

/**
 * Cancela o intervalo ativo e atualiza a mensagem de aviso quando presente.
 *
 * @param {ReturnType<typeof setInterval> | null} intervaloId
 * @param {HTMLElement | null} elementoAviso
 * @returns {boolean}
 */
export function cancelarRedirecionamento(intervaloId, elementoAviso) {
  if (intervaloId) {
    clearInterval(intervaloId);
  }
  if (elementoAviso) {
    elementoAviso.textContent =
      elementoAviso.getAttribute('data-msg-cancelado') ||
      'Redirecionamento automático cancelado.';
  }
  return true;
}

/**
 * Redireciona o navegador para a raiz do idioma ativo (`/` ou `/<lang>/`).
 *
 * @param {Window | object | null} [navegador]
 */
export function redirecionarParaInicio(navegador = window) {
  if (navegador && navegador.location) {
    const prefixo = extrairPrefixoIdiomaWeb(navegador.location.pathname);
    navegador.location.href = prefixo ? `${prefixo}/` : '/';
  }
}

/**
 * Configura os elementos interativos e inicia a contagem regressiva na página 404.
 *
 * @param {Document} [documento]
 * @param {Window | object} [navegador]
 * @param {number} [segundos=5]
 */
export function configurarPagina404(documento = document, navegador = window, segundos = 5) {
  if (inicializarFallback(documento, navegador)) {
    return;
  }

  const elementoContador = documento.getElementById('countdown');
  const botaoCancelar = documento.getElementById('btn-cancelar');
  const elementoAviso = documento.getElementById('redirect-notice');
  const botaoInicio = documento.getElementById('btn-home');

  if (elementoContador) {
    elementoContador.textContent = String(segundos);
  }

  const intervaloId = iniciarContagemRegressiva(
    segundos,
    (restantes) => {
      if (elementoContador) {
        elementoContador.textContent = String(restantes);
      }
    },
    () => {
      redirecionarParaInicio(navegador);
    },
  );

  if (botaoCancelar) {
    botaoCancelar.addEventListener('click', (evento) => {
      evento.preventDefault();
      cancelarRedirecionamento(intervaloId, elementoAviso);
    });
  }

  if (botaoInicio) {
    botaoInicio.addEventListener('click', () => {
      cancelarRedirecionamento(intervaloId, null);
      redirecionarParaInicio(navegador);
    });
  }
}

/**
 * Vincula a configuração da página 404 ao ciclo de vida do DOM.
 *
 * @param {Document | null} [documento]
 * @param {Window | object} [navegador]
 */
export function iniciarPaginaNaoEncontrada(documento = document, navegador = window) {
  if (!documento) return;

  if (documento.readyState === 'loading') {
    documento.addEventListener('DOMContentLoaded', () => configurarPagina404(documento, navegador));
  } else {
    configurarPagina404(documento, navegador);
  }
}

iniciarPaginaNaoEncontrada(document, window);
