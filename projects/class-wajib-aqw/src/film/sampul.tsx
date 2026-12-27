// Gambar sampul: diisi setelah film jadi (contoh lengkap: projects/ultra-darkon-aqw/src/film/sampul.tsx).
import React from "react";
import { getInputProps } from "remotion";
import type { Stage, CamInfo } from "./cast";
import type { Cam, Dof, Place3 } from "./story";
export type Sampul = { place: Place3; t: number; cam: Cam; dof: Dof; isi: (id: number, t: number, cam: CamInfo) => Stage; Teks: React.FC };
export const SAMPUL: Record<string, Sampul> = {};
export const VARIAN = () => (getInputProps() as { varian?: string }).varian ?? Object.keys(SAMPUL)[0];
