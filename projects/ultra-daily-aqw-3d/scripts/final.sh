#!/bin/bash
# Render penuh 1080x1920 dengan beberapa pekerja (potongan 90 frame; yang sudah jadi dilewati).  scripts/final.sh <folder> <bundle> [pekerja=3]
cd "$(dirname "$0")/.."; export CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} TEMP_DIR=$PWD/tmp TMPDIR=$PWD/tmp SERVE=$PWD/$2
rm -f "$1"/*.kunci "$1"/*.x.mp4; n=${3:-3}
for ((k=0;k<n;k++)); do node scripts/pekerja.mjs "$1" $k $n 90 1 '{"post":{"msaa":0,"dpr":1}}' 2>&1 | grep -v -i "memory\|docker\|lower amount\|THREE\." & done; wait; ls "$1"/*.mp4 | wc -l
