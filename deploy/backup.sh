#!/usr/bin/env bash
# Nightly PostgreSQL backup for Souq. Keeps 14 days of dumps.
# Cron line (deploy/souq.cron):  30 2 * * * /opt/souq/deploy/backup.sh >> /var/log/souq-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."

BACKUP_DIR=${BACKUP_DIR:-/var/backups/souq}
KEEP_DAYS=${KEEP_DAYS:-14}
COMPOSE_FILE=${COMPOSE_FILE:-compose.prod.yaml}
ENV_FILE=${ENV_FILE:-.env.production}
mkdir -p "$BACKUP_DIR"
file="$BACKUP_DIR/souq-$(date -u +%Y%m%d-%H%M%S).dump"

# Custom format (-Fc): compressed, and pg_restore can restore all or part of it.
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
  pg_dump -U souq -d souq -Fc > "$file.tmp"
mv "$file.tmp" "$file"
echo "$(date -u +%FT%TZ) backup ok: $file ($(du -h "$file" | cut -f1))"

find "$BACKUP_DIR" -name 'souq-*.dump' -mtime +"$KEEP_DAYS" -delete
