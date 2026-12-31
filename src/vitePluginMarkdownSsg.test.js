import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  injetarMarkdownPrerenderizado,
  pluginMarkdownSsg,
  reescreverAncoraPrivacidadeWeb,
} from './vitePluginMarkdownSsg.js';

describe('vitePluginMarkdownSsg — Pré-renderização Estática de Páginas Markdown', () => {
  it('reescreve href="#privacy-policy" apenas em termos-de-uso*.md conforme produto e idioma', () => {
    const htmlEntrada = '<p>Leia a <a href="#privacy-policy">Política</a> e <a href="#outra">Outra</a>.</p>';
    expect(reescreverAncoraPrivacidadeWeb(htmlEntrada, '/docs/en/termos-de-uso.md', 'en')).toBe(
      '<p>Leia a <a href="/en/politica-de-privacidade">Política</a> e <a href="#outra">Outra</a>.</p>',
    );
    expect(
      reescreverAncoraPrivacidadeWeb(htmlEntrada, 'docs/ar/termos-de-uso-fixalog.md', 'ar'),
    ).toBe(
      '<p>Leia a <a href="/ar/politica-de-privacidade-fixalog">Política</a> e <a href="#outra">Outra</a>.</p>',
    );
    expect(reescreverAncoraPrivacidadeWeb(htmlEntrada, '/docs/termos-de-uso.md', 'pt')).toBe(
      '<p>Leia a <a href="/politica-de-privacidade">Política</a> e <a href="#outra">Outra</a>.</p>',
    );
    expect(reescreverAncoraPrivacidadeWeb(htmlEntrada, '/docs/en/contato.md', 'en')).toBe(
      htmlEntrada,
    );
  });
  it('retorna o HTML intacto quando não possui atributo data-doc', () => {
    const htmlLanding = '<!doctype html><html><body><main>Início</main></body></html>';
    expect(injetarMarkdownPrerenderizado(htmlLanding, path.resolve('public'))).toBe(htmlLanding);
  });

  it('renderiza o arquivo Markdown em #markdown-container e marca data-prerenderizado="true"', () => {
    const pastaTemp = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-ssg-'));
    try {
      const dirDocs = path.join(pastaTemp, 'docs');
      fs.mkdirSync(dirDocs, { recursive: true });
      fs.writeFileSync(
        path.join(dirDocs, 'exemplo.md'),
        '# Termos Oficiais\n\nTexto **importante** para escaladores.\n\n<script>alert(1)</script>\n\n[link](javascript:alert(2))',
        'utf-8'
      );

      const htmlEntrada = [
        '<!doctype html><html><body>',
        '  <main class="content-area glass-panel" data-doc="/docs/exemplo.md">',
        '    <div id="markdown-container" class="markdown-body">',
        '      <div class="loader">Carregando documento...</div>',
        '    </div>',
        '  </main>',
        '</body></html>',
      ].join('\n');

      const htmlSaida = injetarMarkdownPrerenderizado(htmlEntrada, pastaTemp);
      expect(htmlSaida).toContain('data-prerenderizado="true"');
      expect(htmlSaida).toContain('<!--email_off-->');
      expect(htmlSaida).toContain('<!--/email_off-->');
      expect(htmlSaida).toContain('<h1>Termos Oficiais</h1>');
      expect(htmlSaida).toContain('<strong>importante</strong>');
      expect(htmlSaida).not.toContain('<script>alert(1)</script>');
      expect(htmlSaida).not.toContain('href="javascript:');
      expect(htmlSaida).not.toContain('Carregando documento...');
    } finally {
      fs.rmSync(pastaTemp, { recursive: true, force: true });
    }
  });

  it('falha explicitamente quando o arquivo Markdown apontado em data-doc não existe ou container está ausente', () => {
    const pastaTemp = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-ssg-erro-'));
    try {
      const htmlArquivoInexistente =
        '<main class="content-area" data-doc="/docs/ausente.md"><div id="markdown-container"><div class="loader">...</div></div></main>';
      expect(() => injetarMarkdownPrerenderizado(htmlArquivoInexistente, pastaTemp)).toThrow(
        /Arquivo Markdown referenciado em data-doc não encontrado/
      );

      const dirDocs = path.join(pastaTemp, 'docs');
      fs.mkdirSync(dirDocs, { recursive: true });
      fs.writeFileSync(path.join(dirDocs, 'ok.md'), '# Ok', 'utf-8');

      const htmlSemContainer = '<main class="content-area" data-doc="docs/ok.md"></main>';
      expect(() => injetarMarkdownPrerenderizado(htmlSemContainer, pastaTemp)).toThrow(
        /Container #markdown-container com \.loader não encontrado/
      );
    } finally {
      fs.rmSync(pastaTemp, { recursive: true, force: true });
    }
  });

  it('integra com hooks configResolved e transformIndexHtml do Vite sobre public/docs reais', () => {
    const pluginPadrao = pluginMarkdownSsg();
    const htmlTermos = fs.readFileSync(path.resolve('termos-de-uso.html'), 'utf-8');
    const transformadoPadrao = pluginPadrao.transformIndexHtml.handler(htmlTermos);
    expect(transformadoPadrao).toContain('data-prerenderizado="true"');
    expect(transformadoPadrao).toContain('TERMOS DE USO E ACEITAÇÃO DE RISCOS');

    pluginPadrao.configResolved({ publicDir: path.resolve('public') });
    const transformadoConfig = pluginPadrao.transformIndexHtml.handler(htmlTermos);
    expect(transformadoConfig).toContain('data-prerenderizado="true"');
  });
});
