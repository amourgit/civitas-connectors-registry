# Keycloak Admin

Authentification (ou secret du coffre) : `{ "type": "CUSTOM_AUTH", "props": { "baseUrl", "realm", "clientId", "clientSecret" } }`.

- Créez dans le royaume un client confidentiel avec compte de service ; rôles `realm-management` minimaux : `manage-users`, `view-users`, `query-users`, `query-groups`.
- Keycloak 26.8+ : attribuez au client la portée par défaut `kc-admin-api`, sinon toute l’API d’administration répond 401.
- Aucune action n’attribue de rôle. Attention : un groupe peut en porter ; limitez qui peut appeler `add_user_to_group`.
- Serveur interne : ajoutez `hôte:port` à `egress.allow`.

Tests réels : `tools/dev-keycloak.sh` puis `KEYCLOAK_URL=http://127.0.0.1:8180 bun run test`.
