import { describe, it, expect } from 'vitest';
import {
  extrairUrlTexto,
  ehUrlLoopbackPermitida,
  criarFetchIsoladoLocalhost,
} from './isolamentoRedeFake.js';
import { criarFetchFake } from './fetchFake.js';

describe('isolamentoRedeFake — Barreira de Rede Externa em Testes Automatizados', () => {
  it('extrai a URL em texto a partir de string, instância URL, objeto Request e outros valores', () => {
    expect(extrairUrlTexto('http://127.0.0.1:8080/teste')).toBe('http://127.0.0.1:8080/teste');
    expect(extrairUrlTexto(new URL('http://localhost:3000/api'))).toBe('http://localhost:3000/api');
    expect(extrairUrlTexto({ url: 'https://o1.ingest.us.sentry.io/api/1/envelope/' })).toBe(
      'https://o1.ingest.us.sentry.io/api/1/envelope/',
    );
    expect(extrairUrlTexto(null)).toBe('null');
  });

  it('permite exclusivamente URLs HTTP/HTTPS em endereços loopback e rejeita hosts externos ou inválidos', () => {
    expect(ehUrlLoopbackPermitida('http://127.0.0.1:4173/docs/teste.md')).toBe(true);
    expect(ehUrlLoopbackPermitida('http://localhost:3000/')).toBe(true);
    expect(ehUrlLoopbackPermitida('https://[::1]:8443/api/77/envelope/')).toBe(true);
    expect(ehUrlLoopbackPermitida(new URL('http://127.0.0.1:9999/ok'))).toBe(true);

    expect(
      ehUrlLoopbackPermitida('https://o4511980548849664.ingest.us.sentry.io/api/4512313437913088/envelope/'),
    ).toBe(false);
    expect(ehUrlLoopbackPermitida('https://arestaclimb.com/')).toBe(false);
    expect(ehUrlLoopbackPermitida('file:///etc/hosts')).toBe(false);
    expect(ehUrlLoopbackPermitida('/docs/relativo.md')).toBe(false);
    expect(ehUrlLoopbackPermitida('')).toBe(false);
  });

  it('encaminha chamadas loopback, bloqueia hosts externos em modo Fail-Fast e é idempotente', async () => {
    expect(() => criarFetchIsoladoLocalhost(null)).toThrow(TypeError);

    const fetchFake = criarFetchFake({
      rotas: {
        'http://127.0.0.1:9000/local': { status: 200, corpo: 'ok-local' },
      },
    });

    const fetchIsolado = criarFetchIsoladoLocalhost(fetchFake.fetch);
    expect(criarFetchIsoladoLocalhost(fetchIsolado)).toBe(fetchIsolado);

    const respostaLocal = await fetchIsolado('http://127.0.0.1:9000/local', { method: 'POST', body: 'x' });
    expect(respostaLocal.status).toBe(200);
    expect(await respostaLocal.text()).toBe('ok-local');
    expect(fetchFake.requisicoes).toHaveLength(1);

    await expect(
      fetchIsolado('https://o4511980548849664.ingest.us.sentry.io/api/4512313437913088/envelope/', {
        method: 'POST',
      }),
    ).rejects.toThrow('Rede externa bloqueada durante testes automatizados:');
    expect(fetchFake.requisicoes).toHaveLength(1);
  });

  it('mantém a barreira ativa sobre globalThis.fetch no ambiente Vitest bloqueando chamadas externas reais', async () => {
    await expect(
      globalThis.fetch('https://o4511980548849664.ingest.us.sentry.io/api/4512313437913088/envelope/', {
        method: 'POST',
      }),
    ).rejects.toThrow('Rede externa bloqueada durante testes automatizados:');
  });
});
