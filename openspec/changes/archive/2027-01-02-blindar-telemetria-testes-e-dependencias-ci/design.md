# Design

## Context

Veja `proposal.md` para a motivação e o inventário completo das 14 issues abertas (`#42`, `#44`, `#47`, `#49`, `#50` e `#60`–`#68`).

Atualmente:
- `src/telemetria.js` envia envelopes HTTP diretamente para o Sentry via `enviarExcecaoSentryWeb`, usando `DSN_SENTRY_WEB_PADRAO` e `globalThis.fetch` como fallback sempre que `opcoes.dsn` e `opcoes.fetchImpl` não são informados.
- `src/analiticosUmami.js`, `src/editor.js`, `src/paginaInicial.js` e `src/certificadoInstalado.js` registram `inicializarMonitoramentoErrosSentry` na `window` global durante o carregamento de módulos — o que ocorre também no JSDOM do Vitest (`http://localhost:3000/`, classificado como `development`) e em mutações do Stryker (`.stryker-tmp/sandbox-*/`).
- `vitest.config.js` exige `100%` de linhas, funções, branches e statements em `src/**/*.js`, e `src/validadorArquiteturaTestes.js` proíbe `vi.mock`, `vi.spyOn`, `vi.fn`, `vi.stubGlobal` e mutações globais de `fetch` em `src/**/*.test.js`, além de exigir espelhamento 1:1 para qualquer `.js` em `src/` e `src/fakes/`.
- `package.json` possui `devDependencies` com vulnerabilidades transitivas de severidade média em `qs@6.15.1` (pin exato de `typed-rest-client@2.3.1` sob `@stryker-mutator/core`), `minimatch@10.2.6` (`@stryker-mutator/core`), `minimatch@11.0.24` (`@sentry/vite-plugin` → `glob@14.0.9`) e `glob@14.0.9`.

## Goals / Non-Goals

**Goals:**
- Garantir por construção (defesa em 2 camadas) que testes Vitest, execuções do Stryker Mutation Testing e sessões locais em `localhost`/`127.0.0.1` nunca enviem eventos ao `DSN_SENTRY_WEB_PADRAO` real sem opt-in explícito.
- Preservar integralmente o monitoramento de exceções em `production` (`arestaclimb.com`, `www.arestaclimb.com`) e `preview` (`*.pages.dev`), bem como os testes de integração reais com `http.createServer` em `127.0.0.1`.
- Manter 100% de cobertura comportamental em `src/**/*.js` e conformidade integral com `src/validadorArquiteturaTestes.js` (zero mocks/spies em `*.test.js`, espelhamento 1:1 em `src/fakes/`).
- Eliminar as vulnerabilidades de `qs` (`#42`, `#44`, `#47`) e sanear o máximo possível das vulnerabilidades de `minimatch` e `glob` em `devDependencies` validando empiricamente compatibilidade real com build SSG, Playwright e Stryker.
- Encerrar todas as 14 issues abertas com sincronização correta GitHub → Sentry.

**Non-Goals:**
- Alterar o roteador `aresta-alertas-worker` em `aresta_backend` (que já ignora execuções `dynamic/dependabot` e já sincroniza `issues.closed` com `state_reason: completed` → `resolved` no Sentry).
- Modificar alertas CodeQL ou PRs abertas fora do escopo das 14 issues abertas.
- Introduzir dependências de runtime no bundle publicado em `dist/`.

## Decisions

### 1. Guarda determinística de ambiente e modo em `src/telemetria.js` (Camada 1 — Opção A1+A2)
- **Decisão:** Introduzir helper público `deveUsarDsnPadraoSentry({ ambiente, modoExecucao })` (usado por `enviarExcecaoSentryWeb`) que retorna `true` **somente** quando `modoExecucao !== 'test'` **e** `ambiente !== 'development'`.
- Em `enviarExcecaoSentryWeb`, `urlPagina`, `ambiente` (`opcoes.ambiente || resolverAmbientePorUrl(urlPagina)`) e `modoExecucao` (`opcoes.modoExecucao !== undefined ? opcoes.modoExecucao : import.meta.env.MODE`) são resolvidos antes do DSN efetivo:
  - Se `opcoes.dsn !== undefined`, usa `opcoes.dsn` (permite `''` para silenciar ou DSN local explícito `http://pub@127.0.0.1:PORT/77` nos testes de integração).
  - Caso contrário, consulta `objetoGlobal?.__ARESTA_SENTRY_DSN__` e `import.meta.env.VITE_SENTRY_DSN` (opt-in explícito em `localhost`/dev quando necessário).
  - Apenas se nenhuma dessas fontes estiver definida **e** `deveUsarDsnPadraoSentry({ ambiente, modoExecucao })` for `true`, recorre a `DSN_SENTRY_WEB_PADRAO`.
- **Alternativas consideradas:**
  - *Testar `import.meta.env.VITEST || import.meta.env.MODE === 'test'` diretamente*: rejeitada porque no Vitest `VITEST` é sempre truthy, tornando o segundo operando inalcançável e quebrando 100% de branch coverage (Princípio IV). Usar apenas `import.meta.env.MODE` parametrizável via `opcoes.modoExecucao` resolve com 100% de cobertura comportamental.
  - *Manter `development` (`localhost`) enviando por padrão (apenas A1)*: rejeitada porque desenvolvimento local (`npm run dev`, `vite preview`) ou novos specs Playwright sem interceptação ainda abririam issues `[DEV • ERRO]` no GitHub.

