/**
 * Biblioteca test-only de Fakes determinísticos para APIs de fronteira do navegador
 * ausentes ou não determinísticas no JSDOM (`navigator.clipboard` e `window.matchMedia`).
 */

/**
 * Cria um fake determinístico para `navigator.clipboard`.
 *
 * @param {{ erroAoCopiar?: Error | null }} [opcoes]
 */
export function criarClipboardFake(opcoes = {}) {
  const textosCopiados = [];

  const clipboard = {
    async writeText(texto) {
      if (opcoes.erroAoCopiar) {
        throw opcoes.erroAoCopiar;
      }
      textosCopiados.push(texto);
    },
  };

  return {
    clipboard,
    textosCopiados,
    ultimoTexto() {
      return textosCopiados.length > 0 ? textosCopiados[textosCopiados.length - 1] : null;
    },
  };
}

/**
 * Cria um fake determinístico para `window.matchMedia`.
 *
 * @param {{ esquemaEscuro?: boolean }} [opcoes]
 */
export function criarMatchMediaFake(opcoes = {}) {
  const esquemaEscuro = Boolean(opcoes.esquemaEscuro);
  const consultas = [];

  function matchMedia(consulta) {
    consultas.push(consulta);
    return {
      matches: consulta === '(prefers-color-scheme: dark)' ? esquemaEscuro : false,
      media: consulta,
      onchange: null,
    };
  }

  return {
    matchMedia,
    consultas,
  };
}
