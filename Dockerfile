# Registre de connecteurs — image autonome (API HTTP sur :4100)
FROM node:22-bookworm-slim AS build
RUN npm i -g bun@1.5.0
WORKDIR /app
COPY . .
RUN bun install --frozen-lockfile --ignore-scripts \
 && bun run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production CONNECTORS_ROOT=/app PORT=4100
COPY --from=build /app /app
EXPOSE 4100
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
USER node
CMD ["node", "packages/registry/dist/src/cli.js", "serve"]
