// Arena film = lukisan map asli AQW (AQW Wiki, dibersihkan scripts/latar_aqw.py, diperbesar 4x) yang DIPROYEKSIKAN dari satu titik pandang
// ke geometri 3D: lantai datar + layar tegak. Dari titik itu gambarnya persis seperti di game; saat kamera bergerak, lantai dan layar
// bergeser seperti panggung sungguhan. Koordinat lukisan = piksel tangkapan layar asli (959 x 494), y tumbuh ke bawah.
import * as THREE from "three";
import { V, lam } from "./build";
import { NOINK } from "./ink";
import { untone } from "./shade";
import { DRONE_A, DRONE_D, PULAU, PETA, MATA, JAM, RJ, yh, Place3 } from "./tempat";
import { IMG, ASP, UNTONE, RUANG } from "./sprites";

export type Dyn = { jam?: number; droneA?: { s: number; panas: number } | null; droneD?: { s: number; panas: number } | null };
export type SetObj = { root: THREE.Group; tick?: (t: number, d: Dyn, cam: THREE.PerspectiveCamera) => void };

const flat = (hex: string, k = 1, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: untone(hex).multiplyScalar(k), fog: false, side: THREE.DoubleSide, ...o });
const noink = <T extends THREE.Object3D>(m: T) => { m.traverse((c) => c.layers.set(NOINK)); return m; };

// ---------------- proyeksi lukisan ----------------
const lukisan = (n: Place3): { g: THREE.Group; tick: (t: number) => void } => {
  const p = PETA[n], tx = IMG[`peta/${p.map ?? n}`]; tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping; tx.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { map: { value: tx }, uP: { value: new THREE.Vector4(p.cx, yh(p), p.f, MATA.y) }, uT: { value: 0 }, uDenyut: { value: p.denyut ?? 0 }, uGetar: { value: p.getar ?? 0 }, uTerang: { value: 1 / (p.terang ?? 1) } },
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D map; uniform vec4 uP; uniform float uT, uDenyut, uGetar, uTerang; varying vec3 vW; ${UNTONE}
      void main(){ float D = max(${MATA.z.toFixed(1)} - vW.z, 0.4); vec2 p = vec2(uP.x + uP.z * vW.x / D, uP.y + uP.z * (uP.w - vW.y) / D);
        p.x += uGetar * sin(p.y * 0.13 - uT * 4.0) * sin(p.y * 0.031 + uT * 1.7);
        vec3 c = texture2D(map, vec2(p.x / 959.0, 1.0 - (p.y + 60.0) / 644.0)).rgb; if (abs(uTerang - 1.0) > 0.001) c = pow(c, vec3(uTerang));
        float m = smoothstep(0.35, 0.9, c.r) * smoothstep(0.15, 0.55, c.r - c.b);
        c *= 1.0 + uDenyut * m * (sin(uT * 2.3 + p.x * 0.021 + p.y * 0.034) + 0.6 * sin(uT * 5.1 + p.x * 0.05));
        c *= 1.0 - 0.7 * smoothstep(20.0, 260.0, -60.0 - p.y); c *= 1.0 - 0.8 * smoothstep(545.0, 625.0, p.y); // di luar lukisan digelapkan, supaya cerminannya tidak terbaca
        gl_FragColor = vec4(untone(c), 1.0); }` });
  // dipecah jadi petak kecil: dua segitiga raksasa membuat latar loncat satu frame di posisi kamera tertentu (frame 870)
  const g = new THREE.Group(), lt = new THREE.Mesh(new THREE.PlaneGeometry(120, 40, 40, 13).rotateX(-Math.PI / 2).translate(0, 0, p.zb + 20), mat), ly = new THREE.Mesh(new THREE.PlaneGeometry(160, 70, 53, 23).translate(0, 35, p.zb), mat);
  for (const m of [lt, ly]) { m.renderOrder = -2; m.frustumCulled = false; g.add(m); }
  return { g: noink(g), tick: (t) => { mat.uniforms.uT.value = t; } };
};
/** potongan lukisan (PNG transparan) yang berdiri di dunia 3D */
const papan2 = (tx: THREE.Texture, asp: number, w: number, x: number, y: number, z: number, o: { depan?: boolean; urut?: number } = {}) => {
  const mat = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, fog: false, depthTest: !o.depan, uniforms: { map: { value: tx } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; ${UNTONE} void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.02) discard; gl_FragColor = vec4(untone(t.rgb), t.a); }` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / asp), mat); m.position.set(x, y, z); m.renderOrder = o.urut ?? -1; return noink(m);
};

// ---------------- drone Engineer ----------------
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

