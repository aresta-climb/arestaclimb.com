import './tema.js';
import { registrarEvento } from './analiticosUmami.js';
import { removerPrefixoIdiomaWeb } from './seletorIdioma.js';

/**
 * Roteamento e Redirecionamento Inteligente para Download do Aplicativo Aresta Climb.
 * Detecta o sistema operacional client-side, emite telemetria cookieless, resolve
 * deep links e redireciona para o aplicativo nativo ou para as lojas oficiais.
 */

export const LINKS_LOJAS = {
  ios: 'https://apps.apple.com/app/id6776467893',
  android: 'https://play.google.com/store/apps/details?id=app.escalada.croquis',
  whatsapp: 'https://chat.whatsapp.com/JmxWeLSmGTT66AREtrKyjA',
};

const MAPA_TIPO_SINGULAR = {
  via: 'via',
  vias: 'via',
  setor: 'setor',
  setores: 'setor',
  croqui: 'croqui',
  croquis: 'croqui',
  pico: 'pico',
  picos: 'pico',
};

const PADRAO_BOT_USER_AGENT =
  /googlebot|adsbot-google|apis-google|mediapartners-google|google-inspectiontool|storebot-google|bingbot|duckduckbot|baiduspider|yandexbot|slurp|applebot|facebookexternalhit|facebot|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|slackbot|pinterestbot|petalbot/i;

/**
 * Analisa se um caminho de URL corresponde a um deep link de recurso do aplicativo.
 *
 * @param {string | null} pathname
 * @returns {{ tipo: string, id: string, uri: string } | null}
 */
export function analisarDeepLink(pathname) {
  if (!pathname || typeof pathname !== 'string') {
    return null;
  }

  const semIdioma = removerPrefixoIdiomaWeb(pathname);
  const caminhoLimpo = semIdioma.replace(/^\/(app|download)/, '');
  const match = caminhoLimpo.match(
    /^\/?(via|vias|setor|setores|croqui|croquis|pico|picos)\/([a-zA-Z0-9_-]+)/i,
  );
  if (!match) {
    return null;
  }

  const tipo = MAPA_TIPO_SINGULAR[match[1].toLowerCase()];
  const id = match[2];
  return { tipo, id, uri: `aresta://${tipo}/${id}` };
}

/**
 * Formata a URI customizada do deep link nativo do aplicativo.
 *
 * @param {{ tipo: string, id: string } | null} infoDeepLink
 * @returns {string | null}
 */
export function obterUriDeepLink(infoDeepLink) {
  if (!infoDeepLink || !infoDeepLink.tipo || !infoDeepLink.id) {
    return null;
  }
  return `aresta://${infoDeepLink.tipo}/${infoDeepLink.id}`;
}

/**
 * Identifica se o User-Agent pertence a um crawler ou pré-visualizador social.
 *
 * @param {string | null} userAgent
 * @returns {boolean}
 */
export function ehUserAgentBot(userAgent) {
  if (!userAgent || typeof userAgent !== 'string') {
    return false;
  }
  return PADRAO_BOT_USER_AGENT.test(userAgent);
}

/**
 * Identifica a plataforma do visitante baseada no User-Agent.
 *
 * @param {string | null} userAgent
 * @returns {'ios' | 'android' | 'desktop'}
 */
