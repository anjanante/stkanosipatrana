import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveRelease } from "../src/overrides.js";

const album = {
  releaseAt: "2026-12-24T18:00:00+03:00",
  downloadBaseUrl: "https://github.com/anjanante/stkanosipatrana/releases/download/v1",
};

test("defaults come from album.json", () => {
  assert.deepEqual(resolveRelease("", album), {
    releaseAt: Date.parse(album.releaseAt),
    downloadBaseUrl: album.downloadBaseUrl,
  });
});

test("release_at overrides the unlock time", () => {
  const { releaseAt } = resolveRelease("?release_at=2026-12-01T19:05:00%2B03:00", album);
  assert.equal(releaseAt, Date.parse("2026-12-01T16:05:00Z"));
});

test("release_at accepts an unencoded plus sign", () => {
  const { releaseAt } = resolveRelease("?release_at=2026-12-01T19:05:00+03:00", album);
  assert.equal(releaseAt, Date.parse("2026-12-01T16:05:00Z"));
});

test("an invalid release_at is ignored", () => {
  assert.equal(resolveRelease("?release_at=soon", album).releaseAt, Date.parse(album.releaseAt));
});

test("tag swaps the release in the download URL", () => {
  assert.equal(
    resolveRelease("?tag=rehearsal", album).downloadBaseUrl,
    "https://github.com/anjanante/stkanosipatrana/releases/download/rehearsal",
  );
});

test("tag is URL-encoded and blank tags are ignored", () => {
  assert.match(resolveRelease("?tag=a/b", album).downloadBaseUrl, /\/download\/a%2Fb$/);
  assert.equal(resolveRelease("?tag=%20", album).downloadBaseUrl, album.downloadBaseUrl);
});
