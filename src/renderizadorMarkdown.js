import { enviarExcecaoSentryWeb } from './telemetria.js';
import { escaparHtml, renderizarMarkdownSeguro } from './sanitizadorMarkdown.js';

/**
 * Busca um arquivo Markdown via HTTP, converte-o em HTML sanitizado e injeta no container.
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
      const modeloHttp =
        elementoContainer.getAttribute('data-msg-erro-http') ||
        'Erro ao carregar o documento: {status}';
      const msgHttp = escaparHtml(modeloHttp).replace(
        '{status}',
        escaparHtml(resposta.statusText),
      );
      elementoContainer.innerHTML = `<div class="error-box">${msgHttp}</div>`;
      await enviarExcecaoSentryWeb(
        new Error(`Falha HTTP ${resposta.status} ao carregar Markdown: ${url}`),
        { servico: 'aresta-web', ...opcoes.opcoesSentry },
      );
      return;
    }
    const texto = await resposta.text();
    elementoContainer.innerHTML = renderizarMarkdownSeguro(texto);
  } catch (erro) {
    const msgConexao =
      elementoContainer.getAttribute('data-msg-erro-conexao') ||
      'Erro de conexão ao tentar carregar o documento.';
    elementoContainer.innerHTML = `<div class="error-box">${escaparHtml(msgConexao)}</div>`;
    await enviarExcecaoSentryWeb(erro, { servico: 'aresta-web', ...opcoes.opcoesSentry });
  }
}
