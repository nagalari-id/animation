// Enam arena: alun-alun kota (latihan), aula Ezrajal, aula Warden, anjungan Engineer, sarang lava Tyndarius, ruang hadiah.
// Bentuk dan warnanya mengikuti tangkapan layar arena di dalam game; dibangun dari geometri + tekstur kanvas.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, Kit, house, prop } from "./build";
import { ctex, cobbleHD, grassHD, stoneHD, rng } from "./paint";
import { NOINK } from "./ink";
import { untone } from "./shade";
import { TOWER, DUMMY, BOSS4, DRONE_A, DRONE_D, Place3 } from "./story";
import { SprMesh } from "./sprites";

export type Dyn = {
  jam?: number; dummy?: { goyang: number; potong: number }; droneA?: { s: number; panas: number } | null; droneD?: { s: number; panas: number } | null;
  tiang4?: boolean; alas?: boolean; lava?: number;
};
export type SetObj = { root: THREE.Group; tick?: (t: number, d: Dyn, cam: THREE.PerspectiveCamera) => void };

const flat = (hex: string, k = 1, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: untone(hex).multiplyScalar(k), fog: false, side: THREE.DoubleSide, ...o });
const noink = <T extends THREE.Object3D>(m: T) => { m.traverse((c) => c.layers.set(NOINK)); return m; };
const T4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));

// ---------------- layar latar (busur 150 derajat) ----------------
const latar = (key: string, draw: (g: CanvasRenderingContext2D, r: () => number, W: number, H: number) => void) => {
  const t = ctex(key, 3072, 2048, (g, r) => draw(g, r, 3072, 2048));
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(120, 120, 170, 40, 1, true, Math.PI - 1.31, 2.62).translate(0, 37, 0), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -1; m.frustumCulled = false; return noink(m);
};
const grad = (g: CanvasRenderingContext2D, W: number, H: number, s: [number, string][]) => { const k = g.createLinearGradient(0, 0, 0, H); s.forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(0, 0, W, H); };
const bintang = (g: CanvasRenderingContext2D, r: () => number, W: number, H: number, n: number, c: string) => {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, s = 1.5 + r() * 3; g.fillStyle = c; g.globalAlpha = 0.45 + r() * 0.55;
    if (i % 5) { g.beginPath(); g.arc(x, y, s * 0.7, 0, 7); g.fill(); }
    else { const L = s * 3.4; g.beginPath(); g.moveTo(x, y - L); g.quadraticCurveTo(x, y, x + L, y); g.quadraticCurveTo(x, y, x, y + L); g.quadraticCurveTo(x, y, x - L, y); g.quadraticCurveTo(x, y, x, y - L); g.fill(); }
  }
  g.globalAlpha = 1;
};
const awan = (g: CanvasRenderingContext2D, r: () => number, W: number, y0: number, y1: number, n: number, cols: string[], s0 = 90, s1 = 260) => {
  for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = s0 + r() * (s1 - s0), k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, cols[i % cols.length]); k.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = k; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
};

