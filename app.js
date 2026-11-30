import { resolveRelease } from "./src/overrides.js";
import { formatBytes, formatDuration, timeLeft } from "./src/time.js";

const MONTHS = ["Janoary", "Febroary", "Martsa", "Aprily", "Mey", "Jona", "Jolay", "Aogositra", "Septambra", "Oktobra", "Novambra", "Desambra"];
const TIME_ZONE = "Indian/Antananarivo";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ICON_DOWNLOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/></svg>';
const ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

async function loadJson(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`${path}: HTTP ${response.status}`);
  }
  return response.json();
}

function formatReleaseDate(iso) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE, day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(iso)).map(({ type, value }) => [type, value]),
  );
  return `${parts.day} ${MONTHS[Number(parts.month) - 1]} ${parts.year} · ${parts.hour}:${parts.minute} (ora Madagasikara)`;
}

function trackCount(file, title) {
  window.goatcounter?.count?.({ path: `download/${file}`, title, event: true });
}

function renderTracks(album, release, released) {
  const list = document.getElementById("track-list");
  list.replaceChildren(...album.tracks.map((track, index) => {
    const asset = release?.tracks[index];
    const item = document.createElement("li");
    item.className = "track";
    item.style.setProperty("--i", index);

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = index + 1;

    const info = document.createElement("span");
    const title = document.createElement("span");
    title.className = "track-title";
    title.textContent = track.title;
    info.append(title);
    if (asset) {
      const meta = document.createElement("span");
      meta.className = "track-meta";
      meta.textContent = `${formatDuration(asset.seconds)} · ${formatBytes(asset.bytes)}`;
      info.append(meta);
    }

    let action;
    if (released && asset) {
      action = document.createElement("a");
      action.href = `${album.downloadBaseUrl}/${asset.file}`;
      action.setAttribute("aria-label", `Halaivo : ${track.title}`);
      action.innerHTML = ICON_DOWNLOAD;
      action.addEventListener("click", () => trackCount(asset.file, track.title));
    } else {
      action = document.createElement("span");
      action.classList.add("locked");
      action.setAttribute("aria-label", "Mbola tsy azo halaina");
      action.innerHTML = ICON_LOCK;
    }
    action.classList.add("track-action");

    item.append(number, info, action);
    return item;
  }));
}

function showLive(album, release) {
  document.getElementById("soon").hidden = true;
  const live = document.getElementById("live");
  const zipLink = document.getElementById("zip-link");
  if (release) {
    zipLink.href = `${album.downloadBaseUrl}/${release.zip.file}`;
    document.getElementById("zip-meta").textContent = `ZIP · ${formatBytes(release.zip.bytes)}`;
    zipLink.addEventListener("click", () => trackCount(release.zip.file, "Album ZIP"));
  }
  live.hidden = false;
  renderTracks(album, release, true);
}

function startCountdown(target, onDone) {
  const cells = Object.fromEntries(
    [...document.querySelectorAll("[data-unit]")].map((cell) => [cell.dataset.unit, cell]),
  );

  function update() {
    const left = timeLeft(target, Date.now());
    for (const [unit, cell] of Object.entries(cells)) {
      const text = String(left[unit]).padStart(2, "0");
      if (cell.textContent !== text) {
        cell.textContent = text;
        if (!reducedMotion) {
          cell.classList.remove("tick");
          void cell.offsetWidth; // restart the CSS animation
          cell.classList.add("tick");
        }
      }
    }
    if (left.total === 0) {
      onDone();
      return;
    }
    // Align ticks on the next full second.
    setTimeout(update, 1000 - (Date.now() % 1000) + 20);
  }
  update();
}

/* ---------- Animated night sky ---------- */

