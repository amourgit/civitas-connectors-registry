#!/usr/bin/env bash
# Mesure les occurrences de couplage Activepieces par catégorie. Sortie JSON (stdout).  Usage: tools/audit-activepieces.sh > audit.json
cd "$(dirname "$0")/.."
EX="--exclude-dir=node_modules --exclude-dir=dist --exclude-dir=catalog --exclude-dir=reforme"
G() { grep -rIiE "$1" connectors packages $EX --include=*.ts --include=*.json --include=*.md 2>/dev/null; }
count() { G "$1" | wc -l; }
files() { G "$1" | cut -d: -f1 | sort -u | wc -l; }
cat <<JSON
{
  "generated_at": "$(date -u +%FT%TZ)",
  "domain_cdn": $(count 'cdn\.activepieces\.com'),
  "domain_cloud": $(count 'cloud\.activepieces\.com'),
  "domain_www": $(count 'https?://(www\.)?activepieces\.com'),
  "package_scope": $(count '@activepieces/'),
  "any_mention_lines": $(count 'activepieces'),
  "any_mention_files": $(files 'activepieces'),
  "header_ap": $(count "['\"]ap-[a-z-]+['\"]"),
  "server_context": $(grep -rIE "server\.(apiUrl|publicUrl|token)" connectors packages $EX --include=*.ts | wc -l),
  "mint_oidc": $(grep -rIl "mintOidcToken" connectors packages $EX --include=*.ts | wc -l),
  "ai_metadata": $(grep -rIo "aiMetadata" connectors $EX --include=*.ts | wc -l),
  "min_release": $(grep -rIo "minimumSupportedRelease" connectors $EX --include=*.ts | wc -l),
  "connectors": $(ls -d connectors/*/*/ 2>/dev/null | wc -l)
}
JSON
