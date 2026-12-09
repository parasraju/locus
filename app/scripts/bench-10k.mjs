// Startup timings for the public 10,000-file corpus.
// Run from app/: node scripts/bench-10k.mjs
// Requires a production build (npm run build), xvfb, and strace.
import { spawn } from "node:child_process";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const CORPUS_URL = "https://github.com/Zettelkasten-Method/10000-markdown-files.git";
const CORPUS_COMMIT = "40c11a4bb9b96dbcf1cd3c109d32f50dbc8b61a2";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appRoot, "..");
const electron = path.join(appRoot, "node_modules", "electron", "dist", "electron");

export function countMarkdownReads(traceText, vaultRoot, mainPids) {
  const normalized = String(vaultRoot).replaceAll("\\", "/");
  const root = normalized.endsWith("/") ? normalized : `${normalized}/`;
  const mains = new Set(mainPids.map((pid) => String(pid)));
  const seen = new Set();
  for (const line of String(traceText).split("\n")) {
    const match = line.match(/^(?:\[pid\s+)?(\d+)\]?\s+openat\([^,]*,\s+"((?:\\.|[^"\\])*)"/);
    if (!match) continue;
    if (!mains.has(match[1])) continue;
    if (!line.includes("O_RDONLY") || line.includes("O_DIRECTORY")) continue;
    if (/=\s*-1(\s|$)/.test(line)) continue;
    const filePath = match[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    if (!filePath.endsWith(".md")) continue;
    if (filePath !== normalized && !filePath.startsWith(root)) continue;
    seen.add(filePath);
  }
  return seen.size;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export function parseStartup(logs) {
  const matches = [...logs.matchAll(
    /\[locus\] startup window=([\d.]+)ms settings=([\d.]+)ms walkVault=([\d.]+)ms watcher=([\d.]+)ms vaultOpen=([\d.]+)ms files=(\d+)/g,
  )];
  const last = matches.at(-1);
  if (!last) return null;
  return {
    windowMs: Number(last[1]),
    settingsMs: Number(last[2]),
    walkVaultMs: Number(last[3]),
    watcherMs: Number(last[4]),
    vaultOpenMs: Number(last[5]),
    files: Number(last[6]),
  };
}

function readRssKb(pid) {
  try {
    const text = fs.readFileSync(`/proc/${pid}/status`, "utf8");
    const match = text.match(/^VmRSS:\s+(\d+)\s+kB/m);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
}

function cmdline(pid) {
  try {
    return fs.readFileSync(`/proc/${pid}/cmdline`).toString("utf8").replaceAll("\0", " ");
  } catch {
    return "";
  }
}

function threadGroup(pid) {
  try {
    const text = fs.readFileSync(`/proc/${pid}/status`, "utf8");
    const match = text.match(/^Tgid:\s+(\d+)/m);
    return match ? Number(match[1]) : pid;
  } catch {
    return pid;
  }
}

function processIds() {
  return fs.readdirSync("/proc").filter((name) => /^\d+$/.test(name)).map(Number);
}

function mainThreadIds(userData) {
  let leader = null;
  for (const pid of processIds()) {
    const cmd = cmdline(pid);
    if (!cmd.startsWith(electron) || !cmd.includes(userData) || cmd.includes("--type=")) continue;
    if (threadGroup(pid) === pid) {
      leader = pid;
      break;
    }
  }
  if (!leader) return [];
  try {
    return fs.readdirSync(`/proc/${leader}/task`).filter((name) => /^\d+$/.test(name)).map(Number);
  } catch {
    return [leader];
  }
}

function readMemory(userData) {
  let mainKb = null;
  let rendererKb = null;
  const renderers = new Set();
  for (const pid of processIds()) {
    if (threadGroup(pid) !== pid) continue;
    const cmd = cmdline(pid);
    if (!cmd.startsWith(electron) || !cmd.includes(userData)) continue;
    const kb = readRssKb(pid);
    if (kb == null) continue;
    if (!cmd.includes("--type=")) mainKb = kb;
    if (cmd.includes("--type=renderer")) {
      renderers.add(pid);
      if (rendererKb == null || kb > rendererKb) rendererKb = kb;
    }
  }
  return { mainKb, rendererKb, rendererCount: renderers.size };
}

function cpuModel() {
  const info = fs.readFileSync("/proc/cpuinfo", "utf8");
  const match = info.match(/^model name\s*:\s*(.+)$/m);
  return match ? match[1].trim() : os.cpus()[0]?.model || "unknown";
}

function ramLine() {
  const info = fs.readFileSync("/proc/meminfo", "utf8");
  const match = info.match(/^MemTotal:\s+(\d+)\s+kB/m);
  if (!match) return "unknown";
  const gib = Number(match[1]) / 1024 / 1024;
  return `${gib.toFixed(1)} GiB (${match[1]} kB)`;
}

function diskLine() {
  try {
    const source = execFileSync("findmnt", ["-n", "-o", "SOURCE", "/"], { encoding: "utf8" }).trim();
    const row = execFileSync("lsblk", ["-ndo", "NAME,ROTA,TRAN,TYPE", source], { encoding: "utf8" })
      .trim()
      .replace(/\s+/g, " ");
    return `${row || source} (source ${source})`;
  } catch (error) {
    return `unknown (${error instanceof Error ? error.message : error})`;
  }
}

function osLine() {
  const release = fs.readFileSync("/etc/os-release", "utf8");
  const pretty = release.match(/^PRETTY_NAME="(.*)"$/m);
  return `${pretty ? pretty[1] : "Linux"} ${os.release()}`;
}

async function run(cmd, args, options = {}) {
  await new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", ...options });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`));
    });
  });
}

