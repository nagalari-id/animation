// Isi cerita: siapa berdiri di mana, berbuat apa, efek apa. S[id](t, cam, out), t = detik film.
// Tambah class/senjata/boss baru di sini: daftarKelas(...), daftarSenjata(...), daftarBoss(...).
import { Adegan, panggung, SIAP, tebas, sabet, angka, ledak, kodok, main, naikan, cvPlus, cvBara, debu, cahaya, kejut, lompat, nk } from "./cast";
import { HERO_T, FROG, PUKUL, pop, saat, smooth, V3 } from "./story";

const A: V3 = [-0.9, 0, 0.5], M: V3 = [0.95, 0, -0.1];
const S: Adegan = {
  1: (t, cam, out) => { // pemula memukul Frogzard
    main(out, cam, t, "hero", HERO_T, t < saat("lawan") ? { expr: kejut(t, [[0, "smile"], [saat("aqw"), "grin"]]), naik: [nk(t, saat("aqw"), 14, 60), 12] }
      : { k: tebas(t, PUKUL), expr: "stern", tilt: 4, hop: Math.max(...PUKUL.map((h) => lompat(t, h - 0.3, 0.34, 0.2))) });
    PUKUL.forEach((h, i) => { sabet(out, t, h, FROG[0] - 0.3, 1.25, 0.5, 1.7, -0.3, "#8fd0ff", "#e4f4ff"); angka(out, t, h, "100", FROG[0] + (i - 0.5) * 0.5, 1.85, 0.5, "#ffffff", 0.5, 0.75, 0.2); });
    kodok(out, t, FROG, PUKUL);
  },
  2: (t, cam, out) => { // mana terisi waktu memukul, lalu waktu dipukul
    const p = saat("nyerang"), q = saat("dipukul"), H = [p], isi = Math.max(pop(t, p), 0) * (1 - smooth((t - p - 1.1) / 0.3)) + pop(t, q);
    cahaya(out, A[0], 1.3, A[2] - 0.6, 4.5, "#5fc4ff", 0.6 * isi); debu(out, t, 12, cvBara, "bara", [-3, 3, 0, 6, -1], 0.5, 0.14);
    main(out, cam, t, "ds", A, { k: t > p - 0.5 && t < q - 0.35 ? tebas(t, H) : t >= q - 0.35 ? SIAP : undefined, expr: kejut(t, [[0, "smile"], [p - 0.4, "stern"], [q, "shock"], [q + 0.4, "grin"]]), tilt: -8 * smooth((t - q) / 0.08) * (1 - smooth((t - q - 0.2) / 0.3)), hop: lompat(t, p - 0.3, 0.34, 0.2) });
    sabet(out, t, p, M[0] - 0.35, 1.2, 0.5, 2.0, -0.3); angka(out, t, p, "250", M[0], 2.1, 0.5, "#ffd24a", 0.6, 0.9);
    ledak(out, t, q, A[0] + 0.45, 1.2, A[2] + 0.4, 1.4, "#fff2a8", "#ff7a2a"); naikan(out, t, A[0], A[2], isi, cvPlus("#5fc4ff"), "mana");
    const maju = smooth((t - q + 0.3) / 0.28) * (1 - smooth((t - q - 0.05) / 0.3)); kodok(out, t, [M[0] - 0.75 * maju, 0.35 * maju, M[2] + 0.2 * maju], H);
  },
  3: (t, cam, out) => { // dua class menoleh ke penonton
    const k = saat("class", 2);
    main(out, cam, t, "hero", [-1.0, 0, 0.2], { expr: "smile", naik: [18, 12], look: 1 });
    main(out, cam, t, "ds", [0.6, 0, 0.3], { balik: true, expr: kejut(t, [[0, "neutral"], [k, "grin"]]), naik: [nk(t, k, 14, 70), 12], hop: lompat(t, k, 0.3, 0.12) });
  },
};
export const stage = panggung(S);
