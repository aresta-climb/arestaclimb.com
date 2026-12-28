import { describe, expect, it } from 'vitest'
import { resolverAlvosMutacaoWeb } from './resolvedorMutacaoWeb.js'

describe('resolverAlvosMutacaoWeb', () => {
  it('combina modulos criticos com arquivos de producao modificados em src/ ignorando testes, fakes e duplicatas', () => {
    const criticos = [
      'src/sanitizadorMarkdown.js',
      'src/validadorSegurancaWeb.js',
    ]
    const existentes = new Set([
      'src/sanitizadorMarkdown.js',
      'src/validadorSegurancaWeb.js',
      'src/tema.js',
      'src/sub/util.js',
    ])

    const resultado = resolverAlvosMutacaoWeb({
      modulosCriticos: criticos,
      caminhosModificados: [
        'src/sanitizadorMarkdown.js',
        './src\\tema.js',
        'src/tema.test.js',
        'src/fakes/fetchFake.js',
        'src/helperFake.js',
        'src/sub/util.js',
        'src/inexistente.js',
        'scripts/validarDist.mjs',
        'README.md',
      ],
      existeArquivo: (caminho) => existentes.has(caminho),
    })

    expect(resultado).toEqual([
      'src/sanitizadorMarkdown.js',
      'src/validadorSegurancaWeb.js',
      'src/tema.js',
      'src/sub/util.js',
    ])
  })

  it('retorna apenas os modulos criticos quando nao ha arquivos modificados', () => {
    const resultado = resolverAlvosMutacaoWeb({
      modulosCriticos: ['src/validadorSegurancaWeb.js'],
      caminhosModificados: [],
      existeArquivo: () => true,
    })

    expect(resultado).toEqual(['src/validadorSegurancaWeb.js'])
  })
})
