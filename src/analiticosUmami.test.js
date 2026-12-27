import { describe, it, expect, beforeEach } from 'vitest';
import {
  registrarEvento,
  registrarVisualizacaoPagina,
  configurarRastreamentoDeclarativo,
  configurarRastreamentoAutomaticoLinks,
  classificarLink,
  iniciarAnaliticos,
  extrairDadosEvento,
} from './analiticosUmami.js';
import { criarUmamiFake } from './fakes/umamiFake.js';
import { criarFetchFake } from './fakes/fetchFake.js';

describe('analiticosUmami.js — Módulo de Analíticos Client-Side (Umami)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    delete window.umami;
  });

  describe('registrarEvento', () => {
    it('despacha nome e dados quando window.umami está disponível via UmamiFake', () => {
      const umamiFake = criarUmamiFake();
      window.umami = umamiFake.umami;

      expect(registrarEvento('download-click', { plataforma: 'ios' })).toBe(true);
      expect(registrarEvento('visualizou-qr')).toBe(true);
      expect(umamiFake.eventos).toEqual([
        { nome: 'download-click', dados: { plataforma: 'ios' } },
        { nome: 'visualizou-qr', dados: undefined },
      ]);
    });

    it('retorna false quando umami está ausente ou nome é inválido, e reporta exceção ao Sentry', async () => {
      expect(registrarEvento('download-click', { plataforma: 'android' })).toBe(false);

      const umamiFake = criarUmamiFake();
      window.umami = umamiFake.umami;
      expect(registrarEvento('')).toBe(false);
      expect(registrarEvento(null)).toBe(false);
      expect(registrarEvento('   ')).toBe(false);
      expect(umamiFake.eventos).toEqual([]);

      const fetchFake = criarFetchFake({
        rotas: { 'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 } },
      });
      const umamiComErro = criarUmamiFake({ erroAoRastrear: new Error('Falha no transporte') });
      expect(
        registrarEvento('download-click', undefined, {
          janela: { umami: umamiComErro.umami },
          opcoesSentry: { dsn: 'https://pub@o1.ingest.sentry.io/99', fetchImpl: fetchFake.fetch },
        }),
      ).toBe(false);

      await new Promise((r) => setTimeout(r, 10));
      expect(fetchFake.requisicoes).toHaveLength(1);
    });
  });

  describe('registrarVisualizacaoPagina', () => {
    it('registra pageview explícito ou padrão e reporta falhas ao Sentry', async () => {
      expect(registrarVisualizacaoPagina()).toBe(false);

      const umamiFake = criarUmamiFake();
      window.umami = umamiFake.umami;
      expect(registrarVisualizacaoPagina('/app', 'https://google.com')).toBe(true);
      expect(registrarVisualizacaoPagina()).toBe(true);
      expect(umamiFake.pageviews[0]).toEqual({ url: '/app', referrer: 'https://google.com' });
      expect(umamiFake.pageviews).toHaveLength(2);

      const fetchFake = criarFetchFake({
        rotas: { 'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 } },
      });
      const umamiComErro = criarUmamiFake({ erroAoRastrear: new Error('Erro pageview') });
      expect(
        registrarVisualizacaoPagina('/app', '', {
          janela: { umami: umamiComErro.umami, location: window.location },
          opcoesSentry: { dsn: 'https://pub@o1.ingest.sentry.io/99', fetchImpl: fetchFake.fetch },
        }),
      ).toBe(false);
      await new Promise((r) => setTimeout(r, 10));
      expect(fetchFake.requisicoes).toHaveLength(1);
    });
  });

  describe('extrairDadosEvento', () => {
    it('extrai atributos data-umami-event-* e trata elemento nulo ou sem atributos extras', () => {
      const botao = document.createElement('button');
      botao.setAttribute('data-umami-event', 'download-click');
      botao.setAttribute('data-umami-event-plataforma', 'android');
      botao.setAttribute('data-umami-event-origem', 'hero');
      expect(extrairDadosEvento(botao)).toEqual({ plataforma: 'android', origem: 'hero' });

      const link = document.createElement('a');
      link.setAttribute('data-umami-event', 'contato');
      expect(extrairDadosEvento(link)).toEqual({});
      expect(extrairDadosEvento(null)).toEqual({});
    });
  });

  describe('configurarRastreamentoDeclarativo e iniciarAnaliticos', () => {
    it('captura cliques declarativos inclusive em filhos e ignora vazios ou alvos inválidos', () => {
      const umamiFake = criarUmamiFake();
      window.umami = umamiFake.umami;

      const raiz = document.createElement('div');
      raiz.innerHTML = `
        <button id="btn-cta" data-umami-event="click-cta" data-umami-event-tipo="primario">CTA</button>
        <a id="link-pai" href="#" data-umami-event="download-app" data-umami-event-loja="appstore">
          <span id="icone">Ícone</span>
        </a>
        <button id="btn-normal">Sem evento</button>
        <button id="btn-vazio" data-umami-event="">Vazio</button>
      `;

      iniciarAnaliticos({
        elementoRaiz: raiz,
        rastrearVisualizacaoAutomatica: true,
        rastrearLinksAutomaticos: false,
        alvoGlobalErros: null,
      });

      raiz.querySelector('#btn-cta').click();
      raiz.querySelector('#icone').click();
      raiz.querySelector('#btn-normal').click();
      raiz.querySelector('#btn-vazio').click();

      expect(umamiFake.pageviews).toHaveLength(1);
      expect(umamiFake.eventos).toEqual([
        { nome: 'click-cta', dados: { tipo: 'primario' } },
        { nome: 'download-app', dados: { loja: 'appstore' } },
      ]);

      configurarRastreamentoDeclarativo(null);
      configurarRastreamentoDeclarativo({});
      configurarRastreamentoDeclarativo(raiz);
      const raizSemClosest = {
        addEventListener: (_ev, handler) => handler({ target: {} }),
      };
      expect(() => configurarRastreamentoDeclarativo(raizSemClosest)).not.toThrow();

      const eventosErro = [];
      iniciarAnaliticos({
        elementoRaiz: null,
        alvoGlobalErros: {
          addEventListener: (tipo) => eventosErro.push(tipo),
          removeEventListener: () => {},
        },
      });
      expect(eventosErro).toContain('error');
      expect(eventosErro).toContain('unhandledrejection');
    });
  });

  describe('configurarRastreamentoAutomaticoLinks e classificarLink', () => {
    it('classifica links externos, internos, âncoras, mailto, tel, downloads e evita duplicar declarativos', () => {
      const umamiFake = criarUmamiFake();
      window.umami = umamiFake.umami;

      const raiz = document.createElement('div');
      raiz.innerHTML = `
        <a id="ext" href="https://instagram.com/arestaclimb">Instagram</a>
        <a id="int" href="/download">Download</a>
        <a id="anc" href="#como-funciona">Como Funciona</a>
        <a id="mail" href="mailto:contato@arestaclimb.com" aria-label="Email"></a>
        <a id="tel" href="tel:+5511999999999" title="Telefone"></a>
        <a id="pdf" href="/arquivos/manual.pdf"></a>
        <a id="custom" href="https://chat.whatsapp.com/123" data-umami-event="join-whatsapp">WhatsApp</a>
        <a id="vazio" href="">Vazio</a>
        <a id="hash" href="#">Hash</a>
        <a id="js" href="javascript:void(0)">JS</a>
        <span id="fora-link">Texto</span>
      `;

      configurarRastreamentoDeclarativo(raiz);
      configurarRastreamentoAutomaticoLinks(raiz);
      configurarRastreamentoAutomaticoLinks(raiz);
      // Previne navegação real do jsdom ao simular cliques em <a> mantendo o bubbling de eventos
      raiz.addEventListener('click', (evento) => evento.preventDefault());

      raiz.querySelector('#ext').click();
      raiz.querySelector('#int').click();
      raiz.querySelector('#anc').click();
      raiz.querySelector('#mail').click();
      raiz.querySelector('#tel').click();
      raiz.querySelector('#pdf').click();
      raiz.querySelector('#custom').click();
      raiz.querySelector('#vazio').click();
      raiz.querySelector('#hash').click();
      raiz.querySelector('#js').click();
      raiz.querySelector('#fora-link').click();

      expect(umamiFake.eventos).toEqual([
        { nome: 'link-externo', dados: { url: 'https://instagram.com/arestaclimb', dominio: 'instagram.com', texto: 'Instagram' } },
        { nome: 'link-interno', dados: { destino: '/download', texto: 'Download' } },
        { nome: 'link-ancora', dados: { ancora: '#como-funciona', texto: 'Como Funciona' } },
        { nome: 'contato-email', dados: { email: 'contato@arestaclimb.com', texto: 'Email' } },
        { nome: 'contato-telefone', dados: { telefone: '+5511999999999', texto: 'Telefone' } },
        { nome: 'download-arquivo', dados: { url: '/arquivos/manual.pdf' } },
        { nome: 'join-whatsapp', dados: {} },
      ]);

      configurarRastreamentoAutomaticoLinks(null);
      configurarRastreamentoAutomaticoLinks({});
      const raizSemClosest = {
        addEventListener: (_ev, handler) => handler({ target: {} }),
      };
      expect(() => configurarRastreamentoAutomaticoLinks(raizSemClosest)).not.toThrow();

      expect(classificarLink(null)).toBeNull();
      expect(classificarLink({})).toBeNull();
      expect(classificarLink(document.createElement('div'))).toBeNull();

      const ancoraMesmaPagina = document.createElement('a');
      ancoraMesmaPagina.setAttribute('href', '/index.html#recursos');
      ancoraMesmaPagina.textContent = 'Recursos';
      expect(classificarLink(ancoraMesmaPagina, '', '/index.html')).toEqual({
        nomeEvento: 'link-ancora',
        dadosEvento: { ancora: '#recursos', texto: 'Recursos' },
      });

      const urlInvalida = document.createElement('a');
      urlInvalida.setAttribute('href', 'http://[invalido');
      expect(classificarLink(urlInvalida)).toBeNull();
    });
  });
});
