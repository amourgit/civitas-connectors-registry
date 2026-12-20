# Réforme « Autonomie totale » du registre de connecteurs

Statut : proposition à valider · Date : 2026-12-20 · Dépôt : `amourgit/civitas-connectors-registry`
Documents liés : [01-PLAN-PHASES.md](01-PLAN-PHASES.md) (phases et étapes) · [02-ANNEXES.md](02-ANNEXES.md) (inventaire, contrats, glossaire)

## 1. Objet

Le dépôt contient aujourd'hui 779 connecteurs, un SDK, un runtime et une API HTTP, issus de la couche « pieces » d'Activepieces. L'extraction initiale a isolé le code, mais **l'héritage conceptuel et technique d'Activepieces reste partout** : vocabulaire, URLs, contrat d'exécution pensé pour un moteur de workflow, connecteurs qui pilotent ce moteur.

Cette réforme a un but unique : **faire du dépôt un registre de connecteurs neutre, sans aucune logique Activepieces**, qui dialogue avec l'écosystème CIVITAS/EGEN (Keycloak, SpacetimeDB, services LDAP, autres microservices) exclusivement à travers des connecteurs et des ports d'hôte explicites.

## 2. Constat (état au 2026-12-20)

Mesures faites sur le dépôt (détail et commandes en annexe A).

