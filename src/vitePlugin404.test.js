import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  plugin404,
  existeArquivoOuRota,
  normalizarRotaSubdiretorio,
} from './vitePlugin404.js';

function criarProjetoTemporario(arquivos) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-p404-'));
  for (const [relativo, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(raiz, relativo);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, conteudo, 'utf-8');
  }
  return raiz;
}

function criarRespostaHttpEmMemoria(headersSent = false) {
  const cabecalhos = {};
  let corpo = null;
  return {
    res: {
      headersSent,
      statusCode: 200,
      setHeader(chave, valor) {
        cabecalhos[chave] = valor;
      },
      end(conteudo) {
        corpo = conteudo;
      },
    },
    cabecalhos,
    obterCorpo: () => corpo,
  };
}

describe('vitePlugin404 — Tratamento de 404 com Filesystem Real (Zero Spies)', () => {
  it('identifica arquivos, rotas HTML limpas, subdiretórios, pasta public e recursos internos do Vite', () => {
    const raiz = criarProjetoTemporario({
      'index.html': '<html>Inicio</html>',
      'favicon.ico': 'ico',
      'termos-de-uso.html': '<html>Termos</html>',
      'editor/beta/index.html': '<html>Beta</html>',
      'public/docs/termos-de-uso.md': '# Termos',
      'dist/index.html': '<html>Dist Inicio</html>',
      'dist/editor/beta/index.html': '<html>Dist Beta</html>',
    });
    try {
      expect(existeArquivoOuRota(raiz, '/')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/', true)).toBe(true);
      expect(existeArquivoOuRota(raiz, '/@vite/client')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/__vite_ping')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/node_modules/vite/index.js')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/@vite/client', true)).toBe(false);
      expect(existeArquivoOuRota(raiz, '/favicon.ico')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/termos-de-uso')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/editor/beta')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/en/')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/en/termos-de-uso')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/ar/editor/beta')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/docs/termos-de-uso.md')).toBe(true);
      expect(existeArquivoOuRota(raiz, '/docs/termos-de-uso.md', true)).toBe(false);
      expect(existeArquivoOuRota(raiz, '/rota-inexistente')).toBe(false);
      expect(existeArquivoOuRota(raiz, '/en/rota-inexistente')).toBe(false);
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }

    const raizVazia = criarProjetoTemporario({});
    try {
      expect(existeArquivoOuRota(raizVazia, '/')).toBe(false);
    } finally {
      fs.rmSync(raizVazia, { recursive: true, force: true });
    }
  });

  it('normaliza subdiretórios com index.html preservando query string em dev e preview', () => {
    const raiz = criarProjetoTemporario({
      'editor/beta/index.html': '<html>Beta</html>',
      'dist/editor/beta/index.html': '<html>Dist Beta</html>',
    });
    try {
      expect(normalizarRotaSubdiretorio(raiz, '/editor/beta')).toBe('/editor/beta/');
      expect(normalizarRotaSubdiretorio(raiz, '/editor/beta?origem=instalador')).toBe(
        '/editor/beta/?origem=instalador',
      );
      expect(normalizarRotaSubdiretorio(raiz, '/editor/beta/')).toBe('/editor/beta/');
      expect(normalizarRotaSubdiretorio(raiz, '/src/tema.js')).toBe('/src/tema.js');
      expect(normalizarRotaSubdiretorio(raiz, '/editor/desconhecido')).toBe('/editor/desconhecido');
      expect(normalizarRotaSubdiretorio(raiz, '/editor/beta', true)).toBe('/editor/beta/');
      expect(normalizarRotaSubdiretorio(raiz, '/en/editor/beta')).toBe('/en/editor/beta/');
      expect(normalizarRotaSubdiretorio(raiz, '/en')).toBe('/en/');
      expect(normalizarRotaSubdiretorio(raiz, '')).toBe('');
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }
  });

  it('intercepta rotas inexistentes no servidor dev, normaliza subdiretórios e propaga falhas', async () => {
    expect(plugin404().name).toBe('plugin-aresta-404');

    const raiz = criarProjetoTemporario({
      'index.html': '<html>Inicio</html>',
      '404.html': '<html>404 Original</html>',
      'editor/beta/index.html': '<html>Beta</html>',
    });
    try {
      const middlewares = [];
      const plugin = plugin404(raiz);
      const posInit = plugin.configureServer({
        middlewares: { use: (fn) => middlewares.push(fn) },
        transformIndexHtml: async (_url, html) => html.replace('Original', 'Transformado'),
      });
      posInit();

      const [pre, pos] = middlewares;

      let chamadasNext = 0;
      const reqSub = { method: 'GET', url: '/editor/beta' };
      pre(reqSub, {}, () => { chamadasNext += 1; });
      expect(reqSub.url).toBe('/editor/beta/');
      expect(chamadasNext).toBe(1);

      const reqPost = { method: 'POST', url: '/editor/beta' };
      pre(reqPost, {}, () => { chamadasNext += 1; });
      expect(reqPost.url).toBe('/editor/beta');

      const respValida = criarRespostaHttpEmMemoria();
      let passouValida = false;
      await pos({ method: 'GET', url: '/', headers: { accept: 'text/html' } }, respValida.res, () => {
        passouValida = true;
      });
      expect(passouValida).toBe(true);
      expect(respValida.obterCorpo()).toBeNull();

      const resp404 = criarRespostaHttpEmMemoria();
      let chamouNext404 = false;
      await pos({ method: 'GET', url: '/caca', headers: { accept: 'text/html' } }, resp404.res, () => {
        chamouNext404 = true;
      });
      expect(resp404.res.statusCode).toBe(404);
      expect(resp404.cabecalhos['Content-Type']).toBe('text/html; charset=utf-8');
      expect(resp404.obterCorpo()).toBe('<html>404 Transformado</html>');
      expect(chamouNext404).toBe(false);

      // Ignora headersSent, POST e assets não-HTML
      for (const caso of [
        { req: { method: 'GET', url: '/caca', headers: { accept: 'text/html' } }, sent: true },
        { req: { method: 'POST', url: '/caca', headers: { accept: 'text/html' } }, sent: false },
        { req: { method: 'GET', url: '/app.js', headers: { accept: '*/*' } }, sent: false },
        { req: { method: 'GET', url: '', headers: {} }, sent: false },
      ]) {
        const resp = criarRespostaHttpEmMemoria(caso.sent);
        let chamou = false;
        await pos(caso.req, resp.res, () => { chamou = true; });
        expect(chamou).toBe(true);
      }

      // Sem transformIndexHtml e com erro real ao ler 404.html (404.html transformado em diretório)
      const mwSemTransform = [];
      const pluginSemT = plugin404(raiz);
      pluginSemT.configureServer({ middlewares: { use: (fn) => mwSemTransform.push(fn) } })();
      const respBruta = criarRespostaHttpEmMemoria();
      await mwSemTransform[1]({ method: 'GET', url: '/x', headers: {} }, respBruta.res, () => {});
      expect(respBruta.obterCorpo()).toBe('<html>404 Original</html>');

      fs.rmSync(path.join(raiz, '404.html'));
      let passouSem404 = false;
      await mwSemTransform[1]({ method: 'GET', url: '/x', headers: {} }, criarRespostaHttpEmMemoria().res, () => {
        passouSem404 = true;
      });
      expect(passouSem404).toBe(true);

      // Erro real de leitura (diretório no lugar de 404.html)
      fs.mkdirSync(path.join(raiz, '404.html'));
      let erroCapturado = null;
      await mwSemTransform[1]({ method: 'GET', url: '/x', headers: {} }, criarRespostaHttpEmMemoria().res, (err) => {
        erroCapturado = err;
      });
      expect(erroCapturado).toBeInstanceOf(Error);
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }
  });

  it('intercepta rotas inexistentes no servidor preview servindo dist/404.html e propagando falhas', () => {
    const raiz = criarProjetoTemporario({
      'dist/index.html': '<html>Dist Inicio</html>',
      'dist/404.html': '<html>Preview 404</html>',
      'dist/en/404.html': '<html>Preview 404 EN</html>',
      'dist/editor/beta/index.html': '<html>Dist Beta</html>',
    });
    try {
      const middlewares = [];
      const plugin = plugin404(raiz);
      plugin.configurePreviewServer({ middlewares: { use: (fn) => middlewares.push(fn) } })();
      const [pre, pos] = middlewares;

      const reqSub = { method: 'GET', url: '/editor/beta' };
      pre(reqSub, {}, () => {});
      expect(reqSub.url).toBe('/editor/beta/');

      const reqPost = { method: 'POST', url: '/editor/beta' };
      pre(reqPost, {}, () => {});
      expect(reqPost.url).toBe('/editor/beta');

      const respValida = criarRespostaHttpEmMemoria();
      let passou = false;
      pos({ method: 'GET', url: '/', headers: { accept: 'text/html' } }, respValida.res, () => {
        passou = true;
      });
      expect(passou).toBe(true);

      const respAsset = criarRespostaHttpEmMemoria();
      let passouAsset = false;
      pos({ method: 'GET', url: '/style.css', headers: { accept: 'text/css' } }, respAsset.res, () => {
        passouAsset = true;
      });
      expect(passouAsset).toBe(true);

      const resp404 = criarRespostaHttpEmMemoria();
      pos({ method: 'GET', url: '/inexistente', headers: { accept: 'text/html' } }, resp404.res, () => {});
      expect(resp404.res.statusCode).toBe(404);
      expect(resp404.cabecalhos['Content-Type']).toBe('text/html; charset=utf-8');
      expect(resp404.obterCorpo()).toBe('<html>Preview 404</html>');

      const resp404En = criarRespostaHttpEmMemoria();
      pos({ method: 'GET', url: '/en/inexistente', headers: { accept: 'text/html' } }, resp404En.res, () => {});
      expect(resp404En.res.statusCode).toBe(404);
      expect(resp404En.obterCorpo()).toBe('<html>Preview 404 EN</html>');

      // Idioma sem dist/<lang>/404.html recorre ao dist/404.html raiz
      const resp404Ja = criarRespostaHttpEmMemoria();
      pos({ method: 'GET', url: '/ja/inexistente', headers: { accept: 'text/html' } }, resp404Ja.res, () => {});
      expect(resp404Ja.res.statusCode).toBe(404);
      expect(resp404Ja.obterCorpo()).toBe('<html>Preview 404</html>');

      const respVazio = criarRespostaHttpEmMemoria();
      let passouVazio = false;
      pos({ method: 'GET', url: '', headers: {} }, respVazio.res, () => { passouVazio = true; });
      expect(passouVazio).toBe(true);

      fs.rmSync(path.join(raiz, 'dist', '404.html'));
      let passouSem404 = false;
      pos({ method: 'GET', url: '/inexistente', headers: {} }, criarRespostaHttpEmMemoria().res, () => {
        passouSem404 = true;
      });
      expect(passouSem404).toBe(true);

      fs.mkdirSync(path.join(raiz, 'dist', '404.html'));
      let erroCapturado = null;
      pos({ method: 'GET', url: '/inexistente', headers: {} }, criarRespostaHttpEmMemoria().res, (err) => {
        erroCapturado = err;
      });
      expect(erroCapturado).toBeInstanceOf(Error);
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }
  });
});
