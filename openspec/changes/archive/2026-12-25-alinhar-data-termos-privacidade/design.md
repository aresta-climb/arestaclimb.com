# Design

## Context

Veja `proposal.md` para a motivação. Em `arestaclimb.com`, os documentos legais vivem em `public/docs/` (raiz `pt-BR` + traduções em subpastas por idioma) e são validados em CI por `src/documentosLegais.test.js` (Vitest com 100% de cobertura) e pré-renderizados pelo build Vite SSG.

## Goals / Non-Goals

**Goals:**
- Alinhar a data de vigência de todos os 16 arquivos de Termos de Uso (9 do Aresta Climb + 7 do Fixalog) para **24 de Dezembro de 2026**, igualando-as às 17 Políticas de Privacidade.
- Tornar a paridade de datas entre Termos de Uso e Política de Privacidade um invariante automático e dinâmico na suíte `src/documentosLegais.test.js`, impedindo regressões futuras quando uma Política for atualizada.

**Non-Goals:**
- Alterar o texto jurídico substancial das cláusulas dos Termos de Uso ou das Políticas de Privacidade além da data de vigência.
- Alterar datas de `politica-de-privacidade-editor.md` (já está em 24 de Dezembro de 2026) ou `privacidade-contribuidores.md`.

## Decisions

1. **Manter a data canônica de `24 de Dezembro de 2026` nos Termos de Uso**:
   - Decisão: Alinhar os Termos de Uso à data real da última alteração de mérito da Política de Privacidade (`24 de Dezembro de 2026`), sem tocar nas 17 Políticas.
   - Motivo: Em conjunto com o ajuste nos atualizadores de `aresta_app` e `fixalog` (que passam a ler a data diretamente do Markdown `pt-BR`), os aplicativos exibirão exatamente `24 de dezembro de 2026` mesmo com o merge ocorrendo em `25/12/2026`.

2. **Extração ISO localizada na suíte `src/documentosLegais.test.js`**:
   - Decisão: Implementar um parser de data de vigência localizada (`extrairDataVigenciaIso(conteudo, locale)`) cobrindo os 9 formatos oficiais (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`) e comparar diretamente `data(termos)` === `data(politica)` === `data(raiz pt-BR)` para cada produto.
   - Alternativa descartada: Manter apenas regex fixa para uma data específica (`24 de Dezembro de 2026`) sem comparar Termos vs. Política. Descartada porque uma futura atualização de Política poderia esquecer de atualizar o teste de Termos e reintroduzir o descompasso.

## Risks / Trade-offs

- **[Risco] Disparo do `notify_update_in_terms.yml` antes de `aresta_app` e `fixalog` lerem a data do Markdown** → Mitigação: Mesclar primeiro os PRs de `aresta_app` e `fixalog`, e só então mesclar o PR de `arestaclimb.com`.
- **[Risco] Efeito esperado de incremento de `kLegalVersion` e `kVersaoLegal`** → Mitigação: Comportamento desejado e transparente, pois os Termos de Uso `pt-BR` foram atualizados para refletir a vigência de `24/12/2026`.
