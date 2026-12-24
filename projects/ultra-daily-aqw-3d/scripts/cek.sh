#!/bin/bash
# Tiga lembar kontak bersamaan.  scripts/cek.sh <awalan> <tiap> [geser] -> out/<awalan>_{1,2,3}.jpg
cd "$(dirname "$0")/.."; export CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell} TEMP_DIR=$PWD/tmp TMPDIR=$PWD/tmp LEBAR=${LEBAR:-330}
P='{"post":{"msaa":0}}'; G=${3:-0}
export SERVE=$(node -e 'import("@remotion/bundler").then(async b=>{console.log(await b.bundle({entryPoint:require("path").resolve("src/index.ts"),publicDir:require("path").resolve("public"),outDir:require("path").resolve("tmp/bundle")}))})' | tail -1)
i=0; for r in "$((8+G)) 860" "$((868+G)) 1748" "$((1752+G)) 2546"; do i=$((i+1)); (timeout 150 node scripts/lembar.mjs out/$1_$i.jpg $r $2 0.33 7 "$P" 2>&1 | grep -v -i "memory\|docker\|lower amount\|THREE\.") & done; wait
