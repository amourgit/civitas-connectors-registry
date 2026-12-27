# Spécification des ports d'hôte (P2)

Un connecteur ne parle à son environnement qu'à travers des **ports**. L'hôte (le service qui embarque le registre) choisit ce qu'il fournit. Implémentation de référence : `createInMemoryPorts()` (`packages/registry/src/ports.ts`). Types : `packages/sdk/src/lib/ports.ts`.

## Capacités

| Capacité | Port | Contrat |
|---|---|---|
| `kv` | `ports.kv` | `get(key)`, `put(key, value, {ttlSeconds?})`, `delete(key)`. Clés opaques. Les connecteurs actuels y accèdent via `context.store` (portée `PROJECT`/`FLOW` préfixée dans la clé). Valeurs JSON. |
| `files` | `ports.files` | `write({name, data, contentType?}) → {id, url}`. L'URL doit être lisible par l'appelant. |
| `secrets` | `ports.secrets` | `resolve(ref) → string`. Référence de secret au lieu d'une valeur en clair dans l'appel. |
| `identity:oidc` | `ports.identity` | `token({audience, scopes?}) → jeton`. Utilisé par les connecteurs AWS/GCP en authentification fédérée. Exposé aux connecteurs existants sous `server.mintOidcToken` (présent seulement si le port existe). |
| `public-url` | `ports.publicUrl` | URL publique du registre (webhooks, redirections). |
| `http:internal` | `ports.internalHttp` | Autorise les adresses privées (connecteurs maison). Politique appliquée par le runtime (P7). |
| `legacy:host-api` | — | **Jamais fourni.** Marque l'usage de l'ancienne API serveur (`server.apiUrl`/`server.token`). Disparaît en P5. |

Toujours présents : `ports.log` (journal structuré) et `ports.clock`.

## Déclaration et disponibilité

- Un connecteur déclare `requires: Capability[]` dans `createConnector({ ... })` .
- Sans déclaration explicite, le catalogue déduit `requires` par analyse statique du code (`inferCapabilities`). La valeur est stockée dans `catalog/index.json` et dans chaque fiche.
- Statuts, calculés à chaque requête contre les ports de l'hôte :
  - `available` : tous les ports requis sont fournis ;
  - `degraded` : le connecteur utilise encore `legacy:host-api` ; certaines actions peuvent échouer ;
  - `unavailable` : au moins un port requis manque. L'API répond **501** `HOST_CAPABILITY_UNAVAILABLE` avec la liste `missing`.
- API : `GET /connectors/:name` renvoie `requires` et `availability` ; `GET /connectors?available=true|false` filtre.

## Principes
1. Aucun port ne mentionne utilisateur, projet, flux ou plateforme.
2. Un port absent n'est jamais simulé : l'appel échoue avec `HostCapabilityError`.
3. Les secrets d'authentification (`auth`) sont fournis par l'appelant à chaque requête ; `secrets` sert à les référencer, pas à les stocker dans le registre.
4. Les ports en mémoire ne conviennent qu'au développement : pour la production, branchez Redis (kv), S3/MinIO (files), un coffre (secrets), Keycloak (identity) via des adaptateurs (P10).

## Tests de contrat
`packages/registry/test/ports.test.ts` vérifie : TTL du kv, alimentation de `context.store`, écriture de fichier, jeton OIDC via le port `identity`, états de disponibilité, refus 501, inférence des capacités et présence de `requires` dans le catalogue.

## Adaptateurs (registry.yaml)

Chaque port peut être fourni par un module exportant `createPort(options)`. Le cœur n'en importe aucun.

```yaml
registries:
  - id: civitas-core
    sources: [{ type: directory, path: connectors }]
    ports:
      identity:
        adapter: '@civitas/adapter-identity-keycloak'
        options:
          issuer: https://sso.example.org/realms/civitas
          clientId: connector-registry
          clientSecret: ${KEYCLOAK_CLIENT_SECRET}
          audiences:
            sts.amazonaws.com: { scope: aws-federation }
```

Une variable absente, un module introuvable ou un port incomplet bloque le démarrage. Sans `ports`, `kv` et `files` restent en mémoire (développement).

`identity-keycloak` : client credentials, cache jusqu'à expiration, liste fermée d'audiences, et vérification du claim `aud` du jeton obtenu (mapper d'audience requis côté Keycloak).

```yaml
    ports:
      kv:
        adapter: '@civitas/adapter-kv-redis'
        options: { url: '${REDIS_URL}', prefix: 'civitas-core:' }
      secrets:
        adapter: '@civitas/adapter-secrets-openbao'
        options:
          address: https://bao.example.org
          prefix: registry
          auth: { roleId: '${BAO_ROLE_ID}', secretId: '${BAO_SECRET_ID}' }
```

L'AppRole ne doit avoir que `read` sur `secret/data/registry/*`. Tests sur serveurs réels : `REDIS_URL=… BAO_ADDR=… bun run test` (ignorés sinon). L'usage de `auth.secretRef` est décrit dans `docs/INTEGRATION.md`.

```yaml
      files:
        adapter: '@civitas/adapter-files-s3'
        options:
          bucket: civitas-registry
          endpoint: http://minio:9000   # absent pour AWS
          credentials: { accessKeyId: '${S3_KEY}', secretAccessKey: '${S3_SECRET}' }
```

L'URL renvoyée est signée et expire (`urlExpiresSeconds`, 1 h par défaut). Le bucket est créé par l'exploitant ; prévoyez une règle de cycle de vie sur le préfixe `connectors/`.
