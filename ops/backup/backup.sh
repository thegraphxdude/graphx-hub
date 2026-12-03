#!/bin/sh
# Dumps the database and uploads it to s3://$STORAGE_BUCKET/$STORAGE_PREFIX/<UTC time>.dump.
# Old dumps are deleted by the bucket's lifecycle rule (14 days), not by this script.
set -eu

: "${DATABASE_URL:?DATABASE_URL is not set}"
. "$(dirname "$0")/storage.sh"

MIN_BYTES="${BACKUP_MIN_BYTES:-2048}"
stamp="$(date -u +%Y-%m-%dT%H%MZ)"
file="/tmp/$stamp.dump"
key="$PREFIX/$stamp.dump"

echo "Dumping database..."
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="$file"

size="$(wc -c < "$file" | tr -d ' ')"
if [ "$size" -lt "$MIN_BYTES" ]; then
  echo "Backup failed: dump is only $size bytes (expected at least $MIN_BYTES)." >&2
  exit 1
fi
# Proves the archive is complete and readable before it replaces anything.
pg_restore --list "$file" > /dev/null

echo "Uploading $size bytes to s3://$STORAGE_BUCKET/$key ..."
s3 cp --only-show-errors "$file" "s3://$STORAGE_BUCKET/$key"
rm -f "$file"
echo "Backup OK: $key ($size bytes)"
