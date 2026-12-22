#!/bin/bash
# Suara dasar 5 tokoh dari deskripsi (bukan tiruan suara orang nyata): bash suara-dasar.sh <seed>
cd "${TTS_DIR:-/home/user/tts}"
gen(){ ./b/bin/llama-tts -m m/lm.gguf -mm m/mm.gguf -t 2 -s $2 -p "$3" --output out/ref_$1_$2.wav > out/ref_$1_$2.log 2>&1; }
job(){ for s in $1; do 
gen godok $s "(A teenage boy, seventeen years old, bright energetic voice, natural casual storytelling, slightly raspy)Jadi gini ceritanya. Waktu itu kami lagi nongkrong di rumah, terus tiba-tiba ada kejadian yang aneh banget."
gen yaya $s "(A teenage girl, clear and confident voice, smart, calm, natural conversation)Coba kita pikirin pelan-pelan. Kalau semua orang bilang nggak tahu, berarti ada yang kelewat dari awal."
gen zeke $s "(A young man, deep low voice, laid-back and cool, natural casual conversation)Santai aja, bro. Gue udah biasa ngadepin yang beginian, nggak ada yang perlu ditakutin."
gen mon $s "(A playful cute young girl, high-pitched voice, cheerful and spoiled, casual conversation)Ih, kalian lama banget sih! Aku udah nungguin dari tadi, ayo dong kita jalan sekarang."
gen pisang $s "(A young man, soft quiet monotone voice, flat, emotionless, slow, deadpan)Saya dari tadi duduk di sini. Tidak ada yang bertanya, jadi saya diam saja."
done; }
job "$1"
