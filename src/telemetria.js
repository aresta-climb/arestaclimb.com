/**
 * Módulo de Monitoramento de Exceções Client-Side (Sentry Envelope)
 * para o Portal Web e Editor Desktop do Aresta Climb.
 *
 * Opera com zero dependências externas, despachando envelopes HTTP leves
 * diretamente para a API de Ingestão do Sentry quando um DSN estiver configurado.
 */

const PADRAO_ERRO_REDE = /failed to fetch|networkerror|load failed|erro de rede/i;
const PADRAO_PROTOCOLO_EXTERNO_INJETADO =
  /^(?:iabjs|chrome-extension|moz-extension|safari-web-extension|webkit-masked-url):\/\//i;

/**
 * DSN oficial do projeto `arestaclimb-com` no Sentry.
 */
export const DSN_SENTRY_WEB_PADRAO =
  'https://274a2060ad47e642a33317bea66a6b13@o4511980548849664.ingest.us.sentry.io/4512313437913088';

/**
 * Extrai a configuração de ingestão a partir de uma string DSN do Sentry.
 * @param {string | null | undefined} dsn
 * @returns {{ chavePublica: string, idProjeto: string, urlEnvelope: string } | null}
 */
export function extrairConfiguracaoDsnSentry(dsn) {
  if (!dsn || typeof dsn !== 'string' || dsn.trim() === '') {
    return null;
  }

  try {
    const url = new URL(dsn.trim());
    const chavePublica = url.username;
    const segmentos = url.pathname.split('/').filter(Boolean);
    const idProjeto = segmentos[segmentos.length - 1];

    if (!chavePublica || !idProjeto) {
      return null;
    }

    const prefixoCaminho =
      segmentos.length > 1 ? '/' + segmentos.slice(0, -1).join('/') : '';
    const urlEnvelope = `${url.protocol}//${url.host}${prefixoCaminho}/api/${idProjeto}/envelope/?sentry_key=${encodeURIComponent(
      chavePublica,
    )}&sentry_version=7&sentry_client=aresta-web%2F1.0.0`;

    return {
      chavePublica,
      idProjeto,
      urlEnvelope,
    };
  } catch {
    return null;
  }
}

/**
 * Verifica se o erro reportado é apenas ruído de perda de conectividade quando o navegador está offline.
 * @param {unknown} erroOuMensagem
 * @param {boolean} [estaOnline]
 * @returns {boolean}
 */
export function ehErroDeRedeOffline(erroOuMensagem, estaOnline = navigator.onLine !== false) {
  if (estaOnline || !erroOuMensagem) {
    return false;
  }

  const texto =
    typeof erroOuMensagem === 'string'
      ? erroOuMensagem
      : String(erroOuMensagem.message || erroOuMensagem);

  return PADRAO_ERRO_REDE.test(texto);
}

/**
 * Extrai quadros de pilha de chamadas (stack trace) de navegadores V8/Blink e SpiderMonkey/WebKit.
 * @param {string | null | undefined} pilha
 * @returns {Array<{ filename: string, function: string, lineno: number, colno: number, in_app: boolean }>}
 */
export function extrairQuadrosPilhaNavegador(pilha) {
  if (!pilha || typeof pilha !== 'string') {
    return [];
  }

  const quadros = [];
  const linhas = pilha.split('\n');

  for (const linhaBruta of linhas) {
    const linha = linhaBruta.trim();

    const matchV8 = linha.match(
      /^at\s+(?:(.+?)\s+\((.+):(\d+):(\d+)\)|(.+):(\d+):(\d+))$/,
    );
    if (matchV8) {
      const funcao = matchV8[1] ? matchV8[1].trim() : '<anonymous>';
      const arquivo = (matchV8[2] || matchV8[5]).trim();
      const lineno = parseInt(matchV8[3] || matchV8[6], 10);
      const colno = parseInt(matchV8[4] || matchV8[7], 10);
      quadros.push({
        filename: arquivo,
        function: funcao,
        lineno,
        colno,
        in_app: !arquivo.includes('node_modules'),
      });
      continue;
    }

    const matchFx = linha.match(/^(.*?)@(.+):(\d+):(\d+)$/);
    if (matchFx) {
      const funcao = matchFx[1].trim() || '<anonymous>';
      const arquivo = matchFx[2].trim();
      const lineno = parseInt(matchFx[3], 10);
      const colno = parseInt(matchFx[4], 10);
      quadros.push({
        filename: arquivo,
        function: funcao,
        lineno,
        colno,
        in_app: !arquivo.includes('node_modules'),
      });
    }
  }

  return quadros.reverse();
}

/**
 * Extrai a lista de imagens para resolução de Source Maps via Debug IDs (`debug_meta.images`).
 *
 * @param {Array<{ filename: string }> | null | undefined} quadros
 * @param {Record<string, any> | null | undefined} [objetoGlobal]
 * @returns {Array<{ type: 'sourcemap', code_file: string, debug_id: string }>}
 */
