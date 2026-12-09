import assert from "node:assert/strict";
import test from "node:test";
import { countMarkdownReads, parseStartup } from "../scripts/bench-10k.mjs";

test("the body-read counter counts markdown opens by the main process once", () => {
  const trace = [
    '10 openat(AT_FDCWD, "/vault/a file.md", O_RDONLY|O_CLOEXEC) = 3',
    '10 openat(AT_FDCWD, "/vault/a file.md", O_RDONLY|O_CLOEXEC) = 4',
    '11 openat(AT_FDCWD, "/vault/b.md", O_RDONLY|O_CLOEXEC) = 3',
    '10 openat(AT_FDCWD, "/vault/notes.txt", O_RDONLY|O_CLOEXEC) = 5',
    '10 openat(AT_FDCWD, "/vault/missing.md", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)',
    '10 openat(AT_FDCWD, "/vault", O_RDONLY|O_DIRECTORY) = 6',
    '10 openat(AT_FDCWD, "/other/c.md", O_RDONLY|O_CLOEXEC) = 7',
  ].join("\n");

  assert.equal(countMarkdownReads(trace, "/vault", [10]), 1);
});

test("a startup log line yields vaultOpen and walkVault", () => {
  const timing = parseStartup(
    "noise\n[locus] startup window=12.3ms settings=0.2ms walkVault=80.0ms watcher=3.0ms vaultOpen=96.5ms files=10000\n",
  );
  assert.equal(timing.vaultOpenMs, 96.5);
  assert.equal(timing.walkVaultMs, 80);
  assert.equal(timing.files, 10000);
});
