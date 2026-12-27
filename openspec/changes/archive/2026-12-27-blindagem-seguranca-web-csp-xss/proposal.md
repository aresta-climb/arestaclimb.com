# Proposal

## Why

O portal estático `arestaclimb.com` ainda publica cabeçalhos HTTP sem `Content-Security-Policy` (CSP) nem `Permissions-Policy` (mantendo o cabeçalho legado `X-XSS-Protection`), renderiza Markdown diretamente via `marked.parse` e `innerHTML` sem sanitização contra HTML cru ou esquemas `javascript:`, não valida automaticamente a integridade de `public/_headers`, `public/_redirects` e `public/.well-known/*`, nem possui automação de atualização de dependências (`dependabot.yml`) ou gate `npm audit` no CI.

**Dispensa explícita de PEA (Princípio XI):** trata-se de blindagem técnica de segurança, higiene de testes e cadeia de suprimentos, sem criação de funcionalidade nova de produto nem alteração de contratos em `aresta_api`.

## What Changes

- Atualizar `public/_headers` para remover `X-XSS-Protection` obsoleto e aplicar `Content-Security-Policy` estrita (com hashes SHA-256 exatos para os 3 scripts inline existentes, sem `'unsafe-inline'` nem `'unsafe-eval'` em `script-src`) e `Permissions-Policy`.
- Criar o módulo `src/sanitizadorMarkdown.js` (com espelhamento 1:1 `src/sanitizadorMarkdown.test.js` e 100% de cobertura) para escapar HTML cru e bloquear URLs inseguras (`javascript:`, `vbscript:`, `data:`) na renderização Markdown, integrando-o em `src/renderizadorMarkdown.js` (eliminando também interpolação direta de `statusText` em `innerHTML`) e em `src/vitePluginMarkdownSsg.js`.
- Criar o módulo `src/validadorSegurancaWeb.js` (com `src/validadorSegurancaWeb.test.js`) auditando:
  - Diretivas de segurança de `public/_headers` e paridade exata entre os hashes SHA-256 em `script-src` e todos os scripts inline das 16 páginas HTML do site (sem hashes faltantes nem obsoletos).
  - Sintaxe e integridade de `public/_redirects` e dos arquivos `public/.well-known/*` (`apple-app-site-association`, `assetlinks.json`, `security.txt` com `Expires` futuro).
  - Ausência de HTML cru ou links `javascript:` em todos os documentos `public/docs/**/*.md`.
- Adicionar `.github/dependabot.yml` (ecossistemas `npm` e `github-actions`) e etapa bloqueante `npm audit --audit-level=high` no `.github/workflows/pr-code-validator.yml`.
- Eliminar os avisos residuais `Not implemented: navigation to another Document` do `jsdom` em `src/analiticosUmami.test.js` e `src/certificadoInstalado.test.js`.

## Capabilities

### New Capabilities
- `seguranca-web`: Blindagem de cabeçalhos HTTP (CSP com hashes SHA-256, `Permissions-Policy`), renderização Markdown resistente a XSS (client-side e SSG), auditoria automatizada de `_headers`/`_redirects`/`.well-known/*` e proteção de cadeia de suprimentos no CI (`npm audit` + Dependabot).

### Modified Capabilities
- Nenhum requisito existente precisa ser alterado; as garantias existentes de `qualidade-testes-web` (100% de cobertura, espelhamento 1:1 e zero mocks) são preservadas integralmente.

## Impact

- `public/_headers`
- `src/sanitizadorMarkdown.js`, `src/sanitizadorMarkdown.test.js`
- `src/renderizadorMarkdown.js`, `src/renderizadorMarkdown.test.js`
- `src/vitePluginMarkdownSsg.js`, `src/vitePluginMarkdownSsg.test.js`
- `src/validadorSegurancaWeb.js`, `src/validadorSegurancaWeb.test.js`
- `src/analiticosUmami.test.js`, `src/certificadoInstalado.test.js`
- `.github/dependabot.yml`, `.github/workflows/pr-code-validator.yml`
