# Proposal

## Why

A **PMA-0058** aprovada na `main` do `aresta_api` (*Backups Diários Automáticos Criptografados Pós-Quânticos para o Google Drive*) institui cópias de segurança diárias criptografadas no Google Drive para os dados insubstituíveis do ecossistema Aresta Climb. Para garantir transparência legal (LGPD) aos usuários do Aresta Climb, Fixalog e Editor Aresta Climb, as Políticas de Privacidade nos 9 idiomas oficiais precisam informar em linguagem clara (sem jargão técnico interno) o uso do Google Drive, a retenção máxima de até 30 dias em cópias de segurança após exclusão de conta e o ciclo contínuo com quarentena de 30 dias (ou remoção imediata por obrigação legal/moderação) para laudos do Fixalog, alinhando a data de vigência em todos os Termos de Uso e Políticas de Privacidade para disparar a propagação automática (`notify_update_in_terms.yml`) após o merge na `main`.

## What Changes

- **Políticas de Privacidade (19 arquivos — 9 idiomas Aresta Climb, 9 idiomas Fixalog, 1 PT-BR Editor)**:
  - Inclui **Google Drive (Google LLC)** (`https://policies.google.com/privacy`) na seção de **Serviços de Terceiros** para armazenamento de cópias de segurança criptografadas (incluindo o Editor Aresta Climb).
  - Atualiza a seção de **Retenção e Exclusão de Conta** esclarecendo que cópias de segurança criptografadas retêm dados por **até 30 dias** para proteção contra falhas técnicas e que, após a exclusão definitiva da conta (concluída após os 7 dias de carência), eventuais cópias anteriores são eliminadas automaticamente ao final desse ciclo de até 30 dias.
  - No **Fixalog** (9 idiomas): explica que laudos técnicos publicados mantêm cópia de segurança criptografada contínua, sendo eliminados definitivamente em até 30 dias caso sejam removidos do serviço — ou imediatamente em remoções obrigatórias por lei ou moderação grave.
- **Alinhamento de data de vigência (37 documentos legais)**: atualiza a data de vigência de todos os 18 Termos de Uso (9 Aresta Climb + 9 Fixalog) e todas as 19 Políticas de Privacidade (9 Aresta Climb + 9 Fixalog + 1 Editor) para **28 de Dezembro de 2026** (com tradução exata em cada idioma, preservando o aviso de prevalência `pt-BR` e a âncora `(#privacy-policy)`).
- **Testes automatizados (`src/documentosLegais.test.js`)**: atualiza `regexVigenciaAtual` para `28 de Dezembro de 2026`, move `24 de Dezembro de 2026` para `regexDatasAntigas`, exige presença de **Google Drive** (`https://policies.google.com/privacy`) e do prazo de **30 dias** em cópias de segurança nas 19 políticas, valida a cláusula de backup contínuo/remoção no Fixalog nos 9 idiomas e amplia `padroesTecnicosProibidos` bloqueando jargões de backup (`pg_dump`, `age1pq1`, `ML-KEM`, `X-Wing`, `zstd`, `manifesto.json`, `aresta-backups`, `aresta-perfil`, `fixalog-laudos`, `feedback_anexos`, `Session Pooler`, `Sentry Crons`).

## Capabilities

### New Capabilities
<!-- Nenhuma nova capability; atualiza a capability existente documentos-legais. -->

### Modified Capabilities
- `documentos-legais`: Incorpora transparência sobre cópias de segurança criptografadas no Google Drive (retenção máxima de até 30 dias após exclusão de conta e ciclo contínuo/remoção no Fixalog), amplia a lista de termos técnicos proibidos e atualiza a vigência canônica sincronizada para 28 de Dezembro de 2026 em todos os 9 idiomas.

## Impact

- **Governança**: Implementa a entrega de conformidade legal da **PMA-0058** aprovada na `main` de `aresta_api`.
- **Propagação automática**: após merge na `main`, o workflow `notify_update_in_terms.yml` atualizará automaticamente `kLegalVersion` / `kVersaoLegal` nos apps consumidores (jamais editados manualmente).
