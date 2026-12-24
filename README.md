# CIVITAS Connectors Registry

Registre de connecteurs **autonome** : un SDK, **764 connecteurs** (14 633 actions, 1 660 triggers) et un service HTTP pour les exécuter depuis n'importe quel microservice. Dérivé de la couche « connecteurs » d'un projet open source sous licence MIT (voir [NOTICE.md](NOTICE.md)), sans moteur de workflow, serveur ni interface.

## Structure

```
packages/
  sdk/         contrat d'un connecteur (createConnector, createAction, createTrigger, propriétés, auth)
  common/      client HTTP, OAuth2, validation, helpers partagés par les connecteurs
  types/       types partagés (contexte d'exécution, connexions, triggers)
  utils/       utilitaires sans dépendance métier
  registry/    découverte + métadonnées + exécution + API HTTP + CLI
connectors/
  core/        17 connecteurs utilitaires (http, graphql, csv, texte, maths, ...)
  community/   748 connecteurs de services tiers
  custom/      VOS connecteurs (CIVITAS / EGEN)
catalog/       catalogue statique généré (index.json + une fiche JSON par connecteur)
docs/          architecture, guide d'écriture, intégration, CONNECTORS.md (liste complète)
tools/         build par lots, typecheck, catalogue, génération de connecteur
```

Paquets : `@civitas/connector-sdk | -common | -types | -utils | -registry` et `@civitas/connector-<nom>` pour chaque connecteur.

## Démarrage

```bash
bun install --ignore-scripts
bun run build            # paquets de base + 764 connecteurs (long : traité par lots)
REGISTRY_API_KEY=secret bun run serve     # API sur :4100
```

Ou avec Docker : `REGISTRY_API_KEY=secret docker compose up --build`.

## API HTTP

Toutes les routes, sauf `/health`, exigent l'en-tête `x-api-key` si `REGISTRY_API_KEY` est défini.

| Route | Rôle |
|---|---|
| `GET /health` | état et nombre de connecteurs |
| `GET /metrics` | métriques Prometheus |
| `GET /connectors?search=&category=&available=` | catalogue (résumés, capacités requises, disponibilité) |
| `GET /connectors/:name` | métadonnées complètes : auth, actions, triggers, propriétés, `requires`, `availability` |
| `POST /connectors/:name/auth/validate` | `{auth}` → `{valid}` |
| `POST /connectors/:name/actions/:action/run` | `{auth, input, connections}` → `{output, durationMs}` |
| `POST /connectors/:name/actions/:action/options/:prop` | options d'une liste déroulante / propriétés dynamiques |
| `POST /connectors/:name/triggers/:trigger/:op` | `op` ∈ enable, disable, test, run, handshake |

```bash
curl -s -X POST localhost:4100/connectors/math-helper/actions/addition_math/run \
  -H 'x-api-key: secret' -H 'content-type: application/json' \
  -d '{"input":{"first_number":2,"second_number":40}}'
# {"output":42,"durationMs":1}
```

Erreurs : `{"error":{"code","message","details"}}` (400 entrée invalide, 401 clé, 404 inconnu, 501 capacité d'hôte absente, 502 échec du connecteur).

## Utilisation en bibliothèque

```ts
import { ConnectorRegistry, ConnectorRuntime } from '@civitas/connector-registry'

const registry = ConnectorRegistry.fromRepositoryRoot(process.cwd())
const runtime = new ConnectorRuntime(registry)
await runtime.executeAction({ connector: 'slack', action: 'send_channel_message', auth: { access_token }, input: { channel, text } })
```

## Créer un connecteur

```bash
bun run new:connector mon-service -- --display "Mon Service"   # crée connectors/custom/mon-service
bun install --ignore-scripts && bun run sync:paths
```

Voir [docs/CONNECTOR-GUIDE.md](docs/CONNECTOR-GUIDE.md). Les connecteurs de `custom/` sont chargés automatiquement.

## Configuration

| Variable | Rôle |
|---|---|
| `REGISTRY_API_KEY` | clé API (mode développement ; remplacée par Keycloak en P8) |
| `EXEC_MODE`, `EXEC_*`, `EGRESS_*` | isolation, limites d'exécution et politique réseau : voir [docs/spec/runtime.md](docs/spec/runtime.md) |
| `REGISTRY_PUBLIC_URL` | URL publique (webhooks, logos servis sur `/assets`) |
| `CONNECTORS_CLIENT_NAME` | nom sous lequel le registre s'identifie auprès des services tiers (User-Agent, noms de webhooks) ; défaut `connector-registry` |
| `CONNECTORS_ASSETS_BASE_URL` | base des logos (votre CDN) ; sinon `<REGISTRY_PUBLIC_URL>/assets` |
| `CONNECTORS_ASSETS_DIR` | dossier des logos (défaut `assets/`) ; icône par défaut si un fichier manque |

Logos : `LOGO_SOURCE=<url> bun run fetch:logos` télécharge les images référencées (`asset:logos/...`) vers `assets/logos/`.

## Qualité

`bun run lint`, `bun run typecheck` (strict sur les 764), `bun run test` (paquets), `bun run test:connectors`, `bun run catalog` (régénère `catalog/` et `docs/CONNECTORS.md`), `bun run check:brand` (porte de marque).

## Réforme en cours

Le dépôt est en cours de réforme vers une autonomie totale (registre neutre, sans moteur de workflow) : voir [docs/reforme/00-REFORME.md](docs/reforme/00-REFORME.md) et le [plan par phases](docs/reforme/01-PLAN-PHASES.md).

## Licence

MIT. Voir [LICENSE](LICENSE) et [NOTICE.md](NOTICE.md).
