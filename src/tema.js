/**
 * Módulo Universal de Tema (Claro / Escuro) do Aresta Climb.
 * Gerenciamento centralizado, idempotente e com persistência no localStorage.
 */

import { iniciarSeletorIdioma } from './seletorIdioma.js';

export const CHAVE_TEMA = 'aresta-theme';

/**
 * Identifica o tema preferido do usuário considerando armazenamento local e preferência do SO.
 *
 * @param {{ armazenamento?: Storage | null, matchMediaImpl?: ((q: string) => { matches: boolean }) | null }} [opcoes]
 * @returns {'light' | 'dark'}
 */
export function obterTemaPreferido({
  armazenamento = localStorage,
  matchMediaImpl = window.matchMedia,
} = {}) {
  if (armazenamento) {
    const salvo = armazenamento.getItem(CHAVE_TEMA);
    if (salvo === 'light' || salvo === 'dark') {
      return salvo;
    }
  }

  if (matchMediaImpl && matchMediaImpl('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  return 'light';
}

/**
 * Aplica o tema na tag `<html>` e persiste a preferência.
 *
 * @param {'light' | 'dark'} tema
 * @param {{ documento?: Document | null, armazenamento?: Storage | null }} [opcoes]
 */
export function definirTema(
  tema,
  { documento = document, armazenamento = localStorage } = {},
) {
  if (documento) {
    documento.documentElement.setAttribute('data-theme', tema);
  }
  if (armazenamento) {
    armazenamento.setItem(CHAVE_TEMA, tema);
  }
}

/**
 * Alterna entre tema claro (`light`) e escuro (`dark`).
 *
 * @param {'light' | 'dark'} temaAtual
 * @returns {'light' | 'dark'}
 */
export function alternarTema(temaAtual) {
  return temaAtual === 'dark' ? 'light' : 'dark';
}

/**
 * Inicializa e vincula o evento de clique aos botões de alternância de tema (idempotente).
 *
 * @param {{
 *   documento?: Document,
 *   armazenamento?: Storage | null,
 *   matchMediaImpl?: ((q: string) => { matches: boolean }) | null,
 * }} [opcoes]
 */
export function iniciarTema({
  documento = document,
  armazenamento = localStorage,
  matchMediaImpl = window.matchMedia,
} = {}) {
  const atual = obterTemaPreferido({ armazenamento, matchMediaImpl });
  definirTema(atual, { documento, armazenamento });

  const botoesTema = documento.querySelectorAll('#themeToggle, .theme-toggle');
  botoesTema.forEach((botao) => {
    if (botao.dataset.themeBound) return;
    botao.dataset.themeBound = 'true';

    botao.addEventListener('click', (evento) => {
      evento.preventDefault();
      const ativo = documento.documentElement.getAttribute('data-theme') || 'light';
      definirTema(alternarTema(ativo), { documento, armazenamento });
    });
  });

  iniciarSeletorIdioma({ documento, armazenamento });
}

/**
 * Aplica o tema inicial imediatamente e agenda vinculação dos botões conforme `readyState`.
 *
 * @param {Document} [documento]
 */
export function registrarInicializacaoTema(documento = document) {
  const temaInicial = obterTemaPreferido();
  documento.documentElement.setAttribute('data-theme', temaInicial);

  if (documento.readyState === 'loading') {
    documento.addEventListener('DOMContentLoaded', () => iniciarTema({ documento }));
  } else {
    iniciarTema({ documento });
  }
}

registrarInicializacaoTema(document);
