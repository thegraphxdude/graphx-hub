#!/bin/sh
# Restores a backup into the database at TARGET_URL.
#   restore.sh <target-database-url> [latest | <file name, e.g. 2026-12-03T0800Z.dump>] [--yes-overwrite]
# Replaces the tables in the target. Refuses anything but a local database unless --yes-overwrite is given.
set -eu

target="${1:-}"
which="${2:-latest}"
confirm="${3:-}"
if [ -z "$target" ]; then
  echo "Usage: restore.sh <target-database-url> [latest|<file>.dump] [--yes-overwrite]" >&2
  exit 2
fi

. "$(dirname "$0")/storage.sh"

case "$target" in
  *@localhost:* | *@localhost/* | *@127.0.0.1:* | *@host.docker.internal:* | *@host.docker.internal/*) ;;
  *)
    if [ "$confirm" != "--yes-overwrite" ]; then
      echo "Refusing to restore into a non-local database without --yes-overwrite." >&2
      echo "This REPLACES its data with the backup." >&2
      exit 2
    fi
    ;;
esac

if [ "$which" = "latest" ]; then
  which="$(s3 ls "s3://$STORAGE_BUCKET/$PREFIX/" | awk '{print $4}' | grep '\.dump$' | sort | tail -n 1)"
  if [ -z "$which" ]; then
    echo "No backups found in s3://$STORAGE_BUCKET/$PREFIX/" >&2
    exit 1
  fi
fi

file="/tmp/$which"
echo "Downloading $PREFIX/$which ..."
s3 cp --only-show-errors "s3://$STORAGE_BUCKET/$PREFIX/$which" "$file"

echo "Restoring into $(echo "$target" | sed -E 's#^[a-z]+://([^@]*@)?([^/?]+).*#\2#') ..."
pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction --exit-on-error \
  --dbname="$target" "$file"
rm -f "$file"
echo "Restore OK: $which"
