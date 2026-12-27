/**
 * Módulo de Telemetria Analítica Client-Side (Umami) do Aresta Climb.
 * Integração cookieless, orientada à privacidade e acoplada ao monitoramento Sentry.
 */

import {
  enviarExcecaoSentryWeb,
  inicializarMonitoramentoErrosSentry,
} from './telemetria.js';

/**
 * Dispara um evento customizado para o Umami.
 *
 * @param {string} nomeEvento
 * @param {Record<string, any>} [dadosEvento]
 * @param {{ janela?: Window, opcoesSentry?: object }} [opcoes]
 * @returns {boolean}
 */
export function registrarEvento(nomeEvento, dadosEvento, opcoes = {}) {
  if (!nomeEvento || typeof nomeEvento !== 'string' || nomeEvento.trim() === '') {
    return false;
  }

  const janela = opcoes.janela || window;
  if (janela.umami && typeof janela.umami.track === 'function') {
    try {
      janela.umami.track(nomeEvento, dadosEvento);
      return true;
    } catch (erro) {
      void enviarExcecaoSentryWeb(erro, { servico: 'aresta-web', ...opcoes.opcoesSentry });
      return false;
    }
  }

  return false;
}

/**
 * Registra a visualização de uma página de forma anônima no Umami.
 *
 * @param {string} [url]
 * @param {string} [referencia]
 * @param {{ janela?: Window, documento?: Document, opcoesSentry?: object }} [opcoes]
 * @returns {boolean}
 */
export function registrarVisualizacaoPagina(url, referencia, opcoes = {}) {
  const janela = opcoes.janela || window;
  const documento = opcoes.documento || document;
  if (janela.umami && typeof janela.umami.track === 'function') {
    try {
      const urlAtual =
        url !== undefined ? url : janela.location.pathname + janela.location.search;
      const referenciaAtual = referencia !== undefined ? referencia : documento.referrer;
      janela.umami.track({ url: urlAtual, referrer: referenciaAtual });
      return true;
    } catch (erro) {
      void enviarExcecaoSentryWeb(erro, { servico: 'aresta-web', ...opcoes.opcoesSentry });
      return false;
    }
  }

  return false;
}

/**
 * Extrai todos os atributos `data-umami-event-*` de um elemento HTML.
 *
 * @param {Element | null} elemento
 * @returns {Record<string, string>}
 */
export function extrairDadosEvento(elemento) {
  if (!elemento || !elemento.attributes) {
    return {};
  }

  const dados = {};
  for (const atributo of elemento.attributes) {
    if (atributo.name.startsWith('data-umami-event-')) {
      const chave = atributo.name.replace('data-umami-event-', '');
      dados[chave] = atributo.value;
    }
  }
  return dados;
}

/**
 * Analisa e classifica um elemento de link para telemetria automática.
 *
 * @param {HTMLAnchorElement | Element} elementoLink
 * @param {string} [origemAtual]
 * @param {string} [caminhoAtual]
 * @returns {{ nomeEvento: string, dadosEvento: Record<string, any> } | null}
 */
export function classificarLink(
  elementoLink,
  origemAtual = window.location.origin,
  caminhoAtual = window.location.pathname,
) {
  if (!elementoLink || typeof elementoLink.getAttribute !== 'function') {
    return null;
  }

  const href = elementoLink.getAttribute('href');
  if (!href) {
    return null;
  }

  const hrefLimpo = href.trim();
  if (!hrefLimpo || hrefLimpo === '#' || hrefLimpo.toLowerCase().startsWith('javascript:')) {
    return null;
  }

  const texto =
    (elementoLink.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80) ||
    elementoLink.getAttribute('aria-label') ||
    elementoLink.getAttribute('title') ||
    '';

  const campoTexto = texto ? { texto } : {};

  if (hrefLimpo.toLowerCase().startsWith('mailto:')) {
    return {
      nomeEvento: 'contato-email',
      dadosEvento: { email: hrefLimpo.replace(/^mailto:/i, ''), ...campoTexto },
    };
  }

  if (hrefLimpo.toLowerCase().startsWith('tel:')) {
    return {
      nomeEvento: 'contato-telefone',
      dadosEvento: { telefone: hrefLimpo.replace(/^tel:/i, ''), ...campoTexto },
    };
  }

  if (hrefLimpo.startsWith('#')) {
    return {
      nomeEvento: 'link-ancora',
      dadosEvento: { ancora: hrefLimpo, ...campoTexto },
    };
  }

  if (/\.(pdf|apk|zip|ipa|dmg|exe|csv|xlsx|json)$/i.test(hrefLimpo.split('?')[0])) {
    return {
      nomeEvento: 'download-arquivo',
      dadosEvento: { url: hrefLimpo, ...campoTexto },
    };
  }

  try {
    const urlAnalisada = new URL(hrefLimpo, origemAtual || 'http://localhost');

    if (origemAtual && urlAnalisada.origin !== origemAtual) {
      return {
        nomeEvento: 'link-externo',
        dadosEvento: { url: hrefLimpo, dominio: urlAnalisada.hostname, ...campoTexto },
      };
    }

    if (urlAnalisada.pathname === caminhoAtual && urlAnalisada.hash) {
      return {
        nomeEvento: 'link-ancora',
        dadosEvento: { ancora: urlAnalisada.hash, ...campoTexto },
      };
    }

    return {
      nomeEvento: 'link-interno',
      dadosEvento: { destino: hrefLimpo, ...campoTexto },
    };
  } catch {
    return null;
  }
}

