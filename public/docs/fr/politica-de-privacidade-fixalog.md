# Politique de Confidentialité - Fixalog

> **Avis Légal :** Cette traduction est fournie uniquement à titre de référence. La version officielle et juridiquement contraignante est l'original en portugais brésilien (pt-BR).

L'application **Fixalog** a été développée par l'écosystème Aresta Climb comme un outil technique dédié à la sécurité, à la documentation et à l'audit des ancrages sur les voies d'escalade.

Cette politique décrit de manière claire et transparente quelles autorisations sont utilisées, comment vos données locales et votre profil public unifié sont traités, et comment vos informations sont protégées.

---

## 1. Principe de Stockage Local et Souveraineté des Données (Offline-First)

Fixalog est conçu pour fonctionner prioritairement **hors ligne** :
- Les brouillons d'inspection, les médias capturés sur le terrain et votre clé cryptographique privée de signature restent stockés localement sur votre appareil (y compris dans le stockage sécurisé du système d'exploitation).
- Aucune photo, vidéo ou coordonnée géographique d'une inspection en brouillon n'est transmise sans votre action explicite de synchronisation, de publication ou d'exportation.

---

## 2. Compte Sans Mot de Passe, Profil Unifié Aresta et Rapports dans le Cloud

Pour signer numériquement des rapports techniques avec vérification d'identité et synchroniser vos rapports sur `fixalog.app` :

- **Connexion Sans Mot de Passe avec Lien Cryptographique :** La connexion s'effectue exclusivement via **Google** ou **Apple** (sans mot de passe), reliant la signature numérique générée sur votre appareil à votre identité authentifiée afin de garantir l'authenticité des rapports.
- **Profil Public Unifié :** Votre profil est partagé entre **Fixalog**, **Aresta Climb** et **Aresta Climb Editor**, et ne contient que les informations que vous confirmez lors de la création ou de la modification de votre compte :
  - **Identifiant Public :** Code aléatoire généré automatiquement pour identifier vos contributions publiques sans exposer les données internes de votre compte.
  - **Nom d'Affichage :** Nom ou pseudonyme affiché sur vos rapports techniques signés et dans les autres outils Aresta (visible par les autres utilisateurs).
  - **Club ou Association (facultatif) :** Fédération, association d'escalade ou club renseigné facultativement.
  - **Photo de Profil (facultative) :** Lorsqu'elle est importée (ou confirmée depuis votre compte Google ou Apple), l'image est redimensionnée et optimisée pour l'affichage dans l'écosystème, avec des mesures empêchant son indexation par les moteurs de recherche. Vous pouvez supprimer votre photo et revenir à l'avatar par défaut d'Aresta à tout moment, ce qui supprime l'image de nos serveurs.
  - **Langue Préférée :** La langue choisie dans l'application est enregistrée dans votre profil afin que les communications liées au compte (comme l'e-mail de confirmation de suppression définitive) soient envoyées dans votre langue.
- **Publication et Sauvegarde des Rapports (EPUB / PDF) :** Lorsque vous publiez ou synchronisez un rapport technique, le fichier signé et ses données de vérification d'intégrité sont stockés sur nos serveurs cloud pour consultation technique et vérification publique d'authenticité, avec une sauvegarde chiffrée continue pour la protection contre les pannes techniques.

---

## 3. Autorisations de l'Appareil Demandées

Pour permettre l'audit technique des voies, Fixalog demande les autorisations suivantes :

### A. Caméra et Galerie Photo
- **Finalité :** Capture de photos et vidéos détaillées des ancrages fixes, ainsi que le choix facultatif de votre photo de profil.
- **Utilisation :** Les médias d'inspection sont stockés localement dans la session du rapport et intégrés aux rapports techniques signés. La caméra n'est jamais utilisée en arrière-plan sans votre action.

