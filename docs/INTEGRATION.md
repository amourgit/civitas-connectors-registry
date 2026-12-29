# Intégrer le registre dans la stack microservices

1. **Déploiement** : image Docker unique (`docker compose up`), un `REGISTRY_API_KEY` par environnement, derrière votre reverse proxy. Sans état : scalable horizontalement.
2. **Appel** : les services envoient `auth` et `input` par requête (voir README). Récupérez les schémas de formulaire via `GET /connectors/:name`.
3. **Persistance** (triggers, `context.store`) : fournissez une `PortsFactory` (ports `kv`, `files`, `secrets`, `identity`) branchée sur Redis/Postgres/S3/Keycloak via la bibliothèque `@civitas/connector-registry`, ou embarquez le registre dans un service dédié.
4. **Webhooks** : renseignez `REGISTRY_PUBLIC_URL`, les URLs de triggers sont `<url>/webhooks/<connecteur>/<trigger>` (à router vers `POST /connectors/:name/triggers/:trigger/run`).
5. **Logos** : `CONNECTORS_ASSETS_BASE_URL` pour servir les icônes depuis votre CDN.

## Authentification par Keycloak
1. Créer un client confidentiel par microservice appelant (`Service accounts enabled`, flux *client credentials*).
2. Créer des *client scopes* `connectors:read`, `connectors:execute` (et `connectors:admin` pour l'exploitation) et les attribuer aux clients.
3. Ajouter à chaque client un *mapper* « Audience » dont la valeur est l'identifiant du registre (`AUTH_AUDIENCE`).
4. Démarrer le registre avec `AUTH_ISSUER=https://<keycloak>/realms/<realm>` ; les clés publiques sont lues sur le JWKS du realm et suivent la rotation.
5. Restreindre un client à certains connecteurs ou lui fixer un quota : `POLICY_FILE` (voir `policy.example.json`, clé = `azp` du jeton).

Le registre n'enregistre aucun utilisateur : l'identité transmise est celle du service appelant. Si un service agit pour le compte d'une personne, c'est à lui d'appliquer ses propres droits et de fournir au connecteur les identifiants adaptés (`auth`).

## Secrets par référence (`auth.secretRef`)

```json
{ "clients": { "svc-rh": { "secrets": [
  { "ref": "ldap/*", "connectors": ["ldap"], "operations": ["search", "create_user", "auth:validate"] }
] } } }
```

- Refusé par défaut ; la règle `default` n'accorde jamais de secret.
- `auth` doit valoir exactement `{ "secretRef": "…" }`.
- Sans `operations`, tout est permis sauf `custom_api_call`. Listez les opérations pour les secrets sensibles.

## Traces OpenTelemetry

Au premier niveau de `registry.yaml` :

```yaml
telemetry:
  adapter: '@civitas/adapter-telemetry-otel'
  options: { endpoint: 'http://collecteur:4318/v1/traces', serviceName: connector-registry, sampleRatio: 1 }
```

Un span `connector.<action|trigger|options|validate>` par exécution, rattaché au `traceparent` de l'appelant. Attributs : connecteur, type, opération, identifiant de requête, code d'erreur ; jamais d'entrée, de sortie, de secret ni de message. Les métriques restent sur `/metrics`.

## Contrat du catalogue

Chaque fiche de `catalog/connectors/` respecte `docs/spec/connector.schema.json`. Les noms d’opération correspondent à `^[A-Za-z0-9][A-Za-z0-9_.-]*$` : ils s’emploient tels quels dans les URL.
