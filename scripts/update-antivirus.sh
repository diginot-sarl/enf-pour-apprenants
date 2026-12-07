#!/bin/sh
# Run inside the production container as enf. Never expose this command publicly.
set -eu
conf=$(mktemp)
trap 'rm -f "$conf"' EXIT
printf '%s\n' 'DatabaseDirectory /pb/clamav' 'DatabaseMirror database.clamav.net' 'Checks 12' 'TestDatabases yes' > "$conf"
freshclam --config-file="$conf"
printf 'ENF antivirus self-test\n' | clamscan --database=/pb/clamav --no-summary -
