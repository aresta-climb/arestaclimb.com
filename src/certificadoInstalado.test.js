import { describe, it, expect, beforeEach } from 'vitest';
import {
  THUMBPRINTS_VALIDOS,
  URL_REDIRECIONAMENTO_PADRAO,
  processarParametrosCertificado,
  configurarCertificadoInstalado,
  iniciarCertificadoInstalado,
} from './certificadoInstalado.js';
import { criarNavegacaoFake, criarDocumentoCicloVidaFake } from './fakes/navegacaoFake.js';

const HASH_TESTE_VALIDA = '07cb2e37f8492a84ab3c62961635074c11053a6a075aad025da2ab6d76fad068';

describe('certificadoInstalado.js — Validação de Instalação do Certificado Beta', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="loading-state" style="display: block;">Verificando...</div>
      <div id="success-state" style="display: none;">
        <span id="cert-thumbprint-display"></span>
        <a id="btn-instalar-appinstaller" href="#">Instalar</a>
      </div>
      <div id="error-state" style="display: none;">
        <span id="error-thumbprint-display"></span>
        <a id="btn-voltar-instrucoes" href="#">Voltar</a>
      </div>
    `;
  });

  it('redireciona via NavegacaoFake quando chamada sem parâmetros ou com origem inválida', () => {
    const nav1 = criarNavegacaoFake();
    const res1 = processarParametrosCertificado({
      search: '',
      doc: document,
      win: nav1.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(res1.estado).toBe('redirecionado');
    expect(nav1.substituicoes).toEqual([URL_REDIRECIONAMENTO_PADRAO]);

    const nav2 = criarNavegacaoFake();
    const res2 = processarParametrosCertificado({
      search: `?origem=manual&thumbprint=${HASH_TESTE_VALIDA}`,
      doc: document,
      win: nav2.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(res2.estado).toBe('redirecionado');
    expect(nav2.substituicoes).toEqual([URL_REDIRECIONAMENTO_PADRAO]);

    const navEn = criarNavegacaoFake({
      href: 'https://arestaclimb.com/en/editor/beta/certificado-instalado/',
    });
    const resEn = processarParametrosCertificado({
      search: '',
      doc: document,
      win: navEn.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(resEn.estado).toBe('redirecionado');
    expect(navEn.substituicoes).toEqual(['/en/editor/beta/']);

    expect(
      processarParametrosCertificado({
        search: `?origem=instalador&thumbprint=${HASH_TESTE_VALIDA}`,
      }).estado,
    ).toBe('sucesso');
    expect(THUMBPRINTS_VALIDOS.has(HASH_TESTE_VALIDA)).toBe(true);
  });

  it('exibe estado de sucesso para thumbprint válido (minúsculo e maiúsculo)', () => {
    const nav = criarNavegacaoFake();
    const res = processarParametrosCertificado({
      search: `?origem=instalador&thumbprint=${HASH_TESTE_VALIDA.toUpperCase()}`,
      doc: document,
      win: nav.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });

    expect(res).toEqual({ estado: 'sucesso', thumbprint: HASH_TESTE_VALIDA });
    expect(nav.substituicoes).toEqual([]);
    expect(document.getElementById('loading-state').style.display).toBe('none');
    expect(document.getElementById('success-state').style.display).toBe('block');
    expect(document.getElementById('error-state').style.display).toBe('none');
    expect(document.getElementById('cert-thumbprint-display').textContent).toBe(HASH_TESTE_VALIDA);
  });

  it('exibe estado de erro quando thumbprint é divergente ou ausente', () => {
    const nav = criarNavegacaoFake();
    const hashInvalida = 'deadbeef';
    const res1 = processarParametrosCertificado({
      search: `?origem=instalador&thumbprint=${hashInvalida}`,
      doc: document,
      win: nav.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(res1).toEqual({ estado: 'erro', thumbprint: hashInvalida });
    expect(document.getElementById('error-state').style.display).toBe('block');
    expect(document.getElementById('error-thumbprint-display').textContent).toBe(hashInvalida);

    const res2 = processarParametrosCertificado({
      search: '?origem=instalador',
      doc: document,
      win: nav.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(res2).toEqual({ estado: 'erro', thumbprint: '' });
    expect(document.getElementById('error-thumbprint-display').textContent).toContain('nenhuma');

    document
      .getElementById('error-thumbprint-display')
      .setAttribute('data-msg-sem-thumbprint', '(no thumbprint provided)');
    processarParametrosCertificado({
      search: '?origem=instalador',
      doc: document,
      win: nav.janela,
      thumbprintsValidos: new Set([HASH_TESTE_VALIDA]),
    });
    expect(document.getElementById('error-thumbprint-display').textContent).toBe(
      '(no thumbprint provided)',
    );
  });

  it('lida com elementos opcionais ausentes, doc/win nulos e ciclo DOMContentLoaded', () => {
    document.body.innerHTML = '<div>Sem elementos</div>';
    const nav = criarNavegacaoFake({
      search: `?origem=instalador&thumbprint=${HASH_TESTE_VALIDA}`,
    });
    expect(
      processarParametrosCertificado({
        search: nav.location.search,
        doc: document,
        win: nav.janela,
      }).estado,
    ).toBe('sucesso');
    expect(
      processarParametrosCertificado({
        search: '?origem=instalador&thumbprint=invalido',
        doc: document,
        win: nav.janela,
      }).estado,
    ).toBe('erro');
    expect(processarParametrosCertificado({ search: '', doc: null, win: null }).estado).toBe(
      'redirecionado',
    );
    expect(
      processarParametrosCertificado({
        search: `?origem=instalador&thumbprint=${HASH_TESTE_VALIDA}`,
        doc: null,
        win: null,
      }).estado,
    ).toBe('sucesso');

    document.body.innerHTML = `
      <div id="loading-state"></div>
      <div id="success-state" style="display:none;"></div>
      <div id="error-state" style="display:none;"></div>
    `;
    const docLoading = criarDocumentoCicloVidaFake(document, 'loading');
    const eventos = [];
    const alvoErros = {
      addEventListener: (tipo) => eventos.push(tipo),
      removeEventListener: () => {},
    };
    iniciarCertificadoInstalado(docLoading.documento, {
      win: nav.janela,
      alvoGlobalErros: alvoErros,
    });
    expect(docLoading.ouvintesRegistrados('DOMContentLoaded')).toBe(1);
    docLoading.disparar('DOMContentLoaded');
    expect(document.getElementById('success-state').style.display).toBe('block');
    expect(eventos).toContain('error');
    expect(eventos).toContain('unhandledrejection');

    expect(configurarCertificadoInstalado({ win: nav.janela }).estado).toBe('sucesso');
    expect(
      configurarCertificadoInstalado({
        search: `?origem=instalador&thumbprint=${HASH_TESTE_VALIDA}`,
        alvoGlobalErros: alvoErros,
      }).estado,
    ).toBe('sucesso');
    expect(
      configurarCertificadoInstalado({
        win: nav.janela,
        search: '?origem=instalador&thumbprint=outro',
      }).estado,
    ).toBe('erro');
    iniciarCertificadoInstalado(document, {
      win: nav.janela,
      alvoGlobalErros: alvoErros,
    });
    iniciarCertificadoInstalado(null);
  });
});
