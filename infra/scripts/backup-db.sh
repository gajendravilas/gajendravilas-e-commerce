#!/usr/bin/env bash
set -euo pipefail

# Automated PostgreSQL Backup Script for Gajendra Vilas
# Usage: ./backup-db.sh [backup_dir]
BACKUP_DIR="${1:-/var/backups/gajendravilas}"
CONTAINER_NAME="${PG_CONTAINER:-gv-postgres}"
DB_NAME="${POSTGRES_DB:-gajendravilas_db}"
DB_USER="${POSTGRES_USER:-gajendravilas}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/gv_${DB_NAME}_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"
echo "[$(date -Iseconds)] Starting backup of ${DB_NAME}..."
docker exec -t "${CONTAINER_NAME}" pg_dump -U "${DB_USER}" -d "${DB_NAME}" --no-owner --clean --if-exists | gzip -9 > "${OUT_FILE}"

# Optional: upload encrypted backup to S3 if AWS_BACKUP_BUCKET is configured
if [[ -n "${AWS_BACKUP_BUCKET:-}" ]]; then
  aws s3 cp "${OUT_FILE}" "s3://${AWS_BACKUP_BUCKET}/postgres/$(basename "${OUT_FILE}")" --sse AES256
fi

# Retain last 14 days locally
find "${BACKUP_DIR}" -name "gv_*.sql.gz" -mtime +14 -delete
echo "[$(date -Iseconds)] Backup complete: ${OUT_FILE}"