export function extrairImagensDebugMeta(quadros, objetoGlobal = window) {
  if (!quadros || !quadros.length || !objetoGlobal) {
    return [];
  }

  const mapaDebugIdsSentry = objetoGlobal._sentryDebugIds;
  const mapaDebugIdsPadrao = objetoGlobal._debugIds;

  if (!mapaDebugIdsSentry && !mapaDebugIdsPadrao) {
    return [];
  }

  const mapaArquivoParaDebugId = new Map();

  const processarMapa = (mapa) => {
    if (!mapa || typeof mapa !== 'object') return;
    for (const [chavePilha, debugId] of Object.entries(mapa)) {
      if (typeof debugId !== 'string' || !debugId) continue;
      const quadrosChave = extrairQuadrosPilhaNavegador(chavePilha);
      const ultimoQuadro = quadrosChave[quadrosChave.length - 1];
      if (ultimoQuadro) {
        mapaArquivoParaDebugId.set(ultimoQuadro.filename, debugId);
      }
    }
  };

  processarMapa(mapaDebugIdsSentry);
  processarMapa(mapaDebugIdsPadrao);

  const arquivosProcessados = new Set();
  const imagens = [];

  for (const quadro of quadros) {
    const arquivo = quadro && quadro.filename;
    if (arquivo && !arquivosProcessados.has(arquivo)) {
      arquivosProcessados.add(arquivo);
      const debugId = mapaArquivoParaDebugId.get(arquivo);
      if (debugId) {
        imagens.push({
          type: 'sourcemap',
          code_file: arquivo,
          debug_id: debugId,
        });
      }
    }
  }

  return imagens;
}

/**
 * Resolve deterministicamente o ambiente operacional (`development`, `preview` ou `production`)
 * a partir da URL da página quando nenhum ambiente explícito é fornecido.
 * @param {string} urlPagina
 * @returns {'development' | 'preview' | 'production'}
 */
export function resolverAmbientePorUrl(urlPagina) {
  if (!urlPagina) {
    return 'production';
  }
  try {
    const hostname = new URL(urlPagina).hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]' ||
      hostname.endsWith('.local')
    ) {
      return 'development';
    }
    if (hostname === 'arestaclimb.com' || hostname === 'www.arestaclimb.com') {
      return 'production';
    }
    return 'preview';
  } catch {
    return 'production';
  }
}

/**
 * Indica se todos os quadros da pilha pertencem exclusivamente a scripts injetados
 * por WebViews de terceiros ou extensões de navegador.
 * @param {Array<{ filename: string }> | null | undefined} quadros
 * @returns {boolean}
 */
export function ehExcecaoScriptExternoInjetado(quadros) {
  if (!Array.isArray(quadros) || quadros.length === 0) {
    return false;
  }
  return quadros.every((quadro) =>
    PADRAO_PROTOCOLO_EXTERNO_INJETADO.test(quadro.filename),
  );
}

/**
 * Indica se o cliente web deve recorrer automaticamente ao `DSN_SENTRY_WEB_PADRAO`
 * quando nenhum DSN explícito foi informado.
 *
 * Restringe o envio automático aos ambientes `production` e `preview` fora do modo
 * de testes automatizados (`MODE === 'test'`), evitando poluição de eventos no Sentry
 * durante execuções do Vitest, Stryker ou desenvolvimento local em `localhost`.
 *
 * @param {{ ambiente: string, modoExecucao?: string }} opcoes
 * @returns {boolean}
 */
export function deveUsarDsnPadraoSentry({
  ambiente,
  modoExecucao = import.meta.env.MODE,
}) {
  return modoExecucao !== 'test' && ambiente !== 'development';
}

function gerarIdEventoHex() {
  return crypto.randomUUID().replace(/-/g, '');
}

/**
 * Envia uma exceção não tratada do navegador para o Sentry via protocolo Envelope.
 * @param {unknown} erro
 * @param {{
 *   dsn?: string,
 *   servico?: string,
 *   ambiente?: string,
 *   modoExecucao?: string,
 *   urlPagina?: string,
 *   userAgent?: string,
 *   estaOnline?: boolean,
 *   fetchImpl?: typeof fetch,
 *   objetoGlobal?: Record<string, any> | null,
 * }} [opcoes]
 * @returns {Promise<boolean>}
 */
