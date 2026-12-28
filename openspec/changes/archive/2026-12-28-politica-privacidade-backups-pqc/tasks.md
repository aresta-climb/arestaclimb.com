# Tasks

## 1. Testes Comportamentais de Documentos Legais (Red)

- [x] 1.1 Atualizar `src/documentosLegais.test.js` (Red) exigindo: vigência `28 de Dezembro de 2026` com asserção ISO explícita `'2026-12-28'` para Aresta Climb, Fixalog e Editor (movendo `24 de Dezembro de 2026` para `regexDatasAntigas`), isolamento da seção *Serviços de Terceiros* exigindo `Google Drive` vinculado a `https://policies.google.com/privacy` nas 19 políticas (além de `urlsTerceirosEditor`), mapas por idioma (`IDIOMAS_OFICIAIS_ARESTA`) para retenção de 30 dias em cópias de segurança (`30 يومًا` em árabe, sem colisão com `30 minutos`) e backup contínuo + remoção em 30 dias / imediata por lei ou moderação no Fixalog, e endurecimento de `padroesTecnicosProibidos` (sem `\b` antes de termos com `_`/`-`, cobrindo `pg_dump`, `pg_restore`, `age1pq1`, `ML-KEM`, `X-Wing`, `X25519`, `zstd`, `manifesto.json`, `aresta-backups`, `aresta-perfil`, `fixalog-laudos`, `feedback_anexos`, `aresta-catalogo`, `_quarentena`, `Cloudflare D1`, `Supabase Storage`, `Session Pooler`, `Sentry Crons`).

## 2. Atualização dos 37 Documentos Legais em 9 Idiomas (Green)

- [x] 2.1 Atualizar as 9 Políticas de Privacidade do Aresta Climb (`public/docs/politica-de-privacidade.md` + `en,es,fr,de,it,nl,ja,ar`) e a Política do Editor (`public/docs/politica-de-privacidade-editor.md`) com Google Drive, retenção máxima de até 30 dias em cópias de segurança criptografadas e vigência `28 de Dezembro de 2026`.
- [x] 2.2 Atualizar as 9 Políticas de Privacidade do Fixalog (`public/docs/politica-de-privacidade-fixalog.md` + `en,es,fr,de,it,nl,ja,ar`) com Google Drive, retenção de até 30 dias para dados de conta, backup contínuo criptografado de laudos publicados com eliminação em até 30 dias após remoção do serviço (ou remoção imediata por obrigação legal/moderação) e vigência `28 de Dezembro de 2026`.
- [x] 2.3 Alinhar a data de vigência de todos os 18 Termos de Uso (`termos-de-uso.md` e `termos-de-uso-fixalog.md` na raiz + 8 idiomas) para `28 de Dezembro de 2026`.

## 3. Validação Completa (`arestaclimb.com`)

- [x] 3.1 Executar todos os 4 gates obrigatórios de `pr-code-validator.yml`: `npm run coverage` (100% linhas/funções/ramos/statements), `npm run build`, `npm run validate:dist` e `npm run test:e2e` (Playwright Chromium + CSP + `axe-core`), confirmando 100% verde.
