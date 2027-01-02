# Spec Delta

## ADDED Requirements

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
