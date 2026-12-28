/**
 * Combina os módulos críticos do Stryker com arquivos de produção `src/*.js`
 * modificados desde a última execução concluída, ignorando testes, fakes e duplicatas.
 */
export function resolverAlvosMutacaoWeb({
  modulosCriticos,
  caminhosModificados,
  existeArquivo,
}) {
  const resultado = [...modulosCriticos]
  const vistos = new Set(resultado)

  for (const bruto of caminhosModificados) {
    const caminho = bruto.trim().replaceAll('\\', '/').replace(/^\.\//, '')
    if (
      !caminho.startsWith('src/') ||
      !caminho.endsWith('.js') ||
      caminho.endsWith('.test.js') ||
      caminho.startsWith('src/fakes/') ||
      caminho.endsWith('Fake.js') ||
      vistos.has(caminho)
    ) {
      continue
    }

    if (existeArquivo(caminho)) {
      vistos.add(caminho)
      resultado.push(caminho)
    }
  }

  return resultado
}
