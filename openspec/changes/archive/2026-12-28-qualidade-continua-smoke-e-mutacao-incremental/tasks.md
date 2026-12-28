# Tasks

## 1. Resolvedor Incremental de Alvos Stryker

- [x] 1.1 Criar `src/resolvedorMutacaoWeb.js` e `src/resolvedorMutacaoWeb.test.js` (TDD, 100% cobertura) e o wrapper CLI `scripts/resolverMutacaoStryker.mjs`

## 2. Workflows Recorrentes Condicionais (Mutation Testing + Smoke E2E)

- [x] 2.1 Atualizar `.github/workflows/auditoria-mutacao-semanal.yml` para cadência condicional diária/semanal com `--mutate` incremental e criar `.github/workflows/smoke-e2e-recorrente.yml`

## 3. Verificação Integral (Vitest 100% e Build SSG)

- [x] 3.1 Executar `npx vitest run --coverage`, `npx vite build` e `npm run validate:dist` sem regressões
