"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.resolve(__dirname, "..", "..");
const pagePath = path.join(repoRoot, "site", "index.html");

test("the landing page is static, local, and every link resolves", () => {
  assert.notEqual(path.resolve(pagePath), path.resolve(repoRoot, "app", "index.html"));
  const html = fs.readFileSync(pagePath, "utf8");
  assert.match(html, /Local-first Markdown notes/);
  assert.match(html, /screenshots\/light\.png/);
  assert.match(html, /screenshots\/dark\.png/);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|google-analytics|googletagmanager|plausible|segment\.com|cdn\./i);
  assert.doesNotMatch(html, /<script/i);

  const refs = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(refs.length >= 4);
  for (const ref of refs) {
    if (ref.startsWith("#")) continue;
    if (ref.startsWith("https://")) {
      assert.match(ref, /^https:\/\/github\.com\/parasraju\/locus(\/|$)/);
      continue;
    }
    assert.equal(ref.startsWith("http:"), false);
    const file = path.resolve(path.dirname(pagePath), ref);
    assert.equal(fs.existsSync(file), true, ref);
  }
});