const raizesDeclarativas = new WeakSet();
const raizesLinksAutomaticos = new WeakSet();

/**
 * Configura o ouvinte de cliques para elementos com atributos `data-umami-event`.
 *
 * @param {Element | Document | null} [elementoRaiz]
 */
export function configurarRastreamentoDeclarativo(elementoRaiz = document) {
  if (!elementoRaiz || typeof elementoRaiz.addEventListener !== 'function') {
    return;
  }
  if (raizesDeclarativas.has(elementoRaiz)) {
    return;
  }
  raizesDeclarativas.add(elementoRaiz);

  elementoRaiz.addEventListener('click', (evento) => {
    const alvo = evento.target;
    if (!alvo || typeof alvo.closest !== 'function') {
      return;
    }

    const elementoEvento = alvo.closest('[data-umami-event]');
    if (!elementoEvento) {
      return;
    }

    const nomeEvento = elementoEvento.getAttribute('data-umami-event');
    if (nomeEvento) {
      registrarEvento(nomeEvento, extrairDadosEvento(elementoEvento));
    }
  });
}

/**
 * Configura o ouvinte global para capturar automaticamente cliques em links `<a>`.
 *
 * @param {Element | Document | null} [elementoRaiz]
 */
export function configurarRastreamentoAutomaticoLinks(elementoRaiz = document) {
  if (!elementoRaiz || typeof elementoRaiz.addEventListener !== 'function') {
    return;
  }
  if (raizesLinksAutomaticos.has(elementoRaiz)) {
    return;
  }
  raizesLinksAutomaticos.add(elementoRaiz);

  elementoRaiz.addEventListener('click', (evento) => {
    const alvo = evento.target;
    if (!alvo || typeof alvo.closest !== 'function') {
      return;
    }

    const link = alvo.closest('a[href]');
    if (!link || link.closest('[data-umami-event]')) {
      return;
    }

    const classificado = classificarLink(link);
    if (classificado) {
      registrarEvento(classificado.nomeEvento, classificado.dadosEvento);
    }
  });
}

/**
 * Inicializa os serviços de analíticos Umami e monitoramento de erros Sentry da página.
 *
 * @param {{
 *   rastrearVisualizacaoAutomatica?: boolean,
 *   rastrearLinksAutomaticos?: boolean,
 *   elementoRaiz?: Element | Document | null,
 *   alvoGlobalErros?: Window | EventTarget | null,
 *   servicoErros?: string,
 * }} [opcoes]
 */
export function iniciarAnaliticos(opcoes = {}) {
  const raiz = opcoes.elementoRaiz !== undefined ? opcoes.elementoRaiz : document;
  configurarRastreamentoDeclarativo(raiz);

  if (opcoes.rastrearLinksAutomaticos !== false) {
    configurarRastreamentoAutomaticoLinks(raiz);
  }

  if (opcoes.rastrearVisualizacaoAutomatica) {
    registrarVisualizacaoPagina();
  }

  inicializarMonitoramentoErrosSentry({
    alvoGlobal: opcoes.alvoGlobalErros,
    servico: opcoes.servicoErros || 'aresta-web',
  });
}

iniciarAnaliticos();
