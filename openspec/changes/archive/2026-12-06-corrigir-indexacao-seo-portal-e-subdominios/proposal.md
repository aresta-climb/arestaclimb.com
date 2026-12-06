# Proposal

## Why

O Google Search Console reporta erros de redirecionamento e *Soft 404* no portal institucional `arestaclimb.com` devido a três comportamentos técnicos: o auto-redirect JavaScript em `/app` redireciona o *Googlebot Smartphone* (User-Agent Android) para a Google Play Store, a rota `/editor/beta` apresenta contradição entre o redirect `308 -> /editor/beta/` do Cloudflare Pages e a tag `<link rel="canonical">` sem barra final, e as páginas documentais (`/contato`, `/termos-de-uso*`, `/politica-de-privacidade*`) servem apenas `<div class="loader">Carregando documento...</div>` no HTML estático inicial. Corrigir esses três pontos elimina os falsos erros de rastreamento e garante indexação imediata do conteúdo textual completo.

## What Changes

- **Preservação de Crawlers na Página `/app` (`src/appRedirect.js`)**: Detecção explícita de User-Agents de motores de busca e robôs de preview (`Googlebot`, `bingbot`, `DuckDuckBot`, `Baiduspider`, `YandexBot`, `Slurp`, `WhatsApp`, `facebookexternalhit`, `Twitterbot`, `LinkedInBot`, etc.) para não disparar `window.location.replace` automático em crawlers móveis, mantendo a página `/app` 100% renderizável e indexável pelo *Googlebot Smartphone*.
- **Alinhamento Canônico de `/editor/beta/`**: Padronização da URL canônica, `og:url`, links internos (`index.html` e `editor.html`) e entrada do `sitemap.xml` para `https://arestaclimb.com/editor/beta/` (com barra final), coincidindo com a rota `200 OK` servida pelo Cloudflare Pages sem redirect `308`.
- **Pré-renderização Estática de Documentos Markdown no Build (`src/vitePluginMarkdownSsg.js`)**: Novo plugin Vite que injeta em tempo de build (e dev/preview) o HTML renderizado via `marked` a partir do arquivo `public/docs/*.md` referenciado por `data-doc` dentro de `#markdown-container`, atualizando `src/main.js` para pular o `fetch` redundante quando o documento já estiver pré-renderizado no HTML entregue ao navegador/crawler.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-smart-redirect`: Isenção de crawlers e robôs de busca do redirecionamento automático client-side em dispositivos móveis na página `/app`.
- `seo-indexacao-sitemap`: Alinhamento da URL canônica `/editor/beta/` com barra final e pré-renderização estática no build das páginas documentais baseadas em Markdown.

## Impact

- `arestaclimb.com`: `src/appRedirect.js`, `src/appRedirect.test.js`, `src/vitePluginMarkdownSsg.js`, `src/vitePluginMarkdownSsg.test.js`, `src/main.js`, `src/main.test.js`, `vite.config.js`, `editor/beta/index.html`, `index.html`, `editor.html`, `src/domStructure.test.js` e `src/vitePluginSitemap.test.js`.
