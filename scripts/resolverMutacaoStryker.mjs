import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { resolverAlvosMutacaoWeb } from '../src/resolvedorMutacaoWeb.js'

const raiz = process.cwd()
const cfg = JSON.parse(readFileSync(resolve(raiz, 'stryker.config.json'), 'utf8'))
const modulosCriticos = Array.isArray(cfg.mutate) ? cfg.mutate : []

let baseSha = ''
for (let i = 2; i < process.argv.length; i += 1) {
  if (process.argv[i] === '--base-sha' && process.argv[i + 1]) {
    baseSha = process.argv[i + 1].trim()
    i += 1
  }
}

let caminhosModificados = []
if (baseSha) {
  try {
    const saida = execFileSync('git', ['diff', '--name-only', `${baseSha}...HEAD`], {
      cwd: raiz,
      encoding: 'utf8',
    })
    caminhosModificados = saida
      .split(/\r?\n/)
      .map((linha) => linha.trim())
      .filter((linha) => linha.length > 0)
  } catch {
    caminhosModificados = []
  }
}

const alvos = resolverAlvosMutacaoWeb({
  modulosCriticos,
  caminhosModificados,
  existeArquivo: (caminho) => existsSync(resolve(raiz, caminho)),
})

process.stdout.write(alvos.join(','))
