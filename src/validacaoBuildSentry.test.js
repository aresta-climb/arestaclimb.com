import { describe, it, expect } from 'vitest';
import {
  exigeTokenSentryNoBuild,
  validarTokenSentryNoBuild,
} from './validacaoBuildSentry.js';

describe('Validação de SENTRY_AUTH_TOKEN no build (validacaoBuildSentry)', () => {
  it('dispensa token em desenvolvimento local fora do CI', () => {
    const env = { NODE_ENV: 'production' };

    expect(exigeTokenSentryNoBuild(env)).toBe(false);
    expect(() => validarTokenSentryNoBuild(env)).not.toThrow();
  });

  it('dispensa token durante execução de testes no CI', () => {
    const env = { CI: 'true', NODE_ENV: 'test' };

    expect(exigeTokenSentryNoBuild(env)).toBe(false);
    expect(() => validarTokenSentryNoBuild(env)).not.toThrow();
  });

  it('dispensa token em Pull Requests do GitHub Actions', () => {
    const env = { CI: 'true', GITHUB_EVENT_NAME: 'pull_request' };

    expect(exigeTokenSentryNoBuild(env)).toBe(false);
    expect(() => validarTokenSentryNoBuild(env)).not.toThrow();
  });

  it('dispensa token em builds de Preview de branches no Cloudflare Pages', () => {
    const env = {
      CI: 'true',
      CF_PAGES: '1',
      CF_PAGES_BRANCH: 'docs/alinhar-regra-status-pea',
    };

    expect(exigeTokenSentryNoBuild(env)).toBe(false);
    expect(() => validarTokenSentryNoBuild(env)).not.toThrow();
  });

  it('exige token e falha explicitamente em produção (main) no Cloudflare Pages sem segredo', () => {
    const env = {
      CI: 'true',
      CF_PAGES: '1',
      CF_PAGES_BRANCH: 'main',
    };

    expect(exigeTokenSentryNoBuild(env)).toBe(true);
    expect(() => validarTokenSentryNoBuild(env)).toThrow(/SENTRY_AUTH_TOKEN/);
  });

  it('exige token em build de produção no CI fora de PR e permite quando configurado', () => {
    const envSemToken = { CI: 'true', GITHUB_EVENT_NAME: 'push' };
    const envComToken = {
      CI: 'true',
      CF_PAGES: '1',
      CF_PAGES_BRANCH: 'main',
      SENTRY_AUTH_TOKEN: 'sntrys_token_valido',
    };

    expect(exigeTokenSentryNoBuild(envSemToken)).toBe(true);
    expect(() => validarTokenSentryNoBuild(envSemToken)).toThrow(/SENTRY_AUTH_TOKEN/);
    expect(exigeTokenSentryNoBuild(envComToken)).toBe(true);
    expect(() => validarTokenSentryNoBuild(envComToken)).not.toThrow();
  });

  it('dispensa token em build de smoke pré-produção sem publicação fora do Cloudflare Pages', () => {
    const env = {
      CI: 'true',
      GITHUB_EVENT_NAME: 'schedule',
      ARESTA_SMOKE_PRE_PROD: 'true',
    };

    expect(exigeTokenSentryNoBuild(env)).toBe(false);
    expect(() => validarTokenSentryNoBuild(env)).not.toThrow();
  });

  it('exige token mesmo com ARESTA_SMOKE_PRE_PROD quando estiver em produção no Cloudflare Pages', () => {
    const env = {
      CI: 'true',
      CF_PAGES: '1',
      CF_PAGES_BRANCH: 'main',
      ARESTA_SMOKE_PRE_PROD: 'true',
    };

    expect(exigeTokenSentryNoBuild(env)).toBe(true);
    expect(() => validarTokenSentryNoBuild(env)).toThrow(/SENTRY_AUTH_TOKEN/);
  });
});
