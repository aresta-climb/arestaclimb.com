# Tasks: Políticas de Privacidade para Carência de 7 Dias e Resend (`arestaclimb.com`)

## 1. Testes TDD de Conformidade Legal
- [x] 1.1 Atualizar `src/documentosLegais.test.js` (TDD Red):
  - Incluir as raízes canônicas (`public/docs/politica-de-privacidade.md`, `public/docs/politica-de-privacidade-fixalog.md` e `public/docs/politica-de-privacidade-editor.md`) junto às traduções nas verificações de vigência (**24 de Dezembro de 2026**), rejeição de datas antigas (**13 de Dezembro de 2026** / Outubro de 2026), URLs obrigatórias e menção ao prazo de **7 dias**;
  - Exigir `https://resend.com/legal/privacy-policy` em todas as 17 políticas de privacidade;
  - Exigir remoção da frase legada contraditória sobre preservação desidentificada de contribuições comunitárias nas 9 políticas do Aresta Climb;
  - Adicionar à matriz `padroesTecnicosProibidos` os termos unificados da PEA-0036 (`exclusao_agendada_em`, `idioma_preferido`, `agendar_exclusao_minha_conta`, `cancelar_exclusao_minha_conta`, `purgar_conta_agendada`, `processar-exclusoes-agendadas`, `pg_cron`, `/rest/v1/`, `/functions/v1/`).

## 2. Atualização das Políticas de Privacidade (17 Arquivos)
- [x] 2.1 Atualizar `public/docs/politica-de-privacidade.md` (pt-BR canônico) e suas 8 traduções (`en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`):
  - Adicionar o idioma preferido na seção de Conta Opcional (usado para comunicações da conta no idioma escolhido);
  - Atualizar exclusão/retenção e "Seus Direitos (LGPD)" com carência reversível de 7 dias, ocultação em poucos minutos (até 10 minutos), tela bloqueante para cancelar ou sair preservando dados do aparelho, remoção definitiva de conta/perfil/foto/caderneta/interações no app (comentários, votos de grau, alertas de segurança e confirmações `+1`), envio único de e-mail no idioma escolhido sem guardar o endereço depois, e remoção da frase antiga sobre contribuições comunitárias permanecerem desidentificadas;
  - Documentar explicitamente as exceções públicas no GitHub: Pull Requests de croquis (ODbL 1.0) e issues públicas de feedback;
  - Adicionar **Resend** (`https://resend.com/legal/privacy-policy`) em Serviços de Terceiros e atualizar a vigência para 24 de Dezembro de 2026.
- [x] 2.2 Atualizar `public/docs/politica-de-privacidade-fixalog.md` + 6 traduções (`en`, `es`, `fr`, `de`, `ar`, `ja`) e `public/docs/politica-de-privacidade-editor.md`:
  - Adicionar o idioma preferido em Fixalog §2 e Editor §1a;
  - Alinhar Fixalog §7 e Editor §5: pedido de exclusão via aplicativo Aresta Climb (ou `contato@arestaclimb.com`), carência reversível de 7 dias, tela bloqueante para confirmar cancelamento ou sair preservando dados locais do aparelho, remoção definitiva com e-mail único no idioma escolhido sem guardar o endereço depois (sem promessas sem base sobre acervos inexistentes);
  - Adicionar **Resend** (`https://resend.com/legal/privacy-policy`) em Serviços de Terceiros e atualizar a vigência / última atualização para 24 de Dezembro de 2026.

## 3. Verificação Final
- [x] 3.1 Executar `npm run coverage` (exigindo 100% de cobertura) e `npm run build` sem erros.
