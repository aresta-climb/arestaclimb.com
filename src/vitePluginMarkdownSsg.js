import fs from 'node:fs';
import path from 'node:path';
import { renderizarMarkdownSeguro } from './sanitizadorMarkdown.js';
import { prefixarRotaComIdioma } from './dicionariosI18n.js';

const REGEX_MAIN_DATA_DOC = /(<main\b[^>]*\bdata-doc=["']([^"']+)["'][^>]*)>/i;
const REGEX_CONTAINER_LOADER =
  /(<div\s+id=["']markdown-container["'][^>]*>)\s*<div\s+class=["']loader["'][^>]*>[\s\S]*?<\/div>\s*(<\/div>)/i;
const REGEX_ANCORA_PRIVACIDADE = /href=["']#privacy-policy["']/gi;

/**
 * Reescreve `href="#privacy-policy"` no HTML compilado de `termos-de-uso*.md`
 * para a rota web localizada da Política de Privacidade correspondente, mantendo
 * os arquivos `.md` de origem intactos para consumo pelos aplicativos móveis.
 *
 * @param {string} htmlCompilado
 * @param {string} caminhoDoc
 * @param {string} [codigoIdioma='pt']
 * @returns {string}
 */
export function reescreverAncoraPrivacidadeWeb(htmlCompilado, caminhoDoc, codigoIdioma = 'pt') {
  const nomeArquivo = path.basename(caminhoDoc);
  if (nomeArquivo === 'termos-de-uso-fixalog.md') {
    const destino = prefixarRotaComIdioma('/politica-de-privacidade-fixalog', codigoIdioma);
    return htmlCompilado.replace(REGEX_ANCORA_PRIVACIDADE, `href="${destino}"`);
  }
  if (nomeArquivo === 'termos-de-uso.md') {
    const destino = prefixarRotaComIdioma('/politica-de-privacidade', codigoIdioma);
    return htmlCompilado.replace(REGEX_ANCORA_PRIVACIDADE, `href="${destino}"`);
  }
  return htmlCompilado;
}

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
  const htmlRenderizado = reescreverAncoraPrivacidadeWeb(
    renderizarMarkdownSeguro(textoMarkdown).trim(),
    atributoDataDoc,
    'pt',
  );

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
