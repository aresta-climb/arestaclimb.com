# Tarefas: Documentos Legais em 9 Idiomas (`arestaclimb.com`)

## 1. Testes Comportamentais e de Conformidade (TDD Red)

- [x] 1.1 Atualizar `src/documentosLegais.test.js` adicionando os 9 arquivos `public/docs/<locale>/politica-de-privacidade.md` (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`) à auditoria de existência, linguagem acessível e isolamento de `Supabase` (incluindo `Servizi di Terze Parti` e `Diensten van Derden` em `removerSecaoServicosTerceiros`).
- [x] 1.2 Adicionar testes em `src/documentosLegais.test.js` garantindo que todos os 9 arquivos `public/docs/<locale>/termos-de-uso.md` existem, não estão vazios, contêm a âncora canônica `(#privacy-policy)` e que o arquivo raiz `public/docs/termos-de-uso.md` continua preservando `[Política de Privacidade](/politica-de-privacidade)`, além das validações de paridade estrutural, vigência e anti-deriva `pt/` vs. raiz.
- [x] 1.3 Executar `npm test` e confirmar falha inicial (*Red*).

## 2. Tradução e Criação dos 18 Documentos Legais (TDD Green)

- [x] 2.1 Criar `public/docs/{pt,en,es,fr,de,it,nl,ja,ar}/termos-de-uso.md` com tradução fiel às 6 cláusulas canônicas, vigência de 25 de Outubro de 2026 e âncora canônica `(#privacy-policy)`.
- [x] 2.2 Criar `public/docs/{pt,en,es,fr,de,it,nl,ja,ar}/politica-de-privacidade.md` com tradução fiel a todas as 12 seções canônicas, vigência de 13 de Dezembro de 2026, 10 links oficiais na seção de Serviços de Terceiros e zero vazamento de jargões internos.

## 3. Documentação e Validação Final

- [x] 3.1 Atualizar `README.md` documentando os documentos legais localizados em 9 idiomas em `public/docs/<locale>/`.
- [x] 3.2 Executar `npm run coverage` (`20/20` suítes, `271/271` testes passando) e `npm run build` (build Vite limpo).
