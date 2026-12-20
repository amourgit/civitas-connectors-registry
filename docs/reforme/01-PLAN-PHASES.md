# Plan de réforme — phases et étapes

Convention : chaque phase a un **objectif**, des **étapes**, des **livrables** et une **porte de sortie** (critères vérifiables). Les estimations sont en jours-personne pour un développeur ; elles supposent les décisions D1 à D11 validées. Workflow Git : tout sur `main`, validation complète avant chaque push, `git pull` avant push.

Ordre : P0 → P1 → P2 → (P3 ∥ P4) → P5 → P6 → P7 → P8 → P9 → P10 → P11 → P12. Les phases P3 et P4 peuvent se faire en parallèle.

| Phase | Titre | Estimation |
|---|---|---|
| P0 | Gel, base de référence, filets de sécurité | 1,5 |
| P1 | Inventaire et classification des connecteurs | 2 |
| P2 | Contrat neutre : ports d'hôte et déclaration de capacités | 3 |
| P3 | SDK redéfini (renommage et purge) | 5 |
| P4 | Purge de `types` et `utils`, retrait de l'IA hébergée | 3 |
| P5 | Migration des 779 connecteurs (codemod, textes, identité) | 8 |
| P6 | Actifs : logos, i18n, métadonnées | 3 |
| P7 | Runtime d'exécution propre | 8 |
| P8 | API v1, authentification Keycloak, OpenAPI | 5 |
| P9 | Multi-registres, versions, distribution | 6 |
| P10 | Adaptateurs d'écosystème et connecteurs maison | 7 |
| P11 | Qualité : contrats, sécurité, performance, observabilité | 6 |
| P12 | Documentation, bascule, porte finale | 3 |
| | **Total** | **≈ 61,5 j** |

---

## P0 — Gel, base de référence, filets de sécurité

**Objectif** : pouvoir mesurer chaque changement et revenir en arrière sans perdre le contenu retiré.

Étapes
1. Poser le tag `baseline/extraction-v1` sur l'état actuel de `main`.
2. Figer la liste des 779 connecteurs, de leurs actions et triggers (`catalog/index.json` actuel) comme référence de non-régression.
3. Corriger les points ouverts du premier jet : supprimer `packages/types/src/lib/execution-contracts.ts` (resté malgré le tri), rendre le typecheck par lots capable de traiter les connecteurs `core` (aujourd'hui échec d'artefact sur `text-helper`).
4. Ajouter les scripts de mesure : `tools/audit-activepieces.sh` (comptage des occurrences par catégorie, annexe A) et sa sortie JSON versionnée.
5. Rendre la CI exécutable : vérifier le workflow, ajouter la mise en cache de Bun et le découpage en jobs parallèles par tranche de connecteurs.
6. Créer les tags d'archive vides qui recevront le code retiré : `archive/engine-native`, `archive/activepieces-client`.

Livrables : tag baseline, `tools/audit-activepieces.sh`, CI verte de référence.
Porte de sortie : le script d'audit reproduit exactement les chiffres de l'annexe A ; CI verte sur `main`.

---

## P1 — Inventaire et classification des connecteurs

**Objectif** : décider connecteur par connecteur ce qui reste, ce qui part, ce qui est adapté.

Étapes
1. Produire `docs/reforme/inventaire-connecteurs.csv` avec, pour chacun des 779 : nom, groupe actuel, capacités d'hôte utilisées (`server.apiUrl`, `server.token`, `mintOidcToken`, `files`, `store`, `flows`, `run.*`, `tags`, `agent`, `project`), URLs Activepieces, mentions de marque, tests présents.
2. Classer en cinq catégories :
   - **A — Autonome** : aucun besoin d'hôte autre que l'HTTP sortant (cas de la grande majorité).
   - **B — Autonome avec ports** : besoin de `files`, `kv`, `publicUrl` ou `identity`.
   - **C — À adapter** : dépend d'API Activepieces mais a une valeur propre (`ai` : fournisseurs par clé API).
   - **D — Retiré** : lié au moteur ou à Activepieces (`approval`, `connections`, `delay`, `forms`, `manual-trigger`, `schedule`, `store`, `subflows`, `tables`, `tags`, `webhook`, `flow-helper`, `mcp`, `activepieces`).
   - **E — À qualifier** : cas ambigus (`data-mapper`, `data-summarizer`, `file-helper`, `date-helper`, `csv`, `crypto`) : à garder s'ils ne dépendent d'aucun port moteur.
