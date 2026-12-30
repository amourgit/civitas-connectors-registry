# Journal de la réforme

| Date | Phase | Lot | Résultat des portes | Écarts |
|---|---|---|---|---|
| 2026-12-20 | — | Rédaction des documents de réforme (00, 01, 02) | n/a | Décisions D1 à D12 à valider |
| 2026-12-20 | P0 | Gel et base de référence | tag `baseline/extraction-v1` ; `execution-contracts` retiré ; `tools/audit-activepieces.sh` (+ `audit-P0.json`) ; typecheck par lots corrigé (`.d.ts` racine, tsconfig dans le dépôt) ; CI en 5 tranches ; lint, tests des paquets de base et du registre verts | — |
| 2026-12-20 | P1 | Inventaire et retrait des connecteurs D | 14 connecteurs retirés (tags `archive/engine-native`, `archive/activepieces-client`) ; `isManualPieceTrigger` retiré de `utils` ; catalogue régénéré (765) ; typecheck strict 765/765 ; tests registre verts | 15 connecteurs de catégorie E à traiter en P5 |
| 2026-12-20 | P2 | Ports d'hôte et capacités | ports `kv`/`files`/`secrets`/`identity`/`publicUrl` (SDK `ports.ts`) ; champ `requires` dans `createPiece` ; inférence statique des capacités (catalogue : kv 230, public-url 244, files 124, identity:oidc 7, legacy:host-api 10, 387 sans besoin d'hôte) ; `createInMemoryPorts` ; runtime sur ports (501 si capacité manquante) ; `mintOidcToken` fourni via `identity` ; `availability` dans l'API ; spec `docs/spec/ports.md` ; 21 tests registre, typecheck strict 765/765, lint, tests base verts | `context.connections` retiré du runtime (aucun connecteur ne l'utilisait) ; contexte « legacy » transitoire jusqu'à P3 |
| 2026-12-21 | P3 | SDK redéfini | `Piece*` → `Connector*` (SDK, kit, registre, 764 connecteurs) ; contexte neutre (`requestId`, `log`, `subscriptionId`, `server{publicUrl,mintOidcToken}`) sans `flows/run/tags/agent/project/step/output/connections` ; `StoreScope.SHARED/SUBSCRIPTION` ; `AppConnection*` → `Credential*` ; `aiMetadata` → `usageHints` ; `isRepublish` → `isResubscribe` ; `minimumSupportedRelease`/`contextInfo`/`onStart`/types de paquet supprimés (758 connecteurs nettoyés) ; connecteur `ai` retiré (délégué à la plateforme : archive/engine-native-ai) ; 7 connecteurs AWS/GCP : OIDC via `server.mintOidcToken` (appel direct à l'endpoint du moteur supprimé, cache supprimé) ; actions d'approbation retirées (Slack, Teams, Discord, Gmail, Outlook, Telegram, `request-action`) ; GitHub/AssemblyAI : attente par interrogation ; cloudconvert : mode « fichier stocké » retiré ; wedof : lien de flux et action d'étiquette retirés ; runtime reconstruit sur le contexte neutre (API : `requestId`, `idempotencyKey`, `subscriptionId`) ; typecheck strict 764/764, lint, tests base (utils 16, sdk 53, common 18), registre 21, tests connecteurs verts (hubspot 328) | Décision D4 modifiée : `ai` retiré au lieu d'être adapté (le connecteur n'avait aucune logique propre). Reportés : génération du schéma JSON (P11), i18n et `authors` (P6) |
| 2026-12-21 | P4 | Purge `types` / `utils` | `types` réduit à 5 fichiers (connecteur, credential, trigger, trigger-payload, markdown) ; agents, IA hébergée, flux, tables, formulaires, MCP, moteur supprimés ; `utils` sans fichiers IA ; types MCP et heuristique `isChatModelId` déplacés dans `mcp-client` et `openai` ; catégories `UNIVERSAL_AI`/`FLOW_CONTROL` supprimées ; `PLATFORM_OAUTH2`/`CLOUD_OAUTH2` supprimés | — |
| 2026-12-22 | P5 | Migration des connecteurs | voir `P5-P6-notes.md` : `CLIENT_NAME`, textes et exemples neutres, `requires` explicite (377), `authors` vidés (753), porte de marque (CI), codemods rejouables ; typecheck strict 764/764 (build par lots), lint, registre 22 tests, tests des connecteurs tous verts (hubspot 328) | Exceptions : connectuc, opnform, krisp-call (identifiants de fournisseurs) |
| 2026-12-22 | P6 | Actifs et i18n | `asset:logos/…` (762 connecteurs), route `/assets`, icône par défaut, `tools/fetch-logos.mjs`, i18n réduit à source+fr | Logos à télécharger depuis une machine ayant accès au CDN d'origine (droits à vérifier) |
| 2026-12-22 | P7 | Runtime d'exécution propre | exécuteur à processus enfant (délai, mémoire, entrée/sortie, annulation, contre-pression 429), garde SSRF après résolution DNS (utilise `ssrfIpClassifier`), mandataires de ports par IPC, secrets par IPC + masquage, environnement du parent non transmis, idempotence par clé (kv), métriques Prometheus (`prom-client`), `Idempotency-Key`/`X-Request-Id`/`X-Timeout-Ms` ; 19 tests d'abus (boucle infinie, mémoire, sortie, entrée, crash, rejet, file, annulation, SSRF, secrets) ; test de charge 200/200 sans orphelin ; registre 41 tests ; lint | Pas de pool préchauffé (≈ 5 exéc./s sur 1 CPU) ; isolation de niveau processus (voir `docs/spec/runtime.md`) |
| 2026-12-24 | P8 | API v1, Keycloak, OpenAPI | API sous `/v1` (méthodes personnalisées `:run`, `:options`, `:enable`…), erreurs RFC 9457 (`problem+json`), pagination par curseur, filtres (`q`, `category`, `capability`, `available`) ; authentification par jeton OIDC (`jose` : JWKS distant avec rotation, `iss`/`aud`/`exp`/`nbf`, RS256/ES256/PS256, rejet de `alg=none`, échec fermé si JWKS injoignable) ; portées `connectors:read|execute|admin` ; politique par client (`azp`) : connecteurs autorisés/refusés + quota (`rate-limiter-flexible`) ; journal d'audit sans contenu (client, sujet, route, connecteur, statut, corrélation) ; `X-Request-Id` ; refus des modes `apikey`/`none` hors `MODE=development` ; spécification OpenAPI 3.1 validée et testée contre le serveur (toutes les routes implémentées) ; 58 tests registre (dont 11 d'authentification/politique, 5 de contrat) ; lint ; CLI vérifié de bout en bout | Rate limit en mémoire (par instance) ; pas de cache de politique distribué |
| 2026-12-26 | P9 | Multi-registres, versions, distribution | résolution semver (`nom`, `nom@^1`, `nom@1.2.3`) ; plusieurs registres par binaire (`registry.yaml` validé par zod, routes `/v1/registries/{id}/…`, rechargement à chaud admin) ; sources `directory` et `packages` ; manifeste figé (SHA-256 de `dist/`), signature Ed25519, garde d'intégrité avant chargement (processus et worker), `lock keygen/create/sign/verify` ; SBOM CycloneDX, contrôle de licences, audit rattaché aux paquets (version-aware) + `audit:fix` ; zod → 4.6.7 et 15 montées de dépendances dans la même majeure (36 → 25 paquets vulnérables, 0 dans les paquets de base) ; connecteur `actualbudget` retiré (GPL-3.0 transitif) ; registre : 65 tests ; 763 connecteurs recompilés (strict) ; 32 connecteurs modifiés testés | 3 critiques restent dans des connecteurs (`couchbase`/tar, `mailchain`/elliptic, `mongodb`) : majeure requise, voir `docs/security/DEPENDANCES.md` ; fédération non implémentée ; salesforce : un test de délai réel échoue sous forte charge CPU (passe avec `--testTimeout=30000`) |

## 2026-12-27 — correctifs et P10.1
- **Corrigé** : la règle `logs/` du `.gitignore` excluait 4 actions de `pocketbase` (restaurées depuis l'amont puis adaptées) ; `dist/` excluait la fixture `abuse` des tests d'isolation (réécrite dans `src/`). Un clone propre ne compilait pas et 17 tests échouaient.
- **Corrigé** : `bun run test` sortait en échec sur `packages/types` (aucun test) ; la CI ne compilait pas `math-helper`, requis par deux tests du registre.
- **P10.1** : `ports` dans `registry.yaml` (adaptateurs chargés à l'exécution, `${VAR}`) ; `adapters/identity-keycloak`.
- Portes : 763 connecteurs compilés en strict ; tests registre 68, sdk 53, common 18, utils 16, keycloak 4 ; lint, marque, licences, audit verts. Non testé contre un vrai Keycloak (à faire avec le compose).

## 2026-12-27 — P10.2 et P10.3
- **P10.2** : `auth.secretRef` (authentification entière seulement), refus par défaut, octroi par client/connecteur/opération, `custom_api_call` exclu sauf mention ; kv cloisonné par connecteur ; description cassée de `auth` dans `openapi.yaml` corrigée.
- **P10.3** : `adapters/kv-redis` (ioredis) et `adapters/secrets-openbao` (KV v2, AppRole ou jeton, préfixe non franchissable), testés sur Redis 7.0 et OpenBao 2.7.4 réels ; CI adaptée (non exécutée).

## 2026-12-27 — P10.4 et bout en bout
- **P10.4** : connecteur `custom/ldap` (8 actions, opérations bornées à la base DN, mots de passe RFC 3062, StartTLS imposé), 6 tests dont 5 sur slapd réel. Catalogue : 764 connecteurs.
- **E2E** `tools/e2e.mjs` : API → `secretRef` (OpenBao) → connecteur isolé → LDAP, sans secret dans les journaux.
- **Corrigé** : adaptateurs non résolus par nom de paquet (ajoutés aux dépendances racine) ; `HEALTHCHECK` du Dockerfile sur `/health` au lieu de `/healthz`.
- **À traiter en P11** : `internalHttp` lève le blocage réseau privé pour tout le registre ; préférer `egress.allow`.
- CI (slapd + E2E) écrite mais non exécutée ; Dockerfile toujours non construit.

## 2026-12-27 — P10.5
- `adapters/files-s3` : URL signée, téléchargement forcé, taille bornée ; 3 tests sur serveur compatible S3 (moto). Non testé sur AWS ni MinIO.

## 2026-12-27 — P10.6
- **P10.6** : connecteur `custom/keycloak-admin` (11 actions, aucune attribution de rôle), testé sur Keycloak 26.8.4 réel ; adaptateur `identity` vérifié sur le même serveur.
- **Piège** : Keycloak 26.8 exige la portée `kc-admin-api` sur le client de service, sinon 401 sur toute l'API d'administration.
- **E2E** : jeton Keycloak (mode `jwt`, 401/403 vérifiés) → registre → `secretRef` → compte Keycloak, puis compte LDAP. `tools/dev-keycloak.sh` + royaume `tools/keycloak/`. Catalogue : 765.

## 2026-12-28 — push et première CI réelle
- P10.1 à P10.6 poussés sur `main`. Les mentions « CI non exécutée » ci-dessus sont levées.
- **Corrigé** : `ci.yml` était un YAML invalide (expressions `${{ }}` dans des mappings en ligne) : aucun job ne démarrait. `slack` et `math-helper` sont compilés avant les tests du registre.
- Résultat sur `90f21319` : `base` et les 5 tranches verts. Clone propre : 765 connecteurs compilés en strict.

## 2026-12-28 — P10.7 télémétrie
- Cœur instrumenté avec `@opentelemetry/api` (sans effet sans SDK) ; `adapters/telemetry-otel` (OTLP/HTTP, échantillonnage, propagation W3C), activé par `telemetry:` dans `registry.yaml`.
- Tests : export OTLP vers un faux collecteur avec trace appelante ; spans sans entrée ni secret. Non testé contre un collecteur OpenTelemetry réel (à faire avec le compose). Les connecteurs n'émettent pas leurs propres spans (workers isolés).

## 2026-12-28 — P10.8 SpacetimeDB
- `connectors/custom/spacetimedb` : `call_reducer` (liste fermée optionnelle), `sql_query` (SELECT seul), `get_schema`. 4 tests dont 3 sur SpacetimeDB 2.19.0 réel avec le module `tools/spacetimedb-module`. Catalogue : 766.
- Limites : pas d'abonnement temps réel (triggers) ; entiers > 2^53 arrondis.

## 2026-12-28 — P10.9 démonstration conteneurisée
- `deploy/demo/` : compose (registre, Keycloak, OpenLDAP, Redis, OpenBao, S3 moto, collecteur OTel) et test `smoke` ; job CI `demo` qui construit l'image et vérifie le tout.
- **Corrigé** : `.dockerignore` (`**/test`) retirait `sdk/src/lib/test`, réexporté par le SDK : l'image ne pouvait pas compiler.
- Avant push : contexte Docker rejoué (766 compilés) et démo répétée en natif, en mode production. Le câblage des conteneurs n'est validé que par la CI (registres d'images inaccessibles en local), avec l'accord du propriétaire.
- S3 : moto (simulation), les images officielles MinIO n'étant plus une base sûre.

## 2026-12-28 — P11.1 réseau interne
- `ports.internalHttp` devient une liste fermée de connecteurs ; `true` (ouverture pour les 766) est refusé au démarrage. Test : un connecteur non listé n'atteint pas une adresse privée. Changement incompatible assumé avant la v1.0.

## 2026-12-28 — P11.2 vulnérabilités critiques
- `elliptic` 6.6.1 (override), `couchbase` 4.8.1 (`tar` corrigé), pilote `mongodb` 7.10.1. Plus aucune critique ; l'audit échoue désormais sur toute critique.
- MongoDB : 2 tests sur serveur réel 8.0 (`tools/dev-mongodb.sh`, job CI). `couchbase` et `mailchain` : compilés et chargés, **non testés** contre un service.
- Le pilote 7 exige Node >= 20.19.

## 2026-12-29 — P11.3 schéma du catalogue
- `docs/spec/connector.schema.json` (JSON Schema 2020-12) et `tools/validate-catalog.mjs` (`bun run check:catalog`, CI) : schéma, unicité des opérations, `index.json` à jour, une fiche par dossier.
- **Noms d'opérations corrigés (incompatible, avant v1.0)** : 15 actions `woocommerce` « Create Coupon » → `create_coupon_form` (etc.) ; triggers `woocommerce` préfixés d'un `$` littéral (coquille héritée) ; `chargekeep` `addOrUpdateContact(extended)` → `addOrUpdateContactExtended` ; `krisp-call` `OutboundSMS/MMS` → `outboundSmsMms`.

## 2026-12-29 — P11.4 lint et journaux des connecteurs
- `bun run lint:connectors` (CI) : pas d'identifiant ni de secret dans `console.*`, aucun import d'un autre connecteur.
- **Corrigé** : `moonclerk`, `oncehub`, `simpliroute` journalisaient la clé d'API.
- **Corrigé** : en mode isolé, les avertissements des connecteurs étaient perdus ; `console.warn/error` sont relayés, secrets et jetons masqués, 50 au plus par exécution. `log/info/debug` restent ignorés.
- **Écarté** : retrait en masse des `console.*` (des diagnostics voulus sont vérifiés par les tests).
- **Dette** : environ 1 900 imports `src/lib` → `src/index` (cycles) ; la règle n'est pas activée. En mode non isolé, la console n'est pas filtrée.

## 2026-12-29 — P11.5 vulnérabilités « high »
- Montées : `snowflake-sdk` 3.5.0, `@qdrant/js-client-rest` 1.17.0, `node-forge` 1.6.0, `basic-ftp` 6.2.8, `linkify-it` 5.0.4, `markdown-it` 14.3.4. High : 50 → 33 (25 → 18 paquets).
- Vérifié : conversion Markdown → ADF de Jira identique (témoin), 176 tests Snowflake simulés (aucun compte réel), Qdrant sur serveur 1.21.0 réel.
- **Corrigé dans `qdrant`** (hérité) : vecteur négatif lu depuis le positif et additionné ; identifiants numériques saisis en texte refusés (ajout et filtre).

## 2026-12-30 — P11.6 typecheck des tests
- `bun run typecheck:tests` (CI) : strict sur `packages/`, `adapters/`, `connectors/custom/` et les tests écrits pour `jira-cloud`, `mongodb`, `qdrant`. 20 erreurs corrigées (fixtures sans `authors`/`description`, type disparu, champ `projectUsage`).
- **Dette** : les tests de connecteurs hérités ne sont pas typés (plus de 3 000 erreurs sur 200 connecteurs, surtout des mocks bâtis sur `project`/`flows`/`connections`). Ils s'exécutent et passent ; à nettoyer avec le code mort, connecteur par connecteur.
