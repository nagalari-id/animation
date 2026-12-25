# Gambar AQW

## Sudah tersedia
- **Class** (nama di `main(...)`): `hero` Warrior, `vhl` Void Highlord, `cav` Chaos Avenger, `loo` Lord Of Order, `ap` ArchPaladin (0 AC), `lr` Legion Revenant, `pyro` Infernal Flame Pyromancer, `ds` Dragonslayer.
- **Senjata**: `pedang` Default Sword, `suci` Blinding Light of Destiny (Axe), `gelap` Blade of the Loyal Legion Warrior, `tertib` Lord of Order Polearm, `iblis` Overfiend Blade, `kacau` Chaos Avenger Greatsword, `apo` Exalted Apotheosis.
- **Boss/monster**: ezrajal, warden, engineer, tyndarius, orb (orb api), frogzard, pyromancer (armor utuh), neveya (NPC spellcraft), enrage (lambang scroll).
- **Map** (`Place3` di `tempat.ts`): kota = /battleontown, inn/jam/papan = /timeinn, spell = /spellcraft, ezrajal, warden, engineer, lava/ladang = /ultratyndarius.
- **Ikon skill**: LoO, AP, LR, VHL, Chaos Avenger (`SKILL` di `papan.tsx`).

## Mengambil dari wiki
```bash
python scripts/gambar.py cari "archmage"                 # menebak alamat halaman (pencarian wiki sendiri mati)
python scripts/gambar.py wiki archmage-class             # teks skill + alamat gambar
python scripts/gambar.py unduh https://i.imgur.com/xxx.png archmage
python scripts/gambar.py kisi archmage                   # out/kisi_archmage.png, baca koordinatnya di sini
```
Map dicari dengan nama tempatnya, bukan perintah /join: "battleon town", "yulgar's inn". Halaman punya beberapa gambar: pilih yang memperlihatkan armor itu sendiri. Banyak item punya beberapa versi (AC, 0 AC, Merge, Rare) dengan gambar beda; kalau user menyebut versinya, ikuti. Kalau situs meminta pemeriksaan robot, jangan diakali: minta user mengirim screenshot. Host yang diperlukan: aqwwiki.wikidot.com, i.imgur.com, aqwwiki.wdfiles.com, huggingface.co (model gambar, sekali unduh ke `~/.cache/video-aqw`).

## Armor class baru
Tulis `aset/<nama>.json`, koordinat = piksel gambar asli yang terbaca di kisi. Contoh lengkap: `aset/dragonslayer.json`.
```json
{"latar":"rata", "leher":[178,118], "sol":522, "pusat":165, "bahu":[90,152], "bahu2":[208,150], "pegang":[80,285], "pinggul":[142,262],
 "kepala":[[x,y],...], "badan":[...], "lengan":[...], "kaki":[...]}
```
- `kepala` = kepala bawaan gambar, dibuang karena diganti kepala stickman. `leher` = ujung dagu.
- `lengan` dan `kaki` = lengan dan kaki **depan** (yang paling jelas). Yang belakang dibuat dari cerminannya; di gambar wiki sisi jauh sering hitam polos, jadi jangan dipakai.
- `bahu` tepat di pangkal lengan, di balik pelindung bahu. `pegang` = tengah kepalan tangan. `sol` = telapak kaki.
- `badan` mencakup pelindung bahu, jubah, sampai selangkangan, dan boleh menumpuk lengan sedikit.
- `latar`: `rata` (langit/warna polos), `putih`, `model` (latar ramai), atau kosong (otomatis/transparan). `gamma` 0.6–0.8 mencerahkan armor yang terlalu gelap.

`python scripts/gambar.py armor <nama>`, lihat `out/potong_<nama>.jpg`: tidak ada sisa rumput/langit, pangkal lengan bulat dan tersambung. Lalu daftarkan di atas `adegan.ts`:
```ts
daftarKelas("arch", { armor: "archmage", senjata: "tongkat", kain: true, rambut: potongan("#2b2b33", "#111118", PONI), nomor: 5,
  pundak: [[x, y], ...] });   // garis pelindung bahu depan; digambar ulang di atas lengan supaya sendinya tertutup
```
`kain: true` membuat jubah melambai; `celana: ["#222", 60]` mengisi paha kosong di balik jubah panjang. Rambut: `rambut()` jabrik, atau `potongan()` dengan PANJANG, KLIMIS, PONI, atau bentuk baru. Jangan memberi dua tokoh dalam satu adegan rambut yang sama.

## Senjata
`{"latar":"rata", "pegang":[x,y], "arah":[[x gagang,y],[x ujung,y]], "poli":[...], "lubang":[...]}` → `gambar.py senjata <nama>` (diputar jadi tegak, ujung di atas; garis putus-putus atau tangan di belakangnya dibuang dengan `poli`/`lubang` kalau masih tersisa) → `daftarSenjata("tongkat", "<nama>", 2.1)`; angka = panjang dalam meter, tokoh ±2,2 m.

## Boss dan monster
`gambar.py boss <nama>` memotong otomatis. Hasil kurang bersih: buat `aset/<nama>.json` dengan `poli` (batas luar) atau `buang`. Daftarkan: `daftarBoss("<nama>", tinggi, gerak)`; gerak 0 diam, 1 sayap, 2 kabut, 3 mesin, 4 api.

## Map
Pilih tangkapan layar ruangannya (959×494) di halaman tempat itu, bukan gambar peta dunia. Sekali jalan ±2–4 menit (hapus tokoh, lalu perbesar), jadi jalankan di latar belakang dan kumpulkan semua kotak `buang` dulu lewat `kisi`: setiap ulangan mengulang dari awal. Tulis `aset/<nama>.json`:
```json
{"src":[{"gambar":"map1","buang":[[0,0,190,84],[[x,y],[x,y],[x,y]]]}, {"gambar":"map2","buang":[...]}], "cermin":[[560,262,959,494]], "sumbu":969}
```
`buang` = kotak atau poligon berisi tokoh, HUD, nama pemain (koordinat 959×494). Tangkapan kedua menambal lubang di tangkapan pertama; `cermin` mengambil sisi seberang untuk ruangan simetris; sisanya ditebak model. Periksa `out/potong_<nama>.jpg`: tidak boleh ada nama pemain atau bayangan tokoh. Lalu tambahkan nama di `Place3`, `LIGHT_OF`, dan `PETA` (`tempat.ts`): `cx` kolom tengah, `yb` baris tepi belakang lantai, `zb` jarak dinding, `f` skala; mulai dari map yang bentuknya mirip.

**Boss di arenanya sendiri** (dipakai di video farming gold untuk 7 Ultra mingguan): user mau tiap Ultra tampil di arenanya, bukan di kartu.
- Boss berdiri: `const { p, m } = lantai(tempat, px, py)` memberi titik lantai 3D dan meter per piksel map; tinggi boss = piksel map x `m`, jadi ukurannya sama dengan di game.
- Boss duduk di singgasana: `titik(tempat, px, py)` menempelkannya tepat di singgasana lukisan.
- Sisa kecil di map yang sudah jadi: isi `tambal` (kotak langit/lantai) atau `halus` (langit kotak-kotak) di `aset/<nama>.json`, lalu `gambar.py tambal <nama>` (beberapa detik, tidak perlu mengulang map).
- Map gelap: tambah `terang: 1.45` di `PETA`; boss gelap: `tint: [2.3, 2.4, 2.6]`. Kaki boss harus di atas garis subtitle (turunkan `look` kamera).