export function detectarPlataforma(userAgent) {
  if (!userAgent || typeof userAgent !== 'string') {
    return 'desktop';
  }
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

/**
 * Retorna a URL da loja compatível com a plataforma.
 *
 * @param {'ios' | 'android' | 'desktop'} plataforma
 * @returns {string | null}
 */
export function obterUrlLoja(plataforma) {
  if (plataforma === 'ios') return LINKS_LOJAS.ios;
  if (plataforma === 'android') return LINKS_LOJAS.android;
  return null;
}

/**
 * Executa o redirecionamento imediato em dispositivos móveis, registrando evento no Umami.
 *
 * @param {string} [userAgent]
 * @param {Location | object | null} [objetoLocation]
 * @param {{ pathname?: string, janela?: Window }} [opcoes]
 * @returns {string | null}
 */
export function executarRedirecionamento(
  userAgent = navigator.userAgent,
  objetoLocation = window.location,
  opcoes = {},
) {
  if (ehUserAgentBot(userAgent)) {
    return null;
  }

  const plataforma = detectarPlataforma(userAgent);
  if (plataforma === 'desktop') {
    return null;
  }

  const pathname = opcoes.pathname !== undefined ? opcoes.pathname : objetoLocation.pathname;
  const deepLink = analisarDeepLink(pathname);
  let urlDestino;

  if (deepLink) {
    registrarEvento(
      'deep-link-redirect',
      { plataforma, tipo: deepLink.tipo, id: deepLink.id },
      { janela: opcoes.janela },
    );
    urlDestino = deepLink.uri;
  } else {
    registrarEvento(
      'smart-redirect',
      { plataforma, isDeepLink: false },
      { janela: opcoes.janela },
    );
    urlDestino = obterUrlLoja(plataforma);
  }

  if (objetoLocation && typeof objetoLocation.replace === 'function') {
    try {
      objetoLocation.replace(urlDestino);
    } catch {
      objetoLocation.href = urlDestino;
    }
    return urlDestino;
  }

  return null;
}

/**
 * Configura os links visuais na página `/app` e aciona o redirecionamento inteligente.
 *
 * @param {{
 *   userAgent?: string,
 *   redirecionarAutomaticamente?: boolean,
 *   pathname?: string,
 *   documento?: Document,
 *   janela?: Window,
 * }} [opcoes]
 */
export function configurarPaginaApp(opcoes = {}) {
  const documento = opcoes.documento || document;
  const janela = opcoes.janela || window;
  const userAgent = opcoes.userAgent !== undefined ? opcoes.userAgent : navigator.userAgent;
  const redirecionarAutomaticamente =
    opcoes.redirecionarAutomaticamente !== undefined ? opcoes.redirecionarAutomaticamente : true;
  const pathname = opcoes.pathname !== undefined ? opcoes.pathname : janela.location.pathname;
  const deepLink = analisarDeepLink(pathname);

  const btnIos = documento.getElementById('btn-ios');
  const btnAndroid = documento.getElementById('btn-android');
  const btnWhatsapp = documento.getElementById('btn-whatsapp');
  const statusRedirecionamento = documento.getElementById('redirect-status');

  if (btnIos) btnIos.setAttribute('href', LINKS_LOJAS.ios);
  if (btnAndroid) btnAndroid.setAttribute('href', LINKS_LOJAS.android);
  if (btnWhatsapp) btnWhatsapp.setAttribute('href', LINKS_LOJAS.whatsapp);

  if (redirecionarAutomaticamente && !ehUserAgentBot(userAgent)) {
    const plataforma = detectarPlataforma(userAgent);
    if (plataforma !== 'desktop') {
      if (statusRedirecionamento) {
        const nomeLoja = plataforma === 'ios' ? 'Apple App Store' : 'Google Play Store';
        const modeloDeepLink =
          statusRedirecionamento.getAttribute('data-msg-abrindo-deeplink') ||
          'Abrindo {tipo} no aplicativo Aresta Climb...';
        const modeloLoja =
          statusRedirecionamento.getAttribute('data-msg-redirecionando-loja') ||
          'Redirecionando para a {loja}...';
        statusRedirecionamento.textContent = deepLink
          ? modeloDeepLink.replace('{tipo}', deepLink.tipo)
          : modeloLoja.replace('{loja}', nomeLoja);
      }
      executarRedirecionamento(userAgent, janela.location, { pathname, janela });
    }
  }
}

/**
 * Avalia se a página atual é um hub de download/app e inicia a configuração no DOMContentLoaded.
 *
 * @param {Document} [documento]
 * @param {Window} [janela]
 */
export function registrarInicializacaoPaginaApp(documento = document, janela = window) {
  documento.addEventListener('DOMContentLoaded', () => {
    const caminho = janela.location.pathname;
    const host = janela.location.hostname;
    if (
      documento.getElementById('download-hub') ||
      caminho.includes('/app') ||
      caminho.includes('/download') ||
      host.startsWith('app.')
    ) {
      configurarPaginaApp({ documento, janela });
    }
  });
}

registrarInicializacaoPaginaApp(document, window);
