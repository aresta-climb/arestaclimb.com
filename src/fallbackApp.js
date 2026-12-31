import { LINKS_LOJAS } from './redirecionamentoApp.js';
import { escaparHtml } from './sanitizadorMarkdown.js';
import { removerPrefixoIdiomaWeb } from './seletorIdioma.js';

/**
 * Lista de rotas reservadas do site que não devem ser tratadas como deep links de croquis.
 */
export const ROTAS_RESERVADAS = [
  '',
  '/',
  '/404',
  '/404.html',
  '/app',
  '/download',
  '/editor',
  '/editor/beta',
  '/editor/beta/certificado-instalado',
  '/croquis',
  '/contato',
  '/contribuir',
  '/comunidade',
  '/termos-de-uso',
  '/politica-de-privacidade',
  '/politica-de-privacidade-editor',
  '/privacidade-contribuidores',
  '/termos-de-uso-fixalog',
  '/politica-de-privacidade-fixalog',
];

/**
 * Converte um slug técnico em nome legível para exibição pública.
 *
 * @param {string} slug
 * @returns {string}
 */
export function formatarSlug(slug) {
  if (!slug || typeof slug !== 'string') {
    return '';
  }

  const matchGeo = slug.match(/^([a-z]{2})_([a-z]{2})_(.+)$/i);
  if (matchGeo) {
    const estado = matchGeo[2].toUpperCase();
    const partes = matchGeo[3]
      .split('_')
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
    return `${partes.join(' ')} (${estado})`;
  }

  return slug
    .split('_')
    .filter(Boolean)
    .map((palavra) => palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Verifica se uma rota corresponde a um deep link de croqui.
 *
 * @param {string} pathname
 * @param {string} [hostname='']
 * @returns {boolean}
 */
export function detectarDeepLink(pathname, hostname = '') {
  if (!pathname || typeof pathname !== 'string') {
    return false;
  }

  const caminhoSemIdioma = removerPrefixoIdiomaWeb(pathname);
  const caminhoLimpo = caminhoSemIdioma.replace(/\/+$/, '') || '/';
  if (ROTAS_RESERVADAS.includes(caminhoLimpo)) {
    return false;
  }

  const segmentos = caminhoSemIdioma.split('/').filter(Boolean);
  const ehHostApp = Boolean(hostname && (hostname === 'app.arestaclimb.com' || hostname.startsWith('app.')));
  const ehPadraoPico = segmentos.length > 0 && segmentos[0].startsWith('br_');

  return ehHostApp || ehPadraoPico;
}

/**
 * Decompõe o caminho da URL em metadados estruturados do croqui.
 *
 * @param {string} pathname
 */
export function extrairInfoDeepLink(pathname) {
  const segmentos = removerPrefixoIdiomaWeb(pathname).split('/').filter(Boolean);

  if (segmentos.length === 0) {
    return {
      ehDeepLink: false,
      tipo: null,
      picoSlug: null,
      grupoSlug: null,
      setorSlug: null,
      viaSlug: null,
      titulo: '',
      trilha: [],
    };
  }

  const picoSlug = segmentos[0];
  let grupoSlug = null;
  let setorSlug = null;
  let viaSlug = null;
  let tipo = 'pico';

  if (segmentos.length === 2) {
    tipo = 'setor';
    setorSlug = segmentos[1];
  } else if (segmentos.length === 3) {
    tipo = 'setor';
    grupoSlug = segmentos[1];
    setorSlug = segmentos[2];
  } else if (segmentos.length >= 4) {
    tipo = 'via';
    grupoSlug = segmentos[1];
    setorSlug = segmentos[2];
    viaSlug = segmentos[3];
  }

  const trilha = [
    formatarSlug(picoSlug),
    grupoSlug ? formatarSlug(grupoSlug) : '',
    setorSlug ? formatarSlug(setorSlug) : '',
    viaSlug ? formatarSlug(viaSlug) : '',
  ].filter(Boolean);

  const titulo = viaSlug
    ? formatarSlug(viaSlug)
    : setorSlug
      ? formatarSlug(setorSlug)
      : formatarSlug(picoSlug);

  return {
    ehDeepLink: true,
    tipo,
    picoSlug,
    grupoSlug,
    setorSlug,
    viaSlug,
    titulo,
    trilha,
  };
}

/**
 * Converte URL HTTPS para custom scheme `aresta://`.
 *
 * @param {string} url
 * @returns {string}
 */
export function formatarUrlAberturaApp(url) {
  if (!url || typeof url !== 'string') return '';
  const matchHttp = url.match(/^https?:\/\/([^/?#]+)([^?#]*)([?#][\s\S]*)?$/i);
  if (!matchHttp) {
    return url;
  }
  const [, host, caminho, sufixo = ''] = matchHttp;
  const caminhoSemIdioma = removerPrefixoIdiomaWeb(caminho || '/');
  return `aresta://${host}${caminhoSemIdioma}${sufixo}`;
}

/**
 * Renderiza o cartão visual de fallback de setor/via com botões das lojas oficiais.
 *
 * @param {HTMLElement | null} elementoAlvo
 * @param {object} info
 * @param {string} [urlOriginal='']
 */
export function renderizarCardSetor(elementoAlvo, info, urlOriginal = '') {
  if (!elementoAlvo) return;

  const itensTrilha = info.trilha || [];
  const trilhaHtml = itensTrilha
    .map((item, indice) =>
      indice === itensTrilha.length - 1
        ? `<span class="breadcrumb-current">${escaparHtml(item)}</span>`
        : `<span class="breadcrumb-item">${escaparHtml(item)}</span>`,
    )
    .join(' &rsaquo; ');

  const origemMensagens = elementoAlvo.ownerDocument?.getElementById('not-found-default');
  const lerMsg = (attr, padrao) => escaparHtml(origemMensagens?.getAttribute(attr) || padrao);

  const rotuloTipo =
    info.tipo === 'via'
      ? lerMsg('data-msg-tipo-via', 'Via de Escalada')
      : info.tipo === 'setor'
        ? lerMsg('data-msg-tipo-setor', 'Setor de Croqui')
        : lerMsg('data-msg-tipo-pico', 'Pico de Escalada');

  const descTexto = lerMsg(
    'data-msg-fallback-desc',
    'Você acessou este croqui diretamente. Para visualizar as fotos de parede, linhas de vias, graduações e utilizar a navegação 100% offline na rocha, baixe o aplicativo Aresta Climb no seu aparelho.',
  );
  const appStoreAria = lerMsg('data-msg-baixar-appstore-aria', 'Baixar na Apple App Store');
  const baixarNa = lerMsg('data-msg-baixar-na', 'Baixar na');
  const googlePlayAria = lerMsg('data-msg-baixar-googleplay-aria', 'Baixar no Google Play');
  const disponivelNo = lerMsg('data-msg-disponivel-no', 'Disponível no');
  const jaTemApp = lerMsg('data-msg-ja-tem-app', 'Já possui o app instalado?');
  const abrirNoApp = lerMsg('data-msg-abrir-no-app', 'Toque aqui para abrir no aplicativo');

  const urlApp = formatarUrlAberturaApp(urlOriginal);

  elementoAlvo.innerHTML = `
    <div class="sector-fallback-card glass-panel">
      <div class="eyebrow mono" style="color: var(--accent); margin-bottom: 8px;">ARESTA CLIMB · ${rotuloTipo.toUpperCase()}</div>
      <div class="breadcrumb-trail" style="margin-bottom: 12px; font-size: 0.85rem; color: var(--muted);">${trilhaHtml}</div>
      <h1 class="sector-title" style="font-size: clamp(28px, 4vw, 40px); margin: 0 0 16px; line-height: 1.1;">${escaparHtml(info.titulo)}</h1>
      <p class="sector-desc" style="color: var(--muted); max-width: 540px; margin: 0 auto 28px; line-height: 1.5;">
        ${descTexto}
      </p>

      <div class="download-buttons" style="display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; margin-bottom: 24px;">
        <a id="btn-ios-fallback" href="${LINKS_LOJAS.ios}" target="_blank" rel="noopener" class="store-badge" aria-label="${appStoreAria}">
          <svg viewBox="0 0 384 512" style="width: 24px; height: 24px; fill: currentColor;"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
          <span class="store-badge-text">
            <small>${baixarNa}</small>
            <strong>App Store</strong>
          </span>
        </a>

        <a id="btn-android-fallback" href="${LINKS_LOJAS.android}" target="_blank" rel="noopener" class="store-badge" aria-label="${googlePlayAria}">
          <svg viewBox="0 0 512 512" style="width: 24px; height: 24px; fill: currentColor;"><path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/></svg>
          <span class="store-badge-text">
            <small>${disponivelNo}</small>
            <strong>Google Play</strong>
          </span>
        </a>
      </div>

      ${urlApp ? `
        <div style="font-size: 0.85rem; color: var(--muted);">
          ${jaTemApp} <a id="link-abrir-app" href="${urlApp}" style="color: var(--accent); font-weight: 600;">${abrirNoApp}</a>
        </div>
      ` : ''}
    </div>
  `;

  elementoAlvo.style.display = 'block';
}

/**
 * Inicializa a interceptação de fallback de deep link na página 404.
 *
 * @param {Document | null} [documento]
 * @param {Window | object | null} [navegador]
 * @returns {boolean}
 */
export function inicializarFallback(documento = document, navegador = window) {
  if (!documento || !navegador || !navegador.location) {
    return false;
  }

  if (!detectarDeepLink(navegador.location.pathname, navegador.location.hostname)) {
    return false;
  }

  const info = extrairInfoDeepLink(navegador.location.pathname);

  const notFoundPadrao = documento.getElementById('not-found-default');
  if (notFoundPadrao) {
    notFoundPadrao.style.display = 'none';
  }

  let fallbackContainer = documento.getElementById('fallback-container');
  if (!fallbackContainer) {
    fallbackContainer = documento.createElement('div');
    fallbackContainer.id = 'fallback-container';
    const containerPrincipal =
      documento.getElementById('app-container') ||
      documento.querySelector('.app-container') ||
      documento.body;
    containerPrincipal.appendChild(fallbackContainer);
  }

  renderizarCardSetor(fallbackContainer, info, navegador.location.href);
  return true;
}
