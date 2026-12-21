# Design Técnico: Documentos Legais em 9 Idiomas (`arestaclimb.com`)

## Contexto

O portal `arestaclimb.com` serve os documentos jurídicos da raiz (`public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md`) no site institucional e também atua como submódulo Git em `aresta_app/frontend/legal/repo/` e `fixalog/`.

Para o Fixalog, já existem 7 subdiretórios em `public/docs/{pt,en,es,fr,de,ja,ar}/`. A PEA-0023 define 9 idiomas oficiais para o Aresta Climb: `pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`.

## Decisões Arquiteturais

1. **Estrutura de diretórios uniforme `public/docs/<locale>/`:**
   - Criar `public/docs/{pt,en,es,fr,de,it,nl,ja,ar}/termos-de-uso.md` e `public/docs/{pt,en,es,fr,de,it,nl,ja,ar}/politica-de-privacidade.md`.
   - Os arquivos raiz `public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md` não são modificados, preservando 100% das rotas web e do workflow `notify_update_in_terms.yml` (que monitora alterações legais substantivas nos arquivos raiz canônicos).
2. **Contrato de âncora `(#privacy-policy)`:**
   - Em `public/docs/<locale>/termos-de-uso.md` (incluindo `pt/termos-de-uso.md`), o item 5 utiliza `(#privacy-policy)` no link para a Política de Privacidade (ex.: `[Política de Privacidade](#privacy-policy)` em `pt`, `[Privacy Policy](#privacy-policy)` em `en`, `[سياسة الخصوصية](#privacy-policy)` em `ar`, `[プライバシーポリシー](#privacy-policy)` em `ja`).
   - Isso permite que o `aresta_app` intercepte o toque de forma determinística e independente de idioma (`href == '#privacy-policy'`).
3. **Fidelidade jurídica e acessibilidade de linguagem:**
   - Todas as traduções refletem fielmente as 6 cláusulas de `public/docs/termos-de-uso.md` (vigência 25/10/2026) e todas as seções de `public/docs/politica-de-privacidade.md` (vigência 13/12/2026), preservando e-mail de contato (`contato@arestaclimb.com`), licença comunitária (`ODbL 1.0`), lista exata de 10 provedores em Serviços de Terceiros e ausência de jargões internos de banco/infraestrutura.
   - A função `removerSecaoServicosTerceiros` em `src/documentosLegais.test.js` passa a reconhecer também os cabeçalhos em italiano (`Servizi di Terze Parti`) e neerlandês (`Diensten van Derden`) para manter a verificação estrita contra menção indevida a Supabase fora da lista de terceiros.
4. **TDD Estrito:**
   - Primeiro expandir `src/documentosLegais.test.js` com os testes dos 9 pares de documentos do Aresta Climb e rodar Vitest para observar a falha (*Red*); em seguida redigir os 18 arquivos Markdown e confirmar passagem verde (*Green*) com `npm run coverage` (100%) e `npm run build`.

## Riscos e Mitigações

- **Menção acidental a termos técnicos proibidos em algum idioma:** Mitigado pela inclusão de todos os 9 `public/docs/<locale>/politica-de-privacidade.md` na lista `politicasPrivacidade` auditada por `src/documentosLegais.test.js`.
- **Inconsistência na direção RTL em árabe:** O Markdown em `ar/` utiliza texto árabe natural sem caracteres de controle LTR indevidos; links e URLs permanecem em sintaxe Markdown válida (`[...](https://...)` e `[...](#privacy-policy)`).
