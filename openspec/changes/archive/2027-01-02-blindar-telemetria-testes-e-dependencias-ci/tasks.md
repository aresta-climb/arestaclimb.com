# Tasks

## 1. Barreira Determinística de Isolamento de Rede no Vitest e Stryker (TDD)

- [x] 1.1 Escrever testes comportamentais (Red) em `src/fakes/isolamentoRedeFake.test.js` cobrindo permissão exclusiva de hosts loopback (`localhost`, `127.0.0.1`, `[::1]`) e rejeição Fail-Fast de hosts externos (strings, objetos `URL`, `Request` e URLs relativas/inválidas), implementar `src/fakes/isolamentoRedeFake.js` (Green) e confirmar 100% de cobertura com `npx vitest run src/fakes/isolamentoRedeFake.test.js --coverage`.
- [x] 1.2 Criar `scripts/setupVitestIsolamentoRede.mjs` ativando `criarFetchIsoladoLocalhost` sobre `globalThis.fetch` de forma idempotente, registrar em `test.setupFiles` de `vitest.config.js` e verificar que `npm run coverage` passa com 100% e que `src/validadorArquiteturaTestes.test.js` segue sem violações.

## 2. Restrição de Envio Automático ao Sentry em `src/telemetria.js` (TDD — A1+A2)

- [x] 2.1 Escrever testes comportamentais (Red) em `src/telemetria.test.js` verificando que `deveUsarDsnPadraoSentry` e `enviarExcecaoSentryWeb` bloqueiam o uso do `DSN_SENTRY_WEB_PADRAO` em `MODE === 'test'` e em `environment === 'development'` (`localhost`/`127.0.0.1`), permitem envio automático em `production` e `preview` fora de teste, e respeitam opt-in explícito via `opcoes.dsn`, `window.__ARESTA_SENTRY_DSN__` ou `VITE_SENTRY_DSN`.
- [x] 2.2 Implementar `deveUsarDsnPadraoSentry` e atualizar `enviarExcecaoSentryWeb` em `src/telemetria.js` (Green/Refactor) garantindo 100% de cobertura de linhas, funções, branches e statements em `npm run coverage` sem envio de rede externa.

## 3. Saneamento de `devDependencies` Vulneráveis (B1+B2)

- [x] 3.1 Atualizar `package.json` com `"overrides"` para `qs` (`^6.17.2`) e aplicar/testar atualização de `@sentry/vite-plugin`, `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` e `overrides` compatíveis de `minimatch` (`^11.0.33`) e `glob` (`^15.0.21`), regenerando `package-lock.json` via `npm install` e conferindo `npm ls qs minimatch glob` e `npm audit`.
- [x] 3.2 Validar empiricamente a compatibilidade completa de todas as dependências saneadas executando `npm ci`, `npm run coverage`, `npm run build`, `npm run validate:dist`, `npm run test:e2e` e `npm run test:mutation` (recuando eventual override major incompatível apenas mediante contraevidência objetiva e revalidando toda a cadeia).

## 4. Verificação Transversal Integrada

- [x] 4.1 Executar a bateria completa pós-implementação (`npm audit`, `npm run coverage`, `npm run build`, `npm run validate:dist`, `npm run test:e2e` e `npm run test:mutation` incluindo `src/telemetria.js` nos alvos do Stryker para provar zero vazamento sob mutação) e confirmar 100% de aprovação em todos os gates.

## Workflow follow-up

- Sincronizar as delta specs em `openspec/specs/` e arquivar `blindar-telemetria-testes-e-dependencias-ci` via `/openspec-archive-change`.
- Commitar com DCO (`git commit -s`), fazer `git push` da branch `fix/blindar-telemetria-testes-e-deps-ci`, abrir Pull Request com `- [x] **Dispensa PMA**` e `Fixes #42`, `#44`, `#47`, `#49`, `#50`, `#60`–`#68`, comentar `/aprovar` e confirmar checks e merge na `main`.
