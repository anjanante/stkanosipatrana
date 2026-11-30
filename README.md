# stk-album-2026

Static landing page targeted by the album poster QR code: countdown until the release date, then free MP3 downloads (per track or full ZIP).

- Hosting: GitHub Pages (`album.stkanosipatrana.com`)
- Audio files: GitHub release assets, never committed
- Functional framing (French): [docs/cadrage.md](docs/cadrage.md)

## Album configuration

`album.json` is the single source for the album title, artist, release date, cover and track order.

## Build release assets

Requires Node 20+ and ffmpeg.

```bash
npm run build:release -- <source-mp3-dir>
```

Writes the release assets to `dist/release/`: one tagged MP3 per track (title, artist, album, track number, year, embedded cover) and the full-album ZIP. Source files are never modified.

## Tests

```bash
npm test
```
