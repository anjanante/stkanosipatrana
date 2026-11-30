import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBytes, formatDuration, timeLeft } from "../src/time.js";

const release = Date.parse("2026-12-24T18:00:00+03:00");

test("timeLeft splits the remaining time", () => {
  const now = release - ((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000 + 999);
  assert.deepEqual(timeLeft(release, now), {
    total: release - now, days: 2, hours: 3, minutes: 4, seconds: 5,
  });
});

test("timeLeft is zero at and after the release", () => {
  assert.equal(timeLeft(release, release).total, 0);
  assert.deepEqual(timeLeft(release, release + 5000), {
    total: 0, days: 0, hours: 0, minutes: 0, seconds: 0,
  });
});

test("release time is 15:00 UTC", () => {
  assert.equal(new Date(release).toISOString(), "2026-12-24T15:00:00.000Z");
});

test("formatBytes uses megabytes with a French decimal comma", () => {
  assert.equal(formatBytes(8_697_738), "8,7 Mo");
  assert.equal(formatBytes(155_767_537), "156 Mo");
});

test("formatDuration renders minutes and seconds", () => {
  assert.equal(formatDuration(201.408), "3:21");
  assert.equal(formatDuration(59.6), "1:00");
});
