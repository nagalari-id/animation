import React from "react";
import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import { clamp, easeOut } from "../../engine/util.ts";
import raw from "./lines.json";
import { flash, FOTO, SHOTS } from "./shots.tsx";

const CAPTIONS = makeCaptions({ words: raw.lines.flatMap((l) => l.words) }, {}, (w) => w.toUpperCase());

/** Nama di atas subtitle: satu giliran bicara = satu label, warnanya mengikuti tokoh. */
const WARNA: Record<string, string> = { godok: "#d3202a", yaya: "#a8683a", zeke: "#1f6fb0", mon: "#8b4fc4", pisang: "#15191d" };
const KENALAN = raw.lines.find((l) => l.id === "pisang")!.s; // sebelum memperkenalkan diri, namanya masih rahasia
const GILIRAN = raw.lines.filter((l) => l.words.length).reduce<{ n: string; w: string; s: number; e: number }[]>((r, l) => {
  const n = l.spk === "pisang" && l.s < KENALAN ? "???" : l.spk.toUpperCase(), p = r[r.length - 1], e = l.words[l.words.length - 1].e;
  if (p && p.n === n && l.s - p.e < 0.75) p.e = e;
  else r.push({ n, w: WARNA[l.spk], s: l.words[0].s, e });
  return r;
}, []);
const Nama: React.FC<{ T: number }> = ({ T }) => {
  const i = GILIRAN.findIndex((x) => T >= x.s && T < x.e + 0.35);
  if (i < 0) return null;
  const g = GILIRAN[i + 1] && T >= GILIRAN[i + 1].s ? GILIRAN[i + 1] : GILIRAN[i], k = easeOut(clamp((T - g.s) / 0.14));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center", opacity: 0.3 + 0.7 * k, transform: `translateY(${(1 - k) * 16}px)` }}>
      <span style={{ display: "inline-block", fontFamily: "RobCaption", fontWeight: 800, fontSize: 46, lineHeight: "46px", letterSpacing: 2, color: "#fff", background: g.w, border: "5px solid #fff", borderRadius: 40, padding: "11px 32px 13px", boxShadow: "0 5px 0 rgba(0,0,0,0.35)" }}>{g.n}</span>
    </div>
  );
};

/** Bingkai galeri HP di atas foto yang sedang diperiksa, dengan tanda perbesaran. */
const Galeri: React.FC<{ T: number }> = ({ T }) => {
  const f = FOTO.find((x) => T >= x.a && T < x.b);
  if (!f) return null;
  const zoom = f.z !== "1x";
  return (
    <>
      <div style={{ position: "absolute", inset: 0, border: "26px solid #ffffff", borderRadius: 60, boxShadow: "0 0 0 60px #ffffff" }} />
      {f.z ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
          <span style={{ fontFamily: "RobCaption", fontWeight: 800, fontSize: 64, color: "#fff", background: zoom ? "#e3222b" : "rgba(20,20,26,0.75)", padding: "14px 40px", borderRadius: 60 }}>ZOOM {f.z}</span>
        </div>
      ) : null}
    </>
  );
};
export const OrangKesebelas2 = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo2.wav", offset: 0, voLen: raw.duration, tail: 0, flash, fadeIn: 0, fadeOut: 0, overlay: (T) => <><Galeri T={T} /><Nama T={T} /></> });
