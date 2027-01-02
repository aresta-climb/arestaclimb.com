import { criarFetchIsoladoLocalhost } from '../src/fakes/isolamentoRedeFake.js';

if (typeof globalThis.fetch === 'function') {
  globalThis.fetch = criarFetchIsoladoLocalhost(globalThis.fetch);
}
