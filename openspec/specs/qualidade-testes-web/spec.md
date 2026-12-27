# qualidade-testes-web Specification

## Purpose

Garantir conformidade executável dos testes de `arestaclimb.com` com o `AGENTS.md`, impondo cobertura real no Vitest, bloqueando mocks/spies e importações de código `test-only` em produção, e fornecendo bibliotecas de Fakes determinísticos exclusivamente na borda externa do navegador.

## Requirements

### Requirement: Thresholds Efetivos de Cobertura no Vitest
O repositório SHALL declarar os limites de cobertura sob `coverage.thresholds` em um único arquivo de configuração (`vitest.config.js`), removendo a duplicação no `vite.config.js`, de modo que o Vitest falhe o build sempre que a cobertura cair abaixo do piso definido e exija 100% em todos os novos módulos de guardrail e Fakes.

#### Scenario: Falha automática quando cobertura de guardrail ou Fake cair abaixo de 100%
- **WHEN** `vitest run --coverage` é executado sobre a suíte do repositório
- **THEN** o Vitest aplica `coverage.thresholds` com 100% de linhas, funções, branches e statements em `src/validadorArquiteturaTestes.js` e `src/fakes/**/*.js`, além de piso anti-regressão global em `src/**/*.js`, falhando o comando com código de saída diferente de zero em caso de queda

### Requirement: Bloqueio Arquitetural de Imports Test-Only em Produção
O repositório MUST executar um teste arquitetural automatizado que rejeite qualquer arquivo de produção em `src/` que importe módulos de `src/fakes/` ou arquivos `*Fake.js`.

#### Scenario: Produção importando Fake falha a validação arquitetural
- **WHEN** um arquivo de produção em `src/` contém importação apontando para `src/fakes/` ou `*Fake.js`
- **THEN** o validador arquitetural reporta a violação com o caminho do arquivo e o import proibido e falha a suíte de testes

#### Scenario: Produção sem imports de Fakes é aprovada
- **WHEN** todos os arquivos de produção em `src/` importam apenas módulos de produção ou bibliotecas externas permitidas
- **THEN** o validador arquitetural retorna lista vazia de violações de isolamento produção-fake

### Requirement: Espelhamento 1:1 Obrigatório em `src/`
O validador arquitetural SHALL verificar que todo arquivo `.js` em `src/` (produção e `src/fakes/`) possui seu correspondente `.test.js` no mesmo diretório.

#### Scenario: Módulo sem arquivo de teste espelhado é rejeitado
- **WHEN** existe um arquivo `src/modulo.js` ou `src/fakes/exemploFake.js` sem `src/modulo.test.js` ou `src/fakes/exemploFake.test.js`
- **THEN** o validador arquitetural reporta o arquivo ausente e falha o teste

### Requirement: Proibição de Mocks, Spies e Mutações Globais Ad-Hoc nos Testes
O validador arquitetural MUST detectar e bloquear o uso de `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, atribuições a `global.fetch`/`globalThis.fetch` e `delete window.location` nos arquivos `*.test.js`, admitindo apenas uma lista explícita e fechada de débitos legados durante a transição entre PRs.

#### Scenario: Novo teste com `vi.mock`, `vi.spyOn` ou `vi.fn` falha o CI
- **WHEN** um arquivo `*.test.js` fora da lista fechada de débito legado utiliza `vi.mock`, `vi.doMock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal`, mutação global de `fetch` ou `delete window.location`
- **THEN** o validador arquitetural reporta o arquivo, a linha e o padrão proibido e falha a suíte de testes

#### Scenario: Entrada obsoleta na lista de débito legado é denunciada
- **WHEN** um arquivo listado na lista de débito legado não existe mais ou já eliminou todas as violações proibidas
- **THEN** o validador arquitetural alerta para remoção da entrada, impedindo que a lista cresça ou permaneça estagnada

### Requirement: Bibliotecas Test-Only de Fakes Determinísticos na Borda do Navegador
O repositório SHALL disponibilizar bibliotecas `test-only` em `src/fakes/` para fronteiras externas (`FetchFake`, `NavegacaoFake`, `UmamiFake` e `AmbienteNavegadorFake`), cada qual com contrato fiel à borda real, suporte a injeção determinística de falhas e seu próprio arquivo `*.test.js` espelhado com 100% de cobertura.

#### Scenario: FetchFake responde rotas registradas e falha explicitamente em rota desconhecida
- **WHEN** um teste configura respostas HTTP ou erros de rede no `FetchFake` e executa chamadas `fetch`
- **THEN** o Fake retorna exatamente o status/corpo configurados, registra as requisições recebidas e lança erro explícito (Fail-Fast) quando uma URL não configurada é chamada

#### Scenario: NavegacaoFake registra redirecionamentos sem mutar `window.location` global
- **WHEN** um teste passa o objeto de janela/localização do `NavegacaoFake` a um módulo de redirecionamento
- **THEN** chamadas a `location.replace(url)` ou atribuições a `location.href` são registradas em memória, permitindo ainda simular falha em `replace()` para exercitar o caminho de fallback sem alterar o ambiente global

#### Scenario: UmamiFake e AmbienteNavegadorFake registram telemetria, clipboard e esquema de cores
- **WHEN** um teste utiliza `UmamiFake`, `criarClipboardFake` ou `criarMatchMediaFake`
- **THEN** eventos/pageviews enviados ao Umami, textos copiados para a área de transferência (incluindo erro determinístico de permissão) e consultas de `prefers-color-scheme` são controlados e verificados de forma determinística em memória
