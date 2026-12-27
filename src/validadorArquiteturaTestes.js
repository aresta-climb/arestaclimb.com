import fs from 'node:fs';
import path from 'node:path';

/**
 * Lista fechada e transitória dos arquivos de teste legados que ainda utilizam
 * mocks/spies/mutações globais e serão integralmente saneados no PR 2.
 * Qualquer arquivo novo ou fora desta lista falha imediatamente o CI; entradas
 * já limpas também falham para garantir redução monotônica até zero.
 */
export const LISTA_DEBITO_LEGADO_TESTES = [
  'appFallback.test.js',
  'appRedirect.test.js',
  'certificadoInstalado.test.js',
  'editor.test.js',
  'landing.test.js',
  'main.test.js',
  'markdownRenderer.test.js',
  'notFound.test.js',
  'telemetry.test.js',
  'vitePlugin404.test.js',
];

const REGEX_IMPORT_FAKE =
  /(?:import|export)\s+[\s\S]*?from\s+['"]([^'"]*(?:fakes\/|Fake\.js))['"]/g;

const PADROES_PROIBIDOS_TESTES = [
  { nome: 'vi.mock/doMock/spyOn/fn/stubGlobal', regex: /\bvi\.(?:mock|doMock|spyOn|fn|stubGlobal)\s*\(/ },
  { nome: 'mutação global de fetch', regex: /\b(?:global|globalThis|window)\.fetch\s*=/ },
  { nome: 'mutação global delete window.location', regex: /\bdelete\s+window\.location\b/ },
];

/**
 * Remove comentários `//` e `/* ... *\/` preservando quebras de linha para manter
 * numeração exata de linha nos diagnósticos.
 *
 * @param {string} codigo
 * @returns {string}
 */
export function removerComentariosJs(codigo) {
  return codigo
    .replace(/\/\*[\s\S]*?\*\//g, (bloco) => bloco.replace(/[^\n]/g, ''))
    .replace(/^\s*\/\/.*$/gm, '');
}

function listarArquivosJs(diretorioRaiz, subpasta = '') {
  const pastaAtual = subpasta ? path.join(diretorioRaiz, subpasta) : diretorioRaiz;
  const entradas = fs.readdirSync(pastaAtual, { withFileTypes: true });
  const arquivos = [];

  for (const entrada of entradas) {
    const relativo = subpasta ? `${subpasta}/${entrada.name}` : entrada.name;
    if (entrada.isDirectory()) {
      arquivos.push(...listarArquivosJs(diretorioRaiz, relativo));
    } else if (entrada.name.endsWith('.js')) {
      arquivos.push(relativo);
    }
  }

  return arquivos.sort();
}

/**
 * Audita a árvore `src/` contra os Princípios III e V do AGENTS.md:
 * 1. Espelhamento 1:1 (`.js` ↔ `.test.js`) em `src/` e `src/fakes/`.
 * 2. Proibição de imports de `fakes/` ou `*Fake.js` em código de produção.
 * 3. Proibição de mocks/spies/mutações globais em `*.test.js` (fora da lista fechada).
 * 4. Proibição de entradas obsoletas na lista fechada de débito legado.
 *
 * @param {string} diretorioSrc
 * @param {string[]} [listaDebitoLegado]
 * @returns {string[]} Lista de violações encontradas (vazia quando conforme).
 */
export function validarArquiteturaTestesWeb(
  diretorioSrc,
  listaDebitoLegado = LISTA_DEBITO_LEGADO_TESTES,
) {
  const todosArquivos = listarArquivosJs(diretorioSrc);
  const conjuntoArquivos = new Set(todosArquivos);
  const conjuntoDebito = new Set(listaDebitoLegado);
  const arquivosComViolacaoEmDebito = new Set();
  const erros = [];

  for (const relativo of todosArquivos) {
    const ehTeste = relativo.endsWith('.test.js');
    const ehFake = relativo.startsWith('fakes/') || relativo.endsWith('Fake.js');
    const conteudoBruto = fs.readFileSync(path.join(diretorioSrc, relativo), 'utf-8');
    const codigoLimpo = removerComentariosJs(conteudoBruto);

    if (!ehTeste) {
      const testeEsperado = relativo.replace(/\.js$/, '.test.js');
      if (!conjuntoArquivos.has(testeEsperado)) {
        erros.push(`${relativo}: espelhamento 1:1 ausente (esperado ${testeEsperado})`);
      }

      if (!ehFake) {
        REGEX_IMPORT_FAKE.lastIndex = 0;
        let correspondencia;
        while ((correspondencia = REGEX_IMPORT_FAKE.exec(codigoLimpo)) !== null) {
          erros.push(`${relativo}: importação proibida de Fake em produção (${correspondencia[1]})`);
        }
      }
      continue;
    }

    const linhas = codigoLimpo.split(/\r?\n/);
    const violacoesArquivo = [];
    linhas.forEach((linha, indice) => {
      for (const regra of PADROES_PROIBIDOS_TESTES) {
        if (regra.regex.test(linha)) {
          violacoesArquivo.push(`${relativo}:${indice + 1}: padrão proibido (${regra.nome})`);
        }
      }
    });

    if (violacoesArquivo.length > 0) {
      if (conjuntoDebito.has(relativo)) {
        arquivosComViolacaoEmDebito.add(relativo);
      } else {
        erros.push(...violacoesArquivo);
      }
    }
  }

  for (const legado of listaDebitoLegado) {
    if (!arquivosComViolacaoEmDebito.has(legado)) {
      erros.push(`${legado}: entrada obsoleta em LISTA_DEBITO_LEGADO_TESTES (remova da lista)`);
    }
  }

  return erros.sort();
}
