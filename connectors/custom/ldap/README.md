# LDAP

Authentification (ou secret du coffre) : `{ "type": "CUSTOM_AUTH", "props": { "url", "bindDn", "password", "baseDn" } }`.

- Toute opération reste sous `baseDn` ; donnez en plus au compte de liaison des ACL minimales.
- `ldap://` impose StartTLS sauf `allowPlaintext`.
- Annuaire interne : ajoutez `hôte:port` à `egress.allow`.
- Mots de passe : RFC 3062 (OpenLDAP). Active Directory (`unicodePwd`) non pris en charge.

Tests réels : `LDAP_URL=ldap://127.0.0.1:3890 bun run test` (voir `test/ldap.test.ts`).
