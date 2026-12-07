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
  if (f === "og.svg") { await sharp(buf).png().toFile(join(out, "og.png")); continue; }
  await sharp(buf, { density: 200 }).resize(800, 800).flatten({ background: bg }).png({ quality: 85 }).toFile(join(out, "p", f.replace(".svg", ".png")));
}
const logo = readFileSync(join(out, "favicon.svg"));
for (const [n, s] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512], ["logo.png", 512]])
  await sharp(logo, { density: 600 }).resize(Math.round(s * .8), Math.round(s * .8)).extend({ top: Math.round(s * .1), bottom: s - Math.round(s * .8) - Math.round(s * .1), left: Math.round(s * .1), right: s - Math.round(s * .8) - Math.round(s * .1), background: { r: 11, g: 11, b: 12, alpha: 1 } }).png().toFile(join(out, n));
console.log("rasterised images");
