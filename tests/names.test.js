import { test } from "node:test";
import assert from "node:assert/strict";
import { toAscii, trackFileName, zipFileName } from "../src/names.js";

test("toAscii strips diacritics", () => {
  assert.equal(toAscii("Jesôsy ô"), "Jesosy o");
});

test("trackFileName pads the number and has no spaces nor accents", () => {
  assert.equal(trackFileName(7, "Jesôsy ô"), "07-Jesosy-o.mp3");
  assert.equal(trackFileName(12, "Ilay teraka ho Mpanjaka"), "12-Ilay-teraka-ho-Mpanjaka.mp3");
});

test("trackFileName collapses punctuation and trims dashes", () => {
  assert.equal(trackFileName(1, "  Haleloia! (Live) "), "01-Haleloia-Live.mp3");
  assert.equal(trackFileName(4, "A/B: C?"), "04-A-B-C.mp3");
});

test("zipFileName combines artist and album", () => {
  assert.equal(zipFileName("STK Anosipatrana", "Ho avy ny Tompo"), "STK-Anosipatrana-Ho-avy-ny-Tompo.zip");
});
