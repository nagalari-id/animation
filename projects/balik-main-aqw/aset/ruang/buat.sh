#!/bin/bash
# Render ruangan 3D ukuran penuh + geometrinya ke public/aqw/ruang. TEKSTUR = folder tekstur (lihat alat.py), PY = python yang punya bpy
#   bash buat.sh <warnet|rumah|sore> [skala%] [sampel]
cd "$(dirname "$0")"; n=$1; K=${2:-100}; N=${3:-56}; O=../../public/aqw/ruang; T=${TMPDIR:-/tmp}/ruang_$n.png; mkdir -p $O
case $n in warnet) a="warnet.py $T $K $N x $O/warnet.bin";; rumah) a="kamar.py $T $K $N malam $O/rumah.bin";; sore) a="kamar.py $T $K $N pagi";; esac
$PY $a && $PY -c "from PIL import Image; Image.open('$T').convert('RGB').save('$O/$n.webp', quality=95, method=6)" && ls -la $O/$n.webp
