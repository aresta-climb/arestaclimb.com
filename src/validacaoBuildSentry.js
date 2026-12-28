/**
 * Determina se o ambiente atual de build exige `SENTRY_AUTH_TOKEN` para upload de Source Maps.
 *
 * Exige o segredo em builds de produção no CI (como deploy da branch `main` no Cloudflare Pages
 * ou fluxos de release no GitHub Actions), dispensando-o em desenvolvimento local, testes,
 * Pull Requests do GitHub Actions e Previews de branches no Cloudflare Pages (onde segredos
 * de produção não ficam expostos).
 *
 * @param {Record<string, string | undefined>} env - Variáveis de ambiente do processo de build.
 * @returns {boolean} `true` quando o build deve exigir `SENTRY_AUTH_TOKEN`.
 */
export function exigeTokenSentryNoBuild(env) {
  if (!env.CI || env.NODE_ENV === 'test') {
    return false;
  }

  if (env.GITHUB_EVENT_NAME === 'pull_request') {
    return false;
  }

  const ehPreviewCloudflarePages = env.CF_PAGES === '1' && env.CF_PAGES_BRANCH !== 'main';
  if (ehPreviewCloudflarePages) {
    return false;
  }

  const ehSmokePreProdSemPublicacao =
    env.ARESTA_SMOKE_PRE_PROD === 'true' && env.CF_PAGES !== '1';
  if (ehSmokePreProdSemPublicacao) {
    return false;
  }

  return true;
}

/**
 * Interrompe o build em modo Fail-Fast quando o ambiente exige `SENTRY_AUTH_TOKEN` e ele
 * não está configurado, garantindo que produção nunca seja publicada sem Source Maps no Sentry.
 *
 * @param {Record<string, string | undefined>} env - Variáveis de ambiente do processo de build.
 */
export function validarTokenSentryNoBuild(env) {
  if (exigeTokenSentryNoBuild(env) && !env.SENTRY_AUTH_TOKEN) {
    throw new Error(
      '[SENTRY] SENTRY_AUTH_TOKEN não configurado no CI! O build de produção não pode ser publicado sem Source Maps no Sentry.',
    );
  }
}
