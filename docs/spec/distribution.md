# Distribution : versions, registres, manifeste, chaîne d'approvisionnement (P9)

## Plusieurs registres, un binaire
`connector-registry serve --config registry.yaml` (ou `REGISTRY_CONFIG`). Chaque registre a ses sources, sa politique de catalogue, ses limites d'exécution, sa politique réseau et son manifeste. Exemple : [registry.example.yaml](../../registry.example.yaml).

- Routes : `/v1/connectors/…` = registre par défaut ; `/v1/registries/{registre}/connectors/…` = registre nommé ; `GET /v1/registries` les liste.
- Politique par client (`POLICY_FILE`) et portées s'appliquent à tous les registres ; la politique d'un registre (`allow`/`deny`) retire des connecteurs de son catalogue.
- Sources : `directory` (dossier de connecteurs) ou `packages` (connecteurs installés comme paquets npm, p. ex. `node_modules/@civitas`).
- Rechargement à chaud : `POST /v1/registries/{registre}:reload` (portée admin). Les exécutions en cours ne sont pas interrompues.
- Fédération (un point d'entrée agrégeant plusieurs registres distants) : **non implémentée** ; le routage multi-registres est interne à une instance.

## Versions côte à côte
Un connecteur peut exister en plusieurs versions dans les sources. `{id}` accepte `nom` (dernière version stable), `nom@^1` (plage semver) ou `nom@1.2.3` (exacte). Réponses et catalogue exposent `version` et `versions`. Encoder `^` en `%5E` dans les URLs.

## Manifeste figé, signature, vérification
```bash
connector-registry lock keygen --out keys                 # paire Ed25519 (garder lock.key hors du dépôt)
connector-registry lock create --config registry.yaml --registry civitas-core --out locks/civitas-core.lock.json
connector-registry lock sign   --lock locks/civitas-core.lock.json --key keys/lock.key
connector-registry lock verify --config registry.yaml --lock locks/civitas-core.lock.json --pub keys/lock.pub
```
Le manifeste liste `nom`, `version`, `sha256` (de `dist/` et `package.json`) de chaque connecteur. Avec `lock:` dans la configuration :
- seuls les connecteurs du manifeste sont servis ;
- l'empreinte est recontrôlée **avant tout chargement de code**, dans le processus ou avant de confier le module à un worker : un fichier modifié donne `INTEGRITY_ERROR` (500) ;
- la signature (octets exacts du fichier) est vérifiée au démarrage ; elle est obligatoire hors développement (`requireSignature`).
Limites : l'empreinte couvre le code compilé du connecteur, pas ses dépendances (`node_modules`) ; celles-ci sont couvertes par `bun.lock` figé et le SBOM.

## Chaîne d'approvisionnement
| Commande | Rôle |
|---|---|
| `bun run sbom` | SBOM CycloneDX 1.5 (`sbom.cdx.json`) à partir de `bun.lock` : composantes, purl, empreintes SHA-512 |
| `bun run licenses` | échoue sur une licence copyleft forte (GPL/AGPL/SSPL/BUSL), accepte « A OR B » si une alternative est permissive ; liste les paquets sans licence déclarée |
| `bun run audit` | vulnérabilités connues rattachées aux paquets du dépôt (résolution de versions comme Node) ; **échoue** si ≥ high atteint `packages/*` ; liste le reste par connecteur |
| `bun run audit:fix` | montée de version dans la même majeure (directe ou `overrides`) ; les cas restants vont dans [docs/security/DEPENDANCES.md](../security/DEPENDANCES.md) |

Décisions appliquées : le connecteur `actualbudget` a été retiré (il tirait `hyperformula`, sous GPL-3.0 seul) — récupérable via le tag `archive/license-gpl`.
