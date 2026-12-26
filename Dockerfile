# The build only makes JavaScript, so it runs once for all kinds of processors
FROM --platform=$BUILDPLATFORM node:26-slim AS build
WORKDIR /src
ENV CI=true
COPY package.json pnpm-lock.yaml ./
# Node no longer comes with corepack
RUN npm install --global "$(node -p "require('./package.json').packageManager")" \
  && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build \
  && mkdir -p /out/data /out/app/scripts /out/app/src/constants /out/app/src/lib/auth \
  && cp -a .next/standalone/. /out/app/ \
  && cp -a .next/static /out/app/.next/static \
  && cp -a public /out/app/public \
  && cp dist/worker.cjs docker/start.mjs /out/app/ \
  # For a forgotten password
  && cp scripts/reset-password.mjs /out/app/scripts/ \
  && cp src/constants/auth.ts /out/app/src/constants/ \
  && cp src/lib/auth/password.ts /out/app/src/lib/auth/

FROM node:26-slim
LABEL org.opencontainers.image.source=https://github.com/Lavve/feedosaur_next
LABEL org.opencontainers.image.description="A self-hosted RSS reader with powerful features."
LABEL org.opencontainers.image.licenses=AGPL-3.0-only
ENV NODE_ENV=production \
  NODE_OPTIONS="--disable-warning=ExperimentalWarning --disable-warning=MODULE_TYPELESS_PACKAGE_JSON" \
  PORT=3200 \
  DATA_DIR=/data
WORKDIR /app
COPY --from=build /out/app ./
COPY --from=build --chown=node:node /out/data /data
VOLUME /data
USER node
EXPOSE 3200
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s \
  CMD ["node", "-e", "fetch(`http://localhost:${process.env.PORT}/api/health`).then(({ ok }) => process.exit(ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "start.mjs"]
