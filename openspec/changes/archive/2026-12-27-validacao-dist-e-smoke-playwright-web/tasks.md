# Tasks

## 1. Validador Pós-Build `dist/`

- [x] 1.1 Criar `src/validadorDistWeb.test.js` (Red) e implementar `src/validadorDistWeb.js` (Green) validando arquivos obrigatórios, `sitemap.xml`, links/assets internos, pré-renderização SSG e CSP no `dist/`, verificando 100% de cobertura no Vitest
- [x] 1.2 Criar `scripts/validarDist.mjs`, adicionar script `validate:dist` no `package.json` e verificar execução sobre o `dist/` gerado por `npx vite build`

## 2. Smoke E2E Playwright com CSP Real e Acessibilidade

- [x] 2.1 Criar `playwright.config.js`, `e2e/servidorDistCsp.mjs` (injetando cabeçalhos reais de `dist/_headers`) e `e2e/smokePortal.spec.js` cobrindo rotas principais, CSP real, interações (tema/vitrine/FAQ/modal QR) e `axe-core` (desktop e mobile)
- [x] 2.2 Executar `npm run test:e2e` localmente em Chromium headless (corrigindo qualquer violação real de CSP ou acessibilidade crítica/séria detectada)
- [x] 2.3 Integrar `npm run validate:dist` e `npm run test:e2e` (com instalação de Chromium) no `.github/workflows/pr-code-validator.yml`, revalidando `npm audit --audit-level=high` e `npx vitest run --coverage` (100%)

## Workflow follow-up

- Arquivar a mudança OpenSpec sincronizando `openspec/specs/qualidade-testes-web/spec.md`.
- Abrir Pull Request com commit DCO (`-s`), aguardar CI 100% verde e realizar merge na `main`.
