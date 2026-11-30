import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { configurarMenuDaLanding } from './landing.js';

describe('Menu móvel da página inicial', () => {
  let menu;

  beforeEach(() => {
    const html = readFileSync('index.html', 'utf8');
    document.body.innerHTML = new DOMParser().parseFromString(html, 'text/html').body.innerHTML;
    menu = document.querySelector('.premiumMobileMenu');
    menu.open = true;
    configurarMenuDaLanding(menu);
  });

  it('fecha o menu ao escolher uma seção', () => {
    menu.querySelector('a[href="#contribuir"]').click();
    expect(menu.open).toBe(false);
  });

  it('fecha o menu ao clicar fora dele', () => {
    document.querySelector('h1').click();
    expect(menu.open).toBe(false);
  });

  it('fecha o menu com Escape e devolve o foco ao controle', () => {
    menu.querySelector('a').focus();
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(menu.querySelector('summary'));
  });

  it('mantém o menu aberto ao interagir com conteúdo que não é link', () => {
    menu.querySelector('div').click();
    expect(menu.open).toBe(true);
  });

  it('mantém o menu aberto ao pressionar Tab', () => {
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(menu.open).toBe(true);
  });

  it('ignora Escape quando o menu já está fechado', () => {
    menu.open = false;
    document.querySelector('#themeToggle').focus();
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.activeElement.id).toBe('themeToggle');
  });
});

describe('Cabeçalho durante a rolagem', () => {
  let barra;
  let janela;

  beforeEach(async () => {
    const { configurarRolagemDaLanding } = await import('./landing.js');
    const html = readFileSync('index.html', 'utf8');
    const pagina = new DOMParser().parseFromString(html, 'text/html');
    barra = pagina.querySelector('.navWrap');
    janela = new EventTarget();
    janela.scrollY = 0;
    configurarRolagemDaLanding(barra, janela);
  });

  function rolar(posicao) {
    janela.scrollY = posicao;
    janela.dispatchEvent(new Event('scroll'));
  }

  it('recolhe o cabeçalho ao rolar para baixo longe do início', () => {
    rolar(200);
    expect(barra.classList.contains('is-hidden')).toBe(true);
  });

  it('mostra o cabeçalho ao rolar para cima', () => {
    rolar(390);
    rolar(350);
    expect(barra.classList.contains('is-hidden')).toBe(false);
  });

  it('mantém o cabeçalho visível perto do início', () => {
    rolar(80);
    expect(barra.classList.contains('is-hidden')).toBe(false);
  });

  it('mantém o cabeçalho visível enquanto o menu está aberto', () => {
    barra.querySelector('details').open = true;
    rolar(200);
    expect(barra.classList.contains('is-hidden')).toBe(false);
  });
});
