# Design

- Usa `@stryker-mutator/core` + `@stryker-mutator/vitest-runner` (compatível com Vitest `>= 2.0.0`, incluindo `5.1.2`).
- Limita `mutate` aos 4 guardrails de maior valor de segurança/integridade (`sanitizadorMarkdown.js`, `validadorSegurancaWeb.js`, `validadorDistWeb.js`, `validadorArquiteturaTestes.js`) mantendo o tempo total abaixo de 1 minuto.
- Executa em workflow dedicado (`.github/workflows/auditoria-mutacao-semanal.yml`) às segundas-feiras e via `workflow_dispatch`, preservando o PR validator rápido.
