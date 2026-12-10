# Política de Privacidade - Aresta Climb

O aplicativo **Aresta Climb** foi construído como um aplicativo Gratuito. Este
SERVIÇO é fornecido sem custos e destina-se a ser utilizado no estado em que se
encontra.

Esta página é usada para informar os visitantes sobre nossas políticas relativas
à coleta, uso e divulgação de Informações Pessoais, caso alguém decida usar o
nosso Serviço.

Se você optar por usar nosso Serviço, você concorda com a coleta e o uso de
informações em relação a esta política. As Informações Pessoais que
eventualmente coletamos são usadas para fornecer e melhorar o Serviço. Não
usaremos ou compartilharemos suas informações com ninguém, exceto conforme
descrito nesta Política de Privacidade.

## Coleta e Uso de Informações

O Aresta Climb foi projetado para funcionar primordialmente de forma
**offline**. Você pode consultar croquis e registrar sua caderneta local sem
criar conta. Caso opte por vincular uma conta para sincronização e interações
comunitárias, coletamos apenas os dados descritos abaixo:

- **Coleta de Dados, Analytics e Publicidade:** O aplicativo coleta dados de
  interação e métricas de uso de forma **totalmente anônima**. Esses dados são
  utilizados para entendermos como o app é utilizado, permitindo a sua melhoria
  contínua, e também podem ser utilizados ou compartilhados com parceiros para
  fins de **publicidade** (como otimizar campanhas, exibir anúncios relevantes
  ou analisar engajamento). Isso pode incluir informações sobre telas acessadas
  e cliques na interface. **Nenhum desses dados é vinculado à sua identidade**:
  não associamos métricas analíticas ao seu nome ou e-mail. Além disso, o seu
  endereço de IP é registrado temporariamente pelos servidores (padrão de
  funcionamento da internet) e pode ser utilizado pelas ferramentas de analytics
  para estimar a sua localização aproximada (como país e cidade), sem acessar o
  GPS do seu dispositivo e sem qualquer vínculo com sua identidade.

## Conta Opcional Sem Senha, Perfil Público Unificado e Caderneta Pessoal

Quando o recurso de perfil e sincronização está ativo e você decide entrar na
sua conta:

- **Autenticação Estritamente Sem Senha:** O acesso ocorre via login social
  nativo (**Google** ou **Apple**, no iOS) ou por código numérico descartável
  de **6 a 8 dígitos** enviado ao seu **endereço de e-mail** via **Supabase
  Auth**. O Aresta Climb nunca solicita, trafega ou armazena senhas.
- **Perfil Público Unificado (`public.perfis`):** A sua identidade esportiva é
  compartilhada entre os aplicativos do ecossistema (**Aresta Climb**,
  **Fixalog** e **Editor Aresta Climb**) e contém apenas os campos que você
  confirma explicitamente ao completar ou editar seu perfil:
  - **Identificador Público (`autor_id_publico`):** Um código aleatório de 14
    caracteres (NanoID) gerado exclusivamente para desacoplar o seu `UUID`
    privado de autenticação e o seu e-mail das suas contribuições públicas.
  - **Nome Público de Exibição (`autor_nome_publico`):** Nome ou apelido
    escolhido livremente por você (visível para outros usuários em votos de
    grau, comentários de beta, alertas de segurança e colaborações em croquis).
  - **Clube ou Associação (`clube_associacao`, opcional):** Federação,
    associação de acesso ou clube de escalada informado opcionalmente por você.
  - **Foto de Perfil (`avatar_url`, opcional):** Quando você envia uma foto
    (ou confirma a foto sugerida pelo provedor social), a imagem é recortada e
    convertida para formato WebP (`512x512` pixels, até `512 KB`) e armazenada
    no **Cloudflare R2** em
    `https://serving.arestaclimb.com/perfil/{autor_id_publico}/avatar.webp`.
    Embora acessível por link direto onde suas contribuições públicas são
    exibidas, a pasta `/perfil/` possui bloqueio explícito para robôs de busca
    (`Disallow: /perfil/` em `robots.txt` e diretivas `noindex`/`noimageindex`).
    Você pode optar a qualquer momento pelo avatar padrão do Aresta, removendo
    sua foto personalizada do armazenamento remoto.
- **Caderneta Esportiva Privada (`cadenas`):** Seus registros pessoais de
  ascensões, tentativas e notas técnicas privadas permanecem protegidos por
  controle estrito de acesso por linha (_Row Level Security_ no Supabase),
  sendo visíveis exclusivamente para você.

## Log Data e Monitoramento de Falhas (Crashlytics e Sentry)

