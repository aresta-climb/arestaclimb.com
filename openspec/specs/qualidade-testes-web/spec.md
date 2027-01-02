# qualidade-testes-web Specification

## Purpose

Garantir conformidade executável dos testes de `arestaclimb.com` com o `AGENTS.md`, impondo cobertura real no Vitest, bloqueando mocks/spies e importações de código `test-only` em produção, e fornecendo bibliotecas de Fakes determinísticos exclusivamente na borda externa do navegador.

## Requirements

### Requirement: Thresholds Efetivos de Cobertura no Vitest
O repositório SHALL declarar os limites de cobertura sob `coverage.thresholds` em `vitest.config.js` exigindo 100% de linhas, funções, branches e statements em todos os módulos sob `src/**/*.js`, sem lista de exclusão (`exclude`) de módulos de entrada.

#### Scenario: Falha automática quando cobertura de guardrail ou Fake cair abaixo de 100%
- **WHEN** `vitest run --coverage` é executado sobre a suíte do repositório
- **THEN** o Vitest aplica `coverage.thresholds` com 100% de linhas, funções, branches e statements em `src/validadorArquiteturaTestes.js` e `src/fakes/**/*.js`, falhando o comando com código de saída diferente de zero em caso de queda

#### Scenario: Build de testes falha se qualquer métrica global cair abaixo de 100%
- **WHEN** `vitest run --coverage` é executado sobre a suíte completa de `src/**/*.js`
- **THEN** o Vitest exige 100% de linhas, funções, branches e statements globalmente (incluindo `src/principalDocumentos.js`), falhando o comando com código de saída diferente de zero se qualquer ramo ou linha ficar descoberto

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

### Requirement: Validação Automatizada do Artefato Pós-Build (`dist/`)
O repositório SHALL executar um validador sobre o diretório `dist/` gerado por `vite build` garantindo presença de arquivos obrigatórios (`_headers`, `_redirects`, `sitemap.xml`, `404.html`, `robots.txt`, `.well-known/*`), paridade de todas as URLs de `sitemap.xml`, integridade de links internos e assets locais, pré-renderização SSG nas páginas com `data-doc` e paridade dos hashes SHA-256 da CSP no artefato final.

#### Scenario: Build íntegro passa em todas as verificações de `dist/`
- **WHEN** `vite build` gera `dist/` e `validarArtefatosDist` audita o diretório
- **THEN** todas as URLs do `sitemap.xml` existem em `dist/`, todos os links e assets internos resolvem sem 404, páginas `data-doc` possuem `data-prerenderizado="true"` sem `.loader`, e a CSP de `dist/_headers` coincide com os scripts inline gerados

#### Scenario: Link quebrado, página ausente do sitemap ou SSG incompleto falha a validação
- **WHEN** um HTML em `dist/` referencia um asset inexistente, uma URL do `sitemap.xml` não tem arquivo correspondente ou uma página `data-doc` mantém `.loader`
- **THEN** `validarArtefatosDist` lista cada inconsistência encontrada e falha o comando com código de saída diferente de zero

### Requirement: Smoke E2E em Navegador Real com CSP Aplicada e Acessibilidade
O repositório MUST executar testes E2E em Chromium headless (Playwright) sobre `dist/` servido com os cabeçalhos de segurança reais de `dist/_headers`, validando ausência de erros de console, exceções de página, violações de CSP e violações `critical`/`serious` de acessibilidade em viewports desktop e mobile.

#### Scenario: Páginas principais carregam e interagem sem erros nem violações de CSP em Chromium real
- **WHEN** a suíte Playwright percorre `/`, `/app`, `/editor`, `/editor/beta/`, `/termos-de-uso`, `/politica-de-privacidade`, `/termos-de-uso-fixalog`, `/contato`, `/contribuir` e `/404` sob os cabeçalhos reais de `dist/_headers`
- **THEN** ocorrem zero erros de página, zero erros de console, zero eventos `securitypolicyviolation`, as interações de tema/vitrine/FAQ/modal QR funcionam e a auditoria `axe-core` reporta zero violações `critical` ou `serious`