3. Valider le classement avec vous (décisions D1 à D4).
4. Pour chaque connecteur de catégorie D : retirer du dépôt, conserver sous tag d'archive, retirer du catalogue.
5. Documenter la perte fonctionnelle attendue et, pour chacun, l'équivalent à construire côté orchestrateur.

Livrables : CSV d'inventaire, registre des décisions, catalogue réduit.
Porte de sortie : 100 % des connecteurs classés ; aucun connecteur D restant dans `main` ; catalogue régénéré cohérent.

---

## P2 — Contrat neutre : ports d'hôte et déclaration de capacités

**Objectif** : remplacer le contexte de moteur par un contrat minimal, explicite et testable.

Étapes
1. Spécifier les **ports** (annexe C) : `secrets`, `kv`, `files`, `identity` (jeton d'identité fédéré), `publicUrl`, `log`, `clock`, `http` (client sortant contrôlé).
2. Définir la **déclaration de capacités** d'un connecteur : champ `requires: Capability[]` dans ses métadonnées (par exemple `['files', 'identity:oidc']`).
3. Définir le comportement hôte : au démarrage et à l'appel, comparer `requires` aux ports disponibles ; statut `available | degraded | unavailable` exposé par l'API.
4. Remplacer `mintOidcToken` par `identity.token({ audience, scopes })` ; l'implémentation de référence appelle Keycloak (token exchange ou client credentials).
5. Spécifier l'annulation (`AbortSignal`), l'idempotence (`idempotencyKey`), la corrélation (`requestId`) et la taille maximale de sortie.
6. Écrire les tests de contrat des ports avec des implémentations en mémoire (réutilise `createDefaultHost`, renommé `createInMemoryPorts`).

Livrables : spécification des ports (`docs/spec/ports.md`), types TypeScript, implémentation en mémoire, tests.
Porte de sortie : spécification relue ; tests de contrat verts ; aucun port ne mentionne utilisateur, projet, flux ou plateforme.

---

## P3 — SDK redéfini (renommage et purge)

**Objectif** : un SDK propre, à votre vocabulaire, qui ne porte plus aucun concept de moteur.

Étapes
1. Glossaire de renommage (annexe E) validé : `Piece` → `Connector`, `createPiece` → `createConnector`, `PieceAuth` → `ConnectorAuth`, `PieceCategory` → `ConnectorCategory`, `PiecePropertyMap` → `ConnectorPropertyMap`, etc.
2. Codemod AST (ts-morph) appliquant le glossaire au SDK, à `kit` et aux paquets du registre.
3. Redéfinir `ActionContext` et `TriggerContext` selon P2 (supprimer `flows`, `run`, `tags`, `agent`, `project`, `server`, `generateResumeUrl`, `step`, `output`, `executionType`, `resumePayload`).
4. Retirer du SDK : waitpoints, pauses, reprises, réponses HTTP de flux, `minimumSupportedRelease`, `aiMetadata` (D12 : renommé `usageHints` si conservé), `i18n` interne au format d'origine.
5. Simplifier les propriétés : conserver les types d'entrée (texte, nombre, liste déroulante, objet, tableau, fichier, JSON, dynamique) ; retirer ce qui ne sert qu'à l'éditeur de flux (`MarkDown` conservé pour la documentation d'auth).
6. Formaliser les triggers : trois stratégies (`polling`, `webhook`, `push`) avec cycle `enable / disable / test / run / handshake` exécuté par l'appelant via l'API ; aucune planification dans le SDK.
7. Générer un **schéma JSON** (JSON Schema 2020-12) de chaque connecteur à partir du SDK ; ce schéma devient le contrat public du catalogue.
8. Publier `@civitas/connector-sdk@1.0.0` en pré-version interne ; tests unitaires migrés (53 tests existants à conserver et adapter).

