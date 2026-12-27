import { marked } from 'marked';
import { enviarExcecaoSentryWeb } from './telemetria.js';

/**
 * Busca um arquivo Markdown via HTTP, converte-o em HTML com `marked` real e injeta no container.
 * Reporta respostas HTTP anômalas e falhas inesperadas ao Sentry (Princípio VIII).
 *
 * @param {string} url
 * @param {HTMLElement} elementoContainer
 * @param {{ fetchImpl?: typeof fetch, opcoesSentry?: object }} [opcoes]
 */
export async function carregarERenderizarMarkdown(url, elementoContainer, opcoes = {}) {
  const funcaoFetch = opcoes.fetchImpl || globalThis.fetch;
  try {
    const resposta = await funcaoFetch(url);
    if (!resposta.ok) {
      elementoContainer.innerHTML = `<div class="error-box">Erro ao carregar o documento: ${resposta.statusText}</div>`;
      await enviarExcecaoSentryWeb(
        new Error(`Falha HTTP ${resposta.status} ao carregar Markdown: ${url}`),
        { servico: 'aresta-web', ...opcoes.opcoesSentry },
      );
      return;
    }
    const texto = await resposta.text();
    elementoContainer.innerHTML = marked.parse(texto);
  } catch (erro) {
    elementoContainer.innerHTML =
      '<div class="error-box">Erro de conexão ao tentar carregar o documento.</div>';
    await enviarExcecaoSentryWeb(erro, { servico: 'aresta-web', ...opcoes.opcoesSentry });
  }
}
