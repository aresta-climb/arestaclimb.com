## ADDED Requirements

### Requirement: Validação Automatizada do Artefato Pós-Build (`dist/`)
O repositório SHALL executar um validador sobre o diretório `dist/` gerado por `vite build` garantindo presença de arquivos obrigatórios (`_headers`, `_redirects`, `sitemap.xml`, `404.html`, `robots.txt`, `.well-known/*`), paridade de todas as URLs de `sitemap.xml`, integridade de links internos e assets locais, pré-renderização SSG nas páginas com `data-doc` e paridade dos hashes SHA-256 da CSP no artefato final.

#### Scenario: Build íntegro passa em todas as verificações de `dist/`
- **WHEN** `vite build` gera `dist/` e `validarArtefatosDist` audita o diretório
- **THEN** todas as URLs do `sitemap.xml` existem em `dist/`, todos os links e assets internos resolvem sem 404, páginas `data-doc` possuem `data-prerenderizado="true"` sem `.loader`, e a CSP de `dist/_headers` coincide com os scripts inline gerados

#### Scenario: Link quebrado, página ausente do sitemap ou SSG incompleto falha a validação
- **WHEN** um HTML em `dist/` referencia um asset inexistente, uma URL do `sitemap.xml` não tem arquivo correspondente ou uma página `data-doc` mantém `.loader`
- **THEN** `validarArtefatosDist` lista cada inconsistência encontrada e falha o comando com código de saída diferente de zero

### Requirement: Smoke E2E em Navegador Real com CSP Aplicada e Acessibilidade
O repositório MUST executar testes E2E em Chromium headless (Playwright) sobre `dist/` servido com os cabeçalhos de segurança reais de `dist/_headers`, validando ausência de erros de console, exceções de página, violações de CSP e violações `critical`/`serious` de acessibilidade em viewports desktop e mobile.

#### Scenario: Páginas principais carregam e interagem sem erros nem violações de CSP em Chromium real
- **WHEN** a suíte Playwright percorre `/`, `/app`, `/editor`, `/editor/beta/`, `/termos-de-uso`, `/politica-de-privacidade`, `/termos-de-uso-fixalog`, `/contato`, `/contribuir` e `/404` sob os cabeçalhos reais de `dist/_headers`
- **THEN** ocorrem zero erros de página, zero erros de console, zero eventos `securitypolicyviolation`, as interações de tema/vitrine/FAQ/modal QR funcionam e a auditoria `axe-core` reporta zero violações `critical` ou `serious`
