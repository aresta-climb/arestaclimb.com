import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { IDIOMAS_OFICIAIS_ARESTA } from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';

/**
 * Remove a seção de Serviços de Terceiros (onde constam apenas os links obrigatórios
 * das políticas de privacidade de provedores externos) para validar que o corpo
 * descritivo da política não vaza nomes internos de infraestrutura como Supabase.
 */
function removerSecaoServicosTerceiros(conteudo) {
  const cabecalhoTerceiros =
    /^(?:\d+\.\s+)?(?:(?:Compartilhamento e|Sharing and|Compartición y|Partage et|Weitergabe und|Condivisione e|Delen en|共有および|المشاركة و)\s*)?(?:Serviços de Terceiros|Third-Party Services|Servicios de Terceros|Services Tiers|Drittanbieterdienste|Servizi di Terze Parti|Diensten van Derden|خدمات الطرف الثالث|第三者サービス)$/i;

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

const MESES_POR_LOCALE = {
  pt: {
    janeiro: 1, fevereiro: 2, marco: 3, março: 3, abril: 4, maio: 5, junho: 6,
    julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
  },
  en: {
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
    july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  },
  es: {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
    julio: 7, agosto: 8, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  },
  fr: {
    janvier: 1, fevrier: 2, février: 2, mars: 3, avril: 4, mai: 5, juin: 6,
    juillet: 7, aout: 8, août: 8, septembre: 9, octobre: 10, novembre: 11,
    decembre: 12, décembre: 12,
  },
  de: {
    januar: 1, februar: 2, marz: 3, märz: 3, april: 4, mai: 5, juni: 6,
    juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12,
  },
  it: {
    gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
    luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
  },
  nl: {
    januari: 1, februari: 2, maart: 3, april: 4, mei: 5, juni: 6,
    juli: 7, augustus: 8, september: 9, oktober: 10, november: 11, december: 12,
  },
  ar: {
    يناير: 1, فبراير: 2, مارس: 3, أبريل: 4, ابريل: 4, مايو: 5, يونيو: 6,
    يوليو: 7, أغسطس: 8, اغسطس: 8, سبتمبر: 9, أكتوبر: 10, اكتوبر: 10,
    نوفمبر: 11, ديسمبر: 12,
  },
};

const REGEX_DATA_POR_LOCALE = {
  pt: /(\d{1,2})\s+de\s+([a-zç]+)\s+de\s+(\d{4})/i,
  en: /([a-z]+)\s+(\d{1,2}),\s*(\d{4})/i,
  es: /(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/i,
  fr: /(\d{1,2})\s+([a-zéû]+)\s+(\d{4})/i,
  de: /(\d{1,2})\.\s*([a-zä]+)\s+(\d{4})/i,
  it: /(\d{1,2})\s+([a-z]+)\s+(\d{4})/i,
  nl: /(\d{1,2})\s+([a-z]+)\s+(\d{4})/i,
  ja: /(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/,
  ar: /(\d{1,2})\s+([\u0600-\u06FF]+)\s+(\d{4})/,
};

/**
 * Extrai a data de vigência/atualização em formato ISO (`YYYY-MM-DD`) de um
 * documento legal localizado, validando sua existência no calendário gregoriano.
 */
function extrairDataVigenciaIso(conteudo, locale) {
  const regex = REGEX_DATA_POR_LOCALE[locale];
  if (!regex) return null;

  const correspondencia = normalizarEol(conteudo).match(regex);
  if (!correspondencia) return null;

  let ano;
  let mes;
  let dia;
  if (locale === 'ja') {
    ano = Number.parseInt(correspondencia[1], 10);
    mes = Number.parseInt(correspondencia[2], 10);
    dia = Number.parseInt(correspondencia[3], 10);
  } else if (locale === 'en') {
    mes = MESES_POR_LOCALE.en[correspondencia[1].toLowerCase()];
    dia = Number.parseInt(correspondencia[2], 10);
    ano = Number.parseInt(correspondencia[3], 10);
  } else {
    dia = Number.parseInt(correspondencia[1], 10);
    mes = MESES_POR_LOCALE[locale][correspondencia[2].toLowerCase()];
    ano = Number.parseInt(correspondencia[3], 10);
  }

  if (!ano || !mes || !dia) return null;
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() + 1 !== mes ||
    data.getUTCDate() !== dia
  ) {
    return null;
  }

  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

const IDIOMAS_TRADUZIDOS_ARESTA = IDIOMAS_OFICIAIS_ARESTA.filter((locale) => locale !== 'pt');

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
    ...IDIOMAS_TRADUZIDOS_ARESTA.map(
      (locale) => `public/docs/${locale}/politica-de-privacidade-editor.md`,
    ),
    ...IDIOMAS_TRADUZIDOS_ARESTA.map(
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
    { descricao: 'identificadores internos da PEA-0036 (colunas, RPCs, funções ou rotas)', regex: /\bexclusao_agendada_em\b|\bidioma_preferido\b|\bagendar_exclusao_minha_conta\b|\bcancelar_exclusao_minha_conta\b|\bpurgar_conta_agendada\b|processar-exclusoes-agendadas|\bpg_cron\b|\/rest\/v1\/|\/functions\/v1\//i },
  ];

  it('idiomas dos documentos legais do Aresta Climb e do Fixalog devem manter paridade exata 1:1 com IDIOMAS_OFICIAIS_ARESTA de aresta_api', () => {
    expect(IDIOMAS_OFICIAIS_ARESTA[0]).toBe('pt');
    const entradasDocs = fs.readdirSync(path.resolve('public/docs'), { withFileTypes: true });
    const pastasLocalizadasComPoliticaAresta = entradasDocs
      .filter(
        (entrada) =>
          entrada.isDirectory() &&
          fs.existsSync(path.resolve('public/docs', entrada.name, 'politica-de-privacidade.md')),
      )
      .map((entrada) => entrada.name)
      .sort();
    const pastasLocalizadasComPoliticaFixalog = entradasDocs
      .filter(
        (entrada) =>
          entrada.isDirectory() &&
          fs.existsSync(
            path.resolve('public/docs', entrada.name, 'politica-de-privacidade-fixalog.md'),
          ),
      )
      .map((entrada) => entrada.name)
      .sort();
    expect(pastasLocalizadasComPoliticaAresta).toEqual([...IDIOMAS_TRADUZIDOS_ARESTA].sort());
    expect(pastasLocalizadasComPoliticaFixalog).toEqual([...IDIOMAS_TRADUZIDOS_ARESTA].sort());
    expect(Object.keys(AVISOS_PREVALENCIA_PT_BR).sort()).toEqual(
      [...IDIOMAS_TRADUZIDOS_ARESTA].sort(),
    );
    expect(Object.keys(regexPrazo7DiasPorLocale).sort()).toEqual(
      [...IDIOMAS_OFICIAIS_ARESTA].sort(),
    );
  });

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

  it('as versões traduzidas da política do Fixalog devem estar sincronizadas e sem datas antigas', () => {
    const traducoesFixalog = IDIOMAS_TRADUZIDOS_ARESTA.map(
      (locale) => `public/docs/${locale}/politica-de-privacidade-fixalog.md`,
    );

    for (const caminhoRelativo of traducoesFixalog) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      expect(
        regexDatasAntigas.test(conteudo),
        `${caminhoRelativo} ainda contém data antiga de Outubro ou 13/12/2026`,
      ).toBe(false);
    }
  });

  it('termos canônicos (pt-BR na raiz) devem preservar os links web para as Políticas de Privacidade e não duplicar pasta pt/', () => {
    const conteudoAresta = fs.readFileSync(path.resolve('public/docs/termos-de-uso.md'), 'utf8');
    expect(conteudoAresta).toContain('[Política de Privacidade](/politica-de-privacidade)');
    const conteudoFixalog = fs.readFileSync(
      path.resolve('public/docs/termos-de-uso-fixalog.md'),
      'utf8',
    );
    expect(conteudoFixalog).toContain(
      '[Política de Privacidade](/politica-de-privacidade-fixalog)',
    );
    expect(
      fs.existsSync(path.resolve('public/docs/pt')),
      'Pasta duplicada public/docs/pt não deve existir; a raiz é o pt-BR canônico',
    ).toBe(false);
  });

  it('todos os documentos legais não-português (Aresta e Fixalog) devem conter o aviso de prevalência da versão original em pt-BR', () => {
    for (const locale of IDIOMAS_TRADUZIDOS_ARESTA) {
      const avisoEsperado = AVISOS_PREVALENCIA_PT_BR[locale];
      for (const arquivo of [
        'termos-de-uso.md',
        'politica-de-privacidade.md',
        'termos-de-uso-fixalog.md',
        'politica-de-privacidade-fixalog.md',
      ]) {
        const caminhoRelativo = `public/docs/${locale}/${arquivo}`;
        const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
        expect(
          conteudo,
          `${caminhoRelativo} deve conter o aviso de prevalência da versão original em pt-BR`,
        ).toContain(avisoEsperado);
      }
    }
  });

  it('todos os 8 termos de uso traduzidos do Aresta Climb e os 8 do Fixalog devem existir e usar a âncora canônica (#privacy-policy)', () => {
    const termosTraduzidosTodos = [
      ...termosArestaLocalizados,
      ...IDIOMAS_TRADUZIDOS_ARESTA.map(
        (locale) => `public/docs/${locale}/termos-de-uso-fixalog.md`,
      ),
    ];
    for (const caminhoRelativo of termosTraduzidosTodos) {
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
        `${caminhoRelativo} não deve manter link relativo web (/politica-de-privacidade*)`,
      ).not.toContain('(/politica-de-privacidade');
    }
  });

  it('todos os 9 termos de uso do Aresta Climb devem preservar as 6 cláusulas e todos os 9 do Fixalog as 7 cláusulas', () => {
    const termosArestaTodos = [
      'public/docs/termos-de-uso.md',
      ...termosArestaLocalizados,
    ];
    for (const caminhoRelativo of termosArestaTodos) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      for (const numero of ['1.', '2.', '3.', '4.', '5.', '6.']) {
        expect(
          conteudo,
          `${caminhoRelativo} deve conter a cláusula ${numero}`,
        ).toContain(`**${numero}`);
      }
    }

    const termosFixalogTodos = [
      'public/docs/termos-de-uso-fixalog.md',
      ...IDIOMAS_TRADUZIDOS_ARESTA.map(
        (locale) => `public/docs/${locale}/termos-de-uso-fixalog.md`,
      ),
    ];
    for (const caminhoRelativo of termosFixalogTodos) {
      const conteudo = fs.readFileSync(path.resolve(caminhoRelativo), 'utf8');
      for (const numero of ['1.', '2.', '3.', '4.', '5.', '6.', '7.']) {
        expect(
          conteudo,
          `${caminhoRelativo} deve conter a cláusula ${numero}`,
        ).toContain(`**${numero}`);
      }
    }
  });

  it('a data de vigência dos Termos de Uso deve coincidir exatamente com a da Política de Privacidade em todos os idiomas (Aresta Climb e Fixalog) e com a raiz pt-BR', () => {
    const dataCanonicaAresta = extrairDataVigenciaIso(
      fs.readFileSync(path.resolve('public/docs/politica-de-privacidade.md'), 'utf8'),
      'pt',
    );
    expect(
      dataCanonicaAresta,
      'public/docs/politica-de-privacidade.md deve declarar data de vigência válida',
    ).not.toBeNull();

    for (const locale of IDIOMAS_OFICIAIS_ARESTA) {
      const prefixo = locale === 'pt' ? 'public/docs' : `public/docs/${locale}`;
      const caminhoTermos = `${prefixo}/termos-de-uso.md`;
      const caminhoPolitica = `${prefixo}/politica-de-privacidade.md`;
      const conteudoTermos = normalizarEol(fs.readFileSync(path.resolve(caminhoTermos), 'utf8'));
      const conteudoPolitica = normalizarEol(fs.readFileSync(path.resolve(caminhoPolitica), 'utf8'));

      const dataTermos = extrairDataVigenciaIso(conteudoTermos, locale);
      const dataPolitica = extrairDataVigenciaIso(conteudoPolitica, locale);

      expect(
        dataTermos,
        `${caminhoTermos} deve declarar data de vigência válida no idioma ${locale}`,
      ).not.toBeNull();
      expect(
        dataTermos,
        `${caminhoTermos} (${dataTermos}) deve ter a mesma data de vigência que ${caminhoPolitica} (${dataPolitica})`,
      ).toBe(dataPolitica);
      expect(
        dataTermos,
        `${caminhoTermos} (${dataTermos}) deve coincidir com a data canônica pt-BR (${dataCanonicaAresta})`,
      ).toBe(dataCanonicaAresta);
      expect(
        regexDatasAntigas.test(conteudoTermos),
        `${caminhoTermos} não deve manter datas antigas de Outubro ou 13/12/2026`,
      ).toBe(false);
    }

    const dataCanonicaFixalog = extrairDataVigenciaIso(
      fs.readFileSync(path.resolve('public/docs/politica-de-privacidade-fixalog.md'), 'utf8'),
      'pt',
    );
    expect(
      dataCanonicaFixalog,
      'public/docs/politica-de-privacidade-fixalog.md deve declarar data de vigência válida',
    ).not.toBeNull();

    for (const locale of IDIOMAS_OFICIAIS_ARESTA) {
      const prefixo = locale === 'pt' ? 'public/docs' : `public/docs/${locale}`;
      const caminhoTermos = `${prefixo}/termos-de-uso-fixalog.md`;
      const caminhoPolitica = `${prefixo}/politica-de-privacidade-fixalog.md`;
      const conteudoTermos = normalizarEol(fs.readFileSync(path.resolve(caminhoTermos), 'utf8'));
      const conteudoPolitica = normalizarEol(fs.readFileSync(path.resolve(caminhoPolitica), 'utf8'));

      const dataTermos = extrairDataVigenciaIso(conteudoTermos, locale);
      const dataPolitica = extrairDataVigenciaIso(conteudoPolitica, locale);

      expect(
        dataTermos,
        `${caminhoTermos} deve declarar data de vigência válida no idioma ${locale}`,
      ).not.toBeNull();
      expect(
        dataTermos,
        `${caminhoTermos} (${dataTermos}) deve ter a mesma data de vigência que ${caminhoPolitica} (${dataPolitica})`,
      ).toBe(dataPolitica);
      expect(
        dataTermos,
        `${caminhoTermos} (${dataTermos}) deve coincidir com a data canônica pt-BR (${dataCanonicaFixalog})`,
      ).toBe(dataCanonicaFixalog);
      expect(
        regexDatasAntigas.test(conteudoTermos),
        `${caminhoTermos} não deve manter datas antigas de Outubro ou 13/12/2026`,
      ).toBe(false);
    }
  });

  const regexVigenciaAtual =
    /24(?:\.\s*|\s+)(?:de\s+Dezembro|de\s+diciembre|décembre|Dezember|dicembre|december|ديسمبر)|December\s+24|2026年12月24日/i;
  const regexDatasAntigas =
    /(?:13(?:\.\s*|\s+)(?:de\s+Dezembro|de\s+diciembre|décembre|Dezember|dicembre|december|ديسمبر)|December\s+13|2026年12月13日|25(?:\.\s*|\s+)(?:de\s+Outubro|de\s+octubre|octobre|Oktober|ottobre|oktober|أكتوبر)|October\s+25|2026年10月25日)/i;
  const regexPrazo7DiasPorLocale = {
    pt: /7\s+dias/i,
    en: /7(?:\s+days|-day)/i,
    es: /7\s+días/i,
    fr: /7\s+jours/i,
    de: /7\s+Tagen?/i,
    it: /7\s+giorni/i,
    nl: /7\s+dagen/i,
    ja: /7日間/,
    ar: /7\s+أيام/,
  };
  const regexPrazoOcultacao30MinutosPorLocale = {
    pt: /em até 30 minutos/i,
    en: /within 30 minutes/i,
    es: /en hasta 30 minutos/i,
    fr: /sous 30 minutes/i,
    de: /innerhalb von bis zu 30 Minuten/i,
    it: /entro 30 minuti/i,
    nl: /binnen 30 minuten/i,
    ja: /最大\s*30\s*分以内に/,
    ar: /خلال مدة تصل إلى 30 دقيقة/,
  };
  const regexPrazoOcultacaoLegado10Minutos =
    /10\s*(?:min|minutos|minutes|Minuten|minuti|minuten|分|دقائق)|em poucos minutos|within a few minutes|en pocos minutos|en quelques minutes|innerhalb weniger Minuten|in pochi minuti|binnen enkele minuten|数分以内|خلال دقائق قليلة/i;
  const urlsTerceirosApps = [
    'https://www.apple.com/legal/privacy/',
    'https://www.cloudflare.com/privacypolicy/',
    'https://policies.google.com/privacy',
    'https://firebase.google.com/policies/analytics',
    'https://firebase.google.com/support/privacy',
    'https://sentry.io/privacy/',
    'https://supabase.com/privacy',
    'https://resend.com/legal/privacy-policy',
  ];
  const urlsTerceirosEditor = [
    'https://www.cloudflare.com/privacypolicy/',
    'https://sentry.io/privacy/',
    'https://supabase.com/privacy',
    'https://resend.com/legal/privacy-policy',
  ];
  const politicasArestaTodas = [
    { locale: 'pt', caminho: 'public/docs/politica-de-privacidade.md' },
    ...IDIOMAS_TRADUZIDOS_ARESTA.map((locale) => ({
      locale,
      caminho: `public/docs/${locale}/politica-de-privacidade.md`,
    })),
  ];
  const politicasFixalogTodas = [
    { locale: 'pt', caminho: 'public/docs/politica-de-privacidade-fixalog.md' },
    ...IDIOMAS_TRADUZIDOS_ARESTA.map((locale) => ({
      locale,
      caminho: `public/docs/${locale}/politica-de-privacidade-fixalog.md`,
    })),
  ];
  const politicasEditorTodas = [
    { locale: 'pt', caminho: 'public/docs/politica-de-privacidade-editor.md' },
    ...IDIOMAS_TRADUZIDOS_ARESTA.map((locale) => ({
      locale,
      caminho: `public/docs/${locale}/politica-de-privacidade-editor.md`,
    })),
  ];
  const politicasComLocale = [
    ...politicasArestaTodas,
    ...politicasFixalogTodas,
    ...politicasEditorTodas,
  ];

  it('todas as 27 políticas de privacidade (Aresta, Fixalog e Editor nos 9 idiomas) devem registrar vigência de 24 de Dezembro de 2026 sem datas antigas', () => {
    for (const { caminho } of politicasComLocale) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      expect(
        regexVigenciaAtual.test(conteudo),
        `${caminho} deve registrar vigência de 24 de Dezembro de 2026`,
      ).toBe(true);
      expect(
        regexDatasAntigas.test(conteudo),
        `${caminho} não deve manter data antiga de 13/12/2026 ou Outubro/2026`,
      ).toBe(false);
    }
  });

  it('todas as 19 políticas de privacidade devem documentar o prazo de carência reversível de 7 dias no respectivo idioma', () => {
    for (const { locale, caminho } of politicasComLocale) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      expect(
        regexPrazo7DiasPorLocale[locale].test(conteudo),
        `${caminho} deve citar o prazo de carência de 7 dias no idioma ${locale}`,
      ).toBe(true);
    }
  });

  it('todas as 19 políticas de privacidade devem manter contato oficial, lista de terceiros compatível por produto (incluindo Resend) e contagem de seções alinhada à raiz', () => {
    const totalSecoesAresta = (
      normalizarEol(fs.readFileSync(path.resolve('public/docs/politica-de-privacidade.md'), 'utf8')).match(
        /^##\s+/gm,
      ) || []
    ).length;
    const totalSecoesFixalog = (
      normalizarEol(fs.readFileSync(path.resolve('public/docs/politica-de-privacidade-fixalog.md'), 'utf8')).match(
        /^##\s+/gm,
      ) || []
    ).length;

    for (const { locale, caminho } of politicasArestaTodas) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      const secoes = (conteudo.match(/^##\s+/gm) || []).length;
      expect(secoes, `${caminho} deve possuir exatamente ${totalSecoesAresta} seções (##)`).toBe(totalSecoesAresta);
      expect(conteudo, `${caminho} deve conter contato@arestaclimb.com`).toContain('contato@arestaclimb.com');
      expect(conteudo, `${caminho} deve mencionar a licença ODbL 1.0`).toContain('ODbL 1.0');
      expect(conteudo, `${caminho} deve mencionar a licença MPL 2.0`).toMatch(/MPL\s+2\.0/);
      expect(
        regexPrazoOcultacao30MinutosPorLocale[locale].test(conteudo),
        `${caminho} deve informar o prazo de ocultação de até 30 minutos no idioma ${locale}`,
      ).toBe(true);
      expect(
        regexPrazoOcultacaoLegado10Minutos.test(conteudo),
        `${caminho} não deve manter prazo legado de 10 minutos ou "em poucos minutos"`,
      ).toBe(false);
      for (const url of urlsTerceirosApps) {
        expect(conteudo, `${caminho} deve listar ${url}`).toContain(url);
      }
      expect(
        /https:\/\/docs\.github\.com\/[a-z]{2}\/site-policy\/privacy-policies\/github-general-privacy-statement/.test(
          conteudo,
        ),
        `${caminho} deve listar a política de privacidade oficial do GitHub`,
      ).toBe(true);
    }

    for (const { caminho } of politicasFixalogTodas) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      const secoes = (conteudo.match(/^##\s+/gm) || []).length;
      expect(secoes, `${caminho} deve possuir exatamente ${totalSecoesFixalog} seções (##)`).toBe(totalSecoesFixalog);
      expect(conteudo, `${caminho} deve conter contato@arestaclimb.com`).toContain('contato@arestaclimb.com');
      for (const url of urlsTerceirosApps) {
        expect(conteudo, `${caminho} deve listar ${url}`).toContain(url);
      }
      expect(
        /https:\/\/docs\.github\.com\/[a-z]{2}\/site-policy\/privacy-policies\/github-general-privacy-statement/.test(
          conteudo,
        ),
        `${caminho} deve listar a política de privacidade oficial do GitHub`,
      ).toBe(true);
    }

    const totalSecoesEditor = (
      normalizarEol(
        fs.readFileSync(path.resolve('public/docs/politica-de-privacidade-editor.md'), 'utf8'),
      ).match(/^##\s+/gm) || []
    ).length;

    for (const { locale, caminho: caminhoEditor } of politicasEditorTodas) {
      const conteudoEditor = normalizarEol(fs.readFileSync(path.resolve(caminhoEditor), 'utf8'));
      const secoes = (conteudoEditor.match(/^##\s+/gm) || []).length;
      expect(secoes, `${caminhoEditor} deve possuir exatamente ${totalSecoesEditor} seções (##)`).toBe(totalSecoesEditor);
      expect(conteudoEditor, `${caminhoEditor} deve conter contato@arestaclimb.com`).toContain('contato@arestaclimb.com');
      expect(conteudoEditor, `${caminhoEditor} deve mencionar ODbL 1.0`).toContain('ODbL 1.0');
      expect(conteudoEditor, `${caminhoEditor} deve mencionar MPL 2.0`).toMatch(/MPL\s+2\.0/);
      if (locale !== 'pt') {
        expect(
          conteudoEditor,
          `${caminhoEditor} deve conter o aviso de prevalência da versão original em pt-BR`,
        ).toContain(AVISOS_PREVALENCIA_PT_BR[locale]);
      }
      for (const url of urlsTerceirosEditor) {
        expect(conteudoEditor, `${caminhoEditor} deve listar ${url}`).toContain(url);
      }
      expect(
        /https:\/\/docs\.github\.com\/[a-z]{2}\/site-policy\/privacy-policies\/github-general-privacy-statement/.test(
          conteudoEditor,
        ),
        `${caminhoEditor} deve listar a política de privacidade oficial do GitHub`,
      ).toBe(true);
    }
  });

  it('todas as 8 traduções monolíngues de privacidade-contribuidores.md devem conter aviso de prevalência, 5 cláusulas, contato oficial e zero jargão proibido ou Supabase', () => {
    for (const locale of IDIOMAS_TRADUZIDOS_ARESTA) {
      const caminho = `public/docs/${locale}/privacidade-contribuidores.md`;
      expect(fs.existsSync(path.resolve(caminho)), `Arquivo ausente: ${caminho}`).toBe(true);
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      expect(conteudo, `${caminho} deve conter o aviso de prevalência pt-BR`).toContain(
        AVISOS_PREVALENCIA_PT_BR[locale],
      );
      expect(conteudo, `${caminho} deve conter contato@arestaclimb.com`).toContain(
        'contato@arestaclimb.com',
      );
      expect(/\bsupabase\b/i.test(conteudo), `${caminho} não deve mencionar Supabase`).toBe(false);
      for (const { descricao, regex } of padroesTecnicosProibidos) {
        expect(regex.test(conteudo), `${caminho} não deve conter ${descricao}`).toBe(false);
      }
      for (const numero of ['1.', '2.', '3.', '4.', '5.']) {
        expect(conteudo, `${caminho} deve conter a cláusula ### ${numero}`).toContain(
          `### ${numero}`,
        );
      }
    }
  });

  it('todos os 9 documentos Markdown da raiz devem possuir paridade 1:1 nas 8 subpastas traduzidas (81 arquivos ao todo) preservando links e licenças obrigatórios', () => {
    const arquivosRaiz = [
      'contato.md',
      'contribuir.md',
      'excluir-conta.md',
      'politica-de-privacidade.md',
      'politica-de-privacidade-editor.md',
      'politica-de-privacidade-fixalog.md',
      'privacidade-contribuidores.md',
      'termos-de-uso.md',
      'termos-de-uso-fixalog.md',
    ];

    for (const locale of IDIOMAS_TRADUZIDOS_ARESTA) {
      for (const arquivo of arquivosRaiz) {
        const caminho = `public/docs/${locale}/${arquivo}`;
        expect(fs.existsSync(path.resolve(caminho)), `Arquivo ausente: ${caminho}`).toBe(true);
      }

      const contato = normalizarEol(
        fs.readFileSync(path.resolve(`public/docs/${locale}/contato.md`), 'utf8'),
      );
      expect(contato).toContain('mailto:contato@arestaclimb.com');
      expect(contato).toContain('https://chat.whatsapp.com/JmxWeLSmGTT66AREtrKyjA');
      expect(contato).toContain('/termos-de-uso');
      expect(contato).toContain('/politica-de-privacidade');

      const contribuir = normalizarEol(
        fs.readFileSync(path.resolve(`public/docs/${locale}/contribuir.md`), 'utf8'),
      );
      expect(contribuir).toContain('/editor');
      expect(contribuir).toContain('ODbL 1.0');
      expect(contribuir).toContain('MPL 2.0');
      expect(contribuir).toContain('https://dinamico.arestaclimb.com/LICENCA.txt');
      expect(contribuir).toContain(
        'https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md',
      );
      for (const fonte of [
        'ECMWF/Open-Meteo',
        'MET Norway',
        'CEMADEN',
        'INMET',
        'RainViewer',
        'NASA FIRMS/INPE',
        'Google DeepMind PARDIG',
      ]) {
        expect(contribuir, `${locale}/contribuir.md deve citar ${fonte}`).toContain(fonte);
      }
    }
  });

  it('todas as 9 versões de excluir-conta.md devem documentar exclusão in-app e por e-mail, carência de 7 dias, ocultação em 30 min, aviso pt-BR e zero jargão técnico ou Supabase', () => {
    const excluirContaTodos = [
      { locale: 'pt', caminho: 'public/docs/excluir-conta.md' },
      ...IDIOMAS_TRADUZIDOS_ARESTA.map((locale) => ({
        locale,
        caminho: `public/docs/${locale}/excluir-conta.md`,
      })),
    ];

    const caminhoRaiz = path.resolve('public/docs/excluir-conta.md');
    expect(fs.existsSync(caminhoRaiz), 'Arquivo ausente: public/docs/excluir-conta.md').toBe(true);
    const totalSecoesRaiz = (
      normalizarEol(fs.readFileSync(caminhoRaiz, 'utf8')).match(/^##\s+/gm) || []
    ).length;
    expect(totalSecoesRaiz).toBeGreaterThanOrEqual(6);

    for (const { locale, caminho } of excluirContaTodos) {
      const caminhoAbsoluto = path.resolve(caminho);
      expect(fs.existsSync(caminhoAbsoluto), `Arquivo ausente: ${caminho}`).toBe(true);
      const conteudo = normalizarEol(fs.readFileSync(caminhoAbsoluto, 'utf8'));
      const secoes = (conteudo.match(/^##\s+/gm) || []).length;

      expect(secoes, `${caminho} deve possuir exatamente ${totalSecoesRaiz} seções (##)`).toBe(
        totalSecoesRaiz,
      );
      expect(conteudo, `${caminho} deve conter mailto:contato@arestaclimb.com`).toContain(
        'mailto:contato@arestaclimb.com',
      );
      expect(conteudo, `${caminho} deve mencionar a licença ODbL 1.0`).toContain('ODbL 1.0');
      expect(conteudo, `${caminho} deve mencionar a licença MPL 2.0`).toMatch(/MPL\s+2\.0/);
      expect(conteudo, `${caminho} deve linkar /politica-de-privacidade`).toContain(
        '/politica-de-privacidade',
      );
      expect(conteudo, `${caminho} deve linkar /termos-de-uso`).toContain('/termos-de-uso');
      expect(conteudo, `${caminho} deve linkar /contato`).toContain('/contato');
      expect(
        regexPrazo7DiasPorLocale[locale].test(conteudo),
        `${caminho} deve citar o prazo de carência de 7 dias no idioma ${locale}`,
      ).toBe(true);
      expect(
        regexPrazoOcultacao30MinutosPorLocale[locale].test(conteudo),
        `${caminho} deve informar o prazo de ocultação de até 30 minutos no idioma ${locale}`,
      ).toBe(true);
      expect(
        regexPrazoOcultacaoLegado10Minutos.test(conteudo),
        `${caminho} não deve manter prazo legado de 10 minutos`,
      ).toBe(false);
      expect(/\bsupabase\b/i.test(conteudo), `${caminho} não deve mencionar Supabase`).toBe(false);

      for (const { descricao, regex } of padroesTecnicosProibidos) {
        expect(regex.test(conteudo), `${caminho} não deve conter ${descricao}`).toBe(false);
      }

      if (locale !== 'pt') {
        expect(
          conteudo,
          `${caminho} deve conter o aviso de prevalência da versão original em pt-BR`,
        ).toContain(AVISOS_PREVALENCIA_PT_BR[locale]);
      }
    }
  });

  it('nenhuma das 9 políticas do Aresta Climb deve manter a frase legada contraditória sobre contribuições desidentificadas no acervo', () => {
    const regexFraseContraditoriaLegada =
      /permanecem no acervo de forma desidentificada|remain in the (?:archive|catalog) in (?:a de-identified|anonymized) form|permanecen en el (?:archivo|acervo) de forma (?:desidentificada|anonimizada)|restent dans (?:l['’]archive|le catalogue) de manière anonymisée|verbleiben (?:in anonymisierter Form im Archiv|anonymisiert)|(?:rimangono|restano) nell['’]archivio in forma anonimizzata|blijven geanonimiseerd|(?:非識別化された形でアーカイブに残ります|匿名形式で[^。\n]*アーカイブに残ります)|في الأرشيف بشكل مجهول الهوية/i;

    for (const { caminho } of politicasArestaTodas) {
      const conteudo = normalizarEol(fs.readFileSync(path.resolve(caminho), 'utf8'));
      expect(
        regexFraseContraditoriaLegada.test(conteudo),
        `${caminho} não deve manter a frase legada de contribuições desidentificadas`,
      ).toBe(false);
    }
  });

  it('guia /contribuir deve documentar pacotes comunitários abertos em dinamico.arestaclimb.com sob ODbL 1.0 com atribuição e nota de remoção', () => {
    const conteudo = normalizarEol(fs.readFileSync(path.resolve('public/docs/contribuir.md'), 'utf8'));
    expect(conteudo).toContain('https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb');
    expect(conteudo).toContain('comunidade.yaml');
    expect(conteudo).toContain('https://opendatacommons.org/licenses/odbl/1-0/');
    expect(conteudo).toContain(
      'Contém dados comunitários do Aresta Climb (arestaclimb.com), disponibilizados sob licença ODbL 1.0.',
    );
    expect(conteudo).toMatch(/exclusão de conta/i);
  });

  it('guia /contribuir deve delimitar camadas meteorológicas (previsao.* e indice.*) fora da ODbL 1.0 citando as fontes originais', () => {
    const conteudo = normalizarEol(fs.readFileSync(path.resolve('public/docs/contribuir.md'), 'utf8'));
    expect(conteudo).toContain('previsao.*');
    expect(conteudo).toContain('indice.*');
    expect(conteudo).toMatch(/não\*\*?\s+(?:são|estão)\s+cobertos?\s+por\s+ODbL\s+1\.0/i);
    for (const fonte of [
      'ECMWF/Open-Meteo',
      'MET Norway',
      'CEMADEN',
      'INMET',
      'RainViewer',
      'NASA FIRMS/INPE',
      'Google DeepMind PARDIG',
    ]) {
      expect(conteudo, `contribuir.md deve citar fonte meteorológica ${fonte}`).toContain(fonte);
    }
  });

  it('guia /contribuir deve linkar o aviso oficial dinamico.arestaclimb.com/LICENCA.txt e o LICENCAS_RESUMO.md do aresta_db', () => {
    const conteudo = normalizarEol(fs.readFileSync(path.resolve('public/docs/contribuir.md'), 'utf8'));
    expect(conteudo).toContain('https://dinamico.arestaclimb.com/LICENCA.txt');
    expect(conteudo).toContain('https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md');
  });
});
