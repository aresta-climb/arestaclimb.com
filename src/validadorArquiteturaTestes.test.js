import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  LISTA_DEBITO_LEGADO_TESTES,
  removerComentariosJs,
  validarArquiteturaTestesWeb,
} from './validadorArquiteturaTestes.js';

const TOKEN_VI_MOCK = `${'vi'}.mock`;
const TOKEN_VI_SPY = `${'vi'}.spyOn`;
const TOKEN_VI_FN = `${'vi'}.fn`;
const TOKEN_GLOBAL_FETCH = `${'global'}.fetch =`;
const TOKEN_DELETE_LOCATION = `${'delete'} window.location`;

function criarPastaTemporaria(arquivos) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-arq-web-'));
  for (const [relativo, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(pasta, relativo);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, conteudo, 'utf-8');
  }
  return pasta;
}

describe('validadorArquiteturaTestes — Guardrails Arquiteturais de Testes Web', () => {
  it('remove comentários de linha e de bloco preservando a contagem de linhas', () => {
    const codigo = [
      `// ${TOKEN_VI_MOCK}('ignorado')`,
      'const ok = 1;',
      `/* bloco com ${TOKEN_VI_SPY}(fs, 'x')`,
      'segunda linha do bloco */',
      'const fim = 2;',
    ].join('\n');

    const limpo = removerComentariosJs(codigo);
    expect(limpo).not.toContain(TOKEN_VI_MOCK);
    expect(limpo).not.toContain(TOKEN_VI_SPY);
    expect(limpo.split('\n')).toHaveLength(5);
  });

  it('aprova árvore de projeto conforme com espelhamento 1:1, isolamento produção-fake e zero mocks', () => {
    const pasta = criarPastaTemporaria({
      'dominio.js': 'export const somar = (a, b) => a + b;\n',
      'dominio.test.js': 'import { somar } from "./dominio.js";\nexport const ok = somar(1, 2);\n',
      'fakes/redeFake.js': 'export const criarRedeFake = () => ({});\n',
      'fakes/redeFake.test.js': 'import { criarRedeFake } from "./redeFake.js";\ncriarRedeFake();\n',
    });
    try {
      expect(validarArquiteturaTestesWeb(pasta, [])).toEqual([]);
    } finally {
      fs.rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('rejeita arquivo de produção ou Fake sem teste 1:1 espelhado', () => {
    const pasta = criarPastaTemporaria({
      'semTeste.js': 'export const x = 1;\n',
      'fakes/orfaoFake.js': 'export const y = 2;\n',
    });
    try {
      const erros = validarArquiteturaTestesWeb(pasta, []);
      expect(erros).toHaveLength(2);
      expect(erros[0]).toContain('fakes/orfaoFake.js');
      expect(erros[1]).toContain('semTeste.js');
    } finally {
      fs.rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('rejeita arquivo de produção que importa de src/fakes/ ou *Fake.js', () => {
    const pasta = criarPastaTemporaria({
      'prod.js': 'import { criarFetchFake } from "./fakes/fetchFake.js";\nexport const x = criarFetchFake;\n',
      'prod.test.js': 'export {};\n',
      'prod2.js': 'export * from "./algumFake.js";\n',
      'prod2.test.js': 'export {};\n',
      'fakes/fetchFake.js': 'export const criarFetchFake = () => ({});\n',
      'fakes/fetchFake.test.js': 'export {};\n',
    });
    try {
      const erros = validarArquiteturaTestesWeb(pasta, []);
      expect(erros.some((e) => e.includes('prod.js') && e.includes('importação proibida de Fake'))).toBe(true);
      expect(erros.some((e) => e.includes('prod2.js') && e.includes('importação proibida de Fake'))).toBe(true);
    } finally {
      fs.rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('rejeita mocks, spies e mutações globais em testes fora da lista de débito legado', () => {
    const pasta = criarPastaTemporaria({
      'novo.js': 'export const x = 1;\n',
      'novo.test.js': [
        `${TOKEN_VI_MOCK}('marked', () => ({}));`,
        `const fn = ${TOKEN_VI_FN}();`,
        `${TOKEN_GLOBAL_FETCH} fn;`,
        `${TOKEN_DELETE_LOCATION};`,
      ].join('\n'),
    });
    try {
      const erros = validarArquiteturaTestesWeb(pasta, []);
      expect(erros).toHaveLength(4);
      expect(erros.some((e) => e.includes('novo.test.js:1'))).toBe(true);
      expect(erros.some((e) => e.includes('novo.test.js:2'))).toBe(true);
      expect(erros.some((e) => e.includes('novo.test.js:3'))).toBe(true);
      expect(erros.some((e) => e.includes('novo.test.js:4'))).toBe(true);
    } finally {
      fs.rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('aceita temporariamente arquivos listados em débito legado mas denuncia entradas obsoletas ou já limpas', () => {
    const pasta = criarPastaTemporaria({
      'legado.js': 'export const x = 1;\n',
      'legado.test.js': `const fn = ${TOKEN_VI_FN}();\n`,
      'limpo.js': 'export const y = 2;\n',
      'limpo.test.js': 'export const ok = true;\n',
    });
    try {
      const erros = validarArquiteturaTestesWeb(pasta, [
        'legado.test.js',
        'limpo.test.js',
        'inexistente.test.js',
      ]);
      expect(erros).toHaveLength(2);
      expect(erros.some((e) => e.includes('limpo.test.js') && e.includes('obsoleta'))).toBe(true);
      expect(erros.some((e) => e.includes('inexistente.test.js') && e.includes('obsoleta'))).toBe(true);
    } finally {
      fs.rmSync(pasta, { recursive: true, force: true });
    }
  });

  it('valida o diretório src/ real do repositório arestaclimb.com sem novas violações', () => {
    const erros = validarArquiteturaTestesWeb(path.resolve('src'), LISTA_DEBITO_LEGADO_TESTES);
    expect(erros).toEqual([]);
  });
});
