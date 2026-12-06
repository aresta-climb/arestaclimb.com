# Spec Delta

## MODIFIED Requirements

### Requirement: Detecção de Sistema Operacional e Redirecionamento Client-Side
As rotas `/app`, `/download` e o domínio `app.arestaclimb.com` DEVEM (MUST) detectar o sistema operacional do usuário no navegador, registrar o evento de redirecionamento na telemetria analítica e redirecionar automaticamente dispositivos móveis humanos para o aplicativo nativo ou para as respectivas lojas de aplicativos, mantendo crawlers e robôs de busca na página `/app` sem redirecionamento automático.

#### Scenario: Acesso via dispositivo iOS (iPhone / iPad)
- **WHEN** um usuário humano em dispositivo iOS acessa a rota `/app`, `/download` ou `app.arestaclimb.com`
- **THEN** a aplicação emite o evento de telemetria correspondente e redireciona automaticamente para a URL configurada da Apple App Store ou deep link do app

#### Scenario: Acesso via dispositivo Android
- **WHEN** um usuário humano em dispositivo Android acessa a rota `/app`, `/download` ou `app.arestaclimb.com`
- **THEN** a aplicação emite o evento de telemetria correspondente e redireciona automaticamente para a URL configurada da Google Play Store ou deep link do app

#### Scenario: Acesso por crawler móvel de motor de busca
- **WHEN** um crawler ou robô de preview (como `Googlebot Smartphone` com `Android` no User-Agent, `bingbot` ou `WhatsApp`) acessa `/app`
- **THEN** o sistema não executa redirecionamento automático para a loja externa e preserva o conteúdo HTML da página `/app` para indexação
