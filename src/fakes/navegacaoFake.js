/**
 * Biblioteca test-only de Fakes determinísticos para navegação (`window.location`)
 * e ciclo de vida do documento (`readyState` / `DOMContentLoaded`), eliminando
 * mutações globais em `window.location` e spies em `document.addEventListener`.
 */

/**
 * Cria um par determinístico `{ janela, location, substituicoes }` em memória.
 *
 * @param {{
 *   href?: string,
 *   pathname?: string,
 *   hostname?: string,
 *   search?: string,
 *   erroAoSubstituir?: Error | null,
 * }} [opcoes]
 */
export function criarNavegacaoFake(opcoes = {}) {
  const urlBase = new URL(opcoes.href || 'https://arestaclimb.com/');
  const substituicoes = [];

  const location = {
    href: opcoes.href || urlBase.href,
    pathname: opcoes.pathname ?? urlBase.pathname,
    hostname: opcoes.hostname ?? urlBase.hostname,
    search: opcoes.search ?? urlBase.search,
    origin: urlBase.origin,
    replace(destino) {
      if (opcoes.erroAoSubstituir) {
        throw opcoes.erroAoSubstituir;
      }
      substituicoes.push(destino);
      location.href = destino;
    },
  };

  return {
    janela: { location },
    location,
    substituicoes,
  };
}

/**
 * Envolve um `Document` JSDOM real controlando `readyState` e ouvintes de ciclo de vida.
 *
 * @param {Document} documentoBase
 * @param {'loading' | 'interactive' | 'complete'} [estadoInicial='loading']
 */
export function criarDocumentoCicloVidaFake(documentoBase, estadoInicial = 'loading') {
  const ouvintes = new Map();
  let estadoAtual = estadoInicial;

  const documento = {
    get readyState() {
      return estadoAtual;
    },
    get body() {
      return documentoBase.body;
    },
    getElementById(id) {
      return documentoBase.getElementById(id);
    },
    querySelector(seletor) {
      return documentoBase.querySelector(seletor);
    },
    querySelectorAll(seletor) {
      return documentoBase.querySelectorAll(seletor);
    },
    createElement(tag) {
      return documentoBase.createElement(tag);
    },
    addEventListener(tipo, callback) {
      const lista = ouvintes.get(tipo) || [];
      lista.push(callback);
      ouvintes.set(tipo, lista);
    },
  };

  return {
    documento,
    ouvintesRegistrados(tipo) {
      return (ouvintes.get(tipo) || []).length;
    },
    disparar(tipo) {
      if (tipo === 'DOMContentLoaded') {
        estadoAtual = 'complete';
      }
      for (const callback of ouvintes.get(tipo) || []) {
        callback();
      }
    },
  };
}
