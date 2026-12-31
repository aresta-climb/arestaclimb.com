# Politique de Confidentialité — Aresta Climb Editor

**Dernière mise à jour :** 24 décembre 2026

> Cette traduction est fournie uniquement à titre de référence. La version officielle et juridiquement contraignante est l'original en portugais brésilien (pt-BR).

L'**Aresta Climb Editor** est une application open source dédiée à la création,
à l'édition et à la contribution collaborative de topos d'escalade et de données
géographiques. Votre vie privée et la transparence dans le traitement de vos
informations sont des priorités pour nous.

Cette politique décrit de manière claire comment vos données sont collectées,
utilisées, stockées et protégées lors de l'utilisation de l'Editor.

---

## 1. Informations Collectées, Profil Public Unifié et Finalité

L'Aresta Climb Editor collecte uniquement les données strictement nécessaires
pour assurer l'authentification sans mot de passe du contributeur, la
synchronisation du profil public unifié dans l'écosystème Aresta, l'attribution
de la paternité des contributions et l'envoi silencieux de rapports techniques
de panne (_crash reporting_).

### a) Accès Sans Mot de Passe et Profil Public Unifié

Lorsque vous vous connectez à votre compte (au moyen d'un code numérique
temporaire envoyé par e-mail ou via votre compte **GitHub**) et soumettez des
contributions de topos, le système traite les données suivantes :

- **Adresse e-mail :** Utilisée pour la connexion sans mot de passe et pour
  enregistrer votre paternité sur les contributions envoyées au dépôt public de
  topos.
- **Identifiant Public :** Un code aléatoire généré automatiquement pour
  identifier vos contributions publiques sans exposer les données internes de
  votre compte.
- **Nom Affiché :** Nom ou pseudonyme librement défini par vous lors de la
  création ou de la modification de votre profil, partagé entre l'**Aresta Climb
  Editor**, l'application **Aresta Climb** et **Fixalog**, et visible par les
  autres utilisateurs dans vos collaborations.
- **Club ou Association (facultatif) :** Fédération, association d'accès ou club
  d'escalade indiqué de manière facultative dans votre profil.
- **Photo de Profil (facultative) :** Lorsqu'elle est envoyée par vous (ou
  confirmée depuis votre compte GitHub), l'image est redimensionnée et optimisée
  pour être affichée avec vos contributions publiques dans l'écosystème, avec
  des mesures empêchant son indexation par les moteurs de recherche. Vous pouvez
  supprimer votre photo et revenir à l'avatar par défaut d'Aresta à tout moment,
  ce qui efface l'image envoyée de nos serveurs.
