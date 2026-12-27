# Registre des vulnérabilités de dépendances (connecteurs)

État au 2026-12-27 — généré par `node tools/audit.mjs`. Les paquets de base (`packages/*`) n'ont **aucune** vulnérabilité de gravité ≥ high ; la CI échoue si elle réapparaît.

Les entrées ci-dessous ne concernent que des connecteurs précis : leur correction passe par une montée de version majeure de la bibliothèque (changement d'API) ou par le retrait du connecteur. À traiter en P11. Mesures de contention en attendant : exécution isolée (processus, mémoire, délai, réseau filtré), politique par client pour masquer un connecteur (`deny`).

| Gravité | Paquet | Connecteurs concernés | Exemple d'avis |
|---|---|---|---|
| critical | `elliptic@6.5.4` | 1 : `mailchain` | Elliptic's private key extraction in ECDSA upon signing a malformed input (e.g.  |
| critical | `mongodb@6.15.0` | 1 : `mongodb` | MongoDB Node.js driver SRV validation can redirect database traffic outside the  |
| critical | `tar@6.2.1` | 1 : `couchbase` | node-tar Vulnerable to Arbitrary File Creation/Overwrite via Hardlink Path Trave |
| high | `@fastify/busboy@2.1.1` | 1 : `qdrant` | @fastify/busboy vulnerable to Denial of Service via prototype-named multipart pa |
| high | `basic-ftp@5.3.1` | 2 : `apify`, `scrapeless` | basic-ftp: Quadratic-time CPU denial of service in Client.list() Unix directory- |
| high | `domutils@3.2.2` | 4 : `gmail`, `imap`, `youtube`, `zoho-mail` | domutils: Many nodes from deeply nested or wide documents cause excessive CPU us |
| high | `extract-zip@2.0.1` | 1 : `scrapeless` | extract-zip unvalidated symlink path traversal |
| high | `linkify-it@2.2.0` | 1 : `jira-cloud` | LinkifyIt#match scan loop has quadratic algorithmic complexity |
| high | `linkify-it@3.0.3` | 1 : `jira-cloud` | LinkifyIt#match scan loop has quadratic algorithmic complexity |
| high | `linkify-it@4.0.1` | 1 : `jira-cloud` | LinkifyIt#match scan loop has quadratic algorithmic complexity |
| high | `markdown-it@13.0.2` | 1 : `jira-cloud` | markdown-it is has a Regular Expression Denial of Service (ReDoS) |
| high | `parse5@7.3.0` | 2 : `youtube`, `text-helper` | parse5: denial of service through incorrect low-surrogate pairing |
| high | `protobufjs@6.11.6` | 1 : `clarifai` | protobuf.js: Code injection through bytes field defaults in generated toObject c |
| high | `snowflake-sdk@2.3.4` | 1 : `snowflake` | Snowflake drivers writes sensitive information to logs |
| high | `toml@3.0.0` | 1 : `snowflake` | toml-node: Uncontrolled Recursion |
| high | `undici@5.29.0` | 1 : `qdrant` | Undici has an unbounded decompression chain in HTTP responses on Node.js Fetch A |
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
| moderate | `uuid@8.3.2` | 3 : `azure-blob-storage`, `azure-communication-services`, `snowflake` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided |
| moderate | `uuid@9.0.1` | 4 : `google-sheets`, `hume-ai`, `runware`, `snowflake` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided |
| low | `elliptic@6.6.1` | 1 : `mailchain` | Elliptic Uses a Cryptographic Primitive with a Risky Implementation |
