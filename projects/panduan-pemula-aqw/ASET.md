# Aset Panduan Pemula (30 Des 2026)
Status: **aset siap, menunggu VO.** `src/film/{story,adegan,teks,sampul}` masih film uji 25 shot (satu shot per kelompok aset); ganti dengan alur cerita setelah VO ada. `voice/words.json` cuma waktu perkiraan.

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
| Set pemula: **Set of Awe** | `kelas/awe_set`, `awe_helm`, `awe_cape` = `aw` (pakai helm) dan `awr` (tanpa helm) di `tim.ts` | AQW Wiki. Armor, helm, dan jubahnya masing-masing +25% rep, gold, XP, CP; bahannya Relic, digabung di toko Valencia (/museum) |
| Set pemula: **Master Trainer** | `kelas/mtrainer`, `mt_helm` (utuh, untuk dipajang), `mt_tudung` (dipakai di kepala) = `mt` dan `mtr` | AQW Wiki. Armor +25% gold, XP, rep, CP (Base Level 40); helm +10% damage (Base Level 30); hadiah acak dari Training Golem (/chchallenge) |
| **Toko Yulgar** (/join yulgar), armor | `kelas/y_*` = `yf` Fighter 5.000, `yh` Simple Green Healer's Robe 100, `yp` Blacksmith Apprentice 2.500, `yn` Blood Ninja 10.000, `ys` Scorpion Assassin Armor 30.000, `yv` Voodoo Brawler 12.000, `yi` Imperial Plate Armor 200.000, `yd` Ichneumon Dragonslayer 50.000, `yr` Peasant Rags 2 | AQW Wiki (Armor Shop, Free Player Shop, Suggestion Shop). Harga dalam gold, tidak ada yang khusus member. Ikat kepala ninja dan topeng scorpion lewat `scripts/toko_yulgar.py` |
| **Toko Yulgar**, senjata | `senjata/ys_*` = Genesis Sword 5.000, Staff of Pestilence 15.000, Grumpy Hammer 40.000, Kama 5.000, Barbed Horror 750, Dragon Saw 750, Broad Sword 2.000, Ichneumon's Grand Slayer 15.000, Absorbent Mop 500 | sama. Pasangan armor dan senjatanya pilihan sendiri, bukan set resmi (kecuali Ichneumon) |
| Papan | `src/film/pemula.tsx`: `DeskripsiClass`, `Kalender`, `JalurLevel`, `Bonus`, `JalanStory`, `PilihanClass`, `Misi`, `TokoYulgar` (daftar harga armor) | digambar ulang, bukan tangkapan layar; kalimat deskripsi class sama dengan wiki |

Pakai ulang dari proyek lama: mage, shaman, ap, loo, sc, lr, vhl, Gravelyn, Mirror Drakath, 12 Chaos Lord, Ezrajal/Warden/Engineer dan arenanya, Exalted Apotheosis, XP Boost, koin AC.

Tambahan alat di `scripts/gambar.py`: `isi` untuk armor (bagian yang pasti badan), `huruf` (hapus nama merah di atas boss), `tepian` (buang sisa latar di sepanjang tepi), `gamma` untuk senjata gelap.

Set pemula: titik potong di `aset/awe_set.json` dan `aset/mtrainer.json`; helm dan jubah lewat `scripts/set_pemula.py`. Mesin tokoh (`toon.ts`) sekarang mengenal `mantel` (jubah asli yang melambai di belakang badan), `ruang` (kartu lebih besar untuk helm bersayap tinggi), dan `wajahHelm` (mata dan mulut stickman di bukaan helm). Gambar Master Trainer aslinya gelap, dicerahkan lewat `gamma`.