- **Langue Préférée :** La langue choisie par vous dans les applications de
  l'écosystème est enregistrée dans votre profil afin que les communications
  liées au compte (comme l'e-mail de confirmation de suppression définitive)
  soient envoyées dans votre langue.

**Finalité du traitement :**

1. **Authentification et Profil Unifié :** Permettre un accès sécurisé aux
   services de soumission et d'aperçu à distance tout en conservant le même
   profil public dans l'ensemble de l'écosystème Aresta.
2. **Attribution de Paternité et Historique :** Attribuer correctement les
   crédits des modifications apportées aux topos envoyées au dépôt public du
   projet (sous licence ouverte ODbL 1.0).
3. **Sécurité et Contrôle d'Accès :** Garantir que vous seul puissiez mettre à
   jour vos propres suggestions en cours et les données de votre profil.

### b) Session et Identifiants Locaux

- **Stockage Sécurisé Local :** Les identifiants temporaires de session sont
  stockés sous forme chiffrée dans le coffre-fort sécurisé du système
  d'exploitation (Windows, macOS ou Linux).
- L'application ne demande ni ne stocke jamais de mots de passe.

---

## 2. Partage et Services Tiers

Aresta Climb **ne vend, ne loue et ne partage pas** vos données personnelles
avec des tiers à des fins publicitaires ou commerciales.

Les seules communications effectuées par l'application ont lieu avec des
services d'infrastructure strictement nécessaires :

- **Infrastructure Cloud et Distribution de Fichiers :** Nous utilisons des
  services d'infrastructure cloud pour distribuer des topos, stocker les photos
  de profil et relayer les aperçus en temps réel ainsi que l'envoi sécurisé des
  contributions. Vous pouvez consulter les politiques de confidentialité des
  fournisseurs utilisés :
  [Cloudflare](https://www.cloudflare.com/privacypolicy/) et
  [Supabase](https://supabase.com/privacy).
- **GitHub :** Utilisé pour héberger le dépôt public de données et enregistrer
  les contributions communautaires de topos. Consultez la
  [Déclaration de Confidentialité de GitHub](https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement).
- **Suivi de la Stabilité :** Utilisé pour recevoir et agréger automatiquement
  les rapports d'erreurs non gérées et d'exceptions critiques. Consultez la
  [Politique de Confidentialité de Sentry](https://sentry.io/privacy/).
- **Communications Transactionnelles du Compte :** Utilisé exclusivement pour
  l'envoi ponctuel d'e-mails liés au compte, comme la confirmation de la
  suppression définitive achevée. Consultez la
  [Politique de Confidentialité de Resend](https://resend.com/legal/privacy-policy).
- **Communication Locale (Réseau Wi-Fi) :** L'application permet une
  synchronisation directe avec l'application mobile Aresta Climb sur votre
  réseau local privé, sans transiter par des serveurs externes.

---

## 3. Télémétrie Silencieuse, Diagnostic des Pannes et Assainissement Universel

Pour garantir la stabilité continue de l'Aresta Climb Editor, l'application
intègre une télémétrie automatique des pannes reliée à Sentry :

1. **Rapports Automatiques de Panne (_Crash Reports_) :** Lorsqu'une exception
   inattendue ou une fermeture anormale de l'application se produit, un rapport
   technique de diagnostic est compilé et transmis aux développeurs.
2. **Assainissement Universel des Chemins Locaux :** Tous les rapports passent
   par un filtre strict de nettoyage avant leur envoi : tout chemin de fichier
   absolu du système d'exploitation contenant des dossiers personnels ou des noms
   d'utilisateur est automatiquement obfusqué et remplacé par des variables
   génériques (telles que `%appdata%`, `%localappdata%`, `%userprofile%` ou
   `%temp%`).
3. **Journal des Commandes et Anonymisation des Médias :** Toutes les photos,
   cartes et fichiers binaires inclus dans l'historique de diagnostic des pannes
   sont préalablement convertis en images unies de mêmes dimensions, sans le
   contenu visuel réel de l'utilisateur, garantissant une protection intégrale
   des photos en brouillon.
4. **Sans Suivi Commercial :** L'Editor **ne contient aucun** traceur
   publicitaire, n'établit aucun profil comportemental et ne monétise aucune
   information de l'utilisateur.

---

## 4. Communication avec les Appareils et Aperçu en Temps Réel

L'Editor offre la possibilité de connecter l'application mobile Aresta Climb sur
votre téléphone pour obtenir un aperçu interactif et un rechargement en direct
(_Live Reload_) des topos en cours d'édition :

- **Réseau Local (Wi-Fi) :** Communication directe point à point entre votre
  ordinateur et votre téléphone sans passer par Internet.
- **Cloud (Relais `previa.arestaclimb.com`) :**
  - Disponible pour les utilisateurs authentifiés dans l'Aresta Editor.
  - Les fichiers du topo circulent en flux (_streaming_ éphémère en mémoire)
    directement entre l'ordinateur et le téléphone connecté, sans persistance du
    contenu sur les serveurs cloud.
  - Les journaux techniques de session (identifiant de l'utilisateur, adresse IP
    publique de connexion, adresse IP locale renseignée et horaires de
    début/fin) sont conservés dans la base de données exclusivement pour la
    sécurité de l'infrastructure, le diagnostic et l'audit du trafic, puis sont
    **supprimés automatiquement après 90 jours**.

---

## 5. Conservation, Modification du Profil et Suppression des Données (LGPD)

- Vous pouvez modifier à tout moment votre nom affiché, votre club ou
  association, votre langue préférée et votre photo de profil (y compris revenir
  à l'avatar par défaut d'Aresta, ce qui supprime votre photo personnalisée de
  nos serveurs), ainsi que déconnecter votre compte pour effacer immédiatement
  votre session locale tout en conservant vos fichiers locaux d'édition sur
  votre ordinateur.
- Vous pouvez demander la suppression de votre compte partagé Aresta directement
  depuis l'application **Aresta Climb** ou par e-mail à
  **contato@arestaclimb.com**, selon une période de grâce réversible de
  **7 jours** : si vous vous reconnectez au compte dans l'Editor pendant ce
  délai, l'accès authentifié reste retenu sur un écran dédié vous permettant de
  confirmer l'annulation de la suppression ou de vous déconnecter sans perdre
  vos fichiers locaux sur l'ordinateur. Passé le délai de 7 jours sans
  annulation, nous supprimons définitivement vos identifiants d'accès, les
  données de votre profil (nom affiché, club, langue préférée et photo de
  profil) et envoyons un unique e-mail de confirmation dans la langue choisie,
  sans conserver votre adresse après l'envoi.
- Restent en dehors de la suppression du compte uniquement les collaborations
  publiques déjà enregistrées sur GitHub — en particulier les Pull Requests de
  topos intégrés au dépôt public ouvert du projet sous licence **ODbL 1.0**, les
  contributions de code source sous licence **MPL 2.0** et les **tickets publics
  de retour**.

---

## 6. Code Source Ouvert et Transparence

S'agissant d'un projet open source, l'ensemble du fonctionnement de
l'application, de la logique réseau et des protocoles d'authentification peut
être audité publiquement dans le dépôt officiel du projet sur GitHub.

---

## 7. Contact

Si vous avez des questions sur cette Politique de Confidentialité ou souhaitez
exercer vos droits prévus par la LGPD, contactez-nous à l'adresse
**contato@arestaclimb.com**.
