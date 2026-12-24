#!/usr/bin/env python3
"""P5 (passe 2) — mentions restantes : paramètres de suivi, noms de fonctions, phrases génériques."""
import glob, re, sys

KEEP_PATHS = ('connectuc/',)   # chemins d'API tiers dédiés (https://api.connectuc.io/activepieces) : espace de noms du fournisseur
SPECIFIC = [
    (r"used-with-activepieces=", ""),
    (r"utm_source=activepieces", "utm_source=connector-registry"),
    (r"query: 'Activepieces'", "query: 'ping'"),
    (r"defaultValue: 'Activepieces Webhook'", "defaultValue: `${CLIENT_NAME} Webhook`"),
    (r"convertMondayColumnToActivepiecesProp", "convertMondayColumnToConnectorProp"),
    (r"\\\"Activepieces Integration\\\"|\"Activepieces Integration\"", '"Connector Integration"'),
    (r"description:\"Activepieces\"", "description: CLIENT_NAME"),
    (r"<p>New (note|page) created via Activepieces</p>", r"<p>New \1 created via the connector registry</p>"),
    (r"an Activepieces file reference", "a file reference"),
    (r"authorize Activepieces to access", "authorize the registry to access"),
    (r"Per-flow webhook from Activepieces", "Per-subscription webhook from the registry"),
    (r"`Activepieces: \$\{opts\.displayName\}`", "`${CLIENT_NAME}: ${opts.displayName}`"),
    (r"// Activepieces flow builder\.", "// connector editor."),
    (r"accept connections from Activepieces", "accept connections from the registry"),
    (r"Activepieces sends it as", "The registry sends it as"),
    (r"Activepieces may use", "the registry may use"),
    (r"so Activepieces cannot tell", "so the registry cannot tell"),
    (r"Activepieces sets how often", "The caller sets how often"),
]
GENERIC = [
    (r"(?<=[a-z,;:\(] )Activepieces\b", "the registry"),
    (r"(?:(?<=^)|(?<=[.!?'\"`] ))Activepieces\b", "The registry"),
]
def main():
    n = 0
    for f in glob.glob("connectors/*/*/**/*.ts", recursive=True):
        if '/node_modules/' in f or '/dist/' in f: continue
        rel = f.split('/connectors/')[1].split('/', 1)[1] if '/connectors/' in f else f.split('connectors/', 1)[1].split('/', 1)[1]
        if rel.startswith(KEEP_PATHS): continue
        s = open(f).read(); o = s
        for a, b in SPECIFIC: s = re.sub(a, b, s)
        for a, b in GENERIC: s = re.sub(a, b, s, flags=re.M)
        if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o:
            m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
            if m and 'CLIENT_NAME' not in m.group(1):
                s = s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]
            elif not m:
                s = "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
        if s != o: open(f, 'w').write(s); n += 1
    print('fichiers modifiés:', n)
main()
