# Design

## Context

Veja `proposal.md` para motivação e lista completa de renomeações. O PR 1 introduziu `src/validadorArquiteturaTestes.js` e os 4 Fakes de borda em `src/fakes/`. Este PR conclui o saneamento de `arestaclimb.com` em um corte limpo: zero mocks/spies, 100% português, observabilidade Sentry nos caminhos de falha e 100% real de cobertura em todas as 4 métricas do Vitest.

## Goals / Non-Goals

**Goals:**
- Remover 100% das dependências de `vi.mock`/`vi.spyOn`/`vi.fn` e mutações globais nos testes de `arestaclimb.com`.
- Alinhar nomes de arquivos, funções e testes ao português brasileiro (Princípio I).
- Alcançar 100% real de cobertura (`statements`, `branches`, `functions`, `lines`) pela interface pública, removendo ramificações mortas pelo design (Princípio IV).
- Integrar `enviarExcecaoSentryWeb` nas falhas de carregamento Markdown e de cópia para clipboard (Princípio VIII).

**Non-Goals:**
- Alterar layout visual, textos públicos, URLs ou documentos legais.

## Decisions

1. **Injeção opcional de fronteiras externas em vez de globais acoplados**:
   - Módulos que consomem `fetch` (`renderizadorMarkdown.js`, `principalDocumentos.js`), `location`/`window` (`redirecionamentoApp.js`, `fallbackApp.js`, `paginaNaoEncontrada.js`, `certificadoInstalado.js`), `umami` (`analiticosUmami.js`), `matchMedia` (`tema.js`) e `clipboard` (`editor.js`) aceitam a dependência de borda via parâmetro de opções com padrão para o runtime real do navegador. Isso permite testar 100% dos fluxos usando os Fakes em `src/fakes/` sem jamais mutar `globalThis.fetch`, `window.location` ou `window.matchMedia`.
2. **Filesystem temporário real (`fs.mkdtempSync`) no `vitePlugin404.test.js`**:
   - Replicando o padrão já adotado em `vitePluginMarkdownSsg.test.js`, o teste do plugin 404 cria árvores reais de diretórios/HTML temporárias em `os.tmpdir()` e testa o plugin diretamente sem nenhum `vi.spyOn(fs, ...)`.
   - Em `vitePlugin404.js`, removem-se blocos `try/catch` redundantes em torno de `fs.existsSync`/`fs.statSync` sobre caminhos já normalizados (Princípio IV + VIII), simplificando o código de produção para atingir 100% de branches naturalmente.
3. **Auto-inicialização de módulos DOM sem ramos mortos**:
   - Padrões de auto-inicialização no top-level (`if (typeof document !== 'undefined') { ... }`) deixavam ramos inalcançáveis porque no JSDOM `document` sempre existe e `readyState` sempre é `'complete'` no momento do `import`. Extraímos a lógica de ligação de ciclo de vida para uma função explícita (ex.: `vincularInicializacaoDocumento(documento, callback)` ou equivalente em cada módulo testada nos dois estados `loading` e `complete` via `criarDocumentoCicloVidaFake`), invocada de forma limpa no carregamento do módulo.

## Risks / Trade-offs

- [Risco] Algum arquivo `.html` ficar apontando para nome antigo `/src/main.js` ou `/src/theme.js` e quebrar o `vite build` → [Mitigação] Atualizar todos os 16 `.html`, validar via `estruturaDom.test.js` e confirmar com `npx vite build` gerando todas as 16 páginas sem erro.
