# Proposal

## Why

O portal `arestaclimb.com` atualmente executa Smoke E2E com Playwright apenas em Pull Requests e roda Mutation Testing (Stryker) somente uma vez por semana sobre uma lista fixa de 4 módulos. Precisamos garantir execução recorrente de Smoke E2E na `main` (para detectar regressões de ambiente/Chromium/SSG) e estender a auditoria Stryker para cobrir automaticamente arquivos `src/**/*.js` modificados desde a última execução concluída sob cadência diária condicional com piso mínimo de 7 dias.

## Governança PEA

- [x] **Dispensa PEA** — Melhoria interna de CI/CD e qualidade de testes web, sem introdução de funcionalidade de produto voltada ao usuário final nem alteração de contratos em `aresta_api`.

## What Changes

- **Resolvedor incremental de alvos Stryker (`src/resolvedorMutacaoWeb.js` + `scripts/resolverMutacaoStryker.mjs`)**: combinar os 4 módulos críticos de `stryker.config.json` com arquivos de produção `src/**/*.js` modificados desde a última execução concluída (`--base-sha`), excluindo testes (`*.test.js`) e fakes (`src/fakes/`, `*Fake.js`), com 100% de cobertura em Vitest.
- **Mutation Testing condicional (`auditoria-mutacao-semanal.yml`)**: migrar o agendamento para cadência diária condicional (executa quando `HEAD != ultimo_sha` ou após 7 dias, sem re-executar no mesmo SHA mesmo após falha) passando `--mutate` dinâmico ao Stryker.
- **Smoke E2E recorrente condicional (`smoke-e2e-recorrente.yml`)**: executar build SSG, `validate:dist` e Playwright E2E com CSP real e acessibilidade na `main` sob a mesma cadência diária condicional com piso semanal.

## Capabilities

### New Capabilities
<!-- Nenhuma nova capacidade autônoma; evoluímos a capacidade existente `qualidade-testes-web`. -->

### Modified Capabilities
- `qualidade-testes-web`: adicionar execução recorrente condicional do Smoke E2E Playwright na `main` e seleção incremental (módulos críticos + arquivos modificados desde a última execução) com cadência condicional na auditoria Stryker.

## Impact

- `src/resolvedorMutacaoWeb.js`, `src/resolvedorMutacaoWeb.test.js`, `scripts/resolverMutacaoStryker.mjs`
- `.github/workflows/auditoria-mutacao-semanal.yml`, `.github/workflows/smoke-e2e-recorrente.yml`
