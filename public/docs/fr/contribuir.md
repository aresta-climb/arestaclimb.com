# Comment Contribuer à Aresta Climb

**Aresta Climb** est un écosystème open source construit par et pour des grimpeurs. Notre objectif est de préserver la mémoire des montagnes, de valoriser le travail des ouvreurs et des associations locales et de garantir que des topos fiables arrivent au pied des voies **100 % hors ligne**.

Vous pouvez contribuer de trois manières complémentaires — **même sans écrire une seule ligne de code**.

---

## 1. Cartographier des Falaises, Secteurs et Corriger des Voies (Sans Programmer)

Si vous grimpez en falaise, avez ouvert des voies ou avez remarqué une cotation, un équipement ou un accès obsolète :

- **Via l'Aresta Editor (Desktop) :** téléchargez gratuitement l'[Aresta Editor pour Windows, macOS ou Linux](/editor), dessinez des tracés vectoriels sur des photos, ajustez les informations techniques et cliquez sur envoyer — l'application crée automatiquement la suggestion de révision pour vous.
- **Via l'Application Mobile :** appuyez sur le bouton de retour directement depuis l'écran de la voie ou du secteur pour signaler des corrections ou des alertes de sécurité sur le terrain.
- **Autonomie pour les Auteurs et Ouvreurs :** si vous êtes auteur d'un topo ou ouvreur local, consultez le [Guide pour les Auteurs dans `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/AUTORES.md) pour approuver ou réviser directement les suggestions concernant vos secteurs.

---

## 2. Suggérer des Idées et Proposer de Nouvelles Fonctionnalités (PMAs)

Pour éviter le travail en double et garantir que chaque évolution de l'écosystème soit réfléchie collectivement avant d'être codée, nous adoptons les **Propositions d'Amélioration d'Aresta (PMAs)**.

### Étape A — Une idée encore ouverte ? Commencez sur GitHub Discussions
Vous rencontrez un besoin concret sur le terrain ou avez une première idée à mûrir avec la communauté ?
- Ouvrez un sujet libre sur **[GitHub Discussions d'Aresta Climb](https://github.com/orgs/aresta-climb/discussions)** (catégorie **Ideias**). Aucune connaissance en code ni en architecture n'est nécessaire.

### Étape B — Proposer une amélioration structurée (`PMA-NNNN`)
Toute nouvelle fonctionnalité ou modification de contrats partagés naît sous la forme d'un document dans le répertoire **[`pmas/` du dépôt `aresta_api`](https://github.com/aresta-climb/aresta_api/tree/main/pmas)**, selon le modèle **[`PMA-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/PMA-modelo.md)** structuré en **deux couches** (accompagné de l'**Annexe Technique obligatoire** dans `pmas/anexos/PMA-NNNN-anexo-tecnico.md` pour les propositions techniques complètes) :

1. **Couche 1 — Vision Produit et Expérience (Lecture et rédaction universelles) :**
   Explique en langage simple le résumé de l'idée, le problème résolu, son fonctionnement concret (y compris hors connexion) et ce qui reste **hors périmètre**.
   > **Tout le monde peut ouvrir une PMA en ne remplissant que la Couche 1 !** Il suffit d'ajouter `- **Status**: Rascunho` dans l'en-tête et de s'arrêter exactement à la ligne de coupe du document (sans la Couche 2 ni l'Annexe Technique) — les mainteneurs vous aideront à concevoir la partie technique pendant la revue de la Pull Request.