### B. Localisation Précise (GPS)
- **Finalité :** Enregistrement des coordonnées géographiques au moment précis où la preuve de l'ancrage est enregistrée.
- **Utilisation :** Garantit que le rapport technique atteste de l'emplacement exact de l'intervention sur la falaise. Le GPS n'est activé que lors de la saisie active des preuves.

---

## 4. Cryptographie et Garde de la Clé Privée

Les rapports techniques générés par Fixalog utilisent des clés cryptographiques locales pour la signature numérique. Votre clé privée reste protégée exclusivement dans le stockage sécurisé de votre téléphone et n'est **jamais** envoyée à un serveur externe.

---

## 5. Données de Diagnostic et Suivi des Erreurs (Crashlytics et Sentry)

Afin d'assurer la stabilité continue de l'application et la création de rapports techniques (EPUB 3 et PDF), Fixalog collecte des rapports techniques d'erreur anonymes via **Firebase Crashlytics** et **Sentry**, sans jamais inclure de photos d'ancrages en brouillon, de coordonnées privées non publiées ni de clés privées.

---

## 6. Services Tiers

L'application utilise les fournisseurs d'infrastructure, d'authentification et de diagnostic suivants :

- [Apple](https://www.apple.com/legal/privacy/)
- [Cloudflare](https://www.cloudflare.com/privacypolicy/)
- [Google Drive](https://policies.google.com/privacy) (stockage de sauvegardes chiffrées pour la protection contre les pannes techniques)
- [Google Play Services](https://policies.google.com/privacy)
- [Google Analytics for Firebase](https://firebase.google.com/policies/analytics)
- [Firebase Crashlytics](https://firebase.google.com/support/privacy)
- [Firebase Remote Config](https://firebase.google.com/support/privacy)
- [Firebase App Check](https://firebase.google.com/support/privacy)
- [Sentry](https://sentry.io/privacy/)
- [GitHub](https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement)
- [Supabase](https://supabase.com/privacy)
- [Resend](https://resend.com/legal/privacy-policy) (envoi ponctuel d'e-mails transactionnels liés au compte, comme la confirmation de suppression terminée)

---

## 7. Vos Droits et Suppression des Données (RGPD / LGPD)

Conformément au RGPD et à la LGPD, vous pouvez à tout moment :
- Modifier votre nom d'affichage, club ou association, langue préférée et photo de profil (ou revenir à l'avatar par défaut, supprimant votre photo personnalisée de nos serveurs) directement dans l'application ;
- Vous déconnecter tout en conservant les rapports enregistrés localement sur votre appareil ;
- Demander la suppression de votre compte partagé de l'écosystème Aresta via l'application **Aresta Climb** (ou par e-mail à **contato@arestaclimb.com**), selon un délai de grâce réversible de **7 jours** : si vous vous reconnectez à Fixalog durant cette période, l'accès authentifié reste retenu sur un écran dédié vous permettant de confirmer l'annulation de la suppression ou de vous déconnecter sans perdre les rapports locaux de l'appareil. Après 7 jours sans annulation, votre compte d'accès, profil, langue préférée et photo de profil sont supprimés définitivement et un seul e-mail de confirmation est envoyé dans la langue choisie, sans conserver l'adresse après l'envoi ; toute sauvegarde chiffrée antérieure de ces données de compte est automatiquement effacée au terme du cycle maximal de **30 jours** ;
- Les rapports techniques publiés font l'objet d'une sauvegarde chiffrée continue et, s'ils sont retirés du service, sont définitivement effacés des sauvegardes sous **30 jours** au maximum — ou supprimés immédiatement en cas d'obligation légale ou de modération grave ;
- Supprimer les brouillons locaux et révoquer les autorisations de Caméra et de Localisation dans les réglages Android ou iOS.

---

## 8. Contact et Entrée en Vigueur

Pour toute question ou demande concernant cette politique, visitez [arestaclimb.com](https://arestaclimb.com) ou contactez **contato@arestaclimb.com**.

Cette politique entre en vigueur le 28 décembre 2026.
