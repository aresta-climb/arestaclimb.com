# Tasks

## 1. TDD Red — Paridade 1:1 dos 9 Idiomas do Fixalog com `aresta_api`

- [x] 1.1 Atualizar o submódulo `aresta_api` para `origin/main` (commit da PEA-0049 aprovada) e confirmar `IDIOMAS_OFICIAIS_ARESTA` com os 9 idiomas via `git submodule status`
- [x] 1.2 Refatorar `src/documentosLegais.test.js` eliminando o array manual `IDIOMAS_TRADUZIDOS_FIXALOG`, unificando a validação do Fixalog sobre `IDIOMAS_OFICIAIS_ARESTA` (paridade de pastas `public/docs/<locale>/politica-de-privacidade-fixalog.md`, 9 Termos com 7 cláusulas e âncora `(#privacy-policy)` nas 8 traduções, 9 Políticas com 8 seções `##`, vigência de `24 de Dezembro de 2026`, aviso de prevalência `pt-BR`, links de terceiros e ausência de jargões) e confirmar falha Red via `npx vitest run src/documentosLegais.test.js`

## 2. Documentos Legais do Fixalog em Italiano (`it`) e Holandês (`nl`)

- [x] 2.1 Redigir `public/docs/it/termos-de-uso-fixalog.md` e `public/docs/it/politica-de-privacidade-fixalog.md` fiéis à raiz `pt-BR` (`24 dicembre 2026`, âncora `(#privacy-policy)`, aviso de prevalência `pt-BR`, 7 cláusulas / 8 seções `##`, prazo de `7 giorni`, links de terceiros incluindo Resend e zero jargões proibidos) e verificar que os casos `it` passam em `npx vitest run src/documentosLegais.test.js`
- [x] 2.2 Redigir `public/docs/nl/termos-de-uso-fixalog.md` e `public/docs/nl/politica-de-privacidade-fixalog.md` fiéis à raiz `pt-BR` (`24 december 2026`, âncora `(#privacy-policy)`, aviso de prevalência `pt-BR`, 7 cláusulas / 8 seções `##`, prazo de `7 dagen`, links de terceiros incluindo Resend e zero jargões proibidos) e verificar que `npx vitest run src/documentosLegais.test.js` passa integralmente (Green)
- [x] 2.3 Atualizar a lista de idiomas do Fixalog na seção X de `AGENTS.md` (7 → 9 idiomas) e verificar via `git diff` que os arquivos canônicos `public/docs/termos-de-uso-fixalog.md` e `public/docs/politica-de-privacidade-fixalog.md` permanecem intocados

## 3. Verificação Integrada de Cobertura e Build

- [x] 3.1 Executar `npm run coverage` e `npm run build` confirmando 100% de cobertura (linhas, ramos e funções), todos os testes verdes e presença dos 4 novos arquivos em `dist/docs/{it,nl}/`

## Workflow follow-up

- Concluir Portão 2 com `revisor-site` (`CODIGO_APROVADO`) antes de arquivar a mudança OpenSpec.
- Sincronizar delta specs para `openspec/specs/documentos-legais/spec.md`, validar com `openspec validate --specs` e mover para `openspec/changes/archive/`.
