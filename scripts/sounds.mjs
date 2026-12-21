// Renders every Hop sound to its own file in sounds/ (WAV, plus MP3 if
// ffmpeg is installed). Run with `npm run sounds`. Uses the same engine as the
// components, through an offline Web Audio implementation for Node.
import { build } from "esbuild";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { OfflineAudioContext } from "node-web-audio-api";

globalThis.OfflineAudioContext = OfflineAudioContext;
const tmp = "node_modules/.cache/hop-sound.mjs";
await build({
  entryPoints: ["src/components/ui/hop-sound.tsx"],
  bundle: true,
  format: "esm",
  platform: "node",
  external: ["react", "react/jsx-runtime"],
  jsx: "automatic",
  outfile: tmp,
  logLevel: "error",
});
const { SOUNDS, exportSound } = await import(`../${tmp}?${Date.now()}`);

const SAMPLE = { tick: 5, detent: 0.5, ratchet: 0.5, pop: 1 };
mkdirSync("sounds", { recursive: true });
let ffmpeg = true;
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  ffmpeg = false;
}

for (const { name } of SOUNDS) {
  const blob = await exportSound(name, SAMPLE[name]);
  const wav = `sounds/hop-${name}.wav`;
  writeFileSync(wav, Buffer.from(await blob.arrayBuffer()));
  if (ffmpeg) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-b:a", "160k", wav.replace(".wav", ".mp3")]);
  console.log(`✓ ${name}`);
}
rmSync(tmp, { force: true });
console.log(`\n${SOUNDS.length} sounds in sounds${ffmpeg ? " (wav + mp3)" : " (wav; install ffmpeg for mp3)"}`);
