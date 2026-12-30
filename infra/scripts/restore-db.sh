#!/usr/bin/env bash
set -euo pipefail

# PostgreSQL Restore Script for Gajendra Vilas
# Usage: ./restore-db.sh /path/to/gv_gajendravilas_db_YYYYMMDD_HHMMSS.sql.gz
if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup.sql.gz>"
  exit 1
fi

BACKUP_FILE="$1"
CONTAINER_NAME="${PG_CONTAINER:-gv-postgres}"
DB_NAME="${POSTGRES_DB:-gajendravilas_db}"
DB_USER="${POSTGRES_USER:-gajendravilas}"

if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "Error: Backup file not found: ${BACKUP_FILE}"
  exit 1
fi

echo "[$(date -Iseconds)] Restoring ${BACKUP_FILE} into ${DB_NAME}..."
gunzip -c "${BACKUP_FILE}" | docker exec -i "${CONTAINER_NAME}" psql -U "${DB_USER}" -d "${DB_NAME}"
echo "[$(date -Iseconds)] Restore complete."
