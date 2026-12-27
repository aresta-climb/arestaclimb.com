# Tasks

## 1. Sanitização Anti-XSS de Markdown (Cliente e SSG)

- [x] 1.1 Criar `src/sanitizadorMarkdown.test.js` (Red) e implementar `src/sanitizadorMarkdown.js` (Green) escapando HTML cru e neutralizando esquemas perigosos (`javascript:`, `vbscript:`, `data:`), verificando com `npx vitest run src/sanitizadorMarkdown.test.js`
- [x] 1.2 Integrar `renderizarMarkdownSeguro` e escape de `statusText` em `src/renderizadorMarkdown.js` e `src/vitePluginMarkdownSsg.js`, expandindo `src/renderizadorMarkdown.test.js` e `src/vitePluginMarkdownSsg.test.js` com payloads XSS e verificando aprovação com 100% de cobertura

## 2. Cabeçalhos CSP, Integridade de `_headers`/`_redirects`/`.well-known` e Higiene de Testes

- [x] 2.1 Criar `src/validadorSegurancaWeb.test.js` (Red) e implementar `src/validadorSegurancaWeb.js` (Green) auditando CSP/hashes SHA-256 exatos de todos os scripts inline HTML, `Permissions-Policy`, ausência de `X-XSS-Protection`, `_redirects`, `.well-known/*` e ausência de HTML cru em `public/docs/**/*.md`
- [x] 2.2 Atualizar `public/_headers` com `Content-Security-Policy` estrita (com os 3 hashes SHA-256 exatos) e `Permissions-Policy`, removendo `X-XSS-Protection`, verificando aprovação integral de `src/validadorSegurancaWeb.test.js`
- [x] 2.3 Eliminar os avisos `Not implemented: navigation to another Document` do `jsdom` em `src/analiticosUmami.test.js`, `src/certificadoInstalado.js` e `src/certificadoInstalado.test.js`, verificando saída limpa em `npx vitest run`

## 3. Cadeia de Suprimentos e Validação Final

- [x] 3.1 Criar `.github/dependabot.yml` (ecossistemas `npm` e `github-actions`) e adicionar `npm audit --audit-level=high` em `.github/workflows/pr-code-validator.yml`, verificando `npm audit --audit-level=high` local
- [x] 3.2 Executar `npx vitest run --coverage` (100% em todas as métricas) e `npx vite build` confirmando zero erros e zero avisos de navegação

## Workflow follow-up

- Arquivar a mudança OpenSpec (`openspec-archive-change`) sincronizando `openspec/specs/seguranca-web/spec.md`.
- Abrir Pull Request com commit DCO (`-s`), aguardar CI 100% verde e realizar merge na `main`.
