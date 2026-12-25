// Isi cerita: siapa berdiri di mana, melakukan apa, dan efek apa yang muncul di tiap shot. S[id](t, cam, out), t = detik film.
import { Adegan, panggung, hh, q, front, blob, cvCahaya, cvLedak, cvCincin, cvRune, cvSinar, cvTambah, cvKoin, cvBara, medali, SIAP, tebas, boss, angka, ledak, sabet, cahaya, pusing, label, lencana, kena, guncang, kubah, kodok, empat, debu, lompat, nk, kejut, Kelas, CL, main, gulungan, bidik, cvTinta, cvNaik, naikan, lafal, tarik, panas, ketarik, gabung, tyn, orb, lempar, jatuh, API, WT, silang, laser, gelombang, pelindung, pecah, taruhAP, IMGEL, TT } from "./cast";
import type { Expr } from "./toon";
import { FPS, V3, smooth, clamp01, lin, pop, easeOut, HERO_T, FROG, EZ, HERO_A, WD, HERO_W, HEAL_W, EN, HERO_S, DRONE_D, DRONE_A, TY, ORB_L, ORB_R, BOSS4, APO, PYRO, HERO_V, TEAM, REGU, BARIS, API4, NEV, GUL, H4Z, H4Y } from "./story";
import { ASP } from "./sprites";