2. **Couche 2 — Ingénierie en Langage Clair + Annexe Technique Obligatoire :**
   Raconte de manière fluide et narrative comment la solution fonctionne sous le capot (en citant technologies et décisions, sans jargon excessif de chemins de fichiers ou de routes), consigne les alternatives écartées et les risques, et conclut par la carte des dépôts et des contrats — tandis que les détails techniques de bas niveau (champs `.proto`, SQL/RLS, routes, fichiers et stratégie de tests) sont concentrés dans l'Annexe Technique obligatoire (`pmas/anexos/PMA-NNNN-anexo-tecnico.md`, selon **[`PMA-anexo-modelo.md`](https://github.com/aresta-climb/aresta_api/blob/main/pmas/anexos/PMA-anexo-modelo.md)**).
   > **Pas de champ `Status` redondant :** tant que la PMA est dans une Pull Request ouverte, il s'agit d'un brouillon en cours de revue ; dès qu'elle est fusionnée dans la branche `main` de `aresta_api`, elle est officiellement approuvée. Nous n'incluons `- **Status**:` que pour les exceptions (`Rascunho` limitée à la Couche 1, `Rejeitada` en cas d'abandon ou `Substituída por PMA-NNNN`).

**Comment numéroter votre PMA sans conflit :**
- Pendant la rédaction du brouillon sur votre branche, nommez les fichiers `pmas/PMA-0000-nome-curto.md` et `pmas/anexos/PMA-0000-anexo-tecnico.md`.
- Lors de l'ouverture de la Pull Request dans `aresta-climb/aresta_api`, utilisez les 4 chiffres du numéro attribué à votre PR (par exemple, si GitHub crée la PR `#72`, renommez en `PMA-0072-nome-curto.md` et `anexos/PMA-0072-anexo-tecnico.md`).
- **Vous utilisez des agents IA (Antigravity, Claude Code, Cursor) ?** Nos dépôts intègrent déjà des skills prêtes à l'emploi : exécutez `/explorar-pma` pour étudier l'idée à travers tous les dépôts, `/grill-me` pour mettre à l'épreuve les cas limites, `/propor-pma` pour générer et ouvrir la Pull Request dans `aresta_api`, puis `/implementar-pma` après approbation sur `main`.

---

## 3. Contribuer au Code, aux Corrections de Bugs et à l'Ingénierie

Notre code source est distribué sous licence **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)** et les métadonnées structurées de topos ainsi que les données communautaires sous **[Open Database License 1.0 (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/1-0/)**.

### Quand une PMA est-elle requise avant de programmer ?

| Nature de la Contribution | Flux Exigé |
|---|---|
| **Nouvelle fonctionnalité, nouveau parcours visuel ou modification de contrat** | **1.** PMA approuvée dans `aresta_api/pmas/` → **2.** Spécification locale dans `openspec/` du dépôt → **3.** Code en TDD + Pull Request |
| **Correction de bug, crash Sentry, optimisation de performances ou refactorisation interne** | **Voie rapide directe :** TDD + Pull Request en cochant *Dispensa PMA* dans la description (l'utilisation d'OpenSpec technique est facultative) |

### Standards Techniques Non Négociables (`AGENTS.md`)

Avant d'ouvrir une Pull Request de code dans n'importe quel dépôt (`aresta_app`, `aresta_db`, `aresta_backend`, `aresta_api`, `fixalog` ou `arestaclimb.com`), lisez le fichier `AGENTS.md` à la racine du projet :

1. **Tout en Portugais Brésilien :** documentation, commentaires, noms de classes, fonctions, variables et messages de commit.
2. **TDD (*Red-Green-Refactor*) et Couverture à 100 % en Miroir 1:1 :** écrivez le test en échec avant l'implémentation ; chaque fichier de production dispose de son fichier de test miroir exerçant de vrais comportements publics (sans mocks pour le code interne).
3. **Zéro Donnée Simulée en Production :** il est interdit d'inclure des valeurs factices ou des estimations fabriquées dans le code de production ; affichez l'état réel d'indisponibilité en l'absence de mesure.
4. **Tout par Pull Request + Signature DCO (`-s`) + En-tête SPDX :** aucun push direct sur la branche `main`. Signez tous vos commits avec `git commit -s -m "..."` (Developer Certificate of Origin v1.1) et conservez l'en-tête SPDX `MPL-2.0` dans les fichiers de code.

---

## Données Ouvertes et Licences

L'écosystème Aresta Climb distingue explicitement les licences du code, des données communautaires ouvertes et des couches météorologiques tierces (consultez le document public officiel sur **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)** ainsi que le **[Résumé des Licences et Droits d'Auteur dans `aresta_db`](https://github.com/aresta-climb/aresta_db/blob/main/LICENCAS_RESUMO.md)**) :

- **Code source :** sous licence **[Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/)**.
- **Métadonnées structurées de topos (`aresta_db`) et Données Communautaires Dynamiques (`dinamico.arestaclimb.com`) :** sous licence **[Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)**.
  - **Où consommer les données communautaires ouvertes par site :** les votes de cotation, commentaires de beta et alertes actives de sécurité de chaque site sont publiés périodiquement au format binaire compact (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.binarypb`) ainsi qu'en **miroir lisible 1:1 au format YAML** (`https://dinamico.arestaclimb.com/v1/picos/{pico_id}/comunidade.yaml`).
  - **Attribution requise :** *"Contient des données communautaires d'Aresta Climb (arestaclimb.com), mises à disposition sous licence ODbL 1.0."*
  - **Note de confidentialité :** les paquets communautaires reflètent l'état public en vigueur et ne sont pas exportés vers l'historique Git de `aresta_db` ; les contributions issues de comptes dont la suppression est programmée ou achevée sont retirées lors des republications périodiques.
- **Données Météorologiques et Indice Dynamique Global (`v1/picos/{pico_id}/previsao.*` et `v1/indice.*`) :** **ne sont pas** couverts par la licence ODbL 1.0. Ils suivent intégralement les licences et attributions des sources météorologiques d'origine (**ECMWF/Open-Meteo**, **MET Norway CC BY 4.0**, **CEMADEN**, **INMET**, **RainViewer**, **NASA FIRMS/INPE** et **Google DeepMind PARDIG**), comme détaillé dans **[https://dinamico.arestaclimb.com/LICENCA.txt](https://dinamico.arestaclimb.com/LICENCA.txt)**.

---

## Dépôts Principaux sur GitHub

- **[`aresta-climb/aresta_api`](https://github.com/aresta-climb/aresta_api) :** Contrats canoniques (`proto`, `sql`, `openapi`), centre des **PMAs (`pmas/`)** et **GitHub Discussions**.
- **[`aresta-climb/aresta_app`](https://github.com/aresta-climb/aresta_app) :** Application mobile Android et iOS en Flutter (offline-first).
- **[`aresta-climb/aresta_db`](https://github.com/aresta-climb/aresta_db) :** Base ouverte de topos, compilateur de paquets et **Aresta Editor** (Python / Qt).
- **[`aresta-climb/aresta_backend`](https://github.com/aresta-climb/aresta_backend) :** Cloudflare Workers en périphérie et Supabase Edge Functions.
- **[`aresta-climb/fixalog`](https://github.com/aresta-climb/fixalog) :** Application d'audit technique et de rapports d'expertise d'ancrages fixes.
- **[`aresta-climb/arestaclimb.com`](https://github.com/aresta-climb/arestaclimb.com) :** Portail institutionnel et documentation légale publique.
