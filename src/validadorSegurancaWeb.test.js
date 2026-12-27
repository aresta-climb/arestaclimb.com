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

    const cabecalhos = extrairCabecalhosGlobais([
      '/*',
      '  X-Frame-Options: DENY',
      '  Content-Security-Policy: default-src \'self\'; object-src \'none\'',
      '',
      '/.well-known/assetlinks.json',
      '  Content-Type: application/json',
    ].join('\n'));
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
      'index.html': `<!doctype html><html><head><script>${scriptInline}</script><script src="/app.js"></script></head></html>`,
      'node_modules/pkg/ignorado.html': '<script>ignorado()</script>',
    });

    try {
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
      expect(erros.some((e) => e.includes(hashReal))).toBe(true);
      expect(erros.some((e) => e.includes('obsoleto'))).toBe(true);
      expect(erros.some((e) => e.includes('default-src'))).toBe(true);
      expect(erros.some((e) => e.includes('object-src'))).toBe(true);
      expect(erros.some((e) => e.includes('base-uri'))).toBe(true);
      expect(erros.some((e) => e.includes('frame-ancestors'))).toBe(true);
      expect(erros.some((e) => e.includes('connect-src'))).toBe(true);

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
    expect(validarRedirecionamentos('/a /b 301\n# comentario\n\n/c https://exemplo.com 302\n')).toEqual([]);
    const errosRedir = validarRedirecionamentos('sem-barra /b 301\n/ok javascript:alert(1) 301\n');
    expect(errosRedir).toHaveLength(2);

    const dirRuim = criarDiretorioTemp('aresta-sec-wk-', {
      '.well-known/apple-app-site-association': '{invalido',
      '.well-known/assetlinks.json': '{invalido',
      '.well-known/security.txt': 'Contact: mailto:a@b.com\nExpires: 2020-01-01T00:00:00.000Z\n',
      'docs/ruim.md': '# Doc\n\n<script>alert(1)</script>\n[x](javascript:alert(1))\n```\n<div>codigo permitido</div>\n```\n',
    });

    try {
      const errosWk = validarArquivosWellKnown(dirRuim, new Date('2026-12-27T00:00:00.000Z'));
      expect(errosWk.some((e) => e.includes('apple-app-site-association'))).toBe(true);
      expect(errosWk.some((e) => e.includes('assetlinks.json'))).toBe(true);
      expect(errosWk.some((e) => e.includes('security.txt'))).toBe(true);

      const errosMd = validarMarkdownSemHtmlCru(path.join(dirRuim, 'docs'));
      expect(errosMd).toHaveLength(2);
      expect(errosMd.some((e) => e.includes('HTML cru'))).toBe(true);
      expect(errosMd.some((e) => e.includes('javascript:'))).toBe(true);
    } finally {
      fs.rmSync(dirRuim, { recursive: true, force: true });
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
