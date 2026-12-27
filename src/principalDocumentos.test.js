import { describe, it, expect, beforeEach } from 'vitest';
import {
  inicializarDocumento,
  iniciarPrincipalDocumentos,
} from './principalDocumentos.js';
import { criarFetchFake } from './fakes/fetchFake.js';
import { criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';

describe('principalDocumentos.js — Inicialização e Carregamento de Documentos Markdown', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('carrega e renderiza Markdown via FetchFake quando ainda não está pré-renderizado', async () => {
    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;
    const fetchFake = criarFetchFake({
      rotas: { '/docs/termos-de-uso.md': { corpo: '# Documento Carregado\n\nConteúdo real.' } },
    });

    await inicializarDocumento(document, { fetchImpl: fetchFake.fetch });

    expect(fetchFake.requisicoes).toHaveLength(1);
    expect(fetchFake.requisicoes[0].url).toBe('/docs/termos-de-uso.md');
    expect(document.getElementById('markdown-container').innerHTML).toContain(
      '<h1>Documento Carregado</h1>',
    );
  });

  it('pula fetch quando HTML já veio pré-renderizado ou quando data-doc/elementos estão ausentes', async () => {
    const fetchFake = criarFetchFake();

    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md" data-prerenderizado="true">
        <div id="markdown-container"><h1>Termos Estáticos</h1></div>
      </main>
    `;
    await inicializarDocumento(document, { fetchImpl: fetchFake.fetch });
    expect(fetchFake.requisicoes).toHaveLength(0);

    document.body.innerHTML = `
      <main class="content-area">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;
    await inicializarDocumento(document, { fetchImpl: fetchFake.fetch });
    expect(fetchFake.requisicoes).toHaveLength(0);

    document.body.innerHTML = '<div>Outra página</div>';
    await inicializarDocumento(document, { fetchImpl: fetchFake.fetch });
    await inicializarDocumento(null);
    iniciarPrincipalDocumentos(null);
    expect(fetchFake.requisicoes).toHaveLength(0);
  });

  it('executa imediatamente quando readyState está completo e aguarda DOMContentLoaded quando loading', async () => {
    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;
    const fetchFake = criarFetchFake({
      rotas: { '/docs/termos-de-uso.md': { corpo: '# Termos' } },
    });

    const docCompleto = criarDocumentoCicloVidaFake(document, 'complete');
    iniciarPrincipalDocumentos(docCompleto.documento, { fetchImpl: fetchFake.fetch });
    await new Promise((r) => setTimeout(r, 10));
    expect(docCompleto.ouvintesRegistrados('DOMContentLoaded')).toBe(0);
    expect(fetchFake.requisicoes).toHaveLength(1);

    const docCarregando = criarDocumentoCicloVidaFake(document, 'loading');
    iniciarPrincipalDocumentos(docCarregando.documento, { fetchImpl: fetchFake.fetch });
    expect(docCarregando.ouvintesRegistrados('DOMContentLoaded')).toBe(1);
    expect(fetchFake.requisicoes).toHaveLength(1);

    docCarregando.disparar('DOMContentLoaded');
    await new Promise((r) => setTimeout(r, 10));
    expect(fetchFake.requisicoes).toHaveLength(2);
  });
});
