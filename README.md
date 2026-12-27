# CIVITAS Connectors Registry

Registre de connecteurs **autonome** : un SDK, **763 connecteurs** (14 618 actions, 1 659 triggers) et un service HTTP pour les exécuter depuis n'importe quel microservice. Dérivé de la couche « connecteurs » d'un projet open source sous licence MIT (voir [NOTICE.md](NOTICE.md)), sans moteur de workflow, serveur ni interface.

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
bun run build            # paquets de base + 763 connecteurs (long : traité par lots)
REGISTRY_API_KEY=secret bun run serve     # API sur :4100
```

Ou avec Docker : `REGISTRY_API_KEY=secret docker compose up --build`.

## API HTTP v1

Spécification complète : [openapi/openapi.yaml](openapi/openapi.yaml) (OpenAPI 3.1, testée contre le serveur). Authentification : jeton d'accès OIDC (Keycloak) en `Authorization: Bearer`, portées `connectors:read`, `connectors:execute`, `connectors:admin`. Le registre ne connaît que des clients techniques (`azp`), pas d'utilisateurs ni de rôles métier.

| Route | Portée | Rôle |
|---|---|---|
| `GET /healthz`, `GET /readyz` | — | vivacité, disponibilité |
| `GET /metrics` | admin | métriques Prometheus |
| `GET /v1/registries` | read | registres servis |
| `GET /v1/connectors?q=&category=&capability=&available=&limit=&cursor=` | read | catalogue paginé (filtré par la politique du client) |
| `GET /v1/connectors/{id}` | read | description complète, `requires`, `availability` |
| `POST /v1/connectors/{id}/auth:validate` | execute | validation d'identifiants |
| `POST /v1/connectors/{id}/actions/{action}:run` | execute | exécution (`Idempotency-Key`, `X-Request-Id`, `X-Timeout-Ms`) |
| `POST /v1/connectors/{id}/(actions\|triggers)/{nom}/properties/{prop}:options` | execute | options dynamiques |
| `POST /v1/connectors/{id}/triggers/{trigger}:(enable\|disable\|test\|run\|handshake)` | execute | cycle de vie d'un trigger |

```bash
TOKEN=$(curl -s -d grant_type=client_credentials -d client_id=svc-agents -d client_secret=… \
  https://keycloak.example/realms/civitas/protocol/openid-connect/token | jq -r .access_token)
curl -s -X POST localhost:4100/v1/connectors/math-helper/actions/addition_math:run \
  -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"input":{"first_number":2,"second_number":40}}'
# {"output":42,"requestId":"…","durationMs":…}
```

Erreurs : `application/problem+json` (RFC 9457) avec `code`, `detail`, `requestId` (400 entrée invalide, 401 jeton, 403 portée ou politique, 404, 413, 429 + `Retry-After`, 501 capacité d'hôte absente, 502/504 échec ou délai du connecteur).

## Plusieurs registres, versions et intégrité

Voir [docs/spec/distribution.md](docs/spec/distribution.md) : configuration `registry.yaml` (deux registres servis par un même binaire), versions côte à côte (`slack@^2`), manifeste figé et signé (`lock create|sign|verify`), SBOM, licences et audit des dépendances.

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
| `AUTH_ISSUER`, `AUTH_AUDIENCE`, `AUTH_JWKS_URI` | validation des jetons (par défaut JWKS = `<issuer>/protocol/openid-connect/certs`). Obligatoires hors développement |
| `MODE=development` + `AUTH_MODE=apikey\|none` (+ `REGISTRY_API_KEY`) | authentification de développement, refusée sinon |
| `REGISTRY_ID`, `POLICY_FILE` | identifiant du registre ; politique par client ([policy.example.json](policy.example.json)) |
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
