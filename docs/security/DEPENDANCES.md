# Registre des vulnérabilités de dépendances (connecteurs)

État au 2026-12-29 — généré par `node tools/audit.mjs`. Les paquets de base (`packages/*`) n'ont **aucune** vulnérabilité de gravité ≥ high ; la CI échoue si elle réapparaît, ou si une vulnérabilité **critique** touche un connecteur.

Les entrées ci-dessous ne concernent que des connecteurs précis : leur correction passe par une montée de version majeure de la bibliothèque (changement d'API) ou par le retrait du connecteur. À traiter en P11. Mesures de contention en attendant : exécution isolée (processus, mémoire, délai, réseau filtré), politique par client pour masquer un connecteur (`deny`).

| Gravité | Paquet | Connecteurs concernés | Exemple d'avis |
|---|---|---|---|
| high | `domutils@3.2.2` | 4 : `gmail`, `imap`, `youtube`, `zoho-mail` | domutils: Many nodes from deeply nested or wide documents cause excessive CPU us |
| high | `extract-zip@2.0.1` | 1 : `scrapeless` | extract-zip unvalidated symlink path traversal |
| high | `parse5@7.3.0` | 2 : `youtube`, `text-helper` | parse5: denial of service through incorrect low-surrogate pairing |
| high | `protobufjs@6.11.6` | 1 : `clarifai` | protobuf.js: Code injection through bytes field defaults in generated toObject c |
| high | `tar@7.5.24` | 1 : `couchbase` | node-tar UnpackSync never completes sync-stream extraction after any failing ent |
| high | `xlsx@0.18.5` | 1 : `csv` | Prototype Pollution in sheetJS |
| moderate | `@stablelib/ed25519@1.0.3` | 1 : `mailchain` | StableLib Ed25519 Signature Malleability via Missing S < L Check |
| moderate | `css-what@6.2.2` | 1 : `youtube` | css-what accepts and re-emits raw CSS structural delimiters in selectors (scope- |
| moderate | `csv-parse@5.6.0` | 4 : `duckdb`, `google-sheets`, `millionverifier`, `csv` | node-csv: Prototype replacement still reachable via columns path |
| moderate | `file-type@16.5.4` | 2 : `image-helper`, `pdf` | file-type affected by infinite loop in ASF parser on malformed input with zero-s |
| moderate | `glob@10.5.0` | 12 : `gmail`, `google-bigquery`, `google-calendar`, `google-contacts`, `google-docs`, `google-drive`… | Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal |
| moderate | `i18next@23.13.0` | 1 : `bokio` | i18next deepExtend recurses into inherited built-ins, allowing corruption of sha |
| moderate | `minimatch@9.0.9` | 12 : `gmail`, `google-bigquery`, `google-calendar`, `google-contacts`, `google-docs`, `google-drive`… | minimatch has potential denial of service via globparts amplification |
| moderate | `nodemailer@10.0.9` | 3 : `gmail`, `imap`, `zoho-mail` | Nodemailer: Quadratic backtracking in SMTP AUTH mechanism detection regexes allo |
| moderate | `showdown@2.1.0` | 1 : `text-helper` | Showdown vulnerable to Regular Expression Denial of Service (ReDoS) in link/anch |
| moderate | `uuid@3.4.0` | 1 : `jira-cloud` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided |
| moderate | `uuid@8.3.2` | 2 : `azure-blob-storage`, `azure-communication-services` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided |
| moderate | `uuid@9.0.1` | 3 : `google-sheets`, `hume-ai`, `runware` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided |
| low | `elliptic@6.6.1` | 1 : `mailchain` | Elliptic Uses a Cryptographic Primitive with a Risky Implementation |

Sans correctif compatible à ce jour : `xlsx` (versions corrigées hors npm), `extract-zip` (aucun), et les paquets dont le correctif est une réécriture majeure imposée par une dépendance (`domutils`, `parse5`, `protobufjs` 6, `tar` via `cmake-js`).
