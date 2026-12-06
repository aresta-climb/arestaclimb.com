import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { inicializarDocumento, initMain } from './main.js';

describe('main.js — Inicialização e Carregamento de Documentos Markdown', () => {
  const fetchOriginal = globalThis.fetch;

  beforeEach(() => {
    document.body.innerHTML = '';
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '# Documento Carregado\n\nConteúdo real.',
    });
  });

  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    vi.restoreAllMocks();
  });

  it('carrega e renderiza Markdown via fetch quando ainda não está pré-renderizado', async () => {
    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;

    inicializarDocumento(document);
    await vi.waitFor(() => {
      expect(document.getElementById('markdown-container').innerHTML).toContain(
        '<h1>Documento Carregado</h1>'
      );
    });
    expect(globalThis.fetch).toHaveBeenCalledWith('/docs/termos-de-uso.md');
  });

  it('pula fetch em tempo de execução quando o HTML já veio pré-renderizado no build (data-prerenderizado="true")', () => {
    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md" data-prerenderizado="true">
        <div id="markdown-container"><h1>Termos Estáticos</h1></div>
      </main>
    `;

    inicializarDocumento(document);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(document.getElementById('markdown-container').innerHTML).toBe(
      '<h1>Termos Estáticos</h1>'
    );
  });

  it('não chama fetch se data-doc estiver ausente ou elementos não existirem', () => {
    document.body.innerHTML = `
      <main class="content-area">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;
    inicializarDocumento(document);
    expect(globalThis.fetch).not.toHaveBeenCalled();

    document.body.innerHTML = `<div>Outra página</div>`;
    expect(() => inicializarDocumento(document)).not.toThrow();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('não quebra se documento for nulo', () => {
    expect(() => inicializarDocumento(null)).not.toThrow();
    expect(() => initMain(null)).not.toThrow();
  });

  it('initMain executa imediatamente quando readyState não é loading e aguarda DOMContentLoaded quando loading', () => {
    document.body.innerHTML = `
      <main class="content-area" data-doc="/docs/termos-de-uso.md">
        <div id="markdown-container">Carregando...</div>
      </main>
    `;

    const docCompleto = {
      readyState: 'complete',
      getElementById: (id) => document.getElementById(id),
      querySelector: (sel) => document.querySelector(sel),
      addEventListener: vi.fn(),
    };
    initMain(docCompleto);
    expect(docCompleto.addEventListener).not.toHaveBeenCalled();
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    const ouvintes = {};
    const docCarregando = {
      readyState: 'loading',
      getElementById: (id) => document.getElementById(id),
      querySelector: (sel) => document.querySelector(sel),
      addEventListener: vi.fn((evento, callback) => {
        ouvintes[evento] = callback;
      }),
    };
    initMain(docCarregando);
    expect(docCarregando.addEventListener).toHaveBeenCalledWith(
      'DOMContentLoaded',
      expect.any(Function)
    );
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    ouvintes['DOMContentLoaded']();
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });
});
