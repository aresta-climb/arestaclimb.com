// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { criarFetchFake } from './fakes/fetchFake.js';
import {
  CHAVE_BANNER_DISPENSADO,
  detectarIdiomaNavegador,
  extrairPrefixoIdiomaWeb,
  iniciarSeletorIdioma,
  removerPrefixoIdiomaWeb,
} from './seletorIdioma.js';

describe('seletorIdioma — Seletor acessível e banner discreto na raiz', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('detecta o primeiro idioma oficial compatível a partir de navigator.languages', () => {
    expect(detectarIdiomaNavegador(['zh-CN', 'en-US', 'fr'])).toBe('en');
    expect(detectarIdiomaNavegador(['pt-BR', 'en-US'])).toBe('pt');
    expect(detectarIdiomaNavegador(['ja-JP'])).toBe('ja');
    expect(detectarIdiomaNavegador(['ar-EG'])).toBe('ar');
    expect(detectarIdiomaNavegador(['ko-KR', 'ru-RU'])).toBeNull();
    expect(detectarIdiomaNavegador([])).toBeNull();
    expect(detectarIdiomaNavegador(null)).toBeNull();

    expect(extrairPrefixoIdiomaWeb('/en/editor')).toBe('/en');
    expect(extrairPrefixoIdiomaWeb('/ar/')).toBe('/ar');
    expect(extrairPrefixoIdiomaWeb('/editor')).toBe('');
    expect(extrairPrefixoIdiomaWeb('')).toBe('');
    expect(removerPrefixoIdiomaWeb('/ja/termos-de-uso')).toBe('/termos-de-uso');
    expect(removerPrefixoIdiomaWeb('/ja')).toBe('/');
    expect(removerPrefixoIdiomaWeb('editor')).toBe('/editor');
    expect(removerPrefixoIdiomaWeb(null)).toBe('/');
  });

  it('fecha o menu <details class="seletor-idioma"> via Escape e clique fora (idempotente)', () => {
    document.body.innerHTML = `
      <header>
        <details class="seletor-idioma" open>
          <summary>PT</summary>
          <ul><li><a href="/en/">EN · English</a></li></ul>
        </details>
      </header>
      <main id="fora">Conteudo</main>
    `;

    const seletor = document.querySelector('details.seletor-idioma');
    iniciarSeletorIdioma({ documento: document });
    iniciarSeletorIdioma({ documento: document });

    seletor.querySelector('ul').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(seletor.open).toBe(true);

    document.getElementById('fora').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(seletor.open).toBe(false);

    seletor.open = true;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(seletor.open).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(seletor.open).toBe(false);
  });

  it('exibe banner discreto na raiz `/` no idioma do visitante (inclusive RTL em árabe) e persiste dispensa', () => {
    const sugestoes = {
      en: {
        mensagem: 'This site is also available in English.',
        acao: 'Switch to English',
        dispensar: 'Dismiss',
        regiao: 'Language suggestion',
        href: '/en/',
        dir: 'ltr',
        lang: 'en',
      },
      ar: {
        mensagem: 'هذا الموقع متوفر أيضًا باللغة العربية.',
        acao: 'عرض باللغة العربية',
        dispensar: 'إغلاق',
        regiao: 'اقتراح اللغة',
        href: 'javascript:alert(1)',
        dir: 'ltr',
        lang: 'xx',
      },
    };

    const montarBanner = (attr = JSON.stringify(sugestoes)) => {
      document.body.innerHTML = `
        <aside id="banner-sugestao-idioma" hidden ${attr !== null ? `data-sugestoes='${attr}'` : ''}>
          <span class="banner-idioma-texto"></span>
          <a class="banner-idioma-acao" href="/"></a>
          <button type="button" class="banner-idioma-fechar">✕</button>
        </aside>
      `;
    };

    // Visitante em pt-BR ou sem idiomas compatíveis: permanece oculto
    montarBanner();
    iniciarSeletorIdioma({
      documento: document,
      navegador: { languages: ['pt-BR'] },
      armazenamento: localStorage,
    });
    expect(document.getElementById('banner-sugestao-idioma').hidden).toBe(true);

    montarBanner(null);
    iniciarSeletorIdioma({
      documento: document,
      navegador: { language: 'ja-JP' },
      armazenamento: null,
    });
    expect(document.getElementById('banner-sugestao-idioma').hidden).toBe(true);

    montarBanner();
    iniciarSeletorIdioma({
      documento: document,
      navegador: null,
      armazenamento: null,
    });
    expect(document.getElementById('banner-sugestao-idioma').hidden).toBe(true);

    // Visitante em ar-SA: exibe em árabe RTL e persiste ao dispensar
    montarBanner();
    iniciarSeletorIdioma({
      documento: document,
      navegador: { languages: ['ar-SA'] },
      armazenamento: localStorage,
    });
    const banner = document.getElementById('banner-sugestao-idioma');
    expect(banner.hidden).toBe(false);
    expect(banner.getAttribute('dir')).toBe('rtl');
    expect(banner.getAttribute('lang')).toBe('ar');
    expect(banner.querySelector('.banner-idioma-texto').textContent).toBe(sugestoes.ar.mensagem);
    expect(banner.querySelector('.banner-idioma-acao').getAttribute('href')).toBe('/ar/');

    banner.querySelector('.banner-idioma-fechar').click();
    expect(banner.hidden).toBe(true);
    expect(localStorage.getItem(CHAVE_BANNER_DISPENSADO)).toBe('1');

    // Novo carregamento com dispensa já salva permanece oculto
    montarBanner();
    iniciarSeletorIdioma({
      documento: document,
      navegador: { language: 'en-US' },
      armazenamento: localStorage,
    });
    expect(document.getElementById('banner-sugestao-idioma').hidden).toBe(true);

    // Sem localStorage: fechar funciona sem erro
    montarBanner();
    iniciarSeletorIdioma({
      documento: document,
      navegador: { languages: ['en-US'] },
      armazenamento: null,
    });
    const bannerSemStorage = document.getElementById('banner-sugestao-idioma');
    expect(bannerSemStorage.hidden).toBe(false);
    bannerSemStorage.querySelector('.banner-idioma-fechar').click();
    expect(bannerSemStorage.hidden).toBe(true);
  });

  it('reporta JSON corrompido em data-sugestoes ao Sentry sem quebrar a página', async () => {
    document.body.innerHTML = `<aside id="banner-sugestao-idioma" hidden data-sugestoes="{invalido"></aside>`;
    const fetchFake = criarFetchFake({
      rotas: { 'https://o1.ingest.us.sentry.io/*': { status: 200 } },
    });

    iniciarSeletorIdioma({
      documento: document,
      navegador: { languages: ['en-US'] },
      armazenamento: localStorage,
      opcoesSentry: {
        dsn: 'https://abc123@o1.ingest.us.sentry.io/42',
        fetchImpl: fetchFake.fetch,
      },
    });

    await new Promise((r) => setTimeout(r, 10));
    expect(document.getElementById('banner-sugestao-idioma').hidden).toBe(true);
    expect(fetchFake.requisicoes.length).toBe(1);
  });
});
