// Pure helpers used by the page (kept DOM-free so they can be unit tested).

export function timeLeft(targetMs, nowMs) {
  const total = Math.max(0, targetMs - nowMs);
  const seconds = Math.floor(total / 1000);
  return {
    total,
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function formatBytes(bytes) {
  const megabytes = bytes / 1e6;
  const value = megabytes >= 100 ? String(Math.round(megabytes)) : megabytes.toFixed(1).replace(".", ",");
  return `${value} Mo`;
}

export function formatDuration(totalSeconds) {
  const seconds = Math.round(totalSeconds);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
