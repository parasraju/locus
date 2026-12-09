import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { changelogSection, shouldShowWhatsNew } from "../src/lib/whatsNew.ts";
import { readFirstText } from "../electron/changelog.cjs";

test("what's new shows once for a new version and stays dismissed", () => {
  assert.equal(shouldShowWhatsNew("0.1.0", "0.2.0"), true);
  assert.equal(shouldShowWhatsNew("", "0.2.0"), true);
  assert.equal(shouldShowWhatsNew("0.2.0", "0.2.0"), false);
});

test("the panel body is the local changelog section for that version", () => {
  const changelog = fs.readFileSync(new URL("../../CHANGELOG.md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  const section = changelogSection(changelog, "0.2.0");
  assert.ok(section);
  assert.match(section, /## \[0\.2\.0\]/);
  assert.match(section, /4px spacing grid/);
  assert.doesNotMatch(section, /## \[0\.1\.0\]/);
  assert.equal(changelogSection(changelog, "9.9.9"), null);
  assert.equal(changelog.includes("https://github.com"), true);
  assert.equal(section?.includes("fetch("), false);
});

test("the changelog is read from a local file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "locus-changelog-"));
  const file = path.join(dir, "CHANGELOG.md");
  fs.writeFileSync(file, "## [0.2.0]\n\nLocal only.\n", "utf8");
  assert.equal(readFirstText([path.join(dir, "missing.md"), file]).includes("Local only."), true);
  assert.equal(readFirstText([path.join(dir, "missing.md")]), "");
});
