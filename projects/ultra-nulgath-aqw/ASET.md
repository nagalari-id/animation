# Aset Ultra Nulgath (30 Des 2026)
Status: **video jadi** (5:05, 78 shot), 3 pilihan thumbnail (`pedang`, `tim`, `jam`).

- VO dan lagu disimpan di luar repo (`voice/voice.wav`, `audio/in/lagu.*`). VO berbeda dari naskah awal; `voice/naskah.txt` sudah disamakan dengan yang diucapkan.
- Lagu (3:32) lebih pendek dari film: `python susun_lagu.py 32 920 344` di folder `audio/` mengulangnya mulus sekali (sambungan di 2:38) dan berakhir dengan penutup aslinya di detik terakhir.
- Detik semua kejadian ada di `KJ` dan `HIT` (`src/film/story.ts`), dipakai bersama oleh gambar, teks, dan `audio/acara.py`.
- Boss gelap cepat terlihat pucat kalau diberi kilat putih: kekuatannya untuk Nulgath cukup 0,08, bukan 0,4.

| Aset | Berkas | Sumber / cara buat |
|---|---|---|
| Nulgath | `public/aqw/nulgath.webp` | AQW Wiki (halaman monster Nulgath the ArchFiend), `scripts/potong_nulgath.py`. Tanduk, duri bahu dan siku utuh; sisi hitam dipertahankan |
| Pedang melayang | `public/aqw/pedang/` | senjata Overfiend Blade dari wiki dibalik, `scripts/pedang_nulgath.py`: utuh, marah, retak1, retak2, 25 kepingan |
| Arena | `peta/unulgath` | wiki /ultranulgath, dua tangkapan layar digabung; dinding di belakang boss dilukis ulang (`scripts/arena_nulgath.py`, jalankan sesudah `gambar.py map unulgath`) |
| Tempat lain | `peta/fs_tangga, fs_buku, fs_senjata` (/fiendshard), `refuge` (/voidrefuge), `citadel` (/citadel) | wiki, spesifikasi di `aset/*.json`, noda kecil dengan `scripts/noda.py` |
| Lambang | `tanda/kontrak1-3, jam45, insignia, roentgenium, amuk, mata` | **gambar sendiri** (`scripts/tanda_nulgath.py`); wiki tidak punya ikon Nulgath Insignia, Roentgenium, atau kontrak |
| Taunt, scroll, potion, elixir, tonic | `tanda/` | dibawa dari proyek Ultra Darkon |
| Class | `kelas/` | lr, loo, dot (dua orang: `dot`, `dot2` beda rambut), verus = `vdk`, vhl, ap, dll. dari proyek sebelumnya; **baru:** Chrono ShadowSlayer `css` (armor abu-abu jam hijau, `scripts/warna_slayer.py`) |

Alat di film: `src/film/nulgath.ts` (`pedang`, `pecah`, `turun`, `kontrak`, `lemparKontrak`, `tumpukan`, `cincinWaktu`, `behold`, `ledakPedang`, `tanda`), `teks.tsx` (`BarNulgath` dua bar darah + ikon taunt, `PapanAura` = tiruan Advanced Options, digambar ulang).