// ---------------- aula Ezrajal / Warden ----------------
const lantaiPucat = () => ctex("lantaiPucat", 1024, 1024, (g, r) => {
  const k = g.createRadialGradient(512, 460, 60, 512, 512, 520); k.addColorStop(0, "#ecd9d0"); k.addColorStop(0.7, "#d8c2ba"); k.addColorStop(1, "#bda6a2"); g.fillStyle = k; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(120,95,100,.25)"; g.lineWidth = 3; for (const q of [200, 340, 470]) { g.beginPath(); g.arc(512, 512, q, 0, 7); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g.beginPath(); g.moveTo(512 + 200 * Math.cos(a), 512 + 200 * Math.sin(a)); g.lineTo(512 + 512 * Math.cos(a), 512 + 512 * Math.sin(a)); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 90, 14 + r() * 26, 0.4, 0, 7); g.fill(); }
});
/** lantai Warden: bintang delapan dari segitiga emas, cokelat, merah muda, biru */
const lantaiBintang = () => ctex("lantaiBintang", 2048, 2048, (g) => {
  g.fillStyle = "#4a3410"; g.fillRect(0, 0, 2048, 2048); g.translate(1024, 1024);
  const N = 16, C = ["#c79ad6", "#d8b9e2", "#7fb4cc", "#4a3450", "#b8924a", "#64485a", "#cdaa62", "#4a3450", "#96743e", "#7fb4cc"];
  for (let i = 0; i < N; i++) {
    g.save(); g.rotate((i / N) * Math.PI * 2);
    for (let k = 0; k < C.length; k++) { const w = (1 - k / C.length) * Math.PI / N, d = k * 105; g.fillStyle = i % 2 ? C[k] : C[(k + 3) % C.length]; g.beginPath(); g.moveTo(d * 0.9, 0); g.lineTo(1100 * Math.cos(w), 1100 * Math.sin(w)); g.lineTo(1100 * Math.cos(w), -1100 * Math.sin(w)); g.fill(); }
    g.restore();
  }
  for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * Math.PI * 2); g.fillStyle = i % 2 ? "#d79be0" : "#ecd2f2"; g.beginPath(); g.moveTo(0, 0); g.lineTo(260, 60); g.lineTo(620, 0); g.lineTo(260, -60); g.fill(); g.restore(); }
});
const matcapEmas = () => ctex("mcEmas", 256, 256, (g) => {
  g.fillStyle = "#c08d2c"; g.fillRect(0, 0, 256, 256); const k = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  k.addColorStop(0, "#a87a28"); k.addColorStop(0.42, "#b98a30"); k.addColorStop(0.46, "#e6bd55"); k.addColorStop(0.75, "#f0ce6a"); k.addColorStop(0.8, "#d9a93e"); k.addColorStop(1, "#a06f1c"); g.fillStyle = k; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#9a7024"; g.beginPath(); g.ellipse(122, 118, 60, 54, 0, 0, 7); g.fill();
  g.fillStyle = "#fbe48e"; g.beginPath(); g.ellipse(140, 196, 40, 17, 0, 0, 7); g.fill(); g.fillStyle = "#fffbe0"; g.beginPath(); g.ellipse(146, 196, 13, 7, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(62, 66, 15, 12, -0.6, 0, 7); g.fill(); g.strokeStyle = "#fbe48e"; g.lineWidth = 15; g.beginPath(); g.arc(128, 128, 98, -0.9, 0.35); g.stroke();
});
const matcapHitam = () => ctex("mcHitam", 256, 256, (g) => {
  g.fillStyle = "#1c1b22"; g.fillRect(0, 0, 256, 256); const k = g.createLinearGradient(0, 0, 200, 256); k.addColorStop(0, "#77737f"); k.addColorStop(0.28, "#4a4752"); k.addColorStop(0.36, "#26242c"); k.addColorStop(0.8, "#121118"); k.addColorStop(0.86, "#3c3944"); k.addColorStop(1, "#1c1b22"); g.fillStyle = k; g.fillRect(0, 0, 256, 256);
});
const aula = (warden: boolean): SetObj => {
  const R = new THREE.Group(), b = new Batch(), ID = warden ? "W" : "E";
  R.add(latar("ltAula" + ID, (g, r, W, H) => {
    grad(g, W, H, [[0, "#0d0618"], [0.5, "#160a26"], [0.8, warden ? "#2a0d3a" : "#23112c"], [1, "#12081c"]]);
    g.strokeStyle = "#7c1f92"; g.lineWidth = 2.5; for (let i = 0; i < 44; i++) { g.globalAlpha = 0.7; g.beginPath(); g.moveTo(0, i * 52); g.quadraticCurveTo(W / 2, i * 52 + 60, W, i * 52); g.stroke(); g.beginPath(); g.moveTo(i * 78 - 160, 0); g.lineTo(i * 78 + 60, H); g.stroke(); }
    g.globalAlpha = 1; bintang(g, r, W, H, 520, "#bfe0ff");
  }));
  // pita melengkung di luar jendela
  const cols = warden ? ["#f3a8f7", "#c9b4ff", "#9fd0ff", "#f7d6fb"] : ["#efe6d2", "#cfd8b0", "#d9c9c4", "#f7f0dc"];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(9 + (i % 3) * 3, 0.9 + (i % 2) * 0.5, 4, 40, Math.PI * 1.1), flat(cols[i % 4])); m.scale.z = 0.25; m.position.set(-24 + i * 6, 3 + (i % 3) * 4, -28 - (i % 2) * 3); m.rotation.z = i * 1.3; R.add(noink(m)); }
  // lantai + undakan gelap
  const fl = new THREE.Mesh(new THREE.CircleGeometry(11, 64).rotateX(-Math.PI / 2), lam("lt" + ID, () => ({ map: warden ? lantaiBintang() : lantaiPucat() }))); fl.receiveShadow = true; R.add(fl);
  const gelap = lam("tepiGelap", () => ({ color: "#3a3540" })), abu = lam("tepiAbu", () => ({ color: "#8f8590" })), hitam = lam("tepiHitam", () => ({ color: "#232028" })), ph = lam("tiangAula", () => ({ color: "#cdb9b6" })), ph2 = lam("tiangAula2", () => ({ color: "#a4929a" }));
  const ring = (r0: number, r1: number, y: number, m: THREE.Material) => { b.add(new THREE.RingGeometry(r0, r1, 72).rotateX(-Math.PI / 2).translate(0, y, 0), m); };
  const wall = (r: number, y0: number, y1: number, m: THREE.Material) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 72, 1, true).translate(0, (y0 + y1) / 2, 0); g.scale(-1, 1, 1); g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < n.count; i++) { const L = Math.hypot(p.getX(i), p.getZ(i)); n.setXYZ(i, -p.getX(i) / L, 0, -p.getZ(i) / L); } b.add(g, m); };
  wall(11, 0, 0.35, hitam); ring(11, 12.4, 0.35, gelap); wall(12.4, 0.35, 0.8, hitam); ring(12.4, 13.6, 0.8, gelap); wall(13.6, 0.8, 1.15, hitam); ring(13.6, 17.5, 1.15, abu);
  // jendela lengkung
  const N = 13, Rw = 17, chord = 2 * Rw * Math.sin(Math.PI / N), hw = chord / 2, s = new THREE.Shape(); s.moveTo(-hw, 1); s.lineTo(hw, 1); s.lineTo(hw, 18); s.lineTo(-hw, 18); s.lineTo(-hw, 1);
  const q = hw - 0.75, hole = new THREE.Path(); hole.moveTo(-q, 2.3); hole.lineTo(q, 2.3); hole.lineTo(q, 9); hole.absarc(0, 9, q, 0, Math.PI, false); hole.lineTo(-q, 2.3); s.holes.push(hole);
  const bay = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false, curveSegments: 20 }), D = Rw * Math.cos(Math.PI / N);
  for (let i = -4; i <= 4; i++) {
    const a = (i / N) * Math.PI * 2, m = new THREE.Matrix4().makeRotationY(-a).multiply(new THREE.Matrix4().makeTranslation(0, 0, -D - 1.1)); b.add(bay, ph, m);
    const a2 = ((i + 0.5) / N) * Math.PI * 2, m2 = new THREE.Matrix4().makeRotationY(-a2).multiply(new THREE.Matrix4().makeTranslation(0, 0, -Rw + 0.15)); b.add(boxGeo(V(-0.62, 1.1, -0.5), V(0.62, 18, 0.55)), ph, m2); b.add(boxGeo(V(-0.85, 1.1, -0.5), V(0.85, 2.0, 0.8)), ph2, m2);
  }
  b.build(R);
  // bola emas + sulur hitam
  const X = -3.4, Z = -14.2, orb = new THREE.Mesh(new THREE.SphereGeometry(3.3, 40, 28), new THREE.MeshMatcapMaterial({ matcap: matcapEmas(), fog: false })); orb.position.set(X, 8.6, Z); R.add(orb);
  const mh = new THREE.MeshMatcapMaterial({ matcap: matcapHitam(), fog: false });
  for (const [k, e] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]] as const) {
    const w = 3.9 + e * 0.75, c = new THREE.CatmullRomCurve3([V(X + k * (2.4 - e * 0.5), 0.9, Z + 1.2), V(X + k * w * 0.72, 3.6, Z + 1.6), V(X + k * w, 8.6 - e * 0.6, Z + 1.2 - e), V(X + k * w * 0.66, 13 + e * 0.4, Z + 1.4), V(X - k * (0.9 + e), 16.5, Z + 0.6)]);
    R.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.42 - e * 0.07, 8), mh));
    const d = new THREE.CatmullRomCurve3([V(X + k * 4.4, 9.5 - e * 2, Z + 1), V(X + k * 2.4, 5.6 - e * 0.5, Z + 3.0), V(X - k * 1.4, 4.6 - e * 0.4, Z + 3.1), V(X - k * 3.8, 6.4 + e, Z + 1.6)]);
    if (e < 2) R.add(new THREE.Mesh(new THREE.TubeGeometry(d, 30, 0.26, 8), mh));
  }
  return { root: R };
};

