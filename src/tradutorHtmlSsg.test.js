import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { IDIOMAS_OFICIAIS_ARESTA } from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';
import {
  PAGINAS_PUBLICAS_LOCALIZADAS,
  devePrefixarLinkInterno,
  obterRotaLimpaPorArquivo,
  traduzirDocumentoHtml,
} from './tradutorHtmlSsg.js';

function criarDicionariosTeste() {
  const dicionarios = {};
  for (const codigo of IDIOMAS_OFICIAIS_ARESTA) {
    dicionarios[codigo] = {
      'comum.voltar': `${codigo}:voltar`,
      'comum.tema_aria': `${codigo}:tema`,
      'seletor.aria_rotulo': `${codigo}:selecionar idioma`,
      'seletor.lista_aria': `${codigo}:lista idiomas`,
      'banner.mensagem': `${codigo}:disponivel`,
      'banner.acao': `${codigo}:trocar`,
      'banner.dispensar_aria': `${codigo}:fechar`,
      'banner.regiao_aria': `${codigo}:sugestao`,
      'hero.titulo_html': `${codigo}:<strong>Ola</strong>`,
      'meta.titulo': `${codigo}:Titulo`,
      'meta.desc': `${codigo}:Descricao`,
    };
  }
  return dicionarios;
}

