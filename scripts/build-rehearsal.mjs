// Builds fake release assets (3-second tones) with the real file names from release.json,
// so a rehearsal release can be published without exposing the album.
// Usage: node scripts/build-rehearsal.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "dist", "rehearsal");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: ["ignore", "inherit", "inherit"], ...options });
  if (result.status !== 0) {
    console.error(`Error: ${command} failed (exit ${result.status ?? result.error})`);
    process.exit(1);
  }
}

const manifest = JSON.parse(readFileSync(join(root, "release.json"), "utf8"));
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const files = manifest.tracks.map(({ file }) => file);
files.forEach((file, index) => {
  run("ffmpeg", [
    "-v", "error", "-y",
    "-f", "lavfi", "-i", `sine=frequency=${330 + index * 20}:duration=3`,
    "-c:a", "libmp3lame", "-b:a", "64k",
    "-metadata", `title=Rehearsal ${index + 1}`,
    join(outDir, file),
  ]);
});
run("zip", ["-0", "-q", manifest.zip.file, ...files], { cwd: outDir });

console.log(`Rehearsal assets (${files.length} tones + ZIP) ready in ${outDir}`);
