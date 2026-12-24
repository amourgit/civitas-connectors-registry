#!/usr/bin/env python3
"""P5 (passe 4) — URLs de redirection OAuth, identifiants techniques et exemples restants."""
import glob, re
KEEP = ('connectuc/',)
RULES = [
    (r"https://cloud\.activepieces\.com/api/v1/files/", "https://registry.example.com/files/"),
    (r"`?https://cloud\.activepieces\.com/redirect`?", "your registry's OAuth redirect URL"),
    (r"\\`https://cloud\.activepieces\.com/redirect\\`", "your registry's OAuth redirect URL"),
    (r"odai%2Bbhtest1%40activepieces\.com", "test%40example.com"),
    (r"activepieces_sharepoint", "connector_sharepoint"),
    (r"----ActivepiecesWhatsApp", "----ConnectorWhatsApp"),
    (r"activepieces-connection-check", "connection-check"),
    (r"-activepieces-test-", "-connector-test-"),
    (r"activepieces@", "connector@"),
]
IDENT = [
    (r"const CLIENT_ID = 'activepieces';", "const CLIENT_ID = CLIENT_NAME;"),
    (r"\['x-apify-integration-platform'\] = 'activepieces'", "['x-apify-integration-platform'] = CLIENT_NAME"),
    (r"clientId: 'activepieces',", "clientId: CLIENT_NAME,"),
    (r"'stability-client-id': 'activepieces'", "'stability-client-id': 'connector-registry'"),
]
n = 0
for f in glob.glob("connectors/*/*/**/*.ts", recursive=True):
    if '/node_modules/' in f or '/dist/' in f: continue
    rel = f.split('connectors/', 1)[1].split('/', 1)[1]
    if rel.startswith(KEEP): continue
    s = open(f).read(); o = s
    test = bool(re.search(r"\.test\.ts$|/test/|__tests__", f))
    for a, b in RULES: s = re.sub(a, b, s)
    for a, b in IDENT:
        s = re.sub(a, b if not test else b.replace('CLIENT_NAME', "'connector-registry'"), s)
    if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o and not test:
        m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
        if m and 'CLIENT_NAME' not in m.group(1):
            s = s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]
        elif not m:
            s = "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
    if s != o: open(f, 'w').write(s); n += 1
print('fichiers modifiés:', n)
