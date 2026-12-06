# Spec Delta

## ADDED Requirements

### Requirement: Pré-renderização Estática de Documentos Markdown no Build
O processo de build do portal MPA DEVE (SHALL) pré-renderizar em HTML estático o conteúdo dos arquivos `public/docs/*.md` dentro do contêiner `#markdown-container` de todas as páginas que declaram `data-doc`, evitando HTML inicial vazio com texto de carregamento e dispensando requisição `fetch` redundante no navegador quando já pré-renderizado.

#### Scenario: Injeção do conteúdo Markdown renderizado no HTML de produção
- **WHEN** o build de produção (`vite build`) processa páginas com `data-doc="/docs/<arquivo>.md"` (como `contato.html`, `termos-de-uso.html` e políticas de privacidade)
- **THEN** o HTML gerado contém os títulos, parágrafos e links do documento já convertidos dentro de `#markdown-container` sem o placeholder `"Carregando documento..."`

## MODIFIED Requirements

### Requirement: Geração Automatizada de Sitemap XML
O sistema DEVE (SHALL) gerar automaticamente o arquivo `sitemap.xml` no protocolo Sitemap 0.9 a partir das entradas HTML configuradas no projeto MPA, incluindo todas as páginas públicas indexáveis (com `/editor/beta/` normalizado com barra final para coincidir com a rota servida sem redirect `308`) e excluindo páginas que contenham diretiva `noindex`.

#### Scenario: Emissão do sitemap.xml com todas as páginas públicas indexáveis
- **WHEN** o processo de empacotamento de produção (`build`) ou requisição a `/sitemap.xml` em desenvolvimento/preview é executado
- **THEN** o sistema gera um documento XML válido contendo exatamente as URLs canônicas de `/`, `/app`, `/editor`, `/editor/beta/`, `/contato`, `/termos-de-uso`, `/politica-de-privacidade`, `/politica-de-privacidade-editor`, `/privacidade-contribuidores`, `/termos-de-uso-fixalog` e `/politica-de-privacidade-fixalog`

#### Scenario: Exclusão automática de páginas marcadas com noindex do sitemap
- **WHEN** uma página HTML da configuração MPA possui a meta tag `<meta name="robots" content="noindex...">` (como `404.html`, `download.html`, `comunidade.html` e `editor/beta/certificado-instalado/index.html`)
- **THEN** a respectiva URL NÃO é incluída no `sitemap.xml` gerado
