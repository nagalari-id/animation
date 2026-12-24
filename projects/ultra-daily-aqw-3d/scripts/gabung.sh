#!/bin/bash
# Gabungkan potongan render + suara.  scripts/gabung.sh <folder-potongan> <keluaran.mp4>
cd "$(dirname "$0")/.."; ls "$1"/p*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > "$1/daftar.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$1/daftar.txt" -i audio/out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$2"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of default=nw=1 "$2"
