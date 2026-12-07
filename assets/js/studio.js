/* Chotto Surprise design studio — UI, live preview, 3D view, STL/3MF export, WhatsApp hand-off, design helper.
   Needs studio-geo.js (window.XGeo) and config.js (window.SITE). three.js is loaded on demand for the 3D view. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SITE = window.SITE || {}, CFG = SITE.studio || {}, G = window.XGeo;
const ROOT = document.body.dataset.root || "";
const tk = n => "৳" + Math.round(n).toLocaleString("en-IN");
const toast = m => (window.XC && window.XC.toast) ? window.XC.toast(m) : alert(m.replace(/<[^>]+>/g, ""));
if (!$("#studio") || !G) return;

/* ---------- catalogue ---------- */
const FONTS = [
  ["Pacifico", 400, "Script"], ["Dancing Script", 700, "Script"], ["Lobster", 400, "Script"], ["Great Vibes", 400, "Script"], ["Satisfy", 400, "Script"],
  ["Kaushan Script", 400, "Script"], ["Sacramento", 400, "Script"], ["Allura", 400, "Script"], ["Caveat", 700, "Script"],
  ["Fredoka", 600, "Cute"], ["Baloo 2", 800, "Cute"], ["Chewy", 400, "Cute"], ["Luckiest Guy", 400, "Cute"], ["Lilita One", 400, "Cute"], ["Titan One", 400, "Cute"], ["Comfortaa", 700, "Cute"], ["Quicksand", 700, "Cute"],
  ["Poppins", 800, "Bold"], ["Montserrat", 800, "Bold"], ["Anton", 400, "Bold"], ["Bebas Neue", 400, "Bold"], ["Archivo Black", 400, "Bold"], ["Bangers", 400, "Bold"], ["Permanent Marker", 400, "Bold"], ["Bungee", 400, "Bold"],
  ["Orbitron", 800, "Tech"], ["Audiowide", 400, "Tech"], ["Russo One", 400, "Tech"], ["Black Ops One", 400, "Tech"], ["Righteous", 400, "Tech"],
  ["Playfair Display", 800, "Elegant"], ["Cinzel", 700, "Elegant"],
  ["Hind Siliguri", 700, "বাংলা"], ["Baloo Da 2", 800, "বাংলা"], ["Galada", 400, "বাংলা"], ["Atma", 700, "বাংলা"], ["Tiro Bangla", 400, "বাংলা"], ["Noto Serif Bengali", 800, "বাংলা"]
].map(([n, w, c]) => ({ n, w, c }));
const FONT = Object.fromEntries(FONTS.map(f => [f.n, f]));
const PRODUCTS = CFG.products || {};
const KINDS = {
  keychain: { lines: ["Your name"], def: ["Rafi"], h: 11, maxW: 75, shape: "outline", hole: "left", base: 2.6, raise: 1.4, pad: 3, font: "Pacifico", icon: "🔑" },
  logo:     { lines: ["Text under the logo (optional)"], def: [""], h: 6, maxW: 70, shape: "circle", hole: "top", base: 2.8, raise: 1.4, pad: 3, font: "Montserrat", icon: "🏷️", logo: true },
  couple:   { lines: ["First name", "Second name"], def: ["Rafi", "Nusrat"], h: 10, maxW: 70, shape: "heart", hole: "top", base: 2.6, raise: 1.4, pad: 3.5, font: "Dancing Script", icon: "💞", pieces: 2 },
  tag:      { lines: ["Name or number"], def: ["DHAKA METRO 11-2345"], h: 7, maxW: 85, shape: "capsule", hole: "left", base: 3, raise: 1.2, pad: 3.5, font: "Russo One", icon: "🏍️" },
  plate:    { lines: ["Name", "Title (optional)"], def: ["Imam Hasan", "Robotics Engineer"], h: 13, maxW: 170, shape: "rect", hole: "none", base: 4, raise: 1.8, pad: 7, font: "Montserrat", icon: "🪪", sizes: true, lineScale: [1, .55] },
  sign:     { lines: ["Welcome line", "Family name", "House / extra line (optional)"], def: ["Welcome", "The Rahman Family", ""], h: 20, maxW: 230, shape: "rect", hole: "mount", base: 4, raise: 2, pad: 10, font: "Great Vibes", icon: "🏡", sizes: true, lineScale: [1, .85, .5] }
};
const SHAPES = [["outline", "Follow the letters"], ["rect", "Rounded rectangle"], ["capsule", "Capsule"], ["circle", "Circle"], ["heart", "Heart"], ["star", "Star"], ["hex", "Hexagon"], ["badge", "Flower badge"], ["shield", "Shield"]];
const SIZES = { S: 0.8, M: 1, L: 1.3 };
const FIL = (CFG.filaments || []).filter(f => f && f.name && f.hex);
const filByName = n => FIL.find(f => f.name.toLowerCase() === String(n || "").toLowerCase());
const inStock = FIL.filter(f => f.stock !== false);
const MAXC = Math.max(1, +CFG.maxColors || 4);
const pick = (...names) => (names.map(filByName).find(f => f && f.stock !== false) || inStock[0] || FIL[0] || { name: "White", hex: "#ffffff" }).name;

/* ---------- design state ---------- */
const newDesign = kind => { const K = KINDS[kind];
  return { v: 1, kind, lines: K.def.map(t => ({ t, font: K.font })), h: K.h, space: 0, bold: K.font.match(/Vibes|Sacramento|Allura|Satisfy/) ? .35 : .15, shape: K.shape, hole: K.hole, border: kind === "sign" || kind === "plate",
    size: "M", qty: kind === "couple" ? 1 : 1, logo: null, logoH: 18, logoPos: "top",
    colors: { base: pick("White"), text: pick(kind === "sign" ? "Black" : "Pink", "Red", "Black"), logo: pick("Black"), border: pick("Pink", "Black") } }; };
let D = newDesign("keychain");
let logoImg = null;   // HTMLCanvasElement: white = ink, used for rendering
let R = null;         // last render result { pieces, W, H, ppm, partsUsed }

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const colorOf = name => (filByName(name) || { hex: "#cccccc" }).hex;
const partsUsed = () => { const p = ["base", "text"]; if (D.logo) p.push("logo"); if (D.border) p.push("border"); return p; };
const usedColors = () => [...new Set(partsUsed().map(k => D.colors[k]))];
const PARTNAME = { base: "Base", text: "Letters", logo: "Logo", border: "Border" };

/* ---------- fonts ---------- */
const fontReady = new Map();
function ensureFont(f) {
  const F = FONT[f] || FONT.Poppins, key = `${F.w} 40px "${F.n}"`;
  if (!fontReady.has(key)) fontReady.set(key, (document.fonts && document.fonts.load ? document.fonts.load(key, "AaBbবাংলা").catch(() => []) : Promise.resolve([])));
  return fontReady.get(key);
}

