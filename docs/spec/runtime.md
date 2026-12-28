# Runtime d'exécution (P7)

Chaque appel (action, validation d'authentification, options dynamiques, opération de trigger) s'exécute dans **un processus enfant** (`packages/registry/src/executor.ts`, `worker.ts`). Le superviseur (processus de l'API) ne charge jamais de code de connecteur lorsqu'un exécuteur est configuré.

## Garanties
| Risque | Mécanisme | Code d'erreur (HTTP) |
|---|---|---|
| Boucle infinie, appel bloqué | délai par exécution, `SIGKILL` | `TIMEOUT` (504) |
| Appelant qui exige un délai excessif | plafond `EXEC_MAX_TIMEOUT_MS` | — |
| Fuite ou excès de mémoire | `--max-old-space-size=EXEC_MEMORY_MB` | `MEMORY_LIMIT` (502) |
| Sortie géante | contrôle dans le worker (`EXEC_MAX_OUTPUT_BYTES`) | `OUTPUT_TOO_LARGE` (502) |
| Entrée géante | contrôle avant tout lancement (`EXEC_MAX_INPUT_BYTES`) | `INPUT_TOO_LARGE` (413) |
| Surcharge | `EXEC_MAX_CONCURRENT` + file `EXEC_MAX_QUEUE`, puis refus | `TOO_MANY_REQUESTS` (429, `Retry-After`) |
| Client déconnecté | annulation propagée, worker tué | `CANCELLED` |
| Plantage du connecteur | exit/signal inattendu, rejet non géré | `WORKER_CRASHED` / `EXECUTION_FAILED` |
| SSRF | filtrage de toute connexion sortante après résolution DNS (adresses privées, locales, réservées, métadonnées cloud) | erreur du connecteur (`EGRESS_BLOCKED`) |
| Fuite de secrets | environnement du parent non transmis ; `auth` transmise par IPC ; masquage `[REDACTED]` (valeur et forme encodée) dans erreurs et journaux | — |
| Rejeu | `Idempotency-Key` : résultat conservé dans le port `kv` (10 min) ; même clé avec une autre entrée refusée | `INVALID_INPUT` (400) |

## Réseau sortant
`EGRESS_BLOCK_PRIVATE` (défaut `true`) et `EGRESS_ALLOW` (liste `hôte:port`, `ip`, ou CIDR) définissent la politique. Les connecteurs maison (LDAP, SpacetimeDB…) ouvrent des exceptions explicites ; `ports.internalHttp: [ldap, …]` dans `registry.yaml` désactive le blocage pour les seuls connecteurs nommés (l'ancienne valeur `true` bloque le démarrage). Préférez `egress.allow`, plus précis.

## Ports
Le worker reçoit des mandataires : `kv`, `files`, `secrets`, `identity` appellent le parent par IPC (le worker n'a pas accès aux implémentations). `log` est relayé et masqué.

## Observabilité
`GET /metrics` (Prometheus, protégé par la clé API) : `registry_executions_total{connector,kind,status}`, `registry_execution_duration_seconds`, `registry_executions_inflight`, `registry_executions_queued`, métriques du processus. Les journaux passent par le port `log` (JSON sur stderr dans l'implémentation de référence).

## Configuration
`EXEC_MODE=inline` désactive l'isolation (développement seulement, avertissement au démarrage). Variables : `EXEC_TIMEOUT_MS`, `EXEC_MAX_TIMEOUT_MS`, `EXEC_MEMORY_MB`, `EXEC_MAX_OUTPUT_BYTES`, `EXEC_MAX_INPUT_BYTES`, `EXEC_MAX_CONCURRENT`, `EXEC_MAX_QUEUE`, `EGRESS_BLOCK_PRIVATE`, `EGRESS_ALLOW`. Requête : `X-Timeout-Ms`, `X-Request-Id`, `Idempotency-Key`.

## Mesures (machine de développement : 1 CPU, 3 Go)
- 200 exécutions réelles (`math-helper`) à 8 en parallèle : 200 réussies, 0 échec, 0 worker orphelin, mémoire du superviseur stable (72 → 66 Mo).
- Débit : ≈ 5 exécutions/s sur 1 CPU (démarrage d'un processus par appel, dont le chargement du SDK et du connecteur). Un pool de workers préchauffés réduirait ce coût ; il n'est pas implémenté.

## Limites connues
- L'isolation est celle d'un **processus** : elle borne le temps, la mémoire, la sortie et le réseau, mais n'est pas un bac à sable du système de fichiers ni des appels système. Pour du code non fiable, exécuter le registre dans un conteneur sans privilèges, en lecture seule, avec règles réseau au niveau de l'orchestrateur (défense en profondeur).
- Les connecteurs qui ouvrent des sockets Unix (chemins IPC) ne sont pas filtrés par la garde réseau.
