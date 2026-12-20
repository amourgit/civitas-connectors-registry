# Annexes

## A. Inventaire des couplages (mesures du 2026-12-20)

Reproduire avec `tools/audit-activepieces.sh` (à créer en P0). Commandes de référence :

```bash
# URLs par domaine (hors catalogue généré)
grep -rIhoiE "https?://[a-z0-9.-]*activepieces[a-z0-9./_-]*" connectors packages \
  --include=*.ts --include=*.json --include=*.md --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=catalog \
  | sed -E 's#(https?://[^/]+).*#\1#' | tr A-Z a-z | sort | uniq -c | sort -rn
```

### A.1 URLs

| Domaine | Occurrences | Nature |
|---|---|---|
| `cdn.activepieces.com` | 782 (673 `index.ts`) | logos |
| `cloud.activepieces.com` | 167 | redirection OAuth (`snowflake` en dur ; `youtube`, `wrike`, `teamleader`, `netlify`, `capsule-crm` en documentation), URL par défaut du connecteur `activepieces`, le reste dans des tests |
| `www.activepieces.com` | 62 | exemples de données |
| `activepieces.com` | 5 | exemples |
| `activepieces.mattermost.com`, `activepieces-test.myshopify.com`, `activepieces.formstack.com`, `activepieceshelp.zendesk.com` | ≈ 15 | instances d'exemple et de test |
| `github.com/activepieces/…` | 1 | lien de documentation (`microsoft-teams-bot`) |

### A.2 Identité réseau

| Valeur | Où |
|---|---|
| `?used-with-activepieces=` | `kizeo-forms` : 10 requêtes (`common/index.ts`, `actions/*list*`) |
| `User-Agent: activepieces` | `bubble` (5 actions), `pinch-payments` (`common/client.ts`) |
| `third_party: 'ActivePieces '` | `kizeo-forms` : 6 triggers |
| Noms de webhooks `Activepieces…` | `formbricks`, `folk`, `sendinblue`, `letmepost`, `hubspot` (`new-company-property-change`), `microsoft-teams` (2 triggers) |
| `RoleSessionName: 'activepieces-execution'` | `amazon-lambda`, `amazon-bedrock` |
| Graine HMAC `'activepieces'` | `microsoft-excel-365` (`updated-row.ts`) : modifier change les empreintes de ligne, à traiter avec précaution |
| Délimiteur multipart `----ActivepiecesBika` | `bika` |

### A.3 Contexte d'exécution (capacités moteur)

| Élément | Utilisateurs principaux |
|---|---|
| `server.apiUrl`, `server.token` | `tables` (17+17), `subflows`, `ai` (2+2), `amazon-s3`, `google-cloud-storage`, `cloudconvert`, `iloveapi`, `recall-ai`, `slack`, `opnform`, `matrix`, `docusign`, `flow-helper` |
| `mintOidcToken` | `amazon-bedrock`, `aws-bedrock`, `amazon-s3`, `amazon-redshift`, `amazon-secrets-manager`, `amazon-textract`, `google-cloud-storage` |
| `context.flows`, `context.run.*`, waitpoints | `subflows`, `webhook`, `flow-helper`, `mcp`, `approval`, `delay` |
| `context.project`, `context.tags`, `context.agent` | `flow-helper`, `tags`, connecteurs d'agents |
| En-têtes `ap-*` | `ap-parent-run-id`, `ap-fail-parent-on-failure`, `ap-raw-payload`, `ap-qa-tag` (tests) |