/* ---------- rasterising one piece ---------- */
function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
function fieldOf(c) { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height); for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + 3] / 255; return f; }
function capRatio(F) { const c = makeCanvas(10, 10).getContext("2d"); c.font = `${F.w} 100px "${F.n}"`; const m = c.measureText("H"); return (m.actualBoundingBoxAscent || 70) / 100; }
function shapePath(ctx, kind, x0, y0, w, h, ppm) {
  const cx = x0 + w / 2, cy = y0 + h / 2; ctx.beginPath();
  if (kind === "rect") { const r = Math.min(h / 2, 4 * ppm); roundRect(ctx, x0, y0, w, h, r); }
  else if (kind === "capsule") roundRect(ctx, x0, y0, w, h, h / 2);
  else if (kind === "circle") ctx.arc(cx, cy, Math.hypot(w, h) / 2, 0, Math.PI * 2);
  else if (kind === "hex") poly(ctx, cx, cy, Math.hypot(w, h) / 2 / Math.cos(Math.PI / 6), 6, Math.PI / 6);
  else if (kind === "star") star(ctx, cx, cy, Math.hypot(w, h) / 2 * 1.9, Math.hypot(w, h) / 2 * 1.05, 5);
  else if (kind === "badge") { const R0 = Math.hypot(w, h) / 2 + ppm * 1.5, n = 14; for (let i = 0; i <= 360; i += 2) { const a = i * Math.PI / 180, r = R0 + Math.cos(a * n) * ppm * 1.6; const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }
  else if (kind === "heart") { const s = Math.max(w * 0.74, h * 1.05), tx = cx, ty = cy - s * 0.12; // heart around the content
    ctx.moveTo(tx, ty + s * 0.95); ctx.bezierCurveTo(tx - s * 1.15, ty + s * 0.15, tx - s * 0.95, ty - s * 0.82, tx, ty - s * 0.38);
    ctx.bezierCurveTo(tx + s * 0.95, ty - s * 0.82, tx + s * 1.15, ty + s * 0.15, tx, ty + s * 0.95); }
  else if (kind === "shield") { const t = y0 - h * .12, b = y0 + h * 1.35, l = x0 - w * .06, r = x0 + w * 1.06;
    ctx.moveTo(l, t); ctx.lineTo(r, t); ctx.lineTo(r, y0 + h * .6); ctx.quadraticCurveTo(r, b - h * .2, cx, b); ctx.quadraticCurveTo(l, b - h * .2, l, y0 + h * .6); }
  ctx.closePath();
}
function roundRect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); }
function poly(ctx, cx, cy, r, n, a0) { for (let i = 0; i < n; i++) { const a = a0 + i * 2 * Math.PI / n; i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } }
function star(ctx, cx, cy, R1, R2, n) { for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? R2 : R1; i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } }

/* one piece = one physical keychain/sign. lines: [{t,font}] */
function renderPiece(lines, K, scale, notes) {
  const big = K.maxW > 120, ppm = big ? 5 : 9;      // pixels per mm
  const sizeK = K.sizes ? SIZES[D.size] || 1 : 1;
  let h = D.h * sizeK * scale;
  const items = [];                                   // measured content blocks (mm)
  const measure = () => {
    items.length = 0;
    lines.forEach((L, li) => {
      if (!L.t.trim()) return;
      const ls = (K.lineScale || [])[li] || 1;
      const F = FONT[L.font] || FONT.Poppins, px = h * ls * ppm / capRatio(F), c = makeCanvas(4, 4).getContext("2d");
      c.font = `${F.w} ${px}px "${F.n}"`; if ("letterSpacing" in c) c.letterSpacing = (D.space * ppm) + "px";
      const m = c.measureText(L.t), l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight || m.width, a = m.actualBoundingBoxAscent || px * .75, d = m.actualBoundingBoxDescent || px * .2;
      items.push({ type: "text", L, F, px, w: (l + r) / ppm, h: (a + d) / ppm, l: l / ppm, a: a / ppm });
    });
  };
  measure();
  const logoOn = D.logo && logoImg;
  let lw = 0, lh = 0;
  if (logoOn) { lh = D.logoH * scale * (K.sizes ? sizeK : 1); lw = lh * logoImg.width / logoImg.height; }
  // fit width
  const gap = h * 0.35, textW = Math.max(0, ...items.map(i => i.w)), widthNeeded = D.logoPos === "left" && logoOn ? textW + lw + (items.length ? gap : 0) : Math.max(textW, lw);
  const maxW = K.maxW * (K.sizes ? sizeK : 1);
  if (widthNeeded > maxW && widthNeeded > 0) { const k = maxW / widthNeeded; h *= k; lh *= k; lw *= k; measure(); notes.push("Text was made smaller to fit the maximum size."); }
  // layout (mm, y down, origin top-left of content)
  const g = h * 0.35;
  const tW = Math.max(0, ...items.map(i => i.w)), tH = items.reduce((s, i) => s + i.h, 0) + Math.max(0, items.length - 1) * g;
  let cw, ch, textX, textY, logoX = 0, logoY = 0;
  if (logoOn && D.logoPos === "left") { cw = lw + (items.length ? g * 1.2 : 0) + tW; ch = Math.max(lh, tH); logoX = 0; logoY = (ch - lh) / 2; textX = lw + (items.length ? g * 1.2 : 0); textY = (ch - tH) / 2; }
  else if (logoOn && D.logoPos === "top") { cw = Math.max(lw, tW); ch = lh + (items.length ? g * 1.2 : 0) + tH; logoX = (cw - lw) / 2; logoY = 0; textX = (cw - tW) / 2; textY = lh + (items.length ? g * 1.2 : 0); }
  else if (logoOn) { cw = Math.max(lw, tW); ch = Math.max(lh, tH); logoX = (cw - lw) / 2; logoY = (ch - lh) / 2; textX = (cw - tW) / 2; textY = (ch - tH) / 2; }
  else { cw = tW; ch = tH; textX = 0; textY = 0; }
  if (!cw || !ch) { cw = 20; ch = 8; }
  // canvas with generous margin
  const shape = D.shape, pad = K.pad, ring = K.hole === "left" || K.hole === "top" ? 9 : 0;
  const shapeExtra = { outline: pad, rect: pad, capsule: pad, circle: pad * 2, hex: pad * 3, star: Math.max(cw, ch) * 1.2, badge: pad * 3, heart: Math.max(cw, ch) * .9, shield: pad * 2 }[shape] || pad;
  const M = shapeExtra + ring + 4, W = Math.ceil((cw + 2 * M) * ppm), H = Math.ceil((ch + 2 * M) * ppm);
  const ox = M * ppm, oy = M * ppm;                   // content origin in px
  // letters
  const cText = makeCanvas(W, H), tx = cText.getContext("2d"); tx.fillStyle = tx.strokeStyle = "#000"; tx.lineJoin = "round";
  let y = textY;
  for (const it of items) {
    tx.font = `${it.F.w} ${it.px}px "${it.F.n}"`; if ("letterSpacing" in tx) tx.letterSpacing = (D.space * ppm) + "px";
    const x = ox + (textX + (tW - it.w) / 2 + it.l) * ppm, baseY = oy + (y + it.a) * ppm;
    if (D.bold > 0) { tx.lineWidth = D.bold * 2 * ppm; tx.strokeText(it.L.t, x, baseY); }
    tx.fillText(it.L.t, x, baseY); y += it.h + g;
  }
  // logo
  let fLogo = null;
  if (logoOn) { const c = makeCanvas(W, H), x = c.getContext("2d"); x.drawImage(logoImg, ox + logoX * ppm, oy + logoY * ppm, lw * ppm, lh * ppm); fLogo = fieldOf(c); }
  const fText = fieldOf(cText);
  // base
  const N = W * H; let fBase;
  if (shape === "outline") {
    const content = new Float32Array(N); for (let i = 0; i < N; i++) content[i] = Math.max(fText[i], fLogo ? fLogo[i] : 0);
    fBase = G.dilate(content, W, H, pad * ppm);
  } else {
    const c = makeCanvas(W, H), x = c.getContext("2d"); x.fillStyle = "#000";
    const p = pad * ppm; shapePath(x, shape, ox - p, oy - p, cw * ppm + 2 * p, ch * ppm + 2 * p, ppm); x.fill();
    fBase = fieldOf(c);
  }
  // base bounding box (px)
  let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (fBase[yy * W + xx] > .5) { if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (yy < by0) by0 = yy; if (yy > by1) by1 = yy; }
  // ring tab + hole / mounting holes — the tab sits on the real edge along the centre line
  const holes = [], tabs = [];
  if ((K.hole === "left" || K.hole === "top") && D.hole !== "none" && D.hole !== "mount") {
    const cx = Math.round((bx0 + bx1) / 2), cy = Math.round((by0 + by1) / 2);
    let c;
    if (D.hole === "top") { let yy = by0; while (yy < by1 && fBase[yy * W + cx] < .5) yy++; c = [cx, yy - 1.6 * ppm]; }
    else { let xx = bx0; while (xx < bx1 && fBase[cy * W + xx] < .5) xx++; c = [xx - 1.6 * ppm, cy]; }
    tabs.push([c[0], c[1], 4.4 * ppm]); holes.push([c[0], c[1], 2.2 * ppm]);
  } else if (K.hole === "mount" && D.hole !== "none") {
    const inset = Math.min(10, (bx1 - bx0) / ppm * .08) * ppm; holes.push([bx0 + inset + 2 * ppm, by0 + inset, 2.4 * ppm], [bx1 - inset - 2 * ppm, by0 + inset, 2.4 * ppm]);
  }
  if (tabs.length || holes.length) {
    const c = makeCanvas(W, H), x = c.getContext("2d"); x.fillStyle = "#000"; tabs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
    const ft = fieldOf(c); for (let i = 0; i < N; i++) fBase[i] = Math.max(fBase[i], ft[i]);
    const c2 = makeCanvas(W, H), x2 = c2.getContext("2d"); x2.fillStyle = "#000"; holes.forEach(([a, b, r]) => { x2.beginPath(); x2.arc(a, b, r, 0, 7); x2.fill(); });
    const fh = fieldOf(c2); for (let i = 0; i < N; i++) fBase[i] = Math.min(fBase[i], 1 - fh[i]);
    // letters and logo must not cover a hole
    for (let i = 0; i < N; i++) { fText[i] = Math.min(fText[i], 1 - fh[i]); if (fLogo) fLogo[i] = Math.min(fLogo[i], 1 - fh[i]); }
  }
  bx0 = W; by0 = H; bx1 = 0; by1 = 0;
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (fBase[yy * W + xx] > .5) { if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (yy < by0) by0 = yy; if (yy > by1) by1 = yy; }
  // keep letters/logo on the base
  for (let i = 0; i < N; i++) { fText[i] = Math.min(fText[i], fBase[i]); if (fLogo) fLogo[i] = Math.min(fLogo[i], fBase[i], 1 - fText[i] * 0); }
  if (fLogo) for (let i = 0; i < N; i++) fLogo[i] = Math.min(fLogo[i], 1 - fText[i]);   // letters win where they overlap
  // border ring
  let fBorder = null;
  if (D.border) { const bw = (big ? 2.2 : 1.3) * ppm, inner = G.erode(fBase, W, H, bw); fBorder = new Float32Array(N);
    for (let i = 0; i < N; i++) fBorder[i] = Math.min(fBase[i], 1 - inner[i], 1 - fText[i], fLogo ? 1 - fLogo[i] : 1); }
  return { W, H, ppm, fields: { base: fBase, text: fText, logo: fLogo, border: fBorder }, size: [(bx1 - bx0) / ppm, (by1 - by0) / ppm], box: [bx0, by0, bx1, by1] };
}

