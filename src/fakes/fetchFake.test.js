import { describe, it, expect } from 'vitest';
import { criarFetchFake } from './fetchFake.js';

describe('fetchFake — Fake Determinístico de Fronteira HTTP', () => {
  it('retorna resposta registrada para URL exata e registra os metadados da requisição', async () => {
    const fetchFake = criarFetchFake({
      rotas: {
        '/docs/termos-de-uso.md': { corpo: '# Termos Oficiais' },
      },
    });

    const resposta = await fetchFake.fetch('/docs/termos-de-uso.md', {
      method: 'post',
      headers: { 'Content-Type': 'text/plain' },
      body: 'payload',
    });

    expect(resposta.ok).toBe(true);
    expect(resposta.status).toBe(200);
    expect(resposta.statusText).toBe('OK');
    expect(await resposta.text()).toBe('# Termos Oficiais');
    expect(fetchFake.requisicoes).toEqual([
      {
        url: '/docs/termos-de-uso.md',
        metodo: 'POST',
        cabecalhos: { 'Content-Type': 'text/plain' },
        corpo: 'payload',
      },
    ]);
  });

  it('suporta resposta JSON, status HTTP de erro e correspondência por prefixo com asterisco', async () => {
    const fetchFake = criarFetchFake();
    fetchFake.registrarRota('https://o1.ingest.sentry.io/api/*', {
      status: 202,
      statusText: 'Accepted',
      corpo: JSON.stringify({ id: 'evt-1' }),
      cabecalhos: { 'x-sentry-rate': 'ok' },
    });
    fetchFake.registrarRota('/docs/ausente.md', {
      status: 404,
      statusText: 'Not Found',
      corpo: 'Não encontrado',
    });

    const respSentry = await fetchFake.fetch('https://o1.ingest.sentry.io/api/99/envelope/');
    expect(respSentry.ok).toBe(true);
    expect(respSentry.status).toBe(202);
    expect(respSentry.headers.get('x-sentry-rate')).toBe('ok');
    expect(await respSentry.json()).toEqual({ id: 'evt-1' });

    const respAusente = await fetchFake.fetch('/docs/ausente.md');
    expect(respAusente.ok).toBe(false);
    expect(respAusente.status).toBe(404);
    expect(respAusente.statusText).toBe('Not Found');

    fetchFake.registrarRota('/erro-padrao', { status: 500 });
    const respErroPadrao = await fetchFake.fetch('/erro-padrao');
    expect(respErroPadrao.ok).toBe(false);
    expect(respErroPadrao.statusText).toBe('Erro');
    expect(await respErroPadrao.text()).toBe('');
  });

  it('suporta manipulador dinâmico por rota, erro determinístico de rede e limpeza de histórico', async () => {
    const fetchFake = criarFetchFake();
    fetchFake.registrarRota('/dinamico', (url) => ({
      status: 201,
      corpo: `eco:${url}`,
    }));
    fetchFake.registrarErroRede('/falha-rede', new TypeError('Failed to fetch'));
    fetchFake.registrarErroRede('/falha-texto', 'Sem conexão');

    const respDinamica = await fetchFake.fetch('/dinamico');
    expect(respDinamica.status).toBe(201);
    expect(await respDinamica.text()).toBe('eco:/dinamico');

    await expect(fetchFake.fetch('/falha-rede')).rejects.toThrow('Failed to fetch');
    await expect(fetchFake.fetch('/falha-texto')).rejects.toThrow('Sem conexão');

    expect(fetchFake.requisicoes).toHaveLength(3);
    fetchFake.limpar();
    expect(fetchFake.requisicoes).toEqual([]);
  });

  it('falha explicitamente (Fail-Fast) quando uma URL não registrada é requisitada', async () => {
    const fetchFake = criarFetchFake({
      rotas: { '/api/*': { status: 200 } },
    });

    await expect(fetchFake.fetch('/rota-desconhecida')).rejects.toThrow(
      'FetchFake: rota não registrada para GET /rota-desconhecida',
    );
  });
});
