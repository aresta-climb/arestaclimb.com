# Design

## Context

Ver `proposal.md` para motivação. O portal `arestaclimb.com` é servido via Cloudflare Pages usando `public/_headers` para cabeçalhos HTTP e `marked` v18 para renderizar `public/docs/**/*.md` tanto no SSG (build Vite) quanto no cliente (quando não pré-renderizado). A auditoria prévia confirmou 0 tags HTML cruas em todos os `.md` de `public/docs/` e apenas 3 scripts inline distintos nas 16 páginas HTML.

## Goals / Non-Goals

**Goals:**
- Blindar cabeçalhos HTTP na borda Cloudflare Pages com CSP sem `'unsafe-inline'`/`'unsafe-eval'` em `script-src`, liberando os 3 scripts inline via hash `'sha256-...'`.
- Centralizar a renderização segura de Markdown em um módulo dedicado (`src/sanitizadorMarkdown.js`) reutilizado por cliente e plugin SSG.
- Garantir cobertura de 100% (linhas, branches, funções, statements) e espelhamento 1:1 para todos os módulos novos, com zero mocks (`vi.mock`/`vi.spyOn`).
- Adicionar `dependabot.yml` e `npm audit --audit-level=high` no CI.
- Eliminar avisos `Not implemented: navigation to another Document` no Vitest/jsdom.

**Non-Goals:**
- Validação de `dist/` e testes E2E em navegador real Playwright (cobertos no PR 2 — `validacao-dist-e-smoke-playwright-web`).
- Remoção de atributos `style="..."` inline nas páginas HTML (mantemos `style-src 'self' 'unsafe-inline'` nesta etapa para evitar regressão visual).

## Decisions

1. **Sanitização no Renderer da `marked` (`src/sanitizadorMarkdown.js`) em vez de dependência pesada como DOMPurify/jsdom em runtime**:
   - `marked` v18 suporta `renderer` customizado por instância (`new Marked({ renderer })`) que funciona identicamente em Node (Vite SSG) e no navegador (client-side), sem adicionar zero-byte de DOMPurify/JSDOM ao bundle final.
   - `html({ text })` escapa o texto cru com `escaparHtml`; `link` e `image` validam esquemas permitidos (`https:`, `http:`, `mailto:`, caminhos relativos `/`, `#`, `./`, `../`), neutralizando `javascript:`, `vbscript:` e `data:`.
2. **Hashes SHA-256 dos 3 scripts inline na CSP + validação automática de paridade**:
   - Manter o bootstrap inline de tema evita FOUC sem custo de RTT extra.
   - O módulo `src/validadorSegurancaWeb.js` calcula o SHA-256 real de todos os `<script>` inline de todas as páginas HTML e exige correspondência exata com `script-src` em `public/_headers`. Se alguém editar um script inline sem atualizar a CSP, o teste falha imediatamente no PR.
3. **Limpeza de avisos de navegação do `jsdom`**:
   - Em `src/analiticosUmami.test.js`, prevenir a ação padrão (`evento.preventDefault()`) no container raiz dos cliques simulados em `<a>` impede o `jsdom` de tentar navegar para outro documento mantendo intacto o bubbling e a captura de eventos do Umami.
   - Em `src/certificadoInstalado.js` / `src/certificadoInstalado.test.js`, condicionar o auto-bootstrap do módulo à presença de `#loading-state` no DOM (o único elemento da página real `certificado-instalado/index.html`) e injetar `NavegacaoFake` nos testes evita disparo de `window.location.replace` contra o `jsdom` padrão.

## Risks / Trade-offs

- [Edição futura em um script inline quebra CSP se o hash não for atualizado] → Mitigado pelo teste automático em `validadorSegurancaWeb.test.js`, que falha o CI antes do merge apontando o hash exato esperado.
- [Cloudflare Web Analytics ou script externo novo bloqueado pela CSP] → Mitigado pelos testes Playwright com CSP real no PR 2 e pela regra clara de explicitar origens em `public/_headers`.
