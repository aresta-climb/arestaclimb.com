# Proposal

## Why

A **PEA-0049** aprovada (`aresta_api/peas/PEA-0049-internacionalizacao-fixalog-9-idiomas-slang.md`) eleva o Fixalog de 7 para os mesmos **9 idiomas oficiais** já adotados no aplicativo principal do Aresta Climb (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`). Hoje o repositório `arestaclimb.com` já fornece os documentos legais do Aresta Climb nos 9 idiomas, mas ainda mantém apenas 7 idiomas para os Termos de Uso e a Política de Privacidade do Fixalog (faltando Italiano `it` e Holandês `nl`) e valida o Fixalog contra um array manual de 6 traduções em `src/documentosLegais.test.js`.

## What Changes

- Adicionar os 4 documentos legais localizados do Fixalog faltantes, fiéis ao texto canônico em `pt-BR` na raiz (`24 de Dezembro de 2026`), com âncora `(#privacy-policy)` nos Termos de Uso e aviso explícito de prevalência da versão original em `pt-BR`:
  - `public/docs/it/termos-de-uso-fixalog.md`
  - `public/docs/it/politica-de-privacidade-fixalog.md`
  - `public/docs/nl/termos-de-uso-fixalog.md`
  - `public/docs/nl/politica-de-privacidade-fixalog.md`
- Preservar integralmente intactos os arquivos canônicos `public/docs/termos-de-uso-fixalog.md` e `public/docs/politica-de-privacidade-fixalog.md` (`pt-BR`), garantindo que `AtualizadorVersaoLegal` no `fixalog` atualize apenas os hashes traduzidos sem incrementar `kVersaoLegal`.
- Unificar `src/documentosLegais.test.js` eliminando o array manual `IDIOMAS_TRADUZIDOS_FIXALOG` e validando tanto o Aresta Climb quanto o Fixalog em paridade 1:1 contra `IDIOMAS_OFICIAIS_ARESTA` de `aresta_api` (9 Termos + 9 Políticas do Aresta Climb, 9 Termos + 9 Políticas do Fixalog e 1 Política do Aresta Editor = **19 Políticas de Privacidade** e **18 Termos de Uso**).
- Atualizar a referência documental de idiomas do Fixalog em `AGENTS.md` e `README.md` (se aplicável) e o submódulo `aresta_api` para o commit com a PEA-0049 aprovada.

## Capabilities

### New Capabilities

### Modified Capabilities
- `documentos-legais`: expandir a cobertura obrigatória de Termos de Uso e Política de Privacidade do Fixalog de 7 para os **9 idiomas oficiais** (`IDIOMAS_OFICIAIS_ARESTA`: `pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), elevando para 19 políticas de privacidade e 18 termos de uso validados com paridade estrutural, aviso de prevalência `pt-BR`, âncora `(#privacy-policy)` e vigência sincronizada.

## Impact

- Arquivos estáticos em `public/docs/it/` e `public/docs/nl/` (servidos pelo Cloudflare Pages e consumidos pelo `fixalog` via submódulo `app/legal/repo`).
- Suíte de validação `src/documentosLegais.test.js` (Vitest) e especificação `openspec/specs/documentos-legais/spec.md`.
- Workflow `.github/workflows/notify_update_in_terms.yml` (já monitora `public/docs/*/termos-de-uso-fixalog.md` e `public/docs/*/politica-de-privacidade-fixalog.md` via glob — dispara sincronização automática para `fixalog` no merge na `main`).
- Nenhuma alteração de contrato em `aresta_api` nem de runtime JavaScript/HTML do portal web.
