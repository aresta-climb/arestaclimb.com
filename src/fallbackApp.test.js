import { describe, it, expect, beforeEach } from 'vitest';
import {
  formatarSlug,
  formatarUrlAberturaApp,
  detectarDeepLink,
  extrairInfoDeepLink,
  renderizarCardSetor,
  inicializarFallback,
  ROTAS_RESERVADAS,
} from './fallbackApp.js';
import { LINKS_LOJAS } from './redirecionamentoApp.js';
import { criarNavegacaoFake } from './fakes/navegacaoFake.js';

describe('fallbackApp.js — Fallback Web para app.arestaclimb.com', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="app-container">
        <div id="not-found-default" class="not-found-card">
          <span class="error-badge">404</span>
          <h1>Página não encontrada</h1>
          <p id="countdown">5</p>
        </div>
        <div id="fallback-container" style="display: none;"></div>
      </div>
    `;
  });

  it('formata slugs simples e geográficos no padrão br_uf_municipio_nome', () => {
    expect(formatarSlug(null)).toBe('');
    expect(formatarSlug('')).toBe('');
    expect(formatarSlug(123)).toBe('');
    expect(formatarSlug('grupo_estacionamento')).toBe('Grupo Estacionamento');
    expect(formatarSlug('br_mg_igarape_pedra_grande')).toBe('Igarape Pedra Grande (MG)');
  });

  it('identifica deep links em app.* ou com prefixo br_* e ignora rotas reservadas', () => {
    expect(detectarDeepLink(null)).toBe(false);
    expect(detectarDeepLink('/br_mg_igarape_pedra_grande/grupo', 'app.arestaclimb.com')).toBe(true);
    expect(detectarDeepLink('/qualquer', 'app.dev.arestaclimb.com')).toBe(true);
    expect(detectarDeepLink('/br_sp_pedra_do_bau', 'localhost')).toBe(true);
    expect(detectarDeepLink('/en/br_mg_igarape_pedra_grande', 'arestaclimb.com')).toBe(true);
    expect(detectarDeepLink('/rota-qualquer', 'arestaclimb.com')).toBe(false);
    expect(detectarDeepLink('/', 'app.arestaclimb.com')).toBe(false);
    expect(detectarDeepLink('', 'arestaclimb.com')).toBe(false);

    for (const rota of ROTAS_RESERVADAS) {
      expect(detectarDeepLink(rota, 'app.arestaclimb.com')).toBe(false);
    }
    expect(detectarDeepLink('/en/contribuir', 'app.arestaclimb.com')).toBe(false);
    expect(detectarDeepLink('/ar/croquis', 'app.arestaclimb.com')).toBe(false);
    expect(detectarDeepLink('/ja/editor/beta/', 'app.arestaclimb.com')).toBe(false);
    expect(detectarDeepLink('/fr/editor/beta/certificado-instalado/', 'app.arestaclimb.com')).toBe(
      false,
    );
  });

  it('extrai metadados de deep links com 1, 2, 3 e 4 segmentos e formata URI aresta://', () => {
    expect(extrairInfoDeepLink('/').ehDeepLink).toBe(false);
    expect(extrairInfoDeepLink(null).ehDeepLink).toBe(false);

    expect(extrairInfoDeepLink('/br_mg_igarape_pedra_grande').tipo).toBe('pico');
    expect(extrairInfoDeepLink('/br_mg_igarape_pedra_grande/grupo').tipo).toBe('setor');
    expect(extrairInfoDeepLink('/br_mg_igarape_pedra_grande/grupo/savassinha').trilha).toEqual([
      'Igarape Pedra Grande (MG)',
      'Grupo',
      'Savassinha',
    ]);
    expect(extrairInfoDeepLink('/br_mg_igarape_pedra_grande/grupo/savassinha/teto').tipo).toBe('via');
    expect(extrairInfoDeepLink('/en/br_mg_igarape_pedra_grande')).toEqual({
      ehDeepLink: true,
      tipo: 'pico',
      picoSlug: 'br_mg_igarape_pedra_grande',
      grupoSlug: null,
      setorSlug: null,
      viaSlug: null,
      titulo: 'Igarape Pedra Grande (MG)',
      trilha: ['Igarape Pedra Grande (MG)'],
    });
    expect(extrairInfoDeepLink('/ar/br_mg_igarape_pedra_grande/grupo/savassinha').tipo).toBe('setor');

    expect(formatarUrlAberturaApp('https://app.arestaclimb.com/pico')).toBe(
      'aresta://app.arestaclimb.com/pico',
    );
    expect(formatarUrlAberturaApp('https://app.arestaclimb.com')).toBe(
      'aresta://app.arestaclimb.com/',
    );
    expect(formatarUrlAberturaApp('https://app.arestaclimb.com/en/br_mg_igarape_pedra_grande?x=1')).toBe(
      'aresta://app.arestaclimb.com/br_mg_igarape_pedra_grande?x=1',
    );
    expect(formatarUrlAberturaApp('aresta://app.arestaclimb.com/pico')).toBe(
      'aresta://app.arestaclimb.com/pico',
    );
    expect(formatarUrlAberturaApp(null)).toBe('');
  });

  it('renderiza card para pico, setor e via com botões das lojas e trata elemento ou trilha nulos', () => {
    const el = document.getElementById('fallback-container');
    renderizarCardSetor(
      el,
      extrairInfoDeepLink('/br_mg_igarape_pedra_grande/grupo/savassinha'),
      'https://app.arestaclimb.com/br_mg_igarape_pedra_grande/grupo/savassinha',
    );
    expect(el.innerHTML).toContain('SETOR DE CROQUI');
    expect(el.innerHTML).toContain(LINKS_LOJAS.ios);
    expect(el.innerHTML).toContain(LINKS_LOJAS.android);
    expect(el.innerHTML).toContain('aresta://app.arestaclimb.com/br_mg_igarape_pedra_grande/grupo/savassinha');

    renderizarCardSetor(el, extrairInfoDeepLink('/br_mg_igarape_pedra_grande/g/s/via'));
    expect(el.textContent).toContain('VIA DE ESCALADA');
    expect(el.innerHTML).not.toContain('Já possui o app instalado?');

    renderizarCardSetor(el, { titulo: 'Sem Trilha', trilha: null });
    expect(el.textContent).toContain('PICO DE ESCALADA');

    // Respeita textos traduzidos via atributos data-msg-* no DOM
    const origemMensagens = document.getElementById('not-found-default');
    origemMensagens.setAttribute('data-msg-tipo-via', 'Climbing Route');
    origemMensagens.setAttribute('data-msg-fallback-desc', 'Direct topo link.');
    origemMensagens.setAttribute('data-msg-baixar-na', 'Download on');
    origemMensagens.setAttribute('data-msg-disponivel-no', 'Get it on');
    origemMensagens.setAttribute('data-msg-ja-tem-app', 'Already have the app?');
    origemMensagens.setAttribute('data-msg-abrir-no-app', 'Open in app');
    renderizarCardSetor(
      el,
      extrairInfoDeepLink('/br_mg_igarape_pedra_grande/g/s/via'),
      'https://app.arestaclimb.com/br_mg_igarape_pedra_grande/g/s/via',
    );
    expect(el.textContent).toContain('CLIMBING ROUTE');
    expect(el.textContent).toContain('Direct topo link.');
    expect(el.textContent).toContain('Already have the app?');
    expect(el.textContent).toContain('Open in app');

    // Escapa caracteres HTML em títulos e itens de trilha (defesa contra XSS)
    renderizarCardSetor(el, {
      titulo: '<img src=x onerror=alert(1)>',
      trilha: ['<b>Pico</b>'],
      tipo: 'pico',
    });
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('b')).toBeNull();

    expect(() => renderizarCardSetor(null, {})).not.toThrow();
  });

  it('inicializa fallback com NavegacaoFake sem mutar window.location e cria container dinamicamente', () => {
    const navDeep = criarNavegacaoFake({
      href: 'https://app.arestaclimb.com/br_mg_igarape_pedra_grande/grupo_estacionamento',
    });
    expect(inicializarFallback(document, navDeep.janela)).toBe(true);
    expect(document.getElementById('not-found-default').style.display).toBe('none');
    expect(document.getElementById('fallback-container').style.display).toBe('block');

    const navNormal = criarNavegacaoFake({ href: 'https://arestaclimb.com/inexistente' });
    expect(inicializarFallback(document, navNormal.janela)).toBe(false);
    expect(inicializarFallback()).toBe(false);
    expect(inicializarFallback(null, null)).toBe(false);
    expect(inicializarFallback(document, {})).toBe(false);

    document.body.innerHTML = '<div class="app-container"></div>';
    expect(inicializarFallback(document, navDeep.janela)).toBe(true);
    expect(document.getElementById('fallback-container')).not.toBeNull();

    document.body.innerHTML = '';
    expect(inicializarFallback(document, navDeep.janela)).toBe(true);
    expect(document.getElementById('fallback-container')).not.toBeNull();
  });
});