async function compute() {
  const K = KINDS[D.kind], notes = [];
  await Promise.all(D.lines.map(l => ensureFont(l.font)));
  const pieces = [];
  if (K.pieces === 2) { pieces.push(renderPiece([D.lines[0]], K, 1, notes), renderPiece([D.lines[1] || { t: "", font: D.lines[0].font }], K, 1, notes)); }
  else pieces.push(renderPiece(D.lines, K, 1, notes));
  return { pieces, notes: [...new Set(notes)] };
}

/* ---------- 2D preview (faux-3D) ---------- */
const view = $("#stCanvas"), vctx = view.getContext("2d");
function tint(field, W, H, hex) {
  const c = makeCanvas(W, H), x = c.getContext("2d"), im = x.createImageData(W, H), d = im.data;
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  for (let i = 0; i < W * H; i++) { const a = field[i]; if (a <= 0) continue; d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = a * 255; }
  x.putImageData(im, 0, 0); return c;
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return "#" + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, "0")).join(""); }
function drawPreview() {
  if (!R) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), box = view.parentElement.getBoundingClientRect();
  const VW = Math.max(280, box.width), VH = Math.max(240, Math.min(520, VW * .72));
  view.width = VW * dpr; view.height = VH * dpr; view.style.height = VH + "px";
  vctx.setTransform(dpr, 0, 0, dpr, 0, 0); vctx.clearRect(0, 0, VW, VH);
  const P = R.pieces, gapPx = 18;
  const sizes = P.map(p => [(p.box[2] - p.box[0]), (p.box[3] - p.box[1])]);
  const totalW = sizes.reduce((s, z) => s + z[0], 0) + gapPx * (P.length - 1), maxH = Math.max(...sizes.map(z => z[1]));
  const k = Math.min((VW - 50) / totalW, (VH - 60) / maxH);
  let x = (VW - totalW * k) / 2;
  P.forEach((p, i) => {
    const [bx0, by0] = p.box, w = sizes[i][0] * k, h = sizes[i][1] * k, y = (VH - h) / 2 - 6;
    const depthB = clamp(KINDS[D.kind].base * p.ppm * k * .55, 3, 12), depthT = clamp(KINDS[D.kind].raise * p.ppm * k * .6, 2, 8);
    const draw = (field, hex, dz, lift) => {
      if (!field) return; const c = tint(field, p.W, p.H, shade(hex, -.38)), top = tint(field, p.W, p.H, hex);
      const sx = bx0, sy = by0, sw = p.box[2] - bx0 + 1, sh = p.box[3] - by0 + 1;
      for (let d = dz; d > 0; d -= .75) vctx.drawImage(c, sx, sy, sw, sh, x, y + d - lift, w, h);
      vctx.drawImage(top, sx, sy, sw, sh, x, y - lift, w, h);
    };
    vctx.save(); vctx.shadowColor = "rgba(59,31,43,.28)"; vctx.shadowBlur = 18; vctx.shadowOffsetY = 10;
    const tb = tint(p.fields.base, p.W, p.H, "#000000"); vctx.globalAlpha = .9; vctx.drawImage(tb, bx0, by0, p.box[2] - bx0 + 1, p.box[3] - by0 + 1, x, y + depthB, w, h); vctx.restore();
    draw(p.fields.base, colorOf(D.colors.base), depthB, 0);
    if (D.border) draw(p.fields.border, colorOf(D.colors.border), depthT, depthT);
    if (D.logo) draw(p.fields.logo, colorOf(D.colors.logo), depthT, depthT);
    draw(p.fields.text, colorOf(D.colors.text), depthT, depthT);
    x += w + gapPx;
  });
}

