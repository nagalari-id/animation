// Bundel proyek sekali untuk pekerja render:  node scripts/buat_bundel.mjs tmp/<nama bundel>
import { bundle } from "@remotion/bundler"; import path from "node:path";
console.log(await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), outDir: path.resolve(process.argv[2]) }));
