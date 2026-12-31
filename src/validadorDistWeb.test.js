import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  resolverCaminhoDist,
  extrairRotasRedirecionadas,
  validarArtefatosDist,
} from './validadorDistWeb.js';
import { calcularHashSha256Csp } from './validadorSegurancaWeb.js';

function criarDistTemp(arquivos) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-dist-'));
  for (const [relativo, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(dir, relativo);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, conteudo, 'utf-8');
  }
  return dir;
}

describe('validadorDistWeb.js — Auditoria Pós-Build do Artefato dist/', () => {
  it('resolve URLs limpas, raiz, subdiretórios e arquivos estáticos em dist/', () => {
    const dir = criarDistTemp({
      'index.html': '<h1>Home</h1>',
      'termos-de-uso.html': '<h1>Termos</h1>',
      'editor/beta/index.html': '<h1>Beta</h1>',
      'assets/logo.png': 'png',
    });

    try {
      expect(resolverCaminhoDist(dir, '/')).toBe(true);
      expect(resolverCaminhoDist(dir, '/termos-de-uso')).toBe(true);
      expect(resolverCaminhoDist(dir, '/termos-de-uso?lang=en#topo')).toBe(true);
      expect(resolverCaminhoDist(dir, '/editor/beta')).toBe(true);
      expect(resolverCaminhoDist(dir, '/editor/beta/')).toBe(true);
      expect(resolverCaminhoDist(dir, '/assets/logo.png')).toBe(true);
      expect(resolverCaminhoDist(dir, '/inexistente')).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('extrai origens declaradas em _redirects', () => {
    const rotas = extrairRotasRedirecionadas('/download /app 301\n# comentario\n\n/comunidade https://chat.whatsapp.com/x 302\n');
    expect(rotas.has('/download')).toBe(true);
    expect(rotas.has('/comunidade')).toBe(true);
    expect(rotas.size).toBe(2);
  });

  it('aprova um diretório dist/ íntegro e detecta arquivos ausentes, links quebrados, sitemap órfão e SSG falho', () => {
    const scriptInline = 'window.__ok = true;';
    const hash = calcularHashSha256Csp(scriptInline);
    const headersValidos = [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '  X-Frame-Options: DENY',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '  Permissions-Policy: camera=()',
      `  Content-Security-Policy: default-src 'self'; script-src 'self' https://analytics.arestaclimb.com ${hash}; connect-src 'self' https://analytics.arestaclimb.com https://*.ingest.us.sentry.io; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`,
    ].join('\n');

    const hreflangsCompletos = [
      'pt-BR',
      'en',
      'es',
      'fr',
      'de',
      'it',
      'nl',
      'ja',
      'ar',
      'x-default',
    ]
      .map((hl) => `<link rel="alternate" hreflang="${hl}" href="https://arestaclimb.com/">`)
      .join('');

    const dirValido = criarDistTemp({
      '_headers': headersValidos,
      '_redirects': '/atalho / 301\n',
      'robots.txt': 'User-agent: *\nAllow: /\n',
      '404.html': '<!doctype html><html><head><meta name="robots" content="noindex, nofollow"></head><body>404</body></html>',
      '.well-known/apple-app-site-association': '{"applinks":{"details":[{"appID":"X"}]}}',
      '.well-known/assetlinks.json': '[{"target":{"package_name":"app","sha256_cert_fingerprints":["AA"]}}]',
      '.well-known/security.txt': 'Contact: mailto:sec@arestaclimb.com\nExpires: 2030-01-01T00:00:00.000Z\n',
      '.well-known/org.flathub.VerifiedApps.txt': 'token-ok\n',
      'sitemap.xml': '<urlset><url><loc>https://arestaclimb.com/</loc></url><url><loc>https://arestaclimb.com/termos</loc></url><url><loc>https://arestaclimb.com/ar/</loc></url></urlset>',
      'assets/logo.png': 'png',
      'index.html': `<!doctype html><html lang="pt-BR" dir="ltr"><head><link rel="canonical" href="https://arestaclimb.com/">${hreflangsCompletos}<script>${scriptInline}</script></head><body><a href="/termos">Termos</a><a href="/atalho">Atalho</a><a href="/croquis">Croquis</a><a href="/en/croquis">Croquis EN</a><a href="https://externo.com">Ext</a><a href="#topo">Topo</a><img src="/assets/logo.png"></body></html>`,
      'ar/index.html': `<!doctype html><html lang="ar" dir="rtl"><head><link rel="canonical" href="https://arestaclimb.com/ar/">${hreflangsCompletos}</head><body><a href="/ar/croquis">Croquis AR</a></body></html>`,
      'termos.html': `<!doctype html><html lang="pt-BR"><head><link rel="canonical" href="https://arestaclimb.com/termos">${hreflangsCompletos}</head><body><main data-doc="/docs/t.md" data-prerenderizado="true"><div id="markdown-container"><h1>Termos</h1></div></main></body></html>`,
    });

    try {
      expect(validarArtefatosDist(dirValido)).toEqual([]);
    } finally {
      fs.rmSync(dirValido, { recursive: true, force: true });
    }

    const dirQuebrado = criarDistTemp({
      '_headers': '/*\n  X-Frame-Options: DENY\n',
      '_redirects': '',
      'sitemap.xml': '<urlset><url><loc>https://arestaclimb.com/fantasma</loc></url></urlset>',
      'index.html': '<!doctype html><html><head><link rel="canonical" href="https://arestaclimb.com/"></head><body><span data-i18n="sobra">X</span><a href="/link-quebrado">X</a><img src="/assets/sumiu.png"></body></html>',
      'ar/index.html': '<!doctype html><html lang="pt-BR" dir="ltr"><head><link rel="canonical" href="https://arestaclimb.com/ar/"></head><body>AR sem rtl</body></html>',
      'doc.html': '<!doctype html><html><body><main data-doc="/docs/t.md"><div id="markdown-container"><div class="loader">Carregando...</div></div></main></body></html>',
    });

    try {
      const erros = validarArtefatosDist(dirQuebrado);
      expect(erros.some((e) => e.includes('404.html'))).toBe(true);
      expect(erros.some((e) => e.includes('/fantasma'))).toBe(true);
      expect(erros.some((e) => e.includes('/link-quebrado'))).toBe(true);
      expect(erros.some((e) => e.includes('/assets/sumiu.png'))).toBe(true);
      expect(erros.some((e) => e.includes('data-prerenderizado'))).toBe(true);
      expect(erros.some((e) => e.includes('loader'))).toBe(true);
      expect(erros.some((e) => e.includes('data-i18n'))).toBe(true);
      expect(erros.some((e) => e.includes('ar/index.html') && e.includes('RTL'))).toBe(true);
      expect(erros.some((e) => e.includes('hreflang'))).toBe(true);
      expect(erros.some((e) => e.includes('Content-Security-Policy'))).toBe(true);
    } finally {
      fs.rmSync(dirQuebrado, { recursive: true, force: true });
    }

    const dirVazio = criarDistTemp({});
    try {
      const errosVazio = validarArtefatosDist(dirVazio);
      expect(errosVazio.some((e) => e.includes('_headers'))).toBe(true);
      expect(errosVazio.some((e) => e.includes('_redirects'))).toBe(true);
      expect(errosVazio.some((e) => e.includes('sitemap.xml'))).toBe(true);
    } finally {
      fs.rmSync(dirVazio, { recursive: true, force: true });
    }
  });
});