Livrables : SDK 1.0, codemod, schéma JSON, tests.
Porte de sortie : `grep` du dénylist sans résultat dans `packages/connector-sdk` ; typecheck strict ; tests SDK verts ; documentation d'API générée.

---

## P4 — Purge de `types` et `utils`, retrait de l'IA hébergée

**Objectif** : n'y garder que ce que les connecteurs utilisent réellement et rien de plateforme.

Étapes
1. Supprimer de `types` : `flow-contracts`, `flows`, `tables`, `forms`, `agents`, `mcp-piece`, `engine`, `engine-tools`, `execution`, `trigger` d'exécution, `execution-contracts`.
2. Remplacer `app-connection` par `connector-schema/credentials` (types d'auth : clé secrète, basique, OAuth2, personnalisée) sans notion de connexion stockée.
3. Réécrire `ai-providers` : uniquement les fournisseurs par clé API ; supprimer `HOSTED_*_TIERS`, `HostedProvider*` et tout type de crédit.
4. Dans `utils`, supprimer `ai-step`, les identifiants de flux et de projet, `base-model` si inutilisé ; conserver `try-catch`, `assertions`, `object-utils`, `http-header-utils`, `ssrf-ip-classifier` (réutilisé par le runtime), `id-generator`, `locale`, `seek-page`.
5. Éliminer les en-têtes `ap-*` et constantes assimilées.
6. Calculer la fermeture d'imports (script existant `trim`) pour retirer tout fichier mort.

Livrables : `connector-schema` et `connector-kit` allégés.
Porte de sortie : aucun type de flux, projet, table, agent ou crédit dans les paquets de base ; typecheck strict des 779 (ou du nombre restant) vert.

---

## P5 — Migration des connecteurs (codemod, textes, identité)

**Objectif** : tous les connecteurs conservés compilent contre le nouveau contrat et ne disent plus « Activepieces ».

Étapes
1. Exécuter le codemod P3 sur tous les connecteurs ; adapter à la main ceux qui utilisaient les capacités retirées.
2. Reconfigurer l'identité réseau : constante unique `CLIENT_IDENTITY` (nom, version, URL) lue depuis la configuration de l'hôte ; remplacer :
   - `User-Agent: activepieces` (`bubble`, `pinch-payments`),
   - `?used-with-activepieces=` (`kizeo-forms`, 10 requêtes),
   - `third_party: 'ActivePieces '` (`kizeo-forms`, 6 triggers),
   - noms de webhooks (`formbricks`, `folk`, `sendinblue`, `letmepost`, `hubspot`, `microsoft-teams`),
   - `RoleSessionName` (`amazon-lambda`, `amazon-bedrock`).
   Avant chaque remplacement, vérifier que la valeur n'est pas une clé d'identification côté tiers.
3. URL de redirection OAuth : paramètre `oauth.redirectUri` de l'hôte (par défaut : `<publicUrl>/oauth/callback`) ; corriger `snowflake` et réécrire les docs d'auth (`youtube`, `wrike`, `teamleader`, `netlify`, `capsule-crm`) sans URL fixe.
4. Réécrire les ≈ 700 lignes de texte (descriptions, erreurs, aide d'auth) : « Activepieces » → « le registre » ou « votre hôte » selon le sens ; liste de remplacement relue connecteur par connecteur pour les cas non triviaux (`cloudconvert`, `instasent`, `microsoft-teams-bot`).
5. Remplacer les fichiers de sortie du connecteur `cloudconvert` et assimilés qui utilisaient « stocké dans Activepieces » par le port `files`.
6. Migrer les connecteurs AWS/GCP vers `identity.token` (OIDC) ; tests avec jeton factice.
7. Adapter `ai` : fournisseurs par clé API seulement ; mettre à jour ses 40 tests.
8. Nettoyer les exemples de données (`john@activepieces.com`, `activepieces-test.myshopify.com`) vers des domaines réservés (`example.com`).
9. Exécuter par lots : typecheck strict, build, tests du lot, puis commit.

Livrables : connecteurs migrés, journal des écarts, tests verts.
Porte de sortie : dénylist à zéro dans `connectors/` ; 100 % des connecteurs conservés compilent ; tests unitaires existants verts ; chaque connecteur déclare `requires`.

---

## P6 — Actifs : logos, i18n, métadonnées

**Objectif** : plus aucune ressource distante appartenant à Activepieces.

Étapes
1. Depuis une machine ayant accès réseau, télécharger les logos référencés (782) vers `assets/logos/<nom>.png`, vérifier les formats et poids.
2. Inventaire des droits : logos de marques tierces utilisés en tant qu'identification de service ; fournir une icône générique pour tout cas douteux.
3. Remplacer `logoUrl` dans chaque connecteur par une référence relative résolue par le registre (`asset:logos/<nom>.png`) ; l'API les sert ou les redirige vers votre CDN via `assets.baseUrl`.
4. Réviser les fichiers `i18n/*.json` : retirer les chaînes de marque, re-générer les clés ; conserver seulement les langues utiles (au minimum `fr`, `en`).
5. Valider les métadonnées (catégories, auteurs, descriptions) par schéma ; supprimer les auteurs et URLs de projet d'origine du champ `authors`, remplacés par le propriétaire du connecteur.

Livrables : dossier `assets/`, schéma de métadonnées, i18n nettoyé.
Porte de sortie : zéro requête sortante vers un domaine Activepieces lors du chargement du catalogue complet (test réseau avec blocage) ; zéro `logoUrl` distant.

---

## P7 — Runtime d'exécution propre

**Objectif** : une exécution sûre, bornée, observable et annulable.

Étapes
1. Architecture : un **superviseur** (processus API) qui délègue chaque exécution à un **worker** (processus enfant) via IPC ; pool préchauffé par connecteur fréquent.
2. Limites par exécution, configurables et plafonnées par la politique du registre : durée (par défaut 30 s, maximum 15 min), mémoire (`--max-old-space-size`), taille d'entrée, taille de sortie (par défaut 5 Mo), nombre d'appels sortants.
3. Contrôle d'egress : client HTTP injecté (`http` port) qui applique liste autorisée par connecteur, blocage des adresses privées par défaut (réutilise `ssrfIpClassifier`), désactivable pour vos connecteurs internes (LDAP, SpacetimeDB) via politique explicite.
4. Gestion des secrets : transmission au worker par canal IPC, jamais en variable d'environnement ni en argument ; masquage automatique dans les journaux ; effacement après exécution.
5. Annulation : fermeture de la requête HTTP côté API déclenche `AbortSignal` ; arrêt dur du worker après délai de grâce.
6. Idempotence : clé fournie par l'appelant ; cache court (mémoire ou `kv`) pour rendre une même exécution rejouable sans effet double lorsque le connecteur le permet.
7. Triggers : opérations `enable`, `disable`, `test`, `run`, `handshake` exécutées de la même manière ; l'état (`kv`) vient de l'hôte ; l'appelant orchestre la fréquence.
8. Observabilité : journaux structurés JSON, métriques Prometheus (durée, erreurs, mémoire, sortie), traces OpenTelemetry avec `requestId` propagé.
9. Backpressure : limite de concurrence globale et par connecteur ; réponse 429 avec `Retry-After`.
10. Tests : charge, débordement mémoire, boucle infinie, sortie géante, tentative SSRF, annulation, fuite de secret dans les logs.

Livrables : `registry-runtime`, banc de tests d'abus, tableau de bord de métriques.
Porte de sortie : les scénarios d'abus échouent proprement (code d'erreur dédié) sans affecter l'API ; 1 000 exécutions parallèles de `math-helper` sans fuite mémoire ; aucun secret dans les journaux (test automatisé).

---

## P8 — API v1, authentification Keycloak, OpenAPI

**Objectif** : une API stable, documentée, authentifiée par votre fournisseur d'identité, sans logique de permissions métier.

Étapes
1. Spécification **OpenAPI 3.1** de l'API v1 (annexe C) : catalogue, détail, validation d'authentification, exécution, options dynamiques, opérations de trigger, santé, métriques.
2. Authentification : validation de JWT Keycloak (signature RS256 via JWKS avec cache et rotation, `iss`, `aud`, `exp`, `nbf`) ; configuration `auth.issuer`, `auth.audience`, `auth.jwksUri`.
3. Autorisation minimale : portées `connectors:read`, `connectors:execute`, `connectors:admin` lues dans le jeton ; aucune table d'utilisateurs, aucun rôle interne.
4. Politique par appelant (optionnelle) : fichier de politique indexé par `azp` (client Keycloak) pour limiter les connecteurs accessibles ; pas d'interface de gestion.
5. Modèle d'erreur unique (`application/problem+json`), pagination par curseur, filtres du catalogue (catégorie, capacité, disponibilité).
6. Version d'API dans l'URL (`/v1`), politique de dépréciation écrite, en-têtes `Deprecation` et `Sunset`.
7. Limitation de débit par client (`azp`), journal d'audit (qui, quel connecteur, quelle action, issue ; jamais le contenu).
8. Mode développement : clé API possible uniquement si `mode=development` explicite, refusée en production.
9. Tests : jeton expiré, mauvaise audience, mauvaise portée, JWKS indisponible (échec fermé), rotation de clé.

Livrables : `openapi.yaml`, `registry-api`, tests de sécurité.
Porte de sortie : validation du contrat OpenAPI sur chaque route (tests générés) ; scénarios de sécurité verts ; aucune route ne dépend d'un identifiant d'utilisateur.

---

## P9 — Multi-registres, versions, distribution

**Objectif** : exploiter plusieurs registres (par domaine, par équipe, par environnement) avec des versions maîtrisées.

Étapes
1. **Configuration d'un registre** (`registry.yaml`) : identifiant, sources de connecteurs (dossiers, paquets npm privés, archives), politique (liste autorisée/refusée, plafonds d'exécution), actifs, ports requis.
2. **Versions** : un connecteur peut exister en plusieurs versions ; l'appel précise `connector@^2` ou prend la dernière stable ; catalogue indexé par version.
3. **Manifeste du registre** (`registry.lock`) : liste figée de connecteurs, versions, empreintes SHA-256 ; le démarrage échoue si une empreinte ne correspond pas.
4. **Signature** (Sigstore ou clé interne) des manifestes et des archives de connecteurs ; vérification au chargement ; rejet des paquets non signés en production.
5. **Distribution** : publication de chaque connecteur comme paquet versionné (registre npm privé) et assemblage d'une image par registre ; SBOM (CycloneDX) par image.
6. **Fédération (option)** : un point d'entrée qui agrège plusieurs registres (lecture du catalogue et routage de l'exécution), sans état.
7. **Mise à jour à chaud** : rechargement du catalogue sans redémarrage ; retrait propre d'une version (drainage des exécutions en cours).
8. Chaîne d'approvisionnement : audit des dépendances par connecteur (`bun audit`), contrôle des licences, épinglage exact.

