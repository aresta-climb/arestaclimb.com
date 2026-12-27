import { describe, it, expect } from 'vitest';
import { criarUmamiFake } from './umamiFake.js';

describe('umamiFake — Fake Determinístico de Telemetria Umami', () => {
  it('registra eventos nomeados e pageviews com fidelidade e permite limpar histórico', () => {
    const fake = criarUmamiFake();

    fake.umami.track('download-click', { plataforma: 'ios' });
    fake.umami.track('visualizou-qr');
    fake.umami.track({ url: '/app', referrer: 'https://google.com' });

    expect(fake.eventos).toEqual([
      { nome: 'download-click', dados: { plataforma: 'ios' } },
      { nome: 'visualizou-qr', dados: undefined },
    ]);
    expect(fake.pageviews).toEqual([
      { url: '/app', referrer: 'https://google.com' },
    ]);
    expect(fake.chamadas).toHaveLength(3);

    fake.limpar();
    expect(fake.eventos).toEqual([]);
    expect(fake.pageviews).toEqual([]);
    expect(fake.chamadas).toEqual([]);
  });

  it('lança erro determinístico quando configurado para simular falha de transporte', () => {
    const fake = criarUmamiFake({ erroAoRastrear: new Error('Falha no transporte') });

    expect(() => fake.umami.track('download-click')).toThrow('Falha no transporte');
    expect(fake.chamadas).toEqual([]);
  });
});
