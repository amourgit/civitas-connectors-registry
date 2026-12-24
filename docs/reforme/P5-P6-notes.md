# P5 et P6 — migration des connecteurs, textes, actifs

## Faits
- **Identité réseau** : constante unique `CLIENT_NAME` (SDK, `CONNECTORS_CLIENT_NAME`, défaut `connector-registry`) pour les User-Agent, noms de webhooks, libellés d'intégration, sessions AWS (`connector-execution`) et identifiants envoyés à des tiers. Paramètre de suivi `used-with-…` de Kizeo supprimé.
- **Textes** : descriptions, erreurs et aides d'authentification réécrites (« le registre », « l'hôte »), exemples de données passés sur des domaines réservés (`example.com`, `example-org/example-repo`…). Les guides OAuth renvoient à « l'URL de redirection OAuth de votre registre ».
- **Capacités** : `requires` déclaré explicitement dans 377 connecteurs (`tools/declare-requires.mjs`) ; aucun `legacy:host-api`.
- **Auteurs** : listes `authors` vidées (753 connecteurs), tests correspondants retirés.
- **Logos** : `logoUrl` = `asset:logos/<fichier>` (762 connecteurs) résolu par l'API (`/assets/…`) ou par `assetsBaseUrl` ; icône par défaut ; `tools/fetch-logos.mjs`. Deux connecteurs gardent un logo hébergé par le fournisseur (`talkable`, `wootric`).
- **Traductions** : seules `translation.json` (source) et `fr.json` sont conservées (6 346 fichiers d'autres langues supprimés) ; 32 entrées mentionnant le projet d'origine retirées.
- **Porte de marque** : `tools/check-denylist.sh` (CI : `bun run check:brand`) échoue si un terme du projet d'origine apparaît hors `LICENSE`, `NOTICE.md`, `docs/reforme/`, `tools/codemods/` et `tools/denylist.allow` (`connectuc`, `opnform`, `krisp-call` : identifiants imposés par ces fournisseurs).
- Scripts rejouables : `tools/codemods/p5*-rebrand.py`.

## Restes assumés
- **Logos non téléchargés** : le réseau de l'environnement de développement bloque le CDN d'origine. À exécuter une fois depuis une machine autorisée (`LOGO_SOURCE=… bun run fetch:logos`), après vérification des droits d'usage (marques de tiers).
- **Entrées de traduction orphelines** : les fichiers `fr`/source gardent des clés d'actions retirées (approbations) ; elles sont ignorées (repli sur le texte du code).
- Actions du catalogue E (`wedof`, `slack`…) : les fonctions liées au moteur ont été retirées en P3 ; il reste à vérifier la pertinence métier de chaque connecteur concerné.
