import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  configurarBotaoDownload,
  detectarPlataformaDesktop,
  configurarAbasPlataforma,
  configurarCopiaAreaTransferencia,
} from './editor.js';
import { criarClipboardFake } from './fakes/ambienteNavegadorFake.js';
import { criarFetchFake } from './fakes/fetchFake.js';

describe('editor.js — Download, Detecção de Plataforma, Abas e Clipboard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `
      <a href="#" id="download-btn">Baixar</a>
      <a href="#" id="download-btn-macos-arm64" class="store-badge-mac">ARM64</a>
      <a href="#" id="download-btn-macos-intel" class="store-badge-mac">Intel</a>
      <div id="thank-you-msg" style="display: none;">Obrigado!</div>
    `;
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('exibe mensagem de agradecimento ao clicar em download e oculta após 8 segundos', () => {
    configurarBotaoDownload();

    const botao = document.getElementById('download-btn');
    const botaoIntel = document.getElementById('download-btn-macos-intel');
    const mensagem = document.getElementById('thank-you-msg');

    botao.click();
    expect(mensagem.style.display).toBe('block');

    botaoIntel.click();
    expect(mensagem.style.display).toBe('block');

    vi.advanceTimersByTime(8000);
    expect(mensagem.style.display).toBe('none');

    document.body.innerHTML = '';
    expect(() => configurarBotaoDownload()).not.toThrow();
  });

  it('detecta macOS, Linux e Windows corretamente excluindo iOS e Android', () => {
    expect(
      detectarPlataformaDesktop('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'),
    ).toBe('macos');
    expect(
      detectarPlataformaDesktop('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),
    ).toBe('windows');
    expect(detectarPlataformaDesktop('Mozilla/5.0 (X11; Ubuntu; Linux x86_64)')).toBe('linux');
    expect(detectarPlataformaDesktop('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe('windows');
    expect(detectarPlataformaDesktop('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(detectarPlataformaDesktop('')).toBe('windows');
    expect(detectarPlataformaDesktop(null)).toBe('windows');
    expect(detectarPlataformaDesktop(123)).toBe('windows');
    expect(['windows', 'macos', 'linux']).toContain(detectarPlataformaDesktop());
  });

  it('alterna abas de plataforma por inicialização, clique e teclado WAI-ARIA', () => {
    document.body.innerHTML = `
      <div class="platform-tabs-nav" role="tablist">
        <button role="tab" id="tab-btn-windows" aria-controls="panel-windows" aria-selected="true" class="platform-tab-btn active" data-platform="windows">
          Windows <span class="tab-badge-recomended" style="display:none">Seu sistema</span>
        </button>
        <button role="tab" id="tab-btn-macos" aria-controls="panel-macos" aria-selected="false" class="platform-tab-btn" data-platform="macos">
          macOS <span class="tab-badge-recomended" style="display:none">Seu sistema</span>
        </button>
        <button role="tab" id="tab-btn-linux" aria-controls="panel-linux" aria-selected="false" class="platform-tab-btn" data-platform="linux">
          Linux <span class="tab-badge-recomended" style="display:none">Seu sistema</span>
        </button>
      </div>
      <div role="tabpanel" id="panel-windows" class="platform-tab-panel active">Win</div>
      <div role="tabpanel" id="panel-macos" class="platform-tab-panel" hidden>Mac</div>
      <div role="tabpanel" id="panel-linux" class="platform-tab-panel" hidden>Linux</div>
    `;

    configurarAbasPlataforma('linux');
    const tabWin = document.getElementById('tab-btn-windows');
    const tabMac = document.getElementById('tab-btn-macos');
    const tabLinux = document.getElementById('tab-btn-linux');

    expect(tabLinux.getAttribute('aria-selected')).toBe('true');
    expect(tabLinux.querySelector('.tab-badge-recomended').style.display).toBe('inline-flex');

    tabMac.click();
    expect(tabMac.getAttribute('aria-selected')).toBe('true');

    tabWin.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(tabMac.getAttribute('aria-selected')).toBe('true');

    tabMac.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(tabLinux.getAttribute('aria-selected')).toBe('true');

    tabLinux.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(tabMac.getAttribute('aria-selected')).toBe('true');

    tabMac.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(tabWin.getAttribute('aria-selected')).toBe('true');

    tabWin.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(tabWin.getAttribute('aria-selected')).toBe('true');

    document.body.innerHTML = `
      <button role="tab" class="platform-tab-btn" data-platform="windows">Win</button>
      <div role="tabpanel" id="panel-windows" class="platform-tab-panel">Win</div>
    `;
    configurarAbasPlataforma('inexistente');
    configurarAbasPlataforma();
    expect(document.querySelector('.platform-tab-btn').getAttribute('aria-selected')).toBe('true');

    document.body.innerHTML = '';
    expect(() => configurarAbasPlataforma()).not.toThrow();
  });

  it('copia comando via ClipboardFake, usa fallback execCommand e reporta falha ao Sentry', async () => {
    const comandoFlatpak =
      'flatpak install https://serving.arestaclimb.com/flatpak/com.arestaclimb.Editor.flatpakref';
    document.body.innerHTML = `
      <code id="flatpak-install-cmd">${comandoFlatpak}</code>
      <button id="btn-copy-flatpak" class="btn-copy-cmd" data-clipboard-target="#flatpak-install-cmd">
        <span class="btn-copy-text">Copiar</span>
      </button>
      <button id="btn-sem-span" class="btn-copy-cmd" data-clipboard-target="#flatpak-install-cmd">Sem span</button>
      <button id="btn-sem-alvo" class="btn-copy-cmd" data-clipboard-target="#inexistente">Vazio</button>
      <button id="btn-sem-attr" class="btn-copy-cmd">Sem attr</button>
    `;

    const clipboardFake = criarClipboardFake();
    configurarCopiaAreaTransferencia({ clipboard: clipboardFake.clipboard });

    const btn = document.getElementById('btn-copy-flatpak');
    const span = btn.querySelector('.btn-copy-text');

    btn.click();
    await Promise.resolve();
    expect(clipboardFake.ultimoTexto()).toBe(comandoFlatpak);
    expect(span.textContent).toBe('✓ Copiado!');
    expect(btn.classList.contains('copied')).toBe(true);

    vi.advanceTimersByTime(2500);
    expect(span.textContent).toBe('Copiar');
    expect(btn.classList.contains('copied')).toBe(false);

    // Respeita mensagem localizada via data-msg-copiado
    btn.setAttribute('data-msg-copiado', '✓ Copied!');
    btn.click();
    await Promise.resolve();
    expect(span.textContent).toBe('✓ Copied!');
    vi.advanceTimersByTime(2500);
    expect(span.textContent).toBe('Copiar');

    document.getElementById('btn-sem-span').click();
    await Promise.resolve();
    document.getElementById('btn-sem-alvo').click();
    document.getElementById('btn-sem-attr').click();

    // Fallback sem navigator.clipboard
    document.body.innerHTML = `
      <code id="flatpak-install-cmd">${comandoFlatpak}</code>
      <button id="btn-copy-fallback" class="btn-copy-cmd" data-clipboard-target="#flatpak-install-cmd">
        <span class="btn-copy-text">Copiar</span>
      </button>
    `;
    const comandosExecutados = [];
    const docComExecCommand = {
      body: document.body,
      querySelector: (s) => document.querySelector(s),
      querySelectorAll: (s) => document.querySelectorAll(s),
      createElement: (t) => document.createElement(t),
      execCommand: (cmd) => {
        comandosExecutados.push(cmd);
        return true;
      },
    };
    configurarCopiaAreaTransferencia({
      documento: docComExecCommand,
      clipboard: null,
    });
    document.getElementById('btn-copy-fallback').click();
    await Promise.resolve();
    expect(comandosExecutados).toEqual(['copy']);

    // Erro de clipboard reportado ao Sentry
    document.body.innerHTML = `
      <code id="flatpak-install-cmd">${comandoFlatpak}</code>
      <button id="btn-copy-erro" class="btn-copy-cmd" data-clipboard-target="#flatpak-install-cmd">Copiar</button>
    `;
    const clipboardErro = criarClipboardFake({ erroAoCopiar: new Error('Permissão negada') });
    const fetchSentry = criarFetchFake({
      rotas: { 'https://o1.ingest.sentry.io/api/99/envelope/*': { status: 200 } },
    });
    configurarCopiaAreaTransferencia({
      clipboard: clipboardErro.clipboard,
      opcoesSentry: {
        dsn: 'https://pub@o1.ingest.sentry.io/99',
        fetchImpl: fetchSentry.fetch,
      },
    });
    document.getElementById('btn-copy-erro').click();
    await Promise.resolve();
    await Promise.resolve();
    expect(fetchSentry.requisicoes).toHaveLength(1);
  });

  it('inicializa todos os componentes no evento DOMContentLoaded', () => {
    expect(() => document.dispatchEvent(new Event('DOMContentLoaded'))).not.toThrow();
  });
});
