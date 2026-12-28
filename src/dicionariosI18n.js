import fs from 'node:fs';
import path from 'node:path';
import {
  CATALOGO_IDIOMAS_OFICIAIS_ARESTA,
  IDIOMAS_OFICIAIS_ARESTA,
} from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';

/** Código base do idioma canônico servido na raiz `/` do portal. */
export const CODIGO_IDIOMA_CANONICO = 'pt';

/** Os 8 idiomas oficiais servidos sob prefixo `/<codigo_base>/`. */
export const IDIOMAS_LOCALIZADOS_WEB = IDIOMAS_OFICIAIS_ARESTA.filter(
  (codigo) => codigo !== CODIGO_IDIOMA_CANONICO,
);

const MAPA_METADADOS_POR_CODIGO = new Map(
  CATALOGO_IDIOMAS_OFICIAIS_ARESTA.map((item) => [item.codigo_base, item]),
);
const CONJUNTO_LOCALIZADOS = new Set(IDIOMAS_LOCALIZADOS_WEB);
const REGEX_PLACEHOLDERS = /\{([a-zA-Z0-9_]+)\}/g;
const REGEX_ATRIBUTO_I18N = /\bdata-i18n(?:-html)?=["']([^"']+)["']/gi;
const REGEX_ATRIBUTO_I18N_ATTR = /\bdata-i18n-attr=["']([^"']+)["']/gi;

/**
 * Retorna os metadados canônicos de `aresta_api` para um código base de idioma.
 *
 * @param {string} codigoBase
 */
export function obterMetadadosIdioma(codigoBase) {
  return MAPA_METADADOS_POR_CODIGO.get(codigoBase) || null;
}

/**
 * Normaliza uma tag de idioma BCP 47 (ex.: `en-US`, `ja_JP`) para um dos 9 códigos oficiais.
 *
 * @param {string | null | undefined} tagIdioma
 * @returns {string | null}
 */
export function normalizarCodigoIdioma(tagIdioma) {
  if (!tagIdioma || typeof tagIdioma !== 'string') {
    return null;
  }
  const base = tagIdioma.trim().toLowerCase().split(/[-_]/)[0];
  return MAPA_METADADOS_POR_CODIGO.has(base) ? base : null;
}

/**
 * Extrai o código de idioma web a partir de um pathname (`/en/editor` -> `'en'`, `/editor` -> `'pt'`).
 *
 * @param {string | null | undefined} pathname
 * @returns {string}
 */
export function extrairIdiomaDoCaminho(pathname) {
  if (!pathname || typeof pathname !== 'string') {
    return CODIGO_IDIOMA_CANONICO;
  }
  const primeiroSegmento = pathname.replace(/^\/+/, '').split('/')[0].toLowerCase();
  return CONJUNTO_LOCALIZADOS.has(primeiroSegmento) ? primeiroSegmento : CODIGO_IDIOMA_CANONICO;
}

/**
 * Remove um eventual prefixo `/<lang>` localizado de um pathname, preservando `/` na raiz.
 *
 * @param {string | null | undefined} pathname
 * @returns {string}
 */
export function removerPrefixoIdioma(pathname) {
  if (!pathname || typeof pathname !== 'string') {
    return '/';
  }
  const normalizado = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const idioma = extrairIdiomaDoCaminho(normalizado);
  if (idioma === CODIGO_IDIOMA_CANONICO) {
    return normalizado;
  }
  const semPrefixo = normalizado.slice(idioma.length + 1);
  return semPrefixo || '/';
}

/**
 * Aplica (ou remove, para `pt`) o prefixo `/<lang>` de forma idempotente em uma rota web.
 *
 * @param {string} rota
 * @param {string} codigoIdioma
 * @returns {string}
 */
export function prefixarRotaComIdioma(rota, codigoIdioma) {
  const base = removerPrefixoIdioma(rota);
  if (codigoIdioma === CODIGO_IDIOMA_CANONICO) {
    return base;
  }
  if (base === '/') {
    return `/${codigoIdioma}/`;
  }
  return `/${codigoIdioma}${base}`;
}

