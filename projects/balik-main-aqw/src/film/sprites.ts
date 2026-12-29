// Papan gambar di dunia 3D: boss/senjata dari gambar game (public/aqw) + efek yang dilukis di kanvas.
// Shader: warna dibalik dari tone map supaya warna asli gambar terjaga; "warp" membuat sayap mengepak dan api bergoyang.
import * as THREE from "three";
import { staticFile } from "remotion";
import ASET from "./aset.json";
import { NOINK } from "./ink";
import { Pen } from "./toon";

/** semua gambar di public/aqw (kecuali ikon/), ditulis otomatis oleh scripts/umum.mjs. Nama gambar = path tanpa akhiran, misalnya "kelas/ap_badan" */
export const NAMA = ASET as string[];
export const IMG: Record<string, THREE.Texture> = {};
export const ASP: Record<string, number> = {};
/** geometri ruangan 3D dari Blender (aset/ruang): segitiga + peta kedalaman dari titik proyektor */
export const RUANG: Record<string, { pos: Int16Array; w: number; h: number; dalam: Float32Array }> = {};
export const muatAset = async () => {
  if (Object.keys(IMG).length) return;
  // angka Almendra bergaya lama (kecil), jadi angkanya dari Cinzel
  await Promise.all([["Lilita", "font/lilita.woff2", "400"], ["Baloo", "font/baloo800.woff2", "800"], ["Almendra", "font/almendra700.woff2", "700", "U+0000-0023, U+0025-002E, U+003A-10FFFF"], ["Almendra", "font/cinzel900.woff2", "700", "U+0024, U+002F-0039"]].map(async ([n, f, w, r]) => {
    const ff = new FontFace(n, `url(${staticFile(f)})`, { weight: w, ...(r ? { unicodeRange: r } : {}) }); (document.fonts as unknown as { add: (f: FontFace) => void }).add(await ff.load());
  }));
  await Promise.all(["warnet", "rumah"].map(async (n) => {
    const b = await (await fetch(staticFile(`aqw/ruang/${n}.bin`))).arrayBuffer(), [k, w, h] = new Uint32Array(b, 0, 3), a = 12 + k * 6 + ((k * 6) % 4), z = new Uint16Array(b, a, w * h);
    RUANG[n] = { pos: new Int16Array(b, 12, k * 3), w, h, dalam: Float32Array.from(z, (v) => v / 1000) };
  }));
  await Promise.all(NAMA.map(async (berkas) => {
    const n = berkas.replace(/\.\w+$/, "");
    const im = new Image(); im.src = staticFile(`aqw/${berkas}`); await im.decode();
    const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    IMG[n] = t; ASP[n] = im.width / im.height;
  }));
};

export type Spr = {
  id: string; img?: string; cv?: [number, number, (p: Pen, g: CanvasRenderingContext2D) => void];
  x: number; y: number; z: number; w: number; h: number; px?: number; py?: number; rot?: number; alpha?: number; tint?: [number, number, number];
  add?: boolean; warp?: number; amp?: number; t?: number; flat?: boolean; /** sejajar kartu tokoh (bukan sejajar layar), supaya tidak menembusnya */ yaw?: number; mirror?: boolean; flash?: [number, number, number, number]; glow?: number; front?: boolean; order?: number;
};

