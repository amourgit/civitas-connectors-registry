#!/usr/bin/env python3
"""P5 — retire la marque Activepieces des sources des connecteurs (code, tests, traductions fr/source).
Deux familles de règles : identité réseau (constante CLIENT_NAME) et textes/exemples."""
import glob, json, re, sys, os

IDENTITY = [  # (regex, remplacement) — remplacement utilise CLIENT_NAME
    (r"'user-agent': 'activepieces'", "'user-agent': CLIENT_NAME"),
    (r"'User-Agent': 'activepieces'", "'User-Agent': CLIENT_NAME"),
    (r"'User-Agent': 'activepieces-hedy/1\.0\.0'", "'User-Agent': clientUserAgent('1.0.0')"),
    (r"'x-app': 'activepieces'", "'x-app': CLIENT_NAME"),
    (r"platform: 'activepieces'", "platform: CLIENT_NAME"),
    (r"third_party: 'ActivePieces '", "third_party: `${CLIENT_NAME} `"),
    (r"`ActivePieces \$\{MODULE_NAME\} Webhook", "`${CLIENT_NAME} ${MODULE_NAME} Webhook"),
    (r"`Activepieces: \$\{displayName\}`", "`${CLIENT_NAME}: ${displayName}`"),
    (r"`Activepieces \$\{label\}`", "`${CLIENT_NAME} ${label}`"),
    (r"`Activepieces - \$\{displayName\}`", "`${CLIENT_NAME} - ${displayName}`"),
    (r"`Activepieces \$\{Date\.now\(\)\}`", "`${CLIENT_NAME} ${Date.now()}`"),
    (r"label: 'Activepieces ([A-Za-z ]+) Trigger'", r"label: `${CLIENT_NAME} \1 Trigger`"),
    (r"name: 'Activepieces - ([A-Za-z ]+)'", r"name: `${CLIENT_NAME} - \1`"),
    (r"created_with: 'Activepieces'", "created_with: CLIENT_NAME"),
    (r"name: 'activepieces automated'", "name: `${CLIENT_NAME} automated`"),
]
IDENTITY_FILES = {  # fichiers où `name: 'Activepieces'` / displayName désignent l'identité du client
    'hubspot/src/lib/triggers/new-company-property-change.ts': [(r"name: 'Activepieces'", "name: CLIENT_NAME")],
    'hubspot/src/lib/triggers/new-or-updated-company.ts': [(r"name: 'Activepieces'", "name: CLIENT_NAME")],
    'assemblyai/src/lib/client.ts': [(r"name: 'Activepieces'", "name: CLIENT_NAME")],
    'microsoft-teams/src/lib/triggers/new-channel-message.ts': [(r"displayName: 'Activepieces'", "displayName: CLIENT_NAME")],
    'microsoft-teams/src/lib/triggers/new-chat-message.ts': [(r"displayName: 'Activepieces'", "displayName: CLIENT_NAME")],
    'microsoft-teams-bot/src/lib/common/bot-connector.ts': [(r"name: 'Activepieces' \}", "name: CLIENT_NAME }")],
    'letmepost/src/lib/triggers/post-event.ts': [(r"description: 'Activepieces',", "description: CLIENT_NAME,")],
    'microsoft-excel-365/src/lib/trigger/updated-row.ts': [(r"createHmac\('sha1', 'activepieces'\)", "createHmac('sha1', 'row-hash')")],
    'bika/src/lib/common/client.ts': [(r"----ActivepiecesBika", "----ConnectorBika")],
}
TEXT = [  # règles de texte, appliquées au code, aux tests et aux traductions
    (r"Activepieces acts as an OIDC identity provider\.", "The host acts as an OIDC identity provider."),
    (r"When you connect, Activepieces shows", "When you connect, the host shows"),
    (r"two separate Activepieces connections", "two separate connections"),
    (r"Reconnect the Asana account in Activepieces\.", "Reconnect the Asana account."),
    (r"Download and store (the [a-z ]+) in Activepieces", r"Download and store \1 in file storage"),
    (r"Dropdown option type for Activepieces", "Dropdown option type"),
    (r"Remove the Activepieces endpoint", "Remove the registry endpoint"),
    (r"credentials of an Activepieces data source", "credentials of an integration data source"),
    (r"Create an \*\*Activepieces\*\* data source", "Create an **integration** data source"),
    (r"Shown in your Activepieces data source settings", "Shown in your data source settings"),
    (r"from the Activepieces Bot", "from the registry bot"),
    (r"as the Activepieces Bot", "as the registry bot"),
    (r"Activepieces Bot is not installed", "The registry bot is not installed"),
    (r"Activepieces exchanges the", "The registry exchanges the"),
    (r"automation for \*\*Activepieces\*\*", "automation for the **registry**"),
    (r"automation for Activepieces", "automation for the registry"),
    (r"limit of this Activepieces instance", "limit of this registry"),
    (r"Cancelled from Activepieces", "Cancelled from the connector registry"),
    (r"Cannot be undone from Activepieces\.", "Cannot be undone."),
    (r"Activepieces sets how often Bitly is checked\.", "The caller sets how often Bitly is checked."),
    (r"an Activepieces Catch Webhook URL", "a webhook URL of your service"),
    (r"paste the Activepieces webhook URL below", "paste the webhook URL below"),
    (r"automatically provided by Activepieces", "automatically provided by the host"),
    (r"Activepieces does not manage the webhook lifecycle", "the registry does not manage the webhook lifecycle"),
    (r"q=activepieces", "q=connectors"),
    (r"isu_activepieces", "isu_connector"),
    (r"activepieces-bigquery", "connector-bigquery"),
    (r"company/activepieces", "company/example-company"),
    (r"\"activepieces\.com\"", "\"example.com\""),
    (r"(https://)?cloud\.activepieces\.com/redirect \(or your own instance's redirect URL\)", "your registry's OAuth redirect URL"),
    (r"activepieces-orders", "connector-orders"),
    (r"activepieces-test\.myshopify\.com", "example-test.myshopify.com"),
    (r"vendor: 'activepieces-test'", "vendor: 'example-test'"),
    (r"subdomain: 'activepieceshelp'", "subdomain: 'examplehelp'"),
    (r"activepieceshelp\.zendesk\.com", "examplehelp.zendesk.com"),
    (r"activepieces\.mattermost\.com", "example.mattermost.com"),
    (r"activepieces\.formstack\.com", "example.formstack.com"),
    (r"activepieces/activepieces", "example-org/example-repo"),
    (r"users/activepieces", "users/example-org"),
    (r"github\.com/activepieces\b", "github.com/example-org"),
    (r"login: 'activepieces'", "login: 'example-org'"),
    (r"username: 'Activepieces Apps'", "username: 'Example Apps'"),
    (r"Company: 'Activepieces'", "Company: 'Example Inc'"),
    (r"Domain: 'activepieces\.com'", "Domain: 'example.com'"),
    (r"@activepieces\.com", "@example.com"),
    (r"(?<![\w.-])www\.activepieces\.com", "www.example.com"),
    (r"(?<![\w.-])activepieces\.com", "example.com"),
]
DOC_COMMENT = re.compile(r"^[ \t]*//[^\n]*activepieces\.com/docs[^\n]*\n", re.M)

