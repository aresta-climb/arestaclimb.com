import { describe, it, expect, beforeEach } from 'vitest';
import {
  LINKS_LOJAS,
  detectarPlataforma,
  ehUserAgentBot,
  obterUrlLoja,
  executarRedirecionamento,
  configurarPaginaApp,
  analisarDeepLink,
  obterUriDeepLink,
  registrarInicializacaoPaginaApp,
} from './redirecionamentoApp.js';
import { criarNavegacaoFake, criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';
import { criarUmamiFake } from './fakes/umamiFake.js';

describe('redirecionamentoApp.js — Detecção de Plataforma e Redirecionamento Inteligente', () => {
  beforeEach(() => {
    document.body.innerHTML = [
      '<div id="download-hub">',
      '  <a id="btn-ios" href="#">App Store</a>',
      '  <a id="btn-android" href="#">Google Play</a>',
      '  <a id="btn-whatsapp" href="#">WhatsApp</a>',
      '  <div id="qr-container"></div>',
      '  <p id="redirect-status"></p>',
      '</div>',
    ].join('');
  });

  it('detecta iOS, Android e Desktop corretamente pelo User-Agent', () => {
    expect(detectarPlataforma('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('ios');
    expect(detectarPlataforma('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('ios');
    expect(detectarPlataforma('Mozilla/5.0 (Linux; Android 14; SM-S918B)')).toBe('android');
    expect(detectarPlataforma('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop');
    expect(detectarPlataforma('')).toBe('desktop');
    expect(detectarPlataforma(null)).toBe('desktop');

    expect(obterUrlLoja('ios')).toBe(LINKS_LOJAS.ios);
    expect(obterUrlLoja('android')).toBe(LINKS_LOJAS.android);
    expect(obterUrlLoja('desktop')).toBeNull();
  });

  it('redireciona iOS e Android via NavegacaoFake, usa fallback href quando replace falha e bloqueia bots/desktop', () => {
    const navIos = criarNavegacaoFake();
    expect(executarRedirecionamento('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', navIos.location)).toBe(
      LINKS_LOJAS.ios,
    );
    expect(navIos.substituicoes).toEqual([LINKS_LOJAS.ios]);

    const navAndroid = criarNavegacaoFake();
    expect(executarRedirecionamento('Mozilla/5.0 (Linux; Android 14)', navAndroid.location)).toBe(
      LINKS_LOJAS.android,
    );
    expect(navAndroid.substituicoes).toEqual([LINKS_LOJAS.android]);

    const navDesktop = criarNavegacaoFake();
    expect(executarRedirecionamento('Mozilla/5.0 (Windows NT 10.0)', navDesktop.location)).toBeNull();
    expect(executarRedirecionamento()).toBeNull();
    expect(navDesktop.substituicoes).toEqual([]);

    const uaBot =
      'Mozilla/5.0 (Linux; Android 6.0.1) AppleWebKit/537.36 (compatible; Googlebot/2.1)';
    expect(ehUserAgentBot(uaBot)).toBe(true);
    expect(ehUserAgentBot('WhatsApp/2.24.12 i')).toBe(true);
    expect(ehUserAgentBot('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe(false);
    expect(ehUserAgentBot(null)).toBe(false);
    expect(executarRedirecionamento(uaBot, navDesktop.location)).toBeNull();

    const navComErro = criarNavegacaoFake({ erroAoSubstituir: new Error('Bloqueado') });
    expect(
      executarRedirecionamento('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', navComErro.location),
    ).toBe(LINKS_LOJAS.ios);
    expect(navComErro.location.href).toBe(LINKS_LOJAS.ios);

    expect(
      executarRedirecionamento('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', null, { pathname: '/' }),
    ).toBeNull();
  });

  it('configura links da página, exibe status de loja/deep link e emite eventos no UmamiFake', () => {
    const umamiFake = criarUmamiFake();
    const navDesktop = criarNavegacaoFake();
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      redirecionarAutomaticamente: false,
      janela: { ...navDesktop.janela, umami: umamiFake.umami },
    });
    expect(document.getElementById('btn-ios').getAttribute('href')).toBe(LINKS_LOJAS.ios);
    expect(document.getElementById('btn-android').getAttribute('href')).toBe(LINKS_LOJAS.android);
    expect(document.getElementById('btn-whatsapp').getAttribute('href')).toBe(LINKS_LOJAS.whatsapp);

    const navIos = criarNavegacaoFake();
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
      redirecionarAutomaticamente: true,
      janela: { ...navIos.janela, umami: umamiFake.umami },
    });
    expect(document.getElementById('redirect-status').textContent).toContain('Apple App Store');
    expect(navIos.substituicoes).toEqual([LINKS_LOJAS.ios]);

    const navAndroid = criarNavegacaoFake();
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (Linux; Android 14)',
      redirecionarAutomaticamente: true,
      janela: { ...navAndroid.janela, umami: umamiFake.umami },
    });
    expect(document.getElementById('redirect-status').textContent).toContain('Google Play Store');

    const navDeep = criarNavegacaoFake();
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
      pathname: '/via/diedro-pacoca',
      janela: { ...navDeep.janela, umami: umamiFake.umami },
    });
    expect(document.getElementById('redirect-status').textContent).toBe(
      'Abrindo via no aplicativo Aresta Climb...',
    );
    expect(navDeep.substituicoes).toEqual(['aresta://via/diedro-pacoca']);
    expect(umamiFake.eventos).toEqual([
      { nome: 'smart-redirect', dados: { plataforma: 'ios', isDeepLink: false } },
      { nome: 'smart-redirect', dados: { plataforma: 'android', isDeepLink: false } },
      { nome: 'deep-link-redirect', dados: { plataforma: 'ios', tipo: 'via', id: 'diedro-pacoca' } },
    ]);

    const statusEl = document.getElementById('redirect-status');
    statusEl.setAttribute('data-msg-abrindo-deeplink', 'Opening {tipo} in Aresta Climb...');
    statusEl.setAttribute('data-msg-redirecionando-loja', 'Redirecting to {loja}...');
    const navEnLoja = criarNavegacaoFake({ href: 'https://arestaclimb.com/en/app' });
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
      pathname: '/en/app',
      janela: { ...navEnLoja.janela, umami: umamiFake.umami },
    });
    expect(statusEl.textContent).toBe('Redirecting to Apple App Store...');

    const navEnDeep = criarNavegacaoFake({ href: 'https://arestaclimb.com/en/app/via/diedro' });
    configurarPaginaApp({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)',
      pathname: '/en/app/via/diedro',
      janela: { ...navEnDeep.janela, umami: umamiFake.umami },
    });
    expect(statusEl.textContent).toBe('Opening via in Aresta Climb...');

    document.body.innerHTML = '<div>Sem elementos</div>';
    configurarPaginaApp({ userAgent: 'Mozilla/5.0 (Linux; Android 14)', janela: navAndroid.janela });
    configurarPaginaApp();
  });

  it('inicializa no evento DOMContentLoaded apenas em páginas elegíveis e valida QR Code real', async () => {
    const docFake = criarDocumentoCicloVidaFake(document, 'loading');
    const navApp = criarNavegacaoFake({ href: 'https://arestaclimb.com/app' });
    registrarInicializacaoPaginaApp(docFake.documento, navApp.janela);
    docFake.disparar('DOMContentLoaded');
    expect(document.getElementById('btn-ios').getAttribute('href')).toBe(LINKS_LOJAS.ios);

    document.body.innerHTML = '<div>Página comum</div>';
    const docComum = criarDocumentoCicloVidaFake(document, 'loading');
    const navComum = criarNavegacaoFake({ href: 'https://arestaclimb.com/contato' });
    registrarInicializacaoPaginaApp(docComum.documento, navComum.janela);
    docComum.disparar('DOMContentLoaded');

    const docDownload = criarDocumentoCicloVidaFake(document, 'loading');
    const navDownload = criarNavegacaoFake({ href: 'https://arestaclimb.com/download' });
    registrarInicializacaoPaginaApp(docDownload.documento, navDownload.janela);
    docDownload.disparar('DOMContentLoaded');

    const docSub = criarDocumentoCicloVidaFake(document, 'loading');
    const navSub = criarNavegacaoFake({ href: 'https://app.arestaclimb.com/qualquer' });
    registrarInicializacaoPaginaApp(docSub.documento, navSub.janela);
    docSub.disparar('DOMContentLoaded');

    document.dispatchEvent(new Event('DOMContentLoaded'));

    const sharp = (await import('sharp')).default;
    const jsQR = (await import('jsqr')).default;
    const { data, info } = await sharp('public/assets/qr_arestaclimb_poster.png')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const code = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    expect(code?.data).toBe('https://arestaclimb.com/app');
  });

  it('analisa e formata URIs de deep link para singular, plural e prefixos /app e /download', () => {
    expect(analisarDeepLink('/via/pedra-do-bau')).toEqual({
      tipo: 'via',
      id: 'pedra-do-bau',
      uri: 'aresta://via/pedra-do-bau',
    });
    expect(analisarDeepLink('/vias/pedra-do-bau').tipo).toBe('via');
    expect(analisarDeepLink('/app/setor/falesia-dos-olhos').uri).toBe(
      'aresta://setor/falesia-dos-olhos',
    );
    expect(analisarDeepLink('/download/croqui/croqui-123').uri).toBe('aresta://croqui/croqui-123');
    expect(analisarDeepLink('/en/app/via/pedra-do-bau')).toEqual({
      tipo: 'via',
      id: 'pedra-do-bau',
      uri: 'aresta://via/pedra-do-bau',
    });
    expect(analisarDeepLink('/ja/setor/falesia-dos-olhos').uri).toBe(
      'aresta://setor/falesia-dos-olhos',
    );
    expect(analisarDeepLink('/')).toBeNull();
    expect(analisarDeepLink(null)).toBeNull();

    expect(obterUriDeepLink({ tipo: 'via', id: '123' })).toBe('aresta://via/123');
    expect(obterUriDeepLink(null)).toBeNull();
  });
});
