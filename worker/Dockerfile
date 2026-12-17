# Souq worker (BullMQ jobs and emails): production image (multi-stage, non-root).
# It also carries the migrations and the Prisma CLI: deploy.sh runs `prisma migrate deploy` with it.
# Build from the project root:  docker build -f worker/Dockerfile -t souq-worker .

# 1. Build: install everything, generate the Prisma client, bundle the worker into one file.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
RUN npx prisma generate
COPY src ./src
COPY worker ./worker
RUN npx esbuild worker/index.ts --bundle --platform=node --format=esm --target=node24 \
      --outfile=dist/worker.mjs \
      --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"

# 2. Only the Prisma CLI, for migrations (installed in an empty folder, so nothing else comes along)
FROM node:24-alpine AS migrate-deps
COPY package.json /tmp/package.json
WORKDIR /app
RUN echo '{"private":true}' > package.json && \
    npm install --no-package-lock --ignore-scripts --no-audit --no-fund \
      "prisma@$(node -p "require('/tmp/package.json').dependencies.prisma")" \
      "dotenv@$(node -p "require('/tmp/package.json').dependencies.dotenv")"

# 3. Run
FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
COPY --from=migrate-deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node prisma.config.ts ./
COPY --chown=node:node prisma/schema.prisma ./prisma/schema.prisma
COPY --chown=node:node prisma/migrations ./prisma/migrations
COPY --from=build --chown=node:node /app/dist/worker.mjs ./worker.mjs
USER node
CMD ["node", "worker.mjs"]
