# Tasks

## 1. Invariante de Paridade de Vigência (TDD Red)

- [x] 1.1 Refatorar `src/documentosLegais.test.js` para extrair a data de vigência em formato ISO (`YYYY-MM-DD`) em todos os idiomas oficiais e exigir paridade exata entre Termos de Uso e Política de Privacidade de cada produto e idioma (Aresta Climb 9 idiomas e Fixalog 7 idiomas) e com a versão canônica `pt-BR`, além de rejeitar datas antigas de Outubro/2026; executar `npm run coverage` e confirmar falha inicial (*Red*) apontando os 16 arquivos de Termos de Uso desatualizados.

## 2. Alinhamento dos Termos de Uso (TDD Green)

- [x] 2.1 Atualizar a data de vigência para **24 de Dezembro de 2026** (no formato localizado de cada idioma) nos 9 arquivos de Termos de Uso do Aresta Climb (`public/docs/termos-de-uso.md` e `public/docs/{ar,de,en,es,fr,it,ja,nl}/termos-de-uso.md`) e nos 7 arquivos de Termos de Uso do Fixalog (`public/docs/termos-de-uso-fixalog.md` e `public/docs/{ar,de,en,es,fr,ja}/termos-de-uso-fixalog.md`), verificando aprovação com 100% de cobertura via `npm run coverage`.

## 3. Validação de Build Estático

- [x] 3.1 Executar `npm run build` em `arestaclimb.com`, confirmando pré-renderização SSG limpa e zero erros de compilação.

## Workflow follow-up

- Arquivar a mudança OpenSpec (`openspec-archive-change`), sincronizando o delta em `documentos-legais`.
- Abrir Pull Request com DCO (`-s`) e seção `## Governança PEA` (`Dispensa PEA`) somente após os PRs de `aresta_app` e `fixalog` estarem mesclados na `main`, aguardar CI verde, mesclar e verificar o disparo automático de `notify_update_in_terms.yml`.
