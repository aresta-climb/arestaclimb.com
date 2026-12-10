# Política de Privacidade do Editor Aresta Climb

**Última atualização:** 09 de Dezembro de 2026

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

### a) Autenticação Sem Senha e Perfil Público Unificado (`public.perfis`)

Ao entrar na sua conta (via código numérico descartável de **6 a 8 dígitos** por
e-mail ou via **GitHub OAuth** no Supabase Auth) e submeter contribuições de
croquis, o sistema trata os seguintes dados:

- **Endereço de e-mail:** Utilizado para autenticação sem senha e assinatura
  padrão de autoria em contribuições Git (_Signed-off-by_).
- **Identificador Público (`autor_id_publico`):** Um código aleatório de 14
  caracteres (NanoID) gerado automaticamente para representar sua autoria
  pública sem expor o seu `UUID` interno de autenticação.
- **Nome Público de Exibição (`autor_nome_publico`):** Nome ou apelido livre
  definido por você na conclusão ou edição de perfil (compartilhado entre o
  **Editor Aresta Climb**, o app **Aresta Climb** e o **Fixalog**, sendo visível
  para outros usuários nas suas colaborações).
- **Clube ou Associação (`clube_associacao`, opcional):** Federação, associação
  de acesso ou clube de escalada informado opcionalmente no seu perfil.
- **Foto de Perfil (`avatar_url`, opcional):** Quando enviada por você (ou
  confirmada a partir do GitHub OAuth), a imagem é recortada e convertida para
  formato WebP (`512x512` pixels, até `512 KB`) e armazenada no **Cloudflare
  R2** em `https://serving.arestaclimb.com/perfil/{autor_id_publico}/avatar.webp`,
  com bloqueio para indexação por robôs de busca (`Disallow: /perfil/` em
  `robots.txt` e cabeçalhos `noindex`/`noimageindex`). Você pode optar a
  qualquer momento pelo avatar padrão do Aresta, apagando a foto personalizada
  do R2.

**Finalidade do tratamento:**

1. **Autenticação e Perfil Unificado:** Permitir acesso seguro aos serviços de
   submissão e prévia remota mantendo o mesmo perfil público em todo o
   ecossistema Aresta.
2. **Atribuição de Autoria e Histórico:** Atribuir corretamente os créditos das
   alterações realizadas em croquis nos Pull Requests submetidos ao repositório
   público do projeto (sob licença aberta ODbL 1.0 / DCO _Signed-off-by_).
3. **Segurança e Controle de Acesso:** Garantir que apenas o autor autenticado
   possa atualizar a sua respectiva branch de sugestão ou sua própria mídia de
   perfil sob _Row Level Security_ (RLS).

### b) Credenciais e Tokens de Acesso

- **Armazenamento Seguro Local:** Tokens de sessão (JWT) e tokens de autorização
  do GitHub OAuth são armazenados com criptografia no cofre de credenciais do
  próprio sistema operacional (como o _Windows Credential Manager_, _macOS
  Keychain_ ou _Secret Service / Keyring_ no Linux).
- O aplicativo nunca solicita nem armazena senhas.

---

## 2. Compartilhamento e Serviços de Terceiros

O Aresta Climb **não vende, não aluga e não compartilha** seus dados pessoais
com terceiros para fins publicitários ou comerciais.

As únicas comunicações realizadas pelo aplicativo ocorrem com serviços de
infraestrutura estritamente necessários:

- **Cloudflare (Workers, CDN e R2):** Utilizado para distribuição de pacotes
  estáticos de croquis, armazenamento do avatar público de perfil
  (`serving.arestaclimb.com/perfil/...`), retransmissão efêmera de prévias e
  roteamento de APIs. Consulte a
  [Política de Privacidade da Cloudflare](https://www.cloudflare.com/privacypolicy/).
- **Supabase (Backend de Autenticação, Perfil RLS e Proxy):** Utilizado para
  autenticação sem senha (OTP de 6 a 8 dígitos e OAuth), guarda de
  `public.perfis` sob RLS e intermediação segura de Pull Requests. Consulte a
  [Política de Privacidade do Supabase](https://supabase.com/privacy).
- **GitHub:** Utilizado para hospedagem do repositório público de dados,
  sincronização de branches e abertura de Pull Requests com os dados de croquis.
- **Sentry (Monitoramento de Estabilidade e Telemetria de Falhas):** Utilizado
  para recepção e agregação automática de relatórios de erros não tratados e
  exceções críticas. Consulte a
  [Política de Privacidade do Sentry](https://sentry.io/privacy/).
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
   previamente convertidos em imagens sólidas dummy (WebP de dimensões idênticas
   sem o conteúdo visual real do usuário), garantindo proteção integral das
   fotos em rascunho.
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

- Você pode editar a qualquer momento seu nome público de exibição, clube ou
  associação e foto de perfil (incluindo voltar ao avatar padrão do Aresta, o
  que remove sua imagem do Cloudflare R2), bem como desconectar sua conta para
  apagar imediatamente os tokens locais do computador.
- Você pode solicitar a exclusão definitiva da sua conta Aresta (via opção
  in-app no ecossistema ou pelo canal de contato abaixo), removendo
  irreversivelmente `auth.users`, `public.perfis` e toda mídia sob
  `perfil/{autor_id_publico}/*` no Cloudflare R2.
- Como as sugestões de croquis aprovadas passam a compor a base de dados pública
  aberta do projeto (ODbL 1.0), o registro histórico de autoria nos commits e
  Pull Requests públicos do GitHub permanece associado à contribuição nos termos
  da licença aberta.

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
