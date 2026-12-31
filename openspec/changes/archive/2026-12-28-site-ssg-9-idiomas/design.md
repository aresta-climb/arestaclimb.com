# Design — Site Institucional SSG em 9 Idiomas (`arestaclimb.com`, PMA-0055)

## Context

`arestaclimb.com` é um site estático MPA (Vite 8 + Vanilla JS + CSS + Marked.js) publicado no Cloudflare Pages com 100% de cobertura Vitest (linhas, funções, ramos e instruções), validação estrita de CSP por hash SHA-256 LF (`src/validadorSegurancaWeb.js` + `public/_headers`), auditoria pós-build de `dist/` (`src/validadorDistWeb.js`), guarda arquitetural 1:1 sem mocks (`src/validadorArquiteturaTestes.js`) e smoke E2E Playwright com `axe-core` (`e2e/smokePortal.spec.js`). Veja `proposal.md` para motivação e escopo.

## Goals / Non-Goals

**Goals:**
- Gerar versões HTML estáticas nos 9 idiomas de `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` (`aresta_api/openapi/generated/ts/idiomas_oficiais.ts`) sem duplicar arquivos `.html` no Git.
- Preservar política CSP estrita (`font-src 'self'`, zero novos scripts inline — atualizando apenas o hash SHA-256 LF do script inline já existente em `editor/beta/certificado-instalado/index.html` para ficar agnóstico de idioma), 100% de cobertura Vitest, 100% de paridade 1:1 `.js` ↔ `.test.js` sem `vi.mock`/`vi.spyOn` e 0 violações críticas/sérias no `axe-core`.
- Manter os 4 documentos legais de aplicativo (`termos-de-uso*.md` e `politica-de-privacidade*.md`, 36 arquivos ao todo) byte a byte intactos para não disparar bump falso de `kLegalVersion`/`kVersaoLegal`.

**Non-Goals:**
- Traduzir slugs de URL (`/en/termos-de-uso` mantém slug canônico).
- Redirecionar automaticamente visitantes na raiz `/` via JS ou Edge.
- Internacionalizar a vitrine `/<lang>/croquis*` (responsabilidade exclusiva do Worker `app-links` em `aresta_backend`, PR 3c).

## Decisions

