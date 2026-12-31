import { describe, it, expect, beforeEach } from 'vitest';
import http from 'node:http';
import { carregarERenderizarMarkdown } from './renderizadorMarkdown.js';
import { criarFetchFake } from './fakes/fetchFake.js';

describe('renderizadorMarkdown.js — Carregamento e Renderização Real com Marked', () => {
  let container;

  beforeEach(() => {
    document.body.innerHTML = '<div id="content"></div>';
    container = document.getElementById('content');
  });

  it('busca o Markdown via servidor HTTP local usando fetch nativo e renderiza HTML real com marked', async () => {
    const servidor = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
      res.end('# Olá Escaladores\n\nTexto **em negrito**.');
    });
    await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
    const { port } = servidor.address();
    try {
      await carregarERenderizarMarkdown(`http://127.0.0.1:${port}/docs/teste.md`, container);
      expect(container.innerHTML).toContain('<h1>Olá Escaladores</h1>');
      expect(container.innerHTML).toContain('<strong>em negrito</strong>');
    } finally {
      await new Promise((resolve) => servidor.close(resolve));
    }
  });

  it('exibe mensagem de erro escapada contra XSS e reporta ao Sentry quando a resposta HTTP não é ok', async () => {
    const fetchFake = criarFetchFake({
      rotas: {
        '/docs/ausente.md': { status: 404, statusText: '<img src=x onerror=alert(1)>' },
        '/docs/xss.md': {
          status: 200,
          corpo: '# Aviso\n\n<script>alert(1)</script>\n\n[ruim](javascript:alert(2))',
        },
        'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 },
      },
    });

    await carregarERenderizarMarkdown('/docs/ausente.md', container, {
      fetchImpl: fetchFake.fetch,
      opcoesSentry: {
        dsn: 'https://pub@o1.ingest.sentry.io/99',
        fetchImpl: fetchFake.fetch,
      },
    });

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('Erro ao carregar o documento: <img src=x onerror=alert(1)>');
    expect(fetchFake.requisicoes).toHaveLength(2);
    expect(fetchFake.requisicoes[1].url).toContain('sentry.io');

    await carregarERenderizarMarkdown('/docs/xss.md', container, {
      fetchImpl: fetchFake.fetch,
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.innerHTML).not.toContain('href="javascript:');
  });

  it('exibe mensagem de erro de conexão e reporta ao Sentry quando fetch lança exceção', async () => {
    const fetchFake = criarFetchFake({
      rotas: {
        'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 },
      },
    });
    fetchFake.registrarErroRede('/docs/erro.md', new Error('Falha de rede'));

    await carregarERenderizarMarkdown('/docs/erro.md', container, {
      fetchImpl: fetchFake.fetch,
      opcoesSentry: {
        dsn: 'https://pub@o1.ingest.sentry.io/99',
        estaOnline: true,
        fetchImpl: fetchFake.fetch,
      },
    });

    expect(container.innerHTML).toContain('Erro de conexão ao tentar carregar o documento.');
    expect(fetchFake.requisicoes).toHaveLength(2);

    // Respeita mensagens traduzidas via data-msg-erro-http e data-msg-erro-conexao
    container.setAttribute('data-msg-erro-http', 'Document load error: {status}');
    container.setAttribute('data-msg-erro-conexao', 'Network error loading document.');
    fetchFake.registrarRota('/docs/falha-en.md', { status: 500, statusText: 'Server Error' });
    await carregarERenderizarMarkdown('/docs/falha-en.md', container, {
      fetchImpl: fetchFake.fetch,
      opcoesSentry: {
        dsn: 'https://pub@o1.ingest.sentry.io/99',
        estaOnline: true,
        fetchImpl: fetchFake.fetch,
      },
    });
    expect(container.textContent).toContain('Document load error: Server Error');

    fetchFake.registrarErroRede('/docs/offline-en.md', new Error('Offline'));
    await carregarERenderizarMarkdown('/docs/offline-en.md', container, {
      fetchImpl: fetchFake.fetch,
      opcoesSentry: {
        dsn: 'https://pub@o1.ingest.sentry.io/99',
        estaOnline: true,
        fetchImpl: fetchFake.fetch,
      },
    });
    expect(container.textContent).toContain('Network error loading document.');
  });
});
