# Annuaire de démonstration (même configuration que les tests).
FROM debian:bookworm-slim
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends slapd ldap-utils && rm -rf /var/lib/apt/lists/*
COPY tools/dev-slapd.sh /usr/local/bin/dev-slapd.sh
ENV SLAPD_URL=ldap://0.0.0.0:3890 SLAPD_FOREGROUND=1
CMD ["sh", "/usr/local/bin/dev-slapd.sh"]