// ---------------- anjungan Engineer ----------------
const gigi = (r: number, n: number, d: number) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r - d; if (i) s.lineTo(q * Math.cos(a), q * Math.sin(a)); else s.moveTo(q, 0); } const h = new THREE.Path(); h.absarc(0, 0, r * 0.55, 0, 7, true); s.holes.push(h); return s; };
export const drone = () => {
  const g = new THREE.Group(), putar = new THREE.Group(), gear = new THREE.ExtrudeGeometry(gigi(0.95, 15, 0.13), { depth: 0.09, bevelEnabled: false, curveSegments: 24 }).rotateX(-Math.PI / 2);
  putar.add(new THREE.Mesh(gear, [flat("#a9e2ff"), flat("#d7a7f3")])); g.add(putar);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.16, 32, 1, false), lam("droneEmas", () => ({ color: "#d8a637" }))); ring.position.y = 0.05; g.add(ring);
  const inti = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.9, 2.1), fog: false })); inti.position.y = 0.2; g.add(noink(inti));
  const heli = new THREE.Group();
  for (const up of [1, -1]) for (const ph of [0, Math.PI]) {
    const P: number[] = [], I: number[] = [], n = 34;
    for (let i = 0; i <= n; i++) { const u = i / n, a = ph + u * 8.5, r = 0.3 * (1 - u) ** 0.7 + 0.02, y = up * (0.1 + u * 1.7), w = 0.17 * (1 - u * 0.75); P.push(r * Math.cos(a), y, r * Math.sin(a), r * Math.cos(a), y + w, r * Math.sin(a)); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I);
    heli.add(new THREE.Mesh(q, flat(ph ? "#f0b8f5" : "#c5f2ff", 1, { transparent: true, opacity: 0.85 })));
  }
  g.add(noink(heli));
  return { g, putar, heli, inti };
};
const anjungan = (): SetObj => {
  const R = new THREE.Group(), b = new Batch();
  R.add(latar("ltAngkasa", (g, r, W, H) => {
    grad(g, W, H, [[0, "#171040"], [0.35, "#241452"], [0.6, "#3a1560"], [0.7, "#2a0f4c"], [1, "#0c0a26"]]);
    awan(g, r, W, 100, 1150, 60, ["rgba(70,90,190,.32)", "rgba(110,60,170,.3)", "rgba(40,50,130,.35)"], 140, 380); bintang(g, r, W, 1350, 420, "#9fe0ff");
    const hz = 1530; // gunung neon
    for (let L = 0; L < 2; L++) { g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= W; x += 46) g.lineTo(x, hz - 14 - r() * (L ? 60 : 105)); g.lineTo(W, hz); g.closePath(); g.fillStyle = L ? "#7a4bd0" : "#4a2a94"; g.fill(); g.strokeStyle = L ? "#e6d2ff" : "#9b74ea"; g.lineWidth = 4; g.stroke(); }
    const s = g.createLinearGradient(0, hz, 0, H); s.addColorStop(0, "#191a48"); s.addColorStop(1, "#090b22"); g.fillStyle = s; g.fillRect(0, hz, W, H - hz);
    g.strokeStyle = "#a53cc4"; g.globalAlpha = 0.65; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, hz + 6 + i * i * 5); g.lineTo(W, hz + 6 + i * i * 5); g.stroke(); } for (let i = -30; i < 60; i++) { g.beginPath(); g.moveTo(W / 2 + (i - 15) * 60, hz); g.lineTo(W / 2 + (i - 15) * 230, H); g.stroke(); } g.globalAlpha = 1;
    const planet = (x: number, y: number, q: number, sg: number) => { const k = g.createRadialGradient(x, y, q * 0.94, x, y, q * 1.09); k.addColorStop(0, "rgba(170,215,255,.95)"); k.addColorStop(0.35, "rgba(130,180,255,.4)"); k.addColorStop(1, "rgba(120,160,255,0)"); g.fillStyle = k; g.beginPath(); g.arc(x, y, q * 1.09, 0, 7); g.fill(); g.fillStyle = "#0b0a1a"; g.beginPath(); g.arc(x + sg * q * 0.03, y + q * 0.035, q * 0.97, 0, 7); g.fill(); };
    const k = g.createRadialGradient(1790, 1010, 0, 1790, 1010, 170); k.addColorStop(0, "#ffffff"); k.addColorStop(0.45, "#fdfbff"); k.addColorStop(0.6, "rgba(220,215,255,.5)"); k.addColorStop(1, "rgba(200,190,255,0)"); g.fillStyle = k; g.fillRect(1600, 820, 380, 380);
    planet(1700, 1100, 105, 1); planet(1240, 1330, 250, -1);
  }));
  const emas = lam("emasAtas", () => ({ color: "#f4d64f" })), coklat = lam("emasSisi", () => ({ color: "#a86c28" })), pucat = lam("anjunganPucat", () => ({ color: "#d9c8c4" })), ungu = lam("anjunganUngu", () => ({ color: "#a39ab8" }));
  const lt = ctex("ltAnjungan", 1536, 1536, (g) => {
    const k = g.createRadialGradient(768, 768, 60, 768, 768, 768); k.addColorStop(0, "#e6d3cc"); k.addColorStop(1, "#c3aeb0"); g.fillStyle = k; g.fillRect(0, 0, 1536, 1536); g.translate(768, 768); g.strokeStyle = "#e5bf45"; g.lineWidth = 4;
    for (const q of [70, 130, 240, 420, 560, 700]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); } for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(768 * Math.cos(i * Math.PI / 4), 768 * Math.sin(i * Math.PI / 4)); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.ellipse(0, 0, 560, 230, 0, 0, 7); g.stroke(); g.restore(); }
  });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(9.5, 64).rotateX(-Math.PI / 2), lam("ltAnjungan", () => ({ map: lt }))); fl.receiveShadow = true; R.add(fl);
  b.add(new THREE.CylinderGeometry(10.4, 9.2, 2.4, 64, 1, true).translate(0, -1.25, 0), pucat);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, h = i % 2 ? 0.95 : 0.42, m = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, 9.9)); if (Math.cos(a) * 9.9 > 5.5) continue; b.add(boxGeo(V(-0.79, -0.1, -0.42), V(0.79, h, 0.42)), coklat, m); b.add(boxGeo(V(-0.8, h, -0.44), V(0.8, h + 0.09, 0.44)), emas, m); }
  // menara meriam di belakang
  const TX = -6.5, TZ = -34;
  b.add(new THREE.CylinderGeometry(7.2, 6.4, 7, 40).translate(TX, -1.5, TZ), pucat); b.add(new THREE.CylinderGeometry(8, 7.2, 1.1, 40).translate(TX, 2.4, TZ), ungu); b.add(new THREE.CylinderGeometry(4.8, 5.4, 1.4, 40).translate(TX, 3.6, TZ), pucat); b.add(new THREE.CylinderGeometry(3.9, 4.4, 0.8, 40).translate(TX, 4.7, TZ), ungu);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, m = T4(TX + 7.6 * Math.sin(a), 2.9, TZ + 7.6 * Math.cos(a), a); b.add(boxGeo(V(-0.6, 0, -0.35), V(0.6, i % 2 ? 0.95 : 0.35, 0.35)), i % 2 ? emas : coklat, m); }
  b.build(R);
  const cakram = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.25, 40), flat("#9fb4ff", 1.25)); cakram.position.set(TX, 5.2, TZ); R.add(noink(cakram));
  const mer = new SprMesh(R), dA = drone(), dD = drone(); R.add(dA.g, dD.g);
  const pas = (o: ReturnType<typeof drone>, s: { s: number; panas: number } | null | undefined, p: number[], t: number, ph: number) => {
    o.g.visible = !!s && s.s > 0.01; if (!s) return; o.g.position.set(p[0], p[1] + 0.12 * Math.sin(t * 2.2 + ph), p[2]); o.g.scale.setScalar(s.s); o.putar.rotation.y = t * 1.6 + ph; o.heli.rotation.y = -t * 3 + ph;
    (o.inti.material as THREE.MeshBasicMaterial).color.setRGB(1.5 + s.panas * 2.2, 1.9 - s.panas * 0.9, 2.1 - s.panas * 1.5);
  };
  return { root: R, tick: (t, d, cam) => {
    mer.set({ id: "meriam", img: "meriam", x: TX + 0.4, y: 9.6 + 0.2 * Math.sin(t * 0.9), z: TZ + 0.5, w: 16.5, h: 8.04, rot: 0.03 * Math.sin(t * 0.7) }, cam, 0);
    pas(dA, d.droneA, DRONE_A, t, 0); pas(dD, d.droneD, DRONE_D, t, 2);
  } };
};

