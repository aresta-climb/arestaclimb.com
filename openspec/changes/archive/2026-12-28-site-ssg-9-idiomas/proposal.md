# Proposal

## Why

Após a internacionalização dos aplicativos móveis (`aresta_app` na PMA-0023 e `fixalog` na PMA-0049) nos **9 idiomas oficiais**, o portal web institucional `arestaclimb.com` ainda exibe todas as páginas HTML — incluindo a vitrine inicial, o hub de download, o Editor Desktop, o guia de contribuição, o contato e até as versões web dos Termos de Uso e Políticas de Privacidade — exclusivamente em português brasileiro (`pt-BR`). Esta mudança implementa a fatia do repositório `arestaclimb.com` da **PMA-0055** aprovada e integrada na `main` de `aresta_api`, entregando geração estática (SSG) multilíngue completa nos 9 idiomas oficiais com SEO (`hreflang` e sitemap multilíngue), leitura RTL em Árabe, seletor de idioma no cabeçalho e 100% de paridade validada no CI.

## What Changes

- **Atualização do submódulo `aresta_api`**: sincronização para o contrato expandido da PMA-0055 (`CATALOGO_IDIOMAS_OFICIAIS_ARESTA` com `codigo_base`, `codigo_bcp47`, `nome_autonimo`, `eh_rtl`, `og_locale`, `prefixo_web`).
- **Dicionários i18n e tradução SSG no build do Vite**: criação de 9 dicionários estruturados (`src/i18n/<lang>.json`), marcadores determinísticos `data-i18n` / `data-i18n-html` / `data-i18n-attr` nas páginas canônicas `pt-BR` na raiz e plugin Vite (`src/vitePluginI18nSsg.js` + `src/tradutorHtmlSsg.js`) que gera as versões estáticas em `dist/<lang>/...` (slugs canônicos idênticos sob prefixo de idioma) sem duplicar arquivos `.html` no Git.
- **Tradução dos 4 documentos Markdown restantes (32 arquivos)**: criação de `contato.md`, `contribuir.md`, `politica-de-privacidade-editor.md` e `privacidade-contribuidores.md` em `public/docs/{en,es,fr,de,it,nl,ja,ar}/`, com aviso obrigatório de prevalência `pt-BR` nas duas políticas de privacidade e **preservação byte a byte** dos 4 documentos legais de aplicativo (`termos-de-uso*.md`, `politica-de-privacidade*.md`) para não incrementar `kLegalVersion`/`kVersaoLegal`.
- **Reescrita em build-time de `(#privacy-policy)`**: no HTML estático compilado de `/<lang>/termos-de-uso` e `/<lang>/termos-de-uso-fixalog`, `src/vitePluginMarkdownSsg.js` reescreve `href="#privacy-policy"` para `href="/<lang>/politica-de-privacidade"` (ou `-fixalog`) mantendo os arquivos `.md` intactos para os aplicativos móveis.
- **Seletor de idioma, banner discreto na raiz `/` e suporte RTL**:
  - Seletor acessível ISO + autônimo (`PT · Português`, …, `AR · العربية`, sem bandeiras) no cabeçalho trocando apenas o prefixo de idioma da rota atual (`src/seletorIdioma.js`).
  - Banner discreto opcional na raiz `/` quando `navigator.languages` apontar para outro idioma oficial e não houver dispensa prévia em `localStorage` — **sem redirecionamento automático** (SEO-safe).
  - Suporte completo a Árabe RTL (`dir="rtl"`, fonte `NotoSansArabic` self-hosted em `public/fonts/` sob `font-src 'self'`, zero `letter-spacing > 0` e propriedades CSS lógicas).
- **SEO multilíngue e validações pós-build/E2E**:
  - Tags `<link rel="alternate" hreflang="...">` cruzadas com `x-default` apontando para `pt-BR` na raiz (`https://arestaclimb.com/...`), `og:locale` localizada e `sitemap.xml` com `xmlns:xhtml` e `xhtml:link rel="alternate"`.
  - Atualização de `src/validadorDistWeb.js` (aceitando `/<lang>/croquis` como rotas do Worker `app-links`), `src/fallbackApp.js`, `src/paginaNaoEncontrada.js`, `e2e/servidorDistCsp.mjs` (MIME `.ttf`) e `e2e/smokePortal.spec.js` (Playwright + axe-core + CSP real nos idiomas traduzidos incluindo `/ar/` RTL).
  - Suíte Vitest de paridade 1:1 (`src/dicionariosI18n.test.js`, `src/tradutorHtmlSsg.test.js`, `src/vitePluginI18nSsg.test.js`, `src/seletorIdioma.test.js`, `src/documentosLegais.test.js`) mantendo **100% de cobertura**.

## Capabilities

### New Capabilities
- `internacionalizacao-site-ssg`: Geração estática multilíngue no build Vite nos 9 idiomas oficiais de `aresta_api`, seletor ISO + autônimo sem bandeiras, banner discreto de sugestão na raiz sem redirect automático, suporte RTL em Árabe com fonte self-hosted e reescrita build-time de âncora legal web.

### Modified Capabilities
- `documentos-legais`: Ampliação da cobertura multilíngue em `public/docs/<lang>/` para incluir `contato.md`, `contribuir.md`, `politica-de-privacidade-editor.md` e `privacidade-contribuidores.md` nos 8 idiomas traduzidos, mantendo aviso de prevalência `pt-BR`, linguagem acessível e imutabilidade dos 4 documentos legais dos apps.
- `seo-indexacao-sitemap`: Emissão de `<link rel="alternate" hreflang="...">` com `x-default` apontando para `pt-BR` na raiz e geração de `sitemap.xml` multilíngue com `xhtml:link rel="alternate"` para todas as páginas públicas indexáveis nos 9 idiomas.

## Impact

- **Repositório:** `arestaclimb.com` (submódulo `aresta_api`, `vite.config.js`, `src/`, `public/docs/`, `public/fonts/`, `e2e/`, `README.md`).
- **Contratos consumidos:** `aresta_api/openapi/generated/ts/idiomas_oficiais.ts` (`IDIOMAS_OFICIAIS_ARESTA`, `CATALOGO_IDIOMAS_OFICIAIS_ARESTA`).
- **Dependência de merge:** depende do merge de `aresta-climb/aresta_api#66` na `main` (PR aberta como Draft até o merge do PR 1).
