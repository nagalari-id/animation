# Voice over v2 (dibuat mesin)

Model: VoxCPM2 (Apache-2.0) lewat `llama-tts` dari llama.cpp. Taruh di `$TTS_DIR`: `b/bin/llama-tts`, `m/lm.gguf` (VoxCPM2-Q8_0), `m/mm.gguf` (mmproj-VoxCPM2-BF16), keduanya dari `ggml-org/VoxCPM2-GGUF` di HuggingFace, dan folder `out/`.

1. `bash suara-dasar.sh 1` dan `2`: suara dasar tiap tokoh. Yang dipakai ada di `REF` pada `naskah.py`.
2. `python3 gen.py 1,2`: rekam semua kalimat. `python3 gen.py 5,6 g01,y03`: versi tambahan untuk kalimat tertentu.
3. `python3 banding.py`: dua rekaman kalimat yang sama harus mirip. Baris bertanda CEK perlu direkam lagi.
4. `python3 susun.py <folder keluar>`: pakai versi di `PICK`, ratakan volume, susun VO dan `lines.json`.

`z05`, `g08`, dan `z03` juga direkam dengan gaya khusus (jeritan, bisikan) di luar `naskah.py`.
