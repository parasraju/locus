function isMilliseconds(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function monotonicNow() {
  const value = performance.now();
  if (!isMilliseconds(value)) {
    throw new Error("performance.now() did not return finite non-negative milliseconds");
  }
  return value;
}

export function elapsedMs(start) {
  const value = performance.now() - start;
  if (!isMilliseconds(value)) {
    throw new Error("elapsed time is not finite non-negative milliseconds");
  }
  return value;
}

function formatMs(value) {
  return value.toFixed(1);
}

export function formatVaultOpenTiming(timing) {
  return (
    `[locus] startup window=${formatMs(timing.windowMs)}ms` +
    ` settings=${formatMs(timing.settingsMs)}ms` +
    ` walkVault=${formatMs(timing.walkVaultMs)}ms` +
    ` watcher=${formatMs(timing.watcherMs)}ms` +
    ` vaultOpen=${formatMs(timing.vaultOpenMs)}ms` +
    ` files=${timing.fileCount}`
  );
}

export function formatFirstNoteTiming(firstNoteMs) {
  return `[locus] startup firstNote=${formatMs(firstNoteMs)}ms`;
}
