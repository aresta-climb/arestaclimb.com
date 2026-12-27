import fs from 'node:fs';
import path from 'node:path';
import { renderizarMarkdownSeguro } from './sanitizadorMarkdown.js';

const REGEX_MAIN_DATA_DOC = /(<main\b[^>]*\bdata-doc=["']([^"']+)["'][^>]*)>/i;
const REGEX_CONTAINER_LOADER =
  /(<div\s+id=["']markdown-container["'][^>]*>)\s*<div\s+class=["']loader["'][^>]*>[\s\S]*?<\/div>\s*(<\/div>)/i;

/**
 * Injeta o HTML compilado a partir do arquivo Markdown referenciado em `data-doc`
 * diretamente dentro de `#markdown-container`, eliminando páginas vazias ("Carregando documento...")
 * no rastreamento de buscadores e no primeiro carregamento do usuário.
 *
 * @param {string} conteudoHtml - HTML de entrada da página.
 * @param {string} diretorioPublico - Caminho absoluto da pasta `public/` do projeto.
 * @returns {string} HTML com o documento Markdown pré-renderizado quando aplicável.
 */
export function injetarMarkdownPrerenderizado(conteudoHtml, diretorioPublico) {
  const correspondenciaDoc = conteudoHtml.match(REGEX_MAIN_DATA_DOC);
  if (!correspondenciaDoc) {
    return conteudoHtml;
  }

  const atributoDataDoc = correspondenciaDoc[2].replace(/^\/+/, '');
  const caminhoArquivoMd = path.join(diretorioPublico, atributoDataDoc);

  if (!fs.existsSync(caminhoArquivoMd)) {
    throw new Error(
      `Arquivo Markdown referenciado em data-doc não encontrado: ${caminhoArquivoMd}`
    );
  }

  if (!REGEX_CONTAINER_LOADER.test(conteudoHtml)) {
    throw new Error(
      `Container #markdown-container com .loader não encontrado para data-doc="${correspondenciaDoc[2]}"`
    );
  }

  const textoMarkdown = fs.readFileSync(caminhoArquivoMd, 'utf-8');
  const htmlRenderizado = renderizarMarkdownSeguro(textoMarkdown).trim();

  return conteudoHtml
    .replace(REGEX_MAIN_DATA_DOC, '$1 data-prerenderizado="true">')
    .replace(
      REGEX_CONTAINER_LOADER,
      `$1\n<!--email_off-->\n${htmlRenderizado}\n<!--/email_off-->\n        $2`
    );
}

/**
 * Plugin Vite para pré-renderização estática (SSG) das páginas institucionais e jurídicas
 * baseadas em `public/docs/*.md` tanto em `vite build` quanto no `vite dev`.
 *
 * @returns {object} Objeto de plugin compatível com Vite.
 */
export function pluginMarkdownSsg() {
  let diretorioPublico = path.resolve('public');

  return {
    name: 'plugin-aresta-markdown-ssg',
    configResolved(config) {
      diretorioPublico = config.publicDir;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return injetarMarkdownPrerenderizado(html, diretorioPublico);
      },
    },
  };
}
