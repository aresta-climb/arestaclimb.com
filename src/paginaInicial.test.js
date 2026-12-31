import { describe, it, expect, beforeEach } from 'vitest';
import {
  CHAVE_TEMA,
  obterTemaPreferido,
  definirTema,
  alternarTema,
  iniciarTema,
  ITENS_VITRINE,
  selecionarAbaVitrine,
  iniciarVitrine,
  iniciarFaq,
  iniciarModalQr,
  configurarPaginaInicial,
  iniciarPaginaInicial,
} from './paginaInicial.js';
import { criarMatchMediaFake } from './fakes/ambienteNavegadorFake.js';
import { criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';

describe('paginaInicial.js — Lógica e Interatividade da Página Inicial', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.body.innerHTML = `
      <button id="themeToggle" aria-label="Alternar tema">◐</button>

      <div class="showcase-section">
        <div class="showcase-tabs">
          <button class="showcase-tab active" data-index="0">01 Croqui</button>
          <button class="showcase-tab" data-index="1">02 Setores</button>
          <button class="showcase-tab" data-index="2">03 Ficha</button>
          <button class="showcase-tab" data-index="3">04 Offline</button>
        </div>
        <div class="showcase-phone">
          <img id="showcase-screen" src="/assets/app/croqui-interativo.png" alt="Tela do App">
          <span id="showcase-badge">Croqui Interativo</span>
        </div>
      </div>

      <div class="faq-list">
        <div class="faq-item">
          <button class="faq-question" aria-expanded="false" aria-controls="faq-ans-1">
            <span>O Aresta funciona offline?</span>
          </button>
          <div id="faq-ans-1" class="faq-answer" hidden>
            <p>Sim, 100% offline após baixar.</p>
          </div>
        </div>
        <div class="faq-item">
          <button class="faq-question" aria-expanded="false" aria-controls="faq-ans-2">
            <span>O app é gratuito?</span>
          </button>
          <div id="faq-ans-2" class="faq-answer" hidden>
            <p>Sim.</p>
          </div>
        </div>
      </div>

      <button id="open-qr-modal">Escanear QR Code</button>
      <div id="qr-modal" class="modal" hidden>
        <div class="modal-content">
          <button id="close-qr-modal">Fechar</button>
          <img src="/assets/qr_arestaclimb.svg" alt="QR Code">
        </div>
      </div>
    `;
  });

  it('gerencia tema claro/escuro incluindo prefers-color-scheme via MatchMediaFake', () => {
    expect(obterTemaPreferido()).toBe('light');
    expect(alternarTema('light')).toBe('dark');
    definirTema('dark');
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('dark');
    localStorage.clear();

    const escuro = criarMatchMediaFake({ esquemaEscuro: true });
    expect(obterTemaPreferido({ matchMediaImpl: escuro.matchMedia })).toBe('dark');

    iniciarTema();
    document.getElementById('themeToggle').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('alterna abas da vitrine por clique e teclado e ignora índice fora dos limites', () => {
    iniciarVitrine();
    const abas = document.querySelectorAll('.showcase-tab');
    const img = document.getElementById('showcase-screen');
    const selo = document.getElementById('showcase-badge');

    selecionarAbaVitrine(99, abas, img, selo);
    selecionarAbaVitrine(1, abas, null, null);
    expect(abas[1].classList.contains('active')).toBe(true);

    abas[2].click();
    expect(img.getAttribute('src')).toBe(ITENS_VITRINE[2].imagem);

    // Respeita rótulos traduzidos via data-selo e data-titulo quando presentes na aba
    abas[1].setAttribute('data-selo', 'All crags organized');
    abas[1].setAttribute('data-titulo', 'Explore Crags');
    abas[1].click();
    expect(selo.textContent).toBe('All crags organized');
    expect(img.alt).toBe('Explore Crags');

    abas[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(abas[1].classList.contains('active')).toBe(true);
    abas[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(abas[0].classList.contains('active')).toBe(true);
    abas[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(abas[3].classList.contains('active')).toBe(true);
    abas[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    expect(abas[0].classList.contains('active')).toBe(true);
    abas[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(abas[0].classList.contains('active')).toBe(true);
  });

  it('expande e retrai FAQ fechando demais itens e suporta resposta ausente', () => {
    iniciarFaq();
    const perguntas = document.querySelectorAll('.faq-question');
    const ans1 = document.getElementById('faq-ans-1');
    const ans2 = document.getElementById('faq-ans-2');

    perguntas[0].click();
    expect(ans1.hidden).toBe(false);
    perguntas[1].click();
    expect(ans1.hidden).toBe(true);
    expect(ans2.hidden).toBe(false);
    perguntas[1].click();
    expect(ans2.hidden).toBe(true);

    document.body.innerHTML = `
      <button class="faq-question" aria-expanded="false" aria-controls="inexistente-1">P1</button>
      <button class="faq-question" aria-expanded="false" aria-controls="inexistente-2">P2</button>
    `;
    iniciarFaq();
    document.querySelectorAll('.faq-question')[0].click();
    expect(document.querySelectorAll('.faq-question')[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('abre e fecha modal de QR Code por botão, clique externo e tecla Escape', () => {
    iniciarModalQr();
    const abrir = document.getElementById('open-qr-modal');
    const fechar = document.getElementById('close-qr-modal');
    const modal = document.getElementById('qr-modal');
    const conteudo = modal.querySelector('.modal-content');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hidden).toBe(true);

    abrir.click();
    expect(modal.hidden).toBe(false);

    conteudo.click();
    expect(modal.hidden).toBe(false);

    fechar.click();
    expect(modal.hidden).toBe(true);

    abrir.click();
    modal.click();
    expect(modal.hidden).toBe(true);

    abrir.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(modal.hidden).toBe(true);
  });

  it('inicializa página completa, lida com DOM vazio e aguarda DOMContentLoaded quando loading', () => {
    const docFake = criarDocumentoCicloVidaFake(document, 'loading');
    docFake.documento.documentElement = document.documentElement;
    iniciarPaginaInicial(docFake.documento);
    expect(docFake.ouvintesRegistrados('DOMContentLoaded')).toBe(1);
    docFake.disparar('DOMContentLoaded');

    document.body.innerHTML = '<div>Página vazia</div>';
    expect(() => configurarPaginaInicial()).not.toThrow();
  });
});
