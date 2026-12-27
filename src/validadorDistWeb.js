import fs from 'node:fs';
import path from 'node:path';
import {
  validarCabecalhosSeguranca,
  validarRedirecionamentos,
  validarArquivosWellKnown,
} from './validadorSegurancaWeb.js';

const ARQUIVOS_OBRIGATORIOS_DIST = [
  '_headers',
  '_redirects',
  'sitemap.xml',
  '404.html',
  'robots.txt',
  '.well-known/apple-app-site-association',
  '.well-known/assetlinks.json',
  '.well-known/security.txt',
  '.well-known/org.flathub.VerifiedApps.txt',
];

const ROTAS_EXTERNAS_WORKER = new Set(['/croquis']);
const REGEX_LOC_SITEMAP = /<loc>\s*https:\/\/arestaclimb\.com(\/[^<]*)\s*<\/loc>/gi;
const REGEX_REFERENCIA_INTERNA = /\b(?:href|src)=["'](\/[^"']*)["']/gi;
const REGEX_DATA_DOC = /\bdata-doc=["'][^"']+["']/i;
const REGEX_PRERENDERIZADO = /\bdata-prerenderizado=["']true["']/i;
const REGEX_LOADER = /class=["'][^"']*\bloader\b[^"']*["']/i;

/**
 * Verifica se uma rota absoluta iniciada com `/` resolve para um arquivo real em `dist/`.
 *
 * @param {string} diretorioDist
 * @param {string} urlCaminho
 * @returns {boolean}
 */
export function resolverCaminhoDist(diretorioDist, urlCaminho) {
  const semQueryOuHash = urlCaminho.split(/[?#]/)[0];
  const limpo = semQueryOuHash.replace(/^\/+/, '').replace(/\/+$/, '');

  const candidatos = limpo
    ? [limpo, `${limpo}.html`, path.join(limpo, 'index.html')]
    : ['index.html'];

  return candidatos.some((rel) => {
    const alvo = path.join(diretorioDist, rel);
    return fs.existsSync(alvo) && fs.statSync(alvo).isFile();
  });
}

/**
 * Extrai o conjunto de caminhos de origem declarados em `_redirects`.
 *
 * @param {string} conteudoRedirects
 * @returns {Set<string>}
 */
export function extrairRotasRedirecionadas(conteudoRedirects) {
  const rotas = new Set();
  for (const linhaBruta of conteudoRedirects.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha || linha.startsWith('#')) continue;
    rotas.add(linha.split(/\s+/)[0]);
  }
  return rotas;
}

function listarHtmlsDist(diretorioDist, subpasta = '') {
  const pastaAtual = subpasta ? path.join(diretorioDist, subpasta) : diretorioDist;
  const encontrados = [];

  for (const entrada of fs.readdirSync(pastaAtual, { withFileTypes: true })) {
    const rel = subpasta ? `${subpasta}/${entrada.name}` : entrada.name;
    if (entrada.isDirectory()) {
      encontrados.push(...listarHtmlsDist(diretorioDist, rel));
    } else if (entrada.name.endsWith('.html')) {
      encontrados.push(rel);
    }
  }

  return encontrados.sort();
}

/**
 * Audita o diretório `dist/` gerado pelo build de produção do Vite.
 *
 * @param {string} diretorioDist
 * @returns {string[]} Lista de violações encontradas (vazia quando íntegro).
 */
export function validarArtefatosDist(diretorioDist) {
  const erros = [];

  for (const obrigatorio of ARQUIVOS_OBRIGATORIOS_DIST) {
    if (!fs.existsSync(path.join(diretorioDist, obrigatorio))) {
      erros.push(`dist/: arquivo obrigatório ausente (${obrigatorio})`);
    }
  }

  const caminhoHeaders = path.join(diretorioDist, '_headers');
  if (fs.existsSync(caminhoHeaders)) {
    const headersTexto = fs.readFileSync(caminhoHeaders, 'utf-8');
    erros.push(...validarCabecalhosSeguranca(headersTexto, diretorioDist));
  }

  let rotasRedirecionadas = new Set();
  const caminhoRedirects = path.join(diretorioDist, '_redirects');
  if (fs.existsSync(caminhoRedirects)) {
    const redirectsTexto = fs.readFileSync(caminhoRedirects, 'utf-8');
    erros.push(...validarRedirecionamentos(redirectsTexto));
    rotasRedirecionadas = extrairRotasRedirecionadas(redirectsTexto);
  }

  if (fs.existsSync(path.join(diretorioDist, '.well-known'))) {
    erros.push(...validarArquivosWellKnown(diretorioDist));
  }

  const caminhoSitemap = path.join(diretorioDist, 'sitemap.xml');
  if (fs.existsSync(caminhoSitemap)) {
    const sitemap = fs.readFileSync(caminhoSitemap, 'utf-8');
    REGEX_LOC_SITEMAP.lastIndex = 0;
    let m;
    while ((m = REGEX_LOC_SITEMAP.exec(sitemap)) !== null) {
      const rota = m[1];
      if (!resolverCaminhoDist(diretorioDist, rota)) {
        erros.push(`sitemap.xml: rota sem arquivo correspondente em dist/ (${rota})`);
      }
    }
  }

  for (const relHtml of listarHtmlsDist(diretorioDist)) {
    const html = fs.readFileSync(path.join(diretorioDist, relHtml), 'utf-8');

    if (REGEX_DATA_DOC.test(html)) {
      if (!REGEX_PRERENDERIZADO.test(html)) {
        erros.push(`${relHtml}: página com data-doc sem data-prerenderizado="true"`);
      }
      if (REGEX_LOADER.test(html)) {
        erros.push(`${relHtml}: página SSG ainda contém elemento .loader`);
      }
    }

    REGEX_REFERENCIA_INTERNA.lastIndex = 0;
    let ref;
    while ((ref = REGEX_REFERENCIA_INTERNA.exec(html)) !== null) {
      const destino = ref[1];
      const baseDestino = destino.split(/[?#]/)[0];
      if (
        ROTAS_EXTERNAS_WORKER.has(baseDestino) ||
        rotasRedirecionadas.has(baseDestino)
      ) {
        continue;
      }
      if (!resolverCaminhoDist(diretorioDist, destino)) {
        erros.push(`${relHtml}: referência interna quebrada em dist/ (${destino})`);
      }
    }
  }

  return erros.sort();
}
