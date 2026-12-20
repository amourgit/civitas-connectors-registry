# Journal de la réforme

| Date | Phase | Lot | Résultat des portes | Écarts |
|---|---|---|---|---|
| 2026-12-20 | — | Rédaction des documents de réforme (00, 01, 02) | n/a | Décisions D1 à D12 à valider |
| 2026-12-20 | P0 | Gel et base de référence | tag `baseline/extraction-v1` ; `execution-contracts` retiré ; `tools/audit-activepieces.sh` (+ `audit-P0.json`) ; typecheck par lots corrigé (`.d.ts` racine, tsconfig dans le dépôt) ; CI en 5 tranches ; lint, tests des paquets de base et du registre verts | — |
| 2026-12-20 | P1 | Inventaire et retrait des connecteurs D | 14 connecteurs retirés (tags `archive/engine-native`, `archive/activepieces-client`) ; `isManualPieceTrigger` retiré de `utils` ; catalogue régénéré (765) ; typecheck strict 765/765 ; tests registre verts | 15 connecteurs de catégorie E à traiter en P5 |
