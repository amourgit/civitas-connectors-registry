# État de la réforme et reprise (2026-12-28)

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
| P10 adaptateurs + connecteurs maison | **en cours** : P10.1 à P10.8 faits (SpacetimeDB, télémétrie, ports, identity Keycloak, `secretRef`, kv Redis, secrets OpenBao, files S3, connecteurs LDAP et Keycloak Admin, E2E jwt réel) ; reste docker compose | plan §P10, `journal.md` |
| P11 qualité (contrats, sécurité, perf) | **à faire** | plan §P11 |
| P12 documentation, release `v1.0.0` | **à faire** | plan §P12 |

Chiffres actuels : 766 connecteurs, 14 640 actions, 1 659 triggers. Paquets `packages/` : `sdk`, `common`, `types`, `utils`, `registry` ; `adapters/` : `identity-keycloak`, `kv-redis`, `secrets-openbao`, `files-s3`, `telemetry-otel` ; `connectors/custom/` : `ldap`, `keycloak-admin`, `spacetimedb`. Tests : registre 75, sdk 53, common 18, utils 16, adaptateurs 19 (dont serveurs réels), LDAP 6, Keycloak 7, SpacetimeDB 4, E2E `tools/e2e.mjs`.

**CI verte sur `main` (90f21319)** : job `base` (serveurs réels, E2E) et 5 tranches (typecheck, build, tests ; `hubspot` exclu).

## Environnement et pièges connus
- Serveurs de test : `tools/dev-slapd.sh` (slapd :3890), `tools/dev-keycloak.sh` (Keycloak 26.8.4 :8180, Java 21), OpenBao en mode dev, `redis-server`, `moto_server`. Variables : `BAO_ADDR`, `REDIS_URL`, `S3_ENDPOINT`, `LDAP_URL`, `KEYCLOAK_URL`, `SPACETIMEDB_URL` (`tools/dev-spacetimedb.sh`, :3300) (tests ignorés sinon).
- Keycloak 26.8 : le client de service doit porter la portée `kc-admin-api`, sinon 401 sur toute l'API d'administration. L'import d'un royaume avec `clientScopes` supprime les portées natives.
- Un Keycloak lancé en arrière-plan survit à la commande : l'arrêter (`kill $(pgrep -f 'kc[.]script')`), sinon les essais suivants interrogent l'ancienne instance.
- `.gitignore` : `logs/` a déjà exclu des sources. Valider depuis un clone propre avant une livraison importante.
- Machine de dev : 1 CPU, 3 Go, **300 s max par commande** : tout traitement long se fait par lots (`tools/build-batch.sh <début> 40`, `tools/typecheck-batch.sh`, `tools/test-connectors.sh <début> <nombre>` avec `SKIP=hubspot`). `hubspot` : lancer seul (≈ 2 min).
- Réseau limité : npm/GitHub oui, **CDN d'origine des logos non**.
- Après tout changement de `packages/*` : reconstruire (`bun run build:base` ou `tsc -p tsconfig.lib.json` + `cp package.json dist/` dans chaque paquet), puis les connecteurs concernés, puis régénérer le catalogue : `rm -rf catalog && tsx --tsconfig tsconfig.base.json tools/generate-catalog.ts 0 100000 && … merge`.
- Les tests d'isolation du registre compilent le paquet (global setup) et lancent de vrais workers.
- Test flaky sous forte charge CPU : `salesforce/test/deadline-and-bad-body.test.ts` (passe avec `--testTimeout=30000`).
- Ne **jamais** utiliser `pkill -f` avec un motif présent dans sa propre commande (il tue le shell).
- Rebrand : la porte `bun run check:brand` doit rester verte ; exceptions assumées dans `tools/denylist.allow` (connectuc, opnform, krisp-call = identifiants imposés par ces fournisseurs).

## Reste à faire (détail)
### P10 — adaptateurs d'écosystème et connecteurs maison
Fait : ports configurables, 5 adaptateurs (dont OpenTelemetry), `secretRef`, connecteurs LDAP et Keycloak Admin, E2E.
1. `docker compose` de démonstration (Keycloak, OpenLDAP, Redis, MinIO, OpenBao, registre, collecteur OTel).
2. Optionnel : connecteur IA multi-fournisseurs neutre (Vercel AI SDK).

### P11 — qualité
`internalHttp` lève le blocage du réseau privé pour **tous** les connecteurs d'un registre : à restreindre aux connecteurs qui l'exigent. Suite de contrats par connecteur (génération d'un **schéma JSON** des fiches `catalog/connectors/*.json` + validation), règles de lint (`no-platform-terms`, `no-cross-connector-import`, pas d'import de `index.ts` depuis `lib/`, `no-secret-logging`), typecheck **des tests** (helpers aux anciens champs de contexte), budgets de performance (démarrage avec ~760 connecteurs, latence à froid/chaud), pool de workers préchauffés (≈ 5 exéc./s aujourd'hui), fuzzing des entrées, nettoyage du code mort (caches AWS supprimés : `credentialsCache`/`takeFreshCredentials` dans `amazon-lambda`), clés i18n orphelines, vulnérabilités restantes (**3 critiques** : `couchbase`/tar, `mailchain`/elliptic, `mongodb` ≥ 7.8 → montée de majeure ou retrait : voir `docs/security/DEPENDANCES.md`), revue des connecteurs de catégorie E (`docs/reforme/inventaire-connecteurs.csv`, p. ex. `wedof`, `slack`), licences sans déclaration (6 paquets, `node tools/licenses.mjs`).

### P12 — documentation et release
Réécrire `docs/CONNECTOR-GUIDE.md`, créer `docs/PORTAGE.md` (récupérer de futurs connecteurs amont sans réintroduire le couplage, avec les codemods `tools/codemods/`), guide d'exploitation (déploiement, sauvegarde, rotation des clés, mise à jour), politique de versions et dépréciation, **tester le `Dockerfile`** (jamais construit), actions CI encore en Node 20 (à monter) ; jeton : permission « Workflows » nécessaire, tag `v1.0.0`, image signée, plan de retour arrière.

## Décisions et points ouverts à demander au propriétaire
- Logos : télécharger depuis une machine autorisée (`LOGO_SOURCE=… bun run fetch:logos`) **après** vérification des droits (marques de tiers).
- Retraits décidés : connecteurs `ai` (délégué à la plateforme), `actualbudget` (GPL-3.0 transitif). Restaurables via `git checkout archive/<tag> -- connectors/community/<nom>`.
- Fédération multi-registres distants : non implémentée (routage multi-registres interne uniquement).

## Règles de travail du propriétaire
Réponses courtes et orientées code ; petit bilan en fin de session ; travail directement sur `main`, sans branche ; `git pull` avant tout push ; validation réelle (build strict, lint, tests, porte de marque) **avant** chaque push, jamais contournée ; ne pas pousser si elle ne peut pas tourner.
