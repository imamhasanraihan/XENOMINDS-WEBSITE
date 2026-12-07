// Converts generated SVGs to PNGs (product images for Google/Facebook, OG image, app icons). Needs `sharp` (npm i sharp).
import { createRequire } from "module";
import { readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "assets", "img");
const require = createRequire(import.meta.url);
let sharp; try { sharp = require("sharp"); } catch { sharp = require("/opt/npm-tools/node_modules/sharp"); }
const bg = { r: 24, g: 24, b: 27, alpha: 1 };
for (const f of readdirSync(join(here, "svg"))) {
  const buf = readFileSync(join(here, "svg", f));
  if (!f.endsWith(".svg") || f === "og.svg") continue;
  await sharp(buf, { density: 200 }).resize(800, 800).flatten({ background: bg }).png({ quality: 85 }).toFile(join(out, "p", f.replace(".svg", ".png")));
}
console.log("rasterised product images");