/* ---------- meshes / files ---------- */
function meshes() {
  const K = KINDS[D.kind], out = [];
  let yOff = 0;
  R.pieces.forEach((p, i) => {
    const cx = (p.box[0] + p.box[2]) / 2, cy = (p.box[1] + p.box[3]) / 2;
    const parts = [["base", 0, K.base], ["border", K.base, K.base + K.raise], ["logo", K.base, K.base + K.raise], ["text", K.base, K.base + K.raise]];
    const pieceH = p.size[1];
    for (const [k, z0, z1] of parts) {
      const f = p.fields[k]; if (!f || (k === "logo" && !D.logo) || (k === "border" && !D.border)) continue;
      const polys = G.fieldToPolys(f, p.W, p.H, p.ppm, cx, cy, { tol: .3, minArea: k === "base" ? 1 : .2 });
      if (!polys.length) continue;
      if (yOff) polys.forEach(q => { q.outer.forEach(v => v[1] -= yOff); q.holes.forEach(h => h.forEach(v => v[1] -= yOff)); });
      const mesh = G.extrude(polys, z0, z1);
      out.push({ part: k, piece: i, name: `${R.pieces.length > 1 ? "Piece " + (i + 1) + " " : ""}${PARTNAME[k]} - ${D.colors[k]}`, color: colorOf(D.colors[k]), mesh });
    }
    yOff += pieceH + 6;
  });
  return out;
}
const slug = s => String(s || "design").toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "design";
const fileBase = () => `chotto-${D.kind}-${slug(D.lines.map(l => l.t).filter(Boolean).join(" "))}`;
function file3mf() { const m = meshes(); return new File([G.threeMF(m, `Chotto Surprise ${PRODUCTS[D.kind]?.label || D.kind}`)], fileBase() + ".3mf", { type: "model/3mf" }); }
function fileStl() { const m = meshes(); return new File([G.stl(m.map(x => x.mesh))], fileBase() + ".stl", { type: "model/stl" }); }
function download(file) { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }

/* ---------- 3D view (three.js on demand) ---------- */
let T3 = null;
async function show3d() {
  const host = $("#st3d");
  try {
    if (!T3) {
      const THREE = await import("three"), { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio));
      host.appendChild(renderer.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 1, 5000);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xf3d9cc, 1.1)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(60, -80, 160); scene.add(dl);
      const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true;
      const group = new THREE.Group(); scene.add(group);
      T3 = { THREE, renderer, scene, cam, ctl, group };
      const loop = () => { requestAnimationFrame(loop); if (!host.hidden) { ctl.update(); renderer.render(scene, cam); } }; loop();
    }
    const { THREE, renderer, cam, ctl, group } = T3;
    group.clear();
    const ms = meshes(); let r = 10;
    for (const m of ms) {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(m.mesh.pos, 3)); g.setIndex(new THREE.BufferAttribute(m.mesh.idx, 1));
      const gg = g.toNonIndexed(); gg.computeVertexNormals();
      group.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: m.color, roughness: .55, metalness: /Silk/.test(D.colors[m.part]) ? .45 : 0 })));
      g.computeBoundingSphere(); r = Math.max(r, g.boundingSphere.center.length() + g.boundingSphere.radius);
    }
    const w = host.clientWidth || 400, h = Math.max(260, Math.min(520, w * .72)); renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    cam.up.set(0, 0, 1); cam.position.set(0, -r * 2.2, r * 1.9); ctl.target.set(0, 0, 0); ctl.update();
    $(".msg", host)?.remove();
  } catch (e) {
    if (!$(".msg", host)) host.insertAdjacentHTML("beforeend", `<p class="msg">The 3D view needs an internet connection and WebGL. The preview tab shows your design.</p>`);
  }
}

/* ---------- pricing ---------- */
function price() {
  const P = PRODUCTS[D.kind] || { price: 0 }, K = KINDS[D.kind];
  let unit = P.price * (K.sizes ? ({ S: .8, M: 1, L: 1.45 }[D.size] || 1) : 1);
  if (D.logo) unit += +CFG.logoFee || 0;
  unit += Math.max(0, usedColors().length - 2) * (+CFG.extraColor || 0);
  unit = Math.round(unit / 10) * 10;
  const q = Math.max(1, D.qty | 0); let off = 0;
  for (const t of (CFG.bulk || [])) if (q >= t.min) off = Math.max(off, t.off);
  return { unit, q, off, total: Math.round(unit * q * (1 - off / 100)), quote: q >= (+CFG.quoteOver || 1e9) };
}

/* ---------- UI build ---------- */
function buildKinds() {
  $("#stKinds").innerHTML = Object.entries(KINDS).map(([k, K]) => `<button type="button" class="st-kind" data-kind="${k}" aria-pressed="${k === D.kind}"><span class="i">${K.icon}</span><b>${esc(PRODUCTS[k]?.label || k)}</b><small>${PRODUCTS[k] ? "from " + tk(PRODUCTS[k].price) : ""}</small></button>`).join("");
}
function buildLines() {
  const K = KINDS[D.kind];
  while (D.lines.length < K.lines.length) D.lines.push({ t: "", font: D.lines[0]?.font || K.font });
  D.lines.length = K.lines.length;
  $("#stLines").innerHTML = K.lines.map((lab, i) => `<div class="fld"><label for="ln${i}">${esc(lab)}</label><input id="ln${i}" data-line="${i}" maxlength="${D.kind === "sign" ? 32 : 24}" value="${esc(D.lines[i].t)}" autocomplete="off"></div>`).join("") +
    (K.lines.length > 1 ? `<p class="muted st-hint">Font, size and colours apply to every line. Pick a font for a line by clicking in its box first.</p>` : "");
}
let fontCat = "All", activeLine = 0;
function buildFonts() {
  const cats = ["All", ...new Set(FONTS.map(f => f.c))];
  $("#stFontCats").innerHTML = cats.map(c => `<button type="button" class="chip" data-fcat="${esc(c)}" aria-pressed="${c === fontCat}">${esc(c)}</button>`).join("");
  const sample = (D.lines[activeLine]?.t || D.lines[0]?.t || "Rafi").slice(0, 14) || "Rafi";
  $("#stFonts").innerHTML = FONTS.filter(f => fontCat === "All" || f.c === fontCat).map(f => `<button type="button" class="st-font" data-font="${esc(f.n)}" aria-pressed="${D.lines[activeLine]?.font === f.n}" title="${esc(f.n)}"><span style="font-family:'${esc(f.n)}';font-weight:${f.w}">${esc(f.c === "বাংলা" && !/[ঀ-৿]/.test(sample) ? "নাম " + sample : sample)}</span><small>${esc(f.n)}</small></button>`).join("");
}
function buildShapes() {
  $("#stShapes").innerHTML = SHAPES.map(([k, n]) => `<button type="button" class="chip" data-shape="${k}" aria-pressed="${D.shape === k}">${esc(n)}</button>`).join("");
  const K = KINDS[D.kind];
  $("#stHole").innerHTML = K.hole === "mount" ? `<option value="mount">2 hanging holes</option><option value="none">No holes (stick-on)</option>` : `<option value="left">Ring hole on the left</option><option value="top">Ring hole on top</option><option value="none">No hole</option>`;
  $("#stHole").value = D.hole; $("#stBorder").checked = !!D.border;
  $("#stSizeWrap").hidden = !K.sizes; if (K.sizes) $("#stSizeOpt").value = D.size;
}
function buildColors() {
  const used = usedColors();
  $("#stParts").innerHTML = partsUsed().map(part => `<div class="st-part"><div class="lab"><b>${PARTNAME[part]}</b><span>${esc(D.colors[part])}</span></div><div class="sw">${FIL.map(f => {
    const off = f.stock === false, would = !used.includes(f.name) && used.length >= MAXC && !(usedColors().filter(c => c !== D.colors[part]).length < MAXC && !partsUsed().some(p => p !== part && D.colors[p] === D.colors[part]) );
    return `<button type="button" class="s${off ? " off" : ""}" data-part="${part}" data-col="${esc(f.name)}" style="--c:${f.hex}" aria-pressed="${D.colors[part] === f.name}" ${off ? 'aria-disabled="true"' : ""} title="${esc(f.name)}${off ? " — out of stock" : ""}"></button>`; }).join("")}</div></div>`).join("") +
    `<p class="st-count">${used.length} of ${MAXC} colours used${FIL.some(f => f.stock === false) ? ` · <span class="muted">crossed-out colours are out of stock right now</span>` : ""}</p>`;
}
function syncInputs() { $("#stSize").value = D.h; $("#oSize").textContent = D.h + " mm"; $("#stSpace").value = D.space; $("#oSpace").textContent = D.space; $("#stBold").value = D.bold; $("#oBold").textContent = D.bold + " mm"; $("#stQty").value = D.qty;
  $("#stLogoBox").hidden = !KINDS[D.kind].logo && !D.logo; $("#stLogoCtl").hidden = !D.logo; if (D.logo) { $("#stLogoH").value = D.logoH; $("#oLogoH").textContent = D.logoH + " mm"; $("#stLogoPos").value = D.logoPos; $("#stLogoCut").value = D.logo.cut; $("#stLogoInv").checked = !!D.logo.inv; }
  $("#stLogoAdd").hidden = !!KINDS[D.kind].logo || !!D.logo; }
