# Aresta Climb - Hub Central & Documentação Legal

Bem-vindo ao repositório do site central do ecossistema **Aresta Climb**.
Este repositório é responsável por servir a infraestrutura web de documentação pública e acordos legais, Termos de Uso, Políticas de Privacidade e Smart Hub de Download com QR Code (adotamos DCO para contribuições).

O site foi construído com foco em **performance extrema, tipografia moderna e integração limpa com Markdown**.

## 🚀 Tecnologias Utilizadas

- **[Vite](https://vitejs.dev/):** Utilizado como bundler ultrarrápido e servidor de desenvolvimento.
- **Vanilla JS & CSS:** Zero frameworks pesados. Apenas JavaScript puro e CSS moderno com suporte a variáveis e _glassmorphism_.
- **[Marked.js](https://marked.js.org/):** Para renderizar em tempo real os documentos legais armazenados em formato `.md`.
- **[Vitest](https://vitest.dev/):** Para garantia de qualidade e 100% de cobertura de testes no parser de markdown.

## 🛠️ Arquitetura (MPA)

Este projeto usa a arquitetura de Múltiplas Páginas (MPA) configurada no Vite. As páginas disponíveis (pontos de entrada) são:
- `/` ➔ Landing page oficial do app Aresta Climb (`index.html`)
- `/croquis` (e `/croquis/<uid>/<slug>`, `/croquis/busca.json`, `/croquis/sitemap.xml`) ➔ Vitrine pública SSR de croquis servida na borda via Cloudflare Worker Route (`aresta-app-links`) sobre o D1 `aresta-catalogo`
- `/app` (e alias `/download`) ➔ Smart Redirect para App Store / Google Play e Hub QR Code (`app.html`)
- `/editor` ➔ Landing page e download do Editor Aresta Desktop (`editor.html`)
- `/editor/beta` ➔ Canal Beta do Editor Aresta para Windows (`editor/beta/index.html`)
- `/editor/beta/certificado-instalado` ➔ Callback técnico de validação do certificado Beta (`noindex`)
- `/termos-de-uso` ➔ Renderiza `termos-de-uso.md`
- `/politica-de-privacidade` ➔ Renderiza `politica-de-privacidade.md`
- `/politica-de-privacidade-editor` ➔ Renderiza `politica-de-privacidade-editor.md`
- `/termos-de-uso-fixalog` ➔ Renderiza `termos-de-uso-fixalog.md`
- `/politica-de-privacidade-fixalog` ➔ Renderiza `politica-de-privacidade-fixalog.md`
- `/privacidade-contribuidores` ➔ Renderiza `privacidade-contribuidores.md`
- `/contato` ➔ Renderiza `contato.md`
- `/excluir-conta` ➔ Página pública de exclusão de conta e dados do Aresta Climb (`excluir-conta.md`, exigida pelas lojas móveis e pré-renderizada nos 9 idiomas)
- `/contribuir` ➔ Guia unificado de contribuição aberta, PMAs, dados abertos (`ODbL 1.0` em `dinamico.arestaclimb.com`) e licenças (`contribuir.md`, pré-renderizado via SSG)
- `/comunidade` ➔ Redirecionamento para a comunidade oficial no WhatsApp (`noindex`)
- `/404` ➔ Página de erro e redirecionamento de rotas inexistentes (`404.html`, `noindex`)

Os documentos de origem ficam na pasta `/public/docs/` (81 arquivos Markdown ao todo: 9 documentos canônicos `pt-BR` na raiz e paridade 1:1 nas 8 subpastas traduzidas `/public/docs/{en,es,fr,de,it,nl,ja,ar}/`, conforme `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` de `aresta_api`). Os 4 documentos legais dos aplicativos (`termos-de-uso*.md` e `politica-de-privacidade*.md`) preservam a âncora canônica `(#privacy-policy)` para navegação offline nos apps móveis, enquanto o plugin SSG reescreve `href="#privacy-policy"` apenas no HTML web compilado para `/<lang>/politica-de-privacidade*`.

## 🌍 Internacionalização Estática (SSG em 9 Idiomas)

O portal gera estaticamente em tempo de build (`src/vitePluginI18nSsg.js` + `src/tradutorHtmlSsg.js`) todas as 15 páginas públicas nos 9 idiomas oficiais de `aresta_api` (`pt-BR` na raiz `/` e `/en/`, `/es/`, `/fr/`, `/de/`, `/it/`, `/nl/`, `/ja/`, `/ar/` mantendo slugs canônicos idênticos):
- **Dicionários tipados por paridade (`src/i18n/*.json`):** validados 1:1 em CI contra `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` e contra todos os marcadores `data-i18n*` das páginas HTML (zero chaves faltantes, órfãs ou vazias, e zero bloat de dicionários no JS do navegador).
- **Seletor acessível e banner discreto (`src/seletorIdioma.js`):** seletor `<details class="seletor-idioma">` sem bandeiras (`ISO · Nome Autônimo`) em todas as páginas públicas preservando a rota atual, e banner discreto opcional apenas na raiz `/` sugerindo o idioma do navegador sem redirecionamento automático.
- **Árabe RTL com fonte self-hosted:** páginas sob `/ar/` emitem `<html lang="ar" dir="rtl">`, carregam `NotoSansArabic` a partir de `public/fonts/` sob `font-src 'self'` e zeram `letter-spacing` para preservar ligaduras cursivas.
- **Sitemap e `hreflang`:** `src/vitePluginSitemap.js` emite `dist/sitemap.xml` com `xmlns:xhtml`, 117 URLs canônicas (13 páginas indexáveis × 9 idiomas) e links `<xhtml:link rel="alternate" hreflang="...">` com `x-default` apontando para `pt-BR` na raiz.

## 🔍 SEO, Sitemap Automatizado e Subdomínios

- **Geração Automática de `sitemap.xml` (`src/vitePluginSitemap.js`):** Durante o `npm run build` (e em tempo real em `GET /sitemap.xml` no modo dev/preview), o plugin do Vite gera as 117 URLs indexáveis nos 9 idiomas com `xmlns:xhtml` e `hreflang="x-default"` apontando para `pt-BR`, ignorando páginas `noindex`. O `public/robots.txt` declara tanto `https://arestaclimb.com/sitemap.xml` quanto o sitemap dinâmico da vitrine `https://arestaclimb.com/croquis/sitemap.xml`.
- **App Links / Universal Links (`.well-known/`):** `public/.well-known/assetlinks.json` e `public/.well-known/apple-app-site-association` (restrito a `/croquis/?*`) habilitam abertura nativa de URLs `/croquis/<uid>/<slug>` no aplicativo móvel mantendo páginas institucionais (`/`, `/editor`, `/termos-de-uso`) no navegador.
- **Regras para Subdomínios na Cloudflare / Storage:**
  - **`serving.arestaclimb.com` (Storage / R2):** O arquivo de referência versionado em `public/serving-robots.txt` deve ser publicado como `robots.txt` na raiz do bucket `serving.arestaclimb.com`, permitindo que imagens vinculadas sejam indexadas (`Allow: /`), mas bloqueando arquivos de dados (`*.binarypb`, `*.yaml`, `*.yml`) e pastas de instaladores (`/editor-macos/`, `/editor-beta/`, `/flatpak/`).
  - **`previa.arestaclimb.com` e `feedback.arestaclimb.com` (APIs):** Devem responder com cabeçalho HTTP `X-Robots-Tag: noindex, nofollow` (via Cloudflare Response Header Transform Rule) e/ou `robots.txt` com `Disallow: /`.
  - **`www.arestaclimb.com`:** Deve redirecionar via HTTP `301` para `https://arestaclimb.com` nas Redirect Rules da Cloudflare.

## 💻 Como Rodar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   *O site estará disponível no endereço local fornecido pelo terminal (geralmente `http://localhost:5173`).*

3. **Rodar a Suíte de Testes:**
   ```bash
   npm run test
   ```
   *(Seguimos rigorosamente os nossos [Princípios de Engenharia](AGENTS.md) e garantimos 100% de cobertura com `npm run coverage`)*

## 🌐 Build e Deploy (Cloudflare Pages)

A hospedagem está configurada para aproveitar o Edge Global da Cloudflare, garantindo que os termos carreguem instantaneamente em qualquer parte do mundo.

1. **Gere os arquivos de produção:**
   ```bash
   npm run build
   ```
   *Isto processará os assets e gerará a pasta `dist/` com os arquivos finais.*

2. **Deploy Automático:**
   O deploy é automatizado através da integração direta com o **Cloudflare Pages**. Basta realizar o push para a branch `main` e o Cloudflare irá rodar o build e publicar o site na mesma hora.

## 🤝 Como Contribuir

Confira o guia unificado do ecossistema em **[https://arestaclimb.com/contribuir](https://arestaclimb.com/contribuir)**. Todas as alterações seguem fluxo orientado a Pull Requests com commits assinados via DCO (`git commit -s`), e funcionalidades novas exigem uma **PMA** aprovada em [`aresta_api/pmas/`](https://github.com/aresta-climb/aresta_api/tree/main/pmas).

## 💜 Apoio Open Source — Sentry

[![Monitorado com Sentry](https://img.shields.io/badge/Monitorado_com-Sentry-362D59?style=for-the-badge&logo=sentry&logoColor=white)](https://sentry.io/?utm_source=github&utm_medium=referral)

O ecossistema **Aresta Climb** conta com o apoio oficial do **[Sentry](https://sentry.io/?utm_source=github&utm_medium=referral)** através do seu programa de incentivo a projetos Open Source (**Sponsored Business Plan**), garantindo observabilidade e estabilidade em todo o nosso ecossistema.

---
*© 2026 Aresta Climb - Criado com foco na comunidade da escalada.*
