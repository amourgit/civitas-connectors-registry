# P1 — Classification des connecteurs et décisions appliquées

Inventaire complet : [inventaire-connecteurs.csv](inventaire-connecteurs.csv) (généré par `node tools/inventory.mjs`).

| Catégorie | Définition | Nombre (après retrait) |
|---|---|---|
| A | Autonome : HTTP sortant uniquement | 386 |
| B | Autonome avec ports d'hôte (`files`, `kv`, `public-url`, `identity`) | 363 |
| C | À adapter | 1 (`ai` : fournisseurs par clé API, fin des crédits hébergés) |
| D | **Retiré** (couplé au moteur ou à Activepieces) | 14 retirés |
| E | Connecteur conservé dont **certaines actions** dépendent du moteur (attentes/reprises, `flows`, `project`, `tags`) | 15 : `assemblyai`, `connectuc`, `discord`, `exa`, `github`, `gmail`, `google-workspace`, `microsoft-outlook`, `microsoft-teams`, `opnform`, `postgres`, `send-it`, `slack`, `telegram-bot`, `wedof` |

## Retraits appliqués (D1, D2, D3)
`approval`, `connections`, `delay`, `forms`, `manual-trigger`, `schedule`, `store`, `subflows`, `tables`, `tags`, `webhook`, `flow-helper`, `mcp`, `activepieces`.
Archivés dans l'historique Git : tags `archive/engine-native` (13 connecteurs liés au moteur) et `archive/activepieces-client` (le client Activepieces) — tous deux posés sur l'état d'avant retrait. Restauration : `git checkout archive/engine-native -- connectors/core/<nom>`.

Perte fonctionnelle et équivalent côté orchestrateur :
| Retiré | À fournir par l'orchestrateur |
|---|---|
| `webhook`, `manual-trigger`, `schedule` | réception HTTP, déclenchement manuel, planification |
| `approval`, `delay` | attentes et reprises |
| `subflows`, `tables`, `forms`, `store`, `tags`, `connections` | services propres (SpacetimeDB, base, coffre de secrets…) |
| `flow-helper`, `mcp`, `activepieces` | introspection d'exécution, serveur MCP, client d'un moteur externe |

## Traitement de la catégorie E (phase P5)
Pour chaque connecteur E, les actions utilisant `createWaitpoint` / `waitForWaitpoint` (demandes d'approbation interactives) sont retirées ; les usages de `context.flows`, `context.project` et `context.tags` sont remplacés par des valeurs d'entrée ou supprimés. `wedof` (84 usages de `context.flows`, 28 de `context.project.id`) demande un traitement dédié.

## Vérifications
Typecheck strict des 765 connecteurs restants : vert. Tests du registre : verts. Catalogue régénéré : 765 connecteurs, 14 650 actions, 1 660 triggers, aucune erreur de chargement.
