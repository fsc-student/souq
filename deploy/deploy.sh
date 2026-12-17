#!/usr/bin/env bash
# Deploys Souq on the server: pull the new images, run the migrations, start, wait for health.
# GitHub cannot reach the practice server, so we run this on the server after CD pushed the images.
#   ./deploy/deploy.sh            # latest images
#   SOUQ_TAG=sha-abc1234 ./deploy/deploy.sh   # a specific version (also used to roll back)
#   SKIP_PULL=1 SOUQ_TAG=local ./deploy/deploy.sh   # images built locally, for a test run
set -euo pipefail
cd "$(dirname "$0")/.."

COMPOSE=(docker compose -f compose.prod.yaml --env-file .env.production)
HEALTH_URL=${HEALTH_URL:-http://127.0.0.1:3000/api/health}

if [ "${SKIP_PULL:-0}" != "1" ]; then # SKIP_PULL=1: test with images built on this machine
  echo "==> Pulling images (${SOUQ_TAG:-latest})"
  "${COMPOSE[@]}" pull web realtime worker
fi

echo "==> Starting the database and Redis"
"${COMPOSE[@]}" up -d --wait db redis

echo "==> Running database migrations (before the new version starts)"
"${COMPOSE[@]}" run --rm --no-deps worker node_modules/.bin/prisma migrate deploy

echo "==> Starting all services"
"${COMPOSE[@]}" up -d --remove-orphans

echo "==> Waiting for ${HEALTH_URL}"
for i in $(seq 1 30); do
  if curl -fsS "$HEALTH_URL" >/dev/null 2>&1; then
    echo "==> Healthy after $((i * 2)) s"
    "${COMPOSE[@]}" ps
    docker image prune -f >/dev/null
    exit 0
  fi
  sleep 2
done

echo "!! Not healthy after 60 s. Recent logs:" >&2
"${COMPOSE[@]}" logs --tail=50 web >&2
exit 1
