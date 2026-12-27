import { describe, it, expect, beforeEach } from 'vitest';
import {
  CHAVE_TEMA,
  obterTemaPreferido,
  definirTema,
  alternarTema,
  iniciarTema,
  registrarInicializacaoTema,
} from './tema.js';
import { criarMatchMediaFake } from './fakes/ambienteNavegadorFake.js';
import { criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';

describe('tema.js — Módulo Centralizado de Tema', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.body.innerHTML = '<button id="themeToggle" class="theme-toggle">◐</button>';
  });

  it('retorna light por padrão, respeita valor salvo e detecta prefers-color-scheme escuro via MatchMediaFake', () => {
    expect(obterTemaPreferido({ matchMediaImpl: criarMatchMediaFake().matchMedia })).toBe('light');

    const escuro = criarMatchMediaFake({ esquemaEscuro: true });
    expect(obterTemaPreferido({ armazenamento: null, matchMediaImpl: escuro.matchMedia })).toBe('dark');

    localStorage.setItem(CHAVE_TEMA, 'dark');
    expect(obterTemaPreferido()).toBe('dark');

    localStorage.setItem(CHAVE_TEMA, 'light');
    expect(obterTemaPreferido()).toBe('light');
  });

  it('aplica tema no DOM e localStorage, tratando ausência opcional de documento ou armazenamento', () => {
    definirTema('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('dark');

    definirTema('light', { documento: null, armazenamento: null });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('alterna corretamente entre light e dark', () => {
    expect(alternarTema('light')).toBe('dark');
    expect(alternarTema('dark')).toBe('light');
  });

  it('vincula clique de forma idempotente e assume light quando data-theme for removido', () => {
    iniciarTema();
    iniciarTema();

    const botao = document.getElementById('themeToggle');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    botao.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    document.documentElement.removeAttribute('data-theme');
    botao.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('registra inicialização aguardando DOMContentLoaded quando documento estiver carregando', () => {
    const docFake = criarDocumentoCicloVidaFake(document, 'loading');
    docFake.documento.documentElement = document.documentElement;

    registrarInicializacaoTema(docFake.documento);
    expect(docFake.ouvintesRegistrados('DOMContentLoaded')).toBe(1);

    docFake.disparar('DOMContentLoaded');
    const botao = document.getElementById('themeToggle');
    botao.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
