#!/usr/bin/env bash
# A backup only counts if it restores. Restores a dump into a scratch database and counts the listings.
#   ./deploy/restore-test.sh /var/backups/souq/souq-20261217-023000.dump
set -euo pipefail
cd "$(dirname "$0")/.."

dump=${1:?usage: restore-test.sh <file.dump>}
COMPOSE=(docker compose -f "${COMPOSE_FILE:-compose.prod.yaml}" --env-file "${ENV_FILE:-.env.production}")
psql=("${COMPOSE[@]}" exec -T db psql -U souq -v ON_ERROR_STOP=1)

"${psql[@]}" -d postgres -c "DROP DATABASE IF EXISTS souq_restore_test" -c "CREATE DATABASE souq_restore_test"
"${COMPOSE[@]}" exec -T db pg_restore -U souq -d souq_restore_test --no-owner < "$dump"

echo "listings in production:   $("${psql[@]}" -d souq -tAc 'SELECT count(*) FROM listings')"
echo "listings in the restore:  $("${psql[@]}" -d souq_restore_test -tAc 'SELECT count(*) FROM listings')"
"${psql[@]}" -d postgres -c "DROP DATABASE souq_restore_test" >/dev/null