def add_import(s, names):
    need = [n for n in names if re.search(r'\b' + n + r'\b', s)]
    if not need: return s
    m = re.search(r"import \{([^}]*)\} from '@civitas/connector-sdk';", s)
    if m:
        have = {x.strip() for x in m.group(1).split(',') if x.strip()}
        missing = [n for n in need if n not in have]
        if not missing: return s
        return s[:m.start()] + "import {" + m.group(1).rstrip().rstrip(',') + ", " + ", ".join(missing) + " } from '@civitas/connector-sdk';" + s[m.end():]
    return "import { " + ", ".join(need) + " } from '@civitas/connector-sdk';\n" + s

def apply(s, rules):
    for a, b in rules: s = re.sub(a, b, s)
    return s

def main(root):
    changed = 0
    for f in glob.glob(f"{root}/connectors/*/*/**/*.ts", recursive=True):
        if '/node_modules/' in f or '/dist/' in f: continue
        rel = f.split('/connectors/')[1].split('/', 1)[1]
        s = open(f).read(); o = s
        is_test = bool(re.search(r"\.test\.ts$|/test/|__tests__", f))
        if is_test:
            s = re.sub(r"'(user-agent|User-Agent|x-app)': 'activepieces'", r"'\1': 'connector-registry'", s)
        else:
            s = apply(s, IDENTITY); s = apply(s, IDENTITY_FILES.get(rel, []))
            s = DOC_COMMENT.sub('', s)
        s = apply(s, TEXT)
        if not is_test: s = add_import(s, ['CLIENT_NAME', 'clientUserAgent'])
        if s != o: open(f, 'w').write(s); changed += 1
    # traductions : source et français
    for f in glob.glob(f"{root}/connectors/*/*/src/i18n/*.json"):
        if os.path.basename(f) not in ('translation.json', 'fr.json'): continue
        s = open(f).read(); o = s
        s = apply(s, TEXT)
        s = re.sub(r"\bActive[pP]ieces\b", "le registre" if f.endswith('fr.json') else "the registry", s)
        if s != o: open(f, 'w').write(s); changed += 1
    print('fichiers modifiés:', changed)
main(sys.argv[1] if len(sys.argv) > 1 else '.')
