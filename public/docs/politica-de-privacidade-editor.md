# Política de Privacidade do Editor Aresta Climb

**Última atualização:** 28 de Dezembro de 2026

O **Editor Aresta Climb** é um aplicativo de código aberto voltado para a
criação, edição e contribuição colaborativa de croquis de escalada e dados
geográficos. A sua privacidade e a transparência no tratamento das suas
informações são prioridades para nós.

Esta política descreve de forma clara como os seus dados são coletados,
utilizados, armazenados e protegidos durante o uso do Editor.

---

## 1. Informações Coletadas, Perfil Público Unificado e Finalidade

O Editor Aresta Climb coleta apenas os dados estritamente necessários para
viabilizar a autenticação sem senha do colaborador, a sincronização do perfil
público unificado no ecossistema Aresta, a atribuição de autoria e o envio
silencioso de relatórios técnicos de falhas (_crash reporting_).

### a) Acesso Sem Senha e Perfil Público Unificado

Ao entrar na sua conta (por código numérico temporário enviado por e-mail ou
pela sua conta do **GitHub**) e enviar contribuições de croquis, o sistema
trata os seguintes dados:

- **Endereço de e-mail:** Utilizado para acesso sem senha e para registrar sua
  autoria nas contribuições enviadas ao repositório público de croquis.
- **Identificador Público:** Um código aleatório gerado automaticamente para
  identificar suas contribuições públicas sem expor os dados internos da sua
  conta.
- **Nome de Exibição:** Nome ou apelido livre definido por você ao completar
  ou editar seu perfil, compartilhado entre o **Editor Aresta Climb**, o app
  **Aresta Climb** e o **Fixalog** e visível para outros usuários nas suas
  colaborações.
- **Clube ou Associação (opcional):** Federação, associação de acesso ou clube
  de escalada informado opcionalmente no seu perfil.
- **Foto de Perfil (opcional):** Quando enviada por você (ou confirmada a
  partir da sua conta GitHub), a imagem é redimensionada e otimizada para
  exibição junto às suas contribuições públicas no ecossistema, com medidas
  para impedir sua indexação por mecanismos de busca. Você pode remover sua
  foto e voltar ao avatar padrão do Aresta a qualquer momento, apagando a
  imagem enviada dos nossos servidores.
- **Idioma Preferido:** O idioma escolhido por você nos aplicativos do
  ecossistema é salvo no seu perfil para que comunicações da conta (como o
  e-mail de confirmação de exclusão concluída) sejam enviadas no seu idioma.

**Finalidade do tratamento:**

1. **Autenticação e Perfil Unificado:** Permitir acesso seguro aos serviços de
   submissão e prévia remota mantendo o mesmo perfil público em todo o
   ecossistema Aresta.
2. **Atribuição de Autoria e Histórico:** Atribuir corretamente os créditos das
   alterações realizadas em croquis enviadas ao repositório público do projeto
   (sob a licença aberta ODbL 1.0).
3. **Segurança e Controle de Acesso:** Garantir que apenas você possa atualizar
   suas próprias sugestões em aberto e os dados do seu perfil.

### b) Sessão e Credenciais Locais

- **Armazenamento Seguro Local:** As credenciais temporárias de sessão são
  armazenadas de forma criptografada no cofre seguro do próprio sistema
  operacional (Windows, macOS ou Linux).
- O aplicativo nunca solicita nem armazena senhas.

---

## 2. Compartilhamento e Serviços de Terceiros

O Aresta Climb **não vende, não aluga e não compartilha** seus dados pessoais
com terceiros para fins publicitários ou comerciais.

As únicas comunicações realizadas pelo aplicativo ocorrem com serviços de
infraestrutura estritamente necessários:

