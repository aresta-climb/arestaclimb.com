/**
 * Módulo de Validação e Roteamento para Instalação de Certificado do Canal Beta.
 * Client-Side First: valida parâmetros de origem e impressão digital SHA-256 do certificado.
 */

import { inicializarMonitoramentoErrosSentry } from './telemetria.js';
import { extrairPrefixoIdiomaWeb } from './seletorIdioma.js';

export const URL_REDIRECIONAMENTO_PADRAO = '/editor/beta';

export const THUMBPRINTS_VALIDOS = new Set([
  '07cb2e37f8492a84ab3c62961635074c11053a6a075aad025da2ab6d76fad068',
]);

/**
 * Processa a query string e atualiza a interface ou executa redirecionamento.
 *
 * @param {{
 *   search?: string,
 *   doc?: Document | null,
 *   win?: Window | object | null,
 *   thumbprintsValidos?: Set<string>,
 * }} [opcoes]
 * @returns {{ estado: 'redirecionado' | 'sucesso' | 'erro', thumbprint?: string }}
 */
export function processarParametrosCertificado({
  search = window.location.search,
  doc = document,
  win = window,
  thumbprintsValidos = THUMBPRINTS_VALIDOS,
} = {}) {
  const params = new URLSearchParams(search);

  if (params.get('origem') !== 'instalador') {
    if (win && win.location && typeof win.location.replace === 'function') {
      const prefixo = extrairPrefixoIdiomaWeb(win.location.pathname);
      win.location.replace(prefixo ? `${prefixo}/editor/beta/` : URL_REDIRECIONAMENTO_PADRAO);
    }
    return { estado: 'redirecionado' };
  }

  const thumbprint = (params.get('thumbprint') || '').trim().toLowerCase();
  const ehValido = thumbprint.length > 0 && thumbprintsValidos.has(thumbprint);

  if (doc) {
    const carregandoEl = doc.getElementById('loading-state');
    const sucessoEl = doc.getElementById('success-state');
    const erroEl = doc.getElementById('error-state');
    const thumbSucessoEl = doc.getElementById('cert-thumbprint-display');
    const thumbErroEl = doc.getElementById('error-thumbprint-display');

    if (carregandoEl) carregandoEl.style.display = 'none';

    if (ehValido) {
      if (sucessoEl) sucessoEl.style.display = 'block';
      if (erroEl) erroEl.style.display = 'none';
      if (thumbSucessoEl) thumbSucessoEl.textContent = thumbprint;
    } else {
      if (sucessoEl) sucessoEl.style.display = 'none';
      if (erroEl) erroEl.style.display = 'block';
      if (thumbErroEl) {
        const msgAusente =
          thumbErroEl.getAttribute('data-msg-sem-thumbprint') ||
          '(nenhuma impressão digital fornecida)';
        thumbErroEl.textContent = thumbprint || msgAusente;
      }
    }
  }

  return {
    estado: ehValido ? 'sucesso' : 'erro',
    thumbprint,
  };
}

/**
 * Inicializador da página de validação de certificado.
 *
 * @param {{
 *   doc?: Document | null,
 *   win?: Window | object | null,
 *   search?: string,
 *   thumbprintsValidos?: Set<string>,
 *   alvoGlobalErros?: Window | EventTarget | null,
 * }} [opcoes]
 */
export function configurarCertificadoInstalado(opcoes = {}) {
  inicializarMonitoramentoErrosSentry({
    alvoGlobal: opcoes.alvoGlobalErros,
    servico: 'aresta-editor-beta',
  });

  const win = opcoes.win !== undefined ? opcoes.win : window;
  const search = opcoes.search !== undefined ? opcoes.search : win.location.search;

  return processarParametrosCertificado({
    search,
    doc: opcoes.doc !== undefined ? opcoes.doc : document,
    win,
    thumbprintsValidos: opcoes.thumbprintsValidos,
  });
}

/**
 * Vincula a validação ao ciclo de vida do documento.
 *
 * @param {Document | null} [documento]
 * @param {object} [opcoes]
 */
export function iniciarCertificadoInstalado(documento = document, opcoes = {}) {
  if (!documento || !documento.getElementById('loading-state')) return;
  if (documento.readyState === 'loading') {
    documento.addEventListener('DOMContentLoaded', () =>
      configurarCertificadoInstalado({ ...opcoes, doc: documento }),
    );
  } else {
    configurarCertificadoInstalado({ ...opcoes, doc: documento });
  }
}

iniciarCertificadoInstalado(document);
