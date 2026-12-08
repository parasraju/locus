"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const appRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(appRoot, "..");

test("dist:mac builds a DMG and leaves the Windows dist script and release workflow alone", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(appRoot, "package.json"), "utf8"));
  const release = fs.readFileSync(path.join(repoRoot, ".github/workflows/release.yml"), "utf8");
  assert.equal(pkg.version, "0.2.0");
  assert.equal(pkg.productName, "Locus");
  assert.match(pkg.scripts.dist, /electron-builder --win --publish never/);
  assert.match(pkg.scripts["dist:mac"], /electron-builder --mac dmg --publish never/);
  assert.deepEqual(pkg.build.mac.target, ["dmg"]);
  assert.equal(pkg.build.mac.identity, null);
  assert.equal(pkg.build.dmg.artifactName, "${productName}-${version}.${ext}");
  assert.match(release, /windows-latest/);
  assert.match(release, /npm run dist/);
  assert.doesNotMatch(release, /dist:mac/);
  assert.doesNotMatch(release, /macos-latest/);
});