### 1. Geração Estática Build-Time a partir de Marcadores Determinísticos (`src/tradutorHtmlSsg.js` + `src/vitePluginI18nSsg.js`)
- **Decisão:** manter as 16 páginas HTML da raiz como fonte canônica `pt-BR` anotadas com atributos semânticos `data-i18n="<chave>"`, `data-i18n-html="<chave>"` (para trechos curtos com `<strong>`/`<em>`/`<br>`) e `data-i18n-attr="attr1:chave1;attr2:chave2"` (para `aria-label`, `alt`, `content` em meta tags e mensagens `data-msg-*` lidas pelo JS client-side).
- **Por quê:** elimina 112 cópias de arquivos `.html` no Git, evita regex frágil sobre HTML (usa `JSDOM`, já em `devDependencies`) e permite testar em Vitest que 100% dos textos e chaves nos 9 dicionários `src/i18n/<lang>.json` estão sincronizados.
- **Conjuntos de rotas e regras explícitas:**
  - **14 páginas públicas localizadas** (emitem `pt-BR` na raiz + 8 variantes em `<lang>/<arquivo>`): `index.html`, `app.html`, `editor.html`, `editor/beta/index.html`, `editor/beta/certificado-instalado/index.html`, `contato.html`, `contribuir.html`, `termos-de-uso.html`, `politica-de-privacidade.html`, `politica-de-privacidade-editor.html`, `privacidade-contribuidores.html`, `termos-de-uso-fixalog.html`, `politica-de-privacidade-fixalog.html` e `404.html`.
  - **2 páginas `noindex` de redirect técnico mantidas apenas na raiz `pt-BR`**: `download.html` e `comunidade.html`. Elas **NÃO** recebem `.seletor-idioma`, **NÃO** recebem `hreflang` e **NÃO** geram variantes `/<lang>/...`.
  - **Seletor em `404.html` / `<lang>/404.html`**: os links do seletor apontam sempre para a raiz de cada idioma (`/` e `/<lang>/`), nunca para `/<lang>/404`.
  - **Ordem exata dentro de `traduzirDocumentoHtml`** (sem re-invocar `injetarMarkdownPrerenderizado` que exige `.loader` já removido pelo `pluginMarkdownSsg` em `transformIndexHtml: 'pre'`):
    1. Atualiza `<html lang="<codigo_bcp47>" dir="ltr|rtl">`, `<meta property="og:locale">`, `<link rel="canonical">` e (em páginas indexáveis sem `noindex`) injeta os 9 `<link rel="alternate" hreflang="...">` + `x-default` apontando para `pt-BR`.
    2. Aplica traduções nos marcadores `data-i18n`, `data-i18n-html` e `data-i18n-attr`, e remove todos os atributos `data-i18n*` do HTML final.
    3. Quando o documento contém `#markdown-container[data-doc]` e o idioma alvo não é `pt`, lê `public/docs/<lang>/<arquivo>.md`, converte com `marked` + `DOMPurify`, aplica `reescreverAncoraPrivacidadeWeb(htmlCompilado, caminhoDoc, codigoBase)` em documentos `termos-de-uso*.md`, substitui diretamente `#markdown-container.innerHTML` envolvendo o conteúdo em `<!--email_off-->...<!--/email_off-->`, atualiza `data-doc="/docs/<lang>/<arquivo>.md"` e mantém `data-prerenderizado="true"`. (Para `pt`, `pluginMarkdownSsg` já executou `reescreverAncoraPrivacidadeWeb` na etapa anterior.)
    4. Executa a **prefixação idempotente de links internos** (após a injeção do Markdown localizado, cobrindo inclusive links dentro de `contato.md` e `contribuir.md`, sem jamais duplicar `/<lang>/<lang>/...`), preservando intocadas: URLs externas, âncoras `#...`, `mailto:`, `tel:`, rotas de `public/_redirects` (`/download`, `/comunidade`, `/termos-de-uso-fixlog`, `/politica-de-privacidade-fixlog`) e diretórios/arquivos estáticos (`/assets/`, `/brand/`, `/fonts/`, `/docs/`, `/favicon*`, `/.well-known/`, `/sitemap.xml`, `/robots.txt`).
    5. Injeta `<details class="seletor-idioma">` no cabeçalho das 14 páginas públicas (exceto `download.html` e `comunidade.html`) e o banner discreto oculto (`hidden`) `#banner-sugestao-idioma` exclusivamente na `index.html` raiz `pt-BR`.
  - **Execução no Vite (`vitePluginI18nSsg.js`, registrado após `pluginMarkdownSsg`):**
    - `transformIndexHtml` (`order: 'post'`): aplica enriquecimento `pt-BR` (seletor nas 14 páginas públicas, banner oculto na `index.html`, `hreflang` + `og:locale` nas 12 páginas indexáveis, remoção de `data-i18n*`).
    - `generateBundle`: guarda o HTML pré-tradução (antes da remoção de `data-i18n*`) por página pública em `Map` interno preenchido em `transformIndexHtml` (`order: 'pre'` ou captura antes do strip no `'post'`), e emite as 8 variantes `<lang>/<arquivo>` no bundle final sem re-ler templates crus sem hashes de assets Vite!
    - `dev` / `preview`: middleware serve rotas `/<lang>/...` dinamicamente aplicando o mesmo `traduzirDocumentoHtml`.

### 2. Dicionários e Catálogo Canônico (`src/dicionariosI18n.js` + `src/i18n/*.json`)
- **Decisão:** armazenar os 9 dicionários em `src/i18n/{pt,en,es,fr,de,it,nl,ja,ar}.json` (carregados em build/testes via `src/dicionariosI18n.js`) vinculados diretamente a `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` de `aresta_api/openapi/generated/ts/idiomas_oficiais.ts`.
- **Zero bloat no bundle do navegador:** nenhum dicionário JSON é importado pelo JS client-side. Textos dinâmicos curtos (`editor.js`, `paginaInicial.js`, `redirecionamentoApp.js`, `paginaNaoEncontrada.js`, `certificadoInstalado.js`, `renderizadorMarkdown.js` e os 12 rótulos de `renderizarCardSetor` em `fallbackApp.js`) leem seus rótulos já traduzidos diretamente de atributos `data-*` presentes no DOM estático (mantendo fallback `pt-BR` apenas quando o atributo não é informado em testes legados).

### 3. Seletor de Idioma Progressivo e Banner na Raiz (`src/seletorIdioma.js`)
- **Decisão:** renderizar o seletor como `<details class="seletor-idioma"><summary ...>PT</summary><ul class="seletor-idioma-menu"><li><a href="..." hreflang="..." lang="...">PT · Português</a></li>...</ul></details>` (puro HTML sem JS inline, 100% navegável por crawlers e teclado).
- `src/seletorIdioma.js` (importado em `tema.js`, que já roda em todas as páginas) adiciona aprimoramento progressivo: fechamento via `Escape` e clique fora, e exibição do banner discreto `#banner-sugestao-idioma` exclusivamente na raiz `/` quando `navigator.languages` resolve para um dos 8 idiomas não-`pt` e `localStorage['aresta-banner-idioma-dispensado'] !== '1'`. Erros inesperados são reportados a `telemetria.js`.

