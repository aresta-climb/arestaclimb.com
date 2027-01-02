# Spec Delta

## MODIFIED Requirements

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
