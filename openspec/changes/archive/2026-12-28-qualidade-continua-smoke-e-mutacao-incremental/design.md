# Design

## Context

Veja `proposal.md`. O `arestaclimb.com` já possui `stryker.config.json` com 4 módulos críticos, `vitest.config.js` com 100% de cobertura obrigatória em `src/**/*.js` e `playwright` configurado para Smoke E2E com CSP real.

## Goals / Non-Goals

**Goals:**
- Unir os módulos críticos do Stryker com os arquivos de produção `src/**/*.js` modificados desde o último SHA concluído (`npx stryker run --mutate ...`).
- Padronizar a cadência condicional (`HEAD != ultimo_sha` ou `>= 7 dias`, sem re-executar no mesmo SHA) tanto em `auditoria-mutacao-semanal.yml` quanto no novo `smoke-e2e-recorrente.yml`.

**Non-Goals:**
- Não reduzir o threshold de 100% de cobertura no Vitest nem introduzir novas dependências no `package.json`.

## Decisions

1. **Separação biblioteca pura vs. CLI**: `src/resolvedorMutacaoWeb.js` (testada com 100% em Vitest) concentra a lógica de filtro e deduplicação; `scripts/resolverMutacaoStryker.mjs` apenas lê `stryker.config.json`, executa `git diff --name-only` quando `--base-sha` é informado e imprime a lista CSV para `--mutate`.
2. **Cadência condicional via GitHub API**: mesmo padrão verificado dos demais repositórios do ecossistema, ignorando runs cujo job principal foi `skipped`.

## Risks / Trade-offs

- [Cobertura 100% em `src/`] → Todas as branches de `src/resolvedorMutacaoWeb.js` são exercitadas diretamente em `src/resolvedorMutacaoWeb.test.js`.