### 4. Tipografia RTL Árabe 100% Self-Hosted, Remoção de Estilos Inline Físicos e CSP (`public/fonts/`, `public/_headers`)
- **Fonte:** embarcar `NotoSansArabic-Regular.ttf` e `NotoSansArabic-Bold.ttf` em `public/fonts/` com `@font-face` (`font-display: swap`), preservando `font-src 'self'` em `public/_headers`.
- **RTL e remoção de inline styles conflitantes:** migrar todos os estilos inline físicos/`letter-spacing` (`style="text-align: left;"`, `style="... letter-spacing: 0.05em ..."`, `style="margin-right: 16px;"`) nos templates `.html` (`editor.html`, `app.html`, `404.html` e nos 8 templates de documentos) para classes CSS lógicas (`margin-inline-end`, `text-align: start`); adicionar `dir="ltr"` em `<code id="flatpak-install-cmd">` (`editor.html`); sob `html[dir="rtl"]`, priorizar `NotoSansArabic` e forçar `letter-spacing: 0` (anulando tanto valores positivos quanto negativos em títulos/badges/botões).
- **CSP e `certificado-instalado/index.html`:** manter **zero** novos scripts inline; atualizar apenas o corpo estático do único `<script>` inline já existente em `editor/beta/certificado-instalado/index.html` para derivar o prefixo de idioma de `window.location.pathname` (`/^\/(en|es|fr|de|it|nl|ja|ar)(\/|$)/` → `/<lang>/editor/beta/` ou `/editor/beta/`) e atualizar exatamente esse 1 hash SHA-256 LF correspondente em `public/_headers` (validado integralmente por `src/validadorSegurancaWeb.js`).

### 5. Matriz de Integração Transversal (Restante Não Modificado do Repositório)

