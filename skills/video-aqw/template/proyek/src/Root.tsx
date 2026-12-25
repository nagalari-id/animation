// Film dan gambar sampulnya: src/film/.
import React from "react";
import { Composition } from "remotion";
import { FilmShort, Sampul, FILM_FRAMES, FILM_W, FILM_H } from "./film/Film";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={FilmShort} durationInFrames={FILM_FRAMES} fps={30} width={FILM_W} height={FILM_H} />
    <Composition id="Sampul" component={Sampul} durationInFrames={1} fps={30} width={FILM_W} height={FILM_H} />
  </>
);
