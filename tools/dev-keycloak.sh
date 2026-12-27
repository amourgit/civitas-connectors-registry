#!/bin/sh
# Keycloak jetable (développement et CI) sur 127.0.0.1:8180 avec le royaume de test. Java 21 requis.
set -e
VERSION=26.8.4
HOME_DIR=${KEYCLOAK_HOME:-/tmp/keycloak-$VERSION}
[ -d "$HOME_DIR" ] || curl -sfL "https://github.com/keycloak/keycloak/releases/download/$VERSION/keycloak-$VERSION.tar.gz" | tar xz -C "$(dirname "$HOME_DIR")"
mkdir -p "$HOME_DIR/data/import"
cp "$(dirname "$0")/keycloak/civitas-test-realm.json" "$HOME_DIR/data/import/"
KC_BOOTSTRAP_ADMIN_USERNAME=admin KC_BOOTSTRAP_ADMIN_PASSWORD=admin JAVA_OPTS_APPEND=-Xmx700m \
  nohup "$HOME_DIR/bin/kc.sh" start-dev --http-host=127.0.0.1 --http-port=8180 --import-realm >/tmp/keycloak.log 2>&1 &
echo $! >/tmp/keycloak.pid
for i in $(seq 120); do
  curl -sf http://127.0.0.1:8180/realms/civitas-test/.well-known/openid-configuration >/dev/null && exit 0
  sleep 2
done
tail -30 /tmp/keycloak.log; exit 1
