# Design: Documentação Institucional de Dados Abertos em `arestaclimb.com` (PEA-0037)

## Context
A página `/contribuir` (`public/docs/contribuir.md`, pré-renderizada via SSG pelo `vitePluginMarkdownSsg`) é o ponto central institucional de contribuição, governança e licenças do ecossistema Aresta Climb. As 17 políticas de privacidade já foram atualizadas na `PEA-0036` com a redação de ocultação pública *"em poucos minutos"* e remoção definitiva após 7 dias, estando 100% compatíveis com o ciclo de 10 minutos da `PEA-0037`.

## Decisions
- **Seção dedicada em `public/docs/contribuir.md`**: adicionar subseção clara de **Dados Abertos e Licenças do Ecossistema** imediatamente após o resumo inicial da seção 3 (ou como seção própria numerada `## 4. Dados Abertos e Licenças`), detalhando:
  1. Código-fonte sob **MPL 2.0**;
  2. Metadados estruturados de croquis (`aresta_db`) e pacotes comunitários dinâmicos (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb` e `comunidade.yaml`) sob **ODbL 1.0** com atribuição obrigatória e nota de privacidade/remoção após exclusão de conta;
  3. Camadas meteorológicas e índice dinâmico (`v1/picos/{pico_id}/previsao.*` e `v1/indice.*`) expressamente **fora** da ODbL 1.0, sujeitas às licenças das fontes meteorológicas originais, com link direto para `https://dinamico.arestaclimb.com/LICENCA.txt` e `LICENCAS_RESUMO.md`.
- **Verificação TDD e Build**: adicionar testes unitários dedicados (1 comportamento por `it`) em `src/documentosLegais.test.js` verificando o conteúdo de `public/docs/contribuir.md`, mantendo `npm run coverage` em `100%` e `npm run build` sem erros (incluindo geração SSG de `dist/contribuir.html`).

## Risks / Trade-offs
- Mantém as políticas de privacidade inalteradas (evitando drift desnecessário nos 9 idiomas já auditados pela `PEA-0036`) e concentra a documentação técnica de dados abertos no guia `/contribuir`.
