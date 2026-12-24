# Design: Políticas de Privacidade para Carência de 7 Dias e Resend (`arestaclimb.com`)

## Context
A suíte `src/documentosLegais.test.js` audita as 17 Políticas de Privacidade públicas do ecossistema (`public/docs/politica-de-privacidade.md` + 8 traduções; `public/docs/politica-de-privacidade-fixalog.md` + 6 traduções; e `public/docs/politica-de-privacidade-editor.md`), garantindo linguagem acessível, paridade estrutural (`##`), avisos literais de prevalência do texto original em `pt-BR` e ausência de jargões internos de infraestrutura.

## Architecture & Decisions

### 1. Adequação de Conteúdo nas 17 Políticas (Aderência Estrita à PEA-0036)
1. **Idioma escolhido sincronizado na conta (PEA-0036 §6 Passo 2):**
   - Acrescentar o **idioma preferido** (em linguagem simples, jamais o nome de coluna SQL) nas seções de dados da conta das 17 políticas:
     - Aresta Climb (9 idiomas): seção "Conta Opcional";
     - Fixalog (7 idiomas): §2 (dados da conta);
     - Aresta Editor (`pt-BR`): §1a (conta opcional do ecossistema).
   - Explicar que o idioma escolhido é salvo para que comunicações da conta (como o e-mail de confirmação final da exclusão) sejam enviadas no idioma do usuário.
2. **Ciclo de exclusão com carência reversível de 7 dias e purga total (PEA-0036 §3 e §4):**
   - **Aresta Climb (9 idiomas):**
     - Remover integralmente a redação antiga que afirmava que contribuições comunitárias anteriores permaneceriam desidentificadas no acervo, e atualizar também a seção **"Seus Direitos (LGPD)"** para não mais afirmar exclusão permanente imediata.
     - Detalhar que, ao solicitar a exclusão no aplicativo Aresta Climb (ou via `contato@arestaclimb.com`), a exclusão entra em **carência reversível de 7 dias**, a sessão é encerrada em todos os aparelhos (preservando guias baixados localmente), as contribuições comunitárias no aplicativo ficam ocultas em poucos minutos (até 10 minutos), e entrar novamente antes do prazo exibe uma tela bloqueante para confirmar o cancelamento (restabelecendo acesso e contribuições) ou sair da conta sem perder dados do aparelho.
     - Detalhar que, ao fim dos 7 dias, são removidos definitivamente a conta, o perfil, a foto de perfil, a caderneta pessoal e todas as interações comunitárias feitas no aplicativo (**comentários, votos de grau, alertas de segurança e confirmações `+1`**), enviando-se um único e-mail de confirmação no idioma escolhido sem guardar o endereço de e-mail após o envio.
     - Explicar explicitamente o que permanece fora da exclusão da conta: contribuições já integradas publicamente no GitHub — **Pull Requests de croquis** (sob licença **ODbL 1.0**) e **issues públicas de feedback**.
   - **Fixalog (7 idiomas) e Aresta Editor (`pt-BR`):**
     - Alinhar Fixalog §7 e Editor §5 à PEA-0036 §4: informar claramente que a solicitação de exclusão da conta compartilhada é feita diretamente no aplicativo **Aresta Climb** (ou pelo e-mail de contato `contato@arestaclimb.com` para solicitações LGPD, seguindo o mesmo prazo de carência de 7 dias).
     - Informar que, durante a carência de 7 dias, o acesso autenticado fica bloqueado na tela de conta agendada para exclusão, permitindo entrar novamente e confirmar o cancelamento na tela exibida, ou sair da conta preservando os dados locais do aparelho (laudos locais / arquivos locais de edição).
     - **Não** introduzir promessas sem base técnica sobre destino de laudos enviados a acervos remotos inexistentes no `aresta_backend` — manter rigorosamente o que já é suportado pela política atual e pela PEA-0036.
     - Mencionar o envio único de e-mail de confirmação final no idioma escolhido sem reter o endereço após a conclusão.
3. **Serviços de Terceiros e Vigência:**
   - Adicionar **Resend** (`https://resend.com/legal/privacy-policy`) na seção de Serviços de Terceiros das 17 políticas (envio pontual de e-mails transacionais da conta, como a confirmação da exclusão concluída).
   - Atualizar a data de vigência / última atualização das 17 políticas para **24 de Dezembro de 2026** (alinhada ao deploy/merge da PEA-0036; Termos de Uso permanecem em 25 de Outubro de 2026).

### 2. Correção de Lacunas e Unificação na Suíte TDD (`src/documentosLegais.test.js`)
- **Inclusão das raízes canônicas `pt-BR`:** estender as asserções de vigência (`24 de Dezembro de 2026`), rejeição de datas antigas (`13 de Dezembro de 2026` e `25 de Outubro de 2026`), URLs obrigatórias (incluindo `https://resend.com/legal/privacy-policy`), ODbL 1.0 e prazo de carência de 7 dias para cobrir **também** `public/docs/politica-de-privacidade.md`, `public/docs/politica-de-privacidade-fixalog.md` e `public/docs/politica-de-privacidade-editor.md` (além de todas as traduções).
- **Verificação de remoção da frase contraditória legada:** garantir que nenhuma das 9 políticas do Aresta Climb contenha a afirmação antiga de que contribuições comunitárias anteriores permanecem desidentificadas no acervo.
- **Lista unificada de padrões técnicos proibidos (idêntica entre spec, design, tasks e teste):** adicionar a `padroesTecnicosProibidos` os identificadores internos da PEA-0036: `exclusao_agendada_em`, `idioma_preferido`, `agendar_exclusao_minha_conta`, `cancelar_exclusao_minha_conta`, `purgar_conta_agendada`, `processar-exclusoes-agendadas`, `pg_cron`, `/rest/v1/` e `/functions/v1/`.

## Risks / Trade-offs
- **Risco:** esquecer de remover menção antiga em alguma tradução (ex.: `ja` ou `ar`) ou quebrar contagem de cabeçalhos `##`.
  - **Mitigação:** validação automatizada em todos os 17 arquivos por `src/documentosLegais.test.js` em `npm run coverage` e `npm run build`.