| Ponto existente no repositório | Impacto e integração obrigatória |
|---|---|
| `public/_headers` + `src/validadorSegurancaWeb.js` | Zero novos scripts inline; atualizar apenas o hash SHA-256 LF único do script inline existente em `editor/beta/certificado-instalado/index.html` (agora agnóstico de idioma). `validarCabecalhosSeguranca` auditará todas as páginas em `dist/` (inclusive as 112 localizadas). |
| `src/validadorDistWeb.js` | Expandir `ROTAS_EXTERNAS_WORKER` com `/croquis` e os 8 `/<lang>/croquis` derivados de `CATALOGO_IDIOMAS_OFICIAIS_ARESTA`; confirmar todos os 108 `<loc>` do `sitemap.xml` e todas as referências `href`/`src` em `dist/`; auditar ainda ausência de `data-i18n*` residuais, `lang="ar"` + `dir="rtl"` em `dist/ar/**/*.html` e presença dos 9 `hreflang` + `x-default` nas 108 páginas indexáveis. |
| `src/vitePluginSitemap.js` | Derivar deterministicamente as 108 URLs (12 páginas indexáveis × 9 idiomas) + `<xhtml:link rel="alternate" hreflang="...">` + `x-default` → `pt-BR` a partir das entradas HTML indexáveis e de `CATALOGO_IDIOMAS_OFICIAIS_ARESTA`, garantindo saída idêntica no `generateBundle` e no endpoint `GET /sitemap.xml` em `dev`/`preview`. |
| `src/vitePluginMarkdownSsg.js` | Extrair `reescreverAncoraPrivacidadeWeb(html, caminhoDoc, codigoIdioma)` reescrevendo `href="#privacy-policy"` exclusivamente no HTML compilado de `termos-de-uso*.md` (preservando os `.md` originais intactos); manter `<!--email_off-->` no wrapper. |
| `src/vitePlugin404.js` + `e2e/servidorDistCsp.mjs` | Em `vite dev`, remover prefixo `/<lang>` ao checar `existeArquivoOuRota` e `normalizarRotaSubdiretorio` nos templates base; em `vite preview` e `e2e/servidorDistCsp.mjs`, servir `dist/<lang>/404.html` para rotas inexistentes sob `/<lang>/...` (espelhando Cloudflare Pages) e adicionar MIME `.ttf` (`font/ttf`) / `.woff2` (`font/woff2`) em `servidorDistCsp.mjs`. |
| `src/fallbackApp.js`, `src/redirecionamentoApp.js`, `src/paginaNaoEncontrada.js`, `src/certificadoInstalado.js` | Em `analisarDeepLink` (`redirecionamentoApp.js`), aceitar prefixo opcional `/<lang>` antes de `/app`/`/download`; em `fallbackApp.js`, completar `ROTAS_RESERVADAS` (`/contribuir`, `/croquis`, `/editor/beta`, `/editor/beta/certificado-instalado` + prefixos `/<lang>`) e ler os 12 textos de `renderizarCardSetor` de atributos `data-msg-*` em `404.html`; em `paginaNaoEncontrada.js` e `certificadoInstalado.js`, redirecionar respeitando o prefixo `/<lang>` ativo. |
| `src/editor.js`, `src/paginaInicial.js`, `src/renderizadorMarkdown.js` | Ler mensagens dinâmicas curtas de atributos `data-*` no DOM já traduzido pelo SSG (preservando comportamento atual de todos os testes existentes). |
| `src/estruturaDom.test.js` | Atualizar a asserção literal da linha 285 (`mailto:contato@arestaclimb.com`) para permitir `data-i18n` preservando a proteção obrigatória `<!--email_off-->...<!--/email_off-->`. |
| `src/documentosLegais.test.js` | (a) Atualizar `removerSecaoServicosTerceiros` para reconhecer o título traduzido da seção 2 do Editor nos 8 idiomas e incluir as 8 traduções de `politica-de-privacidade-editor.md` em `politicasPrivacidade` + `politicasComLocale` (`24/12/2026`, `7 dias`, `urlsTerceirosEditor`, `AVISOS_PREVALENCIA_PT_BR`, 7 seções `## `); (b) validar nas 8 traduções monolíngues de `privacidade-contribuidores.md` `AVISOS_PREVALENCIA_PT_BR`, `padroesTecnicosProibidos`, ausência de `Supabase`, 5 cláusulas `### 1.`..`### 5.` e `contato@arestaclimb.com`; (c) validar em `contato.md` e `contribuir.md` paridade 1:1 de idiomas, `validarMarkdownSemHtmlCru` e links/licenças obrigatórios (sem aplicar `padroesTecnicosProibidos` a `contribuir.md`, que cita legitimamente `SQL/RLS`). |
| `src/validadorArquiteturaTestes.js` | Espelhamento 1:1 `.js` ↔ `.test.js` em todos os novos módulos (`dicionariosI18n.js`, `tradutorHtmlSsg.js`, `vitePluginI18nSsg.js`, `seletorIdioma.js`) e **zero** `vi.mock`/`vi.spyOn`/`vi.fn`/`vi.stubGlobal` em todos os novos `.test.js`. |
| `e2e/smokePortal.spec.js` + `README.md` | Jornada E2E real (Playwright + CSP real + `axe-core`) em `/en/`, `/ja/`, `/ar/` (incluindo asserção computada `letterSpacing === '0px'`/`'normal'` e `dir="rtl"`), `/en/termos-de-uso` (`#privacy-policy` reescrito), `/en/rota-inexistente` (servindo `en/404.html`), seletor `<details class="seletor-idioma" open>` e `#banner-sugestao-idioma` visível na raiz `/` (`en-US`) nos temas `light` e `dark` (desktop e mobile). Atualizar `README.md`. |
| Harnesses de caos/fuzzing e escala | `N/A` para fuzzing de UI móvel; mutação via Stryker (`npm run test:mutation`), `validate:dist` e smoke E2E Playwright (`npm run test:e2e`) atuam como harnesses de integridade do portal. |

## Risks / Trade-offs

- **[Risco] Cobertura Vitest cair abaixo de 100% em ramos de erro ou fallback** → Projetar funções puras sem ramos mortos/defensivos redundantes e cobrir cada ramo comportamental com testes unitários reais + Fakes determinísticos.
- **[Risco] Quebra de contraste ou acessibilidade `axe-core` no seletor/banner em modo claro/escuro ou RTL** → Validar ambos os temas com seletor aberto e banner ativo, além de `/ar/`, diretamente no Playwright com `AxeBuilder` em desktop e mobile.
- **[Risco] Alteração acidental dos 4 documentos legais dos apps disparando `notify_update_in_terms.yml`** → Checar `git diff` garantindo zero modificação nos 36 arquivos legais existentes de Aresta Climb e Fixalog.
