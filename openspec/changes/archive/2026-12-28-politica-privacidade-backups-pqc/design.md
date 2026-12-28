# Design

## Context

Veja `proposal.md` para o contexto legal da **PMA-0058**. Em `arestaclimb.com`, os 37 documentos legais em `public/docs/` (9 idiomas para Aresta Climb, 9 idiomas para Fixalog e 1 `pt-BR` para o Editor) são auditados rigorosamente por `src/documentosLegais.test.js` quanto a paridade estrutural (`## ` e cláusulas), paridade de datas ISO entre Termos e Política, âncora `(#privacy-policy)`, aviso de prevalência `pt-BR` e ausência de jargões técnicos internos.

## Goals / Non-Goals

**Goals:**
- Redigir as atualizações de cópias de segurança criptografadas no Google Drive em linguagem simples, clara e natural em todos os 9 idiomas oficiais (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), sem vazar termos de infraestrutura (`pg_dump`, `age1pq1`, `ML-KEM`, `X-Wing`, `zstd`, nomes de buckets ou tabelas).
- Sincronizar a data de vigência para **28 de Dezembro de 2026** em todos os 37 documentos legais (18 Termos de Uso + 19 Políticas de Privacidade) preservando 100% da estrutura de seções (`## `), links web na raiz e âncora `(#privacy-policy)` nas traduções.
- Atualizar `src/documentosLegais.test.js` em TDD (Red → Green) e confirmar os 4 gates obrigatórios do CI (`npm run coverage` 100%, `npm run build`, `npm run validate:dist` e `npm run test:e2e` Playwright Chromium + `axe-core` + CSP) 100% verdes.

**Non-Goals:**
- Não altera layout, CSS, JavaScript de runtime (`src/*.js`) nem `kLegalVersion`/`kVersaoLegal` nos aplicativos consumidores (propagação ocorre automaticamente via `notify_update_in_terms.yml` após merge na `main`).

## Decisions

- **Data canônica única `2026-12-28`**: aplicada em formato nativo de cada idioma nos 37 documentos (`28 de Dezembro de 2026`, `December 28, 2026`, `28 de diciembre de 2026`, `28 décembre 2026`, `28. Dezember 2026`, `28 dicembre 2026`, `28 december 2026`, `2026年12月28日`, `28 ديسمبر 2026`), movendo `24 de Dezembro de 2026` para `regexDatasAntigas` e exigindo explicitamente igualdade ISO `'2026-12-28'` para Aresta Climb, Fixalog e Editor em `src/documentosLegais.test.js`.
- **Google Drive isolado na seção *Serviços de Terceiros***: listado como `[Google Drive](https://policies.google.com/privacy)` (com breve explicação amigável de "armazenamento de cópias de segurança criptografadas" em cada idioma) nas 19 políticas — inclusive no Editor Aresta Climb (`urlsTerceirosEditor`). Em `src/documentosLegais.test.js`, o teste isola explicitamente a seção *Serviços de Terceiros* (evitando falso positivo de TDD pelo link pré-existente de `Google Play Services`) e exige presença explícita de `Google Drive` vinculado a `https://policies.google.com/privacy` dentro dessa seção em todas as 19 políticas.
- **Retenção de 30 dias em cópias de segurança e hardening de regex**:
  - Validação por mapas indexados pelos 9 idiomas de `IDIOMAS_OFICIAIS_ARESTA`: `regexPrazoBackup30DiasPorLocale` (evitando colisão com `30 minutos` e respeitando a gramática árabe `30\s*يوم(?:اً|ًا)?` e japonesa `30\s*日`) e `regexBackupFixalogPorLocale` (cópia contínua de laudos publicados + eliminação em até 30 dias / imediata por lei ou moderação).
  - Endurecimento de `padroesTecnicosProibidos` sem `\b` antes de nomes com hífen/underscore (`aresta-perfil`, `fixalog-laudos`, `feedback_anexos`, `_quarentena`, `aresta-catalogo`) e bloqueando também `pg_dump`, `pg_restore`, `age1pq1`, `ML-KEM`, `X-Wing`, `X25519`, `zstd`, `manifesto.json`, `aresta-backups`, `Cloudflare D1`, `Supabase Storage`, `Session Pooler` e `Sentry Crons`.
  - **Aresta Climb (9 idiomas)**: novo tópico em *Retenção e Exclusão de Conta* informando que mantemos cópias de segurança criptografadas com retenção máxima de até 30 dias para proteção contra falhas técnicas e que, após a exclusão definitiva da conta (concluída após os 7 dias de carência), eventuais cópias anteriores são eliminadas automaticamente ao término desse ciclo de até 30 dias.
  - **Fixalog (9 idiomas)**: atualização na seção *7. Seus Direitos e Exclusão de Dados* (e na descrição de backup de laudos na seção 2) informando tanto o ciclo de até 30 dias para cópias de segurança criptografadas da conta/perfil após exclusão quanto que laudos técnicos publicados mantêm cópia de segurança criptografada contínua, sendo eliminados definitivamente em até 30 dias caso sejam removidos do serviço — ou imediatamente em remoções obrigatórias por lei ou moderação grave.
  - **Editor Aresta Climb (`pt-BR`)**: tópico equivalente na seção *5. Retenção, Edição de Perfil e Exclusão de Dados (LGPD)* sobre cópias de segurança criptografadas com retenção máxima de até 30 dias após a exclusão definitiva da conta.

