# seguranca-web Specification

## Purpose

Estabelecer controles executáveis de segurança web no portal `arestaclimb.com`, incluindo Content Security Policy estrita com hashes SHA-256, sanitização anti-XSS na renderização de Markdown (client-side e SSG), integridade de arquivos de borda (`_headers`, `_redirects`, `.well-known/*`) e proteção contínua da cadeia de suprimentos no CI.

## Requirements

### Requirement: Cabeçalhos HTTP de Segurança e Content Security Policy Estrita
O arquivo `public/_headers` MUST declarar cabeçalhos modernos de defesa no bloco global `/*` (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`), removendo o cabeçalho depreciado `X-XSS-Protection`, sem permitir `'unsafe-inline'` nem `'unsafe-eval'` em `script-src`, e mantendo correspondência exata de hashes `'sha256-...'` com todos os scripts inline presentes nas páginas HTML do site.

#### Scenario: Todos os scripts inline das páginas HTML estão autorizados por hash SHA-256 exato na CSP
- **WHEN** o validador de segurança inspeciona `public/_headers` e todos os arquivos `.html` de entrada do site
- **THEN** cada bloco `<script>` inline possui seu hash `'sha256-...'` listado em `script-src`, não existem hashes obsoletos nem diretivas `'unsafe-inline'`/`'unsafe-eval'` em `script-src`, e `connect-src` autoriza apenas `'self'`, Umami (`https://analytics.arestaclimb.com`) e ingestão Sentry (`https://*.ingest.us.sentry.io`)

#### Scenario: Remoção de cabeçalho obrigatório ou adição de script inline não autorizado falha o teste
- **WHEN** um arquivo HTML recebe um script inline cujo hash SHA-256 não está em `public/_headers` ou `public/_headers` reintroduz `X-XSS-Protection` ou `'unsafe-inline'` em `script-src`
- **THEN** o validador reporta a violação específica e falha a suíte de testes

### Requirement: Renderização Markdown Resistente a XSS (Client-Side e SSG)
Toda conversão de Markdown em HTML — tanto no carregamento dinâmico em `src/renderizadorMarkdown.js` quanto na pré-renderização estática em `src/vitePluginMarkdownSsg.js` — SHALL escapar HTML cru embutido no Markdown, neutralizar esquemas de URL perigosos (`javascript:`, `vbscript:`, `data:`) em links e imagens, e escapar mensagens de erro HTTP antes de inserção no DOM.

#### Scenario: Payloads XSS em Markdown são neutralizados em texto seguro
- **WHEN** um documento Markdown contendo `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>` ou links `[clique](javascript:alert(1))` é renderizado
- **THEN** o HTML resultante não contém tags `<script>` executáveis, atributos `onerror` ativos nem `href="javascript:..."`, preservando a formatação Markdown legítima (`#`, `**`, listas, links `https://` e `mailto:`)

#### Scenario: Mensagem de status HTTP anômala não injeta HTML no container de erro
- **WHEN** o servidor retorna erro HTTP com `statusText` contendo marcação HTML maliciosa
- **THEN** `renderizadorMarkdown.js` exibe o texto de erro escapado com segurança sem interpretar tags HTML no DOM e reporta o erro ao Sentry

### Requirement: Integridade de Redirecionamentos, `.well-known` e Documentos Markdown Públicos
A suíte de testes SHALL validar automaticamente a sintaxe de `public/_redirects`, a validade estrutural de `public/.well-known/apple-app-site-association`, `public/.well-known/assetlinks.json` e `public/.well-known/security.txt` (incluindo data `Expires` não expirada), e a ausência de HTML cru ou URLs `javascript:` em `public/docs/**/*.md`.

#### Scenario: Arquivos `.well-known`, `_redirects` e `public/docs/**/*.md` íntegros passam na validação
- **WHEN** o validador inspeciona `public/_redirects`, `public/.well-known/*` e `public/docs/**/*.md`
- **THEN** todos os arquivos JSON são válidos, `security.txt` contém `Contact`, `Canonical` e `Expires` futuro, todas as regras de `_redirects` seguem `<origem> <destino> <codigo>`, e nenhum `.md` contém HTML cru ou esquema `javascript:`

### Requirement: Proteção Contínua de Cadeia de Suprimentos no CI
O repositório SHALL manter `.github/dependabot.yml` configurado para atualizações semanais dos ecossistemas `npm` e `github-actions`, e o workflow `.github/workflows/pr-code-validator.yml` MUST executar `npm audit --audit-level=high` bloqueando vulnerabilidades altas ou críticas em Pull Requests.

#### Scenario: Workflow de PR exige auditoria de dependências sem vulnerabilidades high/critical
- **WHEN** um Pull Request dispara `.github/workflows/pr-code-validator.yml`
- **THEN** o job executa `npm audit --audit-level=high` além de `vitest run --coverage` e `vite build`