À préciser en P1 (le comptage actuel mélange usages de fichier et d'API) : la liste exacte par connecteur sera produite dans l'inventaire CSV.

### A.4 Paquets de base

| Paquet | Fichiers à retirer ou refondre |
|---|---|
| `types` | `flow-contracts`, `flows`, `tables`, `forms`, `agents`, `mcp-piece`, `engine`, `engine-tools`, `execution`, `execution-contracts`, une partie de `trigger` et `piece` ; `ai-providers` (crédits hébergés `HOSTED_*`), `app-connection` (à remplacer par des types d'auth) |
| `utils` | `ai-step`, identifiants de flux et projet, `base-model` si inutilisé |
| `sdk` | contexte (`flows`, `run`, `tags`, `agent`, `project`, `server`, `generateResumeUrl`, `step`, `output`), `minimumSupportedRelease` (813 occurrences), `PieceType`/`PackageType`, traduction à l'ancien format |
| `registry` | `createDefaultHost` (renommer, retirer les champs moteur), API à clé unique |

### A.5 Connecteurs de catégorie D (retrait proposé)

`core` : `approval`, `connections`, `delay`, `forms`, `manual-trigger`, `schedule`, `store`, `subflows`, `tables`, `tags`, `webhook`.
`community` : `flow-helper`, `mcp`, `activepieces`.
Conserver (E, à qualifier) : `data-mapper`, `data-summarizer`, `file-helper`, `date-helper`, `csv`, `crypto`, `http`, `graphql`, `sftp`, `smtp`, `text-helper`, `math-helper`, `xml`, `pdf`, `qrcode`, `image-helper`, `word-documents`.

---

## B. Structure cible et conventions

- Nom du dossier = nom court du connecteur = suffixe du paquet `@civitas/connector-<nom>`.
- Un connecteur n'importe que `connector-sdk` et `connector-kit` ; jamais un autre connecteur, jamais `index.ts` depuis `lib/`.
- Les authentifications vivent dans `src/lib/auth.ts`.
- Métadonnées obligatoires : nom d'affichage, description, catégories, propriétaire, `requires`, icône, version.
- Un test de fumée par connecteur au minimum (chargement + une action simulée).

---

## C. Contrats

### C.1 Ports d'hôte (TypeScript, extrait)

```ts
export type Capability =
  | 'kv' | 'files' | 'secrets' | 'public-url' | 'http:internal' | 'identity:oidc'

export interface HostPorts {
  log: { info(msg: string, f?: object): void; warn(msg: string, f?: object): void; error(msg: string, f?: object): void }
  kv?: { get<T>(key: string): Promise<T | null>; put<T>(key: string, value: T, opts?: { ttlSeconds?: number }): Promise<void>; delete(key: string): Promise<void> }
  files?: { write(p: { name: string; data: Uint8Array | AsyncIterable<Uint8Array>; contentType?: string }): Promise<{ id: string; url: string }> }
  secrets?: { resolve(ref: string): Promise<string> }
  identity?: { token(p: { audience: string; scopes?: string[] }): Promise<string> }
  publicUrl?: string
  clock: { now(): Date }
}

export interface ExecutionContext<Input, Auth> {
  auth: Auth
  input: Input
  ports: Partial<HostPorts>      // limité aux capacités déclarées par le connecteur
  signal: AbortSignal
  requestId: string
  idempotencyKey?: string
}
```

### C.2 Déclaration d'un connecteur

```ts
export const kizeoForms = createConnector({
  id: 'kizeo-forms',
  displayName: 'Kizeo Forms',
  description: '…',
  categories: ['forms'],
  owner: 'civitas',
  icon: 'asset:logos/kizeo-forms.png',
  auth: kizeoAuth,
  requires: ['public-url'],
  actions: [...],
  triggers: [...],
})
```

### C.3 API v1 (aperçu)

| Méthode et route | Portée | Rôle |
|---|---|---|
| `GET /v1/registries` | read | registres servis par cette instance |
| `GET /v1/connectors?capability=&category=&available=` | read | catalogue paginé |
| `GET /v1/connectors/{id}` | read | détail, schéma JSON, statut de disponibilité |
| `POST /v1/connectors/{id}/auth:validate` | execute | validation d'identifiants |
| `POST /v1/connectors/{id}/actions/{action}:run` | execute | exécution (en-têtes `Idempotency-Key`, `X-Request-Id`) |
| `POST /v1/connectors/{id}/properties/{prop}:options` | execute | options dynamiques |
| `POST /v1/connectors/{id}/triggers/{trigger}:{enable,disable,test,run,handshake}` | execute | cycle de vie d'un trigger |
| `GET /healthz`, `GET /readyz`, `GET /metrics` | aucune (réseau interne) | exploitation |

Erreurs : `application/problem+json` avec `type`, `title`, `status`, `code`, `requestId`.

### C.4 Configuration d'un registre (extrait)

```yaml
id: civitas-core
auth:
  issuer: https://keycloak.example/realms/civitas
  audience: connector-registry
  jwksUri: https://keycloak.example/realms/civitas/protocol/openid-connect/certs
sources:
  - { type: directory, path: connectors/utility }
  - { type: directory, path: connectors/custom }
  - { type: npm, scope: "@civitas", registry: https://npm.internal }
policy:
  allow: ["*"]
  deny: ["amazon-*"]
  limits: { timeoutMs: 30000, maxTimeoutMs: 900000, maxOutputBytes: 5242880, memoryMb: 256 }
egress:
  blockPrivate: true
  internalAllow: { ldap: ["ldap.internal:636"], spacetimedb: ["stdb.internal:3000"] }
assets: { baseUrl: https://cdn.example/connectors }
identity: { clientName: civitas-connectors, clientUrl: https://civitas.example }
```

---

## D. Porte « sans Activepieces »

Exécutée en CI sur l'arbre, les paquets construits et les images. Insensible à la casse.

Dénylist de termes : `activepieces`, `active-pieces`, `activepiece`, `@activepieces/`, `cdn.activepieces`, `cloud.activepieces`, `ap-parent-run`, `ap-fail-parent`, `ap-raw-payload`, `AP_`.
Dénylist de concepts (identifiants) : `FlowRun`, `flowVersion`, `PopulatedFlow`, `Waitpoint`, `TableAutomation`, `HOSTED_`, `PieceType`, `PackageType`, `minimumSupportedRelease`.

Exceptions explicites et seules autorisées : `LICENSE`, `NOTICE.md`, `docs/reforme/**` (historique de la réforme), `docs/PORTAGE.md` (guide de portage amont).
Une exception ne se crée que par modification revue de `tools/denylist.allow`.

```bash
# principe
git grep -nIiE "$(paste -sd'|' tools/denylist.txt)" -- . ':!LICENSE' ':!NOTICE.md' ':!docs/reforme' ':!docs/PORTAGE.md' && exit 1 || exit 0
```

---

## E. Glossaire de renommage

| Ancien | Nouveau |
|---|---|
| `Piece` / `piece` | `Connector` / `connector` |
| `createPiece` | `createConnector` |
| `PieceAuth` / `PieceAuthProperty` | `ConnectorAuth` / `ConnectorAuthProperty` |
| `PieceCategory` | `ConnectorCategory` |
| `PiecePropertyMap` / `PieceProperty` | `ConnectorPropertyMap` / `ConnectorProperty` |
| `PieceMetadata` (+ `Summary`, `Model`) | `ConnectorMetadata` (+ `Summary`) |
| `PieceType`, `PackageType` | supprimés |
| `minimumSupportedRelease` | supprimé |
| `aiMetadata` | `usageHints` (D12) |
| `AppConnection*` | `Credential*` (types d'auth seulement) |
| `ServerContext`, `server.token` | supprimés ; remplacés par `ports` |
| `mintOidcToken` | `ports.identity.token` |
| `createDefaultHost` | `createInMemoryPorts` |
| `HOSTED_*`, `HostedProvider*`, `AIProviderName.HOSTED` | supprimés |
| `PieceServerContextError` | `HostCapabilityError` |
| Paquets `@civitas/connector-sdk`, `-common`, `-types`, `-utils` | `@civitas/connector-sdk`, `-kit`, `-schema`, (utils absorbés dans `kit`) |
| Dossiers `connectors/core`, `connectors/community` | `connectors/utility`, `connectors/services` |
| Catalogue `catalog/` | inchangé (schéma JSON v2) |

Règle de texte : « Activepieces » dans une description ou un message se remplace par « le registre » (action technique) ou « votre hôte » (configuration) ; aucun nom de produit remplaçant n'est introduit.
