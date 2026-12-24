#!/usr/bin/env python3
"""P5 (passe 7) — mentions finales dans le code, la documentation (md/mdx) et les manifestes."""
import glob, re, os
KEEP_TS = ('connectuc/', 'opnform/')
TS = [
    (r"defaultValue: 'activepieces',", "defaultValue: 'example',"),
    (r"odai%2Baptest-1%40activepieces\.com", "aptest-1%40example.com"),
    (r"name: 'activepieces' \}", "name: 'example' }"),
    (r"label: 'activepieces'", "label: 'example'"),
    (r"provider: 'activepieces_test'", "provider: 'connector_test'"),
    (r"x-activepieces-webhook-token", "x-connector-webhook-token"),
    (r"X-ACTIVEPIECES-WEBHOOK-TOKEN", "X-CONNECTOR-WEBHOOK-TOKEN"),
    (r"'activepieces-copilot-trigger'", "'connector-copilot-trigger'"),
    (r"name: 'activepieces' \}\)", "name: 'connector-registry' })"),
    (r"name: 'activepieces'", "name: 'connector-registry'"),
    (r"activepieces-textract-uploads", "connector-textract-uploads"),
    (r"\{\\\"source\\\": \\\"activepieces\\\"\}", '{\\"source\\": \\"connector-registry\\"}'),
    (r"\{\"source\": \"activepieces\"\}", '{"source": "connector-registry"}'),
    (r"hub\.verify_token'\] == 'activepieces'", "hub.verify_token'] == CLIENT_NAME"),
]
DOC = [
    (r"\[([^\]]+)\]\(https?://[a-z.]*activepieces\.com[^)]*\)", r"\1"),
    (r"^.*https?://[a-z.]*activepieces\.com/docs[^\n]*\n", ""),
    (r"\bThe Activepieces\b", "The registry"),
    (r"(?<=\. )Activepieces\b", "The registry"),
    (r"(?<=^)Activepieces\b", "The registry"),
    (r"\bActive[pP]ieces\b", "the registry"),
    (r"\bactivepieces\b", "the registry"),
]
n = 0
for f in glob.glob("connectors/*/*/**/*", recursive=True):
    if not os.path.isfile(f) or '/node_modules/' in f or '/dist/' in f or '/i18n/' in f: continue
    rel = f.split('connectors/', 1)[1].split('/', 1)[1]
    if rel.startswith(KEEP_TS): continue
    ext = f.rsplit('.', 1)[-1]
    if ext not in ('ts', 'md', 'mdx', 'json'): continue
    try: s = open(f).read()
    except UnicodeDecodeError: continue
    o = s
    if ext == 'ts':
        for a, b in TS: s = re.sub(a, b, s)
        if 'CLIENT_NAME' in s and 'CLIENT_NAME' not in o:
            m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
            s = (s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", CLIENT_NAME } from '@civitas/connector-sdk';" + s[m.end():]) if m else "import { CLIENT_NAME } from '@civitas/connector-sdk';\n" + s
    elif ext in ('md', 'mdx'):
        for a, b in DOC: s = re.sub(a, b, s, flags=re.M)
    elif ext == 'json' and f.endswith('manifest.json'):
        s = re.sub(r"Activepieces", "Connector Registry", s)
    if s != o: open(f, 'w').write(s); n += 1
print('fichiers modifiés:', n)
