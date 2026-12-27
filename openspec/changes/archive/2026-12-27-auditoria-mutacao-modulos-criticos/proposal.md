# Proposal

## Why

Mesmo com 100% de cobertura de linhas e branches no Vitest, uma suíte pode manter asserções fracas que deixam mutações sutis sobreviverem nos guardrails de segurança (`sanitizadorMarkdown.js`, `validadorSegurancaWeb.js`, `validadorDistWeb.js` e `validadorArquiteturaTestes.js`). O Mutation Testing (Stryker) valida diretamente a força das asserções sem pesar no tempo de feedback dos PRs diários, rodando sob agenda semanal e disparo manual.

**Governança PEA**: Dispensa PEA — adição de auditoria semanal de qualidade de testes (Mutation Testing) e fortalecimento de asserções, sem mudança de funcionalidade de produto ou contrato externo.

## What Changes

- Instalar `@stryker-mutator/core` e `@stryker-mutator/vitest-runner`, configurar `stryker.config.json` com `break: 80` focado nos 4 módulos críticos de segurança/guardrails e adicionar script `test:mutation` no `package.json`.
- Criar workflow `.github/workflows/auditoria-mutacao-semanal.yml` (agenda semanal + `workflow_dispatch`, actions pinadas por SHA).
- Executar Stryker localmente sobre os 4 módulos críticos e fortalecer asserções onde mutantes relevantes sobreviverem.

## Capabilities

### New Capabilities
- Nenhuma nova capacidade de produto.

### Modified Capabilities
- `qualidade-testes-web`: incluir requisito de auditoria periódica de Mutation Testing nos módulos críticos de segurança web.

## Impact

- `package.json`, `package-lock.json`, `.gitignore`, `stryker.config.json`
- `.github/workflows/auditoria-mutacao-semanal.yml`
- Eventuais reforços de asserção nos testes `src/*.test.js` dos módulos auditados.
