## ADDED Requirements

### Requirement: Tradução Completa dos Documentos Institucionais e de Privacidade Restantes (PMA-0055)
O repositório MUST disponibilizar nos 8 idiomas traduzidos (`en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`) os arquivos `contato.md`, `contribuir.md`, `politica-de-privacidade-editor.md` e `privacidade-contribuidores.md` em `public/docs/<locale>/`, com regras de integridade por família documental e sem modificar os 4 documentos legais de aplicativo.

#### Scenario: Validação das políticas traduzidas do Editor Desktop e de Contribuidores
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/<locale>/politica-de-privacidade-editor.md` e `public/docs/<locale>/privacidade-contribuidores.md` nos 8 idiomas
- **THEN** as 8 traduções de `politica-de-privacidade-editor.md` contêm o aviso de prevalência `pt-BR`, vigência `24/12/2026`, carência de `7 dias`, 7 seções `## `, URLs de terceiros do Editor e zero termos técnicos proibidos fora da seção 2 traduzida de Serviços de Terceiros
- **AND** as 8 traduções monolíngues de `privacidade-contribuidores.md` contêm o aviso de prevalência `pt-BR`, 5 cláusulas (`### 1.`..`### 5.`), `contato@arestaclimb.com`, zero menção a `Supabase` e zero termos técnicos proibidos

#### Scenario: Validação dos documentos institucionais traduzidos e imutabilidade dos termos dos apps
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/<locale>/contato.md`, `public/docs/<locale>/contribuir.md` e o conjunto total de 72 arquivos em `public/docs/`
- **THEN** todos os 8 documentos da raiz `pt-BR` possuem paridade 1:1 nas 8 subpastas traduzidas (sem pasta `public/docs/pt/`), sem HTML cru ou links `javascript:`, preservando links/licenças obrigatórios (permitindo citações técnicas legítimas como `SQL/RLS` em `contribuir.md`)
- **AND** os 36 arquivos de `termos-de-uso*.md` e `politica-de-privacidade*.md` dos aplicativos Aresta Climb e Fixalog permanecem intactos