| Domaine | Constat |
|---|---|
| URLs | 782 occurrences de `cdn.activepieces.com` (logos, 673 `index.ts`) ; `cloud.activepieces.com/redirect` en dur dans `snowflake` et cité dans 5 docs d'auth ; URL par défaut de `cloud.activepieces.com/api/v1` dans le connecteur `activepieces` |
| Identité réseau | `used-with-activepieces=` (10 requêtes `kizeo-forms`), `User-Agent: activepieces` (`bubble`, `pinch-payments`), `third_party: 'ActivePieces '` (6 triggers), noms de webhooks « Activepieces … » chez des tiers, `RoleSessionName: 'activepieces-execution'` (AWS) |
| Textes | ≈ 700 lignes de source non-test mentionnent « Activepieces » (descriptions, erreurs, aide d'auth) ; traductions `i18n` du même ordre |
| Contrat d'exécution | Le SDK expose `server.apiUrl/publicUrl/token`, `mintOidcToken`, `flows`, `run` (stop/respond/pause/waitpoint), `tags`, `agent`, `project` : un contexte de moteur de workflow |
| Types partagés | `flow-contracts`, `flows`, `tables`, `forms`, `agents`, `mcp-piece`, `engine*`, `execution-contracts`, `ai-providers` (crédits hébergés Activepieces) |
| Connecteurs liés au moteur | `core` : `approval`, `connections`, `delay`, `forms`, `manual-trigger`, `schedule`, `store`, `subflows`, `tables`, `tags`, `webhook` ; `community` : `flow-helper`, `mcp`, `activepieces`, et la partie « crédits hébergés » de `ai` |
| Auth fédérée | Sept connecteurs (`amazon-*`, `aws-bedrock`, `google-cloud-storage`) comptent sur `mintOidcToken` d'un fournisseur OIDC fourni par Activepieces ; le runtime actuel ne l'implémente pas |
| Sécurité API | Clé API statique unique ; aucune identité d'appelant, aucun audit |
| Exécution | Dans le processus de l'API, sans isolation, sans délai maximal, sans limite de mémoire ni de sortie |

## 3. Objectifs

- **O1 — Zéro Activepieces** : plus aucun nom, URL, en-tête, type ou concept Activepieces dans le code, les métadonnées, les textes, les paquets et la CI, hors `LICENSE` et `NOTICE.md` (obligation MIT).
- **O2 — Registre pur** : aucune logique d'utilisateurs, de workflow, de projet, de permissions métier, de tables ou d'agents. Le registre décrit et exécute des connecteurs, rien d'autre.
- **O3 — Contrat neutre** : le connecteur dépend d'un SDK entièrement redéfini (« Connector SDK ») et de ports d'hôte explicites. Tout besoin de l'extérieur est déclaré par le connecteur et fourni par l'hôte.
- **O4 — Runtime propre** : exécution isolée, bornée (temps, mémoire, taille, sortie réseau), observable, annulable, sans état.
- **O5 — Intégration écosystème** : authentification des appelants par Keycloak (JWT), secrets et état fournis par vos services via des adaptateurs, aucun adaptateur dans le cœur.
- **O6 — Multi-registres** : plusieurs instances ou espaces de noms, chacun avec son jeu de connecteurs, ses versions et ses règles.
- **O7 — Qualité vérifiable** : une porte automatique « sans Activepieces », une suite de contrats par connecteur, des builds reproductibles.
- **O8 — Développement de nouveaux connecteurs** simple, balisé et testable hors du registre.

## 4. Non-objectifs

- Pas de moteur de workflow, de planificateur, de file d'attente, de gestion d'utilisateurs, de rôles ou de multi-locataires métier dans ce dépôt.
- Pas de stockage durable de secrets ou de connexions dans le registre : l'appelant ou un adaptateur les fournit.
- Pas de compatibilité de binaire avec les connecteurs Activepieces d'origine après la réforme. Le portage de nouveaux connecteurs amont passe par un codemod documenté.

## 5. Principes directeurs

1. **Le registre ne connaît pas ses appelants.** Il valide un jeton et applique des portées grossières (`connectors:read`, `connectors:execute`, `connectors:admin`). Qui peut quoi dans votre système se décide ailleurs.
2. **Le connecteur déclare, l'hôte fournit.** Chaque connecteur liste les capacités dont il a besoin (`kv`, `files`, `oidc`, `publicUrl`…). Si l'hôte ne les fournit pas, le connecteur est marqué indisponible, pas cassé à l'exécution.
3. **Sans état par défaut.** Un registre peut tourner en N réplicas sans coordination.
4. **Pas de magie de marque.** Toute identité envoyée à un tiers (User-Agent, noms de webhook, noms de session) vient d'une configuration unique.
5. **Rupture assumée plutôt que couche de compatibilité.** On renomme et on supprime ; on ne garde pas d'alias « legacy ».
6. **Preuve par automatisation.** Chaque objectif a un contrôle exécutable en CI.

## 6. Architecture cible

```
 microservices CIVITAS/EGEN ──JWT Keycloak──▶  API v1 (OpenAPI)
                                                  │
                                       ┌──────────┴───────────┐
                                       │  Registry core       │  catalogue, versions, politiques (allow/deny)
                                       └──────────┬───────────┘
                                                  │ demande d'exécution
                                       ┌──────────▼───────────┐
                                       │  Execution runtime   │  worker isolé : timeout, mémoire, egress, sortie
                                       └──────────┬───────────┘
                                                  │ ports d'hôte (HostPorts)
          ┌──────────┬───────────┬────────────┬───┴────────┬───────────┐
          ▼          ▼           ▼            ▼            ▼           ▼
       secrets       kv        files        identity    publicUrl   telemetry   ← adaptateurs (paquets séparés)
     (Vault/DB)  (Redis/…)   (S3/MinIO)   (Keycloak)                  (OTel)
                                                  │
                                        Connecteurs (@civitas/connector-*) → services tiers et vos services (LDAP, SpacetimeDB…)
```

### 6.1 Découpage du dépôt cible

```
packages/
  connector-sdk/        contrat d'écriture d'un connecteur (renommé, redéfini)
  connector-kit/        helpers HTTP, OAuth2, pagination, erreurs (ex-« common »)
  connector-schema/     types et schémas JSON partagés (ex-« types » purgé)
  registry-core/        catalogue, résolution de versions, politiques, manifestes signés
  registry-runtime/     exécution isolée, ports d'hôte, triggers (enable/disable/test/run)
  registry-api/         API HTTP v1, OpenAPI, authentification JWT
  registry-cli/         list, describe, serve, validate, build, publish
adapters/               paquets optionnels : keycloak, vault, redis, s3, otel…
connectors/
  utility/              connecteurs techniques sans service tiers (http, graphql, csv, crypto, texte…)
  services/             connecteurs de services tiers (ex-« community »)
  custom/               vos connecteurs (LDAP, SpacetimeDB, Keycloak admin…)
assets/                 logos hébergés
```

### 6.2 Contrat neutre côté connecteur (extrait)

Le contexte d'exécution cible ne contient que : `auth`, `input`, `ports` (limités à ce que le connecteur a déclaré), `signal` (annulation), `log`, `requestId`, `idempotencyKey`. Plus de `flows`, `run`, `tags`, `agent`, `project`, `server.token`. Détails en annexe C.

## 7. Décisions à valider

| # | Question | Proposition |
|---|---|---|
| D1 | Que devient le groupe `core` ? | Éclaté : `utility/` (connecteurs purement techniques) ; les connecteurs liés à un moteur sont **retirés** du dépôt et conservés sous un tag Git d'archive |
| D2 | Connecteurs `webhook`, `schedule`, `manual-trigger` | Retirés : la réception de webhooks et la planification appartiennent à l'orchestrateur appelant ; le registre expose seulement les opérations de trigger des connecteurs tiers |
| D3 | Connecteur `activepieces` | Supprimé du dépôt (archivé sous tag) |
| D4 | Connecteur `ai` | Conservé, réduit aux fournisseurs par clé API ; fin des crédits hébergés |
| D5 | Nom des paquets | Conserver `@civitas/connector-*` ; renommer les paquets de base (`connector-sdk`, `connector-kit`, `connector-schema`) ; scope npm à confirmer |
| D6 | Compatibilité | Rupture nette (principe 5) ; un codemod sert aux futurs portages |
| D7 | Authentification de l'API | JWT Keycloak (RS256, JWKS), clé API supprimée sauf mode développement explicite |
| D8 | Isolation d'exécution | Processus enfant par exécution (Node `child_process` avec limites), pool de workers préchauffés ; conteneur par exécution en option |
| D9 | Versions de connecteurs | Plusieurs versions installables côte à côte, sélection par plage semver à l'appel |
| D10 | Logos | Hébergés dans `assets/`, téléchargés une fois depuis une machine ayant accès, vérification de droits connecteur par connecteur |
| D12 | Champ `aiMetadata` (16 042 occurrences dans les connecteurs : description d'usage destinée à un agent IA) | Conservé sous le nom `usageHints` (sens neutre, utile à vos agents), migré par codemod ; supprimé si vous n'en avez pas l'usage |
| D11 | « spacedb » | Lu comme SpacetimeDB ; à confirmer, ainsi que la liste des connecteurs maison à créer (LDAP, Keycloak admin, SpacetimeDB) |

## 8. Risques

| Risque | Probabilité | Impact | Parade |
|---|---|---|---|
| Renommage massif qui casse des connecteurs | Moyenne | Élevé | Codemod AST + typecheck strict des 779 + tests existants après chaque lot |
| Connecteurs qui reposent sur des capacités retirées (OIDC, fichiers, stockage) | Haute | Moyen | Déclaration `requires` + port `identity` OIDC fourni par Keycloak ; connecteurs marqués indisponibles sinon |
| Régression silencieuse de comportement réseau (en-têtes, User-Agent) | Moyenne | Moyen | Tests de contrat HTTP sur les connecteurs touchés ; constante unique de marque |
| Droits sur les logos tiers | Moyenne | Moyen | Inventaire par connecteur, retrait des logos sans droit clair, icône générique |
| Webhooks déjà enregistrés chez des tiers portant l'ancien nom | Faible | Faible | Le nom n'est pas une clé d'identification côté tiers ; vérifier connecteur par connecteur avant renommage |
| Dérive par rapport au projet amont | Certaine | Faible | Assumée ; porter au cas par cas via le codemod |
| Durée des builds (779 connecteurs) | Certaine | Moyen | Builds par lots, cache de CI, matrice de jobs |
| Exécution de code tiers non fiable | Moyenne | Élevé | Isolation, limites, egress filtré (SSRF), secrets non journalisés |

## 9. Critères d'acceptation globaux

- La porte « sans Activepieces » passe en CI (annexe D).
- 100 % des connecteurs publiés chargent, ont des métadonnées valides et déclarent leurs capacités.
- Typecheck strict, lint, tests de contrat et tests unitaires verts sur tous les paquets et connecteurs conservés.
- Une exécution s'arrête à son délai maximal, ne dépasse pas sa mémoire ni sa taille de sortie, et ne peut pas joindre une adresse interne non autorisée.
- Un appelant sans jeton Keycloak valide reçoit 401 ; un jeton sans la portée requise reçoit 403.
- Démo bout en bout : appel signé Keycloak → exécution d'un connecteur avec secret fourni par un adaptateur → trace OpenTelemetry.
