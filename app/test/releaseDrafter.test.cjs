"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.resolve(__dirname, "..", "..");

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), "utf8").replaceAll("\r\n", "\n");
}

test("release drafter updates one draft and does not publish or replace the Windows release", () => {
  const drafter = read(".github/workflows/release-drafter.yml");
  const config = read(".github/release-drafter.yml");
  const release = read(".github/workflows/release.yml");
  const ci = read(".github/workflows/ci.yml");

  assert.match(drafter, /branches:\n\s+- main/);
  assert.match(drafter, /release-drafter\/release-drafter@v6/);
  assert.equal(drafter.includes("softprops/action-gh-release"), false);
  assert.equal(drafter.includes("gh release create"), false);
  assert.equal(/publish:\s*true/.test(drafter), false);
  assert.equal(drafter.includes("files:"), false);

  assert.match(config, /title: Added/);
  assert.match(config, /title: Changed/);
  assert.match(config, /title: Fixed/);
  assert.match(config, /- enhancement/);
  assert.match(config, /- changed/);
  assert.match(config, /- bug/);

  assert.match(release, /windows-latest/);
  assert.match(release, /softprops\/action-gh-release@v2/);
  assert.equal(release.includes("release-drafter"), false);
  assert.match(ci, /npm run typecheck/);
  assert.equal(ci.includes("release-drafter"), false);
});
