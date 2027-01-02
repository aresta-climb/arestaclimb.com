# Telemetria Web Specification

## Purpose

Coletar métricas agregadas de audiência, canais de aquisição de tráfego, eventos de conversão de downloads e resoluções de deep links de forma estritamente anônima, sem cookies e em total conformidade com a LGPD.

## Requirements

### Requirement: Coleta Analítica Anônima e Cookieless
O ecossistema web DEVE (MUST) carregar o script de telemetria do Umami de forma assíncrona em todas as páginas públicas sem criar, armazenar ou ler cookies ou identificadores persistentes de terceiros no dispositivo do usuário.

#### Scenario: Carregamento assíncrono do script em páginas do site
- **QUANDO** um visitante acessa qualquer página do site (`/`, `/app`, `/editor`, etc.)
- **ENTÃO** o script de telemetria é carregado de forma assíncrona apontando para o endpoint próprio de coleta
- **E** nenhum cookie de rastreamento é criado no navegador

#### Scenario: Contabilização de visualização de página
- **QUANDO** uma página é completamente carregada no navegador
- **ENTÃO** uma requisição anônima de pageview é enviada ao servidor de analytics contendo a rota atual, o referrer e os parâmetros UTM presentes na URL

### Requirement: Rastreamento de Eventos de Conversão de Download
O sistema DEVE (MUST) registrar eventos analíticos customizados quando o usuário interagir com botões de download de aplicativos ou do editor.

#### Scenario: Clique em botão de download do aplicativo móvel
- **QUANDO** o usuário clica no link ou botão de download para iOS ou Android
- **ENTÃO** um evento analítico de download é disparado informando a plataforma de destino

#### Scenario: Clique em botão de download do Editor Desktop
- **QUANDO** o usuário clica em um link de download do instalador do Editor
- **ENTÃO** um evento analítico de download do editor é disparado identificando o sistema operacional selecionado (Windows, macOS ou Linux)

#### Scenario: Interação ou visualização do QR Code de download
- **QUANDO** o usuário visualiza ou aciona a exibição do QR Code na interface
- **ENTÃO** um evento analítico correspondente à interação com o QR Code é disparado

### Requirement: Telemetria de Resolução de Deep Links
As rotas de deep link destinadas ao aplicativo móvel no subdomínio `app.arestaclimb.com` DEVEM (MUST) emitir evento analítico registrando a rota do recurso acessado antes ou durante o redirecionamento para o app ou para a loja.

#### Scenario: Acesso a deep link de recurso da escalada
- **QUANDO** um usuário acessa uma URL de deep link (ex: `/via/:id`, `/setor/:id`, `/croqui/:id`)
- **ENTÃO** um evento analítico de tentativa de abertura de deep link é emitido contendo o tipo de recurso e identificador
- **E** o redirecionamento é disparado em seguida para o app móvel ou fallback da loja

### Requirement: Monitoramento de Exceções Client-Side na Mesma Origem
O ecossistema web DEVE (MUST) monitorar e reportar exceções JavaScript não tratadas (`error`) e rejeições de Promises (`unhandledrejection`) na mesma origem (`arestaclimb.com`), sem scripts de CDNs de terceiros no `<head>`, descartando falhas de rede offline e restringindo o envio automático com o DSN padrão aos ambientes `production` e `preview` fora do modo de testes.

#### Scenario: Captura e envio de exceção não tratada na mesma origem
- **WHEN** ocorre um erro de execução JavaScript não tratado ou uma Promise rejeitada em uma página em `production` ou `preview` fora do modo de testes com o navegador online
- **THEN** o sistema formata a exceção com sua pilha de chamadas (`stacktrace.frames`) e envia um envelope HTTP (`application/x-sentry-envelope`) diretamente para o endpoint de ingestão configurado
- **AND** nenhuma tag `<script>` apontando para CDNs externas de monitoramento (como `js.sentry-cdn.com`) é carregada nas páginas HTML

#### Scenario: Descarte de erros de rede quando o dispositivo está offline
- **WHEN** ocorre um erro de falha de requisição de rede (`Failed to fetch`, `NetworkError`, `Load failed`) enquanto o navegador está sem conectividade (`navigator.onLine === false`)
- **THEN** a exceção é silenciosamente descartada sem disparar envio de envelope para o servidor de monitoramento

#### Scenario: Silenciamento automático em testes automatizados e em desenvolvimento local sem DSN explícito
- **WHEN** uma exceção é capturada em execução de testes automatizados (`MODE === 'test'`) ou em ambiente `development` (`localhost`, `127.0.0.1`, `[::1]`, `*.local`) sem DSN explícito informado por opção ou variável de ambiente
- **THEN** o sistema não recorre ao DSN padrão de produção e retorna sem enviar qualquer requisição de rede ao Sentry

#### Scenario: Envio permitido por opt-in explícito de DSN em testes locais ou desenvolvimento
- **WHEN** um chamador informa explicitamente um DSN (via opção `dsn`, variável global `__ARESTA_SENTRY_DSN__` ou `VITE_SENTRY_DSN`) durante desenvolvimento local ou teste de integração contra servidor loopback
- **THEN** o sistema envia o envelope HTTP normalmente para o endpoint derivado do DSN informado

### Requirement: Vinculação Determinística de Source Maps via Debug IDs
O envelope de exceção enviado ao servidor de monitoramento DEVE (MUST) incluir os metadados de depuração (`debug_meta.images`) associando o caminho de cada arquivo JavaScript presente na pilha de chamadas ao seu respectivo identificador único de build (`debug_id`), permitindo a desminificação automática via Source Maps sem depender de SDK externo.

#### Scenario: Resolução de Debug ID para quadros da pilha de chamadas
- **WHEN** uma exceção é capturada em um bundle que possui identificadores de depuração injetados no escopo global (`_sentryDebugIds` ou `_debugIds`)
- **THEN** o sistema extrai o caminho de arquivo de cada entrada do registro global usando o mesmo analisador de pilha da exceção
- **AND** inclui no payload do evento a lista `debug_meta.images` com entradas `{ type: "sourcemap", code_file, debug_id }` correspondentes aos arquivos presentes em `stacktrace.frames`

#### Scenario: Envio normal quando não há Debug IDs no ambiente
- **WHEN** uma exceção elegível para envio (em `production`/`preview`, ou com DSN explícito em desenvolvimento) é capturada sem identificadores de depuração globais registrados
- **THEN** o envelope do evento é enviado normalmente com os quadros de pilha disponíveis e sem o campo `debug_meta`

### Requirement: Empacotamento com Injeção de Debug IDs e Validação de Source Maps no CI
O processo de build de produção DEVE (MUST) gerar Source Maps, injetar identificadores de depuração nos bundles JavaScript gerados e exigir a presença do token de autenticação de upload quando executado em ambiente de Integração Contínua (CI).

#### Scenario: Execução de build em ambiente de CI sem token configurado
- **QUANDO** o build de produção é iniciado com a variável `CI` ativa e sem a variável `SENTRY_AUTH_TOKEN` definida (fora do ambiente de testes)
- **ENTÃO** o processo falha imediatamente com erro explícito impedindo a publicação de artefatos minificados sem Source Maps vinculados