// ---------------- sarang lava Tyndarius ----------------
const lempeng = (b: Batch, x: number, y: number, z: number, r: number, h: number, seed: number, n = 9) => {
  const q = rng(seed + 3), P: [number, number][] = []; for (let i = 0; i < n; i++) { const a = ((i + q() * 0.5) / n) * Math.PI * 2, k = r * (0.84 + q() * 0.3); P.push([k * Math.cos(a), k * Math.sin(a)]); }
  const atas = lam("batuAtas", () => ({ color: "#7a3a22" })), sisi = lam("batuSisi", () => ({ color: "#3d170e" })), api = PANAS.api, api2 = PANAS.api2, m = T4(x, y, z);
  const pt = (i: number, yy: number, s = 1) => V(P[i % n][0] * s, yy, P[i % n][1] * s), f3 = (a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => { const g = new THREE.BufferGeometry().setFromPoints([a, c, d]); g.computeVertexNormals(); return g; };
  for (let i = 0; i < n; i++) {
    b.add(f3(V(0, 0, 0), pt(i + 1, 0), pt(i, 0)), atas, m);
    const S = (y0: number, y1: number, s0: number, s1: number, mt: THREE.Material) => { b.add(f3(pt(i, y0, s0), pt(i + 1, y0, s0), pt(i + 1, y1, s1)), mt, m); b.add(f3(pt(i, y0, s0), pt(i + 1, y1, s1), pt(i, y1, s1)), mt, m); };
    S(0, -h * 0.34, 1, 1.03, sisi); S(-h * 0.34, -h * 0.42, 1.02, 1.0, i % 2 ? api : api2); S(-h * 0.42, -h, 0.97, 0.62, sisi);
    if (q() < 0.45) { const a = pt(i, -h * 0.4, 1.01), c = pt(i + 1, -h * 0.4, 1.01), w = 0.22 + q() * 0.3, u = q() * (1 - w), A = a.clone().lerp(c, u), C = a.clone().lerp(c, u + w), L = h * (1 + q() * 1.6), A2 = A.clone().multiplyScalar(0.94).setY(-L), C2 = C.clone().multiplyScalar(0.94).setY(-L * 0.9); b.add(f3(A, C, C2), api, m); b.add(f3(A, C2, A2), api2, m); }
  }
};
const PANAS = { api: flat("#ffc53a", 1.5), api2: flat("#ff8a1e", 1.35) };
const lava = (): SetObj => {
  const R = new THREE.Group(), b = new Batch();
  R.add(latar("ltLava", (g, r, W, H) => {
    grad(g, W, H, [[0, "#1c0503"], [0.35, "#420d06"], [0.58, "#8c220b"], [0.72, "#d8461a"], [0.8, "#f0701f"], [1, "#b8360f"]]);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(20,2,2,${0.12 + r() * 0.18})`; g.lineWidth = 26 + r() * 60; g.beginPath(); const y = r() * 1000; g.moveTo(-50, y); g.quadraticCurveTo(W / 2, y + 420 - r() * 300, W + 50, y - 200 + r() * 400); g.stroke(); }
    for (let i = 0; i < 230; i++) { const x = r() * W, y = r() * 1500, s = 12 + r() * 46; g.fillStyle = `rgba(${200 + r() * 55 | 0},${70 + r() * 60 | 0},20,${0.08 + r() * 0.2})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  }));
  const lt = ctex("lavaTex", 1024, 1024, (g, r) => {
    g.fillStyle = "#f05a1a"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 90; i++) { g.fillStyle = ["#ff9a2a", "#ffcb3e", "#d83c10", "#a8260a"][i % 4]; g.globalAlpha = 0.55; const x = r() * 1024, y = r() * 1024, a = 30 + r() * 110, c = 10 + r() * 34; for (const dx of [0, -1024, 1024]) { g.beginPath(); g.ellipse(x + dx, y, a, c, r() * 0.3, 0, 7); g.fill(); } } g.globalAlpha = 1;
  }).clone(); lt.repeat.set(16, 16); lt.needsUpdate = true;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2).translate(0, -8, -40), new THREE.MeshBasicMaterial({ map: lt, fog: true })); R.add(noink(sea));
  lempeng(b, 0, 0, -3.4, 8.6, 2.6, 5, 13); lempeng(b, 0.4, -0.6, 6.6, 3.2, 2.2, 9, 8);
  const q = rng(77); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = 4 - q() * 46, x = s * (9.5 + q() * 17), r = 1.4 + q() * 2.6; lempeng(b, x, -4 + q() * 9 - Math.max(0, z) * 0.6, z, r, 1.6 + q() * 2, i * 13 + 1, 7); }
  b.build(R);
  return { root: R, tick: (t) => { lt.offset.set(t * 0.02, t * 0.035); } };
};