Livrables : `registry.yaml` documenté, `registry.lock`, pipeline de signature, SBOM.
Porte de sortie : deux registres de démonstration (par exemple `civitas-core` et `egen-edu`) servis par le même binaire avec des catalogues et politiques différents ; démarrage refusé en cas d'empreinte altérée.

---

## P10 — Adaptateurs d'écosystème et connecteurs maison

**Objectif** : brancher le registre sur votre infrastructure sans polluer le cœur.

Étapes
1. Adaptateur **`adapter-keycloak`** : validation JWT (partie de P8), fournisseur du port `identity` (échange de jeton pour OIDC fédéré vers AWS/GCP).
2. Adaptateur **secrets** (Vault ou OpenBao, ou base chiffrée selon votre choix) : lecture de secrets par référence (`secretRef`) plutôt que valeur en clair dans l'appel.
3. Adaptateur **`kv`** (Redis ou SpacetimeDB selon ce que vous retenez) et adaptateur **`files`** (S3/MinIO).
4. Adaptateur **télémétrie** (OpenTelemetry collector).
5. Connecteurs maison dans `connectors/custom/` : **LDAP** (recherche, lecture, ajout, modification, désactivation d'utilisateur), **Keycloak admin** (utilisateurs, groupes, rôles), **SpacetimeDB** (appels de reducers, requêtes) ; chacun via le gabarit `create-connector`.
6. Politique d'egress dédiée aux connecteurs internes (adresses privées autorisées uniquement pour eux).
7. Environnement de démonstration `docker compose` : Keycloak, un LDAP de test (OpenLDAP), Redis, MinIO, le registre, un collecteur OpenTelemetry.
8. Test d'intégration de bout en bout : un appelant avec jeton Keycloak crée un utilisateur LDAP via le connecteur maison, avec secret fourni par l'adaptateur.

Livrables : paquets `adapters/*`, trois connecteurs maison, environnement de démonstration, test E2E.
Porte de sortie : E2E vert en CI ; aucun adaptateur importé par `registry-core` ; le registre démarre aussi sans adaptateur (mode mémoire) pour le développement.

---

## P11 — Qualité : contrats, sécurité, performance, observabilité

**Objectif** : empêcher toute régression sur les objectifs de la réforme.

Étapes
1. **Suite de contrats par connecteur** (générée) : chargement, schéma des métadonnées, noms uniques, `requires` valide, aucune importation interdite, aucune URL de domaine retiré, présence de l'icône.
2. **Lint dédié** : règles `no-platform-terms` (dénylist, annexe D), `no-cross-connector-import`, `no-index-import-from-lib` (anti-cycles), `no-secret-logging`.
3. **Tests de sécurité** : SSRF, injection d'en-têtes, taille de corps, désérialisation, secrets dans les erreurs, dépendances vulnérables.
4. **Tests de performance** : temps de démarrage avec 700+ connecteurs (objectif ≤ 3 s avec catalogue statique), latence d'une exécution à froid et à chaud, mémoire résidente par worker.
5. **Fuzzing léger** des entrées de l'API et des propriétés.
6. **Cartographie de couverture** : état des tests par connecteur (aujourd'hui 258 connecteurs sur 779 ont des tests) ; seuil minimal de « test de fumée » obligatoire pour tout nouveau connecteur.
7. CI en matrice : build, typecheck, lint, tests par tranche, catalogue à jour, porte de marque, SBOM, audit.

Livrables : suite de contrats, règles de lint, rapports de performance et de sécurité.
Porte de sortie : tous les contrôles verts ; budgets de performance tenus ; couverture de fumée documentée.

---

## P12 — Documentation, bascule, porte finale

**Objectif** : livrer, expliquer et verrouiller.

Étapes
1. Documentation : guide d'écriture d'un connecteur (réécrit), guide d'exploitation (déploiement, configuration, sauvegarde, mise à jour), guide d'intégration par service, référence d'API générée, catalogue.
2. Guide de portage depuis l'amont (codemod, check-list) pour récupérer de futurs connecteurs sans réintroduire le couplage.
3. Politique de versions : semver du SDK, du registre et des connecteurs ; calendrier de dépréciation.
4. Nettoyage final : suppression des anciens noms de paquets, scripts et dossiers ; mise à jour du `README` et de `NOTICE.md` (attribution MIT conservée, historique de la dérivation en une section).
5. Porte finale : exécuter la porte « sans Activepieces » sur l'arbre complet, les paquets publiés et les images ; revue de sécurité ; revue de licences.
6. Publication : tag `v1.0.0`, notes de version, image signée, plan de retour arrière.

Livrables : documentation complète, release `v1.0.0`.
Porte de sortie : critères d'acceptation globaux de `00-REFORME.md` (section 9) tous satisfaits ; signature du propriétaire du produit.

---

## Suivi

Chaque phase est suivie dans `docs/reforme/journal.md` (date, lot, résultats des portes, écarts). Un rapport d'avancement bref est produit en fin de session, comme convenu.
