import assert from "node:assert/strict";
import test from "node:test";
import { modName, modPlatform, shortcutLabel } from "../src/lib/modKey.ts";

test("shortcuts say Cmd on macOS and Ctrl on Windows and Linux", () => {
  assert.equal(modName(modPlatform("MacIntel")), "Cmd");
  assert.equal(modName(modPlatform("MacArm")), "Cmd");
  assert.equal(shortcutLabel("Mod+B", "mac"), "Cmd+B");
  assert.equal(modName(modPlatform("Win32")), "Ctrl");
  assert.equal(modName(modPlatform("Linux x86_64")), "Ctrl");
  assert.equal(shortcutLabel("Mod+Shift+F", "other"), "Ctrl+Shift+F");
});