function buildAll() { buildKinds(); buildLines(); buildFonts(); buildShapes(); buildColors(); syncInputs(); }

/* ---------- rendering loop ---------- */
let rq = 0, busy = false, again = false;
function update(rebuildColors = true) {
  if (rebuildColors) buildColors();
  clearTimeout(rq); rq = setTimeout(run, 120);
}
async function run() {
  if (busy) { again = true; return; } busy = true; $("#stBusy").hidden = false;
  try {
    const res = await compute(); R = res; drawPreview();
    const s = R.pieces.map(p => `${p.size[0].toFixed(0)} × ${p.size[1].toFixed(0)} mm`).join(" + ");
    $("#stDim").textContent = s + ` · ${(KINDS[D.kind].base + KINDS[D.kind].raise).toFixed(1).replace(/\.0$/, "")} mm thick`;
    const used = usedColors(); $("#stUsed").innerHTML = used.map(n => `<i style="background:${colorOf(n)}" title="${esc(n)}"></i>`).join("");
    const warn = [...R.notes]; const oos = used.filter(n => filByName(n)?.stock === false); if (oos.length) warn.push(`${oos.join(", ")} ${oos.length > 1 ? "are" : "is"} out of stock right now — please pick another colour.`);
    if (!D.lines.some(l => l.t.trim()) && !D.logo) warn.push("Type a name or add a logo to start.");
    $("#stWarn").hidden = !warn.length; $("#stWarn").innerHTML = warn.map(esc).join("<br>");
    const pr = price(); $("#stPrice").textContent = pr.quote ? "Quote" : tk(pr.total);
    $("#stPriceNote").textContent = pr.quote ? `${pr.q} pcs — we'll send a special price` : `${tk(pr.unit)} each${pr.off ? ` · ${pr.off}% bulk discount` : ""} · delivery extra`;
    if (!$("#st3d").hidden) show3d();
  } catch (e) { console.error(e); $("#stWarn").hidden = false; $("#stWarn").textContent = "Couldn't draw this design. Try a shorter text or another font."; }
  busy = false; $("#stBusy").hidden = true; if (again) { again = false; run(); }
}
addEventListener("resize", () => { clearTimeout(rq); rq = setTimeout(drawPreview, 150); });

/* ---------- logo upload ---------- */
async function loadLogo(file) {
  const url = URL.createObjectURL(file), img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const k = Math.min(1, 420 / Math.max(img.naturalWidth || 420, img.naturalHeight || 420)), w = Math.max(8, Math.round((img.naturalWidth || 420) * k)), h = Math.max(8, Math.round((img.naturalHeight || 420) * k));
  const c = makeCanvas(w, h), x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
  D.logo = { src: c.toDataURL("image/png"), cut: 50, inv: false }; await prepLogo();
}
async function prepLogo() {
  if (!D.logo) { logoImg = null; return; }
  const img = new Image(); await new Promise(r => { img.onload = r; img.onerror = r; img.src = D.logo.src; });
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if (!w || !h) { logoImg = null; return; }
  const c = makeCanvas(w, h), x = c.getContext("2d"); x.drawImage(img, 0, 0); const id = x.getImageData(0, 0, w, h), d = id.data;
  // background = average of the corners; ink = pixels that differ from it (or are opaque on transparent images)
  const corner = [0, w - 1, (h - 1) * w, h * w - 1].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]]);
  const transparent = corner.every(c => c[3] < 40), bg = [0, 1, 2].map(j => corner.reduce((s, c) => s + c[j], 0) / 4);
  const cut = (D.logo.cut ?? 50) / 100;
  let minx = w, miny = h, maxx = 0, maxy = 0;
  for (let i = 0; i < w * h; i++) {
    let ink; if (transparent) ink = d[i * 4 + 3] / 255 > cut; else { const diff = Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]) / 441; ink = diff > cut * .6 && d[i * 4 + 3] > 40; }
    if (D.logo.inv) ink = !ink;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0; d[i * 4 + 3] = ink ? 255 : 0;
    if (ink) { const xx = i % w, yy = i / w | 0; if (xx < minx) minx = xx; if (xx > maxx) maxx = xx; if (yy < miny) miny = yy; if (yy > maxy) maxy = yy; }
  }
  x.putImageData(id, 0, 0);
  if (maxx <= minx) { logoImg = null; return; }
  const out = makeCanvas(maxx - minx + 1, maxy - miny + 1); out.getContext("2d").drawImage(c, minx, miny, out.width, out.height, 0, 0, out.width, out.height);
  logoImg = out;
}

