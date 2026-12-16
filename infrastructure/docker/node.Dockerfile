FROM node:22-bookworm-slim
RUN apt-get -o Acquire::Retries=5 -o Acquire::http::Timeout=180 update && apt-get -o Acquire::Retries=5 -o Acquire::http::Timeout=180 install -y --no-install-recommends ca-certificates openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps/backend/package.json apps/backend/package.json
COPY --chown=node:node apps/frontend/package.json apps/frontend/package.json
RUN npm ci --include=optional --no-audit --no-fund
RUN node -e "require('lightningcss'); require('@tailwindcss/oxide'); console.log('Linux native dependencies loaded successfully')"
COPY --chown=node:node apps ./apps
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build node node_modules/prisma/build/index.js generate --schema apps/backend/prisma/schema.prisma
RUN npm run typecheck && NEXT_TELEMETRY_DISABLED=1 npm run build
RUN mkdir -p /app/.phase7-mail
ENV NEXT_TELEMETRY_DISABLED=1


