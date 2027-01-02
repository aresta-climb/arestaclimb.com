import { describe, it, expect, beforeEach } from 'vitest';
import http from 'node:http';
import {
  extrairConfiguracaoDsnSentry,
  ehErroDeRedeOffline,
  ehExcecaoScriptExternoInjetado,
  extrairQuadrosPilhaNavegador,
  extrairImagensDebugMeta,
  resolverAmbientePorUrl,
  deveUsarDsnPadraoSentry,
  enviarExcecaoSentryWeb,
  inicializarMonitoramentoErrosSentry,
} from './telemetria.js';
import { criarFetchFake } from './fakes/fetchFake.js';

describe('telemetria.js — Monitoramento de Exceções Client-Side (Sentry Envelope)', () => {
  beforeEach(() => {
    delete window.__ARESTA_SENTRY_DSN__;
    delete window._sentryDebugIds;
    delete window._debugIds;
  });

  describe('extrairConfiguracaoDsnSentry', () => {
    it('retorna null para DSN vazio, nulo ou inválido e suporta DSN com prefixo de caminho', () => {
      expect(extrairConfiguracaoDsnSentry('')).toBeNull();
      expect(extrairConfiguracaoDsnSentry(null)).toBeNull();
      expect(extrairConfiguracaoDsnSentry('nao-e-url')).toBeNull();
      expect(extrairConfiguracaoDsnSentry('https://sentry.io/123')).toBeNull();
      expect(extrairConfiguracaoDsnSentry('https://chave@sentry.io/')).toBeNull();

      const comPrefixo = extrairConfiguracaoDsnSentry(
        'https://chavePub@sentry.interno.br/sub/7890',
      );
      expect(comPrefixo.urlEnvelope).toContain('/sub/api/7890/envelope/');
    });

    it('extrai urlEnvelope, idProjeto e chavePublica de um DSN válido', () => {
      const config = extrairConfiguracaoDsnSentry(
        'https://chavePub123@o456.ingest.us.sentry.io/7890',
      );
      expect(config).toEqual({
        chavePublica: 'chavePub123',
        idProjeto: '7890',
        urlEnvelope:
          'https://o456.ingest.us.sentry.io/api/7890/envelope/?sentry_key=chavePub123&sentry_version=7&sentry_client=aresta-web%2F1.0.0',
      });
    });
  });

  describe('ehErroDeRedeOffline', () => {
    it('retorna true quando offline com falha de rede e false quando online ou erro de lógica', () => {
      expect(ehErroDeRedeOffline(new TypeError('Failed to fetch'), false)).toBe(true);
      expect(ehErroDeRedeOffline('NetworkError when attempting to fetch resource', false)).toBe(true);
      expect(ehErroDeRedeOffline({ message: 'Load failed' }, false)).toBe(true);
      expect(ehErroDeRedeOffline({ toString: () => 'erro de rede' }, false)).toBe(true);

      expect(ehErroDeRedeOffline(new TypeError('Failed to fetch'))).toBe(false);
      expect(ehErroDeRedeOffline(new TypeError('Failed to fetch'), true)).toBe(false);
      expect(ehErroDeRedeOffline(new ReferenceError('x is not defined'), false)).toBe(false);
      expect(ehErroDeRedeOffline(null, false)).toBe(false);
    });
  });

  describe('extrairQuadrosPilhaNavegador', () => {
    it('retorna lista vazia para pilha vazia ou sem formato reconhecido', () => {
      expect(extrairQuadrosPilhaNavegador('')).toEqual([]);
      expect(extrairQuadrosPilhaNavegador(null)).toEqual([]);
      expect(extrairQuadrosPilhaNavegador('Linha sem formato de stack')).toEqual([]);
    });

    it('extrai quadros nos padrões V8/Chrome e Firefox/Safari', () => {
      const pilha = [
        'TypeError: Falha ao abrir modal',
        '    at abrirModal (https://arestaclimb.com/src/paginaInicial.js:42:15)',
        '    at https://arestaclimb.com/src/paginaInicial.js:88:5',
        'renderizarCroqui@https://arestaclimb.com/src/editor.js:120:9',
        '@https://arestaclimb.com/src/editor.js:200:3',
      ].join('\n');

      const quadros = extrairQuadrosPilhaNavegador(pilha);
      expect(quadros).toHaveLength(4);
      expect(quadros[3]).toEqual({
        function: 'abrirModal',
        filename: 'https://arestaclimb.com/src/paginaInicial.js',
        lineno: 42,
        colno: 15,
        in_app: true,
      });
      expect(quadros[2].function).toBe('<anonymous>');
      expect(quadros[1].function).toBe('renderizarCroqui');
      expect(quadros[0].function).toBe('<anonymous>');
    });
  });

  describe('extrairImagensDebugMeta', () => {
    it('retorna lista vazia sem mapas ou sem quadros', () => {
      const quadros = [{ filename: 'https://arestaclimb.com/assets/paginaInicial.js' }];
      expect(extrairImagensDebugMeta(quadros)).toEqual([]);
      expect(extrairImagensDebugMeta(quadros, {})).toEqual([]);
      expect(extrairImagensDebugMeta(quadros, null)).toEqual([]);
      expect(extrairImagensDebugMeta([], { _sentryDebugIds: {} })).toEqual([]);
      expect(extrairImagensDebugMeta(null, { _sentryDebugIds: {} })).toEqual([]);
    });

    it('mapeia pilhas V8 e Firefox, deduplica arquivos e ignora entradas inválidas', () => {
      const globalObj = {
        _sentryDebugIds: {
          LinhaInvalidaSemStack: 'uuid-invalido',
          'Error\n    at https://arestaclimb.com/assets/num.js:1:1': 12345,
          'Error\n    at https://arestaclimb.com/assets/vazio.js:1:1': '',
          'Error\n    at https://arestaclimb.com/assets/paginaInicial.js:1:1': 'uuid-v8',
          'editorInit@https://arestaclimb.com/assets/editor.js:2:5': 'uuid-fx',
        },
        _debugIds: 'nao-objeto',
      };

      const quadros = [
        null,
        { filename: '' },
        { filename: 'https://arestaclimb.com/assets/paginaInicial.js' },
        { filename: 'https://arestaclimb.com/assets/paginaInicial.js' },
        { filename: 'https://arestaclimb.com/assets/editor.js' },
        { filename: 'https://arestaclimb.com/assets/sem-id.js' },
      ];

      expect(extrairImagensDebugMeta(quadros, globalObj)).toEqual([
        {
          type: 'sourcemap',
          code_file: 'https://arestaclimb.com/assets/paginaInicial.js',
          debug_id: 'uuid-v8',
        },
        {
          type: 'sourcemap',
          code_file: 'https://arestaclimb.com/assets/editor.js',
          debug_id: 'uuid-fx',
        },
      ]);

      const globalAlternativo = {
        _debugIds: {
          'Error\n    at https://arestaclimb.com/assets/paginaInicial.js:1:1': 'uuid-alt',
        },
      };
      expect(
        extrairImagensDebugMeta(
          [{ filename: 'https://arestaclimb.com/assets/paginaInicial.js' }],
          globalAlternativo,
        ),
      ).toEqual([
        {
          type: 'sourcemap',
          code_file: 'https://arestaclimb.com/assets/paginaInicial.js',
          debug_id: 'uuid-alt',
        },
      ]);
    });
  });

  describe('enviarExcecaoSentryWeb', () => {
    it('opera em modo no-op quando DSN é vazio ou navegador está offline com erro de rede', async () => {
      const fetchFake = criarFetchFake();

      expect(
        await enviarExcecaoSentryWeb(new Error('Sem DSN'), {
          dsn: '',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(false);

      expect(
        await enviarExcecaoSentryWeb(new TypeError('Failed to fetch'), {
          dsn: 'https://pub123@o1.ingest.sentry.io/99',
          estaOnline: false,
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(false);

      expect(fetchFake.requisicoes).toEqual([]);
    });

    it('envia envelope completo para Error (com e sem name), string, objeto e Debug IDs', async () => {
      const fetchFake = criarFetchFake({
        rotas: {
          'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 },
        },
      });

      window._sentryDebugIds = {
        'Error\n    at https://arestaclimb.com/assets/paginaInicial.js:1:1': 'debug-uuid-456',
      };

      const erro = new TypeError('Cannot read properties of null');
      erro.stack =
        'TypeError: Cannot read properties of null\n    at iniciarVitrine (https://arestaclimb.com/assets/paginaInicial.js:79:12)';

      const enviado = await enviarExcecaoSentryWeb(erro, {
        dsn: 'https://pub123@o1.ingest.sentry.io/99',
        servico: 'aresta-web',
        ambiente: 'production',
        urlPagina: 'https://arestaclimb.com/editor',
        userAgent: 'Mozilla/5.0 Test',
        estaOnline: true,
        fetchImpl: fetchFake.fetch,
      });

      expect(enviado).toBe(true);
      const payload = JSON.parse(fetchFake.requisicoes[0].corpo.split('\n')[2]);
      expect(payload.tags.service).toBe('aresta-web');
      expect(payload.environment).toBe('production');
      expect(payload.request.url).toBe('https://arestaclimb.com/editor');
      expect(payload.request.headers).toEqual({ 'User-Agent': 'Mozilla/5.0 Test' });
      expect(payload.debug_meta.images[0].debug_id).toBe('debug-uuid-456');

      const erroSemNome = new Error('Falha genérica');
      erroSemNome.name = '';
      erroSemNome.stack = '';
      await enviarExcecaoSentryWeb(erroSemNome, {
        dsn: 'https://pub123@o1.ingest.sentry.io/99',
        userAgent: '',
        objetoGlobal: null,
        fetchImpl: fetchFake.fetch,
      });
      const payloadSemNome = JSON.parse(fetchFake.requisicoes[1].corpo.split('\n')[2]);
      expect(payloadSemNome.exception.values[0].type).toBe('Error');
      expect(payloadSemNome.request.headers).toEqual({});
      expect(payloadSemNome.debug_meta).toBeUndefined();

      await enviarExcecaoSentryWeb({ codigo: 500 }, {
        dsn: 'https://pub123@o1.ingest.sentry.io/99',
        fetchImpl: fetchFake.fetch,
      });
      const payloadObj = JSON.parse(fetchFake.requisicoes[2].corpo.split('\n')[2]);
      expect(payloadObj.exception.values[0].value).toBe('{"codigo":500}');

      await enviarExcecaoSentryWeb('Rejeição simples', {
        dsn: 'https://pub123@o1.ingest.sentry.io/99',
        fetchImpl: fetchFake.fetch,
      });
      const payloadStr = JSON.parse(fetchFake.requisicoes[3].corpo.split('\n')[2]);
      expect(payloadStr.exception.values[0].value).toBe('Rejeição simples');
    });

    it('bloqueia DSN padrão em modo de testes ou desenvolvimento local e usa DSN padrão apenas em production/preview', async () => {
      expect(deveUsarDsnPadraoSentry({ ambiente: 'production', modoExecucao: 'production' })).toBe(true);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'preview', modoExecucao: 'production' })).toBe(true);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'development', modoExecucao: 'production' })).toBe(false);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'development', modoExecucao: 'development' })).toBe(false);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'production', modoExecucao: 'test' })).toBe(false);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'preview', modoExecucao: 'test' })).toBe(false);
      expect(deveUsarDsnPadraoSentry({ ambiente: 'production' })).toBe(false);

      const fetchFake = criarFetchFake({
        rotas: {
          'https://o4511980548849664.ingest.us.sentry.io/*': { status: 200 },
        },
      });

      // Em modo de teste padrão (Vitest), nunca recorre ao DSN padrão real
      expect(
        await enviarExcecaoSentryWeb('Falha durante teste', {
          urlPagina: 'https://arestaclimb.com/',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(false);

      // Em desenvolvimento local (localhost), nunca recorre ao DSN padrão real
      expect(
        await enviarExcecaoSentryWeb('Falha em localhost', {
          urlPagina: 'http://localhost:5173/editor',
          modoExecucao: 'development',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(false);
      expect(fetchFake.requisicoes).toHaveLength(0);

      // Em preview fora de teste, recorre ao DSN padrão real
      expect(
        await enviarExcecaoSentryWeb('Falha em preview', {
          urlPagina: 'https://pr-42.arestaclimb-com.pages.dev/',
          modoExecucao: 'production',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(true);
      expect(fetchFake.requisicoes).toHaveLength(1);
      expect(JSON.parse(fetchFake.requisicoes[0].corpo.split('\n')[2]).environment).toBe('preview');

      // Em produção fora de teste, usa DSN padrão e retorna false se a rede falhar
      fetchFake.registrarErroRede('https://o4511980548849664.ingest.us.sentry.io/*', new Error('Off'));
      const ok = await enviarExcecaoSentryWeb('Falha com DSN padrão', {
        urlPagina: 'https://arestaclimb.com/',
        modoExecucao: 'production',
        fetchImpl: fetchFake.fetch,
      });
      expect(ok).toBe(false);
      expect(fetchFake.requisicoes).toHaveLength(2);

      // Opt-in explícito via __ARESTA_SENTRY_DSN__ funciona mesmo em localhost/test
      window.__ARESTA_SENTRY_DSN__ = 'https://optin@o1.ingest.sentry.io/88';
      fetchFake.registrarRota('https://o1.ingest.sentry.io/api/88/envelope/*', { status: 200 });
      expect(
        await enviarExcecaoSentryWeb('Falha com opt-in global', {
          urlPagina: 'http://localhost:5173/',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(true);
      expect(fetchFake.requisicoes).toHaveLength(3);
      delete window.__ARESTA_SENTRY_DSN__;

      // Opt-in explícito via VITE_SENTRY_DSN funciona mesmo em localhost/test
      const dsnEnvAnterior = import.meta.env.VITE_SENTRY_DSN;
      import.meta.env.VITE_SENTRY_DSN = 'https://envoptin@o1.ingest.sentry.io/89';
      fetchFake.registrarRota('https://o1.ingest.sentry.io/api/89/envelope/*', { status: 200 });
      try {
        expect(
          await enviarExcecaoSentryWeb('Falha com opt-in env', {
            urlPagina: 'http://localhost:5173/',
            fetchImpl: fetchFake.fetch,
          }),
        ).toBe(true);
        expect(fetchFake.requisicoes).toHaveLength(4);
      } finally {
        if (dsnEnvAnterior === undefined) {
          delete import.meta.env.VITE_SENTRY_DSN;
        } else {
          import.meta.env.VITE_SENTRY_DSN = dsnEnvAnterior;
        }
      }

      // Opt-in explícito via opcoes.dsn contra servidor HTTP local real em 127.0.0.1
      const envelopesRecebidos = [];
      const servidor = http.createServer((req, res) => {
        let corpo = '';
        req.on('data', (chunk) => { corpo += chunk; });
        req.on('end', () => {
          envelopesRecebidos.push({ url: req.url, corpo });
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end('{}');
        });
      });
      await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
      const { port } = servidor.address();
      try {
        const enviadoReal = await enviarExcecaoSentryWeb(new Error('Integração real'), {
          dsn: `http://pub@127.0.0.1:${port}/77`,
        });
        expect(enviadoReal).toBe(true);
        expect(envelopesRecebidos).toHaveLength(1);
        expect(envelopesRecebidos[0].url).toContain('/api/77/envelope/');
      } finally {
        await new Promise((resolve) => servidor.close(resolve));
      }
    });

    it('infere development, preview e production pela URL e descarta scripts injetados externos', async () => {
      expect(resolverAmbientePorUrl('http://localhost:5173/editor')).toBe('development');
      expect(resolverAmbientePorUrl('http://127.0.0.1:4173/')).toBe('development');
      expect(resolverAmbientePorUrl('http://[::1]:5173/')).toBe('development');
      expect(resolverAmbientePorUrl('http://devbox.local:5173/')).toBe('development');
      expect(resolverAmbientePorUrl('https://pr-42.arestaclimb-com.pages.dev/')).toBe('preview');
      expect(resolverAmbientePorUrl('https://arestaclimb.com/')).toBe('production');
      expect(resolverAmbientePorUrl('https://www.arestaclimb.com/contribuir')).toBe('production');
      expect(resolverAmbientePorUrl('')).toBe('production');
      expect(resolverAmbientePorUrl('url-invalida')).toBe('production');
      expect(ehExcecaoScriptExternoInjetado([])).toBe(false);
      expect(ehExcecaoScriptExternoInjetado(null)).toBe(false);

      const fetchFake = criarFetchFake({
        rotas: { 'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 } },
      });

      const erroInstagram = new Error('Java object is gone');
      erroInstagram.stack =
        'Error: Java object is gone\n    at send (iabjs://navigation_performance_logger:1:10)';
      expect(
        await enviarExcecaoSentryWeb(erroInstagram, {
          dsn: 'https://pub123@o1.ingest.sentry.io/99',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(false);
      expect(fetchFake.requisicoes).toHaveLength(0);

      const erroMisto = new Error('Falha real');
      erroMisto.stack =
        'Error: Falha real\n    at ext (chrome-extension://abc/x.js:1:1)\n    at app (https://arestaclimb.com/src/paginaInicial.js:10:2)';
      expect(
        await enviarExcecaoSentryWeb(erroMisto, {
          dsn: 'https://pub123@o1.ingest.sentry.io/99',
          urlPagina: 'https://pr-1.pages.dev/',
          fetchImpl: fetchFake.fetch,
        }),
      ).toBe(true);
      expect(JSON.parse(fetchFake.requisicoes[0].corpo.split('\n')[2]).environment).toBe('preview');
    });
  });

  describe('inicializarMonitoramentoErrosSentry', () => {
    it('registra ouvintes globais, captura error e unhandledrejection e evita duplicatas', async () => {
      const fetchFake = criarFetchFake({
        rotas: { 'https://o1.ingest.sentry.io/api/777/envelope/*': { status: 200 } },
      });
      window.__ARESTA_SENTRY_DSN__ = 'https://pub999@o1.ingest.sentry.io/777';

      const remover = inicializarMonitoramentoErrosSentry({
        servico: 'aresta-web',
        fetchImpl: fetchFake.fetch,
      });

      window.dispatchEvent(new ErrorEvent('error', { error: new Error('Exceção'), message: 'Exceção' }));
      window.dispatchEvent(new ErrorEvent('error', { message: 'Mensagem sem objeto' }));
      window.dispatchEvent(new ErrorEvent('error', { message: '' }));

      const eventoComReason = new CustomEvent('unhandledrejection');
      Object.defineProperty(eventoComReason, 'reason', { value: new Error('Promise rejeitada') });
      window.dispatchEvent(eventoComReason);
      window.dispatchEvent(new CustomEvent('unhandledrejection'));

      await new Promise((r) => setTimeout(r, 10));
      expect(fetchFake.requisicoes).toHaveLength(5);
      remover();

      const noop = inicializarMonitoramentoErrosSentry({ alvoGlobal: null });
      expect(() => noop()).not.toThrow();

      const registros = [];
      const alvoSimples = {
        addEventListener: (tipo, fn) => registros.push({ tipo, fn }),
        removeEventListener: (tipo, fn) => {
          const i = registros.findIndex((r) => r.tipo === tipo && r.fn === fn);
          if (i >= 0) registros.splice(i, 1);
        },
      };
      const r1 = inicializarMonitoramentoErrosSentry({ alvoGlobal: alvoSimples });
      const r2 = inicializarMonitoramentoErrosSentry({ alvoGlobal: alvoSimples });
      expect(registros).toHaveLength(2);
      r1();
      r2();
      expect(registros).toHaveLength(0);
    });
  });
});
