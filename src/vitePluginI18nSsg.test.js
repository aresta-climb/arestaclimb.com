import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { IDIOMAS_OFICIAIS_ARESTA } from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';
import { pluginI18nSsg } from './vitePluginI18nSsg.js';

function criarAmbienteTempPlugin() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-plugin-i18n-'));
  const dirI18n = path.join(raiz, 'src', 'i18n');
  const dirPublic = path.join(raiz, 'public');
  fs.mkdirSync(dirI18n, { recursive: true });
  fs.mkdirSync(path.join(dirPublic, 'docs'), { recursive: true });

  for (const codigo of IDIOMAS_OFICIAIS_ARESTA) {
    fs.writeFileSync(
      path.join(dirI18n, `${codigo}.json`),
      JSON.stringify({
        'meta.titulo': `${codigo}:Titulo`,
        'seletor.aria_rotulo': `${codigo}:Idioma`,
        'seletor.lista_aria': `${codigo}:Lista`,
        'banner.mensagem': `${codigo}:Msg`,
        'banner.acao': `${codigo}:Acao`,
        'banner.dispensar_aria': `${codigo}:Fechar`,
        'banner.regiao_aria': `${codigo}:Sugestao`,
      }),
      'utf-8',
    );
  }

  const indexHtml = [
    '<!doctype html><html lang="pt-BR"><head>',
    '<title data-i18n="meta.titulo">PT</title>',
    '<link rel="canonical" href="https://arestaclimb.com/">',
    '</head><body>',
    '<header><div class="nav-actions"><button id="themeToggle">◐</button></div></header>',
    '<main><a href="/editor">Editor</a></main>',
    '</body></html>',
  ].join('\n');

  const downloadHtml =
    '<!doctype html><html lang="pt-BR"><head><meta name="robots" content="noindex, nofollow"></head><body><header><div class="nav-actions"></div></header></body></html>';

  fs.writeFileSync(path.join(raiz, 'index.html'), indexHtml, 'utf-8');
  fs.writeFileSync(path.join(raiz, 'download.html'), downloadHtml, 'utf-8');
  fs.mkdirSync(path.join(raiz, 'editor', 'beta'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'editor', 'beta', 'index.html'), indexHtml, 'utf-8');

  return { raiz, dirI18n, dirPublic, indexHtml, downloadHtml };
}

