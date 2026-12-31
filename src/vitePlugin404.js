import fs from 'node:fs';
import path from 'node:path';
import {
  CODIGO_IDIOMA_CANONICO,
  extrairIdiomaDoCaminho,
  prefixarRotaComIdioma,
  removerPrefixoIdioma,
} from './dicionariosI18n.js';

function ehArquivoRegular(caminho) {
  return fs.existsSync(caminho) && fs.statSync(caminho).isFile();
}

/**
 * Verifica se a URL requisitada corresponde a um arquivo estático real,
 * uma página HTML MPA mapeada (inclusive sob prefixo `/<lang>/` em dev),
 * um arquivo na pasta public ou recurso interno do Vite.
 *
 * @param {string} raiz
 * @param {string} urlRequisicao
 * @param {boolean} [ehPreview=false]
 * @returns {boolean}
 */
export function existeArquivoOuRota(raiz, urlRequisicao, ehPreview = false) {
  const pastaBase = ehPreview ? path.resolve(raiz, 'dist') : raiz;
  const pathnameBruto = decodeURI(new URL(urlRequisicao, 'http://localhost').pathname);
  const pathname = ehPreview ? pathnameBruto : removerPrefixoIdioma(pathnameBruto);

  if (
    !ehPreview &&
    (pathname.startsWith('/@') || pathname.startsWith('/__') || pathname.startsWith('/node_modules'))
  ) {
    return true;
  }

  if (pathname === '/') {
    return fs.existsSync(path.resolve(pastaBase, 'index.html'));
  }

  const caminhoRelativo = pathname.replace(/^\/+/, '');
  if (ehArquivoRegular(path.resolve(pastaBase, caminhoRelativo))) {
    return true;
  }
  if (ehArquivoRegular(path.resolve(pastaBase, `${caminhoRelativo}.html`))) {
    return true;
  }
  if (ehArquivoRegular(path.resolve(pastaBase, caminhoRelativo, 'index.html'))) {
    return true;
  }

  if (!ehPreview && fs.existsSync(path.resolve(raiz, 'public', caminhoRelativo))) {
    return true;
  }

  return false;
}

/**
 * Normaliza URLs de subdiretórios que possuem index.html (inclusive `/<lang>` e `/<lang>/editor/beta`)
 * mas foram requisitadas sem barra final.
 *
 * @param {string} raiz
 * @param {string} urlRequisicao
 * @param {boolean} [ehPreview=false]
 * @returns {string}
 */
export function normalizarRotaSubdiretorio(raiz, urlRequisicao, ehPreview = false) {
  const urlObj = new URL(urlRequisicao || '/', 'http://localhost');
  const pathname = decodeURI(urlObj.pathname);

  if (!pathname.endsWith('/') && !path.extname(pathname)) {
    const pastaBase = ehPreview ? path.resolve(raiz, 'dist') : raiz;
    const idioma = extrairIdiomaDoCaminho(pathname);
    if (!ehPreview && idioma !== CODIGO_IDIOMA_CANONICO && pathname === `/${idioma}`) {
      return `${pathname}/${urlObj.search}`;
    }
    const caminhoBase = ehPreview ? pathname : removerPrefixoIdioma(pathname);
    const caminhoRelativo = caminhoBase.replace(/^\/+/, '');
    if (ehArquivoRegular(path.resolve(pastaBase, caminhoRelativo, 'index.html'))) {
      return `${pathname}/${urlObj.search}`;
    }
  }

  return urlRequisicao;
}

function deveInterceptar404(req, res) {
  if (req.method !== 'GET' || res.headersSent) {
    return false;
  }
  const cabecalhoAccept = req.headers['accept'] || '';
  const extensao = path.extname(req.url || '');
  return cabecalhoAccept.includes('text/html') || !extensao;
}

function resolverCaminho404Preview(raiz, urlAtual) {
  const idioma = extrairIdiomaDoCaminho(urlAtual);
  if (idioma !== CODIGO_IDIOMA_CANONICO) {
    const localizado = path.resolve(raiz, 'dist', idioma, '404.html');
    if (fs.existsSync(localizado)) {
      return localizado;
    }
  }
  return path.resolve(raiz, 'dist', '404.html');
}

/**
 * Plugin do Vite para tratamento e interceptação de 404 em ambiente de desenvolvimento e preview.
 *
 * @param {string} [raiz=process.cwd()]
 */
export function plugin404(raiz = process.cwd()) {
  return {
    name: 'plugin-aresta-404',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.method === 'GET' && req.url) {
          req.url = normalizarRotaSubdiretorio(raiz, req.url, false);
        }
        next();
      });

      return () => {
        server.middlewares.use(async (req, res, next) => {
          if (deveInterceptar404(req, res)) {
            const urlAtual = req.url || '';
            if (existeArquivoOuRota(raiz, urlAtual, false)) {
              return next();
            }

            try {
              const caminho404 = path.resolve(raiz, '404.html');
              if (fs.existsSync(caminho404)) {
                const conteudoHtml = fs.readFileSync(caminho404, 'utf-8');
                const rota404Virtual = prefixarRotaComIdioma(
                  '/404.html',
                  extrairIdiomaDoCaminho(urlAtual),
                );
                const transformado = server.transformIndexHtml
                  ? await server.transformIndexHtml(rota404Virtual, conteudoHtml, urlAtual)
                  : conteudoHtml;

                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(transformado);
                return;
              }
            } catch (erro) {
              return next(erro);
            }
          }
          next();
        });
      };
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.method === 'GET' && req.url) {
          req.url = normalizarRotaSubdiretorio(raiz, req.url, true);
        }
        next();
      });

      return () => {
        server.middlewares.use((req, res, next) => {
          if (deveInterceptar404(req, res)) {
            const urlAtual = req.url || '';
            if (existeArquivoOuRota(raiz, urlAtual, true)) {
              return next();
            }

            try {
              const caminho404Dist = resolverCaminho404Preview(raiz, urlAtual);
              if (fs.existsSync(caminho404Dist)) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(fs.readFileSync(caminho404Dist, 'utf-8'));
                return;
              }
            } catch (erro) {
              return next(erro);
            }
          }
          next();
        });
      };
    },
  };
}