describe('tradutorHtmlSsg — Transformação HTML SSG nos 9 idiomas', () => {
  it('mapeia nomes de arquivos para rotas limpas e filtra corretamente links que devem receber prefixo', () => {
    expect(PAGINAS_PUBLICAS_LOCALIZADAS.size).toBe(15);
    expect(PAGINAS_PUBLICAS_LOCALIZADAS.has('excluir-conta.html')).toBe(true);
    expect(obterRotaLimpaPorArquivo('index.html')).toBe('/');
    expect(obterRotaLimpaPorArquivo('editor/beta/index.html')).toBe('/editor/beta/');
    expect(obterRotaLimpaPorArquivo('termos-de-uso.html')).toBe('/termos-de-uso');
    expect(obterRotaLimpaPorArquivo('404.html')).toBe('/404');

    expect(devePrefixarLinkInterno('/')).toBe(true);
    expect(devePrefixarLinkInterno('/editor')).toBe(true);
    expect(devePrefixarLinkInterno('/croquis')).toBe(true);
    expect(devePrefixarLinkInterno('/editor/beta/?x=1#top')).toBe(true);
    expect(devePrefixarLinkInterno('/download')).toBe(false);
    expect(devePrefixarLinkInterno('/comunidade')).toBe(false);
    expect(devePrefixarLinkInterno('/termos-de-uso-fixlog')).toBe(false);
    expect(devePrefixarLinkInterno('/politica-de-privacidade-fixlog')).toBe(false);
    expect(devePrefixarLinkInterno('/assets/logo.png')).toBe(false);
    expect(devePrefixarLinkInterno('/brand/editor.png')).toBe(false);
    expect(devePrefixarLinkInterno('/fonts/NotoSansArabic-Regular.ttf')).toBe(false);
    expect(devePrefixarLinkInterno('/docs/contato.md')).toBe(false);
    expect(devePrefixarLinkInterno('/favicon.svg')).toBe(false);
    expect(devePrefixarLinkInterno('/.well-known/security.txt')).toBe(false);
    expect(devePrefixarLinkInterno('/sitemap.xml')).toBe(false);
    expect(devePrefixarLinkInterno('/robots.txt')).toBe(false);
    expect(devePrefixarLinkInterno('https://github.com')).toBe(false);
    expect(devePrefixarLinkInterno('#inicio')).toBe(false);
    expect(devePrefixarLinkInterno('mailto:contato@arestaclimb.com')).toBe(false);
    expect(devePrefixarLinkInterno('//cdn.example.com/a.js')).toBe(false);
  });

  it('traduz index.html para árabe (RTL), injeta hreflang/x-default, og:locale, seletor sem bandeiras, prefixa links e remove data-i18n*', () => {
    const dicionarios = criarDicionariosTeste();
    const htmlBase = [
      '<!doctype html>',
      '<html lang="pt-BR" data-theme="light">',
      '<head>',
      '  <title data-i18n="meta.titulo">Original</title>',
      '  <meta name="description" content="Desc" data-i18n-attr="content:meta.desc">',
      '  <link rel="canonical" href="https://arestaclimb.com/">',
      '  <meta property="og:url" content="https://arestaclimb.com/">',
      '  <meta property="og:locale" content="pt_BR">',
      '</head>',
      '<body>',
      '  <header class="header"><div class="nav-actions"><button id="themeToggle" data-i18n-attr="aria-label:comum.tema_aria">◐</button></div></header>',
      '  <main>',
      '    <h1 data-i18n-html="hero.titulo_html">Ola</h1>',
      '    <a href="/croquis">Croquis</a>',
      '    <a href="/editor?ref=1#topo">Editor</a>',
      '    <a href="/download">Download</a>',
      '    <a href="/assets/logo.png">Logo</a>',
      '    <a href="#inicio">Ancora</a>',
      '    <a href="https://github.com/aresta-climb">GitHub</a>',
      '  </main>',
      '</body></html>',
    ].join('\n');

    const htmlAr = traduzirDocumentoHtml({
      html: htmlBase,
      arquivoRelativo: 'index.html',
      codigoIdioma: 'ar',
      dicionarios,
    });

    expect(htmlAr).toContain('<html lang="ar" data-theme="light" dir="rtl">');
    expect(htmlAr).toContain('<title>ar:Titulo</title>');
    expect(htmlAr).toContain('content="ar:Descricao"');
    expect(htmlAr).toContain('<link rel="canonical" href="https://arestaclimb.com/ar/">');
    expect(htmlAr).toContain('<meta property="og:url" content="https://arestaclimb.com/ar/">');
    expect(htmlAr).toContain('<meta property="og:locale" content="ar_AR">');
    expect(htmlAr).toContain('hreflang="x-default" href="https://arestaclimb.com/"');
    expect(htmlAr).toContain('hreflang="pt-BR" href="https://arestaclimb.com/"');
    expect(htmlAr).toContain('hreflang="ar" href="https://arestaclimb.com/ar/"');
    expect(htmlAr).toContain('<h1>ar:<strong>Ola</strong></h1>');
    expect(htmlAr).toContain('aria-label="ar:tema"');
    expect(htmlAr).toContain('href="/ar/croquis"');
    expect(htmlAr).toContain('href="/ar/editor?ref=1#topo"');
    expect(htmlAr).toContain('href="/download"');
    expect(htmlAr).toContain('href="/assets/logo.png"');
    expect(htmlAr).toContain('href="#inicio"');
    expect(htmlAr).toContain('href="https://github.com/aresta-climb"');
    expect(htmlAr).toContain('class="seletor-idioma"');
    expect(htmlAr).toContain('AR · العربية');
    expect(htmlAr).toContain('PT · Português');
    expect(htmlAr).not.toContain('data-i18n');
    expect(htmlAr).not.toContain('id="banner-sugestao-idioma"');

    // Na raiz pt-BR, injeta o banner discreto oculto com sugestões nos 8 idiomas e substitui hreflang/seletor preexistentes
    const htmlComPreexistentes = htmlBase
      .replace('</head>', '<link rel="alternate" hreflang="en" href="https://arestaclimb.com/antigo"></head>')
      .replace('<button id="themeToggle"', '<details class="seletor-idioma"><summary>OLD</summary></details><button id="themeToggle"');
    const htmlPt = traduzirDocumentoHtml({
      html: htmlComPreexistentes,
      arquivoRelativo: 'index.html',
      codigoIdioma: 'pt',
      dicionarios,
    });
    expect(htmlPt).toContain('<html lang="pt-BR" data-theme="light" dir="ltr">');
    expect(htmlPt).not.toContain('/antigo');
    expect(htmlPt).not.toContain('>OLD<');
    expect(htmlPt).toContain('id="banner-sugestao-idioma"');
    expect(htmlPt).toContain('data-sugestoes=');
    expect(htmlPt).toContain('hidden=""');
    expect(htmlPt).not.toContain('data-i18n');
  });

  it('substitui #markdown-container com Markdown localizado, preserva <!--email_off-->, reescreve #privacy-policy e prefixa links internos do Markdown', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-trad-md-'));
    try {
      const dirEn = path.join(tmp, 'docs', 'en');
      fs.mkdirSync(dirEn, { recursive: true });
      fs.writeFileSync(
        path.join(dirEn, 'termos-de-uso.md'),
        '# Terms\n\nSee our [Privacy Policy](#privacy-policy) and [Editor](/editor) and [Email](mailto:contato@arestaclimb.com).',
        'utf-8',
      );

      const dicionarios = criarDicionariosTeste();
      const htmlBase = [
        '<!doctype html>',
        '<html lang="pt-BR">',
        '<head>',
        '  <title data-i18n="meta.titulo">Termos</title>',
        '  <link rel="canonical" href="https://arestaclimb.com/termos-de-uso">',
        '</head>',
        '<body>',
        '  <header class="topbar"><div class="topbar-actions"><a href="/" data-i18n="comum.voltar">Voltar</a></div></header>',
        '  <main data-doc="/docs/termos-de-uso.md" data-prerenderizado="true">',
        '    <div id="markdown-container"><!--email_off--><h1>Termos PT</h1><!--/email_off--></div>',
        '  </main>',
        '</body></html>',
      ].join('\n');

      const htmlEn = traduzirDocumentoHtml({
        html: htmlBase,
        arquivoRelativo: 'termos-de-uso.html',
        codigoIdioma: 'en',
        dicionarios,
        diretorioPublico: tmp,
      });

      expect(htmlEn).toContain('data-doc="/docs/en/termos-de-uso.md"');
      expect(htmlEn).toContain('data-prerenderizado="true"');
      expect(htmlEn).toContain('<!--email_off-->');
      expect(htmlEn).toContain('<!--/email_off-->');
      expect(htmlEn).toContain('<h1>Terms</h1>');
      expect(htmlEn).toContain('href="/en/politica-de-privacidade"');
      expect(htmlEn).toContain('href="/en/editor"');
      expect(htmlEn).toContain('href="mailto:contato@arestaclimb.com"');
      expect(htmlEn).toContain('<meta property="og:locale" content="en_US">');
      expect(htmlEn).not.toContain('Termos PT');
      expect(htmlEn).not.toContain('/en/en/');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('trata 404.html (seletor apontando para raízes, sem hreflang), páginas noindex técnicas (download.html) e falhas Fail-Fast', () => {
    const dicionarios = criarDicionariosTeste();
    const html404 = [
      '<!doctype html>',
      '<html lang="pt-BR">',
      '<head><meta name="robots" content="noindex, nofollow"><title data-i18n="meta.titulo">404</title></head>',
      '<body><header class="topbar"><div class="topbar-actions"><button id="themeToggle">◐</button></div></header><main><a href="/">Inicio</a></main></body>',
      '</html>',
    ].join('\n');

    const html404Ja = traduzirDocumentoHtml({
      html: html404,
      arquivoRelativo: '404.html',
      codigoIdioma: 'ja',
      dicionarios,
    });
    expect(html404Ja).toContain('lang="ja"');
    expect(html404Ja).not.toContain('hreflang="x-default"');
    expect(html404Ja).toContain('href="/en/"');
    expect(html404Ja).not.toContain('/en/404');

    // download.html não recebe seletor nem hreflang
    const htmlDownload =
      '<!doctype html><html lang="pt-BR"><head><meta name="robots" content="noindex, nofollow"></head><body><header><div class="nav-actions"></div></header></body></html>';
    const saidaDownload = traduzirDocumentoHtml({
      html: htmlDownload,
      arquivoRelativo: 'download.html',
      codigoIdioma: 'pt',
      dicionarios,
    });
    expect(saidaDownload).not.toContain('seletor-idioma');

    // Fail-Fast para idioma desconhecido, chave inexistente e Markdown ausente
    expect(() =>
      traduzirDocumentoHtml({
        html: html404,
        arquivoRelativo: '404.html',
        codigoIdioma: 'xx',
        dicionarios,
      }),
    ).toThrow(/Idioma não suportado/);

    expect(() =>
      traduzirDocumentoHtml({
        html: '<!doctype html><html><body><span data-i18n="chave.inexistente">X</span></body></html>',
        arquivoRelativo: 'index.html',
        codigoIdioma: 'en',
        dicionarios,
      }),
    ).toThrow(/Chave i18n ausente/);

    const tmpVazio = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-trad-vazio-'));
    try {
      expect(() =>
        traduzirDocumentoHtml({
          html: '<!doctype html><html><body><main data-doc="/docs/nao-existe.md"><div id="markdown-container"></div></main></body></html>',
          arquivoRelativo: 'contato.html',
          codigoIdioma: 'en',
          dicionarios,
          diretorioPublico: tmpVazio,
        }),
      ).toThrow(/Arquivo Markdown localizado não encontrado/);
    } finally {
      fs.rmSync(tmpVazio, { recursive: true, force: true });
    }
  });
});
