import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PASTAS_IGNORADAS_HTML = new Set([
  '.git',
  'node_modules',
  'dist',
  'coverage',
  'scratch',
  'playwright-report',
  'test-results',
  'reports',
  '.stryker-tmp',
]);

const REGEX_SCRIPT_INLINE = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const REGEX_LINHA_REDIRECIONAMENTO =
  /^\/\S*\s+(?:\/\S*|https:\/\/\S+)\s+(?:301|302)$/;
const REGEX_TAG_HTML_CRU = /<[a-zA-Z][^>]*>/;
const REGEX_LINK_JAVASCRIPT = /\]\(\s*javascript:/i;

/**
 * Calcula o token de hash `'sha256-...'` no formato exigido por Content Security Policy.
 *
 * @param {string} conteudoScript
 * @returns {string}
 */
export function calcularHashSha256Csp(conteudoScript) {
  // Navegadores normalizam CRLF/CR para LF antes de calcular o hash CSP (HTML5 §13.2.3.5)
  const normalizadoLf = conteudoScript.replace(/\r\n?/g, '\n');
  const hash = crypto
    .createHash('sha256')
    .update(normalizadoLf, 'utf-8')
    .digest('base64');
  return `'sha256-${hash}'`;
}

/**
 * Extrai os cabeçalhos HTTP declarados no bloco global `/*` de `public/_headers`.
 *
 * @param {string} conteudoHeaders
 * @returns {Record<string, string>}
 */
export function extrairCabecalhosGlobais(conteudoHeaders) {
  const resultado = {};
  let dentroGlobal = false;

  for (const linhaBruta of conteudoHeaders.split(/\r?\n/)) {
    const semEspacos = linhaBruta.trim();
    if (!semEspacos) continue;

    if (!/^\s/.test(linhaBruta)) {
      dentroGlobal = semEspacos === '/*';
      continue;
    }

    if (dentroGlobal) {
      const indice = semEspacos.indexOf(':');
      const nome = semEspacos.slice(0, indice).trim().toLowerCase();
      const valor = semEspacos.slice(indice + 1).trim();
      resultado[nome] = valor;
    }
  }

  return resultado;
}

/**
 * Converte o valor de `Content-Security-Policy` em mapa `{ diretiva: string[] }`.
 *
 * @param {string} valorCsp
 * @returns {Record<string, string[]>}
 */
export function extrairDiretivasCsp(valorCsp) {
  const diretivas = {};
  if (!valorCsp) return diretivas;

  for (const parte of valorCsp.split(';')) {
    const tokens = parte.trim().split(/\s+/).filter(Boolean);
    if (tokens.length > 0) {
      diretivas[tokens[0].toLowerCase()] = tokens.slice(1);
    }
  }
  return diretivas;
}

function listarArquivosPorExtensao(diretorioRaiz, extensao, subpasta = '') {
  const pastaAtual = subpasta ? path.join(diretorioRaiz, subpasta) : diretorioRaiz;
  const encontrados = [];

  for (const entrada of fs.readdirSync(pastaAtual, { withFileTypes: true })) {
    if (entrada.isDirectory()) {
      if (PASTAS_IGNORADAS_HTML.has(entrada.name)) continue;
      const prox = subpasta ? `${subpasta}/${entrada.name}` : entrada.name;
      encontrados.push(...listarArquivosPorExtensao(diretorioRaiz, extensao, prox));
    } else if (entrada.name.endsWith(extensao)) {
      const relativo = subpasta ? `${subpasta}/${entrada.name}` : entrada.name;
      encontrados.push(relativo);
    }
  }

  return encontrados.sort();
}

/**
 * Audita `public/_headers` e valida correspondência exata de hashes SHA-256 com
 * todos os scripts inline das páginas HTML do site.
 *
 * @param {string} conteudoHeaders
 * @param {string} diretorioRaiz
 * @returns {string[]}
 */
export function validarCabecalhosSeguranca(conteudoHeaders, diretorioRaiz) {
  const erros = [];
  const cabecalhos = extrairCabecalhosGlobais(conteudoHeaders);

  if (cabecalhos['x-content-type-options'] !== 'nosniff') {
    erros.push('_headers: X-Content-Type-Options deve ser "nosniff"');
  }
  if (cabecalhos['x-frame-options'] !== 'DENY') {
    erros.push('_headers: X-Frame-Options deve ser "DENY"');
  }
  if (cabecalhos['referrer-policy'] !== 'strict-origin-when-cross-origin') {
    erros.push('_headers: Referrer-Policy deve ser "strict-origin-when-cross-origin"');
  }
  if (!cabecalhos['permissions-policy']) {
    erros.push('_headers: Permissions-Policy ausente');
  }
  if (cabecalhos['x-xss-protection']) {
    erros.push('_headers: X-XSS-Protection obsoleto deve ser removido');
  }

  const valorCsp = cabecalhos['content-security-policy'];
  if (!valorCsp) {
    erros.push('_headers: Content-Security-Policy ausente');
    return erros;
  }

  const diretivas = extrairDiretivasCsp(valorCsp);
  const verificarExata = (nome, esperado) => {
    if ((diretivas[nome] || []).join(' ') !== esperado) {
      erros.push(`CSP: diretiva ${nome} deve ser "${esperado}"`);
    }
  };

  verificarExata('default-src', "'self'");
  verificarExata('object-src', "'none'");
  verificarExata('base-uri', "'self'");
  verificarExata('frame-ancestors', "'none'");

  const scriptSrc = diretivas['script-src'] || [];
  if (scriptSrc.includes("'unsafe-inline'")) {
    erros.push("CSP: script-src não pode permitir 'unsafe-inline'");
  }
  if (scriptSrc.includes("'unsafe-eval'")) {
    erros.push("CSP: script-src não pode permitir 'unsafe-eval'");
  }

  const connectSrc = diretivas['connect-src'] || [];
  for (const origem of [
    "'self'",
    'https://analytics.arestaclimb.com',
    'https://*.ingest.us.sentry.io',
  ]) {
    if (!connectSrc.includes(origem)) {
      erros.push(`CSP: connect-src deve incluir ${origem}`);
    }
  }

  const hashesEncontrados = new Map();
  for (const relHtml of listarArquivosPorExtensao(diretorioRaiz, '.html')) {
    const html = fs.readFileSync(path.join(diretorioRaiz, relHtml), 'utf-8');
    REGEX_SCRIPT_INLINE.lastIndex = 0;
    let m;
    while ((m = REGEX_SCRIPT_INLINE.exec(html)) !== null) {
      const hash = calcularHashSha256Csp(m[1]);
      if (!hashesEncontrados.has(hash)) {
        hashesEncontrados.set(hash, relHtml);
      }
    }
  }

  for (const [hash, arquivo] of hashesEncontrados.entries()) {
    if (!scriptSrc.includes(hash)) {
      erros.push(`CSP: script inline em ${arquivo} sem hash ${hash} em script-src`);
    }
  }

  for (const token of scriptSrc) {
    if (token.startsWith("'sha256-") && !hashesEncontrados.has(token)) {
      erros.push(`CSP: hash ${token} obsoleto em script-src (nenhum script inline correspondente)`);
    }
  }

  return erros;
}

/**
 * Valida todas as regras de redirecionamento de `public/_redirects`.
 *
 * @param {string} conteudoRedirects
 * @returns {string[]}
 */
export function validarRedirecionamentos(conteudoRedirects) {
  const erros = [];
  const linhas = conteudoRedirects.split(/\r?\n/);

  linhas.forEach((linhaBruta, idx) => {
    const linha = linhaBruta.trim();
    if (!linha || linha.startsWith('#')) return;
    if (!REGEX_LINHA_REDIRECIONAMENTO.test(linha)) {
      erros.push(`_redirects:${idx + 1}: regra inválida "${linha}"`);
    }
  });

  return erros;
}

/**
 * Audita `public/.well-known/apple-app-site-association`, `assetlinks.json` e `security.txt`.
 *
 * @param {string} diretorioPublico
 * @param {Date} [dataReferencia]
 * @returns {string[]}
 */
export function validarArquivosWellKnown(diretorioPublico, dataReferencia = new Date()) {
  const erros = [];
  const pastaWellKnown = path.join(diretorioPublico, '.well-known');

  try {
    const aasa = JSON.parse(
      fs.readFileSync(path.join(pastaWellKnown, 'apple-app-site-association'), 'utf-8'),
    );
    if (!Array.isArray(aasa?.applinks?.details) || aasa.applinks.details.length === 0) {
      erros.push('apple-app-site-association: applinks.details ausente ou vazio');
    }
  } catch {
    erros.push('apple-app-site-association: JSON inválido ou inacessível');
  }

  try {
    const assetlinks = JSON.parse(
      fs.readFileSync(path.join(pastaWellKnown, 'assetlinks.json'), 'utf-8'),
    );
    const valido =
      Array.isArray(assetlinks) &&
      assetlinks.length > 0 &&
      assetlinks.every(
        (item) =>
          typeof item?.target?.package_name === 'string' &&
          item.target.package_name.length > 0 &&
          Array.isArray(item?.target?.sha256_cert_fingerprints) &&
          item.target.sha256_cert_fingerprints.length > 0,
      );
    if (!valido) {
      erros.push('assetlinks.json: estrutura de target/fingerprints inválida');
    }
  } catch {
    erros.push('assetlinks.json: JSON inválido ou inacessível');
  }

  const securityTxt = fs.readFileSync(path.join(pastaWellKnown, 'security.txt'), 'utf-8');
  if (!/^Contact:\s+\S+/m.test(securityTxt)) {
    erros.push('security.txt: campo Contact ausente');
  }
  const matchExpires = securityTxt.match(/^Expires:\s+(\S+)/m);
  if (!matchExpires) {
    erros.push('security.txt: campo Expires ausente');
  } else {
    const dataExp = new Date(matchExpires[1]);
    if (Number.isNaN(dataExp.getTime()) || dataExp <= dataReferencia) {
      erros.push(`security.txt: data Expires inválida ou expirada (${matchExpires[1]})`);
    }
  }

  return erros;
}

/**
 * Garante que nenhum documento Markdown público contenha HTML cru ou links `javascript:`.
 *
 * @param {string} diretorioDocs
 * @returns {string[]}
 */
export function validarMarkdownSemHtmlCru(diretorioDocs) {
  const erros = [];

  for (const relMd of listarArquivosPorExtensao(diretorioDocs, '.md')) {
    const conteudo = fs.readFileSync(path.join(diretorioDocs, relMd), 'utf-8');
    let emBlocoCodigo = false;
    conteudo.split(/\r?\n/).forEach((linha, idx) => {
      if (linha.trim().startsWith('```')) {
        emBlocoCodigo = !emBlocoCodigo;
        return;
      }
      if (emBlocoCodigo) return;
      if (REGEX_TAG_HTML_CRU.test(linha)) {
        erros.push(`${relMd}:${idx + 1}: HTML cru proibido em documento Markdown`);
      }
      if (REGEX_LINK_JAVASCRIPT.test(linha)) {
        erros.push(`${relMd}:${idx + 1}: esquema javascript: proibido em link Markdown`);
      }
    });
  }

  return erros;
}