/* ---------- design link (share/open) ---------- */
const b64u = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function deflate(u8, mode) { const cs = mode ? new DecompressionStream("deflate-raw") : new CompressionStream("deflate-raw"); const s = new Blob([u8]).stream().pipeThrough(cs); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function encodeDesign(withLogo = true) {
  const d = { ...D, logo: D.logo && withLogo ? D.logo : null }; const json = new TextEncoder().encode(JSON.stringify(d));
  try { if (window.CompressionStream) return "z" + b64u(await deflate(json, 0)); } catch {}
  return "j" + b64u(json);
}
async function decodeDesign(s) { const raw = unb64u(s.slice(1)); const u8 = s[0] === "z" ? await deflate(raw, 1) : raw; return JSON.parse(new TextDecoder().decode(u8)); }
const pageUrl = () => (SITE.base_url || (location.origin + location.pathname.replace(/[^/]*$/, ""))) + "design-studio.html";
async function designLink() {
  let code = await encodeDesign(true), logoNote = "";
  if (code.length > 6000) { code = await encodeDesign(false); logoNote = " (logo is in the attached file)"; }
  return { url: pageUrl() + "#d=" + code, logoNote };
}

/* ---------- WhatsApp hand-off ---------- */
function summary() {
  const pr = price(), K = KINDS[D.kind];
  const lines = D.lines.filter(l => l.t.trim()).map(l => `“${l.t}” (${l.font})`).join(", ");
  return [`*${PRODUCTS[D.kind]?.label || D.kind}* × ${pr.q}`, lines && `Text: ${lines}`, D.logo && `Logo: yes (${D.logoPos})`,
    `Shape: ${SHAPES.find(s => s[0] === D.shape)?.[1]}${D.border ? ", raised border" : ""}${K.sizes ? `, size ${D.size}` : ""}`,
    `Colours: ${partsUsed().map(p => `${PARTNAME[p]} ${D.colors[p]}`).join(", ")}`,
    `Size: ${R ? R.pieces.map(p => `${p.size[0].toFixed(0)}×${p.size[1].toFixed(0)} mm`).join(" + ") : ""}`,
    pr.quote ? "Price: please quote (bulk)" : `Price: ${tk(pr.total)} (${tk(pr.unit)} each${pr.off ? `, ${pr.off}% bulk discount` : ""}) + delivery`].filter(Boolean).join("\n");
}
async function upload(file) { // optional: Cloudinary unsigned upload (set in admin → Settings → Design studio)
  if (!CFG.cloudinaryCloud || !CFG.cloudinaryPreset) return "";
  try { const fd = new FormData(); fd.append("file", file); fd.append("upload_preset", CFG.cloudinaryPreset);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CFG.cloudinaryCloud)}/raw/upload`, { method: "POST", body: fd }); const j = await r.json(); return j.secure_url || ""; } catch { return ""; }
}
async function send(kind, extra) {
  if (!R) return;
  const btn = kind === "bulk" ? $("#bulkGo") : $("#sendGo"); btn.disabled = true; const old = btn.textContent; btn.textContent = "Preparing your file…";
  try {
    const file = file3mf(), { url, logoNote } = await designLink(), fileUrl = await upload(file);
    const head = kind === "bulk" ? "Hi Chotto Surprise! I'd like a *bulk quote* for this design:" : "Hi Chotto Surprise! I'd like to order this design:";
    const msg = [head, "", summary(), "", ...extra, "", `Design (opens in your studio): ${url}${logoNote}`, fileUrl ? `3D file (3MF): ${fileUrl}` : `3D file: ${file.name} (attached)`].join("\n");
    const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
    let shared = false;
    if (!fileUrl && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
      try { await navigator.share({ files: [file], text: msg }); shared = true; } catch (e) { if (e && e.name === "AbortError") { btn.disabled = false; btn.textContent = old; return; } }
    }
    if (!shared) { if (!fileUrl) download(file); window.open(wa, "_blank", "noopener"); }
    const done = $(kind === "bulk" ? "#bulkDone" : "#sendDone"); done.hidden = false;
    done.innerHTML = shared ? `In WhatsApp, choose <b>Chotto Surprise (${esc(SITE.phoneDisplay || SITE.phone)})</b> to send the file and details.` :
      fileUrl ? `WhatsApp opened with your design and file link. Just press send.` :
      `Your 3D file <b>${esc(file.name)}</b> was downloaded and WhatsApp opened with your design. Attach the file in the chat (📎) and press send. <a href="${wa}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
    try { const o = JSON.parse(localStorage.getItem("xc_designs") || "[]"); o.unshift({ at: Date.now(), kind: D.kind, url, text: D.lines.map(l => l.t).join(" / ") }); localStorage.setItem("xc_designs", JSON.stringify(o.slice(0, 20))); } catch {}
  } catch (e) { console.error(e); toast("Something went wrong preparing the file. Please try again."); }
  btn.disabled = false; btn.textContent = old;
}

/* ---------- design helper (chat) ---------- */
const SYN = { red: "Red", pink: "Pink", "baby pink": "Baby Pink", "light pink": "Baby Pink", rose: "Pink", orange: "Orange", yellow: "Yellow", green: "Green", blue: "Blue", navy: "Blue", "sky": "Sky Blue", "sky blue": "Sky Blue", "light blue": "Sky Blue", purple: "Purple", violet: "Purple", white: "White", black: "Black", grey: "Grey", gray: "Grey", gold: "Silk Gold", golden: "Silk Gold", silver: "Silk Silver", brown: "Brown", glow: "Glow in the dark",
  লাল: "Red", গোলাপি: "Pink", নীল: "Blue", সবুজ: "Green", হলুদ: "Yellow", সাদা: "White", কালো: "Black", বেগুনি: "Purple", কমলা: "Orange", সোনালি: "Silk Gold" };
