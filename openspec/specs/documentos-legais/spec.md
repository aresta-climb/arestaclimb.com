# Especificação: Documentos Legais do Aresta Climb em 9 Idiomas

## Purpose

Garante o fornecimento canônico, auditável e sincronizado dos Termos de Uso e da Política de Privacidade do aplicativo Aresta Climb em todos os 9 idiomas oficiais da PEA-0023 (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), com contrato de âncora `(#privacy-policy)` e linguagem acessível.

## Requirements

### Requirement: Pares Canônicos de Documentos Legais nos 9 Idiomas
O repositório MUST disponibilizar pares completos e fiéis ao texto canônico em Português (`public/docs/termos-de-uso.md` e `public/docs/politica-de-privacidade.md`) no diretório `public/docs/<locale>/` para exatamente os 9 códigos ISO 639-1 da PEA-0023: `pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja` e `ar`.

#### Scenario: Todos os 18 arquivos existem e têm conteúdo válido
- **WHEN** a suíte de validação `src/documentosLegais.test.js` inspeciona `public/docs/<locale>/` para `locale` em `[pt, en, es, fr, de, it, nl, ja, ar]`
- **THEN** tanto `public/docs/<locale>/termos-de-uso.md` quanto `public/docs/<locale>/politica-de-privacidade.md` existem e possuem conteúdo Markdown não vazio correspondendo integralmente às seções dos textos canônicos de vigência (Termos de Uso: 25 de Outubro de 2026; Política de Privacidade: 13 de Dezembro de 2026).

### Requirement: Âncora Canônica Agnóstica de Idioma para Política de Privacidade
Cada versão localizada em `public/docs/<locale>/termos-de-uso.md` MUST vincular o texto traduzido de "Política de Privacidade" à âncora canônica `(#privacy-policy)`, enquanto o arquivo raiz web `public/docs/termos-de-uso.md` MUST manter inalterado o link `[Política de Privacidade](/politica-de-privacidade)`.

#### Scenario: Interceptação agnóstica de idioma no aplicativo móvel
- **WHEN** um usuário toca no link da Política de Privacidade em qualquer um dos 9 idiomas localizados (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`)
- **THEN** o Markdown contém a âncora literal `(#privacy-policy)` permitindo que o aplicativo abra a folha modal da Política de Privacidade sem depender de palavras-chave em português.

#### Scenario: Preservação do portal web na raiz
- **WHEN** o portal web carrega `public/docs/termos-de-uso.md`
- **THEN** o arquivo continua contendo exatamente `[Política de Privacidade](/politica-de-privacidade)` sem regressão.

### Requirement: Linguagem Acessível e Ausência de Jargão Interno nas Políticas de Privacidade
Todas as 9 políticas de privacidade localizadas (`public/docs/<locale>/politica-de-privacidade.md`) MUST obedecer integralmente às regras de linguagem acessível e transparência verificadas em `src/documentosLegais.test.js`.

#### Scenario: Proibição de vazamento técnico e de infraestrutura
- **WHEN** a suíte `src/documentosLegais.test.js` valida todas as políticas de privacidade (incluindo os 9 novos arquivos do Aresta Climb)
- **THEN** nenhum arquivo contém nomes de tabelas/colunas SQL (`public.*`, `auth.users`, `autor_id_publico`, etc.), jargões de banco/autenticação (`RLS`, `UUID`, `NanoID`, `SQLite`, `JWT`, `OAuth`, `OTP`, `WebP`, `512x512`) ou referências a `Supabase` fora da seção dedicada de Serviços de Terceiros (incluindo cabeçalhos em italiano `Servizi di Terze Parti` e neerlandês `Diensten van Derden`).

### Requirement: Integridade do Build e Cobertura de Testes
A inclusão dos documentos localizados SHALL preservar o build de produção do portal e manter a cobertura de testes em `100%`.

#### Scenario: Verificação de CI local
- **WHEN** são executados `npm run coverage` e `npm run build`
- **THEN** todos os testes passam com 100% de cobertura de linhas/funções/ramos e o build Vite finaliza sem erros.
