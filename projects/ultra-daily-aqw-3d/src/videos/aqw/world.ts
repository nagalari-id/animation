// Dunia film: langit siang untuk kota, enam arena (sets.ts, dibangun saat pertama dipakai), cahaya kamera-relatif per arena,
// tokoh kartu, papan gambar boss/efek, kubah pelindung dan sinar drone. update(id, f, cam) murni fungsi dari id + f.
import * as THREE from "three";
import { V, Kit } from "./build";
import { cloudHD } from "./paint";
import { RIG, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, pasangGambar } from "./cast";
import { bangun, SetObj } from "./sets";
import { SprMesh, muatAset, IMG } from "./sprites";
import { FPS, SHOTS, camAt, Place3 } from "./story";

export const loadKit = async (): Promise<Kit> => { await muatAset(); pasangGambar((n) => IMG[n].image as HTMLImageElement); return {} as Kit; };

const bolaMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector3() }, a: { value: 1 }, t: { value: 0 } },
  vertexShader: "varying vec3 n, v, p; void main(){ p = position; vec4 m = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
  fragmentShader: `uniform vec3 c; uniform float a, t; varying vec3 n, v, p;
    void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), 2.2); float u = atan(p.z, p.x) * 6.0, w = p.y * 9.0; vec2 g = abs(fract(vec2(u + (mod(floor(w), 2.0)) * 0.5, w)) - 0.5);
      float L = smoothstep(0.42, 0.5, max(g.x, g.y)); float s = 0.5 + 0.5 * sin(p.y * 7.0 - t * 6.0); gl_FragColor = vec4(c * (f * 0.95 + L * 0.16 * (0.3 + s) + 0.015) * a, 1.0); }` });

export class World {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = []; private sprs: SprMesh[] = []; private bolas: THREE.Mesh[] = []; private sinars: THREE.Mesh[] = [];
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1); private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private clouds: THREE.Mesh[] = [];
  private fog = new THREE.Fog("#bccbec", 25, 420); private sets: Partial<Record<Place3, SetObj>> = {}; private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(private kit: Kit) {
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0,c1,c2,c3,c4; uniform vec4 e; varying vec3 vP; void main(){ float el = asin(clamp(normalize(vP).y,-1.0,1.0)); vec3 c = mix(c0,c1,smoothstep(0.0,e.x,el)); c = mix(c,c2,smoothstep(e.x,e.y,el)); c = mix(c,c3,smoothstep(e.y,e.z,el)); c = mix(c,c4,smoothstep(e.z,e.w,el)); gl_FragColor = vec4(c,1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), this.skyMat); this.sky.renderOrder = -2; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.root.add(this.sky, this.hemi, this.sun, this.sun.target);
  }
  private set(p: Place3) {
    let s = this.sets[p];
    if (!s) {
      s = this.sets[p] = bangun(p, this.kit); this.root.add(s.root);
      if (p === "town") for (let i = 0; i < 9; i++) { const a = Math.PI * (1.15 + 0.7 * (i / 8)), d = 420 + (i % 3) * 40, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i % 4, LOOK.day.cloud), transparent: true, depthWrite: false, fog: false })); const w = 110 + (i % 4) * 26; m.position.set(Math.cos(a) * d, 90 + (i % 4) * 46, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK); m.renderOrder = -1; s.root.add(m); this.clouds.push(m); }
    }
    for (const [k, o] of Object.entries(this.sets)) o!.root.visible = k === p;
    return s;
  }
  private shotSun(id: number, a: number, b: number, azd: number, eld: number) {
    let v = this.sunCache.get(id); if (v) return v;
    let fx = 0, fz = 0; for (let f = a; f < b; f += 4) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n; const az = THREE.MathUtils.degToRad(azd), el = THREE.MathUtils.degToRad(eld);
    v = V((fx * Math.cos(az) - fz * Math.sin(az)) * Math.cos(el), Math.sin(el), (fz * Math.cos(az) + fx * Math.sin(az)) * Math.cos(el)).normalize(); this.sunCache.set(id, v); return v;
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = RIG[s.light], c = camAt(id, f), K = LOOK.day;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), st0 = this.set(s.place);
    // cahaya
    const sunDir = this.shotSun(id, s.a, s.b, L.az, L.el), Rr = THREE.MathUtils.clamp(dist * 1.0 + 5, 9, 26), sc = this.sun.shadow.camera;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI; this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    this.sun.position.copy(focus).addScaledVector(sunDir, 160); this.sun.target.position.copy(focus);
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 330; sc.updateProjectionMatrix(); this.sun.shadow.bias = L.bias * 2; this.sun.shadow.normalBias = L.normalBias * (Rr / 6);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // langit
    const su = this.skyMat.uniforms, siang = s.place === "town"; this.sky.visible = siang; K.sky.c.forEach((h, i) => untone(h, su["c" + i].value)); const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]); this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = null; for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
    // tokoh + efek
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), fwd = V(0, 0, 0); cam.getWorldDirection(fwd);
    const hr = V(right.x, 0, right.z).normalize(), st = stage(id, t, { pos: cam.position, right: hr, fwd });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    st0.tick?.(t, st.dyn, cam);
    let ai = 0; const used: Actor[] = [];
    for (const p of st.places) {
      const k2 = p.scale ?? 1; if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * k2, p.z), 2.2))) continue;
      const a = (this.actors[ai] ??= new Actor(this.root)); ai++; const [w, h, k] = p.size ?? [300, 500, 0.5]; a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0); a.mesh.scale.set(p.mirror ? -k2 : k2, k2, k2); a.mesh.castShadow = false; used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const q = (this.fxs[fi] ??= new Fx(this.root)); fi++; q.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); q.use(!!p.soft); q.mesh.visible = true; q.mesh.position.set(p.x, p.y, p.z); q.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); q.mesh.scale.set(p.w, p.h, 1); fused.push(q);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush(); for (const a of used) a.bind(); for (const q of fused) q.bind();
    st.spr.forEach((p, i) => (this.sprs[i] ??= new SprMesh(this.root)).set(p, cam, i)); for (let i = st.spr.length; i < this.sprs.length; i++) this.sprs[i].mesh.visible = false;
    st.bola.forEach((b, i) => { const m = (this.bolas[i] ??= this.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), bolaMat()))), U = (m.material as THREE.ShaderMaterial).uniforms; m.visible = true; m.renderOrder = 8; m.position.set(b.x, b.y, b.z); m.scale.set(b.rx, b.ry, b.rx); U.c.value.set(...b.col); U.a.value = b.a; U.t.value = t; }); for (let i = st.bola.length; i < this.bolas.length; i++) this.bolas[i].visible = false;
    st.sinar.forEach((b, i) => { const m = (this.sinars[i] ??= this.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), new THREE.MeshBasicMaterial({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })))), A = V(...b.a), B = V(...b.b), L2 = A.distanceTo(B); m.visible = L2 > 0.05 && b.w > 0.005; if (!m.visible) return; (m.material as THREE.MeshBasicMaterial).color.setRGB(...b.col); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(b.w, L2, b.w); m.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); m.renderOrder = 7; }); for (let i = st.sinar.length; i < this.sinars.length; i++) this.sinars[i].visible = false;
    return focus;
  }
  private add(m: THREE.Mesh) { m.layers.set(NOINK); m.frustumCulled = false; this.root.add(m); return m; }
}
