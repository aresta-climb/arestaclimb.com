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
    /^(?:\d+\.\s+)?(?:Compartilhamento e\s+)?(?:Serviços de Terceiros|Third-Party Services|Servicios de Terceros|Services Tiers|Drittanbieterdienste|Servizi di Terze Parti|Diensten van Derden|خدمات الطرف الثالث|第三者サービス)$/i;

  return conteudo
    .split(/\r?\n(?=##\s+)/)
    .filter((secao) => {
      const titulo = secao.split(/\r?\n/, 1)[0].replace(/^##\s+/, '').trim();
      return !cabecalhoTerceiros.test(titulo);
    })
    .join('\n');
}

function normalizarEol(texto) {
  return texto.replace(/\r\n/g, '\n');
}

const IDIOMAS_TRADUZIDOS_ARESTA = ['en', 'es', 'fr', 'de', 'it', 'nl', 'ja', 'ar'];
const IDIOMAS_TRADUZIDOS_FIXALOG = ['en', 'es', 'fr', 'de', 'ar', 'ja'];

const AVISOS_PREVALENCIA_PT_BR = {
  en: 'This translation is provided for reference purposes only. The official and legally binding version is the Brazilian Portuguese (pt-BR) original.',
  es: 'Esta traducción se proporciona únicamente con fines de referencia. La versión oficial y jurídicamente vinculante es el original en portugués de Brasil (pt-BR).',
  fr: "Cette traduction est fournie uniquement à titre de référence. La version officielle et juridiquement contraignante est l'original en portugais brésilien (pt-BR).",
  de: 'Diese Übersetzung dient ausschließlich zu Referenzzwecken. Die offizielle und rechtsverbindliche Fassung ist das Original in brasilianischem Portugiesisch (pt-BR).',
  it: "Questa traduzione è fornita esclusivamente a scopo di riferimento. La versione ufficiale e giuridicamente vincolante è l'originale in portoghese brasiliano (pt-BR).",
  nl: 'Deze vertaling wordt uitsluitend ter referentie verstrekt. De officiële en juridisch bindende versie is het origineel in Braziliaans Portugees (pt-BR).',
  ja: '本翻訳は参考目的でのみ提供されています。公式かつ法的拘束力のある原本は、ブラジルポルトガル語（pt-BR）版です。',
  ar: 'تُقدَّم هذه الترجمة لأغراض مرجعية فقط. النسخة الرسمية والملزمة قانونيًا هي النص الأصلي باللغة البرتغالية البرازيلية (pt-BR).',
};

describe('Clareza e Linguagem Acessível dos Documentos Legais', () => {
  const politicasArestaLocalizadas = IDIOMAS_TRADUZIDOS_ARESTA.map(
    (locale) => `public/docs/${locale}/politica-de-privacidade.md`,
  );

  const termosArestaLocalizados = IDIOMAS_TRADUZIDOS_ARESTA.map(
    (locale) => `public/docs/${locale}/termos-de-uso.md`,
  );

  const politicasPrivacidade = [
    'public/docs/politica-de-privacidade.md',
    'public/docs/politica-de-privacidade-editor.md',
    'public/docs/politica-de-privacidade-fixalog.md',
    ...politicasArestaLocalizadas,
    ...IDIOMAS_TRADUZIDOS_FIXALOG.map(
      (locale) => `public/docs/${locale}/politica-de-privacidade-fixalog.md`,
    ),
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
    const traducoesFixalog = IDIOMAS_TRADUZIDOS_FIXALOG.map(
      (locale) => `public/docs/${locale}/politica-de-privacidade-fixalog.md`,
    );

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

  it('termos-de-uso.md canônico (pt-BR na raiz) deve preservar o link para a Política de Privacidade e não duplicar pasta pt/', () => {
    const conteudo = fs.readFileSync(path.resolve('public/docs/termos-de-uso.md'), 'utf8');
    expect(conteudo).toContain('[Política de Privacidade](/politica-de-privacidade)');
    expect(
      fs.existsSync(path.resolve('public/docs/pt')),
      'Pasta duplicada public/docs/pt não deve existir; a raiz é o pt-BR canônico',
    ).toBe(false);
  });

  it('todos os documentos legais não-português (Aresta e Fixalog) devem conter o aviso de prevalência da versão original em pt-BR', () => {
    for (const locale of IDIOMAS_TRADUZIDOS_ARESTA) {
      const avisoEsperado = AVISOS_PREVALENCIA_PT_BR[locale];
      for (const arquivo of ['termos-de-uso.md', 'politica-de-privacidade.md']) {
        const caminhoRelativo = `public/docs/${locale}/${arquivo}`;
        const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
        expect(
          conteudo,
          `${caminhoRelativo} deve conter o aviso de prevalência da versão original em pt-BR`,
        ).toContain(avisoEsperado);
      }
    }
    for (const locale of IDIOMAS_TRADUZIDOS_FIXALOG) {
      const avisoEsperado = AVISOS_PREVALENCIA_PT_BR[locale];
      for (const arquivo of ['termos-de-uso-fixalog.md', 'politica-de-privacidade-fixalog.md']) {
        const caminhoRelativo = `public/docs/${locale}/${arquivo}`;
        const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
        expect(
          conteudo,
          `${caminhoRelativo} deve conter o aviso de prevalência da versão original em pt-BR`,
        ).toContain(avisoEsperado);
      }
    }
  });

  it('todos os 8 termos de uso traduzidos do Aresta Climb devem existir e usar a âncora canônica (#privacy-policy)', () => {
    for (const caminhoRelativo of termosArestaLocalizados) {
      const caminhoAbsoluto = path.resolve(caminhoRelativo);
      expect(fs.existsSync(caminhoAbsoluto), `Arquivo ausente: ${caminhoRelativo}`).toBe(true);
      const conteudo = fs.readFileSync(caminhoAbsoluto, 'utf8');
      expect(conteudo.trim().length, `Arquivo vazio: ${caminhoRelativo}`).toBeGreaterThan(200);
      expect(
        conteudo,
        `${caminhoRelativo} deve vincular a Política de Privacidade via âncora (#privacy-policy)`,
      ).toContain('(#privacy-policy)');
      expect(
        conteudo,
        `${caminhoRelativo} não deve manter o link web (/politica-de-privacidade)`,
      ).not.toContain('(/politica-de-privacidade)');
    }
  });

  it('todos os 9 termos de uso localizados do Aresta Climb devem preservar as 6 cláusulas e a vigência de Outubro de 2026', () => {
    for (const caminhoRelativo of termosArestaLocalizados) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      for (const numero of ['1.', '2.', '3.', '4.', '5.', '6.']) {
        expect(
          conteudo,
          `${caminhoRelativo} deve conter a cláusula ${numero}`,
        ).toContain(`**${numero}`);
      }
      expect(
        /25(?:\.\s*|\s+)(?:de\s+Outubro|de\s+octubre|octobre|Oktober|ottobre|oktober|أكتوبر)|October\s+25|2026年10月25日/i.test(
          conteudo,
        ),
        `${caminhoRelativo} deve registrar a vigência de 25 de Outubro de 2026`,
      ).toBe(true);
    }
  });

  it('todas as 9 políticas de privacidade localizadas do Aresta Climb devem manter paridade estrutural, provedores de terceiros e vigência de Dezembro de 2026', () => {
    const urlsTerceirosObrigatorias = [
      'https://www.apple.com/legal/privacy/',
      'https://www.cloudflare.com/privacypolicy/',
      'https://policies.google.com/privacy',
      'https://firebase.google.com/policies/analytics',
      'https://firebase.google.com/support/privacy',
      'https://sentry.io/privacy/',
      'https://supabase.com/privacy',
    ];
    const totalSecoesCanonicas = (
      normalizarEol(fs.readFileSync(path.resolve('public/docs/politica-de-privacidade.md'), 'utf8')).match(
        /^##\s+/gm,
      ) || []
    ).length;

    for (const caminhoRelativo of politicasArestaLocalizadas) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminhoRelativo), 'utf8'));
      const secoes = (conteudo.match(/^##\s+/gm) || []).length;
      expect(
        secoes,
        `${caminhoRelativo} deve possuir exatamente ${totalSecoesCanonicas} seções (##)`,
      ).toBe(totalSecoesCanonicas);
      expect(conteudo, `${caminhoRelativo} deve conter contato@arestaclimb.com`).toContain(
        'contato@arestaclimb.com',
      );
      expect(conteudo, `${caminhoRelativo} deve mencionar a licença ODbL 1.0`).toContain('ODbL 1.0');
      for (const url of urlsTerceirosObrigatorias) {
        expect(conteudo, `${caminhoRelativo} deve listar ${url}`).toContain(url);
      }
      expect(
        /https:\/\/docs\.github\.com\/[a-z]{2}\/site-policy\/privacy-policies\/github-general-privacy-statement/.test(
          conteudo,
        ),
        `${caminhoRelativo} deve listar a política de privacidade oficial do GitHub`,
      ).toBe(true);
      expect(
        /13(?:\.\s*|\s+)(?:de\s+Dezembro|de\s+diciembre|décembre|Dezember|dicembre|december|ديسمبر)|December\s+13|2026年12月13日/i.test(
          conteudo,
        ),
        `${caminhoRelativo} deve registrar vigência de 13 de Dezembro de 2026`,
      ).toBe(true);
      expect(
        /25(?:\.\s*|\s+)(?:de\s+Outubro|de\s+octubre|octobre|Oktober|ottobre|oktober|أكتوبر)|October\s+25|2026年10月25日/i.test(
          conteudo,
        ),
        `${caminhoRelativo} não deve conter data antiga de Outubro de 2026`,
      ).toBe(false);
    }
  });
});
