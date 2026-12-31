## MODIFIED Requirements

### Requirement: Geração Automatizada de Sitemap XML
O sistema DEVE (SHALL) gerar automaticamente `sitemap.xml` (Sitemap 0.9 com `xmlns:xhtml="http://www.w3.org/1999/xhtml"`) contendo todas as páginas públicas indexáveis nos 9 idiomas oficiais (`pt-BR` na raiz e `/<lang>/` nos demais, com `/editor/beta/` normalizado com barra final), com `<xhtml:link rel="alternate" hreflang="...">` e `x-default` apontando para `pt-BR`, excluindo páginas com `noindex`.

#### Scenario: Emissão do sitemap.xml com todas as páginas públicas indexáveis
- **WHEN** o processo de empacotamento de produção (`build`) ou requisição a `/sitemap.xml` em desenvolvimento/preview é executado
- **THEN** o sistema gera um documento XML válido contendo exatamente as 108 URLs canônicas (12 rotas públicas indexáveis — `/`, `/app`, `/editor`, `/editor/beta/`, `/contato`, `/contribuir`, `/termos-de-uso`, `/politica-de-privacidade`, `/politica-de-privacidade-editor`, `/privacidade-contribuidores`, `/termos-de-uso-fixalog` e `/politica-de-privacidade-fixalog` — multiplicadas pelos 9 idiomas), cada uma acompanhada dos 9 `<xhtml:link rel="alternate" hreflang="...">` e de `hreflang="x-default"` apontando para a URL `pt-BR` sem prefixo

#### Scenario: Exclusão automática de páginas marcadas com noindex do sitemap
- **WHEN** uma página HTML da configuração MPA (na raiz ou localizada) possui a meta tag `<meta name="robots" content="noindex...">` (como `404.html`, `download.html`, `comunidade.html` e `editor/beta/certificado-instalado/index.html`)
- **THEN** nenhuma versão dessa rota é incluída no `sitemap.xml` gerado

### Requirement: Padronização de Tags Canônicas e Open Graph em Páginas Indexáveis
Todas as páginas públicas indexáveis nos 9 idiomas DEVEM (MUST) declarar `<link rel="canonical">` para a própria URL limpa sob `https://arestaclimb.com`, links `<link rel="alternate" hreflang="...">` para os 9 idiomas + `x-default` (`pt-BR`) e Open Graph com `og:locale` correspondente ao idioma ativo.

#### Scenario: Presença de tag canônica em todas as páginas indexáveis
- **WHEN** um rastreador de busca ou navegador inspeciona o `<head>` de qualquer uma das 12 páginas públicas indexáveis na raiz `pt-BR` ou em qualquer um dos 8 prefixos `/<lang>/`
- **THEN** existe um elemento `<link rel="canonical" href="https://arestaclimb.com/...">` correspondente à rota limpa da página no respectivo idioma
- **AND** existem os 9 links `<link rel="alternate" hreflang="...">` com `x-default` apontando para `pt-BR` e as tags Open Graph (`og:title`, `og:description`, `og:url`, `og:image`, `og:locale`) padronizadas