async function flattenMarkdown(cloneRoot, vaultRoot) {
  await fsp.rm(path.join(cloneRoot, "README.md"), { force: true });
  const stack = [cloneRoot];
  let moved = 0;
  while (stack.length) {
    const dir = stack.pop();
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === ".git") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      await fsp.rename(full, path.join(vaultRoot, entry.name));
      moved += 1;
    }
  }
  return moved;
}

async function waitForJson(url, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      /* still booting */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function killGroup(child) {
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    try {
      child.kill("SIGKILL");
    } catch {
      /* already gone */
    }
  }
}

async function openOnce({ userData, vault, port, traceFile }) {
  const launch = [
    electron,
    ".",
    `--user-data-dir=${userData}`,
    `--remote-debugging-port=${port}`,
    "--no-sandbox",
    "--disable-gpu",
  ];
  const command = traceFile
    ? ["strace", "-f", "-e", "trace=openat", "-o", traceFile, "-s", "400", "xvfb-run", "-a", ...launch]
    : ["xvfb-run", "-a", ...launch];
  const [bin, ...args] = command;
  const child = spawn(bin, args, {
    cwd: appRoot,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
  });
  let logs = "";
  child.stdout?.on("data", (chunk) => {
    logs += chunk.toString();
  });
  child.stderr?.on("data", (chunk) => {
    logs += chunk.toString();
  });
  try {
    await waitForJson(`http://127.0.0.1:${port}/json/version`, 45000);
    const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
    const page =
      browser.contexts()[0].pages().find((item) => item.url().includes("index.html")) ??
      browser.contexts()[0].pages()[0];
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.getByRole("button", { name: vault, exact: true }).click();
    await page.locator(".cm-content").waitFor({ timeout: 120000 });
    const memory = readMemory(userData);
    const mainPids = mainThreadIds(userData);
    await browser.close();
    killGroup(child);
    await new Promise((resolve) => child.once("exit", resolve));
    const timing = parseStartup(logs);
    if (!timing) throw new Error(`startup log missing\n${logs.slice(-2500)}`);
    return { timing, memory, mainPids };
  } catch (error) {
    killGroup(child);
    if (logs) error.message = `${error.message}\n${logs.slice(-2500)}`;
    throw error;
  }
}

function kibToMib(kb) {
  if (kb == null) return "missing";
  return `${(kb / 1024).toFixed(1)} MiB (${kb} kB)`;
}

