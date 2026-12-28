## MODIFIED Requirements

### Requirement: Auditoria de Mutation Testing nos Módulos Críticos de Segurança Web
O repositório SHALL manter `stryker.config.json`, `src/resolvedorMutacaoWeb.js` (com teste espelhado 100% coberto) e `.github/workflows/auditoria-mutacao-semanal.yml` avaliando sempre os 4 módulos críticos de segurança web acrescidos dos arquivos de produção `src/**/*.js` modificados desde a última execução concluída, sob cadência diária condicional com piso de 7 dias e limiar mínimo de `80%`.

#### Scenario: Suíte dos módulos críticos supera o limiar mínimo de Mutation Score no Stryker
- **WHEN** `npm run test:mutation` é executado
- **THEN** o Stryker gera mutantes nos 4 módulos críticos, executa os testes Vitest correspondentes e aprova o run somente quando o Mutation Score atingir pelo menos o limiar `break` configurado (`80%`)

#### Scenario: Resolvedor combina módulos críticos com arquivos `src/` modificados ignorando testes e fakes
- **WHEN** `resolverAlvosMutacaoWeb` recebe caminhos modificados desde o último SHA concluído
- **THEN** retorna a lista deduplicada dos módulos críticos de `stryker.config.json` acrescida dos arquivos de produção `src/**/*.js` modificados existentes (ignorando `*.test.js`, `src/fakes/` e `*Fake.js`)

## ADDED Requirements

### Requirement: Smoke E2E Recorrente Condicional na Branch Principal
O repositório SHALL manter `.github/workflows/smoke-e2e-recorrente.yml` executando build SSG, `npm run validate:dist` e `npm run test:e2e` (Playwright) na `main` sob cadência diária condicional (executa quando `HEAD` difere do `head_sha` da última execução real concluída — sem re-executar no mesmo SHA mesmo após falha — ou após piso mínimo de 7 dias).

#### Scenario: Smoke E2E recorrente valida o portal quando há commit novo ou piso semanal atingido
- **WHEN** o agendamento diário de `smoke-e2e-recorrente.yml` dispara com novo commit na `main` ou após 7 dias sem execução real
- **THEN** o workflow executa `vite build`, `validate:dist` e `playwright test` com CSP real e acessibilidade
