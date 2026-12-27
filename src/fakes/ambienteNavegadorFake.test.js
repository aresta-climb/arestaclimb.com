import { describe, it, expect } from 'vitest';
import {
  criarClipboardFake,
  criarMatchMediaFake,
} from './ambienteNavegadorFake.js';

describe('ambienteNavegadorFake — Fakes Determinísticos de Clipboard e MatchMedia', () => {
  it('registra textos copiados via clipboard.writeText e rejeita quando falha está configurada', async () => {
    const okFake = criarClipboardFake();
    expect(okFake.ultimoTexto()).toBeNull();

    await okFake.clipboard.writeText('flatpak install com.arestaclimb.Editor');
    expect(okFake.textosCopiados).toEqual(['flatpak install com.arestaclimb.Editor']);
    expect(okFake.ultimoTexto()).toBe('flatpak install com.arestaclimb.Editor');

    const erroFake = criarClipboardFake({ erroAoCopiar: new Error('Permissão negada') });
    await expect(erroFake.clipboard.writeText('abc')).rejects.toThrow('Permissão negada');
    expect(erroFake.textosCopiados).toEqual([]);
  });

  it('avalia prefers-color-scheme: dark conforme configuração e registra consultas de media query', () => {
    const escuro = criarMatchMediaFake({ esquemaEscuro: true });
    const resultadoEscuro = escuro.matchMedia('(prefers-color-scheme: dark)');
    const resultadoOutro = escuro.matchMedia('(max-width: 600px)');

    expect(resultadoEscuro.matches).toBe(true);
    expect(resultadoEscuro.media).toBe('(prefers-color-scheme: dark)');
    expect(resultadoOutro.matches).toBe(false);
    expect(escuro.consultas).toEqual([
      '(prefers-color-scheme: dark)',
      '(max-width: 600px)',
    ]);

    const claro = criarMatchMediaFake();
    expect(claro.matchMedia('(prefers-color-scheme: dark)').matches).toBe(false);
  });
});
