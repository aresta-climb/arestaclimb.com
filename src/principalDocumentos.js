import './style.css';
import './tema.js';
import './analiticosUmami.js';
import { carregarERenderizarMarkdown } from './renderizadorMarkdown.js';

/**
 * Inicializa a renderização do documento Markdown na página caso ainda não tenha
 * sido pré-renderizado estaticamente no build.
 *
 * @param {Document | null} [documento]
 * @param {{ fetchImpl?: typeof fetch, opcoesSentry?: object }} [opcoes]
 * @returns {Promise<void>}
 */
export async function inicializarDocumento(documento = document, opcoes = {}) {
  if (!documento) return;

  const container = documento.getElementById('markdown-container');
  const areaPrincipal = documento.querySelector('.content-area');

  if (!areaPrincipal || !container) return;
  if (areaPrincipal.getAttribute('data-prerenderizado') === 'true') return;

  const urlDocumento = areaPrincipal.getAttribute('data-doc');
  if (urlDocumento) {
    await carregarERenderizarMarkdown(urlDocumento, container, opcoes);
  }
}

/**
 * Configura o ciclo de vida da página de documentos, executando imediatamente
 * quando o DOM já estiver pronto ou aguardando `DOMContentLoaded`.
 *
 * @param {Document | null} [documento]
 * @param {{ fetchImpl?: typeof fetch, opcoesSentry?: object }} [opcoes]
 */
export function iniciarPrincipalDocumentos(documento = document, opcoes = {}) {
  if (!documento) return;

  if (documento.readyState === 'loading') {
    documento.addEventListener('DOMContentLoaded', () => {
      void inicializarDocumento(documento, opcoes);
    });
  } else {
    void inicializarDocumento(documento, opcoes);
  }
}

iniciarPrincipalDocumentos(document);
