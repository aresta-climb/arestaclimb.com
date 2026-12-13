import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

/**
 * Remove a seção de Serviços de Terceiros (onde constam apenas os links obrigatórios
 * das políticas de privacidade de provedores externos) para validar que o corpo
 * descritivo da política não vaza nomes internos de infraestrutura como Supabase.
 */
function removerSecaoServicosTerceiros(conteudo) {
  const cabecalhoTerceiros =
    /^(?:\d+\.\s+)?(?:Compartilhamento e\s+)?(?:Serviços de Terceiros|Third-Party Services|Servicios de Terceros|Services Tiers|Drittanbieterdienste|خدمات الطرف الثالث|第三者サービス)$/i;

  return conteudo
    .split(/\r?\n(?=##\s+)/)
    .filter((secao) => {
      const titulo = secao.split(/\r?\n/, 1)[0].replace(/^##\s+/, '').trim();
      return !cabecalhoTerceiros.test(titulo);
    })
    .join('\n');
}

describe('Clareza e Linguagem Acessível dos Documentos Legais', () => {
  const politicasPrivacidade = [
    'public/docs/politica-de-privacidade.md',
    'public/docs/politica-de-privacidade-editor.md',
    'public/docs/politica-de-privacidade-fixalog.md',
    'public/docs/pt/politica-de-privacidade-fixalog.md',
    'public/docs/en/politica-de-privacidade-fixalog.md',
    'public/docs/es/politica-de-privacidade-fixalog.md',
    'public/docs/fr/politica-de-privacidade-fixalog.md',
    'public/docs/de/politica-de-privacidade-fixalog.md',
    'public/docs/ar/politica-de-privacidade-fixalog.md',
    'public/docs/ja/politica-de-privacidade-fixalog.md',
  ];

  const padroesTecnicosProibidos = [
    { descricao: 'nome de tabela SQL (public.*)', regex: /\bpublic\.[a-z_]+\b/i },
    { descricao: 'tabela interna auth.users', regex: /\bauth\.users\b/i },
    { descricao: 'coluna SQL autor_id_publico', regex: /\bautor_id_publico\b/i },
    { descricao: 'coluna SQL autor_nome_publico', regex: /\bautor_nome_publico\b/i },
    { descricao: 'coluna SQL clube_associacao', regex: /\bclube_associacao\b/i },
    { descricao: 'coluna SQL avatar_url', regex: /\bavatar_url\b/i },
    { descricao: 'jargão de banco Row Level Security / RLS', regex: /Row Level Security|\bRLS\b/i },
    { descricao: 'identificador técnico NanoID ou UUID', regex: /\bNanoID\b|\bUUID\b/i },
    { descricao: 'detalhe interno Cloudflare R2 / D1 / Workers', regex: /Cloudflare\s+R2|\bR2\s+e\s+D1\b|\bR2\s+and\s+D1\b|Workers,\s*CDN/i },
    { descricao: 'caminho interno de storage de perfil', regex: /serving\.arestaclimb\.com\/perfil|perfil\/\{/i },
    { descricao: 'diretivas técnicas de SEO (robots.txt/noindex/Disallow)', regex: /robots\.txt|\bnoindex\b|\bnoimageindex\b|Disallow:/i },
    { descricao: 'jargão criptográfico/protocolo (OIDC/OpenPubkey/ECDSA/secp256r1)', regex: /\bOIDC\b|\bOpenPubkey\b|\bECDSA\b|\bsecp256r1\b/i },
    { descricao: 'motor de banco local SQLite', regex: /\bSQLite\b/i },
    { descricao: 'nome técnico de tabela cadenas entre crases', regex: /`cadenas`/i },
    { descricao: 'jargão de autenticação (JWT/OAuth/OTP)', regex: /\bJWT\b|\bOAuth\b|\bOTP\b/i },
    { descricao: 'formato/dimensões técnicas de mídia (WebP/512x512/512 KB)', regex: /\bWebP\b|512x512|512\s*KB/i },
    { descricao: 'referência técnica a Supabase Auth ou banco no Supabase', regex: /Supabase\s+Auth|no\s+Supabase|Backend de Autenticação/i },
  ];

  it('todas as políticas de privacidade públicas devem existir', () => {
    for (const caminhoRelativo of politicasPrivacidade) {
      expect(
        fs.existsSync(path.resolve(caminhoRelativo)),
        `Arquivo ausente: ${caminhoRelativo}`,
      ).toBe(true);
    }
  });

  it('nenhuma política de privacidade deve expor nomes de campos SQL ou jargão interno de infraestrutura', () => {
    for (const caminhoRelativo of politicasPrivacidade) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      for (const { descricao, regex } of padroesTecnicosProibidos) {
        expect(
          regex.test(conteudo),
          `${caminhoRelativo} não deve conter ${descricao}`,
        ).toBe(false);
      }
    }
  });

  it('nenhuma política de privacidade deve mencionar Supabase fora da lista de Serviços de Terceiros', () => {
    for (const caminhoRelativo of politicasPrivacidade) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      const corpoSemTerceiros = removerSecaoServicosTerceiros(conteudo);
      expect(
        /\bsupabase\b/i.test(corpoSemTerceiros),
        `${caminhoRelativo} não deve referenciar Supabase fora de Serviços de Terceiros`,
      ).toBe(false);
    }
  });

  it('as versões traduzidas da política do Fixalog devem estar sincronizadas e não desatualizadas em Outubro de 2026', () => {
    const traducoesFixalog = [
      'public/docs/pt/politica-de-privacidade-fixalog.md',
      'public/docs/en/politica-de-privacidade-fixalog.md',
      'public/docs/es/politica-de-privacidade-fixalog.md',
      'public/docs/fr/politica-de-privacidade-fixalog.md',
      'public/docs/de/politica-de-privacidade-fixalog.md',
      'public/docs/ar/politica-de-privacidade-fixalog.md',
      'public/docs/ja/politica-de-privacidade-fixalog.md',
    ];

    for (const caminhoRelativo of traducoesFixalog) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      expect(
        /25\s+(?:de\s+Outubro|de\s+octubre|octobre|\.\s*Oktober|أكتوبر)|October\s+25|2026年10月25日/i.test(
          conteudo,
        ),
        `${caminhoRelativo} ainda contém data antiga de Outubro de 2026`,
      ).toBe(false);
    }
  });

  it('termos-de-uso.md deve preservar o link para a Política de Privacidade', () => {
    const conteudo = fs.readFileSync(path.resolve('public/docs/termos-de-uso.md'), 'utf8');
    expect(conteudo).toContain('[Política de Privacidade](/politica-de-privacidade)');
  });
});
