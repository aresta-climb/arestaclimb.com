import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { CATALOGO_IDIOMAS_OFICIAIS_ARESTA } from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';
import {
  CODIGO_IDIOMA_CANONICO,
  IDIOMAS_LOCALIZADOS_WEB,
  obterMetadadosIdioma,
  prefixarRotaComIdioma,
} from './dicionariosI18n.js';
import { renderizarMarkdownSeguro } from './sanitizadorMarkdown.js';
import { reescreverAncoraPrivacidadeWeb } from './vitePluginMarkdownSsg.js';

const ORIGEM_PUBLICA = 'https://arestaclimb.com';

/** As 15 páginas públicas que possuem variantes estáticas nos 9 idiomas oficiais. */
export const PAGINAS_PUBLICAS_LOCALIZADAS = new Set([
  'index.html',
  'app.html',
  'editor.html',
  'editor/beta/index.html',
  'editor/beta/certificado-instalado/index.html',
  'contato.html',
  'contribuir.html',
  'excluir-conta.html',
  'termos-de-uso.html',
  'politica-de-privacidade.html',
  'politica-de-privacidade-editor.html',
  'privacidade-contribuidores.html',
  'termos-de-uso-fixalog.html',
  'politica-de-privacidade-fixalog.html',
  '404.html',
]);

const ROTAS_SEM_PREFIXO_IDIOMA = new Set([
  '/download',
  '/comunidade',
  '/termos-de-uso-fixlog',
  '/politica-de-privacidade-fixlog',
  '/sitemap.xml',
  '/robots.txt',
]);

const PREFIXOS_ESTATICOS_SEM_IDIOMA = [
  '/assets/',
  '/brand/',
  '/fonts/',
  '/docs/',
  '/favicon',
  '/.well-known/',
];

/**
 * Converte o caminho relativo de um arquivo HTML MPA na sua rota pública limpa.
 *
 * @param {string} arquivoRelativo
 * @returns {string}
 */
export function obterRotaLimpaPorArquivo(arquivoRelativo) {
  const normalizado = arquivoRelativo.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalizado === 'index.html') {
    return '/';
  }
  if (normalizado.endsWith('/index.html')) {
    return `/${normalizado.slice(0, -'index.html'.length)}`;
  }
  return `/${normalizado.replace(/\.html$/i, '')}`;
}

/**
 * Determina se um valor de `href` interno deve receber o prefixo `/<lang>`.
 *
 * @param {string} href
 * @returns {boolean}
 */