const tex = new Map<string, THREE.CanvasTexture>();
const texOf = (s: Spr) => {
  if (s.img) return IMG[s.img];
  let t = tex.get(s.id);
  if (!t) {
    const [w, h, draw] = s.cv!, c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d")!; draw(new Pen(g), g);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tex.set(s.id, t);
  }
  return t;
};
const VERT = /* glsl */ `
uniform vec2 uPiv, uSize; uniform float uWarp, uAmp, uT, uMir; varying vec2 vUv; varying float vY;
vec2 putar(vec2 p, vec2 c, float a){ p -= c; return c + vec2(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a)); }
void main(){
  vUv = uv; vec2 A = uSize, q = uv * A; float T = uT, k = uAmp;
  if (uWarp == 1.0) { // Ezrajal: empat sayap mengepak, kain dan tubuh berayun
    vec2 c = vec2(0.40, 0.55) * A; float r = distance(q, c) / A.y, s = uv.x < 0.40 ? -1.0 : 1.0;
    float wing = smoothstep(0.12, 0.5, r) * smoothstep(0.36, 0.5, uv.y);
    q = putar(q, c, s * k * 0.13 * sin(T * 3.4 - r * 2.2) * wing);
    float kain = smoothstep(0.42, 0.0, uv.y); q.x += k * 0.035 * A.x * sin(T * 2.1 + uv.y * 6.0) * kain;
  } else if (uWarp == 2.0) { // Warden: sayap kanan mengepak, lengan kiri naik turun
    vec2 c = vec2(0.50, 0.5) * A; float d = (q.x - c.x) / A.x;
    q = putar(q, c, k * 0.17 * sin(T * 4.2 - d * 3.0) * smoothstep(0.02, 0.45, d));
    q.y += k * 0.03 * A.y * sin(T * 2.0) * smoothstep(0.32, 0.05, uv.x);
  } else if (uWarp == 3.0) { // Engineer: sayap berayun pelan, gaun melambai
    vec2 c = vec2(0.52, 0.72) * A; float d = (q.x - c.x) / A.x;
    q = putar(q, c, k * 0.09 * sin(T * 2.3 - d * 2.0) * smoothstep(0.04, 0.42, d) * smoothstep(0.1, 0.5, uv.y));
    q.x += k * 0.02 * A.x * sin(T * 1.8 + uv.y * 5.0) * smoothstep(0.3, 0.0, uv.y) * smoothstep(0.3, 0.9, uv.x);
  } else if (uWarp == 4.0) { // api: lidah api bergoyang, badan bernapas
    float u = smoothstep(0.25, 1.0, uv.y), e = smoothstep(0.12, 0.5, abs(uv.x - 0.5));
    q.x += k * 0.014 * A.x * sin(uv.y * 26.0 - T * 11.0 + uv.x * 9.0) * max(u, e * smoothstep(0.15, 0.4, uv.y));
    q.y += k * 0.012 * A.y * sin(T * 2.2) * uv.y + k * 0.01 * A.y * sin(uv.x * 30.0 + T * 9.0) * u;
  }
  vec2 p = q - uPiv * A; p.x *= uMir;
  vY = (modelMatrix * vec4(p, 0.0, 1.0)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
}`;
export const UNTONE = /* glsl */ `vec3 untone(vec3 c){ // kebalikan tone map Neutral
  float x = min(c.r, min(c.g, c.b)); c += x < 0.04 ? 0.5 * x : 0.04;
  float np = max(c.r, max(c.g, c.b)); if (np > 0.76) { float n = min(np, 0.97), d = 0.24; c *= (d * d / (1.0 - n) - d + 0.76) / np; }
  return c;
}`;
const FRAG = /* glsl */ `
uniform sampler2D map; uniform float uAlpha, uGlow, uAdd, uLantai, uKaki; uniform vec3 uTint; uniform vec4 uFlash; varying vec2 vUv; varying float vY;
${UNTONE}
void main(){
  vec4 t = texture2D(map, vUv); float a = t.a * uAlpha; if (uAdd < 0.5 && a < 0.008) discard;
  if (uLantai > 0.5) a *= smoothstep(0.0, 1.3, vY); // cahaya memudar sebelum menyentuh lantai, tidak terpotong garis lurus
  vec3 c = mix(t.rgb, uFlash.rgb, uFlash.a * mix(1.0, smoothstep(0.17, 0.36, vUv.y), uKaki)) * uTint; // gundukan lahar di kaki Tyndarius bagian dari lantai, tidak ikut berkilat
  if (uAdd > 0.5) gl_FragColor = vec4(c * uGlow * a, 1.0); else gl_FragColor = vec4(untone(c) * uGlow, a);
}`;
const GEO = new THREE.PlaneGeometry(1, 1, 22, 22);
export class SprMesh {
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide, fog: false,
      uniforms: { map: { value: null }, uPiv: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2(1, 1) }, uWarp: { value: 0 }, uAmp: { value: 1 }, uT: { value: 0 }, uMir: { value: 1 },
        uAlpha: { value: 1 }, uGlow: { value: 1 }, uAdd: { value: 0 }, uLantai: { value: 0 }, uKaki: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFlash: { value: new THREE.Vector4() } } });
    this.mesh = new THREE.Mesh(GEO, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.layers.set(NOINK); parent.add(this.mesh);
  }
  set(s: Spr, cam: THREE.PerspectiveCamera, i: number) {
    const U = this.mat.uniforms, m = this.mesh, al = s.alpha ?? 1;
    m.visible = al > 0.01 && s.w > 1e-3; if (!m.visible) return;
    U.map.value = texOf(s); U.uPiv.value.set(s.px ?? 0.5, s.py ?? 0.5); U.uSize.value.set(s.w, s.h); U.uWarp.value = s.warp ?? 0; U.uAmp.value = s.amp ?? 1; U.uT.value = s.t ?? 0;
    U.uMir.value = s.mirror ? -1 : 1; U.uAlpha.value = al; U.uGlow.value = s.glow ?? 1; U.uAdd.value = s.add ? 1 : 0; U.uLantai.value = s.add && !s.flat && !s.front && s.h > 2.5 ? 1 : 0;
    U.uTint.value.set(...(s.tint ?? [1, 1, 1])); U.uFlash.value.set(...(s.flash ?? [0, 0, 0, 0])); U.uKaki.value = s.img === "tyndarius" ? 1 : 0;
    this.mat.blending = s.add ? THREE.AdditiveBlending : THREE.NormalBlending; this.mat.depthWrite = !s.add && !s.flat && al > 0.98; this.mat.depthFunc = s.front ? THREE.AlwaysDepth : THREE.LessEqualDepth; // yang di depan tetap menulis kedalaman supaya garis tinta tidak menembusnya
    m.position.set(s.x, s.y, s.z);
    if (s.flat) m.rotation.set(-Math.PI / 2, 0, s.rot ?? 0); else { if (s.yaw !== undefined) m.rotation.set(0, s.yaw, 0); else m.quaternion.copy(cam.quaternion); m.rotateZ(s.rot ?? 0); }
    m.renderOrder = (s.order ?? (s.front ? 20 : s.add ? 6 : 3)) + i * 1e-4;
  }
}