describe('vitePluginI18nSsg — Plugin Vite de SSG em 9 Idiomas', () => {
  it('enriquece pt-BR no transformIndexHtml e emite as 8 variantes localizadas no generateBundle ignorando download.html', () => {
    const { raiz, dirI18n, dirPublic, indexHtml, downloadHtml } = criarAmbienteTempPlugin();
    try {
      const plugin = pluginI18nSsg({ diretorioI18n: dirI18n });
      plugin.configResolved({ root: raiz, publicDir: dirPublic });

      const ptSaida = plugin.transformIndexHtml.handler(indexHtml, { path: '/index.html' });
      expect(ptSaida).toContain('lang="pt-BR"');
      expect(ptSaida).toContain('id="banner-sugestao-idioma"');
      expect(ptSaida).not.toContain('data-i18n');

      const downloadSaida = plugin.transformIndexHtml.handler(downloadHtml, {
        path: '/download.html',
      });
      expect(downloadSaida).toBe(downloadHtml);

      const emitidos = [];
      plugin.generateBundle.call({
        emitFile(ativo) {
          emitidos.push(ativo);
        },
      });

      expect(emitidos).toHaveLength(8);
      const nomes = emitidos.map((a) => a.fileName).sort();
      expect(nomes).toEqual([
        'ar/index.html',
        'de/index.html',
        'en/index.html',
        'es/index.html',
        'fr/index.html',
        'it/index.html',
        'ja/index.html',
        'nl/index.html',
      ]);
      const arAsset = emitidos.find((a) => a.fileName === 'ar/index.html');
      expect(arAsset.source).toContain('dir="rtl"');
      expect(arAsset.source).toContain('<title>ar:Titulo</title>');
      expect(arAsset.source).toContain('href="/ar/editor"');

      // Instância padrão lê src/i18n reais do repositório
      const pluginPadrao = pluginI18nSsg();
      expect(pluginPadrao.name).toBe('plugin-aresta-i18n-ssg');
      const indexReal = fs.readFileSync(path.resolve('index.html'), 'utf-8');
      expect(pluginPadrao.transformIndexHtml.handler(indexReal, { path: '/' })).toContain(
        'lang="pt-BR"',
      );
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }
  });

  it('atende rotas localizadas /<lang>/... em vite dev e passa adiante rotas não localizadas ou inexistentes', async () => {
    const { raiz, dirI18n, dirPublic } = criarAmbienteTempPlugin();
    try {
      const plugin = pluginI18nSsg({ diretorioI18n: dirI18n });
      plugin.configResolved({ root: raiz, publicDir: dirPublic });

      const middlewares = [];
      plugin.configureServer({
        middlewares: { use: (fn) => middlewares.push(fn) },
        transformIndexHtml: async (url, html) =>
          plugin.transformIndexHtml.handler(html, { path: '/index.html', originalUrl: url }),
      });

      const mw = middlewares[0];
      const criarResp = () => {
        const cabecalhos = {};
        let corpo = null;
        return {
          res: {
            statusCode: 0,
            setHeader(k, v) {
              cabecalhos[k] = v;
            },
            end(c) {
              corpo = c;
            },
          },
          cabecalhos,
          obterCorpo: () => corpo,
        };
      };

      // Rota localizada válida (/en/)
      const rEn = criarResp();
      let chamouNextEn = false;
      await mw({ method: 'GET', url: '/en/' }, rEn.res, () => {
        chamouNextEn = true;
      });
      expect(chamouNextEn).toBe(false);
      expect(rEn.res.statusCode).toBe(200);
      expect(rEn.obterCorpo()).toContain('<title>en:Titulo</title>');

      // Subdiretório localizado válido (/ja/editor/beta e /ja/editor/beta/)
      const rBetaSemBarra = criarResp();
      await mw({ method: 'GET', url: '/ja/editor/beta' }, rBetaSemBarra.res, () => {});
      expect(rBetaSemBarra.res.statusCode).toBe(200);
      expect(rBetaSemBarra.obterCorpo()).toContain('lang="ja"');

      const rBeta = criarResp();
      await mw({ method: 'GET', url: '/ja/editor/beta/' }, rBeta.res, () => {});
      expect(rBeta.res.statusCode).toBe(200);
      expect(rBeta.obterCorpo()).toContain('lang="ja"');

      // Integração real em dev entre plugin404 e pluginI18nSsg em /rota-inexistente e /en/rota-inexistente
      const { plugin404 } = await import('./vitePlugin404.js');
      const html404Base =
        '<!doctype html><html lang="pt-BR"><head><meta name="robots" content="noindex, nofollow"><title data-i18n="meta.titulo">404</title></head><body><header><div class="topbar-actions"><button id="themeToggle">◐</button></div></header></body></html>';
      fs.writeFileSync(path.join(raiz, '404.html'), html404Base, 'utf-8');
      const mws404 = [];
      const p404 = plugin404(raiz);
      p404.configureServer({
        middlewares: { use: (fn) => mws404.push(fn) },
        transformIndexHtml: async (url, html, originalUrl) =>
          plugin.transformIndexHtml.handler(html, { path: url, originalUrl }),
      })();

      const r404Pt = criarResp();
      await mws404[1]({ method: 'GET', url: '/rota-inexistente', headers: { accept: 'text/html' } }, r404Pt.res, () => {});
      expect(r404Pt.res.statusCode).toBe(404);
      expect(r404Pt.obterCorpo()).toContain('lang="pt-BR"');
      expect(r404Pt.obterCorpo()).toContain('class="seletor-idioma"');
      expect(r404Pt.obterCorpo()).not.toContain('data-i18n');

      const r404En = criarResp();
      await mws404[1]({ method: 'GET', url: '/en/rota-inexistente', headers: { accept: 'text/html' } }, r404En.res, () => {});
      expect(r404En.res.statusCode).toBe(404);
      expect(r404En.obterCorpo()).toContain('lang="en"');
      expect(r404En.obterCorpo()).toContain('<title>en:Titulo</title>');
      expect(r404En.obterCorpo()).toContain('class="seletor-idioma"');
      expect(r404En.obterCorpo()).not.toContain('data-i18n');

      // Rota não localizada (/), POST ou página inexistente (/en/fantasma) delegam a next()
      for (const req of [
        { method: 'GET', url: '/' },
        { method: 'POST', url: '/en/' },
        { method: 'GET', url: '/en/fantasma' },
        { method: 'GET', url: '/en/download' },
        { method: 'GET', url: '' },
      ]) {
        let passou = false;
        await mw(req, criarResp().res, () => {
          passou = true;
        });
        expect(passou).toBe(true);
      }
    } finally {
      fs.rmSync(raiz, { recursive: true, force: true });
    }
  });
});
