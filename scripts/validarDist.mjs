import path from 'node:path';
import { validarArtefatosDist } from '../src/validadorDistWeb.js';

const diretorioDist = path.resolve(process.argv[2] || 'dist');
const erros = validarArtefatosDist(diretorioDist);

if (erros.length > 0) {
  console.error('Falha na validação pós-build de dist/:');
  for (const erro of erros) {
    console.error(` - ${erro}`);
  }
  process.exit(1);
}

console.log(`Validação pós-build concluída com sucesso em ${diretorioDist} (0 erros).`);
