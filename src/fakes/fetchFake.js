/**
 * Biblioteca test-only de Fake determinístico para a fronteira HTTP (`fetch`).
 * Registra requisições recebidas, responde rotas configuradas e falha explicitamente
 * (Fail-Fast) quando uma URL não registrada é invocada.
 */

/**
 * Cria uma instância determinística de `fetch` em memória.
 *
 * @param {{ rotas?: Record<string, object | Function> }} [opcoes]
 */
export function criarFetchFake(opcoes = {}) {
  const rotas = new Map(Object.entries(opcoes.rotas || {}));
  const requisicoes = [];

  function resolverManipulador(url) {
    if (rotas.has(url)) {
      return rotas.get(url);
    }
    for (const [padrao, manipulador] of rotas.entries()) {
      if (padrao.endsWith('*') && url.startsWith(padrao.slice(0, -1))) {
        return manipulador;
      }
    }
    return null;
  }

  async function fetchFake(entrada, init = {}) {
    const url = String(entrada);
    const metodo = (init.method || 'GET').toUpperCase();
    const registro = {
      url,
      metodo,
      cabecalhos: init.headers || {},
      corpo: init.body ?? null,
    };
    requisicoes.push(registro);

    const manipulador = resolverManipulador(url);
    if (!manipulador) {
      throw new Error(`FetchFake: rota não registrada para ${metodo} ${url}`);
    }

    const especificacao =
      typeof manipulador === 'function' ? await manipulador(url, init) : manipulador;

    if (especificacao.erroRede) {
      throw especificacao.erroRede instanceof Error
        ? especificacao.erroRede
        : new Error(String(especificacao.erroRede));
    }

    const status = especificacao.status ?? 200;
    const statusText = especificacao.statusText ?? (status >= 200 && status < 300 ? 'OK' : 'Erro');
    const corpoTexto = especificacao.corpo ?? '';
    const cabecalhos = new Headers(especificacao.cabecalhos || {});

    return {
      ok: status >= 200 && status < 300,
      status,
      statusText,
      headers: cabecalhos,
      text: async () => corpoTexto,
      json: async () => JSON.parse(corpoTexto),
    };
  }

  return {
    fetch: fetchFake,
    requisicoes,
    registrarRota(padraoUrl, respostaOuFuncao) {
      rotas.set(padraoUrl, respostaOuFuncao);
    },
    registrarErroRede(padraoUrl, erro) {
      rotas.set(padraoUrl, { erroRede: erro });
    },
    limpar() {
      requisicoes.length = 0;
    },
  };
}
