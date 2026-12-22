import React from "react";
import { createFilm } from "../../engine/Film.tsx";
import { makeCaptions } from "../../engine/captions.ts";
import raw from "./lines.json";
import { flash, FOTO, SHOTS } from "./shots.tsx";

const CAPTIONS = makeCaptions({ words: raw.lines.flatMap((l) => l.words) }, {}, (w) => w.toUpperCase());

/** Bingkai galeri HP di atas foto yang sedang diperiksa, dengan tanda perbesaran. */
const Galeri: React.FC<{ T: number }> = ({ T }) => {
  const f = FOTO.find((x) => T >= x.a && T < x.b);
  if (!f) return null;
  const zoom = f.z !== "1x";
  return (
    <>
      <div style={{ position: "absolute", inset: 0, border: "26px solid #ffffff", borderRadius: 60, boxShadow: "0 0 0 60px #ffffff" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
        <span style={{ fontFamily: "RobCaption", fontWeight: 800, fontSize: 64, color: "#fff", background: zoom ? "#e3222b" : "rgba(20,20,26,0.75)", padding: "14px 40px", borderRadius: 60 }}>ZOOM {f.z}</span>
      </div>
    </>
  );
};
export const OrangKesebelas = createFilm({ shots: SHOTS, captions: CAPTIONS, vo: "audio/vo.wav", offset: 0, voLen: raw.duration, tail: 0, flash, fadeIn: 0, fadeOut: 0, overlay: (T) => <Galeri T={T} /> });
