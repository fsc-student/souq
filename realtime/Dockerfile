# Souq realtime service (Socket.IO): production image (multi-stage, non-root).
# Build from the project root:  docker build -f realtime/Dockerfile -t souq-realtime .

# 1. Build: install everything, generate the Prisma client, and bundle the service
#    with esbuild into ONE JavaScript file (so the final image needs no node_modules).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY prisma ./prisma
COPY prisma.config.ts tsconfig.json ./
RUN npx prisma generate
COPY src/server ./src/server
COPY realtime ./realtime
RUN npx esbuild realtime/server.ts --bundle --platform=node --format=esm --target=node24 \
      --outfile=dist/server.mjs \
      --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"

# 2. Run: Node.js and one file, as the non-root "node" user
FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production REALTIME_PORT=4000
COPY --from=build --chown=node:node /app/dist/server.mjs ./server.mjs
USER node
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1
CMD ["node", "server.mjs"]
