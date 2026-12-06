# Design

## Context

Veja `proposal.md` para a análise das rejeições no Google Search Console. O portal `arestaclimb.com` é uma MPA estática construída com Vite e hospedada no Cloudflare Pages, onde diretórios com `index.html` (como `editor/beta/index.html`) respondem `200 OK` na URL com barra final (`/editor/beta/`) e emitem `308 Permanent Redirect` na versão sem barra.

## Goals / Non-Goals

**Goals:**
- Garantir que o *Googlebot Smartphone* indexe `/app` sem sofrer redirecionamento client-side para `play.google.com`.
- Eliminar o redirecionamento `308` contraditório em `/editor/beta/`.
- Entregar o texto completo dos documentos legais e de contato direto no HTML estático de build sem duplicar arquivos Markdown no repositório.

**Non-Goals:**
- Introduzir frameworks SSR pesados no `arestaclimb.com`.

## Decisions

### 1. Filtro de Crawlers em `detectPlatform` / `isBotUserAgent` (`src/appRedirect.js`)
- **Escolha**: Criar e exportar `isBotUserAgent(userAgent)` reconhecendo tokens padrão de crawlers (`googlebot`, `adsbot-google`, `apis-google`, `mediapartners-google`, `google-inspectiontool`, `bingbot`, `duckduckbot`, `slurp`, `baiduspider`, `yandexbot`, `facebot`, `facebookexternalhit`, `twitterbot`, `linkedinbot`, `whatsapp`, `telegrambot`, `discordbot`, `applebot`) e retornar `'desktop'` em `detectPlatform` quando detectado.
- **Racionalidade**: O *Googlebot Smartphone* inclui `Android` + `Googlebot/2.1` no mesmo User-Agent. Ao tratá-lo como visitante não-redirecionável, `/app` renderiza normalmente os botões e QR Code sem disparar `location.replace`.

### 2. Plugin Vite `transformIndexHtml` para Pré-renderização Markdown (`src/vitePluginMarkdownSsg.js`)
- **Escolha**: Implementar `pluginMarkdownSsg` usando o hook nativo `transformIndexHtml` do Vite e a biblioteca `marked` já instalada no projeto para ler `public/docs/<arquivo>.md` correspondente ao atributo `data-doc` e substituir o conteúdo de `#markdown-container`, marcando `data-prerenderizado="true"`. Em `src/main.js`, pular `loadAndRenderMarkdown` quando `data-prerenderizado="true"` já estiver presente, e refatorar `src/main.test.js` removendo `vi.mock` interno (Regra do Escoteiro do `AGENTS.md`).
- **Alternativas consideradas**:
  - *Copiar o texto HTML manualmente para dentro de cada `.html`*: Duplicaria os documentos legais em dois lugares e quebraria a fonte única em `public/docs/*.md`.

## Risks / Trade-offs

- **[Arquivo Markdown referenciado em `data-doc` inexistente]** $\rightarrow$ Mitigação: Seguindo o princípio *Fail-Fast* do `AGENTS.md`, `pluginMarkdownSsg` lança erro explícito durante o build caso `data-doc` aponte para um arquivo ausente em `public/`.
