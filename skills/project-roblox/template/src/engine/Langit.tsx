// RobMotion — langit gradasi + cahaya lingkungan dari langit yang sama.
// Kubah langit digambar dengan shader sederhana (zenit → cakrawala → tanah, pendar matahari,
// cakram matahari). Peta lingkungan (pantulan & cahaya isi) dibuat dari kubah itu lewat PMREM,
// jadi warna pantulan pada plastik selalu cocok dengan langit di belakangnya.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { BackSide, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3, type Texture } from "three";
import type { V3 } from "./Panggung.tsx";

export type SkyColors = { zenith: string; horizon: string; glow: string; halo: string; ground: string; sunDisk: number; /** 0..1 banyaknya awan kartun (0 = cerah polos) */ clouds?: number; /** panel lampu studio di peta pantulan (untuk ruangan) */ softbox?: string };

/** Waktu film untuk awan yang bergeser pelan. */
export const skyTime = { value: 0 };
const lin = (hex: string, k = 1) => new Color(hex).multiplyScalar(k);

const skyMaterial = (sun: V3, c: SkyColors, k: number, disk: boolean) =>
  new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSun: { value: new Vector3(...sun).normalize() },
      uZen: { value: lin(c.zenith, k) },
      uHor: { value: lin(c.horizon, k) },
      uGlow: { value: lin(c.glow, k) },
      uHalo: { value: lin(c.halo, k) },
      uGnd: { value: lin(c.ground, k) },
      uDisk: { value: disk ? c.sunDisk : 0 },
      uCloud: { value: c.clouds ?? 0 },
      uT: skyTime,
    },
    vertexShader: /* glsl */ `varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uZen, uHor, uGlow, uHalo, uGnd; uniform float uDisk, uCloud, uT; varying vec3 vDir;
      float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ return vn(p)*0.52 + vn(p*2.1+7.3)*0.27 + vn(p*4.3+1.7)*0.14 + vn(p*8.7+3.1)*0.07; }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = y >= 0.0 ? mix(uHor, uZen, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(uHor, uGnd, clamp(-y * 6.0, 0.0, 1.0));
        if (uCloud > 0.0 && y > 0.0) {
          // awan bergumpal ala kartun: tepi cukup tegas, perut awan sedikit teduh
          vec2 p = vec2(atan(d.x, -d.z) * 3.2, y * 6.5) + vec2(uT * 0.006, 0.0);
          float n = fbm(p * 1.5), lit = fbm(p * 1.5 + vec2(0.10, 0.22));
          float c0 = 1.02 - uCloud * 0.75, a = smoothstep(c0 * 0.62, c0 * 0.62 + 0.07, n) * smoothstep(0.0, 0.10, y);
          vec3 cl = mix(vec3(1.0), uHor * 0.86 + uZen * 0.08, clamp((lit - n) * 4.0 + 0.45, 0.0, 1.0));
          col = mix(col, cl * (0.35 + 0.65 * max(uHor.r, max(uHor.g, uHor.b))), a * 0.94);
        }
        float m = max(dot(d, uSun), 0.0);
        col += uGlow * pow(m, 6.0) * 0.45 * (1.0 - clamp(y, 0.0, 1.0) * 0.5);
        col += uHalo * pow(m, 90.0) * 0.8;
        if (uDisk > 0.0) col += uHalo * smoothstep(1.0 - 0.0006 * uDisk, 1.0 - 0.0004 * uDisk, m) * 6.0;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });

/** Kubah langit yang terlihat di latar. */
export const SkyDome: React.FC<{ sun: V3; colors: SkyColors }> = ({ sun, colors }) => {
  const mesh = useMemo(() => {
    const m = new Mesh(new SphereGeometry(1500, 48, 24), skyMaterial(sun, colors, 1, true));
    m.frustumCulled = false;
    m.renderOrder = -10;
    return m;
  }, [sun, colors]);
  return <primitive object={mesh} />;
};

const envCache = new Map<string, Texture>();

/** Peta lingkungan dari langit yang sama (dibuat sekali per look). */
export const useSkyEnvironment = (sun: V3, colors: SkyColors, intensity = 1): Texture => {
  const gl = useThree((s) => s.gl);
  return useMemo(() => {
    const key = JSON.stringify([sun, colors, intensity]);
    const hit = envCache.get(key);
    if (hit) return hit;
    const sc = new Scene();
    const mat = skyMaterial(sun, colors, intensity, false);
    sc.add(new Mesh(new SphereGeometry(10, 32, 16), mat));
    if (colors.softbox) {
      // panel lampu studio: memberi kilau berbentuk di plastik, lantai, dan rambut
      for (const [w, h, x, y, z, k] of [[7, 4, -6, 4.5, 4, 5], [4, 5, 7, 3, 3, 3], [8, 2, 0, 6, -5, 3.5]] as const) {
        const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colors.softbox).multiplyScalar(k * intensity), side: DoubleSide, toneMapped: false }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        sc.add(m);
      }
    }
    const pm = new PMREMGenerator(gl);
    const tex = pm.fromScene(sc, 0.02).texture;
    pm.dispose();
    envCache.set(key, tex);
    return tex;
  }, [gl, sun, colors, intensity]);
};
