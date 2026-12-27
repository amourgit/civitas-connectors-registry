# État de la réforme et reprise (2026-12-26)

Document de passage de relais. Lire d'abord : [00-REFORME.md](00-REFORME.md) (objectifs, décisions D1–D12), [01-PLAN-PHASES.md](01-PLAN-PHASES.md) (phases détaillées), [journal.md](journal.md) (historique exact de ce qui a été fait et vérifié).

## Avancement : P0 à P9 terminées, P10 à P12 restantes
| Phase | État | Où lire |
|---|---|---|
| P0 base, outils d'audit | fait | `journal.md`, `tools/audit-activepieces.sh` |
| P1 inventaire, retrait des connecteurs liés au moteur | fait (14 retirés + `ai`, `actualbudget`) | `P1-registre-des-decisions.md`, tags `archive/*` |
| P2 ports d'hôte et capacités | fait | `docs/spec/ports.md` |
| P3 SDK `Connector*`, contexte neutre | fait (schéma JSON reporté en P11) | `docs/spec/context.md` |
| P4 purge `types`/`utils` | fait | `journal.md` |
| P5 textes/identité/`requires`/`authors` | fait | `P5-P6-notes.md`, `tools/codemods/` |
| P6 logos (`asset:`), i18n réduit | fait, **logos non téléchargés** | `P5-P6-notes.md`, `tools/fetch-logos.mjs` |
| P7 runtime isolé | fait | `docs/spec/runtime.md` |
| P8 API v1, Keycloak (JWT), OpenAPI | fait | `openapi/openapi.yaml`, `docs/INTEGRATION.md` |
| P9 multi-registres, versions, lock signé, SBOM, audit | fait | `docs/spec/distribution.md`, `docs/security/DEPENDANCES.md` |
| P10 adaptateurs + connecteurs maison | **en cours** : P10.1 à P10.4 faits (ports configurables, identity Keycloak, `secretRef`, kv Redis, secrets OpenBao, connecteur LDAP, E2E `tools/e2e.mjs`) ; reste files S3, OTel, connecteurs Keycloak/SpacetimeDB, compose, E2E avec vrai Keycloak (jwt) | plan §P10, `journal.md` |
| P11 qualité (contrats, sécurité, perf) | **à faire** | plan §P11 |
| P12 documentation, release `v1.0.0` | **à faire** | plan §P12 |

Chiffres actuels : 763 connecteurs, 14 618 actions, 1 659 triggers. Paquets : `sdk`, `common`, `types`, `utils`, `registry` (`packages/`). Tests : registre 65, sdk 53, common 18, utils 16 ; tous les tests de connecteurs verts.

## Environnement et pièges connus
- Machine de dev : 1 CPU, 3 Go, **300 s max par commande** : tout traitement long se fait par lots (`tools/build-batch.sh <début> 40`, `tools/typecheck-batch.sh`, `tools/test-connectors.sh <début> <nombre>` avec `SKIP=hubspot`). `hubspot` : lancer seul (≈ 2 min).
- Réseau limité : npm/GitHub oui, **CDN d'origine des logos non**.
- Après tout changement de `packages/*` : reconstruire (`bun run build:base` ou `tsc -p tsconfig.lib.json` + `cp package.json dist/` dans chaque paquet), puis les connecteurs concernés, puis régénérer le catalogue : `rm -rf catalog && tsx --tsconfig tsconfig.base.json tools/generate-catalog.ts 0 100000 && … merge`.
- Les tests d'isolation du registre compilent le paquet (global setup) et lancent de vrais workers.
- Test flaky sous forte charge CPU : `salesforce/test/deadline-and-bad-body.test.ts` (passe avec `--testTimeout=30000`).
- Ne **jamais** utiliser `pkill -f` avec un motif présent dans sa propre commande (il tue le shell).
- Rebrand : la porte `bun run check:brand` doit rester verte ; exceptions assumées dans `tools/denylist.allow` (connectuc, opnform, krisp-call = identifiants imposés par ces fournisseurs).

