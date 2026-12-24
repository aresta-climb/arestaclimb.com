# Proposal: Atualização das Políticas de Privacidade para Carência de 7 Dias e Resend (`PEA-0036`)

## Why
A `PEA-0036` (aprovada em `aresta-climb/aresta_api#36`) substitui a exclusão imediata de conta por um fluxo com **carência reversível de 7 dias**, ocultação rápida das contribuições públicas no aplicativo (em poucos minutos, até 10 minutos), remoção definitiva ao término do prazo (conta, perfil, caderneta, foto de perfil e interações comunitárias feitas no aplicativo — incluindo comentários, votos de grau, alertas de segurança e confirmações `+1`), sincronização do idioma escolhido na nuvem para comunicações da conta e envio de um único e-mail de confirmação da conclusão definitiva via **Resend**.

As Políticas de Privacidade públicas do ecossistema (Aresta Climb em 9 idiomas, Fixalog em 7 idiomas e Aresta Editor em pt-BR) precisam refletir integralmente esse fluxo em linguagem acessível, sem jargões técnicos internos, corrigindo também lacunas de validação nas políticas canônicas em português.

## What Changes
- Atualizar as 17 políticas de privacidade (`public/docs/politica-de-privacidade.md` + 8 traduções `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`; `public/docs/politica-de-privacidade-fixalog.md` + 6 traduções `en`, `es`, `fr`, `de`, `ar`, `ja`; e `public/docs/politica-de-privacidade-editor.md`):
  - Incluir o **idioma preferido** entre os dados sincronizados na conta (Aresta "Conta Opcional", Fixalog §2 e Editor §1a), explicando que é usado para comunicações da conta no idioma escolhido (como o e-mail de confirmação final);
  - Substituir a redação antiga de exclusão imediata (incluindo a seção "Seus Direitos (LGPD)" e removendo a frase contraditória de que contribuições comunitárias anteriores permaneceriam desidentificadas no acervo) pelo fluxo de **carência reversível de 7 dias**:
    - O pedido de exclusão é feito pelo aplicativo **Aresta Climb** (mantendo também o canal de suporte LGPD por `contato@arestaclimb.com`, sujeito ao mesmo ciclo de verificação/carência quando aplicável);
    - Durante os 7 dias, a sessão é encerrada em todos os aparelhos, as contribuições comunitárias no aplicativo ficam ocultas em poucos minutos (até 10 minutos) e, caso o usuário entre novamente em qualquer aplicativo do ecossistema (Aresta Climb, Fixalog ou Aresta Editor), uma tela bloqueante permite confirmar o cancelamento da exclusão (restabelecendo acesso e contribuições) ou sair da conta preservando os dados locais do aparelho;
    - Ao término do prazo de 7 dias, a conta, perfil, foto, caderneta e interações comunitárias feitas no aplicativo (comentários, votos de grau, alertas de segurança e confirmações `+1`) são removidos definitivamente; um único e-mail de confirmação é enviado no idioma escolhido sem guardar o endereço após o envio;
    - Deixar explícito que permanecem fora da exclusão da conta apenas colaborações públicas já registradas no GitHub — especificamente Pull Requests de croquis sob licença **ODbL 1.0** e **issues públicas de feedback** — sem fazer promessas não respaldadas sobre acervos inexistentes no Fixalog;
  - Incluir **Resend** (`https://resend.com/legal/privacy-policy`) na seção de Serviços de Terceiros das 17 políticas;
  - Atualizar a data de vigência / última atualização das 17 políticas para **24 de Dezembro de 2026** (preservando Termos de Uso inalterados em 25 de Outubro de 2026).
- Atualizar `src/documentosLegais.test.js` em TDD (Regra do Escoteiro) cobrindo inclusive as raízes canônicas em português (`politica-de-privacidade.md`, `politica-de-privacidade-fixalog.md` e `politica-de-privacidade-editor.md`) nas checagens de vigência, URLs obrigatórias (incluindo Resend), ODbL, carência de 7 dias, ausência de frases legadas contraditórias e lista unificada de termos técnicos proibidos.

## Capabilities

### New Capabilities
- Nenhuma nova capacidade; evolução da especificação `documentos-legais`.

### Modified Capabilities
- `documentos-legais`: atualiza requisitos de conteúdo, idioma preferido na conta, carência de 7 dias, exceções reais do GitHub (PRs de croquis ODbL 1.0 e issues públicas de feedback), Resend em Serviços de Terceiros, vigência das políticas de privacidade (24 de Dezembro de 2026) e cobertura completa de validação automatizada inclusive nos originais `pt-BR`.

## Impact
- **Arquivos modificados:** 17 políticas de privacidade em `public/docs/**` e `src/documentosLegais.test.js`.
- **Sem quebra de contratos ou rotas:** links web, âncoras `(#privacy-policy)`, avisos de prevalência pt-BR e Termos de Uso permanecem preservados.
