# Proposal

## Why

O pipeline do `arestaclimb.com` hoje executa testes unitários em `jsdom` e `npx vite build`, mas não valida o artefato final `dist/` nem executa o site em um navegador real. Erros de build estático (links internos quebrados, páginas ausentes no `sitemap.xml`, falhas de SSG ou violações reais de Content Security Policy no Chromium) só seriam percebidos após o deploy no Cloudflare Pages.

**Dispensa explícita de PEA (Princípio XI):** trata-se de infraestrutura de testes pós-build, E2E e acessibilidade no CI, sem funcionalidade nova de produto nem alteração de contratos em `aresta_api`.

## What Changes

- Criar o módulo `src/validadorDistWeb.js` (com espelhamento 1:1 `src/validadorDistWeb.test.js` e 100% de cobertura) e o script `scripts/validarDist.mjs` (`npm run validate:dist`) para auditar o diretório `dist/` gerado pelo `vite build`:
  - Presença de arquivos obrigatórios (`_headers`, `_redirects`, `sitemap.xml`, `404.html`, `robots.txt`, `.well-known/*`).
  - Paridade de 100% das URLs de `dist/sitemap.xml` com arquivos HTML gerados.
  - Resolução de todos os links internos e assets locais (`/assets/*`, `/brand/*`, etc.) em todos os HTMLs de `dist/`.
  - Confirmação de pré-renderização SSG (`data-prerenderizado="true"` sem `.loader`) e paridade dos hashes SHA-256 da CSP no `dist/` final.
- Adicionar `@playwright/test` e `@axe-core/playwright` como `devDependencies`, criar `playwright.config.js`, `e2e/servidorDistCsp.mjs` (servidor estático local que injeta os cabeçalhos reais de `dist/_headers`) e `e2e/smokePortal.spec.js` (`npm run test:e2e`) validando em Chromium real (desktop e mobile):
  - Zero `pageerror`, zero `console.error` e zero eventos `securitypolicyviolation` sob a CSP real em todas as páginas principais.
  - Jornadas interativas reais (alternância de tema, vitrine de abas, FAQ, modal de QR Code, documentos legais pré-renderizados e página do Editor).
  - Auditoria de acessibilidade (`AxeBuilder`) sem violações `critical` ou `serious`.
- Integrar `npm run validate:dist` e `npm run test:e2e` no workflow `.github/workflows/pr-code-validator.yml`.

## Capabilities

### New Capabilities
- Nenhuma nova capacidade isolada; estende a capacidade existente `qualidade-testes-web`.

### Modified Capabilities
- `qualidade-testes-web`: Adiciona requisitos de validação automatizada do artefato final `dist/` pós-build e smoke E2E em navegador real (Playwright) com aplicação da CSP real e verificação de acessibilidade.

## Impact

- `package.json`, `package-lock.json`
- `src/validadorDistWeb.js`, `src/validadorDistWeb.test.js`
- `scripts/validarDist.mjs`
- `playwright.config.js`, `e2e/servidorDistCsp.mjs`, `e2e/smokePortal.spec.js`
- `.github/workflows/pr-code-validator.yml`