const STYLE = { cute: "Fredoka", kids: "Luckiest Guy", child: "Chewy", cursive: "Pacifico", script: "Dancing Script", handwriting: "Caveat", romantic: "Great Vibes", love: "Great Vibes", elegant: "Playfair Display", classy: "Cinzel", royal: "Cinzel", bold: "Anton", strong: "Archivo Black", gaming: "Orbitron", gamer: "Orbitron", tech: "Audiowide", robot: "Orbitron", military: "Black Ops One", comic: "Bangers", graffiti: "Permanent Marker", bangla: "Baloo Da 2", bengali: "Baloo Da 2", বাংলা: "Baloo Da 2", simple: "Poppins", modern: "Montserrat" };
function colorWord(s) { const keys = Object.keys(SYN).sort((a, b) => b.length - a.length); for (const k of keys) if (new RegExp(`(^|[^a-z])${k}([^a-z]|$)`, "i").test(s)) return SYN[k]; for (const f of FIL) if (s.includes(f.name.toLowerCase())) return f.name; return null; }
function partWord(s) { if (/\b(text|letter|letters|name|word|writing|font)\b|লেখা|নাম/.test(s)) return "text"; if (/\b(border|edge|rim|outline)\b/.test(s)) return "border"; if (/\blogo\b/.test(s)) return "logo"; if (/\b(base|background|bg|body|plate|board|back|hearts?|stars?|circles?|keychains?|key ?chains?|tags?|signs?|shapes?|pieces?|hexagons?|badges?|shields?)\b/.test(s)) return "base"; return null; }
function setColor(part, name, log, noContrast) {
  const f = filByName(name); if (!f) return;
  if (f.stock === false) { const alt = inStock.filter(x => x.name !== name).slice(0, 4).map(x => x.name).join(", "); log.push(`${f.name} is out of stock right now. In stock: ${alt}…`); return; }
  const other = partsUsed().filter(p => p !== part).map(p => D.colors[p]);
  if (!other.includes(f.name) && new Set([...other, f.name]).size > MAXC) { log.push(`That would make ${MAXC + 1} colours — the limit is ${MAXC}. Reuse a colour you already have for one part.`); return; }
  if (!partsUsed().includes(part)) { if (part === "border") D.border = true; else if (part === "logo") { log.push("Add a logo first (step 3), then I can colour it."); return; } }
  D.colors[part] = f.name; log.push(`${PARTNAME[part]} → ${f.name}.`);
  if (!noContrast) contrast(part, f, log);
}
// letters must stand out from the base
function contrast(part, f, log) {
  if (D.colors.text === D.colors.base) { const other = part === "text" ? "base" : "text", lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
    const alt = inStock.filter(c => c.name !== f.name).sort((a, b) => Math.abs(lum(b.hex) - lum(f.hex)) - Math.abs(lum(a.hex) - lum(f.hex)))
      .find(c => usedColors().includes(c.name) || usedColors().length < MAXC);
    if (alt) { D.colors[other] = alt.name; log.push(`${PARTNAME[other]} → ${alt.name} so they stand out.`); } }
}
function localBot(msg) {
  const raw = msg.trim(), s = raw.toLowerCase(), log = []; let changed = false;
  const kinds = [[/\b(welcome|door|home|house|family sign|sign)\b/, "sign"], [/\b(desk|name ?plate|office)\b/, "plate"], [/\b(couple|pair|two names|bf|gf|husband|wife)\b/, "couple"], [/\b(bike|car|motor|number plate|key tag|tag)\b/, "tag"], [/\b(logo|company|brand|school|event)\b/, "logo"], [/\b(keychain|key chain|key ring|keyring)\b/, "keychain"]];
  for (const [re, k] of kinds) if (re.test(s)) { if (D.kind !== k) { switchKind(k, false); log.push(`Switched to ${PRODUCTS[k]?.label || k}.`); changed = true; } break; }
  // text in quotes, or after "name is / write / with"
  const q = raw.match(/["“'‘]([^"”'’]{1,40})["”'’]/) || raw.match(/(?:name(?: is)?|write|text(?: is)?|says?|with the name|নাম)\s*[:=]?\s*([A-Za-zঀ-৿0-9 .&-]{1,30}?)(?=\s+(?:in|with|on|and|font|color|colour|heart|star|circle)\b|[,.!?]|$)/i);
  if (q && q[1].trim()) { const parts = q[1].split(/\s*(?:&|\+| and )\s*/); if (D.kind === "couple" && parts.length >= 2) { D.lines[0].t = parts[0]; D.lines[1].t = parts[1]; } else D.lines[activeLine].t = q[1].trim(); log.push(`Text set to “${q[1].trim()}”.`); changed = true; }
  // fonts
  const fn = FONTS.find(f => s.includes(f.n.toLowerCase())); let st = null; for (const k in STYLE) if (s.includes(k)) { st = STYLE[k]; break; }
  if (fn || st) { const f = fn ? fn.n : st; D.lines.forEach(l => l.font = f); if (/Vibes|Sacramento|Allura|Satisfy/.test(f)) D.bold = Math.max(D.bold, .35); log.push(`Font → ${f}.`); changed = true; }
  // shapes
  const shp = [[/heart|হার্ট/, "heart"], [/star/, "star"], [/circle|round(?!ed)/, "circle"], [/hex/, "hex"], [/capsule|pill/, "capsule"], [/rect|square|rounded/, "rect"], [/shield/, "shield"], [/flower|badge/, "badge"], [/follow|outline shape|letter shape/, "outline"]];
  for (const [re, k] of shp) if (re.test(s)) { D.shape = k; log.push(`Shape → ${SHAPES.find(x => x[0] === k)[1]}.`); changed = true; break; }
  if (/no border|without border|remove border/.test(s)) { D.border = false; log.push("Border removed."); changed = true; } else if (/\bborder\b/.test(s) && !colorWord(s)) { D.border = true; log.push("Raised border added."); changed = true; }
  // sizes
  const mm = s.match(/(\d{1,2}(?:\.\d)?)\s*mm/); if (mm) { D.h = clamp(+mm[1], 5, 40); log.push(`Letter height → ${D.h} mm.`); changed = true; }
  else if (/bigger|larger|increase|বড়/.test(s)) { D.h = clamp(+(D.h * 1.15).toFixed(1), 5, 40); log.push(`Bigger letters: ${D.h} mm.`); changed = true; }
  else if (/smaller|decrease|ছোট/.test(s)) { D.h = clamp(+(D.h / 1.15).toFixed(1), 5, 40); log.push(`Smaller letters: ${D.h} mm.`); changed = true; }
  const qty = s.match(/(\d{2,5})\s*(pcs|pieces|pc|keychains|units)/); if (qty) { D.qty = +qty[1]; log.push(`Quantity → ${D.qty}.`); changed = true; }
  // colours: split into clauses so "pink base and white text" works
  const done = new Set(); let last = null;
  for (const cl of s.split(/,| and |;|\bwith\b|\bon\b/)) { const c = colorWord(cl); if (!c) continue;
    let p = partWord(cl) || (/\b(letters?|text)\b/.test(s) && !/\b(base|background)\b/.test(cl) ? "text" : null) || "base";
    if (done.has(p)) p = ["base", "text", "border"].find(x => !done.has(x)) || p;  // "black and gold sign" → black base, gold letters
    done.add(p); setColor(p, c, log, true); last = p; changed = true; }
  if (last && D.colors.text === D.colors.base) { const f = filByName(D.colors[last]); if (f) contrast(done.has("text") && done.has("base") ? "text" : last, f, log); }
  if (/colou?rs?.*(available|stock|have)|which colou?r|কি কি রং/.test(s)) log.push(`In stock now: ${inStock.map(f => f.name).join(", ")}. You can use up to ${MAXC} colours.`);
  if (/price|cost|how much|দাম/.test(s)) { const p = price(); log.push(p.quote ? "That's a bulk order — press “Bulk / company quote” and we'll send a special price." : `This design is ${tk(p.total)} (${tk(p.unit)} each) plus delivery.`); }
  if (/idea|suggest|help|what should|recommend|gift/.test(s) && !changed) log.push(
    /birthday/.test(s) ? "Birthday idea: name in Pacifico on a heart, Baby Pink base + White letters + Silk Gold border." :
    /eid/.test(s) ? "Eid idea: “Eid Mubarak” + name in Cinzel on a star shape, Green base + Silk Gold letters." :
    /company|office|brand/.test(s) ? "For a company: upload your logo (step 3), circle shape, your brand colours, then press “Bulk / company quote”." :
    "Try: “pink heart keychain with Nusrat in cursive”, “black and gold welcome sign for The Rahman Family”, or “blue bike tag with DHAKA METRO 12-3456”.");
  if (!log.length) log.push("I can change the text, font, shape, size and colours. Try: “make the letters white”, “use a cute font”, “heart shape”, “bigger”.");
  return { reply: log.join(" "), changed };
}
async function botAsk(text) {
  addMsg("me", text);
  if (CFG.aiEndpoint) {
    try {
      const r = await fetch(CFG.aiEndpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: text, design: { ...D, logo: !!D.logo }, colours: FIL.map(f => ({ name: f.name, inStock: f.stock !== false })), fonts: FONTS.map(f => f.n), shapes: SHAPES.map(s => s[0]), kinds: Object.keys(KINDS), maxColors: MAXC }) });
      const j = await r.json();
      if (j && j.reply) {
        if (j.design && typeof j.design === "object") { const n = j.design; if (n.kind && KINDS[n.kind] && n.kind !== D.kind) switchKind(n.kind, false);
          ["h", "space", "bold", "shape", "border", "size", "qty", "hole"].forEach(k => { if (n[k] !== undefined) D[k] = n[k]; });
          if (Array.isArray(n.lines)) n.lines.forEach((l, i) => { if (D.lines[i] && l) { if (typeof l.t === "string") D.lines[i].t = l.t; if (FONT[l.font]) D.lines[i].font = l.font; } });
          if (n.colors) for (const p in n.colors) if (PARTNAME[p]) { const log = []; setColor(p, n.colors[p], log); }
          refreshAll(); }
        addMsg("bot", j.reply); return;
      }
    } catch {}
  }
  const { reply, changed } = localBot(text); if (changed) refreshAll(); addMsg("bot", reply);
}
function addMsg(who, text) { const m = $("#botMsgs"); m.insertAdjacentHTML("beforeend", `<p class="${who}">${esc(text)}</p>`); m.scrollTop = m.scrollHeight; }

