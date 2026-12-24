#!/usr/bin/env python3
"""P5 (passe 5) — dernières mentions."""
import glob, re
KEEP = ('connectuc/',)
RULES = [
    (r"activepieces95886", "example95886"),
    (r"https://cloud\.activepieces\.com/api/", "https://registry.example.com/"),
    (r"poolId: 'activepieces', providerId: 'activepieces-oidc'", "poolId: 'registry', providerId: 'registry-oidc'"),
    (r"workloadIdentityPools/activepieces/providers/activepieces-oidc", "workloadIdentityPools/registry/providers/registry-oidc"),
    (r"'activepieces-oidc-jwt'", "'registry-oidc-jwt'"),
    (r"CREATE SECURITY INTEGRATION \"activepieces\"", 'CREATE SECURITY INTEGRATION "connector_registry"'),
    (r"SHOW_OAUTH_CLIENT_SECRETS\('activepieces'\)", "SHOW_OAUTH_CLIENT_SECRETS('connector_registry')"),
    (r"label: 'ActivePieces ([A-Za-z ]+)'", r"label: `${CLIENT_NAME} \1`"),
    (r"DEFAULT_APPLICATION_NAME = 'ActivePieces'", "DEFAULT_APPLICATION_NAME = CLIENT_NAME"),
    (r"'User-Agent': 'pdfcrowd-activepieces/1\.1\.0'", "'User-Agent': `pdfcrowd-${CLIENT_NAME}/1.1.0`"),
    (r"'pdfcrowd-activepieces/1\.1\.0'", "`pdfcrowd-${CLIENT_NAME}/1.1.0`"),
    (r"\bActive[pP]ieces\b(?=[^A-Za-z]|$)", lambda m: "the registry"),
]
n = 0
for f in glob.glob("connectors/*/*/**/*.ts", recursive=True):
    if '/node_modules/' in f or '/dist/' in f: continue
    rel = f.split('connectors/', 1)[1].split('/', 1)[1]
    if rel.startswith(KEEP): continue
    s = open(f).read(); o = s
    test = bool(re.search(r"\.test\.ts$|/test/|__tests__", f))
    for a, b in RULES:
        s = re.sub(a, b, s)
    if test: s = s.replace('${CLIENT_NAME}', 'connector-registry')
    if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o and not test:
        m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
        if m and 'CLIENT_NAME' not in m.group(1):
            s = s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]
        elif not m:
            s = "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
    if s != o: open(f, 'w').write(s); n += 1
print('fichiers modifiés:', n)
