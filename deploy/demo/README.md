# Démonstration

```sh
docker compose -f deploy/demo/docker-compose.yml up -d --build
docker compose -f deploy/demo/docker-compose.yml run --rm smoke
docker compose -f deploy/demo/docker-compose.yml down -v
```

Registre sur `http://127.0.0.1:4100`, authentification Keycloak (royaume `civitas-test`). Secrets factices, sans TLS : jamais en production.
