import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imagesToIco } from "png-to-ico";
import { readPNG, resize } from "png-to-ico/lib/png.js";

const sizes = [16, 24, 32, 48, 64, 256];
const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(appRoot, "..", "icon.png");
const out = path.join(appRoot, "src", "assets", "icon.ico");

const png = await readPNG(source);
const images = sizes.map((size) => resize(png, size, size, "bicubicInterpolation"));
fs.writeFileSync(out, imagesToIco(images));
