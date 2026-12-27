## ADDED Requirements

### Requirement: Auditoria de Mutation Testing nos Módulos Críticos de Segurança Web
O repositório SHALL manter configuração do Stryker Mutator (`stryker.config.json` + script `npm run test:mutation`) e o workflow `.github/workflows/auditoria-mutacao-semanal.yml` (`schedule` + `workflow_dispatch`) avaliando `src/sanitizadorMarkdown.js`, `src/validadorSegurancaWeb.js`, `src/validadorDistWeb.js` e `src/validadorArquiteturaTestes.js` com limiar mínimo bloqueante de `80%` de mutantes eliminados.

#### Scenario: Suíte dos módulos críticos supera o limiar mínimo de Mutation Score no Stryker
- **WHEN** `npm run test:mutation` é executado
- **THEN** o Stryker gera mutantes nos 4 módulos críticos, executa os testes Vitest correspondentes e aprova o run somente quando o Mutation Score atingir pelo menos o limiar `break` configurado (`80%`)