function startSky() {
  const canvas = document.getElementById("sky");
  const context = canvas.getContext("2d");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let sparks = [];
  let shootingStar = null;
  let nextShootingAt = performance.now() + 3000;
  let frame = 0;

  function resize() {
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    const count = Math.min(160, Math.round((window.innerWidth * window.innerHeight) / 5000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: (Math.random() * 1.3 + 0.3) * ratio,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 1.5 + 0.5,
    }));
    // Resizing clears the canvas: redraw the static sky when there is no animation loop.
    if (reducedMotion) drawStars(0);
  }

  function drawStars(time) {
    for (const star of stars) {
      const alpha = reducedMotion ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(time / 1000 * star.speed + star.phase));
      context.globalAlpha = alpha;
      context.fillStyle = "#fbf3dc";
      context.beginPath();
      context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawShootingStar(time) {
    if (!shootingStar && time > nextShootingAt) {
      shootingStar = {
        x: Math.random() * canvas.width * 0.7,
        y: Math.random() * canvas.height * 0.3,
        vx: 9 * ratio,
        vy: 4 * ratio,
        life: 1,
      };
      nextShootingAt = time + 5000 + Math.random() * 6000;
    }
    if (!shootingStar) return;
    const { x, y, vx, vy, life } = shootingStar;
    const gradient = context.createLinearGradient(x, y, x - vx * 12, y - vy * 12);
    gradient.addColorStop(0, "rgba(245, 199, 102, 0.9)");
    gradient.addColorStop(1, "rgba(245, 199, 102, 0)");
    context.globalAlpha = life;
    context.strokeStyle = gradient;
    context.lineWidth = 2 * ratio;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - vx * 12, y - vy * 12);
    context.stroke();
    shootingStar.x += vx;
    shootingStar.y += vy;
    shootingStar.life -= 0.015;
    if (shootingStar.life <= 0) shootingStar = null;
  }

  function drawSparks() {
    sparks = sparks.filter((spark) => spark.life > 0);
    for (const spark of sparks) {
      context.globalAlpha = spark.life;
      context.fillStyle = spark.color;
      context.beginPath();
      context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
      context.fill();
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += 0.06 * ratio;
      spark.life -= 0.012;
    }
  }

  function loop(time) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawStars(time);
    drawShootingStar(time);
    drawSparks();
    context.globalAlpha = 1;
    frame = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  if (reducedMotion) {
    return { celebrate() {} };
  }
  frame = requestAnimationFrame(loop);
  // Save battery: no animation while the tab is hidden.
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(frame);
    if (!document.hidden) frame = requestAnimationFrame(loop);
  });

  return {
    // Golden burst for the release moment.
    celebrate() {
      const colors = ["#f5c766", "#fbf3dc", "#d99a2b"];
      for (let i = 0; i < 140; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 6 + 2) * ratio;
        sparks.push({
          x: canvas.width / 2,
          y: canvas.height * 0.35,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2 * ratio,
          size: (Math.random() * 2 + 1) * ratio,
          life: 1,
          color: colors[i % colors.length],
        });
      }
    },
  };
}

/* ---------- Sharing & analytics ---------- */

function setupShare(album) {
  const button = document.getElementById("share");
  const url = `${window.location.origin}${window.location.pathname}`;
  button.addEventListener("click", async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${album.title} · ${album.artist}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      button.textContent = "Voadika ny rohy!";
    } catch {
      // Share sheet dismissed by the user: nothing to do.
    }
  });
}

function loadGoatCounter(code) {
  if (!code) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  document.head.append(script);
}

async function main() {
  const sky = startSky();
  const [config, release] = await Promise.all([
    loadJson("album.json"),
    loadJson("release.json").catch(() => null),
  ]);

  const { releaseAt, downloadBaseUrl } = resolveRelease(window.location.search, config);
  const album = { ...config, downloadBaseUrl };

  document.getElementById("title").textContent = album.title;
  document.getElementById("artist").textContent = album.artist;
  document.getElementById("release-date").textContent = formatReleaseDate(releaseAt);
  if (album.fallbackUrl) {
    document.getElementById("fallback-link").href = album.fallbackUrl;
    document.getElementById("fallback").hidden = false;
  }
  setupShare(album);
  loadGoatCounter(album.goatcounter);

  const target = releaseAt;
  if (Date.now() >= target) {
    showLive(album, release);
    return;
  }
  renderTracks(album, release, false);
  startCountdown(target, () => {
    showLive(album, release);
    sky.celebrate();
  });
}

main().catch((error) => console.error(error));