// ---------------- arena ----------------
const engineer = (): SetObj => {
  const R = new THREE.Group(), L = lukisan("engineer"), dA = drone(), dD = drone(); R.add(L.g, dA.g, dD.g);
  const pas = (o: ReturnType<typeof drone>, s: { s: number; panas: number } | null | undefined, p: number[], t: number, ph: number) => {
    o.g.visible = !!s && s.s > 0.01; if (!s) return; o.g.position.set(p[0], p[1] + 0.12 * Math.sin(t * 2.2 + ph), p[2]); o.g.scale.setScalar(s.s); o.putar.rotation.y = t * 1.6 + ph; o.heli.rotation.y = -t * 3 + ph;
    (o.inti.material as THREE.MeshBasicMaterial).color.setRGB(1.5 + s.panas * 2.2, 1.9 - s.panas * 0.9, 2.1 - s.panas * 1.5);
  };
  return { root: R, tick: (t, d) => { L.tick(t); pas(dA, d.droneA, DRONE_A, t, 0); pas(dD, d.droneD, DRONE_D, t, 2); } };
};
/** muka jam dinding kamar Inn at the Edge of Time: di game angkanya memang sampai XIII. Digambar ulang supaya tajam saat didekati */
const mukaJam = () => {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d")!, L = (r: number, f: string | CanvasGradient) => { g.fillStyle = f; g.beginPath(); g.arc(512, 512, r, 0, 7); g.fill(); };
  L(508, "#1c1210"); const k = g.createLinearGradient(200, 100, 800, 950); k.addColorStop(0, "#9a6038"); k.addColorStop(1, "#74452a"); L(494, k); L(446, "#1c1210"); L(436, "#8c8a78"); const m = g.createLinearGradient(250, 150, 750, 900); m.addColorStop(0, "#d6d2bd"); m.addColorStop(0.55, "#c9c4ad"); m.addColorStop(1, "#e2dfcc"); L(424, m);
  g.strokeStyle = "#5a4a40"; g.lineWidth = 5; for (const r of [312, 292]) { g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
  const AK = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"]; g.lineCap = "butt"; g.strokeStyle = "#1d1614";
  AK.forEach((s, i) => { g.save(); g.translate(512, 512); g.rotate(((i + 1) / 13) * Math.PI * 2); g.translate(0, -368); const W: Record<string, number> = { I: 17, V: 36, X: 38 }, tot = [...s].reduce((n, h) => n + W[h], 0); let x = -tot / 2;
    const gr = (x0: number, y0: number, x1: number, y1: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    for (const h of s) { const w = W[h], a = x + 4, b = x + w - 4; if (h === "I") { gr(x + w / 2, -32, x + w / 2, 32, 8); gr(x + 2, -31, b + 2, -31, 4); gr(x + 2, 31, b + 2, 31, 4); } else if (h === "V") { gr(a + 2, -32, (a + b) / 2, 32, 8); gr(b - 1, -32, (a + b) / 2, 32, 4); } else { gr(a + 2, -32, b - 2, 32, 8); gr(b - 1, -32, a + 1, 32, 4); } x += w; } g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const kamarJam = (): SetObj => {
  const R = new THREE.Group(), L = lukisan("jam"), g = new THREE.Group(); R.add(L.g, papan2(mukaJam(), 1, RJ * 2, JAM[0], JAM[1], JAM[2] + 0.02), g); g.position.set(JAM[0], JAM[1], JAM[2] + 0.04);
  const jarum = (p: number, l: number, z: number) => { const s = new THREE.Shape(); s.moveTo(-l * 0.5, -p * 0.16); s.lineTo(-l, p * 0.55); s.lineTo(0, p); s.lineTo(l, p * 0.55); s.lineTo(l * 0.5, -p * 0.16); const h = new THREE.Mesh(new THREE.ShapeGeometry(s), flat("#241a18")); h.position.z = z; return h; };
  const jm = jarum(RJ * 0.46, RJ * 0.055, 0.01), mn = jarum(RJ * 0.72, RJ * 0.04, 0.02), pusat = new THREE.Mesh(new THREE.CircleGeometry(RJ * 0.075, 20), flat("#8a5a2c")); pusat.position.z = 0.03; g.add(jm, mn, pusat); noink(g);
  return { root: R, tick: (t, d) => { L.tick(t); const h = d.jam ?? 10; mn.rotation.z = -h * Math.PI * 2; jm.rotation.z = -(h / 13) * Math.PI * 2; } };
};
/** halaman luar Inn at the Edge of Time: boss berdiri di pulau batu yang melayang, hero di pulau depan */
const inn = (): SetObj => {
  const R = new THREE.Group(), L = lukisan("inn"); PULAU.forEach((p) => { const m = papan2(IMG[p.n], ASP[p.n], p.w, p.p[0], p.p[1] - (0.26 * p.w) / ASP[p.n], p.p[2], { depan: p.depan, urut: p.depan ? -0.5 : -1 }); if (p.cermin) m.scale.x = -1; R.add(m); }); R.add(L.g);
  return { root: R, tick: (t) => L.tick(t) };
};
// ---------------- ruangan 3D (Blender) ----------------
const bulat = () => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d")!, r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
/** gambar ruang dirender Blender dari satu titik (0, 1.8, 9), sudut tegak 54 derajat, lalu diproyeksikan ke geometri aslinya: perabot benar-benar bergeser saat kamera bergerak.
 *  Bagian yang tidak terlihat dari titik itu diberi warna sekitarnya yang digelapkan. nyala = kotak layar gambar (u0, v0, u1, v1) yang berkedip (neon). */
const ruang3 = (n: "warnet" | "rumah" | "sore"): SetObj => {
  const r = RUANG[n === "sore" ? "rumah" : n], tx = IMG[`ruang/${n}`], k = Math.tan((27 * Math.PI) / 180), R = new THREE.Group(), g = new THREE.BufferGeometry(); tx.anisotropy = 8; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter;
  const dl = new THREE.DataTexture(r.dalam, r.w, r.h, THREE.RedFormat, THREE.FloatType); dl.minFilter = dl.magFilter = THREE.NearestFilter; dl.needsUpdate = true;
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(r.pos, (v) => v / 1000), 3));
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { map: { value: tx }, dalam: { value: dl }, uK: { value: new THREE.Vector2(k * (1560 / 2520), k) }, uT: { value: 0 }, uKedip: { value: 1 }, uLantai: { value: new THREE.Vector2(...(n === "warnet" ? [0.92, 0.6] : [0.64, 0.42]) as [number, number]) }, uNyala: { value: new THREE.Vector4(...(n === "warnet" ? [0.27, 0.53, 0.73, 0.64] : [0, 0, 0, 0])) } },
    vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D map, dalam; uniform vec2 uK, uLantai; uniform vec4 uNyala; uniform float uT, uKedip; varying vec3 vW; ${UNTONE}
      void main(){ float D = max(9.0 - vW.z, 0.05); vec2 u = clamp(0.5 + 0.5 * vec2(vW.x, vW.y - 1.8) / (D * uK), 0.001, 0.999);
        float tutup = 0.0; vec2 e = 1.0 / vec2(textureSize(dalam, 0)); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 q = (u / e - 0.5) + 1.2 * vec2(i, j), f = fract(q), b = (floor(q) + 0.5) * e; vec4 z = vec4(texture2D(dalam, b).r, texture2D(dalam, b + vec2(e.x, 0.0)).r, texture2D(dalam, b + vec2(0.0, e.y)).r, texture2D(dalam, b + e).r), k = smoothstep(vec4(0.06 + 0.012 * D), vec4(0.14 + 0.02 * D), D - z); tutup += mix(mix(k.x, k.y, f.x), mix(k.z, k.w, f.x), f.y) / 9.0; }
        tutup = smoothstep(0.45, 0.95, tutup);
        vec3 c = mix(texture2D(map, u).rgb, textureLod(map, u, 6.5).rgb * 0.5, tutup); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0; // bintik halus: gradasi gelap tidak bergaris
        float lt = 1.0 - smoothstep(0.08, 0.4, vW.y); c *= mix(1.0, uLantai.x * mix(1.0, uLantai.y, smoothstep(0.0, 4.5, vW.z)), lt); c = mix(c, c * c * (3.0 - 2.0 * c), 0.35 * lt); // lantai lebih gelap ke arah kamera: tokoh menonjol, pantulan tetap ada
        float dn = step(uNyala.x, u.x) * step(u.x, uNyala.z) * step(uNyala.y, u.y) * step(u.y, uNyala.w); c *= mix(1.0, uKedip, dn * smoothstep(0.25, 0.6, max(c.r, max(c.g, c.b))));
        float t = max(c.r, max(c.g, c.b)); vec3 h = untone(c); gl_FragColor = vec4(h * (1.0 + 0.55 * smoothstep(0.86, 1.0, t)), 1.0); }` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -2; R.add(m);
  // debu halus yang melayang di berkas cahaya
  const N = 70, a = new Float32Array(N * 3), s = (i: number, q: number) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); }, dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(a, 3));
  const debuMat = new THREE.PointsMaterial({ size: 0.034, map: bulat(), color: new THREE.Color(...(n === "warnet" ? [0.75, 0.6, 0.8] : n === "rumah" ? [0.5, 0.65, 1.0] : [1.0, 0.75, 0.45]) as [number, number, number]), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), debu = new THREE.Points(dg, debuMat); debu.frustumCulled = false; debu.renderOrder = -1; R.add(debu);
  return { root: noink(R), tick: (t) => {
    mat.uniforms.uT.value = t; const q = Math.floor(t * 14); mat.uniforms.uKedip.value = 1 + 0.03 * Math.sin(t * 40) - (s(q, 9) > 0.965 ? 0.4 : 0);
    for (let i = 0; i < N; i++) { a[3 * i] = -3 + 6 * s(i, 1) + 0.22 * Math.sin(t * 0.5 + i); a[3 * i + 1] = 0.2 + ((3.6 * s(i, 2) + t * (0.03 + 0.05 * s(i, 4))) % 3.6); a[3 * i + 2] = -4.6 + 6.4 * s(i, 3) + 0.2 * Math.cos(t * 0.4 + 2 * i); } dg.attributes.position.needsUpdate = true;
  } };
};
const polos = (n: Place3): SetObj => { const R = new THREE.Group(), L = lukisan(n); R.add(L.g); return { root: R, tick: (t) => L.tick(t) }; };

export const bangun = (p: Place3): SetObj => (p === "engineer" ? engineer() : p === "jam" ? kamarJam() : p === "inn" ? inn() : p === "warnet" || p === "rumah" || p === "sore" ? ruang3(p) : polos(p));
