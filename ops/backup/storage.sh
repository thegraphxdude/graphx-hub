# Shared by backup.sh and restore.sh: maps STORAGE_* variables to the AWS CLI's names.
: "${STORAGE_ENDPOINT:?STORAGE_ENDPOINT is not set (R2: https://<account-id>.r2.cloudflarestorage.com)}"
: "${STORAGE_BUCKET:?STORAGE_BUCKET is not set}"
: "${STORAGE_ACCESS_KEY_ID:?STORAGE_ACCESS_KEY_ID is not set}"
: "${STORAGE_SECRET_ACCESS_KEY:?STORAGE_SECRET_ACCESS_KEY is not set}"

export AWS_ACCESS_KEY_ID="$STORAGE_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$STORAGE_SECRET_ACCESS_KEY"
export AWS_DEFAULT_REGION="${STORAGE_REGION:-auto}" # R2 uses "auto"
# Only send checksums when the API requires them (newer AWS CLIs default to always, which some
# S3-compatible stores reject).
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required
export AWS_RESPONSE_CHECKSUM_VALIDATION=when_required

PREFIX="${STORAGE_PREFIX:-graphx-hub}"

s3() {
  aws --endpoint-url "$STORAGE_ENDPOINT" s3 "$@"
}
