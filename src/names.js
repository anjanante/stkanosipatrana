// File naming rules shared by the release build script and the web page.

export function toAscii(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function pad(number) {
  return String(number).padStart(2, "0");
}

function slug(text) {
  return toAscii(text)
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GitHub turns spaces into dots in release asset names, so files use dashes.
export function trackFileName(number, title) {
  return `${pad(number)}-${slug(title)}.mp3`;
}

export function zipFileName(artist, albumTitle) {
  return `${slug(artist)}-${slug(albumTitle)}.zip`;
}
