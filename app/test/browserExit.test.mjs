import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chromeCandidates, withServer } from "./browserFixture.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(dir, "..");
const browserTests = ["replacePreview.test.mjs", "searchPane.test.mjs", "smoke.test.mjs"];

test("Chrome lookup includes the Windows install paths", () => {
  const env = {
    PROGRAMFILES: "C:\\Program Files",
    "PROGRAMFILES(X86)": "C:\\Program Files (x86)",
    LOCALAPPDATA: "C:\\Users\\me\\AppData\\Local",
  };
  const candidates = chromeCandidates(env);
  assert.ok(candidates.includes(path.join(env.PROGRAMFILES, "Google", "Chrome", "Application", "chrome.exe")));
  assert.ok(candidates.includes(path.join(env["PROGRAMFILES(X86)"], "Google", "Chrome", "Application", "chrome.exe")));
  assert.ok(candidates.includes(path.join(env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe")));
});

test("withServer closes the server when the browser cannot start", async () => {
  let closed = false;
  await assert.rejects(
    withServer(
      { async close() { closed = true; } },
      async () => {
        throw new Error("Chrome is not installed");
      },
    ),
    /Chrome is not installed/,
  );
  assert.equal(closed, true);
});

function stop(child) {
  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
    return;
  }
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    child.kill("SIGKILL");
  }
}

test("browser tests exit when Chrome is missing", async () => {
  const runs = browserTests.map((name) => {
    const env = { ...process.env, LOCUS_CHROME: "missing" };
    delete env.NODE_TEST_CONTEXT;
    const child = spawn(process.execPath, ["--test", path.join(dir, name)], {
      cwd: appRoot,
      env,
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk;
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    const done = new Promise((resolve) => {
      const timer = setTimeout(() => resolve({ name, code: "hang", output }), 15000);
      child.once("exit", (code) => {
        clearTimeout(timer);
        resolve({ name, code, output });
      });
    });
    return { child, done };
  });

  const results = await Promise.all(runs.map((run) => run.done));
  for (const run of runs) {
    if (run.child.exitCode === null) stop(run.child);
  }
  for (const result of results) {
    assert.notEqual(result.code, "hang", `${result.name} kept node --test alive after Chrome was missing\n${result.output}`);
    assert.equal(result.code, 1, result.output);
    assert.match(result.output, /Chrome is not installed/);
  }
});
