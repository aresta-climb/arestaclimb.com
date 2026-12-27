import { describe, it, expect } from 'vitest';
import {
  escaparHtml,
  ehUrlSeguraMarkdown,
  renderizarMarkdownSeguro,
} from './sanitizadorMarkdown.js';

describe('sanitizadorMarkdown.js — Renderização Markdown Resistente a XSS', () => {
  it('escapa caracteres especiais HTML e trata valores nulos ou indefinidos', () => {
    expect(escaparHtml(null)).toBe('');
    expect(escaparHtml(undefined)).toBe('');
    expect(escaparHtml('<script>alert("xss" & \'1\')</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;',
    );
  });

  it('permite apenas URLs seguras e rejeita esquemas perigosos ou ofuscados', () => {
    expect(ehUrlSeguraMarkdown('https://arestaclimb.com/termos')).toBe(true);
    expect(ehUrlSeguraMarkdown('http://localhost:5173/docs')).toBe(true);
    expect(ehUrlSeguraMarkdown('mailto:contato@arestaclimb.com')).toBe(true);
    expect(ehUrlSeguraMarkdown('/politica-de-privacidade')).toBe(true);
    expect(ehUrlSeguraMarkdown('/docs/versao:1')).toBe(true);
    expect(ehUrlSeguraMarkdown('#secao-privacidade')).toBe(true);
    expect(ehUrlSeguraMarkdown('#secao:1')).toBe(true);
    expect(ehUrlSeguraMarkdown('./guia.md')).toBe(true);
    expect(ehUrlSeguraMarkdown('./guia:v1.md')).toBe(true);
    expect(ehUrlSeguraMarkdown('../index.html')).toBe(true);
    expect(ehUrlSeguraMarkdown('../doc:v1.html')).toBe(true);
    expect(ehUrlSeguraMarkdown('docs/termos.md')).toBe(true);

    expect(ehUrlSeguraMarkdown('')).toBe(false);
    expect(ehUrlSeguraMarkdown(null)).toBe(false);
    expect(ehUrlSeguraMarkdown('javascript:alert(1)')).toBe(false);
    expect(ehUrlSeguraMarkdown('  JaVaScRiPt:alert(1)')).toBe(false);
    expect(ehUrlSeguraMarkdown('java\tscript:alert(1)')).toBe(false);
    expect(ehUrlSeguraMarkdown('java\u0000script:alert(1)')).toBe(false);
    expect(ehUrlSeguraMarkdown('vbscript:msgbox(1)')).toBe(false);
    expect(ehUrlSeguraMarkdown('data:text/html,<script>alert(1)</script>')).toBe(false);
  });

  it('neutraliza tags HTML cruas, event handlers e links/imagens com javascript: preservando Markdown legítimo', () => {
    const markdownMalicioso = [
      '# Título Oficial',
      '',
      'Texto com **negrito** e [link seguro](https://arestaclimb.com "Site Oficial").',
      '',
      '![Logo](/assets/logo_app.png "Logo Aresta")',
      '![Logo sem título](/assets/logo_app.png)',
      '',
      '<script>alert("xss")</script>',
      '',
      '<img src="x" onerror="alert(1)">',
      '',
      '[clique malicioso](javascript:alert(1))',
      '',
      '![img maliciosa](data:text/html;base64,PHNjcmlwdD4=)',
    ].join('\n');

    const html = renderizarMarkdownSeguro(markdownMalicioso);

    expect(html).toContain('<h1>Título Oficial</h1>');
    expect(html).toContain('<strong>negrito</strong>');
    expect(html).toContain('<a href="https://arestaclimb.com" title="Site Oficial">link seguro</a>');
    expect(html).toContain('<img src="/assets/logo_app.png" alt="Logo" title="Logo Aresta">');
    expect(html).toContain('<img src="/assets/logo_app.png" alt="Logo sem título">');

    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img src="x"');
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('src="data:');
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(html).toContain('clique malicioso');
    expect(html).toContain('img maliciosa');
    expect(renderizarMarkdownSeguro('')).toBe('');
  });
});
