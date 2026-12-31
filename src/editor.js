import './editor.css';
import './tema.js';
import './analiticosUmami.js';
import {
  enviarExcecaoSentryWeb,
  inicializarMonitoramentoErrosSentry,
} from './telemetria.js';

inicializarMonitoramentoErrosSentry({ servico: 'aresta-editor-web' });

/**
 * Configura a exibição temporária da mensagem de agradecimento nos botões de download do Editor.
 *
 * @param {Document} [documento]
 */
export function configurarBotaoDownload(documento = document) {
  const mensagemObrigado = documento.getElementById('thank-you-msg');
  if (!mensagemObrigado) return;

  const botoesDownload = documento.querySelectorAll(
    '#download-btn, #download-btn-windows, #download-btn-macos, #download-btn-macos-arm64, #download-btn-macos-intel, #download-btn-linux, .store-badge-mac',
  );

  let temporizadorId = null;
  botoesDownload.forEach((botao) => {
    botao.addEventListener('click', () => {
      mensagemObrigado.style.display = 'block';
      if (temporizadorId) clearTimeout(temporizadorId);
      temporizadorId = setTimeout(() => {
        mensagemObrigado.style.display = 'none';
      }, 8000);
    });
  });
}

/**
 * Detecta o sistema operacional desktop do visitante para pré-selecionar a aba.
 *
 * @param {string} [userAgent]
 * @returns {'windows' | 'macos' | 'linux'}
 */
export function detectarPlataformaDesktop(userAgent = navigator.userAgent) {
  if (!userAgent || typeof userAgent !== 'string') {
    return 'windows';
  }

  const ua = userAgent.toLowerCase();
  if (/macintosh|mac os x/i.test(ua) && !/iphone|ipad|ipod/i.test(ua)) {
    return 'macos';
  }
  if (/linux|x11/i.test(ua) && !/android/i.test(ua)) {
    return 'linux';
  }

  return 'windows';
}

/**
 * Inicializa a navegação por abas de plataforma com suporte WAI-ARIA e teclado.
 *
 * @param {string} [plataformaInicial]
 * @param {Document} [documento]
 */
export function configurarAbasPlataforma(plataformaInicial, documento = document) {
  const abas = Array.from(documento.querySelectorAll('.platform-tab-btn[role="tab"]'));
  const paineis = Array.from(documento.querySelectorAll('.platform-tab-panel[role="tabpanel"]'));

  if (!abas.length || !paineis.length) return;

  const plataformaAlvo = plataformaInicial || detectarPlataformaDesktop();

  function ativarAba(abaAtivar, deveFocar = false) {
    const plataforma = abaAtivar.getAttribute('data-platform');

    abas.forEach((aba) => {
      const selecionada = aba === abaAtivar;
      aba.setAttribute('aria-selected', String(selecionada));
      aba.classList.toggle('active', selecionada);
      aba.setAttribute('tabindex', selecionada ? '0' : '-1');
    });

    paineis.forEach((painel) => {
      const corresponde = painel.getAttribute('id') === `panel-${plataforma}`;
      if (corresponde) {
        painel.removeAttribute('hidden');
        painel.classList.add('active');
      } else {
        painel.setAttribute('hidden', '');
        painel.classList.remove('active');
      }
    });

    if (deveFocar) {
      abaAtivar.focus();
    }
  }

  const abaInicial =
    abas.find((aba) => aba.getAttribute('data-platform') === plataformaAlvo) || abas[0];
  const seloRecomendado = abaInicial.querySelector('.tab-badge-recomended');
  if (seloRecomendado) {
    seloRecomendado.style.display = 'inline-flex';
  }

  ativarAba(abaInicial);

  abas.forEach((aba, indice) => {
    aba.addEventListener('click', () => ativarAba(aba));

    aba.addEventListener('keydown', (evento) => {
      let indiceAlvo = null;
      if (evento.key === 'ArrowRight') {
        indiceAlvo = (indice + 1) % abas.length;
      } else if (evento.key === 'ArrowLeft') {
        indiceAlvo = (indice - 1 + abas.length) % abas.length;
      } else if (evento.key === 'Home') {
        indiceAlvo = 0;
      } else if (evento.key === 'End') {
        indiceAlvo = abas.length - 1;
      }

      if (indiceAlvo !== null) {
        evento.preventDefault();
        ativarAba(abas[indiceAlvo], true);
      }
    });
  });
}

/**
 * Configura os botões de cópia de comandos de terminal com reporte de erro ao Sentry.
 *
 * @param {{
 *   documento?: Document,
 *   clipboard?: { writeText: (texto: string) => Promise<void> } | null,
 *   executarComandoCopia?: (comando: string) => boolean,
 *   opcoesSentry?: object,
 * }} [opcoes]
 */
export function configurarCopiaAreaTransferencia(opcoes = {}) {
  const documento = opcoes.documento || document;
  const clipboard = opcoes.clipboard !== undefined ? opcoes.clipboard : navigator.clipboard;
  const botoesCopia = documento.querySelectorAll('.btn-copy-cmd');

  botoesCopia.forEach((botao) => {
    botao.addEventListener('click', async () => {
      const seletorAlvo = botao.getAttribute('data-clipboard-target');
      const elementoAlvo = seletorAlvo ? documento.querySelector(seletorAlvo) : null;
      const textoCopiar = elementoAlvo ? elementoAlvo.textContent.trim() : '';

      if (!textoCopiar) return;

      try {
        if (clipboard && typeof clipboard.writeText === 'function') {
          await clipboard.writeText(textoCopiar);
        } else {
          const areaTemporaria = documento.createElement('textarea');
          areaTemporaria.value = textoCopiar;
          documento.body.appendChild(areaTemporaria);
          areaTemporaria.select();
          documento.execCommand('copy');
          documento.body.removeChild(areaTemporaria);
        }

        const spanTexto = botao.querySelector('.btn-copy-text');
        if (spanTexto) {
          const textoOriginal = spanTexto.textContent;
          spanTexto.textContent = botao.getAttribute('data-msg-copiado') || '✓ Copiado!';
          botao.classList.add('copied');

          setTimeout(() => {
            spanTexto.textContent = textoOriginal;
            botao.classList.remove('copied');
          }, 2500);
        }
      } catch (erro) {
        await enviarExcecaoSentryWeb(erro, {
          servico: 'aresta-editor-web',
          ...opcoes.opcoesSentry,
        });
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  configurarBotaoDownload();
  configurarAbasPlataforma();
  configurarCopiaAreaTransferencia();
});
