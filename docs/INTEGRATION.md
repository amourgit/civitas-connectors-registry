# Intégrer le registre dans la stack microservices

1. **Déploiement** : image Docker unique (`docker compose up`), un `REGISTRY_API_KEY` par environnement, derrière votre reverse proxy. Sans état : scalable horizontalement.
2. **Appel** : les services envoient `auth` et `input` par requête (voir README). Récupérez les schémas de formulaire via `GET /connectors/:name`.
3. **Persistance** (triggers, `context.store`) : fournissez une `PortsFactory` (ports `kv`, `files`, `secrets`, `identity`) branchée sur Redis/Postgres/S3/Keycloak via la bibliothèque `@civitas/connector-registry`, ou embarquez le registre dans un service dédié.
4. **Webhooks** : renseignez `REGISTRY_PUBLIC_URL`, les URLs de triggers sont `<url>/webhooks/<connecteur>/<trigger>` (à router vers `POST /connectors/:name/triggers/:trigger/run`).
5. **Logos** : `CONNECTORS_ASSETS_BASE_URL` pour servir les icônes depuis votre CDN.