## Matriz de Integração Transversal

| Ponto de Integração no Repositório | Estado Atual | Ação Obrigatória neste PR |
| :--- | :--- | :--- |
| `public/docs/politica-de-privacidade.md` + 8 idiomas (`en,es,fr,de,it,nl,ja,ar`) | Vigência `2026-12-24`; sem menção a Google Drive nem retenção de 30 dias em backups | Atualizar texto em linguagem clara nos 9 idiomas + data `2026-12-28` preservando contagem exata de seções `## ` |
| `public/docs/politica-de-privacidade-fixalog.md` + 8 idiomas | Vigência `2026-12-24`; sem menção a Google Drive, 30 dias ou remoção imediata legal/moderação | Atualizar texto em linguagem clara nos 9 idiomas + data `2026-12-28` preservando contagem exata de seções `## ` |
| `public/docs/politica-de-privacidade-editor.md` | Vigência `2026-12-24`; sem Google Drive em Terceiros nem retenção de 30 dias em backups | Atualizar em `pt-BR` + data `2026-12-28` |
| `public/docs/termos-de-uso*.md` + 8 idiomas (18 arquivos) | Vigência `2026-12-24` | Alinhar data de vigência para `2026-12-28` mantendo cláusulas, aviso de prevalência e links/âncora `(#privacy-policy)` intactos |
| `src/documentosLegais.test.js` | Exige `2026-12-24`, não valida Google Drive nem retenção de 30 dias nem bloqueia jargões de backup | Atualizar em TDD (Red → Green) com todas as novas verificações nos 9 idiomas |
| `.github/workflows/notify_update_in_terms.yml` | Dispara propagação automática ao mergear alterações em `public/docs/` na `main` | **Inalterado** (`N/A` — funcionará automaticamente após merge humano na `main`) |
| `src/*.js` (MPA runtime, telemetria, redirecionamento, markdown) | Não acoplados ao conteúdo textual dos `.md` | **Inalterado**; validado via `npm run coverage` (100%) e `npm run build` |
| Harnesses de validação pós-build e Smoke E2E (`npm run validate:dist` + `npm run test:e2e`) | `scripts/validarDist.mjs` valida links/SSG em `dist/` e `e2e/smokePortal.spec.js` executa Playwright Chromium desktop+mobile com CSP real e `axe-core` sobre `/termos-de-uso`, `/politica-de-privacidade` e `/termos-de-uso-fixalog` | Executar integralmente `npm run coverage` (100%), `npm run build`, `npm run validate:dist` e `npm run test:e2e` após atualizar os 37 documentos (robô caótico mobile: `N/A` no portal web) |

## Risks / Trade-offs

- **[Inconsistência de contagem de seções `## ` ou formatação de data em algum idioma]** → Mitigado integralmente pelas asserções automatizadas por idioma em `src/documentosLegais.test.js` (que extrai datas ISO via `extrairDataVigenciaIso`, confere contagem de `## `, valida termos proibidos e valida presença de Google Drive + 30 dias em todos os 9 idiomas).
