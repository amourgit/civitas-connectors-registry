#!/bin/sh
# slapd jetable (développement, CI, démo). Paquets : slapd ldap-utils.
# SLAPD_URL : adresse d'écoute ; SLAPD_FOREGROUND=1 : reste au premier plan (conteneur).
LISTEN=${SLAPD_URL:-ldap://127.0.0.1:3890}
d=/tmp/slapd; rm -rf $d; mkdir -p $d/db
cat > $d/slapd.conf <<C
include /etc/ldap/schema/core.schema
include /etc/ldap/schema/cosine.schema
include /etc/ldap/schema/inetorgperson.schema
modulepath /usr/lib/ldap
moduleload back_mdb
pidfile $d/pid
database mdb
suffix "dc=example,dc=org"
rootdn "cn=admin,dc=example,dc=org"
rootpw adminpw
directory $d/db
access to attrs=userPassword by self write by anonymous auth by * none
access to * by users read
C
/usr/sbin/slapd -f $d/slapd.conf -h "$LISTEN/" && sleep 1
printf 'dn: dc=example,dc=org\nobjectClass: dcObject\nobjectClass: organization\no: ex\ndc: example\n' | ldapadd -x -H ldap://127.0.0.1:${LISTEN##*:} -D cn=admin,dc=example,dc=org -w adminpw >/dev/null
# slapd s'est détaché : en conteneur, on attend tant qu'il vit.
if [ "${SLAPD_FOREGROUND:-}" = 1 ]; then while kill -0 "$(cat $d/pid)" 2>/dev/null; do sleep 2; done; fi
