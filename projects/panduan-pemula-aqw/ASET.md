# Aset Panduan Pemula (30 Des 2026)
Status: **aset siap, menunggu VO.** `src/film/{story,adegan,teks,sampul}` masih film uji 15 shot (satu shot per kelompok aset); ganti dengan alur cerita setelah VO ada. `voice/words.json` cuma waktu perkiraan.

| Aset | Berkas | Sumber / cara buat |
|---|---|---|
| Class baru | `kelas/oracle, inversi, chunin, ranger` = `or`, `ei`, `ic`, `mr` di `tim.ts` | AQW Wiki (Oracle, Eternal Inversionist, Imperial Chunin, Master Ranger). Senjata yang mereka pegang cuma pelengkap |
| Senjata | `senjata/victory, glory, despair, awe, mts` | AQW Wiki. `mts` (Master Trainer's Sword) aslinya sangat gelap, dicerahkan lewat `gamma` |
| Monster | `wicewing` (/icewing), `horror` = Frostspawn Horror (**/icestormarena**), `golem` = Training Golem (/chchallenge), `naga_api` = Fire Dragon (/firewar), `dtroll` = Doomed Troll (/shadowbattleon), `tengkorak1` = Skeletal Warrior (/graveyard) | AQW Wiki |
| Frost Spirit (**/icestormunder**) | `roh.webp`, `roh()` di `adegan.ts` | di game monsternya **tidak kelihatan**, cuma ada tulisan merah namanya. Jangan diganti gambar monster lain |
| NPC | `arcana_npc` (guru Mage di /trainers), `valencia` (/museum), `peti` = Loot Chest (/river) | AQW Wiki |
| Map | `peta/trainers, river, firewar, icearena, shadowtown, icewing, iceunder, halltantang` | tangkapan layar AQW Wiki; tokoh dan nama pemain dihapus |
| Bagian map yang dilukis ulang | bekas boss di `icewing` dan `halltantang`, langit malam di atas tembok `icewing` dan `icearena`, `iceunder` dicerahkan | `scripts/rapi_map.py`, dijalankan sekali sesudah `gambar.py map <nama>` |
| Lambang | `tanda/enhance, forge, xp` | **gambar sendiri** (`scripts/tanda_pemula.py`); wiki tidak punya ikon enhancement |
| Papan | `src/film/pemula.tsx`: `DeskripsiClass`, `Kalender`, `JalurLevel`, `Bonus`, `JalanStory`, `PilihanClass`, `Misi` | digambar ulang, bukan tangkapan layar; kalimat deskripsi class sama dengan wiki |

Pakai ulang dari proyek lama: mage, shaman, ap, loo, sc, lr, vhl, Gravelyn, Mirror Drakath, 12 Chaos Lord, Ezrajal/Warden/Engineer dan arenanya, Exalted Apotheosis, XP Boost, koin AC.

Tambahan alat di `scripts/gambar.py`: `isi` untuk armor (bagian yang pasti badan), `huruf` (hapus nama merah di atas boss), `tepian` (buang sisa latar di sepanjang tepi), `gamma` untuk senjata gelap.
