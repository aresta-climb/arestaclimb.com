# internacionalizacao-site-ssg Specification

## Purpose

Define o contrato de internacionalização estática (SSG) do portal institucional `arestaclimb.com` nos 9 idiomas oficiais de `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), mantendo `pt-BR` na raiz `/`, prefixo `/<lang>/` nos demais idiomas, suporte completo a Árabe RTL com `NotoSansArabic` self-hosted sob CSP estrita, seletor de idioma sem bandeiras e reescrita build-time da âncora legal `#privacy-policy`.

## Requirements

### Requirement: Geração Estática Multilíngue nos 9 Idiomas Oficiais
O processo de build do portal MUST gerar versões HTML estáticas para todas as páginas públicas em todos os 9 idiomas de `CATALOGO_IDIOMAS_OFICIAIS_ARESTA` (`pt`, `en`, `es`, `fr`, `de`, `it`, `nl`, `ja`, `ar`), mantendo `pt-BR` na raiz `/` e os demais 8 idiomas sob o prefixo `/<codigo_base>/` com slugs canônicos idênticos, sem duplicar manualmente arquivos `.html` no repositório Git.

#### Scenario: Emissão de páginas localizadas no build de produção
- **WHEN** o build estático (`vite build`) é executado sobre as páginas canônicas da raiz
- **THEN** o artefato `dist/` mantém todas as páginas `pt-BR` na raiz e emite as páginas traduzidas em `dist/{en,es,fr,de,it,nl,ja,ar}/...` com `<html lang="<codigo_bcp47>" dir="ltr|rtl">`, metadados `<title>`/`description`/`og:*`/`twitter:*` localizados e links internos prefixados para o idioma ativo

#### Scenario: Paridade 1:1 de dicionários e ausência de chaves órfãs ou vazias
- **WHEN** a suíte de validação Vitest inspeciona os 9 dicionários em `src/i18n/*.json` e os marcadores `data-i18n*` das páginas HTML
- **THEN** existe correspondência exata 1:1 com `IDIOMAS_OFICIAIS_ARESTA` de `aresta_api`, todas as chaves presentes em `pt.json` existem preenchidas nos demais 8 idiomas, todos os placeholders coincidem e nenhuma chave declarada em HTML fica ausente ou sem uso

### Requirement: Seletor de Idioma Sem Bandeiras e Banner Discreto na Raiz
Todas as páginas públicas MUST exibir no cabeçalho um seletor acessível de idioma no formato sigla ISO + nome autônimo (sem bandeiras nacionais) preservando a rota atual, e a página inicial na raiz `/` MUST exibir um banner discreto opcional sugerindo o idioma do navegador quando for diferente de `pt-BR`, sem redirecionamento automático.

#### Scenario: Troca manual de idioma preservando rota atual
- **WHEN** um visitante em `/editor` ou `/en/termos-de-uso` abre o seletor de idioma no cabeçalho e seleciona `JA · 日本語`
- **THEN** o navegador navega diretamente para `/ja/editor` ou `/ja/termos-de-uso` por meio de link HTML real com `hreflang="ja"` e `lang="ja"`, funcionando mesmo sem JavaScript

#### Scenario: Sugestão discreta na raiz sem redirecionar crawlers ou usuários à força
- **WHEN** um visitante com navegador em `en-US` acessa `https://arestaclimb.com/` sem ter dispensado o aviso previamente
- **THEN** a página permanece em `pt-BR` (HTTP 200 sem redirect), exibe o banner discreto sugerindo `/en/` e permite dispensá-lo persistindo a escolha em `localStorage`

### Requirement: Suporte Completo a Árabe RTL com Fonte Self-Hosted e CSP Estrita
As páginas geradas em `/ar/` MUST declarar `<html lang="ar" dir="rtl">`, carregar a fonte `NotoSansArabic` localmente sob `font-src 'self'` (sem requisições a terceiros), aplicar propriedades CSS lógicas e manter `letter-spacing: 0` em textos árabes sem adicionar scripts inline que violem a política CSP.

#### Scenario: Renderização RTL em Árabe sem violação de CSP nem quebra de ligaduras
- **WHEN** uma página sob `/ar/` é servida com os cabeçalhos reais de `public/_headers`
- **THEN** o documento apresenta `lang="ar"` e `dir="rtl"`, carrega `NotoSansArabic` a partir de `/fonts/`, não dispara violações de CSP nem erros de console e mantém acessibilidade sem violações críticas ou sérias no `axe-core`

### Requirement: Reescrita Web Build-Time da Âncora Legal Sem Alterar Markdown dos Apps
Ao pré-renderizar páginas de Termos de Uso localizadas (`/<lang>/termos-de-uso` e `/<lang>/termos-de-uso-fixalog`), o plugin SSG MUST reescrever `href="#privacy-policy"` no HTML compilado para a rota web localizada da respectiva Política de Privacidade, preservando os arquivos `.md` originais intactos para os aplicativos móveis.

#### Scenario: Link da Política de Privacidade navegável na web traduzida
- **WHEN** `vite build` pré-renderiza `/en/termos-de-uso` e `/ar/termos-de-uso-fixalog`
- **THEN** o HTML compilado aponta respectivamente para `/en/politica-de-privacidade` e `/ar/politica-de-privacidade-fixalog`, enquanto `public/docs/en/termos-de-uso.md` e `public/docs/ar/termos-de-uso-fixalog.md` mantêm inalterada a âncora literal `(#privacy-policy)`
