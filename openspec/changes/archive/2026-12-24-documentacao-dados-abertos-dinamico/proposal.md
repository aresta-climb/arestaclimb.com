# Proposta: Documentação Institucional de Dados Abertos e Licenciamento Bipartido (PEA-0037)

## Why
Com a **PEA-0037**, o ecossistema Aresta Climb passa a disponibilizar votos de grau, comentários de beta e alertas ativos de segurança abertamente sob licença **ODbL 1.0** em `https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.{binarypb,yaml}` (com espelho legível YAML para terceiros), convivendo no mesmo domínio com arquivos meteorológicos sujeitos às licenças de suas fontes originais. O portal institucional (`arestaclimb.com`, especificamente a página `/contribuir`) precisa documentar claramente onde consumir esses dados abertos, como atribuí-los e como eles se diferenciam das camadas climáticas conforme `https://dinamico.arestaclimb.com/LICENCA.txt`.

## What Changes
- Atualizar `public/docs/contribuir.md` com seção dedicada **"Dados Abertos e Licenciamento (`ODbL 1.0` e `dinamico.arestaclimb.com`)"** explicando:
  - Como consumir os pacotes comunitários abertos em `https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb` e `comunidade.yaml` sob **ODbL 1.0**;
  - A atribuição requerida (*"Contém dados comunitários do Aresta Climb (arestaclimb.com), disponibilizados sob licença ODbL 1.0."*) e a nota de privacidade de remoção nas republicações após exclusão de conta;
  - A separação inequívoca frente às camadas meteorológicas e índice global (`v1/picos/{pico_id}/previsao.*` e `v1/indice.*`), que **não** são ODbL 1.0 e seguem as licenças das fontes meteorológicas originais conforme `https://dinamico.arestaclimb.com/LICENCA.txt` e o [Resumo de Licenças no `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md).
- Adicionar testes comportamentais em `src/documentosLegais.test.js` (1 comportamento por `it`) validando a presença e a integridade da documentação de dados abertos e licenciamento bipartido em `public/docs/contribuir.md`.

## Capabilities
### Modified Capabilities
- `documentos-legais`: adiciona requisito para documentação institucional de dados abertos e licenciamento bipartido em `public/docs/contribuir.md` (pré-renderizada em `/contribuir`).

## Impact
- `public/docs/contribuir.md`
- `src/documentosLegais.test.js`