/**
 * Carrega os 9 arquivos JSON de tradução da interface em `src/i18n/` sob filosofia Fail-Fast.
 *
 * @param {string} [diretorioI18n]
 * @returns {Record<string, Record<string, string>>}
 */
export function carregarDicionariosI18n(diretorioI18n = path.resolve('src/i18n')) {
  const dicionarios = {};
  for (const codigo of IDIOMAS_OFICIAIS_ARESTA) {
    const caminhoArquivo = path.join(diretorioI18n, `${codigo}.json`);
    if (!fs.existsSync(caminhoArquivo)) {
      throw new Error(`Dicionário i18n obrigatório ausente: ${caminhoArquivo}`);
    }
    dicionarios[codigo] = JSON.parse(fs.readFileSync(caminhoArquivo, 'utf-8'));
  }
  return dicionarios;
}

/**
 * Extrai todas as chaves referenciadas via `data-i18n`, `data-i18n-html` e `data-i18n-attr` em um HTML.
 *
 * @param {string} html
 * @returns {Set<string>}
 */
export function extrairChavesMarcadoresHtml(html) {
  const chaves = new Set();

  REGEX_ATRIBUTO_I18N.lastIndex = 0;
  let match;
  while ((match = REGEX_ATRIBUTO_I18N.exec(html)) !== null) {
    chaves.add(match[1].trim());
  }

  REGEX_ATRIBUTO_I18N_ATTR.lastIndex = 0;
  while ((match = REGEX_ATRIBUTO_I18N_ATTR.exec(html)) !== null) {
    for (const par of match[1].split(';')) {
      const separador = par.indexOf(':');
      chaves.add(par.slice(separador + 1).trim());
    }
  }

  return chaves;
}

function extrairPlaceholders(texto) {
  const encontrados = new Set();
  REGEX_PLACEHOLDERS.lastIndex = 0;
  let match;
  while ((match = REGEX_PLACEHOLDERS.exec(texto)) !== null) {
    encontrados.add(match[1]);
  }
  return Array.from(encontrados).sort().join(',');
}

/**
 * Audita paridade 1:1 de chaves, preenchimento e placeholders entre os 9 dicionários
 * e opcionalmente contra as chaves usadas nos templates HTML.
 *
 * @param {Record<string, Record<string, string>>} dicionarios
 * @param {Iterable<string> | null} [chavesUsadasHtml]
 * @returns {string[]}
 */
export function validarParidadeDicionarios(dicionarios, chavesUsadasHtml = null) {
  const erros = [];
  const basePt = dicionarios[CODIGO_IDIOMA_CANONICO];
  const chavesPt = Object.keys(basePt).sort();
  const conjuntoPt = new Set(chavesPt);

  for (const codigo of IDIOMAS_OFICIAIS_ARESTA) {
    const mapa = dicionarios[codigo];
    const chavesMapa = Object.keys(mapa).sort();

    for (const chave of chavesPt) {
      if (!(chave in mapa)) {
        erros.push(`${codigo}: chave ausente "${chave}"`);
        continue;
      }
      const valor = mapa[chave];
      if (typeof valor !== 'string' || valor.trim().length === 0) {
        erros.push(`${codigo}: valor vazio em "${chave}"`);
        continue;
      }
      if (extrairPlaceholders(valor) !== extrairPlaceholders(basePt[chave])) {
        erros.push(`${codigo}: placeholders divergentes em "${chave}"`);
      }
    }

    for (const chave of chavesMapa) {
      if (!conjuntoPt.has(chave)) {
        erros.push(`${codigo}: chave órfã "${chave}"`);
      }
    }
  }

  if (chavesUsadasHtml) {
    const usadas = new Set(chavesUsadasHtml);
    for (const chave of usadas) {
      if (!conjuntoPt.has(chave)) {
        erros.push(`HTML referencia chave ausente em pt.json: "${chave}"`);
      }
    }
    for (const chave of chavesPt) {
      if (!usadas.has(chave)) {
        erros.push(`pt.json possui chave não utilizada nos templates HTML: "${chave}"`);
      }
    }
  }

  return erros.sort();
}
