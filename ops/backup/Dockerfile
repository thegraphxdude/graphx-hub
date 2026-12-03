# Nightly database backup job (step D.3). Runs as a Railway cron service: dumps Postgres, uploads the
# dump to S3-compatible storage (Cloudflare R2), exits. pg_dump must be >= the server version (18).
FROM postgres:18-alpine

RUN apk add --no-cache aws-cli

COPY ops/backup/backup.sh ops/backup/restore.sh ops/backup/storage.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/backup.sh /usr/local/bin/restore.sh

# Don't start a Postgres server: this image only uses the client tools.
ENTRYPOINT []
CMD ["backup.sh"]
