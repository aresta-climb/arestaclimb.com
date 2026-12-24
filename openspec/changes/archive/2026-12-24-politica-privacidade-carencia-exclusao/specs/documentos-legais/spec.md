# documentos-legais Specification (Delta PEA-0036)

## MODIFIED Requirements

### Requirement: Pares Canônicos de Documentos Legais nos 9 Idiomas
O repositório MUST disponibilizar pares completos e fiéis ao texto canônico em Português (`public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md`) para os 9 idiomas da PEA-0023 (raiz pt-BR + `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), além das políticas do Fixalog (7 idiomas) e Aresta Editor (`pt-BR`). Todas as 17 políticas de privacidade MUST documentar o idioma escolhido na conta, a carência reversível de 7 dias da PEA-0036 e o Resend em Serviços de Terceiros.

#### Scenario: Todos os 18 arquivos existem e têm conteúdo válido
- **WHEN** a suíte de validação `src/documentosLegais.test.js` inspeciona as políticas canônicas em `public/docs/` e todas as traduções em `public/docs/<locale>/`
- **THEN** os arquivos de Termos de Uso (vigência: 25 de Outubro de 2026) e todas as 17 Políticas de Privacidade — incluindo as raízes `pt-BR` do Aresta Climb, Fixalog e Aresta Editor — existem, preservam paridade estrutural (`## `) com o original em `pt-BR`, registram vigência de **24 de Dezembro de 2026** e rejeitam datas antigas de Outubro ou 13 de Dezembro de 2026.

#### Scenario: Políticas de privacidade refletem carência de 7 dias, purga de interações e Resend
- **WHEN** a suíte `src/documentosLegais.test.js` verifica todas as 17 políticas de privacidade (Aresta Climb, Fixalog e Aresta Editor)
- **THEN** todas as 17 políticas citam o prazo de **7 dias** e incluem o link oficial do Resend (`https://resend.com/legal/privacy-policy`) em Serviços de Terceiros, e nenhuma das 9 políticas do Aresta Climb mantém a frase legada contraditória de que contribuições comunitárias permaneceriam desidentificadas após a exclusão.

### Requirement: Linguagem Acessível e Ausência de Jargão Interno nas Políticas de Privacidade
Todas as políticas de privacidade localizadas (`public/docs/politica-de-privacidade*.md` e `public/docs/<locale>/politica-de-privacidade*.md`) MUST obedecer integralmente às regras de linguagem acessível e transparência verificadas em `src/documentosLegais.test.js`.

#### Scenario: Proibição de vazamento técnico e de infraestrutura
- **WHEN** a suíte `src/documentosLegais.test.js` valida todas as 17 políticas de privacidade
- **THEN** nenhum arquivo contém nomes internos de banco, RPCs, funções ou rotas (`public.*`, `auth.users`, `autor_id_publico`, `exclusao_agendada_em`, `idioma_preferido`, `agendar_exclusao_minha_conta`, `cancelar_exclusao_minha_conta`, `purgar_conta_agendada`, `processar-exclusoes-agendadas`, `pg_cron`, `/rest/v1/`, `/functions/v1/`), jargões técnicos (`RLS`, `UUID`, `NanoID`, `SQLite`, `JWT`, `OAuth`, `OTP`, `WebP`, `512x512`) ou referências a `Supabase` fora da seção dedicada de Serviços de Terceiros.
