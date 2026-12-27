import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calcularHashSha256Csp,
  extrairCabecalhosGlobais,
  extrairDiretivasCsp,
  validarCabecalhosSeguranca,
  validarRedirecionamentos,
  validarArquivosWellKnown,
  validarMarkdownSemHtmlCru,
} from './validadorSegurancaWeb.js';

function criarDiretorioTemp(prefixo, arquivos) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefixo));
  for (const [relativo, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(dir, relativo);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, conteudo, 'utf-8');
  }
  return dir;
}

describe('validadorSegurancaWeb.js — Auditoria de CSP, _headers, _redirects, .well-known e Markdown', () => {
  it('calcula hash SHA-256 CSP com normalização LF idêntica aos navegadores e analisa bloco global /*', () => {
    const hash = calcularHashSha256Csp('console.log(1);\nconsole.log(2);');
    expect(hash).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);
    expect(calcularHashSha256Csp('console.log(1);\r\nconsole.log(2);')).toBe(hash);
    expect(calcularHashSha256Csp('console.log(1);\rconsole.log(2);')).toBe(hash);

    const cabecalhos = extrairCabecalhosGlobais([
      '/outra-rota',
      '  X-Antes: ignorar',
      '/*',
      '  X-Frame-Options:   DENY  ',
      "  Content-Security-Policy: default-src   'self' ;  object-src 'none' ; ",
      '',
      '/.well-known/assetlinks.json',
      '  Content-Type: application/json',
    ].join('\n'));
    expect(cabecalhos['x-antes']).toBeUndefined();
    expect(cabecalhos['x-frame-options']).toBe('DENY');
    expect(cabecalhos['content-type']).toBeUndefined();

    const diretivas = extrairDiretivasCsp(cabecalhos['content-security-policy']);
    expect(diretivas['default-src']).toEqual(["'self'"]);
    expect(diretivas['object-src']).toEqual(["'none'"]);
    expect(extrairDiretivasCsp('')).toEqual({});
  });

  it('detecta cabeçalhos ausentes, X-XSS-Protection legado, unsafe-inline e hashes divergentes ou obsoletos', () => {
    const scriptInline = 'window.teste = 1;';
    const hashReal = calcularHashSha256Csp(scriptInline);
    const dir = criarDiretorioTemp('aresta-sec-csp-', {
      'index.html': `<!doctype html><html><head><script type="text/javascript">${scriptInline}</script><script src="/app.js"></script></head></html>`,
      '.git/ignorado.html': '<script>ignoradoGit()</script>',
      'node_modules/pkg/ignorado.html': '<script>ignoradoNm()</script>',
      'dist/ignorado.html': '<script>ignoradoDist()</script>',
      'coverage/ignorado.html': '<script>ignoradoCov()</script>',
      'scratch/ignorado.html': '<script>ignoradoScratch()</script>',
      'playwright-report/ignorado.html': '<script>ignoradoPw()</script>',
      'test-results/ignorado.html': '<script>ignoradoTr()</script>',
      'reports/ignorado.html': '<script>ignoradoRep()</script>',
      '.stryker-tmp/ignorado.html': '<script>ignoradoStryker()</script>',
    });

    try {
      const headersValidos = [
        '/*',
        '  X-Content-Type-Options: nosniff',
        '  X-Frame-Options: DENY',
        '  Referrer-Policy: strict-origin-when-cross-origin',
        '  Permissions-Policy: camera=()',
        `  Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; script-src 'self' ${hashReal}; connect-src 'self' https://analytics.arestaclimb.com https://*.ingest.us.sentry.io`,
      ].join('\n');
      expect(validarCabecalhosSeguranca(headersValidos, dir)).toEqual([]);

      const headersRuins = [
        '/*',
        '  X-XSS-Protection: 1; mode=block',
        "  Content-Security-Policy: default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'sha256-OBSOLETO='; connect-src 'self'",
      ].join('\n');

      const erros = validarCabecalhosSeguranca(headersRuins, dir);
      expect(erros.some((e) => e.includes('X-Content-Type-Options'))).toBe(true);
      expect(erros.some((e) => e.includes('X-Frame-Options'))).toBe(true);
      expect(erros.some((e) => e.includes('Referrer-Policy'))).toBe(true);
      expect(erros.some((e) => e.includes('Permissions-Policy'))).toBe(true);
      expect(erros.some((e) => e.includes('X-XSS-Protection'))).toBe(true);
      expect(erros.some((e) => e.includes('unsafe-inline'))).toBe(true);
      expect(erros.some((e) => e.includes('unsafe-eval'))).toBe(true);
      expect(erros.some((e) => e.includes(`index.html sem hash ${hashReal}`))).toBe(true);
      expect(erros.some((e) => e.includes("'sha256-OBSOLETO=' obsoleto"))).toBe(true);
      expect(erros.some((e) => e.includes('default-src'))).toBe(true);
      expect(erros.some((e) => e.includes('object-src'))).toBe(true);
      expect(erros.some((e) => e.includes('base-uri'))).toBe(true);
      expect(erros.some((e) => e.includes('frame-ancestors'))).toBe(true);
      expect(erros).toContain('CSP: connect-src deve incluir https://analytics.arestaclimb.com');
      expect(erros).toContain('CSP: connect-src deve incluir https://*.ingest.us.sentry.io');

      const errosSemCsp = validarCabecalhosSeguranca('/*\n  X-Frame-Options: DENY\n', dir);
      expect(errosSemCsp.some((e) => e.includes('Content-Security-Policy ausente'))).toBe(true);

      const errosDiretivasVazias = validarCabecalhosSeguranca(
        '/*\n  Content-Security-Policy: upgrade-insecure-requests;\n',
        dir,
      );
      expect(errosDiretivasVazias.some((e) => e.includes('default-src'))).toBe(true);
      expect(errosDiretivasVazias.some((e) => e.includes('connect-src'))).toBe(true);
      expect(errosDiretivasVazias.some((e) => e.includes(hashReal))).toBe(true);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('valida sintaxe de _redirects, integridade de .well-known/* e ausência de HTML cru em Markdown', () => {
    expect(validarRedirecionamentos('/a   /b   301\n# comentario\n\n/c https://exemplo.com 302\n')).toEqual([]);
    const errosRedir = validarRedirecionamentos(
      'sem-barra /b 301\n/ok javascript:alert(1) 301\nprefixo /a /b 301\n/a /b 301 extra\n',
    );
    expect(errosRedir).toHaveLength(4);
    expect(errosRedir[0]).toContain('_redirects:1:');
    expect(errosRedir[1]).toContain('_redirects:2:');
    expect(errosRedir[2]).toContain('_redirects:3:');
    expect(errosRedir[3]).toContain('_redirects:4:');

    const dirRuim = criarDiretorioTemp('aresta-sec-wk-', {
      '.well-known/apple-app-site-association': '{invalido',
      '.well-known/assetlinks.json': '{invalido',
      '.well-known/security.txt': 'Contact: mailto:a@b.com\nExpires: 2026-12-27T00:00:00.000Z\n',
      'docs/ruim.md': [
        '# Doc',
        'Expressão segura: 1 < 2 e a > b',
        '<script>alert(1)</script>',
        '[x](   javascript:alert(1))',
        '```',
        '<div>codigo permitido</div>',
        '```',
      ].join('\n'),
    });

    try {
      const errosWk = validarArquivosWellKnown(dirRuim, new Date('2026-12-27T00:00:00.000Z'));
      expect(errosWk.some((e) => e.includes('apple-app-site-association'))).toBe(true);
      expect(errosWk.some((e) => e.includes('assetlinks.json'))).toBe(true);
      expect(errosWk.some((e) => e.includes('security.txt'))).toBe(true);

      const errosMd = validarMarkdownSemHtmlCru(path.join(dirRuim, 'docs'));
      expect(errosMd).toHaveLength(2);
      expect(errosMd[0]).toContain('ruim.md:3:');
      expect(errosMd[0]).toContain('HTML cru');
      expect(errosMd[1]).toContain('ruim.md:4:');
      expect(errosMd[1]).toContain('javascript:');
    } finally {
      fs.rmSync(dirRuim, { recursive: true, force: true });
    }

    const casosAssetlinksInvalidos = [
      '[]',
      '{}',
      '[{"target":{"package_name":"com.aresta","sha256_cert_fingerprints":["AA:BB"]}},{"target":{"package_name":"","sha256_cert_fingerprints":["CC:DD"]}}]',
      '[{"target":{"package_name":"com.aresta","sha256_cert_fingerprints":[]}}]',
      '[{"target":{"package_name":123,"sha256_cert_fingerprints":["AA:BB"]}}]',
      '[{"target":{"package_name":"com.aresta","sha256_cert_fingerprints":"nao-array"}}]',
    ];
    for (const payloadAssetlinks of casosAssetlinksInvalidos) {
      const dirCaso = criarDiretorioTemp('aresta-sec-al-', {
        '.well-known/apple-app-site-association': '{}',
        '.well-known/assetlinks.json': payloadAssetlinks,
        '.well-known/security.txt': 'Contact: mailto:a@b.com\nExpires: invalida\n',
      });
      try {
        const errosCaso = validarArquivosWellKnown(dirCaso, new Date('2026-12-27T00:00:00.000Z'));
        expect(errosCaso.some((e) => e.includes('apple-app-site-association'))).toBe(true);
        expect(errosCaso.some((e) => e.includes('assetlinks.json'))).toBe(true);
        expect(errosCaso.some((e) => e.includes('Expires inválida'))).toBe(true);
      } finally {
        fs.rmSync(dirCaso, { recursive: true, force: true });
      }
    }

    const dirAasaSemDetails = criarDiretorioTemp('aresta-sec-wk2-', {
      '.well-known/apple-app-site-association': '{"applinks":{"details":[]}}',
      '.well-known/assetlinks.json': '[{"target":{"package_name":"","sha256_cert_fingerprints":[]}}]',
      '.well-known/security.txt': 'Canonical: https://arestaclimb.com/.well-known/security.txt\n',
    });
    try {
      const errosWk2 = validarArquivosWellKnown(dirAasaSemDetails, new Date('2026-12-27T00:00:00.000Z'));
      expect(errosWk2.some((e) => e.includes('apple-app-site-association'))).toBe(true);
      expect(errosWk2.some((e) => e.includes('assetlinks.json'))).toBe(true);
      expect(errosWk2.some((e) => e.includes('Contact'))).toBe(true);
      expect(errosWk2.some((e) => e.includes('Expires'))).toBe(true);
    } finally {
      fs.rmSync(dirAasaSemDetails, { recursive: true, force: true });
    }
  });

  it('aprova public/_headers, public/_redirects, public/.well-known/* e public/docs/**/*.md reais do repositório', () => {
    const raiz = path.resolve('.');
    const publico = path.join(raiz, 'public');
    const conteudoHeaders = fs.readFileSync(path.join(publico, '_headers'), 'utf-8');
    const conteudoRedirects = fs.readFileSync(path.join(publico, '_redirects'), 'utf-8');

    expect(validarCabecalhosSeguranca(conteudoHeaders, raiz)).toEqual([]);
    expect(validarRedirecionamentos(conteudoRedirects)).toEqual([]);
    expect(validarArquivosWellKnown(publico)).toEqual([]);
    expect(validarMarkdownSemHtmlCru(path.join(publico, 'docs'))).toEqual([]);
  });
});
