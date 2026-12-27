## MODIFIED Requirements

### Requirement: Thresholds Efetivos de Cobertura no Vitest
O repositório SHALL declarar os limites de cobertura sob `coverage.thresholds` em `vitest.config.js` exigindo 100% de linhas, funções, branches e statements em todos os módulos sob `src/**/*.js`, sem lista de exclusão (`exclude`) de módulos de entrada.

#### Scenario: Falha automática quando cobertura de guardrail ou Fake cair abaixo de 100%
- **WHEN** `vitest run --coverage` é executado sobre a suíte do repositório
- **THEN** o Vitest aplica `coverage.thresholds` com 100% de linhas, funções, branches e statements em `src/validadorArquiteturaTestes.js` e `src/fakes/**/*.js`, falhando o comando com código de saída diferente de zero em caso de queda

#### Scenario: Build de testes falha se qualquer métrica global cair abaixo de 100%
- **WHEN** `vitest run --coverage` é executado sobre a suíte completa de `src/**/*.js`
- **THEN** o Vitest exige 100% de linhas, funções, branches e statements globalmente (incluindo `src/principalDocumentos.js`), falhando o comando com código de saída diferente de zero se qualquer ramo ou linha ficar descoberto

### Requirement: Proibição de Mocks, Spies e Mutações Globais Ad-Hoc nos Testes
O validador arquitetural MUST detectar e bloquear qualquer uso de `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, atribuições a `global.fetch`/`globalThis.fetch` e `delete window.location` em todos os arquivos `*.test.js` de `src/`, mantendo a lista de débito legado vazia (`[]`).

#### Scenario: Novo teste com `vi.mock`, `vi.spyOn` ou `vi.fn` falha o CI
- **WHEN** um arquivo `*.test.js` utiliza `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, mutação global de `fetch` ou `delete window.location`
- **THEN** o validador arquitetural reporta o arquivo, a linha e o padrão proibido e falha a suíte de testes

#### Scenario: Entrada obsoleta na lista de débito legado é denunciada
- **WHEN** um arquivo listado na lista de débito legado não existe mais ou não possui violações proibidas
- **THEN** o validador arquitetural alerta para remoção da entrada, mantendo `LISTA_DEBITO_LEGADO_TESTES` vazia (`[]`)

#### Scenario: Qualquer teste com mock, spy ou mutação global falha o CI sem exceções
- **WHEN** o validador arquitetural audita o diretório `src/` real do repositório
- **THEN** nenhuma exceção legada é admitida e todas as violações de mock, spy ou mutação global são bloqueadas imediatamente
