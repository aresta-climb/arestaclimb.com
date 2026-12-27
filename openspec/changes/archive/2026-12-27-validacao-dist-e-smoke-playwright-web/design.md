# Design

## Context

Ver `proposal.md` para motivação. O `arestaclimb.com` já possui 100% de cobertura unitária no Vitest e CSP com hashes SHA-256 em `public/_headers`. Esta mudança fecha o ciclo de validação executando verificações sobre o `dist/` compilado e renderização real em Chromium.

## Goals / Non-Goals

**Goals:**
- Validar estruturalmente o `dist/` compilado em < 1s via módulo testável (`src/validadorDistWeb.js` com 100% de cobertura no Vitest) e CLI (`scripts/validarDist.mjs`).
- Exercitar o bundle minificado real em Chromium via Playwright com os cabeçalhos HTTP reais de `dist/_headers` aplicados pelo servidor local (`e2e/servidorDistCsp.mjs`).
- Interceptar rotas externas de telemetria (`analytics.arestaclimb.com`, `*.ingest.us.sentry.io`) no Playwright para evitar flakiness de rede e poluição de métricas em CI, mantendo a avaliação nativa da CSP pelo navegador.
- Verificar acessibilidade (`@axe-core/playwright`) bloqueando violações `critical` e `serious`.

**Non-Goals:**
- Testes de regressão visual por pixel/screenshot (alto ruído entre fontes de SO).
- Alteração de layout ou copy das páginas existentes (exceto eventual correção pontual caso o `axe-core` revele uma violação real de acessibilidade `critical`/`serious`).

## Decisions

1. **Separar lógica de validação em `src/validadorDistWeb.js` e execução E2E em `e2e/`**:
   - `src/validadorDistWeb.js` entra na cobertura de 100% do Vitest com espelhamento 1:1 (`src/validadorDistWeb.test.js`), mantendo aderência integral ao `AGENTS.md`.
   - Os specs Playwright vivem em `e2e/*.spec.js` para que `vitest` continue executando apenas `src/**/*.test.js` em ~2,5s sem conflito com o runner do Playwright.
2. **Servidor local `e2e/servidorDistCsp.mjs` aplicando `dist/_headers` reais**:
   - `vite preview` não aplica o arquivo `_headers` do Cloudflare Pages. Um servidor HTTP mínimo sobre `node:http` lendo `dist/_headers` (removendo apenas `upgrade-insecure-requests` em `http://127.0.0.1`) permite testar a CSP real em Chromium com fidelidade de produção.

## Risks / Trade-offs

- [Tempo extra de instalação do Chromium no CI] → Mitigado instalando apenas `chromium` (`npx playwright install --with-deps chromium`) com cache da pasta `~/.cache/ms-playwright`.
- [Eventual violação `critical`/`serious` real apontada pelo `axe-core` em alguma página] → Se aparecer na execução local, corrigimos o atributo ARIA/contraste diretamente na mesma PR com teste validando a correção.
