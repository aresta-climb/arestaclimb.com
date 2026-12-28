# Especificação: Documentos Legais do Aresta Climb e do Fixalog em 9 Idiomas

## Purpose

Garante o fornecimento canônico, auditável e sincronizado dos Termos de Uso e da Política de Privacidade do aplicativo Aresta Climb e do Fixalog em todos os 9 idiomas oficiais (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), além da política do Aresta Editor, com contrato de âncora `(#privacy-policy)` e linguagem acessível.

## Requirements

### Requirement: Pares Canônicos de Documentos Legais nos 9 Idiomas
O repositório MUST disponibilizar Termos de Uso e Política de Privacidade fiéis ao `pt-BR` nos 9 idiomas de `IDIOMAS_OFICIAIS_ARESTA` para o Aresta Climb e para o Fixalog, além da política `pt-BR` do Aresta Editor, com vigência sincronizada, aviso de prevalência `pt-BR` nas traduções e transparência sobre carência de 7 dias, Resend e cópias de segurança criptografadas no Google Drive.

#### Scenario: Todos os 18 arquivos existem e têm conteúdo válido
- **WHEN** a suíte de validação `src/documentosLegais.test.js` inspeciona os Termos de Uso e Políticas de Privacidade em `public/docs/` e em todas as subpastas `public/docs/<locale>/`
- **THEN** os 9 Termos de Uso do Aresta Climb, os 9 Termos de Uso do Fixalog (incluindo `it` e `nl`) e todas as 19 Políticas de Privacidade (Aresta Climb, Fixalog e Aresta Editor) existem, preservam paridade estrutural (`## ` e cláusulas) com o original em `pt-BR`, registram vigência de **28 de Dezembro de 2026**, rejeitam datas antigas (Outubro, 13 ou 24 de Dezembro de 2026) e incluem aviso de prevalência `pt-BR` em todos os documentos traduzidos

#### Scenario: Políticas de privacidade refletem carência de 7 dias, purga de interações e Resend
- **WHEN** a suíte `src/documentosLegais.test.js` verifica todas as 19 políticas de privacidade (Aresta Climb, Fixalog e Aresta Editor)
- **THEN** todas as 19 políticas citam o prazo de **7 dias** e incluem o link oficial do Resend (`https://resend.com/legal/privacy-policy`) em Serviços de Terceiros; todas as 9 políticas do Aresta Climb documentam a ocultação das contribuições em até **30 minutos** (sem manter prazo legado de 10 minutos ou "em poucos minutos"), mencionam **ODbL 1.0** e **MPL 2.0** nas colaborações públicas no GitHub (assim como a política do Aresta Editor) e nenhuma mantém a frase legada contraditória de que contribuições comunitárias permaneceriam desidentificadas após a exclusão

#### Scenario: Políticas de privacidade documentam cópias de segurança criptografadas no Google Drive com ciclo de 30 dias
- **WHEN** a suíte `src/documentosLegais.test.js` verifica a conformidade da **PMA-0058** em todas as 19 políticas de privacidade
- **THEN** todas as 19 políticas listam **Google Drive** (`https://policies.google.com/privacy`) em Serviços de Terceiros e informam retenção máxima de até **30 dias** em cópias de segurança criptografadas após a exclusão definitiva da conta; e todas as 9 políticas do Fixalog explicam a cópia de segurança contínua de laudos publicados, a eliminação definitiva em até 30 dias caso removidos do serviço e a remoção imediata em casos obrigatórios por lei ou moderação

### Requirement: Paridade Obrigatória de Vigência entre Termos de Uso e Política de Privacidade
Como os Termos de Uso incorporam por referência a respectiva Política de Privacidade, a data de vigência dos Termos de Uso MUST ser sempre idêntica à da Política de Privacidade correspondente em todos os 9 idiomas do Aresta Climb e do Fixalog, bem como idêntica à versão canônica em `pt-BR` do mesmo produto.

#### Scenario: Verificação automática de paridade ISO entre Termos e Política por produto e idioma
- **WHEN** `src/documentosLegais.test.js` extrai a data de vigência em formato ISO (`YYYY-MM-DD`) de cada documento localizado de Aresta Climb (9 idiomas) e Fixalog (9 idiomas)
- **THEN** cada arquivo de Termos de Uso possui data de vigência válida e idêntica à da Política de Privacidade do mesmo produto e idioma, e todas as traduções de um mesmo produto coincidem exatamente com a data canônica `pt-BR`

