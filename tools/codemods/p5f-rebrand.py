#!/usr/bin/env python3
"""P5 (passe 6) — dernières mentions techniques. Exceptions assumées : espaces de noms définis par un fournisseur tiers (connectuc, opnform)."""
import glob, re
KEEP = ('connectuc/', 'opnform/')
RULES = [
    (r"BASIC_AUTH_USERNAME = 'activepieces'", "BASIC_AUTH_USERNAME = CLIENT_NAME"),
    (r"name: 'activepieces',", "name: 'example-repo',"),
    (r"`ActivePieces_", "`${CLIENT_NAME.replace(/-/g, '_')}_"),
    (r"\{\\\"source\\\": \\\"activepieces\\\"\}", '{\\"source\\": \\"connector-registry\\"}'),
    (r"#automation #activepieces", "#automation #connectors"),
    (r"userAgent: 'activepieces-xquik/0\.0\.1'", "userAgent: `${CLIENT_NAME}-xquik/0.0.1`"),
    (r"'ActivepiecesDataset'", "'ConnectorDataset'"),
    (r"MauticToActivepiecesProperty", "MauticToConnectorProperty"),
    (r"FIRECRAWL_ORIGIN = 'activepieces'", "FIRECRAWL_ORIGIN = CLIENT_NAME"),
    (r"https?://cloud\.activepieces\.com", "https://registry.example.com"),
    (r"\bCL(?:OUD)?\.ACTIVEPIECES\.COM", "REGISTRY.EXAMPLE.COM"),
    (r"query: 'activepieces'", "query: 'connectors'"),
    (r"toBe\('activepieces'\)", "toBe('connectors')"),
]
n = 0
for f in glob.glob("connectors/*/*/**/*.ts", recursive=True):
    if '/node_modules/' in f or '/dist/' in f: continue
    rel = f.split('connectors/', 1)[1].split('/', 1)[1]
    if rel.startswith(KEEP): continue
    s = open(f).read(); o = s
    test = bool(re.search(r"\.test\.ts$|/test/|__tests__", f))
    for a, b in RULES: s = re.sub(a, b, s, flags=re.I if 'CL(?:OUD)' in a else 0)
    if test: s = s.replace('${CLIENT_NAME}', 'connector-registry').replace("${CLIENT_NAME.replace(/-/g, '_')}", 'connector_registry')
    if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o and not test:
        m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
        if m and 'CLIENT_NAME' not in m.group(1):
            s = s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]
        elif not m:
            s = "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
    if s != o: open(f, 'w').write(s); n += 1
print('fichiers modifiés:', n)
