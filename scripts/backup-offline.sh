#!/bin/sh
# Consistent offline backup of the persistent data directory; maintenance downtime.
set -eu
dest=${1:?Usage: scripts/backup-offline.sh /secure/backup-dir}
mkdir -p "$dest"
umask 077
stamp=$(date -u +%Y%m%dT%H%M%SZ)
docker compose stop enf
trap 'docker compose start enf' EXIT
docker compose run --rm --no-deps -T --entrypoint tar enf -czf - -C /pb pb_data > "$dest/enf-$stamp.tar.gz.tmp"
gzip -t "$dest/enf-$stamp.tar.gz.tmp"
mv "$dest/enf-$stamp.tar.gz.tmp" "$dest/enf-$stamp.tar.gz"
sha256sum "$dest/enf-$stamp.tar.gz" > "$dest/enf-$stamp.tar.gz.sha256"
printf 'Backup: %s\n' "$dest/enf-$stamp.tar.gz"
