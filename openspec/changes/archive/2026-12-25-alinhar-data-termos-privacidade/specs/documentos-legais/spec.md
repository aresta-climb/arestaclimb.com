## MODIFIED Requirements

### Requirement: Pares Canônicos de Documentos Legais nos 9 Idiomas
O repositório MUST disponibilizar Termos de Uso e Política de Privacidade fiéis ao texto canônico `pt-BR` nos 9 idiomas da PEA-0023 (Aresta Climb), 7 idiomas do Fixalog e política `pt-BR` do Aresta Editor. Todas as 17 políticas MUST documentar idioma da conta, carência de 7 dias (PEA-0036) e Resend em Serviços de Terceiros, e todos os 16 Termos de Uso MUST acompanhar a vigência atual.

#### Scenario: Todos os 18 arquivos existem e têm conteúdo válido
- **WHEN** a suíte de validação `src/documentosLegais.test.js` inspeciona os Termos de Uso e Políticas de Privacidade em `public/docs/` e em todas as subpastas `public/docs/<locale>/`
- **THEN** os 9 Termos de Uso do Aresta Climb, os 7 Termos de Uso do Fixalog e todas as 17 Políticas de Privacidade (Aresta Climb, Fixalog e Aresta Editor) existem, preservam paridade estrutural (`## `) com o original em `pt-BR`, registram vigência de **24 de Dezembro de 2026** e rejeitam datas antigas de Outubro ou 13 de Dezembro de 2026

#### Scenario: Políticas de privacidade refletem carência de 7 dias, purga de interações e Resend
- **WHEN** a suíte `src/documentosLegais.test.js` verifica todas as 17 políticas de privacidade (Aresta Climb, Fixalog e Aresta Editor)
- **THEN** todas as 17 políticas citam o prazo de **7 dias** e incluem o link oficial do Resend (`https://resend.com/legal/privacy-policy`) em Serviços de Terceiros; todas as 9 políticas do Aresta Climb documentam a ocultação das contribuições em até **30 minutos** (sem manter prazo legado de 10 minutos ou "em poucos minutos"), mencionam **ODbL 1.0** e **MPL 2.0** nas colaborações públicas no GitHub (assim como a política do Aresta Editor) e nenhuma mantém a frase legada contraditória de que contribuições comunitárias permaneceriam desidentificadas após a exclusão

## ADDED Requirements

### Requirement: Paridade Obrigatória de Vigência entre Termos de Uso e Política de Privacidade
Como os Termos de Uso incorporam por referência a respectiva Política de Privacidade, a data de vigência dos Termos de Uso MUST ser sempre idêntica à da Política de Privacidade correspondente em todos os idiomas do Aresta Climb e do Fixalog, bem como idêntica à versão canônica em `pt-BR` do mesmo produto.

#### Scenario: Verificação automática de paridade ISO entre Termos e Política por produto e idioma
- **WHEN** `src/documentosLegais.test.js` extrai a data de vigência em formato ISO (`YYYY-MM-DD`) de cada documento localizado de Aresta Climb (9 idiomas) e Fixalog (7 idiomas)
- **THEN** cada arquivo de Termos de Uso possui data de vigência válida e idêntica à da Política de Privacidade do mesmo produto e idioma, e todas as traduções de um mesmo produto coincidem exatamente com a data canônica `pt-BR`