### 2. Barreira de isolamento de rede externa no Vitest e Stryker (Camada 2)
- **Decisão:** Criar a biblioteca `test-only` `src/fakes/isolamentoRedeFake.js` (com espelho obrigatório `src/fakes/isolamentoRedeFake.test.js` a 100% de cobertura) exportando `ehUrlLoopbackPermitida(entrada)` e `criarFetchIsoladoLocalhost(fetchOriginal)`:
  - Permite `fetch` real exclusivamente para `http:`/`https:` com host `localhost`, `127.0.0.1` ou `[::1]`.
  - Lança `Error` explícito (Fail-Fast) para qualquer outro host ou URL não-loopback (incluindo `*.ingest.us.sentry.io`, `analytics.arestaclimb.com`, URLs relativas sem base loopback e instâncias `URL`/`Request`).
- Ativar globalmente no runner de testes via `scripts/setupVitestIsolamentoRede.mjs`, listado em `test.setupFiles` de `vitest.config.js`, envolvendo `globalThis.fetch` de forma idempotente (marcada por símbolo).
- **Por que 2 camadas?** Mesmo se o Stryker mutar `src/telemetria.js` (por exemplo, invertendo `deveUsarDsnPadraoSentry` para `true`), a Camada 2 no runner impede fisicamente qualquer pacote HTTP de sair para a internet — e como `scripts/` não é ignorado em `stryker.config.json`, a barreira vale tanto no Vitest quanto em todas as sandboxes `.stryker-tmp/`.
- **Conformidade com guardrails:** `src/validadorArquiteturaTestes.js` proíbe `globalThis.fetch =` em `src/**/*.test.js` e proíbe imports de `fakes/` em código de produção. O `setupFiles` reside em `scripts/` (infraestrutura do runner) e importa uma biblioteca testada em `src/fakes/`, mantendo `LISTA_DEBITO_LEGADO_TESTES` vazia (`[]`).

### 3. Saneamento de `devDependencies` vulneráveis (`package.json` / `package-lock.json` — Opção B1+B2)
- **Decisão:** Aplicar `"overrides"` em `package.json` visando zerar vulnerabilidades em `devDependencies`:
  - `"qs": "^6.17.2"` (mesma major `6.x`; resolve diretamente as issues `#42`, `#44`, `#47` e os alertas Dependabot `#45` e `#48`, sem depender da atualização upstream de `typed-rest-client` no Stryker).
  - `"minimatch": "^11.0.33"` e `"glob": "^15.0.21"` (junto com a atualização de `@sentry/vite-plugin` para `^11.30.0`, `@stryker-mutator/core` e `@stryker-mutator/vitest-runner` para `^10.3.0`), **condicionados à validação empírica integral**:
    - Critério de aceite para `minimatch` `11.x`: `npm run test:mutation` (Stryker completo nos 4 módulos críticos) deve executar sem erros de glob/matching e atingir Mutation Score `>= 80%`.
    - Critério de aceite para `glob` `15.x`: `npm run build` (com `@sentry/vite-plugin`) e `npm run validate:dist` devem concluir sem erro.
    - Se algum salto major (`minimatch@11` no Stryker ou `glob@15` no `@sentry/vite-plugin`) apresentar incompatibilidade real, restringir o override ao escopo compatível (ex.: override escopado apenas para `glob > minimatch` no `@sentry/bundler-plugins`) e documentar a contraevidência objetiva no PR.

### 4. Matriz de Integração Transversal
| Fronteira | Impacto | Verificação Obrigatória |
| :--- | :--- | :--- |
| `src/telemetria.js` ↔ páginas MPA (`paginaInicial`, `editor`, `analiticosUmami`, `renderizadorMarkdown`, `seletorIdioma`, `certificadoInstalado`) | Chamadas com `opcoesSentry` explícito ou ambiente `production`/`preview` seguem enviando; chamadas em `test`/`development` sem DSN explícito retornam `false` sem tocar rede | `npm run coverage` (100% linhas/funções/branches/statements) |
| `vitest.config.js` ↔ `scripts/setupVitestIsolamentoRede.mjs` ↔ `src/fakes/isolamentoRedeFake.js` | `http.createServer` em `127.0.0.1` permitido; qualquer host externo rejeitado em 0ms | `npm run coverage` + `npm run test:mutation` |
| `package.json` (`overrides`) ↔ Vite SSG + `@sentry/vite-plugin` + Playwright + Stryker | Build, validação pós-build, E2E com CSP e mutation testing executam limpos | `npm ci`, `npm audit`, `npm run build`, `npm run validate:dist`, `npm run test:e2e`, `npm run test:mutation` |
| PR GitHub ↔ `aresta-alertas-worker` ↔ Sentry | `Fixes #42 ... #68` fecha issues como `completed` e resolve automaticamente as 11 issues no Sentry após merge | Conferência de checks no PR + estado das issues pós-merge |

## Risks / Trade-offs

- **[Risco] Salto major de `minimatch` (`10 → 11`) no `@stryker-mutator/core` ou `glob` (`14 → 15`) no `@sentry/vite-plugin`** → Mitigação: executar `npm ci`, `npm run build`, `npm run validate:dist`, `npm run test:e2e` e `npm run test:mutation` localmente antes do commit; só manter os overrides major que passarem 100% nesses gates.
- **[Risco] Quebra de testes existentes em `src/telemetria.test.js` que assumiam `DSN_SENTRY_WEB_PADRAO` ativo no modo `test`** → Mitigação: atualizar/expandir os testes comportamentais em `src/telemetria.test.js` para validar explicitamente os cenários de bloqueio em `test`/`development` e de envio normal em `production`/`preview` (além de opt-in via `opcoes.dsn` / `__ARESTA_SENTRY_DSN__`).
- **[Risco] Reabertura de issues no Sentry se fechadas antes do merge** → Mitigação: fechar as 14 issues exclusivamente via `Fixes #...` no merge do PR após a correção estar na `main`.
