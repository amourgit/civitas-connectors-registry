# Journal de la réforme

| Date | Phase | Lot | Résultat des portes | Écarts |
|---|---|---|---|---|
| 2026-12-20 | — | Rédaction des documents de réforme (00, 01, 02) | n/a | Décisions D1 à D12 à valider |
| 2026-12-20 | P0 | Gel et base de référence | tag `baseline/extraction-v1` ; `execution-contracts` retiré ; `tools/audit-activepieces.sh` (+ `audit-P0.json`) ; typecheck par lots corrigé (`.d.ts` racine, tsconfig dans le dépôt) ; CI en 5 tranches ; lint, tests des paquets de base et du registre verts | — |
| 2026-12-20 | P1 | Inventaire et retrait des connecteurs D | 14 connecteurs retirés (tags `archive/engine-native`, `archive/activepieces-client`) ; `isManualPieceTrigger` retiré de `utils` ; catalogue régénéré (765) ; typecheck strict 765/765 ; tests registre verts | 15 connecteurs de catégorie E à traiter en P5 |
| 2026-12-20 | P2 | Ports d'hôte et capacités | ports `kv`/`files`/`secrets`/`identity`/`publicUrl` (SDK `ports.ts`) ; champ `requires` dans `createPiece` ; inférence statique des capacités (catalogue : kv 230, public-url 244, files 124, identity:oidc 7, legacy:host-api 10, 387 sans besoin d'hôte) ; `createInMemoryPorts` ; runtime sur ports (501 si capacité manquante) ; `mintOidcToken` fourni via `identity` ; `availability` dans l'API ; spec `docs/spec/ports.md` ; 21 tests registre, typecheck strict 765/765, lint, tests base verts | `context.connections` retiré du runtime (aucun connecteur ne l'utilisait) ; contexte « legacy » transitoire jusqu'à P3 |
