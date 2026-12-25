# Menulis film: story.ts, adegan.ts, teks.tsx

Daftar isi: Ruang dan ukuran · story.ts · adegan.ts (tokoh, boss, efek, taunt) · teks.tsx · Pola adegan yang berhasil

## Ruang dan ukuran
Satuan meter. x kanan, y atas, z ke arah kamera. Tokoh ±2,2 m, berdiri di y = 0. Kamera biasanya di z 7–9, fov 40–42. Di layar tegak lebar yang terlihat cuma 0,43 × jarak: di jarak 8 m lebarnya 3,5 m, jadi dua tokoh + satu boss sudah penuh. `t` = detik film, `f` = frame (30 fps).

## story.ts
- `D`: `[frame mulai, tempat]` per shot. Mulai 2–4 frame sebelum kata pertamanya: `fr("pakai", 1, -0.1)`.
- `CAMS[id]`: daftar kunci `{ f, cut?, dur?, s: (f) => D_(f, f0, posisi, pandangan, laju, { fov, roll }, hentakan) }`. `cut: true` = potong keras; tanpa itu = meluncur. Shot di atas 4 detik butuh 2–3 kunci supaya tidak diam.
- `KICKS`: `[detik, kuat]` di setiap benturan (0.4 kecil, 1 besar). `FLASHES`: kilat putih, hanya untuk momen besar (maks. 1 per 30 detik).
- `XFADE`: larut antar tempat; potongan keras untuk yang lain. `DOF`: cInf 0.003–0.006 = latar tajam (lukisan map perlu terbaca).
- `CEK`: posisi kaki + tinggi, supaya `cek_cerita.mjs <frame>` bisa menghitung letaknya di layar tanpa render.
- Rata-rata 4 detik per shot; hook lebih cepat (2–3 potongan dalam 5 detik).

## adegan.ts
`S[id] = (t, cam, out) => { ... }`, ditutup `export const stage = panggung(S)`. Fungsi murni dari t: jangan simpan keadaan antar frame, jangan pakai Math.random (pakai `hh(i, j)`).

**Tokoh** `main(out, cam, t, "lr", [x, 0, z], opsi)`
- `expr`: neutral stern grin laugh nervous shock relief smile dazed pained; ganti menurut kata: `kejut(t, [[0, "smile"], [saat("mati"), "shock"]])`.
- `k: tebas(t, [detik pukul, ...])` menebas; `k: SIAP` siaga. Tanpa k: `naik: [lengan depan, belakang]` derajat (0 turun, 90 mendatar, 150 ke atas), `ang` arah senjata. Gerak halus: `nk(t, t0, dari, ke)`.
- `balik: true` menghadap kiri. `hop: lompat(t, t0, lama, tinggi)`. `sj: null` tanpa senjata. `arms: "up"`, `mode: "sit" | "fall" | "march"`, `...jatuh(t, k)` terpental lalu duduk pusing. `tilt`, `headTilt` derajat.

**Boss** `boss(out, nama, [x, y, z], t, { sc, dx, dy, rot, a, flash, tint, amp, bay }, tinggi?)`; `flash: kena(t, hits)` berkilat saat dipukul, `dx: guncang(t, hits)` bergetar, `bay: 0` tanpa bayangan. Khusus: `tyn`, `orb(out, t, pos, skala)`, `kodok(out, t, pos, hits, mati?)`, `empat(out, t, [detik muncul ×4])`.

**Efek**: `sabet` (sabit tebasan) · `ledak` · `angka(out, t, t0, "250", x, y, z, warna)` damage · `lempar` (tebasan jarak jauh) · `cahaya` (pendar di belakang) · `debu(out, t, n, cvBara, "bara", [x0,x1,y0,y1,z], laju, ukuran)` · `kubah` (pelindung) · `laser` · `gelombang` · `naikan(..., cvTambah | cvPlus("#5fc4ff") | cvNaik, id)` heal, mana, buff · `pusing` · `silang` · `label`, `lencana` (nama dan nomor di dunia).

**Taunt**: `lafal(out, cam, t, "lr", pos, t0, opsi)` membaca Scroll of Enrage tepat di t0, lalu `tarik(out, t, t0, dari, ke)` garis merah ke boss, `bidik` tanda target, `flash: ketarik(t, t0)` pada boss.

Gambar lain dari `public/aqw` atau lukisan sendiri: `out.spr.push({ id, img | cv, x, y, z, w, h, rot, alpha, add, front, order })`.

## teks.tsx
Subtitle per kata otomatis (`<Subtitle t={t} />`, y 1335). Teks lain dibungkus `<Muncul t a b y getar>` di y 150–560: `Besar` judul (px 110–240, gradasi EMAS/MERAH/BIRU), `Pil`, `Boss` (nomor + nama + map), `Bar` HP/mana, `Hitung` hitungan mundur, `Tombol`, `Chip` hadiah, `Langkah`, `Papan` pembagian tugas, `Ikon` skill class, `Minggu`. Satu gagasan sekali tampil, 2–5 kata, muncul tepat saat katanya disebut, hilang sebelum teks berikutnya. Yang dibaca di layar tidak perlu mengulang subtitle; pilih angka, nama, dan larangan.

## Pola adegan yang berhasil (nomor shot di contoh/)
- Hook: damage kecil berulang, wajah kecewa (1), lalu semua boss muncul satu per satu (2–3).
- Item wajib: benda besar melayang dengan sinar (5), cara pakainya diperagakan (6), cara membuatnya (7).
- Kenalkan tim: satu orang per beat, ikon skill + satu kata tugas (8).
- Boss: kartu nama + map (9) → serangan diperlihatkan (10) → cara menghindar diperagakan (11) → lanjut (12).
- "Apa yang terjadi kalau salah" selalu lebih kuat daripada kalimat peringatan: tokoh terpental (10, 14, 39).
- Pembagian tugas rumit: papan yang barisnya menyala saat disebut + garis dari orang ke sasaran (27–32).
- Hadiah: barang muncul dengan ledakan, lalu bukti gunanya (23–24, 36–37). Penutup: pertanyaan + semua tokoh (39–40).
