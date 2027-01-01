import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CATALOGO_IDIOMAS_OFICIAIS_ARESTA,
  IDIOMAS_OFICIAIS_ARESTA,
} from '../aresta_api/openapi/generated/ts/idiomas_oficiais.ts';
import {
  CODIGO_IDIOMA_CANONICO,
  IDIOMAS_LOCALIZADOS_WEB,
  carregarDicionariosI18n,
  extrairChavesMarcadoresHtml,
  extrairIdiomaDoCaminho,
  normalizarCodigoIdioma,
  obterMetadadosIdioma,
  prefixarRotaComIdioma,
  removerPrefixoIdioma,
  validarParidadeDicionarios,
} from './dicionariosI18n.js';
import { PAGINAS_PUBLICAS_LOCALIZADAS } from './tradutorHtmlSsg.js';

describe('dicionariosI18n — Catálogo canônico e paridade dos 9 idiomas', () => {
  it('alinha constantes de idioma ao catálogo canônico de aresta_api', () => {
    expect(CODIGO_IDIOMA_CANONICO).toBe('pt');
    expect(IDIOMAS_LOCALIZADOS_WEB).toEqual(
      IDIOMAS_OFICIAIS_ARESTA.filter((codigo) => codigo !== 'pt'),
    );
    expect(obterMetadadosIdioma('pt')).toEqual(
      CATALOGO_IDIOMAS_OFICIAIS_ARESTA.find((item) => item.codigo_base === 'pt'),
    );
    expect(obterMetadadosIdioma('ar')?.eh_rtl).toBe(true);
    expect(obterMetadadosIdioma('xx')).toBeNull();
  });

  it('normaliza códigos BCP 47 e cabeçalhos de navegador para o idioma oficial suportado', () => {
    expect(normalizarCodigoIdioma('pt-BR')).toBe('pt');
    expect(normalizarCodigoIdioma('en-US')).toBe('en');
    expect(normalizarCodigoIdioma('ja_JP')).toBe('ja');
    expect(normalizarCodigoIdioma('ar-SA')).toBe('ar');
    expect(normalizarCodigoIdioma('zh-CN')).toBeNull();
    expect(normalizarCodigoIdioma('')).toBeNull();
    expect(normalizarCodigoIdioma(null)).toBeNull();
  });

  it('extrai, remove e aplica prefixos de idioma em caminhos web sem duplicar', () => {
    expect(extrairIdiomaDoCaminho('/')).toBe('pt');
    expect(extrairIdiomaDoCaminho('/editor')).toBe('pt');
    expect(extrairIdiomaDoCaminho('/en')).toBe('en');
    expect(extrairIdiomaDoCaminho('/en/')).toBe('en');
    expect(extrairIdiomaDoCaminho('/ja/termos-de-uso')).toBe('ja');
    expect(extrairIdiomaDoCaminho('/ar/editor/beta/')).toBe('ar');
    expect(extrairIdiomaDoCaminho('/pt/editor')).toBe('pt');
    expect(extrairIdiomaDoCaminho('')).toBe('pt');

    expect(removerPrefixoIdioma('/en/termos-de-uso')).toBe('/termos-de-uso');
    expect(removerPrefixoIdioma('/en/')).toBe('/');
    expect(removerPrefixoIdioma('/en')).toBe('/');
    expect(removerPrefixoIdioma('en/editor')).toBe('/editor');
    expect(removerPrefixoIdioma('/editor')).toBe('/editor');
    expect(removerPrefixoIdioma('/')).toBe('/');
    expect(removerPrefixoIdioma('')).toBe('/');

    expect(prefixarRotaComIdioma('/', 'pt')).toBe('/');
    expect(prefixarRotaComIdioma('/editor', 'pt')).toBe('/editor');
    expect(prefixarRotaComIdioma('/', 'en')).toBe('/en/');
    expect(prefixarRotaComIdioma('/editor', 'ja')).toBe('/ja/editor');
    expect(prefixarRotaComIdioma('/en/editor', 'fr')).toBe('/fr/editor');
    expect(prefixarRotaComIdioma('/editor/beta/', 'ar')).toBe('/ar/editor/beta/');
  });

  it('detecta arquivos ausentes, chaves faltantes, chaves extras, valores vazios e placeholders divergentes', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aresta-i18n-test-'));
    try {
      const base = {
        saudacao: 'Olá {nome}',
        titulo: 'Aresta',
      };
      for (const codigo of IDIOMAS_OFICIAIS_ARESTA) {
        fs.writeFileSync(path.join(tmp, `${codigo}.json`), JSON.stringify(base), 'utf-8');
      }

      const validos = carregarDicionariosI18n(tmp);
      expect(validarParidadeDicionarios(validos)).toEqual([]);
      expect(validarParidadeDicionarios(validos, ['saudacao', 'titulo'])).toEqual([]);

      // Testa divergências controladas em idiomas específicos
      const comErros = {
        ...validos,
        en: { saudacao: 'Hello {usuario}', extra: 'sobra' },
        es: { saudacao: '   ', titulo: null },
      };
      const erros = validarParidadeDicionarios(comErros, ['saudacao', 'ausente_no_json']);
      expect(erros.some((e) => e.includes('en: chave ausente "titulo"'))).toBe(true);
      expect(erros.some((e) => e.includes('en: chave órfã "extra"'))).toBe(true);
      expect(erros.some((e) => e.includes('en: placeholders divergentes em "saudacao"'))).toBe(true);
      expect(erros.some((e) => e.includes('es: valor vazio em "saudacao"'))).toBe(true);
      expect(erros.some((e) => e.includes('es: valor vazio em "titulo"'))).toBe(true);
      expect(erros.some((e) => e.includes('HTML referencia chave ausente em pt.json: "ausente_no_json"'))).toBe(true);
      expect(erros.some((e) => e.includes('pt.json possui chave não utilizada nos templates HTML: "titulo"'))).toBe(true);

      // Falha explícita (Fail-Fast) quando um dicionário está ausente em disco
      fs.unlinkSync(path.join(tmp, 'ar.json'));
      expect(() => carregarDicionariosI18n(tmp)).toThrow(/ar\.json/);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('valida paridade 100% dos 9 dicionários reais em src/i18n/ contra todas as 15 páginas HTML públicas', () => {
    const dicionariosReais = carregarDicionariosI18n();
    const chavesUsadas = new Set([
      'seletor.aria_rotulo',
      'seletor.lista_aria',
      'banner.mensagem',
      'banner.acao',
      'banner.dispensar_aria',
      'banner.regiao_aria',
    ]);

    for (const arquivoRelativo of PAGINAS_PUBLICAS_LOCALIZADAS) {
      const html = fs.readFileSync(path.resolve(arquivoRelativo), 'utf-8');
      for (const chave of extrairChavesMarcadoresHtml(html)) {
        chavesUsadas.add(chave);
      }
    }

    expect(validarParidadeDicionarios(dicionariosReais, chavesUsadas)).toEqual([]);
  });
});
