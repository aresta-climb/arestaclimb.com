# Documentos Legais — Delta PEA-0037

## ADDED Requirements

### Requirement: Documentação Institucional de Dados Abertos e Licenciamento Bipartido (PEA-0037)
A página `/contribuir` (`public/docs/contribuir.md`) MUST documentar o consumo aberto dos pacotes comunitários (`comunidade.{binarypb,yaml}`) em `dinamico.arestaclimb.com` sob **ODbL 1.0** (com atribuição e remoção após exclusão de conta), separando-os das camadas meteorológicas (`previsao.*` e `indice.*`) fora da ODbL 1.0 e apontando para `https://dinamico.arestaclimb.com/LICENCA.txt`.

#### Scenario: Guia institucional explica consumo ODbL 1.0 dos pacotes comunitários
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/contribuir.md`
- **THEN** confirma a presença de `dinamico.arestaclimb.com`, `comunidade.binarypb`, `comunidade.yaml`, licença **ODbL 1.0**, atribuição requerida e nota de remoção nas republicações após exclusão de conta

#### Scenario: Guia institucional delimita camadas meteorológicas fora da ODbL 1.0 e linka LICENCA.txt
- **WHEN** a suíte `src/documentosLegais.test.js` valida `public/docs/contribuir.md`
- **THEN** confirma o link oficial `https://dinamico.arestaclimb.com/LICENCA.txt`, a referência ao `LICENCAS_RESUMO.md` e a separação explícita de que `previsao.*` e `indice.*` seguem as licenças das fontes meteorológicas originais (não ODbL 1.0)