export async function enviarExcecaoSentryWeb(erro, opcoes = {}) {
  const objetoGlobal = opcoes.objetoGlobal !== undefined ? opcoes.objetoGlobal : window;
  const urlPagina = opcoes.urlPagina !== undefined ? opcoes.urlPagina : window.location.href;
  const ambiente = opcoes.ambiente || resolverAmbientePorUrl(urlPagina);
  const dsnPadraoElegivel = deveUsarDsnPadraoSentry({
    ambiente,
    modoExecucao: opcoes.modoExecucao,
  })
    ? DSN_SENTRY_WEB_PADRAO
    : '';
  const dsnEfetivo =
    opcoes.dsn !== undefined
      ? opcoes.dsn
      : (objetoGlobal && objetoGlobal.__ARESTA_SENTRY_DSN__) ||
        import.meta.env.VITE_SENTRY_DSN ||
        dsnPadraoElegivel;

  const config = extrairConfiguracaoDsnSentry(dsnEfetivo);
  if (!config) {
    return false;
  }

  const estaOnline =
    opcoes.estaOnline !== undefined ? opcoes.estaOnline : navigator.onLine !== false;

  if (ehErroDeRedeOffline(erro, estaOnline)) {
    return false;
  }

  const ehInstanciaErro = erro instanceof Error;
  const tipoErro = ehInstanciaErro ? erro.name || 'Error' : 'UnhandledError';
  const mensagemErro = ehInstanciaErro
    ? erro.message
    : typeof erro === 'string'
      ? erro
      : JSON.stringify(erro);
  const quadros = ehInstanciaErro ? extrairQuadrosPilhaNavegador(erro.stack) : [];
  if (ehExcecaoScriptExternoInjetado(quadros)) {
    return false;
  }

  const imagensDebugMeta = extrairImagensDebugMeta(quadros, objetoGlobal);
  const eventId = gerarIdEventoHex();
  const timestamp = new Date().toISOString();
  const servico = opcoes.servico || 'aresta-web';
  const userAgent = opcoes.userAgent !== undefined ? opcoes.userAgent : navigator.userAgent;

  const payloadEvento = {
    event_id: eventId,
    timestamp,
    platform: 'javascript',
    level: 'error',
    environment: ambiente,
    tags: {
      service: servico,
    },
    request: {
      url: urlPagina,
      headers: userAgent ? { 'User-Agent': userAgent } : {},
    },
    exception: {
      values: [
        {
          type: tipoErro,
          value: mensagemErro,
          ...(quadros.length > 0 ? { stacktrace: { frames: quadros } } : {}),
        },
      ],
    },
    ...(imagensDebugMeta.length > 0
      ? { debug_meta: { images: imagensDebugMeta } }
      : {}),
  };

  const cabecalhoEnvelope = JSON.stringify({
    event_id: eventId,
    sent_at: timestamp,
    dsn: dsnEfetivo,
  });
  const cabecalhoItem = JSON.stringify({ type: 'event' });
  const corpoEnvelope = `${cabecalhoEnvelope}\n${cabecalhoItem}\n${JSON.stringify(
    payloadEvento,
  )}\n`;

  const funcaoFetch = opcoes.fetchImpl || globalThis.fetch;

  try {
    await funcaoFetch(config.urlEnvelope, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
      },
      body: corpoEnvelope,
      keepalive: true,
    });
    return true;
  } catch {
    return false;
  }
}

const alvosMonitorados = new WeakSet();

/**
 * Registra ouvintes globais (`error` e `unhandledrejection`) na janela do navegador
 * para reportar exceções não tratadas ao Sentry.
 * @param {{
 *   alvoGlobal?: Window | EventTarget | null,
 *   dsn?: string,
 *   servico?: string,
 *   ambiente?: string,
 *   fetchImpl?: typeof fetch,
 * }} [opcoes]
 * @returns {() => void}
 */
export function inicializarMonitoramentoErrosSentry(opcoes = {}) {
  const alvo = opcoes.alvoGlobal !== undefined ? opcoes.alvoGlobal : window;

  if (!alvo || typeof alvo.addEventListener !== 'function') {
    return () => {};
  }

  if (alvosMonitorados.has(alvo)) {
    return () => {};
  }
  alvosMonitorados.add(alvo);

  const aoOcorrerErro = (evento) => {
    const erroExtraido =
      evento && evento.error
        ? evento.error
        : new Error((evento && evento.message) || 'Erro desconhecido de script');
    void enviarExcecaoSentryWeb(erroExtraido, opcoes);
  };

  const aoRejeitarPromise = (evento) => {
    const motivo = evento && 'reason' in evento ? evento.reason : 'Promise rejeitada';
    void enviarExcecaoSentryWeb(motivo, opcoes);
  };

  alvo.addEventListener('error', aoOcorrerErro);
  alvo.addEventListener('unhandledrejection', aoRejeitarPromise);

  return () => {
    alvosMonitorados.delete(alvo);
    alvo.removeEventListener('error', aoOcorrerErro);
    alvo.removeEventListener('unhandledrejection', aoRejeitarPromise);
  };
}