Queremos informar que, sempre que você usar nosso Serviço e em caso de erro ou
falha inesperada no aplicativo ou no portal web, coletamos dados técnicos de
diagnóstico (chamados de _Log Data_) por meio do **Firebase Crashlytics** e do
**Sentry**. Esses Dados de Registro incluem informações estritamente técnicas,
como pilhas de execução do erro (_stack traces_), trilhas contextuais de ações
anteriores à falha (_breadcrumbs_ de navegação e operação), modelo do
dispositivo, versão do sistema operacional, versão do aplicativo, data e hora do
evento e o endereço de Protocolo de Internet ("IP") temporário da conexão (usado
apenas no transporte da requisição, sem associação à sua identidade pessoal).

Quando o dispositivo está sem sinal na montanha, os relatórios de falha são
armazenados temporariamente em fila local no aparelho e transmitidos de forma
automática assim que a conectividade é restabelecida, com a finalidade exclusiva
de diagnosticar e corrigir bugs rapidamente.

## Envio de Feedbacks e Sugestões

O aplicativo disponibiliza um recurso integrado para que você possa enviar
relatos de problemas, correções em croquis e sugestões de melhoria.

Ao submeter um feedback:
- **Visibilidade Pública no GitHub:** O texto do relato descritivo e a captura de
  tela (com eventuais desenhos ou anotações feitos por você) serão publicados como
  uma issue pública no repositório comunitário de código aberto do projeto no
  GitHub, permitindo que mantenedores e colaboradores atuem sobre a solicitação.
  Recomendamos que você não insira dados pessoais ou sensíveis no texto do relato
  nem desenhe informações confidenciais sobre a captura de tela.
- **Diagnósticos Técnicos e Telemetria Restrita:** Metadados técnicos do
  dispositivo (como modelo do aparelho, versão do sistema operacional, resolução de
  tela e ip) são armazenados de forma restrita e segura em nosso banco de dados no
  Supabase, sendo acessíveis apenas aos mantenedores autorizados para fins exclusivos
  de diagnóstico e correção de bugs, sem qualquer divulgação pública.

## Serviços de Terceiros

O aplicativo utiliza serviços de terceiros para infraestrutura, autenticação
opcional e diagnóstico anônimo de estabilidade. Link para a política de
privacidade dos provedores utilizados pelo aplicativo:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)

## Links para Outros Sites

Este Serviço pode conter links para outros sites. Se você clicar em um link de
terceiros, será direcionado para esse site. Observe que esses sites externos não
são operados por nós. Portanto, aconselhamos fortemente que você analise a
Política de Privacidade desses sites. Não temos controle e não assumimos nenhuma
responsabilidade pelo conteúdo, políticas de privacidade ou práticas de sites ou
serviços de terceiros.

## Privacidade das Crianças

Esses Serviços não se dirigem a menores de 13 anos. Não coletamos
intencionalmente informações de identificação pessoal de crianças menores de 13
anos. No caso de descobrirmos que uma criança menor de 13 anos nos forneceu
informações pessoais, as excluiremos imediatamente de nossos servidores (caso
alguma informação tenha sido retida). Se você é pai ou responsável e sabe que
seu filho nos forneceu informações pessoais, entre em contato conosco para que
possamos tomar as ações necessárias.

## Alterações a Esta Política de Privacidade

Podemos atualizar nossa Política de Privacidade de tempos em tempos. Portanto,
aconselhamos que você revise esta página periodicamente para quaisquer
alterações. Iremos notificá-lo de quaisquer alterações postando a nova Política
de Privacidade nesta página.

## Retenção e Exclusão de Conta

Nós reteremos os dados coletados apenas pelo tempo necessário para cumprir os
propósitos para os quais foram coletados. Caso tenha vinculado uma conta, você
pode acionar a qualquer momento a opção **Excluir minha conta** diretamente no
aplicativo: essa ação apaga irreversivelmente sua mídia de perfil no Cloudflare
R2 (`perfil/{autor_id_publico}/*`), sua credencial em `auth.users`, seu registro
em `public.perfis` e sua caderneta privada em `public.cadenas`, mantendo
eventuais contribuições comunitárias anteriores desidentificadas sob a licença
aberta do acervo (ODbL 1.0). Os dados analíticos e relatórios técnicos de falhas
são retidos pelas ferramentas de diagnóstico (Firebase e Sentry) conforme seus
prazos padrão (90 dias a 14 meses) e excluídos após esse período.

## Seus Direitos (LGPD)

Em conformidade com a Lei Geral de Proteção de Dados (LGPD), você tem o direito
de:

- Solicitar a confirmação da existência de tratamento e acessar seus dados;
- Editar seu nome público, foto de perfil e clube/associação ou excluir
  permanentemente sua conta e avatares diretamente pela interface do aplicativo;
- Redefinir identificadores de publicidade nas configurações do sistema
  operacional e revogar o consentimento a qualquer momento.

## Contato

Se você tiver alguma dúvida, sugestão ou quiser exercer seus direitos sobre
nossa Política de Privacidade, não hesite em nos contatar enviando um e-mail
para: **contato@arestaclimb.com**.

## Vigência

Esta política entra em vigor a partir de 09 de Dezembro de 2026.
