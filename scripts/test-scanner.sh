#!/bin/sh
# Exercise the real scanner using a harmless, local test signature. This does not validate vendor signatures.
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
printf 'ENF test signature only\n' > "$dir/fixture"
hash=$(md5sum "$dir/fixture" | cut -d ' ' -f 1)
size=$(wc -c < "$dir/fixture" | tr -d ' ')
printf '%s:%s:ENF.Local.Test\n' "$hash" "$size" > "$dir/test.hdb"
printf 'Harmless different content\n' | clamscan --database="$dir/test.hdb" --no-summary -
rc=0
clamscan --database="$dir/test.hdb" --no-summary "$dir/fixture" || rc=$?
test "$rc" = 1
echo 'Scanner ClamAV : contenu sain accepté et signature locale détectée.'
