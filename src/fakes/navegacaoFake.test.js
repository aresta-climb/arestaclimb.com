import { describe, it, expect } from 'vitest';
import {
  criarNavegacaoFake,
  criarDocumentoCicloVidaFake,
} from './navegacaoFake.js';

describe('navegacaoFake — Fake Determinístico de Navegação e Ciclo de Vida DOM', () => {
  it('deriva propriedades da URL inicial e registra redirecionamentos via location.replace sem mutar globais', () => {
    const nav = criarNavegacaoFake({
      href: 'https://app.arestaclimb.com/br_mg_igarape_pedra_grande?origem=instalador',
    });

    expect(nav.janela.location.hostname).toBe('app.arestaclimb.com');
    expect(nav.janela.location.pathname).toBe('/br_mg_igarape_pedra_grande');
    expect(nav.janela.location.search).toBe('?origem=instalador');
    expect(nav.janela.location.origin).toBe('https://app.arestaclimb.com');

    nav.janela.location.replace('https://apps.apple.com/app/id6776467893');

    expect(nav.substituicoes).toEqual(['https://apps.apple.com/app/id6776467893']);
    expect(nav.janela.location.href).toBe('https://apps.apple.com/app/id6776467893');
  });

  it('aceita sobrescritas explícitas de pathname/hostname/search e simula erro determinístico em replace()', () => {
    const nav = criarNavegacaoFake({
      pathname: '/editor/beta',
      hostname: 'arestaclimb.com',
      search: '?origem=instalador&thumbprint=abc',
      erroAoSubstituir: new Error('Navegação bloqueada'),
    });

    expect(nav.location.pathname).toBe('/editor/beta');
    expect(nav.location.hostname).toBe('arestaclimb.com');
    expect(nav.location.search).toBe('?origem=instalador&thumbprint=abc');
    expect(() => nav.location.replace('/destino')).toThrow('Navegação bloqueada');
    expect(nav.substituicoes).toEqual([]);
  });

  it('simula readyState e despacho determinístico de DOMContentLoaded delegando consultas ao DOM real', () => {
    document.body.innerHTML = '<main class="content-area"><div id="alvo">Conteúdo</div></main>';
    const docFake = criarDocumentoCicloVidaFake(document, 'loading');

    expect(docFake.documento.readyState).toBe('loading');
    expect(docFake.documento.getElementById('alvo').textContent).toBe('Conteúdo');
    expect(docFake.documento.querySelector('.content-area')).not.toBeNull();
    expect(docFake.documento.querySelectorAll('#alvo')).toHaveLength(1);
    expect(docFake.documento.createElement('span').tagName).toBe('SPAN');
    expect(docFake.documento.body).toBe(document.body);

    const execucoes = [];
    docFake.documento.addEventListener('DOMContentLoaded', () => execucoes.push('carregado'));
    expect(docFake.ouvintesRegistrados('DOMContentLoaded')).toBe(1);
    expect(docFake.ouvintesRegistrados('inexistente')).toBe(0);

    docFake.disparar('DOMContentLoaded');
    expect(docFake.documento.readyState).toBe('complete');
    expect(execucoes).toEqual(['carregado']);

    docFake.disparar('eventoSemOuvintes');
    expect(execucoes).toEqual(['carregado']);
  });
});