## Reste à faire (détail)
### P10 — adaptateurs d'écosystème et connecteurs maison
1. Paquets `adapters/*` séparés (jamais importés par `registry-core`) : `adapter-keycloak` (port `identity` : échange de jeton / client credentials ; la validation JWT existe déjà dans `packages/registry/src/auth.ts`), `adapter-kv-redis` (port `kv`, TTL), `adapter-files-s3` (S3/MinIO), `adapter-secrets-vault` (Vault/OpenBao ou base chiffrée, `secretRef`), `adapter-otel` (traces).
2. `PortsFactory` configurable dans `registry.yaml` (aujourd'hui uniquement des ports en mémoire, `config.ts`).
3. Connecteurs maison dans `connectors/custom/` via `node tools/create-connector.mjs` : **LDAP** (recherche, lecture, création, modification, désactivation), **Keycloak admin** (utilisateurs, groupes, rôles), **SpacetimeDB** (reducers, requêtes) — *confirmer que « spacedb » = SpacetimeDB*. Utiliser des bibliothèques existantes (ex. `ldapts`, client HTTP Keycloak, SDK SpacetimeDB). Autoriser leur réseau interne par `egress.allow` ou le port `http:internal`.
4. Environnement `docker compose` de démonstration (Keycloak, OpenLDAP, Redis, MinIO, registre, collecteur OTel) + test E2E : appelant avec jeton Keycloak → création d'un utilisateur LDAP via le connecteur maison, secret fourni par l'adaptateur.
5. Optionnel : connecteur « IA multi-fournisseurs » neutre pour remplacer `ai` (retiré), basé sur le Vercel AI SDK ; vos agents IA appellent déjà les connecteurs via l'API (`usageHints` conservé dans les métadonnées).

### P11 — qualité
Suite de contrats par connecteur (génération d'un **schéma JSON** des fiches `catalog/connectors/*.json` + validation), règles de lint (`no-platform-terms`, `no-cross-connector-import`, pas d'import de `index.ts` depuis `lib/`, `no-secret-logging`), typecheck **des tests** (helpers aux anciens champs de contexte), budgets de performance (démarrage avec ~760 connecteurs, latence à froid/chaud), pool de workers préchauffés (≈ 5 exéc./s aujourd'hui), fuzzing des entrées, nettoyage du code mort (caches AWS supprimés : `credentialsCache`/`takeFreshCredentials` dans `amazon-lambda`), clés i18n orphelines, vulnérabilités restantes (**3 critiques** : `couchbase`/tar, `mailchain`/elliptic, `mongodb` ≥ 7.8 → montée de majeure ou retrait : voir `docs/security/DEPENDANCES.md`), revue des connecteurs de catégorie E (`docs/reforme/inventaire-connecteurs.csv`, p. ex. `wedof`, `slack`), licences sans déclaration (6 paquets, `node tools/licenses.mjs`).

### P12 — documentation et release
Réécrire `docs/CONNECTOR-GUIDE.md`, créer `docs/PORTAGE.md` (récupérer de futurs connecteurs amont sans réintroduire le couplage, avec les codemods `tools/codemods/`), guide d'exploitation (déploiement, sauvegarde, rotation des clés, mise à jour), politique de versions et dépréciation, **tester le `Dockerfile`** (jamais construit), vérifier que la **CI GitHub tourne réellement** (jamais exécutée ; le jeton doit avoir la permission « Workflows »), tag `v1.0.0`, image signée, plan de retour arrière.

## Décisions et points ouverts à demander au propriétaire
- Logos : télécharger depuis une machine autorisée (`LOGO_SOURCE=… bun run fetch:logos`) **après** vérification des droits (marques de tiers).
- Retraits décidés : connecteurs `ai` (délégué à la plateforme), `actualbudget` (GPL-3.0 transitif). Restaurables via `git checkout archive/<tag> -- connectors/community/<nom>`.
- Fédération multi-registres distants : non implémentée (routage multi-registres interne uniquement).

## Règles de travail du propriétaire
Réponses courtes et orientées code ; petit bilan en fin de session ; travail directement sur `main`, sans branche ; `git pull` avant tout push ; validation réelle (build strict, lint, tests, porte de marque) **avant** chaque push, jamais contournée ; ne pas pousser si elle ne peut pas tourner.