### Requirement: Auditoria de Mutation Testing nos Módulos Críticos de Segurança Web
O repositório SHALL manter `stryker.config.json`, `src/resolvedorMutacaoWeb.js` (com teste espelhado 100% coberto) e `.github/workflows/auditoria-mutacao-semanal.yml` avaliando sempre os 4 módulos críticos de segurança web acrescidos dos arquivos de produção `src/**/*.js` modificados desde a última execução concluída, sob cadência diária condicional com piso de 7 dias e limiar mínimo de `80%`.

#### Scenario: Suíte dos módulos críticos supera o limiar mínimo de Mutation Score no Stryker
- **WHEN** `npm run test:mutation` é executado
- **THEN** o Stryker gera mutantes nos 4 módulos críticos, executa os testes Vitest correspondentes e aprova o run somente quando o Mutation Score atingir pelo menos o limiar `break` configurado (`80%`)

#### Scenario: Resolvedor combina módulos críticos com arquivos `src/` modificados ignorando testes e fakes
- **WHEN** `resolverAlvosMutacaoWeb` recebe caminhos modificados desde o último SHA concluído
- **THEN** retorna a lista deduplicada dos módulos críticos de `stryker.config.json` acrescida dos arquivos de produção `src/**/*.js` modificados existentes (ignorando `*.test.js`, `src/fakes/` e `*Fake.js`)

### Requirement: Smoke E2E Recorrente Condicional na Branch Principal
O repositório SHALL manter `.github/workflows/smoke-e2e-recorrente.yml` executando build SSG, `npm run validate:dist` e `npm run test:e2e` (Playwright) na `main` sob cadência diária condicional (executa quando `HEAD` difere do `head_sha` da última execução real concluída — sem re-executar no mesmo SHA mesmo após falha — ou após piso mínimo de 7 dias).

#### Scenario: Smoke E2E recorrente valida o portal quando há commit novo ou piso semanal atingido
- **WHEN** o agendamento diário de `smoke-e2e-recorrente.yml` dispara com novo commit na `main` ou após 7 dias sem execução real
- **THEN** o workflow executa `vite build`, `validate:dist` e `playwright test` com CSP real e acessibilidade

### Requirement: Isolamento Determinístico de Rede Externa em Vitest e Stryker
O ambiente de testes Vitest (incluindo todas as sandboxes de Mutation Testing do Stryker) MUST isolar a fronteira `fetch` global permitindo requisições HTTP reais apenas para endereços loopback locais (`localhost`, `127.0.0.1` e `[::1]`) e rejeitando em modo Fail-Fast qualquer tentativa de conexão a hosts externos.

#### Scenario: Requisição externa durante Vitest ou Stryker falha imediatamente sem sair pela rede
- **WHEN** um teste ou mutante do Stryker invoca `globalThis.fetch` para um host externo (como `o4511980548849664.ingest.us.sentry.io` ou qualquer domínio não-loopback)
- **THEN** a barreira de isolamento rejeita a chamada imediatamente com erro explícito sem realizar conexão de rede externa

#### Scenario: Requisição para servidor HTTP local em loopback permanece permitida
- **WHEN** um teste de integração executa `fetch` contra um servidor HTTP local em `127.0.0.1`, `localhost` ou `[::1]`
- **THEN** a barreira de isolamento encaminha a requisição normalmente ao `fetch` nativo

### Requirement: Saneamento Validado de Vulnerabilidades em devDependencies
O repositório SHALL manter `package.json` e `package-lock.json` livres de vulnerabilidades transitivas contornáveis de `devDependencies` (como `qs` e dependências de ferramentas de build/teste) mediante atualizações ou `overrides` validados empiricamente em toda a cadeia de qualidade.

#### Scenario: Overrides e atualizações de devDependencies preservam build, E2E e mutation testing
- **WHEN** `overrides` ou atualizações de `devDependencies` são aplicados em `package.json` e consolidados em `package-lock.json`
- **THEN** `npm ci`, `npm audit`, `npm run coverage`, `npm run build`, `npm run validate:dist`, `npm run test:e2e` e `npm run test:mutation` concluem sem falhas nem regressões
