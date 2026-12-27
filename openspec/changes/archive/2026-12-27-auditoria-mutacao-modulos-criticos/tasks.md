# Tasks

## 1. Configuração do Stryker Mutator e Workflow Semanal

- [x] 1.1 Instalar `@stryker-mutator/core` e `@stryker-mutator/vitest-runner`, configurar `stryker.config.json`, script `test:mutation`, `.gitignore` e `.github/workflows/auditoria-mutacao-semanal.yml`

## 2. Execução Local e Fortalecimento de Asserções

- [x] 2.1 Executar `npm run test:mutation` localmente sobre os 4 módulos críticos, analisar mutantes sobreviventes e reforçar asserções caso necessário
- [x] 2.2 Validar Vitest 100%, `npm audit --audit-level=high`, `vite build`, `validate:dist` e arquivar OpenSpec antes de abrir PR e mergear
