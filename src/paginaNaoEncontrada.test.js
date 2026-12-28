import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  iniciarContagemRegressiva,
  cancelarRedirecionamento,
  redirecionarParaInicio,
  configurarPagina404,
  iniciarPaginaNaoEncontrada,
} from './paginaNaoEncontrada.js';
import { criarNavegacaoFake, criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';

describe('paginaNaoEncontrada.js — Página 404, Contagem Regressiva e Fallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('executa contagem regressiva segundo a segundo e conclui exatamente uma vez', () => {
    const ticks = [];
    let conclusoes = 0;

    iniciarContagemRegressiva(
      3,
      (restante) => ticks.push(restante),
      () => {
        conclusoes += 1;
      },
    );

    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(2000);

    expect(ticks).toEqual([2, 1, 0]);
    expect(conclusoes).toBe(1);

    let imediato = 0;
    expect(iniciarContagemRegressiva(0, () => {}, () => { imediato += 1; })).toBeNull();
    expect(imediato).toBe(1);
  });

  it('cancela redirecionamento com ou sem elemento de aviso e redireciona via NavegacaoFake', () => {
    let concluiu = false;
    const id = iniciarContagemRegressiva(5, () => {}, () => { concluiu = true; });
    const aviso = document.createElement('div');

    expect(cancelarRedirecionamento(id, aviso)).toBe(true);
    expect(aviso.textContent).toBe('Redirecionamento automático cancelado.');
    vi.advanceTimersByTime(10000);
    expect(concluiu).toBe(false);

    expect(cancelarRedirecionamento(null, null)).toBe(true);

    const nav = criarNavegacaoFake({ href: 'https://arestaclimb.com/caca' });
    redirecionarParaInicio(nav.janela);
    expect(nav.location.href).toBe('/');

    const navEn = criarNavegacaoFake({ href: 'https://arestaclimb.com/en/rota-invalida' });
    redirecionarParaInicio(navEn.janela);
    expect(navEn.location.href).toBe('/en/');

    const avisoTraduzido = document.createElement('div');
    avisoTraduzido.setAttribute('data-msg-cancelado', 'Automatic redirect cancelled.');
    cancelarRedirecionamento(null, avisoTraduzido);
    expect(avisoTraduzido.textContent).toBe('Automatic redirect cancelled.');

    expect(() => redirecionarParaInicio(null)).not.toThrow();
  });

  it('configura contador 404, permite cancelar por botão e desarma ao voltar para início', () => {
    document.body.innerHTML = `
      <div id="redirect-notice">
        <span id="countdown">5</span>
        <button id="btn-cancelar">Cancelar</button>
      </div>
      <a id="btn-home" href="/">Voltar ao Início</a>
    `;

    const nav1 = criarNavegacaoFake({ href: 'https://arestaclimb.com/rota-invalida' });
    configurarPagina404(document, nav1.janela, 2);
    expect(document.getElementById('countdown').textContent).toBe('2');
    vi.advanceTimersByTime(2000);
    expect(document.getElementById('countdown').textContent).toBe('0');
    expect(nav1.location.href).toBe('/');

    const nav2 = criarNavegacaoFake({ href: 'https://arestaclimb.com/rota-invalida' });
    configurarPagina404(document, nav2.janela, 5);
    document.getElementById('btn-cancelar').click();
    expect(document.getElementById('redirect-notice').textContent).toContain('cancelado');
    vi.advanceTimersByTime(10000);
    expect(nav2.location.href).toBe('https://arestaclimb.com/rota-invalida');

    const nav3 = criarNavegacaoFake({ href: 'https://arestaclimb.com/rota-invalida' });
    configurarPagina404(document, nav3.janela, 5);
    document.getElementById('btn-home').click();
    expect(nav3.location.href).toBe('/');

    document.body.innerHTML = '';
    const nav4 = criarNavegacaoFake({ href: 'https://arestaclimb.com/rota-invalida' });
    configurarPagina404(document, nav4.janela, 1);
    vi.advanceTimersByTime(1000);
    expect(nav4.location.href).toBe('/');
  });

  it('intercepta deep link sem iniciar contagem e aguarda DOMContentLoaded quando documento está loading', () => {
    document.body.innerHTML = '<div id="not-found-default"><span id="countdown">5</span></div>';
    const navDeep = criarNavegacaoFake({
      href: 'https://app.arestaclimb.com/br_mg_igarape_pedra_grande/grupo',
    });
    configurarPagina404(document, navDeep.janela, 5);
    expect(document.getElementById('not-found-default').style.display).toBe('none');
    vi.advanceTimersByTime(10000);
    expect(navDeep.location.href).toContain('/br_mg_igarape_pedra_grande/grupo');

    document.body.innerHTML = '<div id="redirect-notice"><span id="countdown">0</span></div>';
    const docFake = criarDocumentoCicloVidaFake(document, 'loading');
    const navLoading = criarNavegacaoFake({ href: 'https://arestaclimb.com/erro' });
    iniciarPaginaNaoEncontrada(docFake.documento, navLoading.janela);
    expect(docFake.ouvintesRegistrados('DOMContentLoaded')).toBe(1);
    docFake.disparar('DOMContentLoaded');
    expect(document.getElementById('countdown').textContent).toBe('5');

    iniciarPaginaNaoEncontrada(null);
  });
});
