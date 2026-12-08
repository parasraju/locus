import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

let cli;
try {
  cli = require.resolve("electron-builder/cli.js");
} catch {
  process.exit(0);
}

const result = spawnSync(process.execPath, [cli, "install-app-deps"], { stdio: "inherit" });
process.exit(result.status ?? 1);
