import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

export function chromeCandidates(env = process.env) {
  const programFiles = env.PROGRAMFILES;
  const programFilesX86 = env["PROGRAMFILES(X86)"];
  const localAppData = env.LOCALAPPDATA;
  return [
    env.CHROME_PATH,
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    programFiles && path.join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
    programFilesX86 && path.join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
    localAppData && path.join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
  ].filter(Boolean);
}

export function chromePath(env = process.env) {
  if (env.LOCUS_CHROME === "missing") throw new Error("Chrome is not installed");
  for (const candidate of chromeCandidates(env)) {
    if (!existsSync(candidate)) continue;
    try {
      execFileSync(candidate, ["--version"], { stdio: "ignore" });
      return candidate;
    } catch {
      /* try the next one */
    }
  }
  throw new Error("Chrome is not installed");
}

export async function withServer(server, run) {
  try {
    return await run();
  } finally {
    await closeServer(server);
  }
}

async function closeServer(server) {
  await new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (error && error.code !== "ERR_SERVER_NOT_RUNNING") reject(error);
      else resolve();
    };
    try {
      const result = server.close(finish);
      if (result && typeof result.then === "function") result.then(() => finish(), finish);
      else if (result === undefined) finish();
    } catch (error) {
      finish(error);
    }
  });
}
