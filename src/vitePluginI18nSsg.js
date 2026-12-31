import fs from 'node:fs';
import path from 'node:path';
import {
  CODIGO_IDIOMA_CANONICO,
  IDIOMAS_LOCALIZADOS_WEB,
  carregarDicionariosI18n,
  extrairIdiomaDoCaminho,
  prefixarRotaComIdioma,
  removerPrefixoIdioma,
} from './dicionariosI18n.js';
import { PAGINAS_PUBLICAS_LOCALIZADAS, traduzirDocumentoHtml } from './tradutorHtmlSsg.js';

function normalizarArquivoRelativoDeRota(caminhoRota) {
  const semBarraInicial = caminhoRota.split(/[?#]/)[0].replace(/^\/+/, '');
  if (!semBarraInicial) {
    return 'index.html';
  }
  if (semBarraInicial.endsWith('/')) {
    return `${semBarraInicial}index.html`;
  }
  return semBarraInicial.endsWith('.html') ? semBarraInicial : `${semBarraInicial}.html`;
}

function resolverArquivoRelativoPublico(caminhoRota) {
  const candidato = normalizarArquivoRelativoDeRota(caminhoRota);
  if (PAGINAS_PUBLICAS_LOCALIZADAS.has(candidato)) {
    return candidato;
  }
  const subdiretorio = candidato.replace(/\.html$/, '/index.html');
  return PAGINAS_PUBLICAS_LOCALIZADAS.has(subdiretorio) ? subdiretorio : null;
}

function resolverTemplateParaUrlLocalizada(raiz, urlRequisicao) {
  const semPrefixo = removerPrefixoIdioma(urlRequisicao.split(/[?#]/)[0]);
  const arquivoRelativo = resolverArquivoRelativoPublico(semPrefixo);
  if (arquivoRelativo && fs.existsSync(path.join(raiz, arquivoRelativo))) {
    return arquivoRelativo;
  }
  return null;
}

/**
 * Plugin Vite de internacionalização estática (SSG) nos 9 idiomas oficiais do Aresta Climb.
 * Enriquece o HTML canônico `pt-BR` na raiz e emite as 8 variantes localizadas em `<lang>/`.
 *
 * @param {{ diretorioI18n?: string }} [opcoes]
 * @returns {object}
 */
export function pluginI18nSsg(opcoes = {}) {
  let raiz = process.cwd();
  let diretorioPublico = path.resolve('public');
  const diretorioI18n = opcoes.diretorioI18n || path.resolve('src/i18n');
  let dicionarios = null;
  const templatesPorArquivo = new Map();

  const obterDicionarios = () => {
    if (!dicionarios) {
      dicionarios = carregarDicionariosI18n(diretorioI18n);
    }
    return dicionarios;
  };

  return {
    name: 'plugin-aresta-i18n-ssg',
    enforce: 'post',
    configResolved(config) {
      raiz = config.root;
      diretorioPublico = config.publicDir;
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const rotaEfetiva = removerPrefixoIdioma(ctx.path);
        const arquivoRelativo = resolverArquivoRelativoPublico(rotaEfetiva);
        if (!arquivoRelativo) {
          return html;
        }

        const codigoIdioma = extrairIdiomaDoCaminho(ctx.originalUrl || ctx.path);
        if (codigoIdioma === CODIGO_IDIOMA_CANONICO) {
          templatesPorArquivo.set(arquivoRelativo, html);
        }

        return traduzirDocumentoHtml({
          html,
          arquivoRelativo,
          codigoIdioma,
          dicionarios: obterDicionarios(),
          diretorioPublico,
        });
      },
    },
    generateBundle() {
      const dic = obterDicionarios();
      for (const [arquivoRelativo, htmlBase] of templatesPorArquivo.entries()) {
        for (const codigoIdioma of IDIOMAS_LOCALIZADOS_WEB) {
          const htmlTraduzido = traduzirDocumentoHtml({
            html: htmlBase,
            arquivoRelativo,
            codigoIdioma,
            dicionarios: dic,
            diretorioPublico,
          });
          this.emitFile({
            type: 'asset',
            fileName: `${codigoIdioma}/${arquivoRelativo}`,
            source: htmlTraduzido,
          });
        }
      }
    },
    configureServer(servidor) {
      servidor.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || !req.url) {
          return next();
        }
        const codigoIdioma = extrairIdiomaDoCaminho(req.url);
        if (codigoIdioma === CODIGO_IDIOMA_CANONICO) {
          return next();
        }

        const arquivoRelativo = resolverTemplateParaUrlLocalizada(raiz, req.url);
        if (!arquivoRelativo) {
          return next();
        }

        const htmlBruto = fs.readFileSync(path.join(raiz, arquivoRelativo), 'utf-8');
        const rotaVirtual = prefixarRotaComIdioma(`/${arquivoRelativo}`, codigoIdioma);
        const htmlTransformado = await servidor.transformIndexHtml(rotaVirtual, htmlBruto, req.url);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(htmlTransformado);
      });
    },
  };
}
