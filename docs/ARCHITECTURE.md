# Architecture

```
 microservice ──HTTP──▶ registry (API) ──▶ ConnectorRuntime ──▶ connecteur (dist)
                                              │                      │
                                              └── HostAdapter ◀──────┘  (store, files, connexions, URLs)
```

- **SDK** : un connecteur est un objet `Piece` (auth, actions, triggers). Il ne dépend que de `sdk`, `common`, `types`, `utils`.
- **Registre** : découvre `connectors/*/*/package.json`, charge le `dist` à la demande, expose les métadonnées en JSON. Les listes et descriptions sont servies depuis `catalog/` sans charger les connecteurs.
- **HostAdapter** (`packages/registry/src/host.ts`) : tout ce qu'un connecteur attend de son environnement (stockage clé/valeur, fichiers, connexions nommées, URL publique). `createDefaultHost()` fournit une implémentation mémoire/fichiers ; branchez Redis, S3 ou votre coffre de secrets en implémentant l'interface (`HostFactory` du `ConnectorRuntime`).
- **Capacités liées à un moteur de workflow** (sous-flux, tables, attentes/reprises, outils d'agent) : le registre n'embarque aucun moteur. Elles lèvent `HOST_CAPABILITY_UNAVAILABLE` (501) tant que l'hôte ne les fournit pas.
- **Sécurité** : clé API en comparaison à temps constant, corps limité à 10 Mo. Les secrets (`auth`) sont passés par requête et jamais stockés par le registre.

## Points de couplage résiduels (assumés)
- Logos : les connecteurs pointent vers `cdn.activepieces.com/pieces/`. Réécrivez-les avec `CONNECTORS_ASSETS_BASE_URL`.
- Quelques connecteurs OAuth utilisent `https://cloud.activepieces.com/redirect` comme URL de redirection par défaut : fournissez la vôtre dans la configuration OAuth du connecteur.
- Le connecteur `activepieces` cible l'API d'une instance Activepieces (c'est un vrai connecteur, conservé).
