# Proposal

## Why

As 14 issues abertas no repositório `aresta-climb/arestaclimb.com` (`#42`, `#44`, `#47`, `#49`, `#50` e `#60`–`#68`) têm duas causas-raiz técnicas sem impacto funcional em produção, mas que poluem continuamente o Sentry e o GitHub: (1) durante execuções de Vitest e de Mutation Testing com Stryker, `src/telemetria.js` dispara envelopes HTTP reais para o `DSN_SENTRY_WEB_PADRAO` usando `globalThis.fetch` em `http://localhost:3000/` (`environment: development`), gerando 11 issues `[DEV • ERRO]` (`#49`, `#50`, `#60`–`#68`); e (2) vulnerabilidades transitivas em `devDependencies` (`qs@6.15.1` fixada por `@stryker-mutator/core` → `typed-rest-client@2.3.1`, além de `minimatch` e `glob` em ferramentas de dev) travaram o Dependabot e geraram as issues `#42`, `#44` e `#47`.

**Governança PMA:** **Dispensa PMA** — correção técnica de observabilidade, isolamento de testes automatizados e saneamento de `devDependencies` de CI, sem criar funcionalidades de produto nem alterar contratos públicos do ecossistema (Princípio XI do `AGENTS.md`).

## What Changes

- Restringir o uso automático do `DSN_SENTRY_WEB_PADRAO` em `src/telemetria.js` exclusivamente aos ambientes `production` e `preview` fora do modo de teste (`MODE !== 'test'`), mantendo opt-in explícito quando `opcoes.dsn`, `window.__ARESTA_SENTRY_DSN__` ou `VITE_SENTRY_DSN` for fornecido.
- Introduzir barreira determinística de isolamento de rede externa no runner Vitest/Stryker (`src/fakes/isolamentoRedeFake.js` com teste espelhado `1:1` a 100% de cobertura + `scripts/setupVitestIsolamentoRede.mjs` registrado em `vitest.config.js`), permitindo `fetch` real apenas para endereços loopback (`localhost`, `127.0.0.1`, `[::1]`) e falhando em modo Fail-Fast para qualquer host externo, mesmo sob mutação do Stryker.
- Sanear `devDependencies` vulneráveis em `package.json` e `package-lock.json` aplicando `overrides` para `qs` (`^6.17.2`) e avaliando/aplicando atualização e `overrides` compatíveis para `minimatch` (`^11.0.33`), `@sentry/vite-plugin` e `glob`, validando empiricamente `npm ci`, `npm audit`, `npm run coverage`, `npm run build`, `npm run validate:dist`, `npm run test:e2e` e `npm run test:mutation`.
- Encerrar todas as 14 issues abertas (`#42`, `#44`, `#47`, `#49`, `#50` e `#60`–`#68`) via `Fixes #...` no Pull Request após a correção validada, garantindo resolução bidirecional limpa no Sentry via `aresta-alertas-worker`.

## Capabilities

### New Capabilities

<!-- Nenhuma nova capacidade de produto; todas as alterações evoluem capacidades existentes. -->

### Modified Capabilities

- `telemetria-web`: atualizar o requisito de monitoramento de exceções client-side para restringir o envio automático com `DSN_SENTRY_WEB_PADRAO` a `production` e `preview` fora do modo de teste, exigindo opt-in explícito em `development` e em testes automatizados.
- `qualidade-testes-web`: adicionar requisito de isolamento determinístico de rede externa no Vitest e no Stryker (permitindo apenas loopback local e bloqueando tráfego real a hosts externos como `*.sentry.io`) e requisito de validação de segurança de `devDependencies` (`npm audit` / `overrides` compatíveis com build, E2E e mutation testing).

## Impact

- **Código e testes**: `src/telemetria.js`, `src/telemetria.test.js`, `src/fakes/isolamentoRedeFake.js`, `src/fakes/isolamentoRedeFake.test.js`, `scripts/setupVitestIsolamentoRede.mjs`, `vitest.config.js`.
- **Dependências e CI**: `package.json`, `package-lock.json` (sem alteração no bundle publicado em `dist/`).
- **Observabilidade e Issues**: elimina vazamento de eventos `development` no projeto Sentry `arestaclimb-com` e fecha as issues `#42`, `#44`, `#47`, `#49`, `#50`, `#60`, `#61`, `#62`, `#63`, `#64`, `#65`, `#66`, `#67` e `#68`.
