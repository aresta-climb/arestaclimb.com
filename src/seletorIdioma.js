import {
  CATALOGO_IDIOMAS_OFICIAIS_ARESTA,
  IDIOMAS_OFICIAIS_ARESTA,
} from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';
import { enviarExcecaoSentryWeb } from './telemetria.js';

/** Chave de persistência local indicando que o visitante dispensou o banner da raiz. */
export const CHAVE_BANNER_DISPENSADO = 'aresta-banner-idioma-dispensado';

const CONJUNTO_IDIOMAS_OFICIAIS = new Set(IDIOMAS_OFICIAIS_ARESTA);
const MAPA_IDIOMAS_LOCALIZADOS = new Map(
  CATALOGO_IDIOMAS_OFICIAIS_ARESTA.filter((item) => item.codigo_base !== 'pt').map((item) => [
    item.codigo_base,
    item,
  ]),
);
const CONJUNTO_IDIOMAS_LOCALIZADOS = new Set(MAPA_IDIOMAS_LOCALIZADOS.keys());

/**
 * Retorna o prefixo `/<lang>` de um pathname quando pertencer a um dos 8 idiomas localizados,
 * ou string vazia `''` para a raiz `pt-BR`.
 *
 * @param {string | null | undefined} pathname
 * @returns {string}
 */
export function extrairPrefixoIdiomaWeb(pathname) {
  if (!pathname || typeof pathname !== 'string') {
    return '';
  }
  const primeiroSegmento = pathname.replace(/^\/+/, '').split('/')[0].toLowerCase();
  return CONJUNTO_IDIOMAS_LOCALIZADOS.has(primeiroSegmento) ? `/${primeiroSegmento}` : '';
}

/**
 * Remove eventual prefixo `/<lang>` de um pathname web no navegador.
 *
 * @param {string | null | undefined} pathname
 * @returns {string}
 */
export function removerPrefixoIdiomaWeb(pathname) {
  if (!pathname || typeof pathname !== 'string') {
    return '/';
  }
  const normalizado = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const prefixo = extrairPrefixoIdiomaWeb(normalizado);
  if (!prefixo) {
    return normalizado;
  }
  return normalizado.slice(prefixo.length) || '/';
}

/**
 * Resolve o primeiro idioma oficial do ecossistema Aresta presente em `navigator.languages`.
 *
 * @param {readonly string[] | null | undefined} idiomasNavegador
 * @returns {string | null}
 */
export function detectarIdiomaNavegador(idiomasNavegador) {
  if (!Array.isArray(idiomasNavegador)) {
    return null;
  }
  for (const tag of idiomasNavegador) {
    const base = String(tag).trim().toLowerCase().split(/[-_]/)[0];
    if (CONJUNTO_IDIOMAS_OFICIAIS.has(base)) {
      return base;
    }
  }
  return null;
}

/**
 * Inicializa o aprimoramento progressivo do seletor `<details class="seletor-idioma">`
 * (fechamento por tecla Escape e clique fora) e a exibição opcional do banner discreto
 * de sugestão de idioma exclusivamente na página inicial `pt-BR`.
 *
 * @param {{
 *   documento?: Document,
 *   navegador?: { languages?: readonly string[], language?: string } | null,
 *   armazenamento?: Storage | null,
 *   opcoesSentry?: object,
 * }} [opcoes]
 */
export function iniciarSeletorIdioma({
  documento = document,
  navegador = globalThis.navigator,
  armazenamento = globalThis.localStorage,
  opcoesSentry = {},
} = {}) {
  const seletores = documento.querySelectorAll('details.seletor-idioma');
  seletores.forEach((seletor) => {
    if (seletor.dataset.seletorBound) {
      return;
    }
    seletor.dataset.seletorBound = 'true';

    documento.addEventListener('click', (evento) => {
      if (seletor.open && !seletor.contains(evento.target)) {
        seletor.open = false;
      }
    });

    documento.addEventListener('keydown', (evento) => {
      if (seletor.open && evento.key === 'Escape') {
        seletor.open = false;
      }
    });
  });

  const banner = documento.getElementById('banner-sugestao-idioma');
  if (!banner) {
    return;
  }

  try {
    if (armazenamento && armazenamento.getItem(CHAVE_BANNER_DISPENSADO) === '1') {
      return;
    }

    const listaIdiomas = navegador?.languages?.length
      ? navegador.languages
      : navegador?.language
        ? [navegador.language]
        : [];
    const idiomaDetectado = detectarIdiomaNavegador(listaIdiomas);
    if (!idiomaDetectado || idiomaDetectado === 'pt') {
      return;
    }

    const metaIdioma = MAPA_IDIOMAS_LOCALIZADOS.get(idiomaDetectado);
    const sugestoes = JSON.parse(banner.getAttribute('data-sugestoes') || '{}');
    const sugestao = sugestoes[idiomaDetectado];
    if (!sugestao) {
      return;
    }

    banner.setAttribute('dir', metaIdioma.eh_rtl ? 'rtl' : 'ltr');
    banner.setAttribute('lang', metaIdioma.codigo_bcp47);
    banner.setAttribute('aria-label', String(sugestao.regiao));

    const texto = banner.querySelector('.banner-idioma-texto');
    const link = banner.querySelector('.banner-idioma-acao');
    const fechar = banner.querySelector('.banner-idioma-fechar');

    texto.textContent = String(sugestao.mensagem);
    link.textContent = String(sugestao.acao);
    link.setAttribute('href', `${metaIdioma.prefixo_web}/`);
    fechar.setAttribute('aria-label', String(sugestao.dispensar));
    banner.hidden = false;

    fechar.addEventListener('click', () => {
      banner.hidden = true;
      if (armazenamento) {
        armazenamento.setItem(CHAVE_BANNER_DISPENSADO, '1');
      }
    });
  } catch (erro) {
    void enviarExcecaoSentryWeb(erro, { servico: 'aresta-web', ...opcoesSentry });
  }
}
