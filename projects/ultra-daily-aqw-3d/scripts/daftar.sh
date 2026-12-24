#!/bin/bash
# Lembar kontak dari frame pilihan, dibagi ke 3 proses.  scripts/daftar.sh <awalan> "f,f,f;f,f,f;f,f,f" [skala]
cd "$(dirname "$0")/.."; export CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} TEMP_DIR=$PWD/tmp TMPDIR=$PWD/tmp LEBAR=${LEBAR:-360}
export SERVE=$(node -e 'import("@remotion/bundler").then(async b=>{console.log(await b.bundle({entryPoint:require("path").resolve("src/index.ts"),publicDir:require("path").resolve("public"),outDir:require("path").resolve("tmp/bundle")}))})' | tail -1)
IFS=';' read -ra G <<< "$2"; i=0
for g in "${G[@]}"; do i=$((i+1)); n=$(tr -cd , <<< "$g" | wc -c); (timeout 150 node scripts/lembar.mjs out/$1_$i.jpg 0 $n 1 ${3:-0.36} ${KOL:-6} "{\"post\":{\"msaa\":0},\"daftar\":[$g]}" 2>&1 | grep -v -i "memory\|docker\|lower amount\|THREE\.") & done; wait
