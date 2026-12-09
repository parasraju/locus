import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { vaultErrorMessage, vaultFailureKind } from "../src/lib/vaultError.ts";

const require = createRequire(import.meta.url);
const main = require("../electron/vaultError.cjs") as {
  vaultErrorMessage: (error: unknown) => string;
  vaultFailureKind: (error: unknown) => string;
};

function coded(message: string, code: string): Error {
  return Object.assign(new Error(message), { code });
}

const cases = [
  coded("ENOENT: no such file or directory, stat '/vault'", "ENOENT"),
  new Error("Not a folder"),
  coded("EACCES: permission denied, scandir '/vault'", "EACCES"),
  coded("EPERM: operation not permitted", "EPERM"),
  new Error("A folder with that name already exists"),
];

test("vault open errors use plain language and hide raw errno text", () => {
  const missing = vaultErrorMessage(cases[0]);
  assert.equal(missing, "The folder is missing or was moved.");
  assert.equal(vaultFailureKind(cases[0]), "missing");
  assert.equal(missing.includes("ENOENT"), false);

  const file = vaultErrorMessage(cases[1]);
  assert.equal(file, "The path is a file, not a folder. Choose a folder.");
  assert.equal(file.includes("ENOTDIR"), false);

  assert.equal(vaultErrorMessage(cases[2]), "Locus could not read that folder.");
  assert.equal(vaultFailureKind(cases[2]), "permission");
  assert.equal(vaultErrorMessage(cases[3]), "Locus could not read that folder.");
  assert.equal(vaultErrorMessage(cases[4]), "A folder with that name already exists");
  assert.equal(vaultErrorMessage(new Error(missing)), missing);
});

test("the main process uses the same vault error wording", () => {
  for (const error of cases) {
    assert.equal(main.vaultErrorMessage(error), vaultErrorMessage(error));
    assert.equal(main.vaultFailureKind(error), vaultFailureKind(error));
  }
});
