# Contrat d'exécution d'un connecteur (SDK 1.0)

Défini dans `packages/sdk/src/lib/context/index.ts`. Un connecteur ne reçoit que ceci.

## Action — `ActionContext`
| Champ | Rôle |
|---|---|
| `auth` | valeur d'authentification fournie par l'appelant à chaque requête |
| `propsValue` | entrées de l'action, validées et complétées par leurs valeurs par défaut |
| `store` | port `kv` (portées `StoreScope.SHARED` et `StoreScope.SUBSCRIPTION`) |
| `files` | port `files` (`write` renvoie une URL, `upload` renvoie `{id, url}`) |
| `server` | `{ publicUrl, mintOidcToken? }` — `mintOidcToken` n'existe que si l'hôte fournit le port `identity` |
| `requestId` | identifiant de corrélation de la requête |
| `idempotencyKey` | clé d'idempotence fournie par l'appelant (optionnelle) |
| `log` | journal structuré (`info`, `warn`, `error`) |

## Trigger
Contexte commun + `subscriptionId` (identifiant stable de l'abonnement, fourni par l'appelant), `isResubscribe`, selon la stratégie :
- **polling** : `setSchedule(...)` (suggestion de fréquence renvoyée à l'appelant, qui orchestre) ;
- **webhook** : `webhookUrl`, `payload` ;
- **app webhook** : `webhookUrl`, `payload`, `app.createListeners(...)`.

Opérations exposées par l'API : `enable`, `disable`, `test`, `run`, `handshake`.

## Supprimé par rapport à l'amont
`flows`, `project`, `tags`, `agent`, `run` (stop, respond, pause, attentes), `step`, `output`, `executionType`, `resumePayload`, `generateResumeUrl`, `connections`, `server.apiUrl`, `server.token`, `onStart`, `minimumSupportedRelease`, `contextInfo`, types de paquet et de plateforme. Les actions d'approbation interactive (Slack, Teams, Discord, Gmail, Outlook, Telegram) et les modes « attendre la fin » reposant sur des attentes du moteur ont été retirés ou réécrits en interrogation interne (GitHub, AssemblyAI).
