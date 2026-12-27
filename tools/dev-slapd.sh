#!/bin/sh
# slapd jetable sur 127.0.0.1:3890 (développement et CI). Paquets : slapd ldap-utils.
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
/usr/sbin/slapd -f $d/slapd.conf -h ldap://127.0.0.1:3890/ && sleep 1
printf 'dn: dc=example,dc=org\nobjectClass: dcObject\nobjectClass: organization\no: ex\ndc: example\n' | ldapadd -x -H ldap://127.0.0.1:3890 -D cn=admin,dc=example,dc=org -w adminpw >/dev/null