// ---------------- ruang hadiah (latar hijau toska seperti pratinjau item di game) ----------------
const ruang = (): SetObj => {
  const R = new THREE.Group(), b = new Batch();
  R.add(latar("ltHadiah", (g, r, W, H) => { grad(g, W, H, [[0, "#061417"], [0.4, "#0c2a2c"], [0.68, "#1c5a54"], [0.76, "#2a7a6e"], [1, "#0e3b38"]]); awan(g, r, W, 500, 1500, 30, ["rgba(60,170,150,.16)", "rgba(20,90,100,.25)"], 160, 420); bintang(g, r, W, 1400, 300, "#d8fff4"); }));
  const lt = ctex("ltHadiahLantai", 1024, 1024, (g) => {
    const k = g.createRadialGradient(512, 512, 40, 512, 512, 512); k.addColorStop(0, "#5fae9f"); k.addColorStop(0.5, "#357f77"); k.addColorStop(1, "#1d4f4e"); g.fillStyle = k; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
    g.strokeStyle = "#e7c765"; g.lineWidth = 7; for (const q of [150, 300, 330, 480]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); } g.lineWidth = 4; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; g.beginPath(); g.moveTo(330 * Math.cos(a), 330 * Math.sin(a)); g.lineTo(480 * Math.cos(a), 480 * Math.sin(a)); g.stroke(); }
  });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), lam("ltHadiah", () => ({ map: lt }))); fl.receiveShadow = true; R.add(fl);
  const batu = lam("batuHadiah", () => ({ color: "#5d9a92" })), batu2 = lam("batuHadiah2", () => ({ color: "#3b6f6c" })), em = lam("emasHadiah", () => ({ color: "#e7c55a" }));
  b.add(new THREE.CylinderGeometry(9.3, 8, 1.6, 64, 1, true).translate(0, -0.82, 0), batu2);
  b.build(R);
  const alas = new THREE.Group(), ab = new Batch(); ab.add(new THREE.CylinderGeometry(1.15, 1.35, 0.28, 32).translate(0.75, 0.14, -1.0), batu); ab.add(new THREE.CylinderGeometry(1.2, 1.2, 0.06, 32).translate(0.75, 0.26, -1.0), em); ab.build(alas); R.add(alas);
  const tiang = new THREE.Group(), tb = new Batch();
  for (const o of BOSS4) { const [x, y, z] = o.p, r = y > 2 ? 1.5 : 1.35, h = y - (y > 2 ? 0.1 : 0.2); tb.add(new THREE.CylinderGeometry(r, r * 1.08, h, 28).translate(x, h / 2, z), batu); tb.add(new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.1, 28).translate(x, h, z), em); }
  tb.build(tiang); R.add(tiang);
  return { root: R, tick: (_t, d) => { tiang.visible = !!d.tiang4; alas.visible = !!d.alas; } };
};

