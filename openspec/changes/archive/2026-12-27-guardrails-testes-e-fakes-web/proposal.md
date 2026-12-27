# Proposal

## Why

A auditoria do repositório `arestaclimb.com` frente ao `AGENTS.md` identificou três lacunas estruturais na rede de segurança de testes: (1) [vitest.config.js](../../../vitest.config.js) e [vite.config.js](../../../vite.config.js) declaram `lines/functions/branches/statements: 100` fora da chave `coverage.thresholds`, fazendo o Vitest 5 ignorar silenciosamente os limites (o CI aprova com 86,3% de cobertura de branches); (2) não há nenhuma verificação automatizada que impeça `vi.mock`, `vi.spyOn`, `vi.fn`, mutação de globais ou imports de código `test-only` em produção; e (3) não existe nenhuma biblioteca `test-only` de Fakes determinísticos de fronteira (`*Fake.js`), levando os testes existentes a recriar 119 mocks/spies ad-hoc.

**Governança PEA — Dispensa Técnica Explícita:** esta mudança trata exclusivamente de infraestrutura interna de testes, validação arquitetural em CI e bibliotecas `test-only`, sem alterar comportamento visível de produto, rotas ou contratos em `aresta_api`, enquadrando-se na Via Rápida do Princípio XI do `AGENTS.md`.

## What Changes

- Consolidar a configuração de testes e cobertura em `vitest.config.js` com `coverage.thresholds` efetivo no Vitest 5 (piso anti-regressão global + 100% obrigatório nos novos arquivos de guardrail e Fakes), removendo o bloco `test` duplicado em `vite.config.js`.
- Criar o módulo `src/validadorArquiteturaTestes.js` (e seu espelho `src/validadorArquiteturaTestes.test.js`) para auditar estaticamente:
  - Proibição de imports de `*Fake.js` ou `src/fakes/` a partir de arquivos de produção em `src/`.
  - Obrigatoriedade de espelhamento 1:1 (`.js` ↔ `.test.js`) em `src/` e `src/fakes/`.
  - Proibição de `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, `global.fetch =`, `globalThis.fetch =` e `delete window.location` nos testes, utilizando uma lista explícita e fechada de débito legado para os 10 arquivos pendentes do PR seguinte (bloqueando imediatamente qualquer regressão nova).
- Criar as bibliotecas `test-only` de Fakes determinísticos de fronteira externa em `src/fakes/`, todas com espelhamento 1:1 e 100% de cobertura comportamental:
  - `src/fakes/fetchFake.js` + `src/fakes/fetchFake.test.js`
  - `src/fakes/navegacaoFake.js` + `src/fakes/navegacaoFake.test.js`
  - `src/fakes/umamiFake.js` + `src/fakes/umamiFake.test.js`
  - `src/fakes/ambienteNavegadorFake.js` + `src/fakes/ambienteNavegadorFake.test.js`

## Capabilities

### New Capabilities

- `qualidade-testes-web`: Guardrails arquiteturais de testes, aplicação efetiva de thresholds de cobertura no Vitest e bibliotecas `test-only` de Fakes determinísticos de borda para `arestaclimb.com`.

### Modified Capabilities

## Impact

- `vitest.config.js` e `vite.config.js` (configuração de testes e cobertura).
- Novos módulos de infraestrutura de teste em `src/validadorArquiteturaTestes.js`, `src/validadorArquiteturaTestes.test.js` e `src/fakes/*Fake.js` + `*Fake.test.js`.
- Nenhum impacto em HTML, CSS, rotas públicas, build estático Cloudflare Pages ou contratos em `aresta_api`.
