// Preview timings for a production Electron build.
// The 10,000-file startup benchmark is a separate script (GitHub issue 23).
import { spawn } from "node:child_process";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const electron = path.join(appRoot, "node_modules", "electron", "dist", "electron");

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function summarize(label, values) {
  const mid = median(values);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return `${label}: ${values.join(", ")} ms (median ${mid}, range ${lo}–${hi})`;
}

function bigNote() {
  const lines = ["# Big", ""];
  for (let i = 0; i < 5000; i++) {
    if (i % 40 === 0) lines.push(`## Section ${i}`);
    else if (i % 10 === 0) lines.push(`See [[Note ${i % 200}]].`);
    else if (i % 25 === 0) lines.push(`Inline $x_{${i}} = ${i}^{2}$.`);
    else lines.push(`Line ${i} records a sentence about the vault and the work in it.`);
  }
  lines.push("", "```mermaid", "graph TD", "  A-->B", "```", "");
  return lines.join("\n");
}

async function waitForJson(url, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      /* electron is still booting */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

try {
  await fsp.access(path.join(appRoot, "dist", "index.html"));
} catch {
  console.error("dist/index.html is missing. From app/, run npm run build first.");
  process.exit(1);
}

const root = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-perf-"));
const userData = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-edata-"));
await fsp.mkdir(path.join(root, "notes"), { recursive: true });
await fsp.writeFile(path.join(root, "Welcome.md"), "# Welcome\n\nOpen [[Big]].\n", "utf8");
await fsp.writeFile(path.join(root, "Big.md"), bigNote(), "utf8");
for (let i = 0; i < 400; i++) {
  await fsp.writeFile(path.join(root, "notes", `Note ${i}.md`), `# Note ${i}\n\nShort.\n`, "utf8");
}
await fsp.mkdir(path.join(root, "node_modules", "pkg"), { recursive: true });
for (let i = 0; i < 300; i++) {
  await fsp.writeFile(
    path.join(root, "node_modules", "pkg", `secret-${i}.md`),
    `# secret ${i}\n`,
    "utf8",
  );
}
await fsp.writeFile(
  path.join(userData, "locus-settings.json"),
  JSON.stringify({ theme: "dark", favorites: [], recentVaults: [root] }, null, 2),
);

const child = spawn(
  "xvfb-run",
  ["-a", electron, ".", `--user-data-dir=${userData}`, "--remote-debugging-port=9223", "--no-sandbox"],
  { cwd: appRoot, stdio: "ignore", env: { ...process.env }, detached: true },
);

const report = { opens: [], previews: [], keystrokes: [], nodeModulesListed: null };
try {
  await waitForJson("http://127.0.0.1:9223/json/version", 20000);
  const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
  const page =
    browser.contexts()[0].pages().find((item) => item.url().includes("index.html")) ??
    browser.contexts()[0].pages()[0];
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.getByRole("button", { name: root, exact: true }).waitFor();

  async function closeVault() {
    await page.keyboard.press("Control+KeyP");
    const field = page.getByPlaceholder("Type a command or note name…");
    await field.waitFor();
    await field.fill("Close vault");
    await page.getByText("Close vault", { exact: true }).click();
    await page.getByRole("button", { name: "Open folder as vault" }).waitFor();
  }

  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    await page.getByRole("button", { name: root, exact: true }).click();
    await page.locator(".cm-content").waitFor();
    report.opens.push(Date.now() - start);
    report.nodeModulesListed = await page.getByRole("button", { name: "node_modules", exact: true }).count();
    await closeVault();
  }

  await page.getByRole("button", { name: root, exact: true }).click();
  await page.locator(".cm-content").waitFor();
  await page.locator("button.flex-1", { hasText: "Big.md" }).click();
  await page.locator(".cm-content").waitFor();

  async function modeText() {
    return (await page.locator("span.w-12").innerText()).trim();
  }
  async function cycleTo(label) {
    for (let i = 0; i < 4; i++) {
      if ((await modeText()) === label) return;
      await page.keyboard.press("Control+KeyE");
    }
  }

  for (let i = 0; i < 5; i++) {
    await cycleTo("Source");
    const start = Date.now();
    await cycleTo("Reading");
    await page.getByRole("heading", { name: "Section 4960" }).waitFor({ timeout: 60000 });
    report.previews.push(Date.now() - start);
  }

  await cycleTo("Split");
  await page.locator(".cm-content").click();
  await page.keyboard.press("Control+End");
  for (let i = 0; i < 5; i++) {
    const marker = `MARK${i}`;
    const start = Date.now();
    await page.keyboard.type(marker);
    await page.locator(".locus-prose").getByText(marker).waitFor({ timeout: 30000 });
    report.keystrokes.push(Date.now() - start);
  }

  report.headingCount = await page.getByRole("heading", { name: "Section 4960" }).count();
  report.katexCount = await page.locator(".locus-prose .katex").count();
  try {
    await page.locator(".locus-mermaid svg").first().waitFor({ timeout: 30000 });
    report.mermaidCount = await page.locator(".locus-mermaid svg").count();
  } catch {
    report.mermaidCount = 0;
  }

  const lines = [
    "Vault: Welcome, one 5,000-line note (wikilinks, KaTeX, one Mermaid diagram), 400 short notes, 300 Markdown files under node_modules/pkg.",
    summarize("Vault open", report.opens),
    summarize("Reading preview", report.previews),
    summarize("Split keystroke", report.keystrokes),
    `Explorer buttons named node_modules: ${report.nodeModulesListed}.`,
    `Headings named Section 4960: ${report.headingCount}. KaTeX spans: ${report.katexCount}. Mermaid SVGs: ${report.mermaidCount}.`,
  ];
  console.log(lines.join("\n"));
} finally {
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    child.kill("SIGKILL");
  }
  await Promise.race([
    Promise.all([
      fsp.rm(root, { recursive: true, force: true }),
      fsp.rm(userData, { recursive: true, force: true }),
    ]),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]);
}
