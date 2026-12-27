# Tasks

## 1. Consolidação de Cobertura Efetiva no Vitest

- [x] 1.1 Atualizar `vitest.config.js` para declarar `coverage.thresholds` efetivo no Vitest 5 (piso anti-regressão global + 100% obrigatório em `src/validadorArquiteturaTestes.js` e `src/fakes/**/*.js`) e remover o bloco `test` duplicado de `vite.config.js`; verificar que `npx vitest run --coverage` aplica os limites reais.

## 2. Bibliotecas Test-Only de Fakes Determinísticos na Borda (`src/fakes/`)

- [x] 2.1 Implementar `src/fakes/fetchFake.js` com seu espelho `src/fakes/fetchFake.test.js` em TDD (respostas por URL, falhas determinísticas de rede, registro de requisições e erro Fail-Fast para URL não registrada) e verificar 100% de cobertura.
- [x] 2.2 Implementar `src/fakes/navegacaoFake.js` com seu espelho `src/fakes/navegacaoFake.test.js` em TDD (`location` com `replace`/`href`, simulação de erro em `replace`, registro de navegações e documento com ciclo `readyState`/`DOMContentLoaded`) e verificar 100% de cobertura.
- [x] 2.3 Implementar `src/fakes/umamiFake.js` com seu espelho `src/fakes/umamiFake.test.js` em TDD (captura de eventos e pageviews, injeção de erro determinístico e limpeza) e verificar 100% de cobertura.
- [x] 2.4 Implementar `src/fakes/ambienteNavegadorFake.js` com seu espelho `src/fakes/ambienteNavegadorFake.test.js` em TDD (`criarClipboardFake` com sucesso/falha e `criarMatchMediaFake` para `prefers-color-scheme`) e verificar 100% de cobertura.

## 3. Validador Arquitetural de Testes

- [x] 3.1 Implementar `src/validadorArquiteturaTestes.js` e `src/validadorArquiteturaTestes.test.js` em TDD (sobre árvores temporárias reais com `fs.mkdtempSync` e sobre o diretório `src/` real do repositório), validando bloqueio de imports de Fakes em produção, espelhamento 1:1 obrigatório, proibição de `vi.mock`/`vi.spyOn`/`vi.fn`/`vi.stubGlobal`/mutação global de `fetch`/`delete window.location` e consistência da lista fechada de débito legado.

## 4. Verificação Integrada

- [x] 4.1 Executar `npx vitest run --coverage` e `npx vite build`, confirmando 100% de passagem, 100% de cobertura em todos os novos módulos e build estático limpo.

## Workflow follow-up

- Sincronizar delta specs e arquivar a mudança via `openspec-archive-change`.
- Commitar com DCO (`git commit -s`), publicar a branch e abrir o PR 1 no repositório `aresta-climb/arestaclimb.com`.
