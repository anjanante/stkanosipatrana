// Builds tagged MP3 copies and the full-album ZIP into dist/, ready to upload as release assets.
// Usage: node scripts/build-release.mjs <source-mp3-dir>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { trackFileName, zipFileName } from "../src/names.js";

const MAX_TRACKS = 20;
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: ["ignore", "inherit", "inherit"], ...options });
  if (result.status !== 0) {
    fail(`${command} failed (exit ${result.status ?? result.error})`);
  }
}

const sourceDir = process.argv[2];
if (!sourceDir) {
  fail("missing source directory. Usage: node scripts/build-release.mjs <source-mp3-dir>");
}

const album = JSON.parse(readFileSync(join(root, "album.json"), "utf8"));
const cover = join(root, album.cover);
const { tracks } = album;

if (!tracks?.length || tracks.length > MAX_TRACKS) {
  fail(`album.json must list between 1 and ${MAX_TRACKS} tracks`);
}
if (!existsSync(cover)) {
  fail(`cover not found: ${album.cover}`);
}
const missing = tracks.filter((track) => !track.title?.trim() || !existsSync(join(sourceDir, track.source)));
if (missing.length) {
  fail(`missing title or source file for: ${missing.map((track) => track.source).join(", ")}`);
}

const dist = join(root, "dist");
const releaseDir = join(dist, "release");
rmSync(dist, { recursive: true, force: true });
mkdirSync(releaseDir, { recursive: true });

const total = tracks.length;
const fileNames = tracks.map((track, index) => trackFileName(index + 1, track.title));
tracks.forEach((track, index) => {
  const number = index + 1;

  // Audio is stream-copied (no re-encoding); previous tags are dropped and replaced.
  run("ffmpeg", [
    "-v", "error", "-y",
    "-i", join(sourceDir, track.source),
    "-i", cover,
    "-map", "0:a:0", "-map", "1:0",
    "-map_metadata", "-1",
    "-c", "copy",
    "-id3v2_version", "3", "-write_id3v1", "1",
    "-metadata", `title=${track.title}`,
    "-metadata", `artist=${album.artist}`,
    "-metadata", `album_artist=${album.artist}`,
    "-metadata", `album=${album.title}`,
    "-metadata", `track=${number}/${total}`,
    "-metadata", `date=${album.year}`,
    "-metadata:s:v", "title=Album cover",
    "-metadata:s:v", "comment=Cover (front)",
    "-disposition:v:0", "attached_pic",
    join(releaseDir, fileNames[index]),
  ]);

  console.log(`${String(number).padStart(2, "0")}/${total}  ${track.title}`);
});

// MP3 does not compress further: store only (-0) for faster extraction on phones.
const zipName = zipFileName(album.artist, album.title);
run("zip", ["-0", "-q", zipName, ...fileNames], { cwd: releaseDir });
console.log(`ZIP  ${zipName}`);

// Manifest read by the web page: exact file names, sizes and durations of what was built.
function durationOf(file) {
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  return Math.round(Number(result.stdout) * 10) / 10;
}
const manifest = {
  zip: { file: zipName, bytes: statSync(join(releaseDir, zipName)).size },
  tracks: fileNames.map((file) => ({
    file,
    bytes: statSync(join(releaseDir, file)).size,
    seconds: durationOf(join(releaseDir, file)),
  })),
};
writeFileSync(join(root, "release.json"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`Release assets ready in ${releaseDir} (manifest: release.json)`);
