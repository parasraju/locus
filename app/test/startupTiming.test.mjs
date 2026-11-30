import assert from "node:assert/strict";
import test from "node:test";
import { formatFirstNoteTiming, formatVaultOpenTiming } from "../electron/startupTiming.js";

test("vault open timing line names each span and the file count", () => {
  const line = formatVaultOpenTiming({
    windowMs: 12.34,
    settingsMs: 0.2,
    walkVaultMs: 80,
    watcherMs: 3,
    vaultOpenMs: 96.5,
    fileCount: 400,
  });

  assert.equal(
    line,
    "[locus] startup window=12.3ms settings=0.2ms walkVault=80.0ms watcher=3.0ms vaultOpen=96.5ms files=400",
  );

  const empty = formatVaultOpenTiming({
    windowMs: 1,
    settingsMs: 0,
    walkVaultMs: 2,
    watcherMs: 0,
    vaultOpenMs: 4,
    fileCount: 0,
  });

  assert.equal(
    empty,
    "[locus] startup window=1.0ms settings=0.0ms walkVault=2.0ms watcher=0.0ms vaultOpen=4.0ms files=0",
  );
});

test("first note timing line names the renderer span", () => {
  assert.equal(formatFirstNoteTiming(18.24), "[locus] startup firstNote=18.2ms");
});