- **Infraestrutura em Nuvem e Distribuição de Arquivos:** Utilizamos serviços
  de infraestrutura em nuvem para distribuir croquis, armazenar fotos de perfil
  e intermediar prévias em tempo real e o envio seguro de contribuições. Você
  pode consultar as políticas de privacidade dos provedores utilizados:
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) e
  [Supabase](https://supabase.com/privacy).
- **GitHub:** Utilizado para hospedagem do repositório público de dados e
  registro das contribuições comunitárias de croquis. Consulte a
  [Declaração de Privacidade do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement).
- **Monitoramento de Estabilidade:** Utilizado para recepção e agregação
  automática de relatórios de erros não tratados e exceções críticas. Consulte
  a [Política de Privacidade do Sentry](https://sentry.io/privacy/).
- **Comunicações Transacionais da Conta:** Utilizado exclusivamente para o
  envio pontual de e-mails da conta, como a confirmação da conclusão definitiva
  da exclusão. Consulte a
  [Política de Privacidade do Resend](https://resend.com/legal/privacy-policy).
- **Cópias de Segurança Criptografadas:** Armazenamos cópias de segurança
  automáticas e criptografadas para proteção contra falhas técnicas utilizando
  o [Google Drive](https://policies.google.com/privacy).
- **Comunicação Local (Rede Wi-Fi):** O aplicativo permite sincronização direta
  com o app móvel Aresta Climb na sua rede local privada, sem trânsito por
  servidores externos.

---

## 3. Telemetria Silenciosa, Diagnóstico de Falhas e Sanitização Universal

Para garantir a estabilidade contínua do Editor Aresta Climb, o aplicativo conta
com telemetria automática de falhas integrada ao Sentry:

1. **Relatórios Automáticos de Falha (_Crash Reports_):** Quando ocorre uma
   exceção inesperada ou encerramento anômalo do aplicativo, um relatório
   técnico de diagnóstico é compilado e transmitido aos desenvolvedores.
2. **Sanitização Universal de Caminhos Locais:** Todos os relatórios passam por
   um filtro de higienização estrita antes do envio: qualquer caminho de arquivo
   absoluto do sistema operacional que contenha pastas pessoais ou nomes de
   usuário é automaticamente ofuscado e substituído por variáveis genéricas
   (como `%appdata%`, `%localappdata%`, `%userprofile%` ou `%temp%`).
3. **Diário de Comandos e Anonimização de Mídias:** Todas as fotos, mapas e
   arquivos binários incluídos no histórico de diagnóstico de falhas são
   previamente convertidos em imagens sólidas de mesmas dimensões, sem o
   conteúdo visual real do usuário, garantindo proteção integral das fotos em
   rascunho.
4. **Sem Rastreamento Comercial:** O Editor **não** possui rastreadores de
   publicidade, não traça perfis comportamentais e não monetiza qualquer
   informação do usuário.

---

## 4. Comunicação com Dispositivos e Prévia em Tempo Real

O Editor possui a funcionalidade de conectar o aplicativo móvel do Aresta Climb
no seu celular para prévia interativa e _Live Reload_ dos croquis em edição:

- **Rede Local (Wi-Fi)**: Comunicação direta ponto-a-ponto entre o seu
  computador e o celular sem passar pela internet.
- **Nuvem (Retransmissor `previa.arestaclimb.com`)**:
  - Disponível para usuários autenticados no Aresta Editor.
  - Os arquivos do croqui trafegam em fluxo (_streaming_ efêmero em memória)
    diretamente entre o computador e o celular conectado, sem persistência de
    conteúdo nos servidores da nuvem.
  - Registros técnicos da sessão (identificador do usuário, IP público de
    conexão, IP local informado e horários de início/término) são mantidos no
    banco de dados exclusivamente para segurança da infraestrutura, diagnóstico
    e auditoria de tráfego, sendo **excluídos automaticamente após 90 dias**.

---

## 5. Retenção, Edição de Perfil e Exclusão de Dados (LGPD)

- Você pode editar a qualquer momento seu nome de exibição, clube ou associação,
  idioma preferido e foto de perfil (incluindo voltar ao avatar padrão do
  Aresta, o que remove sua foto personalizada dos nossos servidores), bem como
  desconectar sua conta para apagar imediatamente sua sessão local preservando
  seus arquivos locais de edição no computador.
- Você pode solicitar a exclusão da sua conta compartilhada Aresta diretamente
  pelo aplicativo **Aresta Climb** ou pelo e-mail **contato@arestaclimb.com**,
  seguindo um período de carência reversível de **7 dias**: ao entrar novamente
  na conta no Editor durante esse prazo, o acesso autenticado fica retido em uma
  tela dedicada na qual você pode confirmar o cancelamento da exclusão ou sair
  da conta sem perder os arquivos locais no computador. Passados os 7 dias sem
  cancelamento, removemos definitivamente suas credenciais de acesso, os dados
  do seu perfil (nome, clube, idioma preferido e foto de perfil) e enviamos um
  único e-mail de confirmação no idioma escolhido, sem guardar o endereço após
  o envio.
- **Cópias de Segurança Criptografadas:** Para proteger os dados contra falhas
  técnicas ou perda acidental, mantemos cópias de segurança automáticas e
  criptografadas com retenção máxima de até **30 dias**. Após a exclusão
  definitiva da sua conta (concluída depois dos 7 dias de carência), eventuais
  cópias de segurança anteriores são eliminadas automaticamente ao término
  desse ciclo de até 30 dias.
- Permanecem fora da exclusão da conta apenas as colaborações públicas já
  registradas no GitHub — especificamente Pull Requests de croquis integrados
  ao acervo público aberto do projeto sob a licença **ODbL 1.0**, contribuições
  de código-fonte sob a licença **MPL 2.0** e **issues públicas de feedback**.

---

## 6. Código Aberto e Transparência

Por se tratar de um projeto de código aberto, todo o funcionamento do
aplicativo, a lógica de rede e os protocolos de autenticação podem ser auditados
publicamente no repositório oficial do projeto no GitHub.

---

## 7. Contato

Se você tiver dúvidas sobre esta Política de Privacidade ou quiser exercer seus
direitos previstos na LGPD, entre em contato conosco em
**contato@arestaclimb.com**.