// ---------------- alun-alun kota ----------------
const mukaJam = () => ctex("mukaJam", 512, 512, (g) => {
  g.fillStyle = "#3b2a1e"; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill(); g.fillStyle = "#e0b04a"; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.fill(); g.fillStyle = "#fff6df"; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.fill();
  g.translate(256, 256); g.fillStyle = "#2e2028"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "400 62px Lilita";
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; g.fillStyle = i >= 11 ? "#d2322a" : "#2e2028"; g.fillText(String(i), 168 * Math.cos(a), 168 * Math.sin(a) + 4); }
});
const kota = (kit: Kit): SetObj => {
  const R = new THREE.Group(), b = new Batch();
  const grass = lam("grassHD", () => ({ map: grassHD() })), cob = lam("cobbleHD", () => ({ map: cobbleHD() })), batu = lam("menara", () => ({ map: stoneHD("menara", ["#d9cbb8", "#cfc0ab", "#e2d6c4", "#c6b69f"], "#9c8b76") })), genteng = lam("atapMenara", () => ({ color: "#b8483a" })), kayu = lam("kayuDummy", () => ({ color: "#8a5a34" })), jerami = lam("jerami", () => ({ color: "#e2b95c" })), tali = lam("tali", () => ({ color: "#a8752f" })), kain = lam("karung", () => ({ color: "#e9d2a4" }));
  const g0 = new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2).translate(0, -0.03, -60), uv = g0.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i) * 40); b.add(g0, grass);
  const g1 = new THREE.CircleGeometry(9, 56).rotateX(-Math.PI / 2), u1 = g1.attributes.uv; for (let i = 0; i < u1.count; i++) u1.setXY(i, u1.getX(i) * 3.4, u1.getY(i) * 3.4); b.add(g1, cob);
  const g2 = new THREE.PlaneGeometry(4.5, 22).rotateX(-Math.PI / 2).translate(0.4, -0.01, -14), u2 = g2.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, u2.getX(i) * 1, u2.getY(i) * 5); b.add(g2, cob);
  let k = 0; for (const [x, z, yaw, w, h] of [[-9.5, -13, 0.25, 6.4, 5.2], [10.4, -13, -0.25, 6.4, 5.6], [-7.4, -25, 0, 6.6, 6.4], [8.6, -25, 0, 6.6, 6.0], [-15.5, -20, 0.3, 7, 6], [17, -20, -0.3, 7, 6.4], [-13.5, -5, 1.2, 6, 5], [14, -5, -1.2, 6, 5]] as const) house(b, x, z, yaw, w, 6, h, k++, 0);
  for (const [x, z, h] of [[-5.2, -9.4, 4.2], [6.2, -9.6, 4.6], [-4.3, -18.5, 4], [5.4, -18.2, 4.4], [-9, -6.4, 4.8], [9.4, -6.6, 4.4]] as const) prop(b, kit, "tree_oak", x, 0, z, h, x);
  const [X, , Z] = TOWER;
  b.add(boxGeo(V(X - 2.1, 0, Z - 2.1), V(X + 2.1, 9.4, Z + 2.1), 3), batu); b.add(boxGeo(V(X - 2.4, 4.4, Z - 2.4), V(X + 2.4, 4.7, Z + 2.4), 3), kayu); b.add(boxGeo(V(X - 2.5, 9.3, Z - 2.5), V(X + 2.5, 9.7, Z + 2.5), 3), kayu);
  b.add(new THREE.ConeGeometry(3.7, 4, 4).rotateY(Math.PI / 4).translate(X, 11.7, Z), genteng);
  b.build(R);
  const muka = new THREE.Mesh(new THREE.CircleGeometry(1.75, 48), lam("mukaJam", () => ({ map: mukaJam() }))); muka.position.set(X, 6.95, Z + 2.13); R.add(muka);
  const jarum = (w: number, L: number) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.05).translate(0, L * 0.42, 0), flat("#2e2028")); g.add(m); g.position.set(X, 6.95, Z + 2.2); R.add(noink(g)); return g; };
  const jJ = jarum(0.17, 0.95), jM = jarum(0.1, 1.4);
  // boneka latihan: badan bawah + badan atas (terpotong di adegan +51%)
  const dm = new THREE.Group(), db = new Batch(); db.add(new THREE.CylinderGeometry(0.075, 0.09, 0.95, 10).translate(0, 0.45, 0), kayu); db.add(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 20).translate(0, 0.06, 0), kayu); db.add(new THREE.CylinderGeometry(0.33, 0.29, 0.42, 20).translate(0, 0.92, 0), jerami); db.add(new THREE.CylinderGeometry(0.345, 0.345, 0.06, 20).translate(0, 0.86, 0), tali); db.build(dm);
  const atas = new THREE.Group(), ub = new Batch(); ub.add(new THREE.CylinderGeometry(0.31, 0.34, 0.44, 20).translate(0, 0.22, 0), jerami); ub.add(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 20).translate(0, 0.27, 0), tali); ub.add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8).rotateZ(Math.PI / 2).translate(0, 0.32, 0), kayu); ub.add(new THREE.SphereGeometry(0.27, 20, 14).translate(0, 0.72, 0), kain); ub.build(atas);
  const wj = ctex("wajahDummy", 256, 256, (g) => { g.strokeStyle = "#4a2f20"; g.lineWidth = 16; g.lineCap = "round"; for (const x of [80, 176]) { g.beginPath(); g.moveTo(x - 22, 80); g.lineTo(x + 22, 124); g.moveTo(x + 22, 80); g.lineTo(x - 22, 124); g.stroke(); } g.beginPath(); g.moveTo(84, 184); for (let i = 0; i < 6; i++) g.lineTo(100 + i * 16, i % 2 ? 184 : 170); g.stroke(); });
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: wj, transparent: true, depthWrite: false })); wm.position.set(0, 0.72, 0.285); atas.add(noink(wm));
  const tg = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), lam("sasaran", () => ({ map: ctex("sasaran", 128, 128, (g) => { ["#d2322a", "#fff6e6", "#d2322a", "#fff6e6", "#d2322a"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(64, 64, 64 - i * 13, 0, 7); g.fill(); }); }) }))); tg.position.set(0, 1.0, 0.345); dm.add(tg);
  atas.position.y = 1.13; dm.add(atas); dm.position.set(...DUMMY); R.add(dm);
  return { root: R, tick: (_t, d) => {
    const h = d.jam ?? 10; jJ.rotation.z = -(h / 12) * Math.PI * 2; jM.rotation.z = -(h % 1) * Math.PI * 2;
    const g = d.dummy?.goyang ?? 0, p = d.dummy?.potong ?? 0; dm.rotation.z = -g; atas.position.set(2.2 * p, 1.13 + 3.2 * p - 5.4 * p * p, -0.8 * p); atas.rotation.z = -5 * p - g * 0.6;
  } };
};
export const bangun = (p: Place3, kit: Kit): SetObj => (p === "town" ? kota(kit) : p === "hallA" ? aula(false) : p === "hallW" ? aula(true) : p === "space" ? anjungan() : p === "lava" ? lava() : ruang());