async function main() {
  try {
    await fsp.access(path.join(appRoot, "dist", "index.html"));
    await fsp.access(electron);
  } catch {
    console.error("dist/index.html or Electron is missing. From app/, run npm ci and npm run build.");
    process.exit(1);
  }
  try {
    execFileSync("strace", ["-V"], { stdio: "ignore" });
  } catch {
    console.error("strace is required to count note-body reads.");
    process.exit(1);
  }

  const work = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-bench10k-"));
  const clone = path.join(work, "clone");
  const vault = path.join(work, "vault");
  const userData = path.join(work, "user-data");
  await fsp.mkdir(clone);
  await fsp.mkdir(vault);
  await fsp.mkdir(userData);

  const runs = [];
  try {
    await run("git", ["init", "-b", "main"], { cwd: clone });
    await run("git", ["remote", "add", "origin", CORPUS_URL], { cwd: clone });
    await run("git", ["fetch", "--depth", "1", "origin", CORPUS_COMMIT], { cwd: clone });
    await run("git", ["checkout", "--detach", "FETCH_HEAD"], { cwd: clone });
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: clone, encoding: "utf8" }).trim();
    if (head !== CORPUS_COMMIT) throw new Error(`corpus HEAD ${head} is not ${CORPUS_COMMIT}`);

    const markdownCount = await flattenMarkdown(clone, vault);
    if (markdownCount < 10000) throw new Error(`expected 10000 markdown files, found ${markdownCount}`);
    const readmeLeft = fs.existsSync(path.join(vault, "README.md"));
    if (readmeLeft) throw new Error("README.md is still in the vault root");

    await fsp.writeFile(
      path.join(userData, "locus-settings.json"),
      JSON.stringify({ theme: "dark", favorites: [], recentVaults: [vault] }, null, 2),
    );

    for (let i = 0; i < 5; i += 1) {
      const result = await openOnce({ userData, vault, port: 9401 + i });
      if (result.timing.files !== markdownCount) {
        throw new Error(`startup log files=${result.timing.files}, vault has ${markdownCount}`);
      }
      runs.push(result);
      console.log(
        `run ${i + 1}: vaultOpen ${result.timing.vaultOpenMs} ms, walkVault ${result.timing.walkVaultMs} ms, files ${result.timing.files}`,
      );
    }

    const traceFile = path.join(work, "openat.txt");
    const traced = await openOnce({ userData, vault, port: 9410, traceFile });
    const traceText = await fsp.readFile(traceFile, "utf8");
    const bodyReads = countMarkdownReads(traceText, vault, traced.mainPids);
    if (traced.mainPids.length === 0) throw new Error("could not find the Electron main process");
    console.log(`warm open read ${bodyReads} markdown bodies (main pids ${traced.mainPids.join(", ")})`);
    if (bodyReads >= markdownCount) {
      throw new Error(`warm open read ${bodyReads} note bodies, vault has ${markdownCount}`);
    }

    const vaultOpens = runs.map((run) => run.timing.vaultOpenMs);
    const walks = runs.map((run) => run.timing.walkVaultMs);
    const fifth = runs[4];
    const rest = fifth.timing.vaultOpenMs - fifth.timing.settingsMs - fifth.timing.walkVaultMs - fifth.timing.watcherMs;
    const firstRest = runs[0].timing.vaultOpenMs - runs[0].timing.settingsMs - runs[0].timing.walkVaultMs - runs[0].timing.watcherMs;
    const date = new Date().toISOString().slice(0, 10);
    const locusVersion = JSON.parse(fs.readFileSync(path.join(appRoot, "package.json"), "utf8")).version;
    const electronVersion = JSON.parse(
      fs.readFileSync(path.join(appRoot, "node_modules", "electron", "package.json"), "utf8"),
    ).version;
    const load = os.loadavg().map((value) => value.toFixed(2)).join(", ");

    const lines = [
      "# 10,000-file startup benchmark",
      "",
      `Run on ${date} by \`node scripts/bench-10k.mjs\` from \`app/\`. The corpus is [10000-markdown-files](https://github.com/Zettelkasten-Method/10000-markdown-files) at \`${CORPUS_COMMIT}\`. The script deletes \`README.md\` and moves every Markdown file to the vault root. This run vaulted ${markdownCount} files.`,
      "",
      "## Machine",
      "",
      `- CPU: ${cpuModel()} (${os.cpus().length} cores)`,
      `- RAM: ${ramLine()}`,
      `- Disk: ${diskLine()}`,
      `- OS: ${osLine()}`,
      `- Locus: ${locusVersion}`,
      `- Electron: ${electronVersion}`,
      `- Load average when the report was written: ${load}`,
      "",
      "## Startup",
      "",
      "Five production opens of the same vault, each a new process, with the same user-data directory. `vaultOpen` and `walkVault` come from the main-process startup log. The 5th run is the fifth open, not a sorted percentile. The median is the middle value of the five.",
      "",
      "| Run | vaultOpen (ms) | walkVault (ms) | settings (ms) | watcher (ms) |",
      "| --- | ---: | ---: | ---: | ---: |",
      ...runs.map((run, index) => {
        const timing = run.timing;
        return `| ${index + 1} | ${timing.vaultOpenMs.toFixed(1)} | ${timing.walkVaultMs.toFixed(1)} | ${timing.settingsMs.toFixed(1)} | ${timing.watcherMs.toFixed(1)} |`;
      }),
      `| 5th run | ${fifth.timing.vaultOpenMs.toFixed(1)} | ${fifth.timing.walkVaultMs.toFixed(1)} | ${fifth.timing.settingsMs.toFixed(1)} | ${fifth.timing.watcherMs.toFixed(1)} |`,
      `| Median of 5 | ${median(vaultOpens).toFixed(1)} | ${median(walks).toFixed(1)} |  |  |`,
      "",
      `Range of vaultOpen: ${Math.min(...vaultOpens).toFixed(1)}–${Math.max(...vaultOpens).toFixed(1)} ms. Range of walkVault: ${Math.min(...walks).toFixed(1)}–${Math.max(...walks).toFixed(1)} ms.`,
      "",
      `On the 5th open, vaultOpen minus settings, walkVault, and watcher is ${rest.toFixed(1)} ms. On the first open that remainder is ${firstRest.toFixed(1)} ms. The first open builds the full-text index and reads every note body. Later opens reuse the index when sizes and mtimes match, so that remainder shrinks. The largest named part of the 5th vaultOpen is ${fifth.timing.walkVaultMs >= rest ? "walkVault" : "the time that is not settings, walkVault, or watcher"}.`,
      "",
      "These log times end when `vault:open` returns. They do not include painting the editor. Each run waited until the editor showed a note before the process was stopped, so the open did reach the screen. `files` on every log line was " +
        String(markdownCount) +
        ".",
      "",
      "## Memory",
      "",
      "RSS is VmRSS after the 5th open, with one note on screen, before the process was killed.",
      "",
      `- Main process: ${kibToMib(fifth.memory.mainKb)}`,
      `- Renderer process: ${kibToMib(fifth.memory.rendererKb)} (${fifth.memory.rendererCount} renderer process${fifth.memory.rendererCount === 1 ? "" : "es"}, largest reported)`,
      "",
      "## Note bodies read",
      "",
      `A sixth open, after the five timed runs, was traced with strace. The trace is not part of the five timings, because tracing changes the clock. The Electron main process opened ${bodyReads} distinct Markdown files in the vault. The vault has ${markdownCount} Markdown files. ${bodyReads} is not every note body.`,
      "",
      "The main process is the Electron process whose command starts with the Electron binary and has no `--type=` flag. Its threads are included. Renderer and GPU processes are not. A failed open (return -1) is not in this count. Directory opens are not in this count.",
      "",
    ];

    const reportPath = path.join(repoRoot, "docs", "qa", `${date}-bench-10k.md`);
    await fsp.mkdir(path.dirname(reportPath), { recursive: true });
    await fsp.writeFile(reportPath, lines.join("\n"));
    console.log(`wrote ${reportPath}`);
  } finally {
    await fsp.rm(work, { recursive: true, force: true });
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.stack || error.message : error);
    process.exit(1);
  });
}
