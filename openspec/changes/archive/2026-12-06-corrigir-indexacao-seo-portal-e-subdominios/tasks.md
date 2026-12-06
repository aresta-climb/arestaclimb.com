# Tasks

## 1. Isenção de Crawlers em `/app` e Canônica `/editor/beta/`

- [x] 1.1 Atualizar por TDD `src/appRedirect.test.js` e `src/appRedirect.js` com `isBotUserAgent` impedindo redirecionamento client-side de crawlers móveis (`Googlebot Smartphone`, `bingbot`, `WhatsApp`, etc.), mantendo 100% de cobertura no Vitest.
- [x] 1.2 Alinhar `editor/beta/index.html`, `index.html`, `editor.html`, `src/domStructure.test.js` e `src/vitePluginSitemap.test.js` para a URL canônica com barra final `https://arestaclimb.com/editor/beta/`.

## 2. Pré-renderização Estática de Documentos Markdown no Build

- [x] 2.1 Implementar por TDD `src/vitePluginMarkdownSsg.js` + `src/vitePluginMarkdownSsg.test.js`, integrar ao `vite.config.js` e atualizar `src/main.js` + `src/main.test.js` (sem `vi.mock` interno) para pular `fetch` quando já pré-renderizado, validando `npm run coverage` com 100% e `npm run build` gerando os HTMLs completos.
