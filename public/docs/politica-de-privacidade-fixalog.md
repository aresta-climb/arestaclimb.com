# Política de Privacidade - Fixalog

O aplicativo **Fixalog** foi desenvolvido pelo ecossistema Aresta Climb como uma ferramenta técnica voltada à segurança, documentação e auditoria de proteções em vias de escalada.

Esta política descreve de forma clara e transparente quais permissões são utilizadas, como seus dados locais e seu perfil público unificado são tratados e como as informações são protegidas.

---

## 1. Princípio do Armazenamento Local e Soberania dos Dados (Offline-First)

O Fixalog foi construído com arquitetura **offline-first**:
- Os rascunhos de vistorias, mídias capturadas em campo e a chave criptográfica privada de assinatura permanecem sob custódia local no seu dispositivo (SQLite local e cofre seguro do sistema operacional).
- Nenhuma foto, vídeo ou coordenada geográfica de vias em auditoria em rascunho é transmitida sem o seu comando explícito de sincronização, publicação ou exportação de laudo.

---

## 2. Autenticação OIDC, Perfil Público Unificado Aresta e Laudos na Nuvem

Para assinar digitalmente relatórios periciais com atestado de identidade e sincronizar laudos em `fixalog.app`:

- **Autenticação OIDC com Vínculo Criptográfico (OpenPubkey):** O login é realizado exclusivamente via **Google** ou **Apple** (sem senhas), vinculando criptograficamente a chave pública ECDSA gerada no seu aparelho ao token OIDC da sessão via **Supabase Auth** e verificação de integridade **Firebase App Check**.
- **Perfil Público Unificado (`public.perfis`):** Sua identidade pública é sincronizada em tabela única compartilhada com o **Aresta Climb** e o **Editor Aresta Climb**, contendo apenas os dados confirmados por você na conclusão ou edição de perfil:
  - **Identificador Público (`autor_id_publico`):** Código aleatório de 14 caracteres (NanoID) que desacopla o seu `UUID` interno de autenticação da sua identidade pública no ecossistema.
  - **Nome Público de Exibição (`autor_nome_publico`):** Nome ou apelido exibido nos seus relatórios técnicos assinados e nas demais ferramentas Aresta (outros usuários poderão visualizar este nome).
  - **Clube ou Associação (`clube_associacao`, opcional):** Federação, associação de escalada ou clube informado opcionalmente por você.
  - **Foto de Perfil (`avatar_url`, opcional):** Quando enviada (ou confirmada a partir do provedor social), é convertida para WebP (`512x512` pixels, até `512 KB`) e hospedada no **Cloudflare R2** em `https://serving.arestaclimb.com/perfil/{autor_id_publico}/avatar.webp`, sob diretivas `Disallow: /perfil/` (`robots.txt`) e `noindex`/`noimageindex` para impedir indexação em buscadores. Você pode reverter a qualquer momento para o avatar padrão do Aresta, apagando o arquivo do R2.
- **Publicação e Backup de Laudos (`.epub` / PDF):** Quando você publica ou sincroniza um laudo técnico, o pacote assinado `.epub` e seus metadados criptográficos são armazenados na infraestrutura de borda da **Cloudflare** (R2 e D1) para verificação pública de integridade e consulta técnica.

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

Os laudos técnicos gerados pelo Fixalog utilizam chaves criptográficas locais ECDSA (`secp256r1`) para assinatura digital. A chave privada permanece protegida exclusivamente no armazenamento seguro do seu celular (Keychain / Keystore) e **jamais** é enviada para qualquer servidor externo.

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
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)

---

## 7. Seus Direitos e Exclusão de Dados (LGPD)

Em conformidade com a LGPD, você pode a qualquer momento:
- Editar seu nome público de exibição, clube/associação e foto de perfil (ou voltar ao avatar padrão, removendo a imagem do Cloudflare R2) diretamente na tela de Identidade/Perfil;
- Desconectar sua sessão ou solicitar a exclusão definitiva da sua conta e mídia de perfil no ecossistema Aresta;
- Excluir laudos locais em rascunho e revogar permissões de Câmera e Localização nas configurações do Android ou iOS.

---

## 8. Contato e Vigência

Para dúvidas ou solicitações relativas a esta política, visite [arestaclimb.com](https://arestaclimb.com) ou entre em contato pelo e-mail oficial **contato@arestaclimb.com**.

Esta política entra em vigor a partir de 09 de Dezembro de 2026.
