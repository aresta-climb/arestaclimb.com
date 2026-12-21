# Proposta: Documentos Legais do Aresta Climb em 9 Idiomas (PEA-0023)

## Why

A **PEA-0023** (*Internacionalização Global do Aresta — 9 Idiomas na UI e Tradução Offline-First de Croquis*) expande a interface do aplicativo móvel `aresta_app` para 9 idiomas oficiais (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`) e introduz um seletor discreto de idioma no topo da tela de Termos de Uso no primeiro acesso.

Hoje o repositório `arestaclimb.com` — fonte única dos documentos jurídicos versionados consumidos via submódulo em `aresta_app/frontend/legal/repo/` — disponibiliza `public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md` apenas na raiz em Português, enquanto os 7 idiomas do Fixalog já seguem o padrão `public/docs/<locale>/`. Sem as versões localizadas nos 9 idiomas do Aresta Climb, usuários internacionais visualizariam Termos de Uso e Política de Privacidade em português no primeiro acesso.

## What Changes

- Criação dos 18 documentos legais localizados do aplicativo Aresta Climb em `public/docs/<locale>/termos-de-uso.md` e `public/docs/<locale>/politica-de-privacidade.md` para todos os 9 idiomas da PEA-0023 (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`).
- Uso obrigatório da âncora canônica `(#privacy-policy)` no link da Política de Privacidade em todas as 9 versões localizadas de `termos-de-uso.md` (permitindo detecção agnóstica de idioma no `aresta_app`), preservando integralmente o link web `[Política de Privacidade](/politica-de-privacidade)` no arquivo raiz `public/docs/termos-de-uso.md`.
- Expansão da suíte automatizada `src/documentosLegais.test.js` (TDD estrito) para validar existência, não vacuidade, âncora canônica `(#privacy-policy)`, clareza/linguagem acessível (zero vazamento de jargão interno de banco/infraestrutura ou menção indevida a Supabase fora da seção de Serviços de Terceiros, incluindo títulos em italiano `Servizi di Terze Parti` e neerlandês `Diensten van Derden`) e atualização de data de vigência em todos os 9 pares de documentos do Aresta Climb.

## Capabilities

### New Capabilities

- `documentos-legais`: Fornecimento canônico e testado dos Termos de Uso e da Política de Privacidade do Aresta Climb nos 9 idiomas suportados (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), com contrato de âncora `(#privacy-policy)` e conformidade de linguagem acessível.

### Modified Capabilities

- Nenhuma capability existente em `openspec/specs/` é alterada; os arquivos raiz do portal web (`public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md`) e os documentos do Fixalog permanecem intactos.

## Impact

- **Arquivos criados:** 18 arquivos Markdown em `public/docs/{pt,en,es,fr,de,it,nl,ja,ar}/{termos-de-uso,politica-de-privacidade}.md`.
- **Testes atualizados:** `src/documentosLegais.test.js` (Vitest com 100% de cobertura).
- **Documentação:** `README.md` atualizado se necessário para registrar a estrutura `public/docs/<locale>/` dos documentos legais do Aresta Climb.
- **Consumidores:** `aresta_app` (via submódulo `frontend/legal/repo/`).
- **Retrocompatibilidade:** 100% preservada no portal web (`public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md` inalterados).
