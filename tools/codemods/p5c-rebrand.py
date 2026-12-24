#!/usr/bin/env python3
"""P5 (passe 3) — noms de webhooks, données d'exemple et derniers libellés."""
import glob, re
KEEP = ('connectuc/',)
IDENT = [
    (r"`Active[pP]ieces([ \-–:(][^`]*)`", r"`${CLIENT_NAME}\1`"),
    (r"'Active[pP]ieces (SMS [A-Za-z ]+ Webhook|Link Hit Webhook)'", r"`${CLIENT_NAME} \1`"),
    (r"name: 'activepieces-mcp-client'", "name: `${CLIENT_NAME}-mcp-client`"),
    (r": 'Activepieces',\n(\s*\})", r": CLIENT_NAME,\n\1"),
    (r"flowIdentifier \? `\$\{CLIENT_NAME\} \(\$\{flowIdentifier\}\)` : 'Activepieces'", "flowIdentifier ? `${CLIENT_NAME} (${flowIdentifier})` : CLIENT_NAME"),
    (r"`activepieces:\$\{operation\}", "`connector:${operation}"),
    (r"----ActivepiecesBoundary", "----ConnectorBoundary"),
    (r"SentWith: 'Activepieces'", "SentWith: CLIENT_NAME"),
    (r"Name it \(e\.g\. \\\"Activepieces\\\"\)", 'Name it (e.g. \\"Connector Registry\\")'),
]
TEXTUAL = [
    (r"(?<=['\"`])Activepieces\b(?= [a-z])", "The registry"),
    (r"WWW\.ACTIVEPIECES\.COM", "WWW.EXAMPLE.COM"),
    (r"hello-from-activepieces", "hello-from-registry"),
    (r"activepieceshelp", "examplehelp"),
    (r"https://cloud\.activepieces\.com/api/v1/webhooks/flow123", "https://registry.example.com/webhooks/flow123"),
    (r"\^activepieces:publish:", "^connector:publish:"),
    (r"----ActivepiecesBika", "----ConnectorBika"),
    (r"'Activepieces Person Added'", "'connector-registry Person Added'"),
    (r"'Activepieces Webhook'", "'connector-registry Webhook'"),
]
SAMPLE = [  # données d'exemple : toute valeur littérale 'Activepieces…' restante
    (r"'Activepieces( [A-Za-z ]+)?'", lambda m: "'Example" + (m.group(1) or '') + "'"),
    (r"\"Activepieces\"", '"Example"'),
]
n = 0
for f in glob.glob("connectors/*/*/**/*.ts", recursive=True):
    if '/node_modules/' in f or '/dist/' in f: continue
    rel = f.split('connectors/', 1)[1].split('/', 1)[1]
    if rel.startswith(KEEP): continue
    s = open(f).read(); o = s
    test = bool(re.search(r"\.test\.ts$|/test/|__tests__", f))
    if not test:
        for a, b in IDENT: s = re.sub(a, b, s)
    for a, b in TEXTUAL: s = re.sub(a, b, s)
    for a, b in SAMPLE: s = re.sub(a, b, s)
    if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o and not test:
        m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
        if m and 'CLIENT_NAME' not in m.group(1):
            s = s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]
        elif not m:
            s = "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
    if s != o: open(f, 'w').write(s); n += 1
print('fichiers modifiés:', n)
