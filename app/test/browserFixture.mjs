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
      continue;
    }
  }
  throw new Error("Chrome is not installed");
}
