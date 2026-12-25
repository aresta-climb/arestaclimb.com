# Proposal

## Why

Os Termos de Uso do Aresta Climb e do Fixalog referenciam e incorporam expressamente a respectiva Política de Privacidade, de modo que qualquer atualização na Política implica atualização simultânea dos Termos. Atualmente, todas as 16 versões dos Termos de Uso (9 idiomas do Aresta Climb e 7 idiomas do Fixalog) ainda exibem vigência de **25 de Outubro de 2026**, enquanto todas as Políticas de Privacidade já estão vigentes desde **24 de Dezembro de 2026**, e a suíte de testes codificava essas datas separadas em vez de garantir paridade automática.

**Governança PEA (Dispensa PEA):** Atualização de documentos legais e reforço da suíte de validação automatizada em `arestaclimb.com`, dispensada de PEA conforme Princípio XI do `AGENTS.md`.

## What Changes

- Atualizar a data de vigência de todos os 9 arquivos de Termos de Uso do Aresta Climb (`pt-BR` na raiz + `ar`, `de`, `en`, `es`, `fr`, `it`, `ja`, `nl`) de **25 de Outubro de 2026** para **24 de Dezembro de 2026**, respeitando o formato localizado de cada idioma.
- Atualizar a data de vigência de todos os 7 arquivos de Termos de Uso do Fixalog (`pt-BR` na raiz + `ar`, `de`, `en`, `es`, `fr`, `ja`) de **25 de Outubro de 2026** para **24 de Dezembro de 2026**, respeitando o formato localizado de cada idioma.
- Refatorar `src/documentosLegais.test.js` para extrair a data de vigência em formato ISO (`YYYY-MM-DD`) de cada documento localizado e impor um invariante permanente: em todo produto (Aresta Climb e Fixalog) e em todo idioma, a data de vigência dos Termos de Uso deve ser idêntica à da Política de Privacidade correspondente e à da versão canônica `pt-BR`.

## Capabilities

### New Capabilities

### Modified Capabilities
- `documentos-legais`: Exigir paridade automática e permanente entre a data de vigência dos Termos de Uso e a da Política de Privacidade correspondente em todos os idiomas do Aresta Climb e do Fixalog, alinhando todos os Termos de Uso à vigência atual de **24 de Dezembro de 2026**.

## Impact

- `public/docs/termos-de-uso.md` e `public/docs/{ar,de,en,es,fr,it,ja,nl}/termos-de-uso.md`
- `public/docs/termos-de-uso-fixalog.md` e `public/docs/{ar,de,en,es,fr,ja}/termos-de-uso-fixalog.md`
- `src/documentosLegais.test.js`
- Propagação automática pós-merge via `.github/workflows/notify_update_in_terms.yml` para `aresta_app` e `fixalog`
