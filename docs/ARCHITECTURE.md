# Architecture

```
 microservice ──HTTP──▶ registry (API) ──▶ ConnectorRuntime ──▶ connecteur (dist)
                                              │                      │
                                              └── ports d'hôte ◀──────┘  (kv, files, secrets, identity, URL)
```

- **SDK** : un connecteur est un objet `Connector` (auth, actions, triggers). Il ne dépend que de `sdk`, `common`, `types`, `utils`.
- **Registre** : découvre `connectors/*/*/package.json`, charge le `dist` à la demande, expose les métadonnées en JSON. Les listes et descriptions sont servies depuis `catalog/` sans charger les connecteurs.
- **Ports d'hôte** ([spec](spec/ports.md)) : tout ce qu'un connecteur attend de son environnement (`kv`, `files`, `secrets`, `identity`, `publicUrl`). `createInMemoryPorts()` fournit une implémentation mémoire/fichiers pour le développement ; branchez Redis, S3 ou votre coffre en passant une `PortsFactory` au `ConnectorRuntime`. Chaque connecteur déclare (ou se voit déduire) les capacités requises ; l'API expose sa disponibilité.
- **Capacités liées à un moteur de workflow** (sous-flux, tables, attentes/reprises, outils d'agent) : le registre n'embarque aucun moteur. Elles sont retirées de ce dépôt (voir `docs/reforme/`).
- **Sécurité** : clé API en comparaison à temps constant, corps limité à 10 Mo. Les secrets (`auth`) sont passés par requête et jamais stockés par le registre.

## Points de couplage résiduels (assumés)
- Logos : les connecteurs pointent vers `cdn.activepieces.com/pieces/`. Réécrivez-les avec `CONNECTORS_ASSETS_BASE_URL`.
- Quelques connecteurs OAuth utilisent `https://cloud.activepieces.com/redirect` comme URL de redirection par défaut : fournissez la vôtre dans la configuration OAuth du connecteur.
- Le connecteur `activepieces` cible l'API d'une instance Activepieces (c'est un vrai connecteur, conservé).
