# Política de Privacidade - Fixalog

O aplicativo **Fixalog** foi desenvolvido pelo ecossistema Aresta Climb como uma ferramenta técnica voltada à segurança, documentação e auditoria de proteções em vias de escalada.

Esta política descreve de forma clara e transparente quais permissões são utilizadas, como seus dados locais e seu perfil público unificado são tratados e como as informações são protegidas.

---

## 1. Princípio do Armazenamento Local e Soberania dos Dados (Offline-First)

O Fixalog foi construído para funcionar prioritariamente **offline**:
- Os rascunhos de vistorias, mídias capturadas em campo e a chave criptográfica privada de assinatura permanecem salvos localmente no seu dispositivo (incluindo o cofre seguro do sistema operacional).
- Nenhuma foto, vídeo ou coordenada geográfica de vias em rascunho é transmitida sem o seu comando explícito de sincronização, publicação ou exportação de laudo.

---

## 2. Conta Sem Senha, Perfil Unificado Aresta e Laudos na Nuvem

Para assinar digitalmente relatórios periciais com confirmação de identidade e sincronizar laudos em `fixalog.app`:

- **Acesso Sem Senha com Vínculo Criptográfico:** O login é realizado exclusivamente via **Google** ou **Apple** (sem senhas), vinculando a assinatura digital gerada no seu aparelho à sua identidade autenticada para garantir a autenticidade dos laudos.
- **Perfil Público Unificado:** O seu perfil é compartilhado entre o **Fixalog**, o **Aresta Climb** e o **Editor Aresta Climb**, contendo apenas as informações confirmadas por você ao criar ou editar sua conta:
  - **Identificador Público:** Código aleatório gerado automaticamente para identificar suas contribuições públicas sem expor os dados internos da sua conta.
  - **Nome de Exibição:** Nome ou apelido exibido nos seus relatórios técnicos assinados e nas demais ferramentas do ecossistema Aresta (visível para outros usuários).
  - **Clube ou Associação (opcional):** Federação, associação de escalada ou clube informado opcionalmente por você.
  - **Foto de Perfil (opcional):** Quando enviada (ou confirmada a partir da sua conta Google ou Apple), a imagem é redimensionada e otimizada para exibição no ecossistema, com medidas para impedir sua indexação por mecanismos de busca. Você pode remover sua foto e voltar ao avatar padrão do Aresta a qualquer momento, apagando a imagem enviada dos nossos servidores.
  - **Idioma Preferido:** O idioma escolhido por você no aplicativo é salvo no seu perfil para que comunicações da conta (como o e-mail de confirmação de exclusão concluída) sejam enviadas no seu idioma.
- **Publicação e Backup de Laudos (EPUB / PDF):** Quando você publica ou sincroniza um laudo técnico, o pacote assinado e seus dados de verificação de integridade são armazenados em nossos servidores em nuvem para consulta técnica e conferência pública de autenticidade, mantendo cópia de segurança criptografada contínua para proteção contra falhas técnicas.

---

## 3. Permissões de Dispositivo Solicitadas

Para viabilizar a auditoria técnica de vias, o Fixalog solicita as seguintes permissões do sistema operacional:

### A. Câmera e Galeria de Fotos
- **Finalidade:** Captura de fotos e vídeos detalhados das proteções fixas (grampos, chapeletas, paradas, tipo de aço e desgaste por corrosão), além da escolha opcional da sua foto de perfil.
- **Uso:** As mídias de vistoria são armazenadas localmente na sessão do laudo e embutidas nos pacotes técnicos assinados. A câmera nunca é acessada em segundo plano sem sua ação.

### B. Localização Precisa (GPS)
- **Finalidade:** Registro das coordenadas geográficas (latitude, longitude e altitude aproximada) no exato instante em que a evidência da proteção é registrada.
- **Uso:** Assegura que o laudo técnico comprove o local exato da intervenção na parede. O GPS só é ativado durante o registro ativo de evidências.

---

## 4. Criptografia e Custódia da Chave Privada

Os laudos técnicos gerados pelo Fixalog utilizam chaves criptográficas locais para assinatura digital. A chave privada permanece protegida exclusivamente no armazenamento seguro do seu celular e **jamais** é enviada para qualquer servidor externo.

---

## 5. Dados de Diagnóstico e Monitoramento de Falhas (Crashlytics e Sentry)

Para garantir a estabilidade contínua do aplicativo, do processamento de mídias e da montagem de relatórios técnicos (EPUB 3 e PDF), o Fixalog coleta relatórios técnicos anônimos de falhas e exceções não tratadas por meio do **Firebase Crashlytics** e do **Sentry**.

- **Dados incluídos no diagnóstico:** Pilhas de chamadas do erro (_stack traces_), trilhas contextuais de eventos técnicos (_breadcrumbs_), modelo do aparelho, versão do sistema operacional e versão do aplicativo.
- **Fila Offline:** Caso uma falha ocorra em ambiente de montanha sem conectividade, o relatório técnico é retido localmente e enviado quando a conexão for restabelecida.
- **Proteção de Dados Locais:** Nenhuma foto de proteção em rascunho, coordenada privada não publicada ou chave criptográfica privada do mantenedor é incluída nos relatórios de erro enviados ao Crashlytics ou ao Sentry.

---

## 6. Serviços de Terceiros

O aplicativo utiliza os seguintes provedores de infraestrutura, autenticação e diagnóstico:

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (armazenamento de cópias de segurança criptografadas para proteção contra falhas técnicas)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (envio pontual de e-mails transacionais da conta, como a confirmação da exclusão concluída)

---

## 7. Seus Direitos e Exclusão de Dados (LGPD)

Em conformidade com a LGPD, você pode a qualquer momento:
- Editar seu nome de exibição, clube ou associação, idioma preferido e foto de perfil (ou voltar ao avatar padrão, removendo sua foto personalizada dos nossos servidores) diretamente no aplicativo;
- Desconectar sua sessão preservando os laudos salvos localmente no aparelho;
- Solicitar a exclusão da sua conta compartilhada do ecossistema Aresta pelo aplicativo **Aresta Climb** (ou pelo e-mail **contato@arestaclimb.com**), seguindo um período de carência reversível de **7 dias**: ao entrar novamente na conta no Fixalog durante esse prazo, o acesso autenticado fica retido em uma tela dedicada na qual você pode confirmar o cancelamento da exclusão ou sair da conta sem perder os laudos locais do aparelho. Após os 7 dias sem cancelamento, sua conta de acesso, perfil, idioma preferido e foto de perfil são removidos definitivamente e um único e-mail de confirmação é enviado no idioma escolhido, sem guardar o endereço após o envio; eventuais cópias de segurança criptografadas anteriores desses dados de conta são eliminadas automaticamente ao término do ciclo máximo de **30 dias**;
- Quanto aos laudos técnicos publicados, eles mantêm cópia de segurança criptografada contínua e, caso sejam removidos do serviço, são eliminados definitivamente das cópias de segurança em até **30 dias** — ou removidos imediatamente em casos de obrigação legal ou moderação grave;
- Excluir laudos locais em rascunho e revogar permissões de Câmera e Localização nas configurações do Android ou iOS.

---

## 8. Contato e Vigência

Para dúvidas ou solicitações relativas a esta política, visite [arestaclimb.com](https://arestaclimb.com) ou entre em contato pelo e-mail oficial **contato@arestaclimb.com**.

Esta política entra em vigor a partir de 28 de Dezembro de 2026.
