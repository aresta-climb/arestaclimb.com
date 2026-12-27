import { Marked } from 'marked';

const PROTOCOLOS_PERMITIDOS = new Set(['https:', 'http:', 'mailto:']);

/**
 * Escapa caracteres especiais HTML (`&`, `<`, `>`, `"`, `'`) para prevenir XSS.
 *
 * @param {unknown} texto
 * @returns {string}
 */
export function escaparHtml(texto) {
  if (texto === null || texto === undefined) {
    return '';
  }
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Verifica se uma URL de link ou imagem em Markdown usa caminho relativo seguro
 * ou um dos protocolos explicitamente permitidos (`https:`, `http:`, `mailto:`).
 *
 * @param {unknown} urlBruta
 * @returns {boolean}
 */
export function ehUrlSeguraMarkdown(urlBruta) {
  if (typeof urlBruta !== 'string') {
    return false;
  }

  // Remove caracteres de controle e espaços usados para ofuscar esquemas como `java\tscript:`
  const limpa = urlBruta.replace(/[\u0000-\u0020]+/g, '');
  if (!limpa) {
    return false;
  }

  if (
    limpa.startsWith('/') ||
    limpa.startsWith('#') ||
    limpa.startsWith('./') ||
    limpa.startsWith('../')
  ) {
    return true;
  }

  const indiceDoisPontos = limpa.indexOf(':');
  if (indiceDoisPontos === -1) {
    return true;
  }

  const protocolo = limpa.slice(0, indiceDoisPontos + 1).toLowerCase();
  return PROTOCOLOS_PERMITIDOS.has(protocolo);
}

const instanciaMarkedSegura = new Marked({
  renderer: {
    html({ text }) {
      return escaparHtml(text);
    },
    link({ href, title, tokens }) {
      const textoInterno = this.parser.parseInline(tokens);
      if (!ehUrlSeguraMarkdown(href)) {
        return textoInterno;
      }
      const attrTitle = title ? ` title="${escaparHtml(title)}"` : '';
      return `<a href="${escaparHtml(href)}"${attrTitle}>${textoInterno}</a>`;
    },
    image({ href, title, text }) {
      if (!ehUrlSeguraMarkdown(href)) {
        return escaparHtml(text);
      }
      const attrTitle = title ? ` title="${escaparHtml(title)}"` : '';
      return `<img src="${escaparHtml(href)}" alt="${escaparHtml(text)}"${attrTitle}>`;
    },
  },
});

/**
 * Converte Markdown em HTML escapando HTML cru e neutralizando URLs inseguras.
 *
 * @param {string} markdown
 * @returns {string}
 */
export function renderizarMarkdownSeguro(markdown) {
  if (!markdown) {
    return '';
  }
  return instanciaMarkedSegura.parse(markdown);
}
