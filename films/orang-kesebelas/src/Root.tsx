// RobMotion — daftar komposisi. Setiap film didaftarkan dua kali:
// Preview 540×960 @30 (untuk persetujuan) dan Final 1080×1920 @30 (VO digabung oleh render-final).
import React from "react";
import { Composition } from "remotion";
import { Demo } from "./films/demo/film.tsx";
import { AvatarTest } from "./films/avatartest/film.tsx";
import { Roster } from "./films/roster/film.tsx";
import { Storyboard } from "./films/kesebelas/storyboard.tsx";
import { OrangKesebelas } from "./films/kesebelas/film.tsx";
import { OrangKesebelas2 } from "./films/kesebelas2/film.tsx";
import type { FilmProps } from "./engine/Film.tsx";

const PREVIEW = { width: 540, height: 960, fps: 30 };
const FINAL = { width: 1080, height: 1920, fps: 30 };

type Entry = { id: string; film: { Film: React.FC<FilmProps>; seconds: number } };

// Tambahkan filmmu di sini, mis. { id: "Konstantinopel", film: Konstantinopel }
// (import dari "./films/konstantinopel/film.ts" setelah VO-nya ada di public/audio/).
const FILMS: Entry[] = [{ id: "OrangKesebelas", film: OrangKesebelas }, { id: "OrangKesebelas2", film: OrangKesebelas2 }, { id: "Storyboard", film: Storyboard }, { id: "Demo", film: Demo }, { id: "AvatarTest", film: AvatarTest }];

export const RemotionRoot: React.FC = () => (
  <>
    {FILMS.map(({ id, film }) => (
      <React.Fragment key={id}>
        <Composition id={`${id}Preview`} component={film.Film} durationInFrames={Math.ceil(film.seconds * PREVIEW.fps)} {...PREVIEW} defaultProps={{ withVo: true, startAt: 0 }} />
        <Composition id={`${id}Final`} component={film.Film} durationInFrames={Math.ceil(film.seconds * FINAL.fps)} {...FINAL} defaultProps={{ withVo: false, startAt: 0 }} />
      </React.Fragment>
    ))}
    {/* uji jajaran pemeran dalam format lebar (npm run avatar-sheet memakai versi 9:16) */}
    <Composition id="AvatarTestWide" component={AvatarTest.Film} durationInFrames={Math.ceil(AvatarTest.seconds * 30)} width={1920} height={1080} fps={30} defaultProps={{ withVo: false, startAt: 0 }} />
    {/* jajaran semua preset bernama, satu per detik (node scripts/stills.mjs RosterTile 0.5,1.5,... out/roster) */}
    <Composition id="RosterTile" component={Roster.Film} durationInFrames={Math.ceil(Roster.seconds * 30)} width={600} height={780} fps={30} defaultProps={{ withVo: false, startAt: 0 }} />
  </>
);
