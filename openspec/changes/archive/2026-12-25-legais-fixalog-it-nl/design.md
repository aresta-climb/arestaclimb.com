# Design

## Context

Veja `proposal.md` para a motivação ligada à **PEA-0049**. Em `arestaclimb.com`, os documentos legais do Aresta Climb já operam nos 9 idiomas canônicos (`IDIOMAS_OFICIAIS_ARESTA` de `aresta_api`), com o `pt-BR` canônico na raiz `public/docs/` e 8 traduções em `public/docs/<locale>/`. Para o Fixalog, porém, `src/documentosLegais.test.js` mantinha um array estático `IDIOMAS_TRADUZIDOS_FIXALOG = ['en', 'es', 'fr', 'de', 'ar', 'ja']` e faltavam as traduções em Italiano (`it`) e Holandês (`nl`).

## Goals / Non-Goals

**Goals:**
- Publicar os 4 documentos legais do Fixalog em Italiano (`it`) e Holandês (`nl`) com fidelidade integral ao texto canônico `pt-BR` de 24 de Dezembro de 2026, âncora `(#privacy-policy)` e aviso de prevalência `pt-BR` exato já padronizado em `AVISOS_PREVALENCIA_PT_BR`.
- Unificar a validação do Fixalog em `src/documentosLegais.test.js` sobre `IDIOMAS_OFICIAIS_ARESTA` (removendo a lista manual `IDIOMAS_TRADUZIDOS_FIXALOG`), validando também que os 8 Termos traduzidos do Fixalog usam `(#privacy-policy)` e não contêm `(/politica-de-privacidade-fixalog)` e que as pastas em `public/docs/` mantêm paridade 1:1 com `IDIOMAS_OFICIAIS_ARESTA` também para o Fixalog.
- Garantir propagação automática via `.github/workflows/notify_update_in_terms.yml` sem alterar os arquivos `pt-BR` na raiz (preservando `kVersaoLegal` no Fixalog).

**Non-Goals:**
- Alterar o conteúdo dos documentos canônicos `pt-BR` na raiz.
- Traduzir páginas HTML institucionais ou rotas do portal web (fora de escopo da PEA-0049).

## Decisions

1. **Fonte única de idiomas de teste via `aresta_api`**: remover `IDIOMAS_TRADUZIDOS_FIXALOG` e reutilizar `IDIOMAS_TRADUZIDOS_ARESTA` (derivado de `IDIOMAS_OFICIAIS_ARESTA`) para Aresta Climb e Fixalog. Alternativa descartada: apenas acrescentar `'it'` e `'nl'` ao array manual — manteria duplicação suscetível a deriva futura.
2. **Textos exatos de aviso de prevalência `pt-BR` alinhados a `AVISOS_PREVALENCIA_PT_BR`**:
   - `it`: `Questa traduzione è fornita esclusivamente a scopo di riferimento. La versione ufficiale e giuridicamente vincolante è l'originale in portoghese brasiliano (pt-BR).`
   - `nl`: `Deze vertaling wordt uitsluitend ter referentie verstrekt. De officiële en juridisch bindende versie is het origineel in Braziliaans Portugees (pt-BR).`
   (Reutiliza exatamente a mesma frase já consolidada nos documentos em `it/` e `nl/` do Aresta Climb e verificada em `src/documentosLegais.test.js`.)
3. **Atualização documental do `AGENTS.md`**: atualizar a lista exemplificativa de idiomas do Fixalog na seção X de `AGENTS.md` de 7 para 9 idiomas para evitar contradição documental.

## Matriz de Integração Transversal

- **Ciclo de vida de arquivos estáticos e build Vite (`npm run build`)**: arquivos em `public/docs/{it,nl}/*-fixalog.md` são copiados automaticamente para `dist/docs/{it,nl}/` pelo Vite sem necessidade de alteração em `vite.config.js` ou `public/sitemap.xml` (os documentos traduzidos servem exclusivamente aos apps móveis via submódulo e link direto, igual aos do Aresta Climb).
- **Propagação automática para o `fixalog` (`.github/workflows/notify_update_in_terms.yml`)**: o workflow já inclui os filtros `public/docs/*/termos-de-uso-fixalog.md` e `public/docs/*/politica-de-privacidade-fixalog.md` e a regex `^public/docs/([a-z]{2}(-[A-Za-z]{2,4})?/)?(termos-de-uso|politica-de-privacidade)-fixalog\.md$`, garantindo disparo automático de atualização do submódulo `app/legal/repo` no `fixalog` no merge na `main` sem editar o workflow.
- **Compatibilidade com `AtualizadorVersaoLegal` do `fixalog`**: como `public/docs/termos-de-uso-fixalog.md` e `public/docs/politica-de-privacidade-fixalog.md` (raiz `pt-BR`) permanecem intactos, os novos arquivos em `it/` e `nl/` serão registrados em `kHashesLegais` sem incrementar `kVersaoLegal`.
- **Verificação ponta a ponta e harnesses**:
  - *Jornada E2E*: `src/documentosLegais.test.js` executa leitura real de disco (`fs.readFileSync`) de todos os 18 Termos de Uso e 19 Políticas de Privacidade, validando paridade com `IDIOMAS_OFICIAIS_ARESTA`, cláusulas, seções `##`, vigência ISO sincronizada, âncora `(#privacy-policy)`, aviso de prevalência `pt-BR`, links de terceiros (incluindo Resend) e ausência de jargões internos; `npm run build` valida empacotamento completo de `dist/docs/{it,nl}/*-fixalog.md`.
  - *Escala / Chaos / Smoke*: `N/A` para harness de caos/escala — o repositório não possui UI de lista/coleção dinâmica nem harness de caos, apenas build estático MPA Vite e suíte Vitest com 100% de cobertura (`npm run coverage` + `npm run build`).

## Risks / Trade-offs

- **Risco**: erro sutil na formatação de data em `it` (`24 dicembre 2026`) ou `nl` (`24 december 2026`), ou vazamento acidental de termos técnicos proibidos (`SQLite`, `UUID`, `OAuth`, `Supabase` fora de Serviços de Terceiros). → **Mitigação**: TDD estrito em `src/documentosLegais.test.js` validando todos os novos arquivos contra a suíte completa antes do PR.
- **Risco**: alteração acidental dos arquivos `pt-BR` na raiz dispararia re-aceite desnecessário no Fixalog. → **Mitigação**: verificar via `git diff` que nenhum arquivo raiz em `public/docs/*.md` foi modificado.
