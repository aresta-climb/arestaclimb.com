# Tasks

## 1. Renomeação e Saneamento de Módulos Centrais (Tema, Analíticos, Telemetria, Markdown e Principal)

- [x] 1.1 Migrar `theme.js` → `src/tema.js` + `src/tema.test.js` (em PT-BR, injeção de `matchMediaImpl` usando `criarMatchMediaFake`, 100% cobertura).
- [x] 1.2 Migrar `telemetry.js` → `src/analiticosUmami.js` + `src/analiticosUmami.test.js` (em PT-BR, usando `criarUmamiFake`, sem `vi.fn()`, 100% cobertura) e atualizar `src/telemetria.js` + `src/telemetria.test.js` para usar `criarFetchFake` e atingir 100% de branches.
- [x] 1.3 Migrar `markdownRenderer.js` → `src/renderizadorMarkdown.js` + `src/renderizadorMarkdown.test.js` (exercitando `marked` real + `criarFetchFake`, reportando falhas ao Sentry via `enviarExcecaoSentryWeb`, 100% cobertura) e `main.js` → `src/principalDocumentos.js` + `src/principalDocumentos.test.js` (usando `criarFetchFake` e `criarDocumentoCicloVidaFake`, 100% cobertura).

## 2. Renomeação e Saneamento de Fluxos de Páginas e Plugin 404

- [x] 2.1 Migrar `appRedirect.js` → `src/redirecionamentoApp.js` + `src/redirecionamentoApp.test.js`, `appFallback.js` → `src/fallbackApp.js` + `src/fallbackApp.test.js` e `notFound.js` → `src/paginaNaoEncontrada.js` + `src/paginaNaoEncontrada.test.js` (PT-BR, usando `criarNavegacaoFake`, `criarDocumentoCicloVidaFake` e `criarUmamiFake`, zero `vi.fn()` e zero `delete window.location`, 100% cobertura).
- [x] 2.2 Migrar `landing.js` → `src/paginaInicial.js` + `src/paginaInicial.test.js`, refatorar `src/editor.js` + `src/editor.test.js` (exports em PT-BR, `criarClipboardFake`, erro de clipboard reportado ao Sentry, sem `console.log`/`vi.spyOn`) e refatorar `src/certificadoInstalado.js` + `src/certificadoInstalado.test.js` (exports em PT-BR, `criarNavegacaoFake` + `criarDocumentoCicloVidaFake`, 100% cobertura).
- [x] 2.3 Refatorar `src/vitePlugin404.js` e `src/vitePlugin404.test.js` para usar diretórios temporários reais (`fs.mkdtempSync`) sem nenhum `vi.spyOn(fs, ...)` ou `vi.fn()`, atingindo 100% de cobertura.

## 3. Atualização de Páginas HTML, Validador e Threshold Global 100%

- [x] 3.1 Atualizar as referências `<script type="module" src="/src/...">` em todas as páginas `.html`, renomear `src/domStructure.test.js` → `src/estruturaDom.test.js`, zerar `LISTA_DEBITO_LEGADO_TESTES = []` em `src/validadorArquiteturaTestes.js` e ativar `thresholds: 100` global (sem `exclude`) em `vitest.config.js`.
- [x] 3.2 Executar `npx vitest run --coverage` (100% em todas as métricas, zero violações arquiteturais) e `npx vite build`, confirmando build completo sem erros.

## Workflow follow-up

- Sincronizar delta specs e arquivar a mudança via `openspec-archive-change`.
- Commitar com DCO (`git commit -s`), publicar a branch e abrir o PR 2 empilhado sobre a branch do PR 1 em `aresta-climb/arestaclimb.com`.
