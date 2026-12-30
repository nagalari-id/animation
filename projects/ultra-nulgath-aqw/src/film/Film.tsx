// Film: satu dunia three.js (world.ts) yang diatur per frame dari story.ts + adegan.ts, lalu garis tinta, blur lensa,
// cahaya, tone map, dan grade; di atasnya lapisan teks 2D (teks.tsx). Setiap parameter piksel dihitung untuk 1080x1920.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, EffectComposer, RenderPass, EffectPass, Effect } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, FLASHES, SHOTS, LIGHT_OF, layersAt, dofAt } from "./story";
import { Overlay } from "./teks";
import { SAMPUL, VARIAN } from "./sampul";
import { useF } from "./frame";
import { W, H } from "./format";

export const FILM_FRAMES = TOTAL;
export { W as FILM_W, H as FILM_H };

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { comp: boolean; ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ comp: true, ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => { const k = 1080 / Math.max(1, Math.min(w, h)); setSize(Math.round(w * k), Math.round(h * k)); };
  return b;
};

const MSAA = () => (getInputProps() as { post?: { msaa?: number } }).post?.msaa ?? 4;
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("aset", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useF();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 12, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const { gl, size } = useThree();
  // manual composer (the React wrapper does not drive these passes with this fiber/Remotion version):
  // render -> ink -> lens pre -> lens main -> [bloom + tone map + grade (+ grain)], MSAA 4, half-float HDR buffers
  const lensa = useRef<EffectPass[]>([]);
  const composer = useMemo(() => {
    lensa.current = [];
    const c = new EffectComposer(gl, { multisampling: MSAA(), frameBufferType: THREE.HalfFloatType });
    const cam = camera as THREE.PerspectiveCamera;
    c.addPass(new RenderPass(scene, cam));
    if (on.comp) {
      if (on.ink) c.addPass(fx.ink);
      if (on.lens && on.pre) { const p = new EffectPass(cam, fx.lens.pre); lensa.current.push(p); c.addPass(p); }
      if (on.lens) { const p = new EffectPass(cam, fx.lens.main); lensa.current.push(p); c.addPass(p); }
      const last: Effect[] = [];
      if (on.bloom) last.push(fx.bloom);
      last.push(fx.tone);
      if (on.grade) last.push(fx.grade);
      if (on.grain) last.push(fx.grain);
      c.addPass(new EffectPass(cam, ...last));
    }
    return c;
  }, [gl, scene, camera, fx, on]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size.width, size.height]);
  useFrame(() => { composer.render(); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  const li = id ? SHOTS[id - 1].light : LIGHT_OF[SAMPUL[VARIAN()].place]; gradeFor(fx.grade, li === "neon" || li === "malam" || li === "senja" ? "ruang" : "day");
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = id ? dofAt(f) : SAMPUL[VARIAN()].dof;
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf; for (const p of lensa.current) p.enabled = d.cInf > 0.25; // adegan tanpa blur: lewati kedua pass
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={W} height={H} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const FilmShort: React.FC = () => {
  const f = useF();
  const kit = useKit();
  if (!kit) return null;
  const fl = FLASHES.find((a) => f >= a && f < a + 4), flash = fl === undefined ? 0 : [0.92, 0.7, 0.42, 0.18][f - fl];
  const polos = (getInputProps() as { post?: { teks?: boolean } }).post?.teks === false;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {!polos && <Overlay />}
    </AbsoluteFill>
  );
};

/** gambar sampul (thumbnail): dunia yang sama, diatur di sampul.tsx, dirender oleh scripts/sampul.mjs */
export const Sampul: React.FC = () => {
  const kit = useKit(); if (!kit) return null; const S = SAMPUL[VARIAN()];
  return <AbsoluteFill style={{ background: "#1d1420" }}><ShotView id={0} kit={kit} alpha={1} /><S.Teks /></AbsoluteFill>;
};
