import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { extrairCabecalhosGlobais } from '../src/validadorSegurancaWeb.js';
import { CODIGO_IDIOMA_CANONICO, extrairIdiomaDoCaminho } from '../src/dicionariosI18n.js';

const MIME_POR_EXTENSAO = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

function resolverArquivo(diretorioDist, pathname) {
  const limpo = decodeURIComponent(pathname).replace(/^\/+/, '').replace(/\/+$/, '');
  const candidatos = limpo
    ? [limpo, `${limpo}.html`, path.join(limpo, 'index.html')]
    : ['index.html'];

  for (const rel of candidatos) {
    const absoluto = path.resolve(diretorioDist, rel);
    if (!absoluto.startsWith(path.resolve(diretorioDist))) {
      continue;
    }
    if (fs.existsSync(absoluto) && fs.statSync(absoluto).isFile()) {
      return { arquivo: absoluto, status: 200 };
    }
  }

  const idioma = extrairIdiomaDoCaminho(pathname);
  if (idioma !== CODIGO_IDIOMA_CANONICO) {
    const erroLocalizado = path.join(diretorioDist, idioma, '404.html');
    if (fs.existsSync(erroLocalizado) && fs.statSync(erroLocalizado).isFile()) {
      return { arquivo: erroLocalizado, status: 404 };
    }
  }

  return { arquivo: path.join(diretorioDist, '404.html'), status: 404 };
}

/**
 * Sobe um servidor HTTP estático sobre `dist/` aplicando exatamente os cabeçalhos
 * de segurança de `dist/_headers` (incluindo a CSP com hashes SHA-256).
 *
 * @param {string} [diretorioDist]
 * @param {number} [porta]
 * @returns {Promise<{ servidor: http.Server, urlBase: string }>}
 */
export async function iniciarServidorDistCsp(
  diretorioDist = path.resolve('dist'),
  porta = 0,
) {
  const headersTexto = fs.readFileSync(path.join(diretorioDist, '_headers'), 'utf-8');
  const cabecalhosGlobais = extrairCabecalhosGlobais(headersTexto);

  // Remove apenas `upgrade-insecure-requests` sobre http://127.0.0.1 local
  const cabecalhosHttp = {};
  for (const [chave, valor] of Object.entries(cabecalhosGlobais)) {
    cabecalhosHttp[chave] =
      chave === 'content-security-policy'
        ? valor.replace(/;\s*upgrade-insecure-requests\b/i, '')
        : valor;
  }

  const servidor = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const { arquivo, status } = resolverArquivo(diretorioDist, url.pathname);
    const ext = path.extname(arquivo).toLowerCase();
    const contentType = MIME_POR_EXTENSAO[ext] || 'application/octet-stream';

    res.writeHead(status, {
      ...cabecalhosHttp,
      'Content-Type': contentType,
    });
    fs.createReadStream(arquivo).pipe(res);
  });

  await new Promise((resolve) => servidor.listen(porta, '127.0.0.1', resolve));
  const endereco = servidor.address();
  return {
    servidor,
    urlBase: `http://127.0.0.1:${endereco.port}`,
  };
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  const porta = Number(process.env.PORT || 4173);
  const { urlBase } = await iniciarServidorDistCsp(path.resolve('dist'), porta);
  console.log(`Servidor dist+CSP ativo em ${urlBase}`);
}
