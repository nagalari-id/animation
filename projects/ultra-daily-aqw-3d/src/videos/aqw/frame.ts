// Frame film. Untuk lembar cek, inputProps { daftar: [f, f, ...] } memetakan frame render ke frame film pilihan.
import { getInputProps, useCurrentFrame } from "remotion";
export const useF = () => { const f = useCurrentFrame(), d = (getInputProps() as { daftar?: number[] }).daftar; return d ? d[Math.min(f, d.length - 1)] : f; };
