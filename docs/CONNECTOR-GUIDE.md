# Écrire un connecteur

```bash
bun run new:connector mon-service -- --display "Mon Service"
```

Arborescence générée (`connectors/custom/mon-service/`) :

```
src/index.ts              createConnector : métadonnées, auth, liste des actions/triggers
src/lib/auth.ts           authentification (jamais importée depuis index.ts : évite les cycles)
src/lib/actions/*.ts      une action par fichier
src/lib/triggers/*.ts     un trigger par fichier
src/lib/common/*.ts       client API, helpers, props partagées
test/*.test.ts            tests vitest (createMockActionContext du SDK)
```

## Règles
1. Nom du dossier = nom court du paquet (`@civitas/connector-<nom>`), en kebab-case.
2. Aucune dépendance vers un autre connecteur ni vers un service CIVITAS : seulement `@civitas/connector-*` de base.
3. L'auth vit dans `lib/auth.ts`, les actions l'importent ; `index.ts` ne doit jamais être importé par `lib/`.
4. Appels HTTP via `httpClient` de `@civitas/connector-common` (retries, erreurs normalisées).
5. Valeurs saisies par l'utilisateur : validez avec les propriétés du SDK (`required`, `Property.*`) ; l'erreur doit être lisible.
6. Chaque action renvoie un objet JSON sérialisable.
7. Strict TypeScript ; `bun run --cwd connectors/custom/<nom> build` puis `vitest run`.
8. Après ajout : `bun install --ignore-scripts && bun run sync:paths && bun run catalog`.

## Tester via le registre
```bash
bun run serve &
curl -H 'x-api-key: …' localhost:4100/connectors/mon-service
```
