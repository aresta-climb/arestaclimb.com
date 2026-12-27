# Design

## Context

Veja `proposal.md` para motivação e escopo. `arestaclimb.com` roda em Node 22 + Vite 8 + Vitest 5 (JSDOM). Atualmente, 10 arquivos de teste legados ainda concentram 119 usos de `vi.mock`/`vi.spyOn`/`vi.fn` e mutações globais, e a cobertura de branches está em 86,3%. Este PR (Onda 0 / Frente A.1) estabelece os guardrails executáveis e os Fakes de borda **antes** da refatoração dos módulos/testes no PR 2 (Onda 1 / Frente A.2), mantendo o CI verde e bloqueando regressões desde já.

## Goals / Non-Goals

**Goals:**
- Fazer `vitest run --coverage` impor `coverage.thresholds` de fato (100% nos arquivos novos + piso anti-regressão global) sem duplicação em `vite.config.js`.
- Implementar um validador arquitetural puro e testável sobre diretórios temporários reais (`fs.mkdtempSync`), zero mocks.
- Criar 4 bibliotecas `test-only` de Fakes determinísticos na borda externa do navegador em `src/fakes/`, cada uma com espelho `*.test.js` em 100% de cobertura.

**Non-Goals:**
- Migrar os 10 testes legados ou renomear módulos em inglês para português (escopo do PR 2: `saneamento-testes-portugues-e-cobertura-web`).
- Elevar globalmente `coverage.thresholds.branches` para 100% antes da migração do PR 2.

## Decisions

1. **Localização dos Fakes em `src/fakes/*Fake.js` com bloqueio arquitetural explícito**:
   - *Escolha*: manter os Fakes em `src/fakes/` com espelho 1:1 `src/fakes/*Fake.test.js` e incluir `src/fakes/**/*.js` no escopo de cobertura `100%` do `vitest.config.js`, protegidos por regra arquitetural que impede qualquer arquivo de produção em `src/` de importar de `src/fakes/` ou `*Fake.js`.
   - *Alternativa considerada*: colocar Fakes fora de `src/` (ex.: `tests/fakes/`). Rejeitada porque o `AGENTS.md` de `arestaclimb.com` exige espelhamento 1:1 em `src/` e o `vitest.config.js` mede cobertura sobre `src/**/*.js` (garantindo que os Fakes sejam automaticamente verificados em 100% de cobertura).
2. **Validador arquitetural com lista fechada de débito legado (`LISTA_DEBITO_LEGADO_TESTES`)**:
   - *Escolha*: exportar a lista fechada dos 10 arquivos legados atuais no validador, falhando tanto se um arquivo fora da lista violar quanto se um arquivo da lista já estiver limpo (forcing function para zerar a lista no PR 2).
   - *Alternativa considerada*: esperar o PR 2 para introduzir o validador. Rejeitada porque separa claramente Onda 0 (guardrails + Fakes) de Onda 1 (saneamento + renomeação), mantendo cada PR coeso e auditável.
3. **Detecção estática sem falsos positivos em comentários**:
   - *Escolha*: remover comentários de linha (`//...`) e bloco (`/*...*/`) preservando quebras de linha antes de aplicar regex precisas de `import ... from`, `vi.(mock|doMock|spyOn|fn|stubGlobal)`, `(global|globalThis).fetch =` e `delete window.location`.
   - *Alternativa considerada*: adicionar parser AST de terceiros ao `package.json`. Rejeitada pelo Princípio VI (simplicidade e zero dependências extras desnecessárias).
4. **Fakes Fail-Fast na borda**:
   - `FetchFake` lança erro explícito quando uma URL não registrada é requisitada (evitando falsos positivos de rotas quebradas).
   - `NavegacaoFake` oferece objetos `janela` e `localizacao` puros em memória, além de fábrica de `documento` de ciclo de vida (`readyState` + `DOMContentLoaded`), eliminando mutação de `window.location`.

## Risks / Trade-offs

- [Risco] Regex sobre strings literais em testes do próprio validador poderiam disparar falsos positivos → [Mitigação] O arquivo `src/validadorArquiteturaTestes.test.js` escreve arquivos temporários em `os.tmpdir()` e constrói tokens de teste dinamicamente ou fica explicitamente auditado apenas em seu comportamento real sem conter chamadas `vi.*` reais.
- [Risco] `vitest.config.js` exigir 100% em `src/fakes/**/*.js` pode revelar branches defensivas redundantes → [Mitigação] Seguir o Princípio IV (resolução de cobertura pelo design), mantendo os Fakes enxutos, claros e sem ramos inalcançáveis.
