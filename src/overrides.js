// URL parameters used for previews and rehearsals. They are harmless in production:
// unlocking the page early only exposes links to a release that is still a draft.
//   ?release_at=<ISO date>  unlock time instead of album.releaseAt
//   ?tag=<release tag>      download from another release (e.g. a rehearsal)

export function resolveRelease(search, album) {
  const params = new URLSearchParams(search);

  // An unencoded "+03:00" arrives as " 03:00": restore the plus sign.
  const releaseAtParam = params.get("release_at")?.replace(" ", "+") ?? "";
  const overriddenAt = Date.parse(releaseAtParam);
  const releaseAt = Number.isNaN(overriddenAt) ? Date.parse(album.releaseAt) : overriddenAt;

  const tag = params.get("tag")?.trim();
  const downloadBaseUrl = tag
    ? album.downloadBaseUrl.replace(/[^/]+$/, encodeURIComponent(tag))
    : album.downloadBaseUrl;

  return { releaseAt, downloadBaseUrl };
}
