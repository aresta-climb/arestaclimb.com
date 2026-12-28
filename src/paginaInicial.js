/**
 * Lógica Interativa da Página Inicial Oficial do Aresta Climb.
 * Tema Claro/Escuro, Vitrine interativa do app, FAQ expansível e Modal de QR Code.
 */

import {
  CHAVE_TEMA,
  obterTemaPreferido,
  definirTema,
  alternarTema,
  iniciarTema,
} from './tema.js';
import './analiticosUmami.js';
import { inicializarMonitoramentoErrosSentry } from './telemetria.js';

export { CHAVE_TEMA, obterTemaPreferido, definirTema, alternarTema, iniciarTema };

inicializarMonitoramentoErrosSentry({ servico: 'aresta-web' });

export const ITENS_VITRINE = [
  {
    id: 'croqui',
    titulo: 'Croqui Interativo na Foto',
    selo: 'Toque na linha e abra a via',
    descricao:
      'Navegue visualmente pelas paredes e setores. Toque nas linhas das vias para ver o grau, proteções, fotos e histórico de conquista.',
    imagem: '/assets/app/croqui-interativo.png',
  },
  {
    id: 'setores',
    titulo: 'Explorar Setores e Picos',
    selo: 'Todos os picos organizados',
    descricao:
      'Encontre picos de escalada esportiva, tradicional e boulders com mapas, orientações de acesso, trilha e regras do local.',
    imagem: '/assets/app/setor-principal.png',
  },
  {
    id: 'detalhe',
    titulo: 'Ficha da Via & Beta',
    selo: 'Grau, proteção e história',
    descricao:
      'Informações detalhadas sobre extensão, tipo de rocha, número de costuras, conquistadores e recomendações de segurança.',
    imagem: '/assets/app/pedra-grande.png',
  },
  {
    id: 'offline',
    titulo: '100% Salvo Offline',
    selo: 'Disponível mesmo sem sinal',
    descricao:
      'Baixe o pacote completo do pico antes de sair da cidade. Mapas, fotos, croquis e acessos funcionam sem internet.',
    imagem: '/assets/app/explorar-locais.png',
  },
];

/**
 * Alterna a aba ativa na vitrine interativa do aplicativo.
 *
 * @param {number} indice
 * @param {NodeListOf<Element>} abas
 * @param {HTMLImageElement | null} elementoImagem
 * @param {HTMLElement | null} elementoSelo
 */
export function selecionarAbaVitrine(indice, abas, elementoImagem, elementoSelo) {
  const item = ITENS_VITRINE[indice];
  if (!item) return;

  abas.forEach((aba, i) => {
    const ativa = i === indice;
    aba.classList.toggle('active', ativa);
    aba.setAttribute('aria-selected', String(ativa));
  });

  const abaAtiva = abas[indice];
  const tituloAba = abaAtiva?.getAttribute('data-titulo') || item.titulo;
  const seloAba = abaAtiva?.getAttribute('data-selo') || item.selo;

  if (elementoImagem) {
    elementoImagem.src = item.imagem;
    elementoImagem.alt = tituloAba;
    elementoImagem.classList.remove('fade-in');
    void elementoImagem.offsetWidth;
    elementoImagem.classList.add('fade-in');
  }

  if (elementoSelo) {
    elementoSelo.textContent = seloAba;
  }
}

/**
 * Inicializa os controles de clique e teclado da vitrine interativa.
 */
export function iniciarVitrine(documento = document) {
  const abas = documento.querySelectorAll('.showcase-tab');
  const elementoImagem = documento.getElementById('showcase-screen');
  const elementoSelo = documento.getElementById('showcase-badge');

  if (!abas.length) return;

  abas.forEach((aba, indice) => {
    aba.addEventListener('click', () => {
      selecionarAbaVitrine(indice, abas, elementoImagem, elementoSelo);
    });

    aba.addEventListener('keydown', (evento) => {
      let proximoIndice = null;
      if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') {
        proximoIndice = (indice + 1) % abas.length;
      } else if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') {
        proximoIndice = (indice - 1 + abas.length) % abas.length;
      } else if (evento.key === 'Home') {
        proximoIndice = 0;
      } else if (evento.key === 'End') {
        proximoIndice = abas.length - 1;
      }

      if (proximoIndice !== null) {
        evento.preventDefault();
        abas[proximoIndice].focus();
        selecionarAbaVitrine(proximoIndice, abas, elementoImagem, elementoSelo);
      }
    });
  });
}

/**
 * Inicializa o acordeão acessível de perguntas frequentes (FAQ).
 */
export function iniciarFaq(documento = document) {
  const perguntas = documento.querySelectorAll('.faq-question');
  if (!perguntas.length) return;

  perguntas.forEach((botao) => {
    botao.addEventListener('click', () => {
      const expandido = botao.getAttribute('aria-expanded') === 'true';
      const resposta = documento.getElementById(botao.getAttribute('aria-controls'));

      perguntas.forEach((outroBotao) => {
        if (outroBotao !== botao) {
          outroBotao.setAttribute('aria-expanded', 'false');
          const outraResposta = documento.getElementById(outroBotao.getAttribute('aria-controls'));
          if (outraResposta) {
            outraResposta.hidden = true;
          }
        }
      });

      botao.setAttribute('aria-expanded', String(!expandido));
      if (resposta) {
        resposta.hidden = expandido;
      }
    });
  });
}

/**
 * Inicializa o modal de QR Code no desktop.
 */
export function iniciarModalQr(documento = document) {
  const botoesAbrir = documento.querySelectorAll('#open-qr-modal, .btn-open-qr');
  const botoesFechar = documento.querySelectorAll('#close-qr-modal, .btn-close-qr');
  const modal = documento.getElementById('qr-modal');

  if (!modal) return;

  botoesAbrir.forEach((botao) => {
    botao.addEventListener('click', (evento) => {
      evento.preventDefault();
      modal.hidden = false;
    });
  });

  botoesFechar.forEach((botao) => {
    botao.addEventListener('click', () => {
      modal.hidden = true;
    });
  });

  modal.addEventListener('click', (evento) => {
    if (evento.target === modal) {
      modal.hidden = true;
    }
  });

  documento.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !modal.hidden) {
      modal.hidden = true;
    }
  });
}

/**
 * Inicialização completa da Página Inicial.
 */
export function configurarPaginaInicial(documento = document) {
  iniciarTema({ documento });
  iniciarVitrine(documento);
  iniciarFaq(documento);
  iniciarModalQr(documento);
}

/**
 * Vincula a inicialização da Página Inicial ao ciclo de vida do DOM.
 */
export function iniciarPaginaInicial(documento = document) {
  if (documento.readyState === 'loading') {
    documento.addEventListener('DOMContentLoaded', () => configurarPaginaInicial(documento));
  } else {
    configurarPaginaInicial(documento);
  }
}

iniciarPaginaInicial(document);