### Requirement: Âncora Canônica Agnóstica de Idioma para Política de Privacidade
Cada versão localizada em `public/docs/<locale>/termos-de-uso.md` e `public/docs/<locale>/termos-de-uso-fixalog.md` MUST vincular o texto traduzido de "Política de Privacidade" à âncora canônica `(#privacy-policy)`, enquanto os arquivos raiz web (`public/docs/termos-de-uso.md` e `public/docs/termos-de-uso-fixalog.md`) MUST preservar seus links web relativos.

#### Scenario: Interceptação agnóstica de idioma no aplicativo móvel
- **WHEN** um usuário toca no link da Política de Privacidade em qualquer um dos idiomas traduzidos (`en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`) do Aresta Climb ou do Fixalog
- **THEN** o Markdown contém a âncora literal `(#privacy-policy)` sem manter links relativos web (`/politica-de-privacidade*`), permitindo abrir a folha modal da Política de Privacidade sem depender de palavras-chave em português.

#### Scenario: Preservação do portal web na raiz
- **WHEN** o portal web carrega `public/docs/termos-de-uso.md` e `public/docs/termos-de-uso-fixalog.md`
- **THEN** os arquivos na raiz continuam contendo respectivamente `[Política de Privacidade](/politica-de-privacidade)` e `[Política de Privacidade](/politica-de-privacidade-fixalog)` sem regressão.

### Requirement: Linguagem Acessível e Ausência de Jargão Interno nas Políticas de Privacidade
Todas as políticas de privacidade localizadas (`public/docs/politica-de-privacidade*.md` e `public/docs/<locale>/politica-de-privacidade*.md`) MUST obedecer integralmente às regras de linguagem acessível e transparência verificadas em `src/documentosLegais.test.js`.

#### Scenario: Proibição de vazamento técnico e de infraestrutura
- **WHEN** a suíte `src/documentosLegais.test.js` valida todas as 19 políticas de privacidade
- **THEN** nenhum arquivo contém nomes internos de banco, RPCs, funções, rotas ou infraestrutura de backup (`public.*`, `auth.users`, `autor_id_publico`, `exclusao_agendada_em`, `idioma_preferido`, `agendar_exclusao_minha_conta`, `cancelar_exclusao_minha_conta`, `purgar_conta_agendada`, `processar-exclusoes-agendadas`, `pg_cron`, `/rest/v1/`, `/functions/v1/`, `pg_dump`, `age1pq1`, `ML-KEM`, `X-Wing`, `zstd`, `manifesto.json`, `aresta-backups`, `aresta-perfil`, `fixalog-laudos`, `feedback_anexos`, `Session Pooler`, `Sentry Crons`), jargões técnicos (`RLS`, `UUID`, `NanoID`, `SQLite`, `JWT`, `OAuth`, `OTP`, `WebP`, `512x512`) ou referências a `Supabase` fora da seção dedicada de Serviços de Terceiros.

### Requirement: Integridade do Build e Cobertura de Testes
A inclusão dos documentos localizados SHALL preservar o build de produção do portal e manter a cobertura de testes em `100%`.

#### Scenario: Verificação de CI local
- **WHEN** são executados `npm run coverage` e `npm run build`
- **THEN** todos os testes passam com 100% de cobertura de linhas/funções/ramos e o build Vite finaliza sem erros.

### Requirement: Documentação Institucional de Dados Abertos e Licenciamento Bipartido (PEA-0037)
A página `/contribuir` (`public/docs/contribuir.md`) MUST documentar o consumo aberto dos pacotes comunitários (`comunidade.{binarypb,yaml}`) em `dinamico.arestaclimb.com` sob **ODbL 1.0** (com atribuição e remoção após exclusão de conta), separando-os das camadas meteorológicas (`previsao.*` e `indice.*`) fora da ODbL 1.0 e apontando para `https://dinamico.arestaclimb.com/LICENCA.txt`.

#### Scenario: Guia institucional explica consumo ODbL 1.0 dos pacotes comunitários
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/contribuir.md`
- **THEN** confirma a presença de `dinamico.arestaclimb.com`, `comunidade.binarypb`, `comunidade.yaml`, licença **ODbL 1.0**, atribuição requerida e nota de remoção nas republicações após exclusão de conta

#### Scenario: Guia institucional delimita camadas meteorológicas fora da ODbL 1.0 e linka LICENCA.txt
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/contribuir.md`
- **THEN** confirma o link oficial `https://dinamico.arestaclimb.com/LICENCA.txt`, a referência ao `LICENCAS_RESUMO.md` e a separação explícita de que `previsao.*` e `indice.*` seguem as licenças das fontes meteorológicas originais (não ODbL 1.0)
