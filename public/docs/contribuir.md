# Como Contribuir com o Aresta Climb

O **Aresta Climb** é um ecossistema de código aberto construído por e para escaladores. Nosso objetivo é preservar a memória das montanhas, valorizar o trabalho de conquistadores e associações locais e garantir que croquis confiáveis cheguem ao pé da via **100% offline**.

Você pode contribuir de três formas complementares — **mesmo sem escrever uma única linha de código**.

---

## 1. Mapear Picos, Setores e Corrigir Vias (Sem Programar)

Se você frequenta a rocha, conquistou vias ou percebeu uma graduação, proteção ou acesso desatualizado:

- **Pelo Aresta Editor (Desktop):** baixe gratuitamente o [Aresta Editor para Windows, macOS ou Linux](/editor), desenhe traçados vetoriais sobre fotos, ajuste informações técnicas e clique em enviar — o aplicativo cria a sugestão de revisão automaticamente para você.
- **Pelo Aplicativo Móvel:** toque no botão de feedback na própria tela da via ou do setor para relatar correções ou alertas de segurança em campo.
- **Autonomia para Autores e Conquistadores:** se você é autor de um croqui ou conquistador local, veja o [Guia para Autores no `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) para aprovar ou revisar diretamente sugestões nos seus setores.

---

## 2. Sugerir Ideias e Propor Novas Funcionalidades (PMAs)

Para evitar retrabalho e garantir que toda evolução do ecossistema seja pensada em conjunto antes de ser codificada, adotamos as **Propostas de Melhoria do Aresta (PMAs)**.

### Passo A — Ideia ainda aberta? Comece no GitHub Discussions
Tem uma dor real em campo ou uma ideia inicial que ainda quer amadurecer com a comunidade?
- Abra um tópico livre em **[GitHub Discussions da Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (categoria **Ideias**). Não é preciso conhecer código nem arquitetura.

### Passo B — Propor uma melhoria estruturada (`PMA-NNNN`)
Toda funcionalidade nova ou mudança em contratos compartilhados nasce como um documento no diretório **[`pmas/` do repositório `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, seguindo o modelo **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** dividido em **duas camadas** (acompanhado do **Anexo Técnico obrigatório** em `pmas/anexos/PMA-NNNN-anexo-tecnico.md` para propostas técnicas completas):

1. **Camada 1 — Visão de Produto e Experiência (Leitura e escrita universal):**
   Explica em linguagem simples o resumo da ideia, o problema resolvido, como funciona na prática (incluindo o comportamento sem internet) e o que fica **fora de escopo**.
   > **Qualquer pessoa pode abrir uma PMA preenchendo apenas a Camada 1!** Basta adicionar `- **Status**: Rascunho` no cabeçalho e parar exatamente na linha de corte do documento (dispensando a Camada 2 e o Anexo Técnico) — os mantenedores ajudam a desenhar a parte técnica durante a revisão do Pull Request.
2. **Camada 2 — Engenharia em Linguagem Clara + Anexo Técnico Obrigatório:**
   Conta de forma leve e narrativa como a solução funciona por baixo dos panos (citando tecnologias e decisões, sem sopa de nomes de arquivo ou rotas), registra alternativas descartadas e riscos e fecha com o mapa de repositórios e contratos — enquanto os detalhes técnicos de baixo nível (campos `.proto`, SQL/RLS, rotas, arquivos e estratégia de testes) ficam concentrados no Anexo Técnico obrigatório (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, seguindo **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Sem campo `Status` redundante:** enquanto a PMA está em Pull Request aberto ela é um rascunho em revisão; assim que é integrada na branch `main` de `aresta_api`, está oficialmente aprovada. Só incluímos `- **Status**:` em exceções (`Rascunho` só até a Camada 1, `Rejeitada` quando desistimos da proposta ou `Substituída por PMA-NNNN`).

**Como numerar sua PMA sem conflito:**
- Enquanto escreve o rascunho na sua branch, chame os arquivos de `pmas/PMA-0000-nome-curto.md` e `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Ao abrir o Pull Request em `aresta-climb/aresta_api`, use os 4 dígitos do próprio número do seu PR (por exemplo, se o GitHub criar o PR `#72`, renomeie para `PMA-0072-nome-curto.md` e `anexos/PMA-0072-anexo-tecnico.md`).
- **Usa agentes de IA (Antigravity, Claude Code, Cursor)?** Nossos repositórios já trazem as skills prontas: rode `/explorar-pma` para investigar a ideia cruzando todos os repositórios, `/grill-me` para estressar casos de borda, `/propor-pma` para gerar e abrir o Pull Request no `aresta_api` e `/implementar-pma` depois da aprovação na `main`.

---

## 3. Contribuir com Código, Bugfixes e Engenharia

Nosso código-fonte é distribuído sob a licença **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** e os metadados estruturados de croquis e dados comunitários sob **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### Quando preciso de uma PMA antes de programar?

| Natureza da Contribuição | Fluxo Exigido |
|---|---|
| **Funcionalidade nova, novo fluxo visual ou mudança de contrato** | **1.** PMA aprovada em `aresta_api/pmas/` → **2.** Especificação local no `openspec/` do repositório → **3.** Código com TDD + Pull Request |
| **Bugfix, crash do Sentry, otimização de performance ou refatoração interna** | **Via rápida direta:** TDD + Pull Request marcando *Dispensa PMA* na descrição (uso de OpenSpec técnico é opcional) |

### Padrões Técnicos Inegociáveis (`AGENTS.md`)

Antes de abrir um Pull Request de código em qualquer repositório (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` ou `arestaclimb.com`), leia o arquivo `AGENTS.md` na raiz do projeto:

1. **Tudo em Português Brasileiro:** documentação, comentários, nomes de classes, funções, variáveis e mensagens de commit.
2. **TDD (*Red-Green-Refactor*) e 100% de Cobertura 1:1:** escreva o teste falhando antes da implementação; todo arquivo de produção possui seu arquivo de teste espelhado exercitando comportamentos públicos reais (sem mocks para código interno).
3. **Zero Dados Simulados em Produção:** é proibido incluir placeholders inventados ou estimativas fabricadas no código de produção; exiba estados reais de indisponibilidade quando não houver medição.
4. **Tudo via Pull Request + Assinatura DCO (`-s`) + Cabeçalho SPDX:** não fazemos pushes diretos na branch `main`. Assine todos os commits com `git commit -s -m "..."` (Developer Certificate of Origin v1.1) e mantenha o cabeçalho SPDX `MPL-2.0` nos arquivos de código.

---

## Dados Abertos e Licenciamento

O ecossistema Aresta Climb separa expressamente as licenças de código, dados comunitários abertos e camadas meteorológicas de terceiros (veja o documento público oficial em **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** e o **[Resumo de Licenças e Direitos Autorais no `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**):

- **Código-fonte:** licenciado sob **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Metadados estruturados de croquis (`aresta_db`) e Dados Comunitários Dinâmicos (`dinamico.arestaclimb.com`):** licenciados sob **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Onde consumir dados comunitários abertos por pico:** os votos de grau, comentários de beta e alertas ativos de segurança de cada pico são publicados periodicamente em formato binário compacto (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) e em **espelho legível 1:1 em YAML** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Atribuição requerida:** *"Contém dados comunitários do Aresta Climb (arestaclimb.com), disponibilizados sob licença ODbL 1.0."*
  - **Nota de privacidade:** os pacotes comunitários refletem o estado público vigente e não são exportados para o histórico Git do `aresta_db`; contribuições de contas com exclusão de conta agendada ou concluída são removidas nas republicações periódicas.
- **Dados Meteorológicos e Índice Dinâmico Global (`v1/picos/{pico_id}/previsao.*` e `v1/indice.*`):** **não** são cobertos por ODbL 1.0. Seguem integralmente as licenças e atribuições das fontes meteorológicas originais (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** e **Google DeepMind PARDIG**), conforme detalhado em **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Repositórios Principais no GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api):** Contratos canônicos (`proto`, `sql`, `openapi`), central de **PMAs (`pmas/`)** e **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app):** Aplicativo móvel Android e iOS em Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db):** Base aberta de croquis, compilador de pacotes e **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend):** Cloudflare Workers de borda e Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog):** Aplicativo de auditoria técnica e laudos periciais de proteções fixas.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com):** Portal institucional e documentação legal pública.