export function devePrefixarLinkInterno(href) {
  if (!href.startsWith('/') || href.startsWith('//')) {
    return false;
  }
  const caminhoBase = href.split(/[?#]/)[0];
  if (ROTAS_SEM_PREFIXO_IDIOMA.has(caminhoBase)) {
    return false;
  }
  return !PREFIXOS_ESTATICOS_SEM_IDIOMA.some((prefixo) => caminhoBase.startsWith(prefixo));
}

function obterTraducaoObrigatoria(dicionario, chave, codigoIdioma) {
  const valor = dicionario[chave];
  if (typeof valor !== 'string') {
    throw new Error(`Chave i18n ausente em ${codigoIdioma}.json: "${chave}"`);
  }
  return valor;
}

function criarElementoSeletorIdioma(documento, rotaDestinoBase, codigoAtivo, dicionario) {
  const details = documento.createElement('details');
  details.className = 'seletor-idioma';

  const summary = documento.createElement('summary');
  summary.className = 'seletor-idioma-gatilho';
  const siglaAtiva = codigoAtivo.toUpperCase();
  const rotuloAria = obterTraducaoObrigatoria(dicionario, 'seletor.aria_rotulo', codigoAtivo);
  summary.setAttribute('aria-label', `${rotuloAria}: ${siglaAtiva}`);
  summary.textContent = siglaAtiva;
  details.appendChild(summary);

  const lista = documento.createElement('ul');
  lista.className = 'seletor-idioma-menu';
  lista.setAttribute('aria-label', obterTraducaoObrigatoria(dicionario, 'seletor.lista_aria', codigoAtivo));

  for (const meta of CATALOGO_IDIOMAS_OFICIAIS_ARESTA) {
    const item = documento.createElement('li');
    const link = documento.createElement('a');
    link.href = prefixarRotaComIdioma(rotaDestinoBase, meta.codigo_base);
    link.setAttribute('hreflang', meta.codigo_bcp47);
    link.setAttribute('lang', meta.codigo_bcp47);
    link.textContent = `${meta.codigo_base.toUpperCase()} · ${meta.nome_autonimo}`;
    if (meta.codigo_base === codigoAtivo) {
      link.setAttribute('aria-current', 'page');
      link.className = 'ativo';
    }
    item.appendChild(link);
    lista.appendChild(item);
  }

  details.appendChild(lista);
  return details;
}

function criarBannerSugestaoIdioma(documento, dicionarios) {
  const sugestoes = {};
  for (const codigo of IDIOMAS_LOCALIZADOS_WEB) {
    const meta = obterMetadadosIdioma(codigo);
    const dic = dicionarios[codigo];
    sugestoes[codigo] = {
      mensagem: dic['banner.mensagem'],
      acao: dic['banner.acao'],
      dispensar: dic['banner.dispensar_aria'],
      regiao: dic['banner.regiao_aria'],
      href: `/${codigo}/`,
      dir: meta.eh_rtl ? 'rtl' : 'ltr',
      lang: meta.codigo_bcp47,
    };
  }

  const aside = documento.createElement('aside');
  aside.id = 'banner-sugestao-idioma';
  aside.className = 'banner-idioma';
  aside.setAttribute('role', 'region');
  aside.setAttribute('aria-label', dicionarios.pt['banner.regiao_aria']);
  aside.setAttribute('hidden', '');
  aside.setAttribute('data-sugestoes', JSON.stringify(sugestoes));

  const interior = documento.createElement('div');
  interior.className = 'container banner-idioma-conteudo';

  const texto = documento.createElement('span');
  texto.className = 'banner-idioma-texto';
  interior.appendChild(texto);

  const acoes = documento.createElement('div');
  acoes.className = 'banner-idioma-acoes';

  const linkAcao = documento.createElement('a');
  linkAcao.className = 'banner-idioma-acao';
  linkAcao.href = '/';
  acoes.appendChild(linkAcao);

  const botaoFechar = documento.createElement('button');
  botaoFechar.type = 'button';
  botaoFechar.className = 'banner-idioma-fechar';
  botaoFechar.setAttribute('aria-label', dicionarios.pt['banner.dispensar_aria']);
  botaoFechar.textContent = '✕';
  acoes.appendChild(botaoFechar);

  interior.appendChild(acoes);
  aside.appendChild(interior);
  return aside;
}

function atualizarSeoEhHreflang(documento, rotaBase, metaIdioma) {
  const head = documento.head;
  let ogLocale = head.querySelector('meta[property="og:locale"]');
  if (!ogLocale) {
    ogLocale = documento.createElement('meta');
    ogLocale.setAttribute('property', 'og:locale');
    head.appendChild(ogLocale);
  }
  ogLocale.setAttribute('content', metaIdioma.og_locale);

  const rotaLocalizada = prefixarRotaComIdioma(rotaBase, metaIdioma.codigo_base);
  const urlAbsoluta = `${ORIGEM_PUBLICA}${rotaLocalizada}`;

  const ogUrl = head.querySelector('meta[property="og:url"]');
  if (ogUrl) {
    ogUrl.setAttribute('content', urlAbsoluta);
  }

  const ehNoindex = Boolean(head.querySelector('meta[name="robots"][content*="noindex"]'));
  const canonical = head.querySelector('link[rel="canonical"]');
  if (ehNoindex || !canonical) {
    return;
  }

  canonical.setAttribute('href', urlAbsoluta);

  for (const existente of head.querySelectorAll('link[rel="alternate"][hreflang]')) {
    existente.remove();
  }

  const adicionarAlternate = (hreflang, href) => {
    const link = documento.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    head.appendChild(link);
  };

  for (const item of CATALOGO_IDIOMAS_OFICIAIS_ARESTA) {
    const rotaItem = prefixarRotaComIdioma(rotaBase, item.codigo_base);
    adicionarAlternate(item.codigo_bcp47, `${ORIGEM_PUBLICA}${rotaItem}`);
  }
  adicionarAlternate('x-default', `${ORIGEM_PUBLICA}${rotaBase}`);
}

function substituirMarkdownLocalizado(documento, codigoIdioma, diretorioPublico) {
  const mainDoc = documento.querySelector('main[data-doc]');
  if (!mainDoc || codigoIdioma === CODIGO_IDIOMA_CANONICO) {
    return;
  }

  const nomeArquivo = path.basename(mainDoc.getAttribute('data-doc'));
  const caminhoDocRel = `docs/${codigoIdioma}/${nomeArquivo}`;
  const caminhoAbsoluto = path.join(diretorioPublico, caminhoDocRel);

  if (!fs.existsSync(caminhoAbsoluto)) {
    throw new Error(`Arquivo Markdown localizado não encontrado: ${caminhoAbsoluto}`);
  }

  const textoMarkdown = fs.readFileSync(caminhoAbsoluto, 'utf-8');
  const htmlRenderizado = reescreverAncoraPrivacidadeWeb(
    renderizarMarkdownSeguro(textoMarkdown).trim(),
    caminhoDocRel,
    codigoIdioma,
  );

  const container = documento.getElementById('markdown-container');
  container.innerHTML = `\n<!--email_off-->\n${htmlRenderizado}\n<!--/email_off-->\n`;
  mainDoc.setAttribute('data-doc', `/${caminhoDocRel}`);
  mainDoc.setAttribute('data-prerenderizado', 'true');
}

/**
 * Transforma um documento HTML canônico `pt-BR` (com marcadores `data-i18n*`) em sua versão
 * final estática no idioma solicitado, aplicando metadados SEO/RTL, Markdown localizado,
 * prefixação idempotente de links internos, seletor de idioma e banner discreto na raiz.
 *
 * @param {{
 *   html: string,
 *   arquivoRelativo: string,
 *   codigoIdioma: string,
 *   dicionarios: Record<string, Record<string, string>>,
 *   diretorioPublico?: string,
 * }} opcoes
 * @returns {string}
 */
export function traduzirDocumentoHtml({
  html,
  arquivoRelativo,
  codigoIdioma,
  dicionarios,
  diretorioPublico = path.resolve('public'),
}) {
  const metaIdioma = obterMetadadosIdioma(codigoIdioma);
  if (!metaIdioma) {
    throw new Error(`Idioma não suportado pelo catálogo Aresta: "${codigoIdioma}"`);
  }

  const dicionario = dicionarios[codigoIdioma];
  const dom = new JSDOM(html);
  const documento = dom.window.document;
  const raizHtml = documento.documentElement;

  raizHtml.setAttribute('lang', metaIdioma.codigo_bcp47);
  raizHtml.setAttribute('dir', metaIdioma.eh_rtl ? 'rtl' : 'ltr');

  // 1. Aplica traduções declarativas e remove todos os atributos data-i18n* do HTML final
  for (const elemento of documento.querySelectorAll('[data-i18n]')) {
    const chave = elemento.getAttribute('data-i18n');
    elemento.textContent = obterTraducaoObrigatoria(dicionario, chave, codigoIdioma);
    elemento.removeAttribute('data-i18n');
  }

  for (const elemento of documento.querySelectorAll('[data-i18n-html]')) {
    const chave = elemento.getAttribute('data-i18n-html');
    elemento.innerHTML = obterTraducaoObrigatoria(dicionario, chave, codigoIdioma);
    elemento.removeAttribute('data-i18n-html');
  }

  for (const elemento of documento.querySelectorAll('[data-i18n-attr]')) {
    const especificacao = elemento.getAttribute('data-i18n-attr');
    for (const par of especificacao.split(';')) {
      const separador = par.indexOf(':');
      const atributo = par.slice(0, separador).trim();
      const chave = par.slice(separador + 1).trim();
      elemento.setAttribute(atributo, obterTraducaoObrigatoria(dicionario, chave, codigoIdioma));
    }
    elemento.removeAttribute('data-i18n-attr');
  }

  const rotaBase = obterRotaLimpaPorArquivo(arquivoRelativo);
  atualizarSeoEhHreflang(documento, rotaBase, metaIdioma);

  // 2. Injeta Markdown localizado antes da prefixação de links internos
  substituirMarkdownLocalizado(documento, codigoIdioma, diretorioPublico);

  // 3. Prefixa links internos de forma idempotente (incluindo links oriundos do Markdown)
  if (codigoIdioma !== CODIGO_IDIOMA_CANONICO) {
    for (const ancora of documento.querySelectorAll('a[href]')) {
      const hrefOriginal = ancora.getAttribute('href');
      if (!devePrefixarLinkInterno(hrefOriginal)) {
        continue;
      }
      const indiceSeparador = hrefOriginal.search(/[?#]/);
      const caminho = indiceSeparador >= 0 ? hrefOriginal.slice(0, indiceSeparador) : hrefOriginal;
      const sufixo = indiceSeparador >= 0 ? hrefOriginal.slice(indiceSeparador) : '';
      ancora.setAttribute('href', `${prefixarRotaComIdioma(caminho, codigoIdioma)}${sufixo}`);
    }
  }

  // 4. Injeta seletor de idioma nas 15 páginas públicas (exceto download/comunidade)
  if (PAGINAS_PUBLICAS_LOCALIZADAS.has(arquivoRelativo)) {
    const containerAcoes = documento.querySelector('.nav-actions, .topbar-actions');
    for (const antigo of containerAcoes.querySelectorAll('.seletor-idioma')) {
      antigo.remove();
    }
    const rotaSeletor = arquivoRelativo === '404.html' ? '/' : rotaBase;
    const seletor = criarElementoSeletorIdioma(documento, rotaSeletor, codigoIdioma, dicionario);
    containerAcoes.insertBefore(seletor, containerAcoes.firstChild);

    if (arquivoRelativo === 'index.html' && codigoIdioma === CODIGO_IDIOMA_CANONICO) {
      const header = documento.querySelector('header');
      const banner = criarBannerSugestaoIdioma(documento, dicionarios);
      header.insertAdjacentElement('afterend', banner);
    }
  }

  return dom.serialize();
}
