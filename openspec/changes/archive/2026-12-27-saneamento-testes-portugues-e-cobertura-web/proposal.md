# Proposal

## Why

Após estabelecer os guardrails arquiteturais e as bibliotecas `test-only` de Fakes de borda no PR 1 (`guardrails-testes-e-fakes-web`), os 10 arquivos de teste legados de `arestaclimb.com` ainda acumulam 119 usos de `vi.mock`/`vi.spyOn`/`vi.fn` e mutações globais, a cobertura real de branches está em 86,7% com `src/main.js` excluído, diversos módulos e funções ainda mantêm nomes em inglês (Princípio I) e falhas em `markdownRenderer`, `editor` (clipboard) e `telemetry` ainda são engolidas sem encaminhamento ao Sentry (Princípio VIII).

**Governança PEA — Dispensa Técnica Explícita:** esta mudança realiza saneamento interno de testes, tradução de nomes de módulos/identificadores para português, cobertura comportamental integral e observabilidade Sentry, sem alterar URLs públicas, UX ou contratos em `aresta_api` (Via Rápida — Princípio XI do `AGENTS.md`).

## What Changes

- Eliminar integralmente os 119 usos de `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, `global.fetch =`, `globalThis.fetch =` e `delete window.location` nos testes, substituindo-os pelo `marked` real, diretórios temporários reais (`fs.mkdtempSync` no `vitePlugin404.test.js`) e pelos Fakes de borda (`fetchFake`, `navegacaoFake`, `umamiFake`, `ambienteNavegadorFake`).
- Renomear os módulos e funções legadas em inglês para português (atualizando todos os `.html`, `vite.config.js` e testes):
  - `src/appFallback.js` → `src/fallbackApp.js`
  - `src/appRedirect.js` → `src/redirecionamentoApp.js`
  - `src/markdownRenderer.js` → `src/renderizadorMarkdown.js`
  - `src/main.js` → `src/principalDocumentos.js`
  - `src/notFound.js` → `src/paginaNaoEncontrada.js`
  - `src/theme.js` → `src/tema.js`
  - `src/telemetry.js` → `src/analiticosUmami.js`
  - `src/landing.js` → `src/paginaInicial.js`
  - `src/domStructure.test.js` → `src/estruturaDom.test.js`
  - Traduzir exports em inglês de `src/editor.js` e `src/certificadoInstalado.js`.
- Integrar `enviarExcecaoSentryWeb` (`src/telemetria.js`) em erros HTTP/rede ao carregar Markdown e em erros ao copiar comando na área de transferência do editor (removendo `console.log` de produção e `console.warn`-only).
- Zerar `LISTA_DEBITO_LEGADO_TESTES` em `src/validadorArquiteturaTestes.js` (zero exceções toleradas).
- Elevar `coverage.thresholds` em `vitest.config.js` para 100% real em `lines`, `functions`, `branches` e `statements` sem nenhum `exclude`, simplificando ramificações defensivas inalcançáveis conforme o Princípio IV.

## Capabilities

### New Capabilities

### Modified Capabilities

- `qualidade-testes-web`: Zera a lista de débito legado de mocks/spies e eleva o limite global efetivo de cobertura do Vitest para 100% em todas as métricas sem exclusões.

## Impact

- Todos os módulos em `src/` e seus testes espelhados `*.test.js`.
- Páginas HTML MPA que referenciam os scripts em `/src/*.js` e `vite.config.js` / `vitest.config.js`.
- Sem impacto em rotas públicas do site, documentos legais ou contratos em `aresta_api`.