// ---------------- adegan ----------------
const S: Adegan = {
  1: (t, cam, out) => {
    const H = [0.45, 1.3, 2.1, 2.56], dk = t >= 98 / FPS;
    main(out, cam, t, "hero", HERO_T, !dk ? { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [2.3, "neutral"]]), tilt: 4, hop: Math.max(...H.map((h) => lompat(t, h - 0.3, 0.34, 0.22))) }
      : { expr: kejut(t, [[0, "neutral"], [3.98, "nervous"]]), naik: [nk(t, 3.88, 12, 52), nk(t, 3.88, 10, 46)], ang: nk(t, 3.88, -0.08, -0.3), headTilt: nk(t, 3.88, 0, 6), facing: 0 });
    H.forEach((h, i) => { sabet(out, t, h, FROG[0] - 0.3, 1.25, 0.5, 1.7, -0.3, "#8fd0ff", "#e4f4ff"); angka(out, t, h, "100", FROG[0] + 0.05 + (i - 1) * 0.1, 2.15, 0.5, "#ffffff", 0.55, 0.75); });
    if (dk) [3.4, 3.72, 4.02].forEach((h, i) => angka(out, t, h, "100", HERO_T[0] - 0.38 + i * 0.44, 2.12 + (i % 2) * 0.1, 0.5, "#ffffff", 0.3, 1.4, 0.16));
    kodok(out, t, FROG, H);
  },
  2: (t, cam, out) => { empat(out, t, [4.9, 5.4, 5.88, 6.34]); main(out, cam, t, "hero", [0, H4Y, H4Z], { expr: kejut(t, [[0, "neutral"], [4.9, "nervous"], [6.34, "shock"]]), arms: t > 6.32 ? "up" : undefined, ang: t > 6.32 ? 0.2 : -1.85, look: 0 }); debu(out, t, 14, cvBara, "bara", [-3, 3, 0, 8, 0], 0.5, 0.14); },
  3: (t, cam, out) => { empat(out, t, [0, 0, 0, 0], t > 8.68 ? 1 : 0); cahaya(out, 0, 4.4, -6, 16, "#ffd24a", 0.5 * pop(t, 8.68)); main(out, cam, t, "hero", [0, H4Y, H4Z], { expr: kejut(t, [[0, "shock"], [8.7, "stern"]]), k: t > 8.68 ? SIAP : undefined, ang: t > 8.68 ? undefined : -1.85 }); },
  4: (t, cam, out) => { // jam dinding Inn berangka XIII: jarum berputar lalu berhenti di XI, kemudian XII
    out.dyn.jam = lin([[0, 2], [10.7, 2], [12.15, 24], [12.76, 24], [13.05, 25]], t);
    main(out, cam, t, "hero", [-1.95, 0, 0.1], { expr: kejut(t, [[0, "neutral"], [10.6, "grin"]]), ang: -0.2 });
    main(out, cam, t, "loo", [-0.75, 0, 0.4], { expr: "smile", naik: [18, nk(t, 10.3, 62, 14)], balik: true, look: 1 });
  },
  5: (t, cam, out) => {
    const t0 = 17.46, s = pop(t, t0, 0.35), g = smooth((t - 16.6) / 0.8);
    cahaya(out, GUL[0], GUL[1], GUL[2] - 0.6, 3 + 5 * g, "#ff7a4a", 0.6 * g); ledak(out, t, t0, GUL[0], GUL[1], GUL[2] + 0.5, 5.5, "#fff0d8", "#ff5a3a");
    if (t < t0) for (let i = 0; i < 14; i++) { const u = (t * 1.4 + hh(i, 1)) % 1, a = i * 0.9, d = 2.4 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: GUL[0] + d * Math.cos(a), y: GUL[1] + d * Math.sin(a), z: GUL[2], w: 0.3, h: 0.3, add: true, glow: 1.4, alpha: g * u, order: 7 }); }
    if (s > 0) { out.spr.push({ id: "sinarM", cv: cvSinar("#ff8a5a"), x: GUL[0], y: GUL[1], z: GUL[2] - 0.8, w: 8, h: 8, rot: t * 0.35, add: true, alpha: 0.45, order: 1.5 }); gulungan(out, GUL[0], GUL[1] + 0.08 * Math.sin(t * 2.2), GUL[2], 2.5 * s, 0.06 * Math.sin(t * 1.6)); debu(out, t, 18, cvBara, "bara", [-2, 2, 0.4, 5.4, -0.8], 0.7, 0.2); }
    main(out, cam, t, "hero", [0.85, 0, 0.4], { balik: true, expr: kejut(t, [[0, "smile"], [15.6, "neutral"], [17.46, "shock"], [18.3, "grin"]]), arms: t > 17.44 && t < 18.3 ? "up" : undefined, ang: t > 17.44 && t < 18.3 ? 0.2 : -0.04, hop: lompat(t, 14.8, 0.3, 0.12) });
  },
  6: (t, cam, out) => {
    const t0 = 20.04, P: V3 = [-0.75, 0, 1.0], Q: V3 = [-1.95, 0, 0.1], sl = 22.22, m = smooth((t - 21.7) / 0.35), H = [sl];
    boss(out, "warden", WD, t, { dx: -0.8 * m, dy: -0.3 * m, sc: 1 + 0.08 * m, amp: 1.2 + 0.8 * m, flash: ketarik(t, t0 + 0.12, 0.7), rot: 0.05 * m }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, t > t0 ? "#ff6a5a" : "#b98cff", 0.5);
    tarik(out, t, t0 + 0.05, [P[0], 1.9, P[2]], [WT[0] - 0.8 * m, WT[1] - 0.3 * m, WT[2]]);
    main(out, cam, t, "loo", Q, { expr: kejut(t, [[0, "nervous"], [20.2, "relief"], [21.5, "smile"]]) }); bidik(out, t, Q[0], 2.55, Q[2] + 0.15, 1 - smooth((t - t0) / 0.15));
    lafal(out, cam, t, "hero", P, t0, { k: t > 20.6 ? SIAP : undefined, ang: t > 20.6 ? undefined : -1.85, expr: kejut(t, [[0, "stern"], [21.7, "nervous"], [22.22, "shock"], [22.75, "stern"], [23.4, "nervous"]]), tilt: -9 * smooth((t - sl) / 0.08) * (1 - smooth((t - sl - 0.2) / 0.3)) });
    H.forEach((h) => { sabet(out, t, h, P[0] + 0.45, 1.5, P[2] + 0.5, 2.2, 0.4, "#b05aff", "#fbe3ff", true); ledak(out, t, h, P[0] + 0.62, 1.1, P[2] + 0.4, 1.25, "#fbe3ff", "#b05aff"); });
  },
  7: (t, cam, out) => {
    const s = pop(t, 24.3, 0.3), k = 26.08, b = pop(t, k, 0.3), N: V3 = [NEV[0], 0, NEV[2]], x = -0.02, y = 1.75;
    out.spr.push({ id: "neveya", img: "neveya", x: N[0], y: 0.03 * Math.sin(t * 2.1), z: N[2], w: 2.45 * ASP.neveya * s, h: 2.45 * s * (1 + 0.006 * Math.sin(t * 2.4)), px: 0.45, py: 0.01 }); blob(out, N[0], 0, N[2], 1.2);
    main(out, cam, t, "hero", [-0.98, 0, 0.35], { expr: kejut(t, [[0, "smile"], [26.05, "grin"]]), ang: 0.02, naik: [nk(t, 26.4, 18, 118), 12], sj: t > 26.3 ? null : "pedang" });
    cahaya(out, x, y, 0.1, 2.6 * b, "#ffd24a", 0.85); if (b > 0) { const g = smooth((t - 26.62) / 0.3); out.spr.push({ id: "tinta", cv: cvTinta, x, y: y + 0.05 * Math.sin(t * 4), z: 0.3, w: 0.62 * b * (1 - g), h: 0.8 * b * (1 - g), rot: 0.1 * Math.sin(t * 3), front: true, order: 17 }); gulungan(out, x, y + 0.05 * Math.sin(t * 4), 0.32, 1.0 * pop(t, 26.66, 0.26)); }
    ledak(out, t, 26.66, x, y, 0.4, 2.6, "#fff6d0", "#ffb03a"); debu(out, t, 10, cvBara, "bara", [-1.4, 1.4, 0.3, 3.6, -0.2], 0.6, 0.13);
  },
  8: (t, cam, out) => {
    const C: [Kelas, number, Expr, string][] = [["loo", 29.62, "smile", "#ffcf8a"], ["ap", 31.76, "stern", "#ffe28a"], ["lr", 33.46, "stern", "#4fb4ff"], ["vhl", 35.66, "stern", "#ff6a5a"]];
    C.forEach(([n, t0, ex, c], i) => { const p = TEAM[i], a = smooth((t - t0 + 0.1) / 0.25), hop = lompat(t, t0 - 0.06, 0.32, 0.3) + (t < 29.4 ? lompat(t, 28.02 + i * 0.16, 0.28, 0.16) : 0), w = CL[n][2]; cahaya(out, p[0], 1.2, -1.2, 3.8, c, 0.25 + 0.6 * a, 1.5); out.spr.push({ id: "rune" + c, cv: cvRune(c), x: p[0], y: 0.05, z: p[2], w: 1.9, h: 1.9, flat: true, rot: t * 0.8, add: true, alpha: a, glow: 1.3, order: 2 });
      const up = t > t0 - 0.08, dps = i === 3; if (i === 2 && t > 34.0) lafal(out, cam, t, "lr", p, 34.52, { balik: true, expr: "grin", sj: "gelap" }, 0.6, 3);
      else main(out, cam, t, n, p, { sj: (i === 1 || i === 2) && t < t0 - 0.05 && t > 29.4 ? null : w, expr: a > 0.5 && i !== 1 ? "grin" : a > 0.5 ? "smile" : ex, balik: i >= 2, ...(dps ? { k: tebas(t, [35.7, 37.3]) } : { naik: [nk(t, t0 - 0.08, 18, 148), nk(t, t0 - 0.08, 10, 26)] as [number, number], ang: i === 0 ? nk(t, t0 - 0.08, -0.05, -0.16) : nk(t, t0 - 0.08, -0.45, -0.12) }), hop });
      if (dps && up) for (const h of [35.7, 37.3]) sabet(out, t, h, p[0] - 0.5, 1.5, p[2] + 0.7, 2.4, 0.2, "#ff5a3a", "#ffe0c0", true); });
    naikan(out, t, TEAM[0][0], TEAM[0][2] + 0.3, smooth((t - 30.86) / 0.2), cvNaik, "naik"); naikan(out, t, TEAM[1][0], TEAM[1][2] + 0.3, smooth((t - 32.68) / 0.2), cvTambah, "plus"); cahaya(out, TEAM[1][0], 1.2, TEAM[1][2] - 0.2, 3.2, "#6dffa8", 0.6 * smooth((t - 32.68) / 0.2));
  },
  9: (t, cam, out) => {
    const e = easeOut((t - 38.5) / 0.8); boss(out, "ezrajal", EZ, t, { dy: 6 * (1 - e), amp: 1.5 - 0.5 * e }); cahaya(out, EZ[0], 3.6, EZ[2] - 0.8, 9, "#ffeab0", 0.55 * e);
    ledak(out, t, 39.3, EZ[0], 0.5, EZ[2] + 0.4, 4.5, "#fffbe0", "#ffd86a"); API.forEach((n, i) => main(out, cam, t, n, REGU[i], { k: SIAP, expr: kejut(t, [[0, "stern"], [39.2, "shock"], [40.1, "stern"]]) })); debu(out, t, 12, cvBara, "bara", [-2, 4, 0, 7, -2], 0.7, 0.13);
  },
  10: (t, cam, out) => {
    const H = [43.6], kn = 44.3, mental = clamp01((t - kn) / 0.42), on = smooth((t - 41.02) / 0.25);
    boss(out, "ezrajal", EZ, t, { flash: kena(t, H), dx: guncang(t, H, 0.05), amp: 1 + on * 0.5 }); cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9, "#ffeab0", 0.5); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9, 3.5, [1.5, 0.95, 0.25], "#ffc53a", on);
    H.forEach((h) => { sabet(out, t, h, -0.2, 2.0, -0.6, 2.4, -0.2, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 1.0, 2.2, -0.6, "#ffffff", 0.6, 0.7); });
    if (t > 43.95 && t < kn + 0.05) { const u = clamp01((t - 43.95) / 0.35); out.spr.push({ id: "pantul", cv: cvCahaya("#ff5a2a"), x: 0.5 - 2.0 * u, y: 2.4 - 1.0 * u, z: -1.4 + 2.6 * u, w: 1.7, h: 1.7, add: true, glow: 1.6 }); }
    ledak(out, t, kn, HERO_A[0] + 0.2, 1.4, HERO_A[2] + 0.3, 2.8, "#fff2a8", "#ff4a2a"); angka(out, t, kn + 0.02, "-100", HERO_A[0] + 0.2, 1.75, 1.3, "#ff3a2a", 0.85, 1.05);
    const m = smooth((t - 43.35) / 0.2) * (1 - smooth((t - 43.75) / 0.25));
    if (t < kn) main(out, cam, t, "vhl", [HERO_A[0] + 0.55 * m, 0, HERO_A[2] - 0.9 * m], { k: tebas(t, H), expr: kejut(t, [[0, "nervous"], [43.2, "stern"], [43.9, "shock"]]), hop: lompat(t, 43.33, 0.4, 0.5) });
    else { const p: V3 = [HERO_A[0] - 0.4 * easeOut(mental), 0, HERO_A[2] + 0.5 * mental]; main(out, cam, t, "vhl", p, mental < 1 ? { mode: "fall", sj: null, expr: "shock", tilt: -22 * mental, naik: [142, 142], hop: lompat(t, kn, 0.42, 1.0) } : { mode: "sit", sj: null, expr: "dazed", naik: [40, 40] }); if (mental >= 1) pusing(out, t, p[0], 1.62, p[2]); }
  },
  11: (t, cam, out) => {
    const siap = smooth((t - 45.7) / 0.6), on = smooth((t - 47.5) / 0.25), k = 47.16, mu = smooth((t - k) / 0.22);
    boss(out, "ezrajal", EZ, t, { amp: 1 + siap * 0.8, dx: siap * (1 - on) * 0.05 * Math.sin(t * 45), flash: [1, 0.85, 0.4, 0.3 * siap * (0.6 + 0.4 * Math.sin(t * 18))] });
    cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9 + 2 * siap, "#ffeab0", 0.5 + 0.3 * siap); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9, 3.5, [1.5, 0.95, 0.25], "#ffc53a", on);
    if (t < 47.7) for (let i = 0; i < 16; i++) { const u = ((t * 1.5 + hh(i, 1)) % 1), a = i * 0.9, d = 3.8 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: EZ[0] + d * Math.cos(a), y: 3.1 + d * Math.sin(a), z: EZ[2] + 0.5, w: 0.34, h: 0.34, add: true, glow: 1.4, alpha: siap * u, order: 7 }); }
    main(out, cam, t, "vhl", [HERO_A[0] + 0.45 * (1 - mu), 0, HERO_A[2] - 0.5 * (1 - mu)], t < k ? { k: t < 45.75 ? tebas(t, [45.45]) : SIAP, expr: kejut(t, [[0, "stern"], [45.9, "nervous"]]) } : { expr: kejut(t, [[0, "stern"], [48.2, "whistle"]]), hop: lompat(t, k, 0.3, 0.3), ang: -0.15 });
  },
  12: (t, cam, out) => {
    const hil = smooth((t - 49.25) / 0.5), H = [50.0, 50.8], G = [50.4, 51.1]; boss(out, "ezrajal", EZ, t, { flash: kena(t, [...H, ...G]), dx: guncang(t, [...H, ...G], 0.08) }); cahaya(out, EZ[0], 3.4, EZ[2] - 0.8, 9, "#ffeab0", 0.5); kubah(out, t, EZ[0], 3.0, EZ[2], 2.9 + hil, 3.5 + hil, [1.5, 0.95, 0.25], "#ffc53a", 1 - hil);
    const m = Math.max(0, ...H.map((h) => smooth((t - h + 0.3) / 0.2) * (1 - smooth((t - h - 0.12) / 0.2)))), n = Math.max(0, ...G.map((h) => smooth((t - h + 0.3) / 0.2) * (1 - smooth((t - h - 0.12) / 0.2))));
    H.forEach((h, i) => { sabet(out, t, h, 0.1, 2.3 + i * 0.5, -0.8, 2.6, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.8, 3.4, -0.8, "#ffffff", 0.6, 0.7); }); G.forEach((h, i) => { sabet(out, t, h, 0.5, 1.8 + i, -1.2, 2.2, 2 + i, "#4fb4ff", "#e4f4ff"); angka(out, t, h, "100", 1.5, 2.8, -0.8, "#ffffff", 0.6, 0.7); });
    main(out, cam, t, "vhl", [-0.72 + 0.4 * m, 0, 1.0 - 1.0 * m], { k: tebas(t, H), expr: kejut(t, [[0, "neutral"], [49.4, "stern"]]), hop: 0.5 * m }); main(out, cam, t, "lr", [-1.95 + 0.7 * n, 0, 0.6 - 1.2 * n], { k: tebas(t, G), expr: "grin", hop: 0.5 * n });
  },
  13: (t, cam, out) => {
    const e = easeOut((t - 51.55) / 0.9), k = 52.44; boss(out, "warden", WD, t, { sc: 0.4 + 0.6 * e, dy: 1.6 * (1 - e), dx: 2.4 * (1 - e) + guncang(t, [k], 0.1), amp: 1.5, rot: -0.12 * Math.sin(clamp01((t - k + 0.1) / 0.6) * Math.PI) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, "#b98cff", 0.5 * e);
    if (t > k) for (let i = 0; i < 3; i++) { const u = (t - k - i * 0.13) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#e7b8ff", cv: cvCincin("#e7b8ff"), x: WD[0] - 1.6, y: 4.1, z: WD[2] + 0.4, w: 0.6 + 4 * u, h: 0.6 + 4 * u, add: true, alpha: 1 - u, order: 7 }); }
    API.forEach((n, i) => main(out, cam, t, n, REGU[i], { k: SIAP, expr: kejut(t, [[0, "stern"], [k, "shock"], [53.0, "nervous"]]) }));
  },
  14: (t, cam, out) => {
    const H = [53.75, 54.1, 54.46], g0 = 55.72, siap = smooth((t - 55.0) / 0.55) * (1 - smooth((t - g0 - 0.03) / 0.2)), kn = 56.98, P: V3 = [HERO_W[0], 0, HERO_W[2]];
    boss(out, "warden", WD, t, { sc: 1 + 0.07 * siap, flash: t < 54.9 ? kena(t, H) : [0.75, 0.45, 1, 0.22 * siap], dx: guncang(t, [...H, g0], 0.1), amp: 1.3 + siap }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9 + 3 * siap, "#b98cff", 0.5 + 0.5 * siap);
    H.forEach((h, i) => { sabet(out, t, h, 0.3 + i * 0.25, 2.6 + (i % 2) * 0.7, -1.0, 2.2, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.4 + i * 0.35, 3.8, -0.8, "#ffffff", 0.55, 0.6); }); gelombang(out, t, g0);
    ledak(out, t, kn, P[0] + 0.2, 1.3, P[2] + 0.3, 2.6, "#fbe3ff", "#b05aff"); angka(out, t, kn + 0.04, "HP 1", P[0] + 0.1, 1.7, 1.6, "#ff3a2a", 0.42, 1.0, 0.14);
    const j = clamp01((t - kn) / 0.35), q2: V3 = [P[0] - 0.1 * j, 0, P[2]]; main(out, cam, t, "vhl", q2, t < kn ? { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [55.1, "nervous"], [55.8, "shock"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.3, 0.34, 0.4))) } : jatuh(t, kn, 0.6)); if (j >= 1) pusing(out, t, q2[0], 1.62, q2[2]);
    main(out, cam, t, "loo", HEAL_W, { expr: kejut(t, [[0, "stern"], [55.7, "shock"], [57.1, "nervous"]]), naik: [18, nk(t, 55.7, 10, 40)] });
  },
  15: (t, cam, out) => {
    const L: V3 = [-1.5, 0, 0.9], t0 = 60.3, g0 = 61.7, k = 62.24; boss(out, "warden", WD, t, { amp: 1.3, flash: gabung(ketarik(t, t0 + 0.1), [0.75, 0.45, 1, 0.25 * smooth((t - 61.3) / 0.3) * (1 - smooth((t - g0) / 0.2))]), dx: guncang(t, [g0], 0.1) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9, "#b98cff", 0.55);
    tarik(out, t, t0 + 0.05, [L[0], 1.9, L[2]], WT);
    for (let i = 0; i < 9; i++) { const u = (t - g0 - i * 0.05) / 0.5; if (u > 0 && u < 1) { const a = (i % 3) - 1, x = WT[0] + (L[0] - WT[0]) * u, y = 2.6 + (1.2 - 2.6) * u + 1.2 * a * Math.sin(u * Math.PI), z = WT[2] + (L[2] - WT[2]) * u; cahaya(out, x, y, z, 1.7 * (1 - 0.4 * u), "#c07aff", 1, 7); out.spr.push({ id: "cin#d7a2ff", cv: cvCincin("#d7a2ff"), x, y, z, w: 1.5 * (1 - 0.6 * u), h: 1.5 * (1 - 0.6 * u), add: true, glow: 1.3, order: 7 }); } }
    ledak(out, t, k, L[0] + 0.25, 1.3, L[2] + 0.3, 2.4, "#fbe3ff", "#b05aff"); kubah(out, t, L[0], 1.0, L[2], 0.95, 1.25, [1.4, 0.35, 0.3], "#ff5a44", 0.75 * smooth((t - 61.5) / 0.2));
    main(out, cam, t, "loo", [-1.85, 0, -1.4], { expr: kejut(t, [[0, "neutral"], [k, "smile"]]) }); main(out, cam, t, "ap", [-1.0, 0, -1.1], { expr: "stern", k: SIAP });
    const H = [58.75, 59.4, 62.75]; main(out, cam, t, "vhl", [-0.2, 0, 0.5], { k: tebas(t, H), expr: kejut(t, [[0, "stern"], [k + 0.1, "grin"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.3, 0.34, 0.35))) }); if (t > 61) { sabet(out, t, 62.75, 0.5, 2.4, -1.2, 2.4, 0.5, "#ff5a3a", "#ffe0c0"); angka(out, t, 62.75, "100", 0.7, 3.4, -0.8, "#ffffff", 0.6, 0.7); }
    lafal(out, cam, t, "lr", L, t0, { expr: kejut(t, [[0, "stern"], [60.4, "grin"], [61.7, "stern"], [62.6, "grin"]]), hop: lompat(t, 58.7, 0.3, 0.2), tilt: -8 * smooth((t - k) / 0.06) * (1 - smooth((t - k - 0.15) / 0.25)) }, 1.1);
  },
  16: (t, cam, out) => {
    const L: V3 = [-1.5, 0, 0.9], H = [63.6, 64.2, 64.8, 65.24], kg = 67.18, am = smooth((t - kg) / 0.2), t0 = 67.62; boss(out, "warden", WD, t, { sc: 1 + 0.12 * am, amp: 1.3 + 1.4 * am, dx: guncang(t, H, 0.08) + am * 0.1 * Math.sin(t * 50), flash: am > 0 ? [1, 0.2, 0.12, 0.42 * am * (0.7 + 0.3 * Math.sin(t * 30))] : kena(t, H) }); cahaya(out, WD[0], 3.6, WD[2] - 0.8, 9 + 4 * am, am > 0.4 ? "#ff3a2a" : "#b98cff", 0.5 + 0.4 * am);
    H.forEach((h, i) => { sabet(out, t, h, 0.3 + (i % 2) * 0.4, 2.4 + (i % 3) * 0.6, -1.0, 2.3, i, i % 2 ? "#ffe28a" : "#ff5a3a", "#fff0d8"); angka(out, t, h, "100", 0.5 + (i % 2) * 0.5, 3.7, -0.8, "#ffffff", 0.55, 0.6); });
    for (let i = 0; i < 3; i++) { const u = (t - kg - i * 0.13) / 0.6; if (u > 0 && u < 1) out.spr.push({ id: "cin#ff8a7a", cv: cvCincin("#ff8a7a"), x: WD[0] - 1.6, y: 4.1, z: WD[2] + 0.4, w: 0.6 + 5 * u, h: 0.6 + 5 * u, add: true, alpha: 1 - u, order: 7 }); }
    tarik(out, t, t0 + 0.04, [L[0], 1.9, L[2]], WT); main(out, cam, t, "ap", [-1.0, 0, -1.1], { k: tebas(t, [H[1], H[3]]), expr: kejut(t, [[0, "stern"], [kg, "shock"]]) }); main(out, cam, t, "vhl", [-0.2, 0, 0.5], { k: tebas(t, [H[0], H[2]]), expr: kejut(t, [[0, "stern"], [kg, "shock"]]), hop: Math.max(0, lompat(t, H[0] - 0.3, 0.34, 0.35), lompat(t, H[2] - 0.3, 0.34, 0.35)) });
    lafal(out, cam, t, "lr", L, t0, { expr: kejut(t, [[0, "stern"], [kg, "nervous"], [t0, "stern"]]) }, 3.8);
  },
  17: (t, cam, out) => {
    const e = easeOut((t - 67.95) / 1.05); boss(out, "engineer", EN, t, { dy: 4 * (1 - e) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5 * e); ledak(out, t, 69.08, EN[0], 0.4, EN[2] + 0.4, 4, "#ffffff", "#9fd4ff");
    out.dyn.droneD = { s: pop(t, 69.3), panas: 0 }; out.dyn.droneA = { s: pop(t, 69.5), panas: 0 }; API.forEach((n, i) => main(out, cam, t, n, [REGU[i][0] - 0.05, 0, REGU[i][2] + 0.2], { k: SIAP, expr: kejut(t, [[0, "stern"], [69.1, "shock"], [69.8, "nervous"]]) }));
  },
  18: (t, cam, out) => {
    const jl = clamp01((t - 70.2) / 1.5), kn = 73.18, P: V3 = [-2.0 + 1.35 * jl, 0, 1.3 - 0.3 * jl], isi = smooth((t - 72.5) / 0.55) * (1 - smooth((t - kn) / 0.1)), M: V3 = [EN[0] - 0.5, 3.6, EN[2] + 0.2];
    boss(out, "engineer", EN, t, { amp: 1 + isi, flash: [0.7, 0.95, 1, 0.3 * isi] }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5); cahaya(out, M[0], M[1], M[2], 3.4 * isi, "#9fe4ff", 1, 7); out.dyn.droneD = { s: 1, panas: 0 }; out.dyn.droneA = { s: 1, panas: isi };
    const w = smooth((t - kn + 0.05) / 0.05) * (1 - smooth((t - kn - 0.12) / 0.2)); laser(out, cam, M, [P[0] + 0.1, 1.2, P[2] - 0.1], 0.75 * w); ledak(out, t, kn, P[0] + 0.2, 1.3, P[2] + 0.3, 3.4, "#ffffff", "#6fc6ff"); angka(out, t, kn + 0.05, "MATI!", P[0] + 0.1, 1.75, P[2] + 0.5, "#ff3a2a", 0.5, 1.2, 0.2);
    main(out, cam, t, "vhl", P, t < kn ? (jl < 1 ? { mode: "march", phase: q((t * 1.6) % 1, 40), expr: "whistle", ang: -0.5, naik: [22, 20] } : { k: SIAP, expr: kejut(t, [[0, "neutral"], [72.3, "nervous"], [73.0, "shock"]]) }) : jatuh(t, kn, 0.8)); if (t > kn + 0.35) pusing(out, t, P[0], 1.62, P[2]);
    main(out, cam, t, "loo", [-2.15, 0, -0.3], { expr: kejut(t, [[0, "neutral"], [71.3, "shock"]]), naik: [18, nk(t, 71.3, 12, 78)] });
  },
  19: (t, cam, out) => {
    const s = smooth((t - 74.4) / 0.4), on = smooth((t - 74.95) / 0.35), H = [75.6]; boss(out, "engineer", EN, t, {}); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    out.dyn.droneD = { s: 1 + 0.12 * Math.sin(clamp01((t - 74.35) / 0.4) * Math.PI), panas: 0 }; out.dyn.droneA = { s: 1 + 0.12 * Math.sin(clamp01((t - 74.5) / 0.4) * Math.PI), panas: 0 };
    label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.25, DRONE_D[2], 0.4, "#ff4634", pop(t, 74.0)); label(out, "Attack Drone", DRONE_A[0], DRONE_A[1] + 1.4, DRONE_A[2], 0.48, "#ff4634", pop(t, 74.2)); pelindung(out, t, s);
    kubah(out, t, EN[0], 3.0, EN[2], 2.8, 3.5, [0.4, 1.05, 1.6], "#8fdcff", on); sabet(out, t, 75.6, 0.1, 2.0, -1.4, 2.2, 0, "#ff5a3a", "#ffe0c0"); angka(out, t, 75.62, "0", 1.15, 3.7, -1.0, "#d6dbe4", 0.95, 0.85);
    main(out, cam, t, "vhl", HERO_S, { k: tebas(t, H), expr: kejut(t, [[0, "nervous"], [75.2, "stern"], [75.7, "shock"]]), hop: lompat(t, 75.3, 0.34, 0.4) });
  },
  20: (t, cam, out) => {
    const k1 = 77.5, k2 = 78.82, H1 = [77.05, 77.48], H2 = [78.8], H3 = [79.5, 79.92]; boss(out, "engineer", EN, t, { flash: gabung(kena(t, [k2, ...H3])), dx: guncang(t, [k2, ...H3], 0.1) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    const a1 = t < k1, a2 = t < k2; out.dyn.droneD = a1 ? { s: 1 + guncang(t, H1, 0.12), panas: t > 77.05 ? 0.6 : 0 } : null; out.dyn.droneA = a2 ? { s: 1, panas: t > 78.5 ? 0.6 : 0 } : null;
    for (const [p, on] of [[DRONE_D, a1], [DRONE_A, a2]] as const) if (on) out.sinar.push({ a: [p[0], p[1] + 0.2, p[2]], b: [EN[0] - 0.4, 3.2, EN[2]], w: 0.09, col: [0.7, 1.5, 2.2] });
    kubah(out, t, EN[0], 3.0, EN[2], 2.8, 3.5, [0.4, 1.05, 1.6], "#8fdcff", a2 ? (a1 ? 1 : 0.65) : 1 - smooth((t - k2) / 0.2));
    if (a1) { label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.25, DRONE_D[2], 0.4); lencana(out, 1, DRONE_D[0] - 0.95, DRONE_D[1] + 0.2, DRONE_D[2] + 0.3, 0.62 * pop(t, 76.6)); } if (a2) { label(out, "Attack Drone", DRONE_A[0], DRONE_A[1] + 1.4, DRONE_A[2], 0.48); lencana(out, 2, DRONE_A[0] - 1.15, DRONE_A[1] + 0.2, DRONE_A[2] + 0.3, 0.8 * pop(t, 78.15), "#2f6fd0"); }
    H1.forEach((h) => sabet(out, t, h, DRONE_D[0] - 0.2, 2.2, 0.0, 2.0, 0.2, "#ff5a3a", "#ffe0c0")); H2.forEach((h) => sabet(out, t, h, DRONE_A[0], 3.6, -2.6, 2.4, 0.4, "#ff5a3a", "#ffe0c0")); H3.forEach((h, i) => { sabet(out, t, h, 0.8, 2.8 + i * 0.6, -2.6, 2.8, i, "#ff5a3a", "#ffe0c0"); angka(out, t, h, "100", 0.9 + i * 0.5, 4.4, -2.4, "#ffffff", 0.75, 0.7); });
    ledak(out, t, k1, DRONE_D[0], DRONE_D[1] + 0.2, DRONE_D[2] + 0.3, 3.6, "#e8fbff", "#6fc6ff"); ledak(out, t, k2, DRONE_A[0], DRONE_A[1] + 0.2, DRONE_A[2] + 0.3, 4.4, "#ffe8fb", "#f08ae0");
    const j = smooth((t - 78.44) / 0.34), kb = smooth((t - 78.92) / 0.34), m = smooth((t - 76.82) / 0.2) * (1 - smooth((t - 77.75) / 0.25)), z = Math.max(0, ...H3.map((h) => smooth((t - h + 0.28) / 0.18) * (1 - smooth((t - h - 0.1) / 0.2))));
    main(out, cam, t, "vhl", [HERO_S[0] + 1.35 * m + 0.4 * j + 0.5 * z, 0, HERO_S[2] - 1.0 * m - 2.6 * j * (1 - kb) - 1.6 * z], { k: tebas(t, [...H1, ...H2, ...H3]), expr: kejut(t, [[0, "stern"], [79.95, "grin"]]), hop: lompat(t, 76.78, 0.28, 0.35) + lompat(t, 77.2, 0.3, 0.45) + 1.9 * j * (1 - kb) + 0.6 * z });
  },
  21: (t, cam, out) => {
    const on = smooth((t - 82.0) / 0.25), md = smooth((t - 81.5) / 0.4); boss(out, "engineer", EN, t, {}); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5);
    out.dyn.droneD = { s: pop(t, 80.4) * (1 + 0.03 * md * Math.sin(t * 40)), panas: md }; out.dyn.droneA = { s: pop(t, 80.4), panas: 0 }; label(out, "Defense Drone", DRONE_D[0], DRONE_D[1] + 1.32, DRONE_D[2], 0.42, "#ff4634", pop(t, 80.95) * (1 - smooth((t - 81.92) / 0.14)));
    kubah(out, t, DRONE_D[0], DRONE_D[1] + 0.1, DRONE_D[2], 1.35, 1.35, [1.6, 0.5, 0.2], "#ff8a3a", on); main(out, cam, t, "vhl", [HERO_S[0] + 0.55 - 0.45 * on, 0, HERO_S[2] - 0.5], { ...(t < 82.0 ? { k: SIAP } : { ang: -0.6, naik: [60, 120] as [number, number] }), expr: kejut(t, [[0, "stern"], [81.5, "nervous"], [82.05, "shock"]]), hop: lompat(t, 82.02, 0.26, 0.2) });
  },
  22: (t, cam, out) => {
    const L0 = 84.84, bg = 86.48, isi = smooth((t - 83.3) / 1.2) * (1 - smooth((t - 86.9) / 0.4)), M: V3 = [EN[0] - 0.75, 3.7, EN[2] + 0.3], T: V3 = [0, 1.0, 0.6], Q: V3 = [0.1, 2.9, -1.3], w = smooth((t - L0) / 0.08) * (1 - smooth((t - 87.25) / 0.3)), b = smooth((t - bg) / 0.18), aman = t > 87.6;
    boss(out, "engineer", EN, t, { amp: 1 + isi, flash: [0.55, 0.8, 1, 0.22 * isi * (0.7 + 0.3 * Math.sin(t * 25))], dx: 0.05 * isi * Math.sin(t * 47) }); cahaya(out, EN[0], 3.6, EN[2] - 0.8, 9, "#9fd4ff", 0.5); cahaya(out, M[0], M[1], M[2] + 0.1, 3 * isi * (1 + 0.08 * Math.sin(t * 30)), "#8fd8ff", 0.9, 7);
    if (t < L0) for (let i = 0; i < 18; i++) { const u = (t * 1.6 + hh(i, 1)) % 1, a = i * 0.9, d = 3.4 * (1 - u); out.spr.push({ id: "ch|#9fe4ff", cv: cvCahaya("#9fe4ff"), x: M[0] + d * Math.cos(a), y: M[1] + d * Math.sin(a), z: M[2] + 0.2, w: 0.45, h: 0.45, add: true, glow: 1.3, alpha: isi * u, order: 7 }); }
    if (w > 0.02) { const e = b, F: V3 = [T[0] + (Q[0] - T[0]) * e, T[1] + (Q[1] - T[1]) * e, T[2] + (Q[2] - T[2]) * e]; laser(out, cam, M, F, w * (1.5 - 0.6 * e + 0.12 * Math.sin(t * 40))); if (e > 0.01) { BARIS.forEach((p, i) => { laser(out, cam, Q, [p[0], 2.3, p[2] + 0.1], 0.36 * e * w); const s2 = (0.8 + 0.15 * Math.sin(t * 31 + i * 2)) * e * w; out.spr.push({ id: "led|#ffffff#6fc6ff", cv: cvLedak("#ffffff", "#6fc6ff"), x: p[0], y: 2.32, z: p[2] + 0.2, w: s2, h: s2, rot: t * 4 + i, order: 8 }); }); out.spr.push({ id: "led|#ffffff#6fc6ff", cv: cvLedak("#ffffff", "#6fc6ff"), x: Q[0], y: Q[1], z: Q[2] + 0.2, w: 1.5 * e * w, h: 1.5 * e * w, rot: t * 3, front: true, order: 19 }); } }
    for (const k of [L0 + 0.04, 85.3, 85.75]) ledak(out, t, k, T[0], T[1] - 0.35, T[2] + 0.3, 2.4, "#ffffff", "#6fc6ff");
    API.forEach((n, i) => { const p = BARIS[i], hp = lompat(t, 88.4 + i * 0.14, 0.3, 0.25) + lompat(t, 89.54 + i * 0.05, 0.3, 0.3); if (b > 0) { angka(out, t, bg + 0.12 + i * 0.05, "1/4", p[0], 2.55, p[2] + 0.3, "#8fe3ff", 0.52, 1.5, 0.2); kubah(out, t, p[0], 1.0, p[2], 0.62, 1.2, [0.35, 1.3, 0.7], "#6dffa8", 0.45 * smooth((t - 88.1 - i * 0.14) / 0.2)); }
      main(out, cam, t, n, p, { balik: i > 1, ...(aman ? {} : { k: SIAP }), expr: kejut(t, [[0, "nervous"], [L0, "shock"], [bg, "stern"], [87.6, "relief"], [88.4, "grin"]]), hop: hp, tilt: t > L0 && t < bg ? 2 * Math.sin(t * 50 + i) : 0 }); if (aman && i === 0) naikan(out, t, p[0], p[2], 0, cvTambah, "plus"); });
  },
  23: (t, cam, out) => {
    const M = [{ n: "ezrajal", t0: 91.0, c: [60, 250, 560], b: "#6a4a86" }, { n: "warden", t0: 91.5, c: [180, 330, 470], b: "#5a3a86" }, { n: "engineer", t0: 91.98, c: [170, 130, 330], b: "#4a86c8" }] as const, g = smooth((t - 92.9) / 0.38), lahir = 93.32;
    if (t < lahir + 0.05) M.forEach((m, i) => { const s = pop(t, m.t0, 0.3); if (s <= 0) return; const x = APO[0] + (i - 1) * 1.55 * (1 - g), y = APO[1] + 0.55 * (1 - g) + 0.07 * Math.sin(t * 2.6 + i) + 0.9 * Math.sin(Math.PI * g) * (i - 1); cahaya(out, x, y, APO[2] - 0.2, 2.4, "#ffe08a", 0.7 * s); out.spr.push({ id: "med" + m.n, cv: medali(IMGEL(m.n), m.c[0], m.c[1], m.c[2], m.b), x, y, z: APO[2] + 0.1 * i, w: 1.35 * s * (1 - 0.4 * g), h: 1.35 * s * (1 - 0.4 * g), rot: 0.06 * Math.sin(t * 3 + i) }); if (t < 92.8) label(out, ["Ezrajal", "Warden", "Engineer"][i], x, y - 0.95, APO[2] + 0.5, 0.36, "#ffd24a", s); });
    cahaya(out, APO[0], APO[1], APO[2] - 0.6, 4 + 5 * g, "#fff0b0", 0.35 + 0.6 * g); ledak(out, t, lahir, APO[0], APO[1], APO[2] + 0.5, 6.5, "#ffffff", "#ffd24a");
    if (t >= lahir) { const s = pop(t, lahir, 0.35); out.spr.push({ id: "sinar", cv: cvSinar("#ffe28a"), x: APO[0], y: APO[1], z: APO[2] - 0.8, w: 8.5, h: 8.5, rot: t * 0.35, add: true, alpha: 0.5, order: 1.5 }); out.spr.push({ id: "apo", img: "apotheosis", x: APO[0] + 0.15, y: APO[1] - 0.25 + 0.09 * Math.sin(t * 2), z: APO[2], w: 4.1 * s, h: 4.1 * s / ASP.apotheosis, rot: 0.8 + 0.05 * Math.sin(t * 1.4) }); debu(out, t, 20, cvBara, "bara", [-2, 2, 0.4, 5.4, -0.8], 0.7, 0.2); }
    main(out, cam, t, "vhl", [0.95, 0, 0.4], { balik: true, ang: 0.06, sj: t < lahir ? "iblis" : null, expr: kejut(t, [[0, "smile"], [93.3, "shock"], [94.0, "grin"]]), arms: t > 93.3 && t < 94.0 ? "up" : undefined });
  },
  24: (t, cam, out) => {
    const k = 97.5, P = HERO_T, sb = t < 2912 / FPS, ak = t >= 98.45; const F: [V3, number][] = [[[0.75, 0, 0.1], 0], [[1.75, 0, -1.4], 0.06], [[0.05, 0, -1.9], 0.1]];
    if (!sb) F.forEach(([p, d]) => { kodok(out, t, p, [], k + d); if (t > k + d) { ledak(out, t, k + d, p[0], 1.1, p[2] + 0.4, 2.8); angka(out, t, k + d + 0.02, "151", p[0], 1.15 + (p[2] < -1 ? 0.7 : 0), p[2] + 0.7, "#ffd63a", 0.85, 1.3); } });
    if (sb) { cahaya(out, P[0] + 0.55, 2.5, 0, 4.4, "#ffe28a", 0.6 + 0.1 * Math.sin(t * 8), 1.5); out.spr.push({ id: "sinar", cv: cvSinar("#ffe28a"), x: P[0] + 0.5, y: 2.6, z: -0.4, w: 5, h: 5, rot: t * 0.5, add: true, alpha: 0.4, order: 1.4 }); main(out, cam, t, "vhl", P, { sj: "apo", naik: [nk(t, 95.3, 60, 152), 14], ang: 0.25 + 0.05 * Math.sin(t * 3), expr: "grin", hop: lompat(t, 95.72, 0.3, 0.25) }); debu(out, t, 12, cvBara, "bara", [-2, 1, 0.5, 4, 0], 0.7, 0.16); }
    else { main(out, cam, t, "vhl", P, ak ? { sj: "apo", naik: [150, 146], ang: 0.2, expr: "laugh", hop: 0.14 * Math.abs(Math.sin((t - 98.45) * 7)) } : { sj: "apo", k: tebas(t, [k]), expr: kejut(t, [[0, "stern"], [97.7, "grin"]]), tilt: 5, hop: lompat(t, k - 0.34, 0.36, 0.5) }); sabet(out, t, k, 0.55, 1.3, 0.8, 3.8, -0.3, "#ffb52a", "#fff0a0"); }
  },
  25: (t, cam, out) => {
    const e = easeOut((t - 102.3) / 0.95), k = 103.2; if (t > 102.3) { boss(out, "tyndarius", TY, t, { dy: -7 * (1 - e), dx: guncang(t, [k], 0.12), bay: 0 }); cahaya(out, 0, 5, TY[2] - 1.2, 17, "#ff8a2a", 0.5 * e); } debu(out, t, 26, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24);
    if (t > 102.3 && t < 103.5) for (let i = 0; i < 12; i++) { const u = clamp01((t - 102.35 - hh(i, 1) * 0.3) / 0.8), a = (hh(i, 2) - 0.5) * 7; if (u > 0 && u < 1) out.spr.push({ id: "bara", cv: cvBara, x: a, y: 5 * Math.sin(u * 2.4) * (0.5 + hh(i, 3)), z: TY[2] + 1.2, w: 0.9 * (1 - u), h: 0.9 * (1 - u), add: true, glow: 1.5, order: 7 }); }
    API.forEach((n, i) => { const j = clamp01((t - 99.45 - i * 0.12) / 0.4), p = API4[i], s = i < 2 ? -1 : 1; main(out, cam, t, n, [p[0] + s * 2.2 * (1 - easeOut(j)), 0, p[2]], { balik: i > 1, ...(t > 101.35 ? { k: SIAP } : {}), expr: kejut(t, [[0, "stern"], [101.4, "grin"], [102.4, "nervous"], [k, "shock"], [103.8, "stern"]]), hop: lompat(t, 99.45 + i * 0.12, 0.42, 0.7) + lompat(t, 101.8, 0.3, 0.2) }); });
  },
  26: (t, cam, out) => {
    const am = smooth((t - 106.9) / 2.6), pk = Math.max(smooth((t - 107.9) / 0.15) * (1 - smooth((t - 108.3) / 0.4)), smooth((t - 109.0) / 0.15) * (1 - smooth((t - 109.4) / 0.4))); tyn(out, t, { sc: 1 + 0.1 * am + 0.05 * pk, amp: 1 + am, flash: [1, 0.3, 0.1, 0.18 * am + 0.3 * pk], dx: 0.06 * am * Math.sin(t * 40) }, am);
    orb(out, t, ORB_L, pop(t, 105.2) * (1 + 0.28 * am)); orb(out, t, ORB_R, pop(t, 105.5) * (1 + 0.28 * am)); ledak(out, t, 105.22, ORB_L[0], ORB_L[1], ORB_L[2] + 0.5, 4.5, "#fff6c0", "#ff8a1e"); ledak(out, t, 105.52, ORB_R[0], ORB_R[1], ORB_R[2] + 0.5, 4.5, "#fff6c0", "#ff8a1e");
    const s = smooth((t - 106.7) / 0.5) * (0.8 + 0.2 * Math.sin(t * 9)); if (s > 0.02) for (const p of [ORB_L, ORB_R]) out.sinar.push({ a: p, b: [0, 4.6, TY[2] + 0.4], w: 0.1 * s, col: [2.6, 1.1, 0.25] });
    API.forEach((n, i) => main(out, cam, t, n, API4[i], { balik: i > 1, k: SIAP, expr: kejut(t, [[0, "stern"], [105.2, "shock"], [106.6, "nervous"], [109.0, "shock"]]) }));
  },
  27: (t, cam, out) => { tyn(out, t); orb(out, t, ORB_L); orb(out, t, ORB_R); API.forEach((n, i) => main(out, cam, t, n, API4[i], { balik: i > 1, expr: kejut(t, [[0, "stern"], [111.27, "grin"]]), naik: [nk(t, 111.2 + i * 0.08, 18, 146), 16], ang: nk(t, 111.2 + i * 0.08, -0.45, i === 0 ? -0.14 : -0.12), hop: lompat(t, 111.2 + i * 0.08, 0.32, 0.35) })); },
  28: (t, cam, out) => {
    const m = easeOut((t - 112.9) / 0.5), t0 = 113.98, P: V3 = [API4[1][0] + 0.62 * m, 0, API4[1][2] - 0.6 * m]; tyn(out, t, { flash: ketarik(t, t0 + 0.1, 0.8), amp: 1.2 }); orb(out, t, ORB_L); orb(out, t, ORB_R); tarik(out, t, t0 + 0.04, [P[0], 2.0, P[2]], TT);
    for (const [n, x, z, b] of [["loo", -2.0, 0.2, false], ["lr", 1.15, 0.1, true], ["vhl", 2.05, 0.6, true]] as const) main(out, cam, t, n, [x, 0, z], { balik: b, expr: "stern", k: SIAP });
    lafal(out, cam, t, "ap", P, t0, { k: t > 114.6 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [114.1, "grin"]]), hop: lompat(t, 112.9, 0.45, 0.6) }, 0.6);
  },
  29: (t, cam, out) => {
    const t0 = 116.66, P: V3 = [-1.45, 0, 1.2]; tyn(out, t); orb(out, t, ORB_L, 1, ketarik(t, t0 + 0.1, 0.8)); orb(out, t, ORB_R); tarik(out, t, t0 + 0.04, [P[0], 2.0, P[2]], [ORB_L[0] + 0.3, ORB_L[1] - 0.6, ORB_L[2] + 0.4]); taruhAP(out, cam, t, 0.45);
    lafal(out, cam, t, "lr", P, t0, { balik: true, k: t > 117.3 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [116.8, "grin"]]), hop: lompat(t, 115.4, 0.36, 0.4) }, 0.8);
  },
  30: (t, cam, out) => {
    const t0 = 118.72, gt = 120.93, fx = 123.12, P: V3 = [1.15, 0, 1.2], oR: V3 = [ORB_R[0] - 0.3, ORB_R[1] - 0.6, ORB_R[2] + 0.4], A: V3 = [P[0], 2.0, P[2]]; tyn(out, t); orb(out, t, ORB_L); orb(out, t, ORB_R, 1, gabung(ketarik(t, t0 + 0.1, 0.8), ketarik(t, fx + 0.05, 0.8)));
    if (t < 3606 / FPS) { tarik(out, t, t0 + 0.04, A, oR); taruhAP(out, cam, t, -0.45); lafal(out, cam, t, "vhl", P, t0, { k: t > 119.3 ? SIAP : undefined, expr: kejut(t, [[0, "stern"], [118.85, "grin"]]), hop: lompat(t, 118.02, 0.36, 0.4) }, 0.7); return; }
    const s = t >= gt, a = pop(t, gt, 0.3); cahaya(out, P[0], 1.4, P[2] - 0.6, 5 * a, "#a35aff", 0.8, 1.5); if (s) { out.spr.push({ id: "sinarU", cv: cvSinar("#b98cff"), x: P[0], y: 1.7, z: P[2] - 0.8, w: 7 * a, h: 7 * a, rot: t * 0.4, add: true, alpha: 0.4, order: 1.4 }); out.spr.push({ id: "rune#b98cff", cv: cvRune("#b98cff"), x: P[0], y: 0.06, z: P[2], w: 2.6 * a, h: 2.6 * a, flat: true, rot: t, add: true, glow: 1.4, order: 2 }); }
    ledak(out, t, gt, P[0], 1.5, P[2] - 0.5, 4.4, "#f0e0ff", "#8a4aff"); ledak(out, t, fx, P[0] + 1.1, 1.5, P[2] + 0.4, 1.9, "#f0e0ff", "#8a4aff"); tarik(out, t, fx + 0.03, A, oR, 9, [1.7, 0.45, 2.6]); bidik(out, t, P[0], 2.75, P[2] + 0.15, pop(t, fx + 0.12, 0.25));
    main(out, cam, t, s ? "cav" : "vhl", P, { ...(s ? { k: tebas(t, [fx]) } : {}), expr: kejut(t, [[0, "stern"], [gt, "grin"], [122.9, "stern"], [123.4, "grin"]]), hop: lompat(t, gt - 0.02, 0.32, 0.35) + lompat(t, fx - 0.26, 0.34, 0.35) });
  },
  31: (t, cam, out) => {
    const P: V3 = [-0.55, 0, 1.4], bf = 126.36, H = [127.32], a = smooth((t - bf) / 0.25), sl = pop(t, 124.95, 0.25) * (1 - smooth((t - 125.95) / 0.15)); tyn(out, t, { flash: kena(t, H), dx: guncang(t, H, 0.12) }); orb(out, t, ORB_L); orb(out, t, ORB_R);
    if (t > 125.9) for (const [n, x, z, b] of [["ap", 0.55, 0.5, true], ["lr", -2.05, 0.3, false], ["cav", 1.85, 1.0, true]] as const) { main(out, cam, t, n, [x, 0, z], { balik: b, k: SIAP, expr: a > 0.5 ? "grin" : "stern" }); naikan(out, t, x, z + 0.3, a, cvNaik, "naik", 6); out.spr.push({ id: "rune#ffcf8a", cv: cvRune("#ffcf8a"), x, y: 0.05, z, w: 1.9 * a, h: 1.9 * a, flat: true, rot: t, add: true, glow: 1.4, order: 2 }); }
    if (sl > 0) { gulungan(out, P[0] + 1.25, 1.7, P[2] + 0.1, 0.85 * sl, 0.08); silang(out, P[0] + 1.25, 1.7, P[2] + 0.2, 0.8 * sl); }
    if (a > 0) { cahaya(out, P[0], 2.4, P[2] - 0.3, 3.4 * a, "#ffd98a", 0.8); for (let i = 0; i < 2; i++) { const u = (t - bf - i * 0.16) / 0.8; if (u > 0 && u < 1) out.spr.push({ id: "cin#ffe0a0", cv: cvCincin("#ffe0a0"), x: P[0], y: 0.07, z: P[2], w: 9 * easeOut(u), h: 9 * easeOut(u), flat: true, add: true, glow: 1.3, alpha: 1 - u, order: 2.5 }); } }
    H.forEach((h) => { lempar(out, t, h, P, [-0.4, 4.6, TY[2] + 1], "#ffcf6a", "#fff6da", 2.2); ledak(out, t, h, -0.4, 4.6, TY[2] + 1, 4.6, "#fff6da", "#ffb84a"); angka(out, t, h, "100", -0.2, 5.9, TY[2] + 1.5, "#ffffff", 1.1, 0.8); });
    main(out, cam, t, "loo", P, { ...(t > 127.0 ? { k: tebas(t, [H[0] - 0.3]) } : { naik: [nk(t, bf - 0.1, 18, 150), nk(t, 125.0, 12, 60) - (t > bf ? 34 : 0)] as [number, number], ang: nk(t, bf - 0.1, -0.05, -0.16) }), expr: kejut(t, [[0, "smile"], [125.0, "neutral"], [126.2, "smile"], [127.2, "stern"], [127.6, "grin"]]), headTilt: t > 125 && t < 125.8 ? 5 * Math.sin((t - 125) * 16) : 0, hop: lompat(t, bf - 0.06, 0.32, 0.25) + lompat(t, 126.95, 0.36, 0.45) });
  },
  32: (t, cam, out) => {
    const kL = 129.5, kR = 130.4, kB = [131.28, 131.62]; tyn(out, t, { flash: kena(t, kB), dx: guncang(t, kB, 0.18) }); pecah(out, t, ORB_L, kL, 1, 128.9); pecah(out, t, ORB_R, kR, 2, 129.9, "#2f6fd0");
    lempar(out, t, kL, API4[2], ORB_L, "#4fb4ff", "#e4f4ff"); lempar(out, t, kL, API4[3], ORB_L); lempar(out, t, kR, API4[0], ORB_R, "#ffcf6a", "#fff6da"); lempar(out, t, kR, API4[3], ORB_R, "#a35aff", "#f0e0ff"); lencana(out, 3, 0, 7.45, TY[2] + 0.4, 1.25 * pop(t, 130.95), "#e0a020"); API4.forEach((p, i) => lempar(out, t, kB[i % 2], p, [(i - 1.5) * 0.8, 4.6, TY[2] + 1], ["#ffcf6a", "#ffe28a", "#4fb4ff", "#a35aff"][i], "#ffffff", 1.7));
    kB.forEach((k, i) => { ledak(out, t, k, (i - 0.5) * 1.6, 4.4 + i, TY[2] + 0.8, 5.5, "#ffffff", "#ffd24a"); angka(out, t, k, "151", (i - 0.5) * 2.2, 5.6 + i, TY[2] + 1.5, "#ffd63a", 1.25, 0.8); });
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas, H = [kL - 0.3, kR - 0.3, kB[i % 2] - 0.3]; main(out, cam, t, c, API4[i], { balik: i > 1 ? t < kR - 0.7 || i === 2 : false, k: tebas(t, H), expr: kejut(t, [[0, "stern"], [131.4, "grin"]]), hop: Math.max(0, ...H.map((h) => lompat(t, h - 0.24, 0.36, 0.35 + 0.05 * i))) }); });
  },
  33: (t, cam, out) => {
    const k = 132.72; tyn(out, t); for (const [p, d] of [[ORB_L, 0], [ORB_R, 0.12]] as const) { const s = pop(t, k + d, 0.35); orb(out, t, p, s, [1, 1, 0.8, 0.6 * (1 - smooth((t - k - d) / 0.4))]); ledak(out, t, k + d, p[0], p[1], p[2] + 0.4, 4.6, "#fff6c0", "#ff8a1e"); if (t < k + d) for (let i = 0; i < 10; i++) { const u = (t * 1.5 + hh(i, 1)) % 1, a = i * 0.7, r = 2.2 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: p[0] + r * Math.cos(a), y: p[1] + r * Math.sin(a), z: p[2] + 0.3, w: 0.4, h: 0.4, add: true, glow: 1.4, alpha: u, order: 7 }); } }
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas; main(out, cam, t, c, API4[i], { balik: i > 1, k: tebas(t, i === 1 ? [132.3, 133.9] : i === 3 ? [132.2, 133.4] : [1e3]), expr: kejut(t, [[0, "grin"], [k, "shock"], [133.5, "stern"]]) }); });
  },
  34: (t, cam, out) => {
    const k = 136.72, b = 137.7, am = smooth((t - b) / 0.3), pr = smooth((t - 135.4) / 0.6); tyn(out, t, { sc: 1 + 0.12 * am, flash: [1, 0.25, 0.08, 0.42 * am * (0.7 + 0.3 * Math.sin(t * 30))], dx: am * 0.12 * Math.sin(t * 50), amp: 1 + 1.6 * am }, am);
    for (const p of [ORB_L, ORB_R]) { if (t < k) orb(out, t, p, 1 + 0.1 * pr * Math.abs(Math.sin(t * 12)), [1, 1, 0.8, 0.45 * pr * Math.abs(Math.sin(t * 12))]); else orb(out, t, p, 1.12 * pop(t, b), [1, 0.3, 0.1, 0.35 * am]); ledak(out, t, k, p[0], p[1], p[2] + 0.5, 6, "#fff6c0", "#ff5a1e"); ledak(out, t, b, p[0], p[1], p[2] + 0.5, 5.5, "#fff6c0", "#ff3a1a"); silang(out, p[0] * 0.88, p[1], p[2] + 0.8, 1.9 * pop(t, k + 0.12) * (1 - smooth((t - b + 0.2) / 0.15))); if (am > 0) out.sinar.push({ a: p, b: [0, 4.6, TY[2] + 0.4], w: 0.13 * am * (0.8 + 0.2 * Math.sin(t * 11)), col: [2.8, 0.8, 0.2] }); }
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas; main(out, cam, t, c, API4[i], { balik: i > 1, ...(t < k ? { k: SIAP } : i === 0 || i === 3 ? { arms: "up" as const, sj: null } : { k: SIAP }), expr: kejut(t, [[0, "stern"], [135.4, "nervous"], [k, "shock"], [137.2, "nervous"], [b, "shock"]]), hop: lompat(t, k, 0.3, 0.25) + lompat(t, b, 0.3, 0.3) }); });
  },
  35: (t, cam, out) => {
    const kL = 139.4, kR = 139.9, kB = [140.3, 140.55], m = 140.78, j = clamp01((t - m) / 1.0); if (j < 1) boss(out, "tyndarius", TY, t, { bay: 0, flash: t > m ? [1, 1, 0.9, 0.7 * (1 - smooth(j / 0.5))] : panas(kena(t, kB)), dx: guncang(t, [...kB, m], 0.2) + (j > 0 ? 0.12 * Math.sin(t * 45) * (1 - j) : 0), dy: -7.5 * j * j, rot: -0.22 * smooth(j), a: 1 - smooth((j - 0.6) / 0.4) }); cahaya(out, 0, 5, TY[2] - 1.2, 17, "#ff8a2a", 0.5 * (1 - j)); debu(out, t, 24, cvBara, "bara", [-6, 6, -1, 9, -3], 1.1, 0.24);
    pecah(out, t, ORB_L, kL, 1, 139.1); pecah(out, t, ORB_R, kR, 2, 139.5, "#2f6fd0"); lempar(out, t, kL, API4[2], ORB_L, "#4fb4ff", "#e4f4ff"); lempar(out, t, kR, API4[3], ORB_R, "#a35aff", "#f0e0ff"); kB.forEach((k, i) => { lempar(out, t, k, API4[i * 3], [(i - 0.5) * 1.4, 4.6, TY[2] + 1], i ? "#a35aff" : "#ffcf6a", "#ffffff", 2.2); ledak(out, t, k, (i - 0.5) * 1.6, 4.4 + i, TY[2] + 0.8, 5, "#ffffff", "#ffd24a"); });
    for (let i = 0; i < 7; i++) ledak(out, t, m + i * 0.13, (hh(i, 1) - 0.5) * 5, 1.5 + 4.5 * hh(i, 2) * (1 - 0.5 * j), TY[2] + 0.9, 4.5 + 2 * hh(i, 3), i % 2 ? "#ffffff" : "#fff2a8", "#ff7a1e");
    API.forEach((n, i) => { const c = (n === "vhl" ? "cav" : n) as Kelas, w = t > 141.15, H = [kL - 0.3, kR - 0.3, kB[i % 2] - 0.3]; main(out, cam, t, c, API4[i], { balik: i > 1, ...(w ? { naik: [150, i % 2 ? 140 : 24] as [number, number], ang: i === 0 ? -0.16 : -0.12 } : { k: tebas(t, H) }), expr: kejut(t, [[0, "stern"], [m + 0.1, "shock"], [141.15, "laugh"]]), hop: w ? 0.22 * Math.abs(Math.sin((t - 141.15) * 6.5 + i * 0.5)) : Math.max(0, ...H.map((h) => lompat(t, h - 0.24, 0.36, 0.3))) }); });
  },
  36: (t, cam, out) => {
    const L = 143.54, s = t >= L ? pop(t, L, 0.3) : 0; cahaya(out, PYRO[0], 1.8, PYRO[2] - 0.5, 4.6, "#ff9a3a", t < L ? 0.35 + 0.65 * smooth((t - 142.4) / 1.1) : 0.75); if (t < L) for (let i = 0; i < 14; i++) { const u = (t * 1.3 + hh(i, 1)) % 1, a = t * 4 + i, r = 0.8 * (1 - u); out.spr.push({ id: "bara", cv: cvBara, x: PYRO[0] + r * Math.cos(a), y: 0.4 + 2.8 * u, z: PYRO[2] + r * Math.sin(a), w: 0.4, h: 0.4, add: true, glow: 1.4, order: 7 }); }
    ledak(out, t, L, PYRO[0], 1.7, PYRO[2] + 0.4, 5, "#fff2c0", "#ff7a1e"); if (s) { boss(out, "pyromancer", PYRO, t, { sc: s, bay: 0.0001 }); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: PYRO[0], y: 1.8, z: PYRO[2] - 0.7, w: 6, h: 6, rot: t * 0.35, add: true, alpha: 0.4, order: 1.5 }); debu(out, t, 18, cvBara, "bara", [-0.6, 2.1, 0.3, 3.8, -0.6], 1.0, 0.22); }
    if (t < L + 0.05) main(out, cam, t, "cav", HERO_V, { ang: 0.12, expr: kejut(t, [[0, "smile"], [L, "shock"]]) });
  },
  37: (t, cam, out) => {
    const g = t > 149.3, P: V3 = [0.05, 0, 0.4], a = 146.18, b = 148.4; cahaya(out, P[0], 1.3, 0, 4.8, "#ff9a3a", 0.45 + 0.1 * Math.sin(t * 9), 1.5); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: P[0], y: 1.5, z: -0.5, w: 7, h: 7, rot: t * 0.3, add: true, alpha: 0.3, order: 1.4 });
    main(out, cam, t, "pyro", P, { naik: [nk(t, a - 0.08, 16, 148) + (t > b ? 9 * Math.sin(t * 8) : 0), nk(t, b - 0.05, 12, 136) - (t > b ? 9 * Math.sin(t * 8) * smooth((t - b) / 0.2) : 0)], ang: nk(t, a - 0.08, -0.08, 0.2), expr: kejut(t, [[0, "stern"], [a, "grin"], [149.3, "laugh"]]), hop: g ? 0.16 * Math.abs(Math.sin(t * 6)) : lompat(t, a - 0.04, 0.3, 0.3) + lompat(t, b - 0.04, 0.3, 0.2) });
    debu(out, t, 16, cvBara, "bara", [-1.8, 1.2, 0, 4, 0.2], 1.2, 0.22); if (g) for (let i = 0; i < 22; i++) { const u = ((t - 149.3) * 0.7 + hh(i, 1)) % 1, st = 149.3 + hh(i, 1) * 0.6; if (t > st) out.spr.push({ id: "koin", cv: cvKoin, x: -2.4 + 4.8 * hh(i, 2), y: 5.2 - 5.2 * u, z: -1.2 + 2.0 * hh(i, 3), w: 0.3 * Math.abs(Math.cos(t * 5 + i)) + 0.03, h: 0.3 }); }
  },
  38: (t, cam, out) => {
    const k = 157.18, s = t > k, ft = t >= 4662 / FPS, P: V3 = [0.1, 0, 0.2]; out.dyn.jam = lin([[152, 13], [154.7, 13.02], [155.6, 13.17]], t);
    if (!ft) { (["loo", "ap", "lr", "pyro"] as Kelas[]).forEach((n, i) => main(out, cam, t, n, TEAM[i], { balik: i > 1, expr: t > 153.3 ? (i === 1 ? "smile" : "grin") : "smile", naik: [nk(t, 153.34, 18, 146), 14], ang: nk(t, 153.34, i === 3 ? -0.05 : i ? -0.45 : -0.05, i === 3 ? 0.05 : i ? -0.12 : -0.15), hop: lompat(t, 153.34, 0.32, 0.35) + lompat(t, 154.8 + i * 0.1, 0.3, 0.25) })); return; }
    if (s) { const a = pop(t, k); cahaya(out, P[0], 1.3, -0.3, 6 * a, "#ff9a3a", 0.9, 1.5); out.spr.push({ id: "sinarO", cv: cvSinar("#ff9a4a"), x: P[0], y: 1.6, z: -0.8, w: 8 * a, h: 8 * a, rot: t * 0.5, add: true, alpha: 0.4, order: 1.4 }); debu(out, t, 18, cvBara, "bara", [-2, 1, 0, 4, 0], 1.6, 0.24); }
    main(out, cam, t, "pyro", P, { naik: [nk(t, k - 0.08, 16, 148), nk(t, k - 0.08, 10, 140)], ang: nk(t, k - 0.08, -0.08, 0.2), expr: kejut(t, [[0, "smile"], [156.5, "grin"], [k, "stern"], [157.7, "grin"]]), hop: lompat(t, k - 0.06, 0.32, 0.4) });
  },
  39: (t, cam, out) => {
    const k0 = 161.32; empat(out, t, [0, 0, 0, 0], t > 160.3 ? 1 : 0); BOSS4.forEach((b, i) => { const s = pop(t, 158.82 + i * 0.12), y = i < 2 ? 4.55 : b.p[1] + b.h + 0.42, z = b.p[2] + (i < 2 ? -0.4 : 0.5); label(out, ["Ezrajal", "Warden", "Engineer", "Tyndarius"][i], b.p[0] + 0.25, y, z, 0.62, "#ff4634", s); lencana(out, i + 1, b.p[0] - 1.12, y, z, 0.66 * s); });
    (["loo", "ap", "lr", "pyro"] as Kelas[]).forEach((n, i) => { const p: V3 = [-1.72 + i * 1.15, H4Y, H4Z + (i === 1 || i === 2 ? 0.4 : 0)], k = k0 + i * 0.06; main(out, cam, t, n, p, t < k ? { balik: i > 1, expr: kejut(t, [[0, "stern"], [159.7, "nervous"]]) } : { ...jatuh(t, k), balik: i > 1 }); if (t > k + 0.3) pusing(out, t + i, p[0], 1.62 + H4Y, p[2]); });
    if (t > k0) ledak(out, t, k0, 0, 0.9, H4Z + 0.7, 3.4, "#fff2a8", "#ff4a2a"); debu(out, t, 14, cvBara, "bara", [-3, 3, 0, 8, 0], 0.5, 0.14);
  },
  40: (t, cam, out) => { empat(out, t, [0, 0, 0, 0]); main(out, cam, t, "pyro", [0, H4Y, H4Z], { sj: null, expr: "grin", naik: [nk(t, 161.98, 16, 152), 24], look: 0, hop: lompat(t, 162.0, 0.3, 0.25) + lompat(t, 162.4, 0.3, 0.2) }); },
};

export const stage = panggung(S);
