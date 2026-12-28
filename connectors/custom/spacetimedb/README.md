# SpacetimeDB

Authentification (ou secret du coffre) : `{ "type": "CUSTOM_AUTH", "props": { "baseUrl", "database", "token", "allowedReducers"? } }`.

- Utilisez une identité dédiée : le propriétaire de la base peut lire les tables privées.
- `allowedReducers` (dans le secret) limite les écritures ; `sql_query` est en lecture seule.
- Serveur interne : ajoutez `hôte:port` à `egress.allow`.

Tests réels : `tools/dev-spacetimedb.sh` puis `SPACETIMEDB_URL=http://127.0.0.1:3300 bun run test`.
