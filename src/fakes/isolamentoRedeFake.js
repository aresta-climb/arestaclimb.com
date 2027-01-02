/**
 * Biblioteca test-only de isolamento determinístico de rede para o Vitest e o Stryker.
 * Permite chamadas HTTP reais exclusivamente para endereços loopback locais e bloqueia
 * qualquer tráfego para hosts externos (como ingestão real do Sentry) em modo Fail-Fast.
 */

const SIMBOLO_FETCH_ISOLADO = Symbol('aresta.fetchIsoladoLocalhost');
const HOSTS_LOOPBACK_PERMITIDOS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Normaliza a entrada de `fetch` (string, URL, Request ou objeto com `.url`) em texto.
 *
 * @param {unknown} entrada
 * @returns {string}
 */
export function extrairUrlTexto(entrada) {
  if (typeof entrada === 'string') {
    return entrada;
  }
  if (entrada instanceof URL) {
    return entrada.href;
  }
  if (entrada && typeof entrada === 'object' && typeof entrada.url === 'string') {
    return entrada.url;
  }
  return String(entrada);
}

/**
 * Verifica se a URL de destino pertence a um servidor HTTP/HTTPS estritamente local (loopback).
 *
 * @param {unknown} entrada
 * @returns {boolean}
 */
export function ehUrlLoopbackPermitida(entrada) {
  const urlTexto = extrairUrlTexto(entrada);
  try {
    const url = new URL(urlTexto);
    const protocoloPermitido = url.protocol === 'http:' || url.protocol === 'https:';
    return protocoloPermitido && HOSTS_LOOPBACK_PERMITIDOS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Envolve uma implementação de `fetch` para bloquear chamadas a hosts externos durante testes.
 * É idempotente: aplicar novamente sobre um `fetch` já isolado retorna a própria função.
 *
 * @param {typeof fetch} fetchOriginal
 * @returns {typeof fetch}
 */
export function criarFetchIsoladoLocalhost(fetchOriginal) {
  if (typeof fetchOriginal !== 'function') {
    throw new TypeError('fetchOriginal deve ser uma função válida.');
  }

  if (fetchOriginal[SIMBOLO_FETCH_ISOLADO]) {
    return fetchOriginal;
  }

  async function fetchIsolado(entrada, init) {
    if (!ehUrlLoopbackPermitida(entrada)) {
      throw new Error(
        `Rede externa bloqueada durante testes automatizados: ${extrairUrlTexto(entrada)}`,
      );
    }
    return fetchOriginal(entrada, init);
  }

  fetchIsolado[SIMBOLO_FETCH_ISOLADO] = true;
  return fetchIsolado;
}
