/**
 * Biblioteca test-only de Fake determinístico para a fronteira do Umami Analytics (`window.umami`).
 */

/**
 * Cria um cliente Umami em memória que registra eventos nomeados e pageviews.
 *
 * @param {{ erroAoRastrear?: Error | null }} [opcoes]
 */
export function criarUmamiFake(opcoes = {}) {
  const chamadas = [];
  const eventos = [];
  const pageviews = [];

  const umami = {
    track(eventoOuPayload, dados) {
      if (opcoes.erroAoRastrear) {
        throw opcoes.erroAoRastrear;
      }
      if (typeof eventoOuPayload === 'string') {
        const registro = { nome: eventoOuPayload, dados };
        eventos.push(registro);
        chamadas.push({ tipo: 'evento', ...registro });
        return;
      }
      pageviews.push(eventoOuPayload);
      chamadas.push({ tipo: 'pageview', payload: eventoOuPayload });
    },
  };

  return {
    umami,
    chamadas,
    eventos,
    pageviews,
    limpar() {
      chamadas.length = 0;
      eventos.length = 0;
      pageviews.length = 0;
    },
  };
}