/* ---------- events ---------- */
function switchKind(k, render = true) {
  const keepColors = D.colors, keepText = D.lines.map(l => l.t);
  D = Object.assign(newDesign(k), { colors: keepColors, qty: D.qty });
  if (keepText[0] && k !== "sign" && k !== "plate") D.lines[0].t = keepText[0];
  if (KINDS[k].logo && logoImg && keepColors) {} // logo kept below
  if (render) { buildAll(); update(); }
}
function refreshAll() { buildAll(); update(); }
$("#stKinds").addEventListener("click", e => { const b = e.target.closest("[data-kind]"); if (!b) return; const lg = D.logo; switchKind(b.dataset.kind, false); if (lg) D.logo = lg; buildAll(); update(); });
$("#stLines").addEventListener("input", e => { const i = e.target.dataset.line; if (i === undefined) return; D.lines[i].t = e.target.value; activeLine = +i; clearTimeout(window.__ft); window.__ft = setTimeout(buildFonts, 300); update(false); });
$("#stLines").addEventListener("focusin", e => { if (e.target.dataset.line !== undefined) { activeLine = +e.target.dataset.line; buildFonts(); } });
$("#stFontCats").addEventListener("click", e => { const b = e.target.closest("[data-fcat]"); if (b) { fontCat = b.dataset.fcat; buildFonts(); } });
$("#stFonts").addEventListener("click", e => { const b = e.target.closest("[data-font]"); if (!b) return; const f = b.dataset.font;
  if (D.lines.length > 1 && !e.shiftKey && activeLine >= 0 && document.activeElement !== b) {}
  if (D.lines.length > 1) D.lines[activeLine].font = f; else D.lines[0].font = f;
  if (/Vibes|Sacramento|Allura|Satisfy/.test(f)) D.bold = Math.max(D.bold, .35); syncInputs(); buildFonts(); update(false); });
$("#stSize").addEventListener("input", e => { D.h = +e.target.value; $("#oSize").textContent = D.h + " mm"; update(false); });
$("#stSpace").addEventListener("input", e => { D.space = +e.target.value; $("#oSpace").textContent = D.space; update(false); });
$("#stBold").addEventListener("input", e => { D.bold = +e.target.value; $("#oBold").textContent = D.bold + " mm"; update(false); });
$("#stShapes").addEventListener("click", e => { const b = e.target.closest("[data-shape]"); if (!b) return; D.shape = b.dataset.shape; buildShapes(); update(false); });
$("#stHole").addEventListener("change", e => { D.hole = e.target.value; update(false); });
$("#stBorder").addEventListener("change", e => { const want = e.target.checked; if (want && !usedColors().includes(D.colors.border) && usedColors().length >= MAXC) D.colors.border = D.colors.text; D.border = want; update(); });
$("#stSizeOpt").addEventListener("change", e => { D.size = e.target.value; update(false); });
$("#stParts").addEventListener("click", e => { const b = e.target.closest("[data-col]"); if (!b) return;
  const log = []; if (b.classList.contains("off")) { toast(`${esc(b.dataset.col)} is out of stock right now.`); return; }
  setColor(b.dataset.part, b.dataset.col, log); if (log[0] && !log[0].includes("→")) toast(esc(log[0])); update(); });
$("#stQty").addEventListener("input", e => { D.qty = clamp(Math.round(+e.target.value || 1), 1, 100000); update(false); });
$$("[data-qd]").forEach(b => b.addEventListener("click", () => { D.qty = clamp(D.qty + +b.dataset.qd, 1, 100000); $("#stQty").value = D.qty; update(false); }));
$("#stLogo").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 8e6) { toast("That image is over 8 MB — please use a smaller one."); return; }
  try { await loadLogo(f); if (usedColors().length > MAXC) D.colors.logo = D.colors.text; buildAll(); update(); } catch { toast("Couldn't read that image. Try a PNG or JPG."); } e.target.value = ""; });
$("#stLogoAdd").addEventListener("click", () => { $("#stLogoBox").hidden = false; $("#stLogoAdd").hidden = true; $("#stLogo").click(); });
$("#stLogoH").addEventListener("input", e => { D.logoH = +e.target.value; $("#oLogoH").textContent = D.logoH + " mm"; update(false); });
$("#stLogoPos").addEventListener("change", e => { D.logoPos = e.target.value; update(false); });
$("#stLogoCut").addEventListener("input", async e => { D.logo.cut = +e.target.value; await prepLogo(); update(false); });
$("#stLogoInv").addEventListener("change", async e => { D.logo.inv = e.target.checked; await prepLogo(); update(false); });
$("#stLogoDel").addEventListener("click", () => { D.logo = null; logoImg = null; buildAll(); update(); });
$$("[data-view]").forEach(b => b.addEventListener("click", () => { const v = b.dataset.view; $$("[data-view]").forEach(x => x.setAttribute("aria-selected", x === b)); $("#stCanvas").hidden = v !== "2d"; $("#st3d").hidden = v !== "3d"; if (v === "3d") show3d(); else drawPreview(); }));
$("#dl3mf").addEventListener("click", () => { if (R) download(file3mf()); });
$("#dlstl").addEventListener("click", () => { if (R) download(fileStl()); });
const dlg = id => { const d = $(id); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); };
$("#stSend").addEventListener("click", () => { $("#sendDone").hidden = true; $("#sendSum").textContent = summary(); dlg("#dlgSend"); });
$("#stBulk").addEventListener("click", () => { $("#bulkDone").hidden = true; $("#bkQty").value = Math.max(D.qty, +(CFG.bulk?.[0]?.min) || 10); dlg("#dlgBulk"); });
$$("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
$("#sendForm").addEventListener("submit", e => { e.preventDefault(); const f = new FormData(e.target);
  if (!String(f.get("name")).trim() || !/^01\d{9}$/.test(String(f.get("phone")).replace(/\D/g, "").replace(/^880/, "0"))) { $("#sendErr").hidden = false; return; } $("#sendErr").hidden = true;
  send("order", [`Name: ${f.get("name")}`, `Phone: ${f.get("phone")}`, `Delivery: ${f.get("area")}`, f.get("note") && `Note: ${f.get("note")}`].filter(Boolean)); });
$("#bulkForm").addEventListener("submit", e => { e.preventDefault(); const f = new FormData(e.target); D.qty = Math.max(1, +f.get("qty") || 1); $("#stQty").value = D.qty; update(false);
  if (!String(f.get("name")).trim()) { $("#bulkErr").hidden = false; return; } $("#bulkErr").hidden = true;
  send("bulk", [`Name / organisation: ${f.get("name")}`, `Quantity: ${f.get("qty")}`, f.get("date") && `Needed by: ${f.get("date")}`, f.get("note") && `Note: ${f.get("note")}`].filter(Boolean)); });
$("#botBtn").addEventListener("click", () => { const p = $("#bot"); p.hidden = !p.hidden; if (!p.hidden) { if (!$("#botMsgs").children.length) addMsg("bot", "Hi! Tell me what you'd like and I'll set it up — e.g. “pink heart keychain with Nusrat in cursive”. I can also tell you which colours are in stock."); $("#botIn").focus(); } });
$("#botX").addEventListener("click", () => { $("#bot").hidden = true; });
$("#botForm").addEventListener("submit", e => { e.preventDefault(); const t = $("#botIn").value.trim(); if (!t) return; $("#botIn").value = ""; botAsk(t); });
$("#botSugg").addEventListener("click", e => { const b = e.target.closest("button"); if (b) botAsk(b.textContent); });

/* ---------- start ---------- */
(async () => {
  const m = location.hash.match(/[#&]d=([\w-]+)/);
  if (m) { try { const d = await decodeDesign(m[1]); if (d && KINDS[d.kind]) { D = Object.assign(newDesign(d.kind), d); await prepLogo();
    $("#stReceived").hidden = false; } } catch (e) { console.warn("bad design link", e); } }
  const k = new URLSearchParams(location.search).get("type"); if (!m && k && KINDS[k]) D = newDesign(k);
  buildAll(); run();
})();
window.__studio = { get design() { return D; }, set design(v) { D = v; refreshAll(); }, meshes: () => meshes(), file3mf, fileStl, localBot, run, encodeDesign, decodeDesign, price, get R() { return R; } };
})();
