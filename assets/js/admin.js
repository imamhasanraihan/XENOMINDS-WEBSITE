/* Store admin: edit _src/products.json and _src/config.json in the GitHub repo.
   One "Save & publish" = one git commit (data + any new photos). The GitHub Action then rebuilds and deploys the site. */
{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tk = n => "৳" + Math.round(+n || 0).toLocaleString("en-IN");
const store = { get(k, d) { try { const v = localStorage.getItem(k) ?? sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v, persist) { try { (persist ? localStorage : sessionStorage).setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch {} } };
const S = { mode: null, gh: null, products: [], config: {}, base: {}, sel: null, dirty: false, cfgDirty: false, uploads: new Map(), previews: new Map(), tab: "products" };
const ART = {}; (window.PRODUCTS || []).forEach(p => ART[p.id] = p.art);
let tt; function toast(m) { const t = $("#toastA"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3500); }

/* ---------- GitHub API ---------- */
const enc64 = str => { const b = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const dec64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), c => c.charCodeAt(0)));
async function api(path, opts = {}) {
  const r = await fetch("https://api.github.com" + path, { ...opts, headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + S.gh.token, "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) } });
  if (!r.ok) { let m = ""; try { m = (await r.json()).message; } catch {} throw new Error(`${r.status} ${m || r.statusText}`); }
  return r.status === 204 ? null : r.json();
}
const repo = () => `/repos/${encodeURIComponent(S.gh.owner)}/${encodeURIComponent(S.gh.repo)}`;
async function getFile(path) { const f = await api(`${repo()}/contents/${path}?ref=${encodeURIComponent(S.gh.branch)}`); return { text: dec64(f.content), sha: f.sha }; }

/* ---------- login / load ---------- */
async function connect(gh, persist) {
  S.gh = gh; $("#loginErr").textContent = "";
  try {
    const [p, c] = await Promise.all([getFile("_src/products.json"), getFile("_src/config.json")]);
    S.products = JSON.parse(p.text); S.config = JSON.parse(c.text); S.base = { products: p.sha, config: c.sha }; S.mode = "gh";
    store.set("xc_admin_gh", gh, persist); start();
  } catch (e) {
    $("#loginErr").textContent = /401|403/.test(e.message) ? "GitHub refused the token. Check it has Contents: Read and write on this repository." : /404/.test(e.message) ? "Couldn't find _src/products.json in that repository/branch. Check the names, and that you uploaded the whole site." : "Couldn't connect: " + e.message;
  }
}
async function demo() {
  try {
    const [p, c] = await Promise.all(["assets/data/products.json", "assets/data/config.json"].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })));
    S.products = p; S.config = c; S.mode = "demo"; start();
  } catch (e) { $("#loginErr").textContent = "Couldn't load the demo data (" + e.message + ")."; }
}
function start() {
  $("#login").hidden = true; $("#app").hidden = false; $("#saveBar").hidden = false; $("#logout").hidden = S.mode !== "gh";
  const m = $("#mode"); m.className = "pill " + (S.mode === "gh" ? "ok" : "warn");
  m.textContent = S.mode === "gh" ? `Connected · ${S.gh.owner}/${S.gh.repo}` : "Demo — changes are not saved";
  S.sel = S.products[0]?.id; renderAll();
}
$("#loginForm").addEventListener("submit", e => { e.preventDefault(); connect({ owner: $("#gOwner").value.trim(), repo: $("#gRepo").value.trim(), branch: $("#gBranch").value.trim(), token: $("#gToken").value.trim() }, $("#gRemember").checked); });
$("#demoBtn").addEventListener("click", demo);
$("#logout").addEventListener("click", () => { if (S.dirty && !armed("logout")) return; store.del("xc_admin_gh"); location.reload(); });
const saved = store.get("xc_admin_gh", null); if (saved) { ["owner", "repo", "branch"].forEach(k => $("#g" + k[0].toUpperCase() + k.slice(1)).value = saved[k]); connect(saved, !!localStorage.getItem("xc_admin_gh")); }
addEventListener("beforeunload", e => { if (S.dirty || S.cfgDirty) { e.preventDefault(); e.returnValue = ""; } });

// two-click confirmation instead of confirm(), which some viewers block
const armedAt = {}; function armed(key, btn) { const now = Date.now(); if (armedAt[key] && now - armedAt[key] < 4000) { delete armedAt[key]; return true; } armedAt[key] = now; if (btn) { const t = btn.textContent; btn.textContent = "Click again to confirm"; setTimeout(() => btn.textContent = t, 4000); } else toast("Click again to confirm."); return false; }

/* ---------- helpers ---------- */
const cur = () => S.products.find(p => p.id === S.sel);
const slug = s => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "product";
const uniqueId = (base, except) => { let id = base, n = 2; while (S.products.some(p => p.id === id && p !== except)) id = `${base}-${n++}`; return id; };
const thumbHTML = p => { const im = p.images?.[0]; return im ? `<img src="${esc(S.previews.get(im) || im)}" alt="">` : (ART[p.id] ? ART[p.id].replace(/__ROOT__/g, "") : ""); };
const stockTxt = s => s === "order" ? "on order" : s === "pre" ? "pre-order" : s === "svc" ? "quote" : +s === 0 ? "sold out" : `${s} in stock`;
function markDirty(cfg) { if (cfg) S.cfgDirty = true; else S.dirty = true; $("#saveMsg").textContent = S.mode === "demo" ? "Demo: changes stay in this tab only." : "You have unsaved changes."; $("#saveMsg").style.color = "var(--warn)"; }

/* ---------- product list ---------- */
function renderList() {
  const q = $("#q").value.toLowerCase().trim(), fb = $("#fBrand").value, fc = $("#fCat").value;
  const cats = [...new Set(S.products.map(p => p.cat))].sort(); const sel = $("#fCat");
  sel.innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option${c === fc ? " selected" : ""}>${esc(c)}</option>`).join("");
  const list = S.products.filter(p => (!fb || p.brand === fb) && (!fc || p.cat === fc) && (!q || (p.name + " " + p.id + " " + p.tags).toLowerCase().includes(q)));
  $("#count").textContent = `${list.length} / ${S.products.length}`;
  $("#plist").innerHTML = list.map(p => `<button class="pi" data-id="${esc(p.id)}" aria-current="${p.id === S.sel}"><span class="th">${thumbHTML(p)}</span><span><span class="n">${esc(p.name)}${p._new ? '<span class="dot" title="New, not saved yet"></span>' : ""}</span><span class="m">${esc(p.brand === "xeno" ? "Xeno Minds" : "Chotto")} · ${esc(p.cat)} · ${esc(stockTxt(p.stock))}</span></span><span class="pr">${tk(p.price)}</span></button>`).join("") || `<p class="empty2">No products match.</p>`;
}
$("#plist").addEventListener("click", e => { const b = e.target.closest(".pi"); if (!b) return; S.sel = b.dataset.id; renderList(); renderEditor(); $("#editor").scrollIntoView({ block: "start", behavior: "smooth" }); });
["#q", "#fBrand", "#fCat"].forEach(s => $(s).addEventListener("input", renderList));
$("#newBtn").addEventListener("click", () => {
  const p = { id: uniqueId("new-product"), brand: $("#fBrand").value || "xeno", cat: $("#fCat").value || "Sensors", art: "misc:breadboard", price: 0, compare: 0, stock: "order", new: 1, name: "New product", short: "", desc: [""], feats: [], specs: [], faq: [], variants: [], fbt: [], images: [], tags: "", bn: "", _new: true };
  S.products.unshift(p); S.sel = p.id; markDirty(); renderAll(); $("#e_name")?.focus(); $("#e_name")?.select();
});

/* ---------- product editor ---------- */
const rowsSpec = (rows, cls, a, b, phA, phB) => rows.map((r, i) => `<div class="rowE ${cls}" data-i="${i}"><input data-c="0" value="${esc(r[0])}" placeholder="${phA}" aria-label="${phA}"><input data-c="1" value="${esc(r[1])}" placeholder="${phB}" aria-label="${phB}"><button type="button" class="x" data-del aria-label="Remove row">×</button></div>`).join("");
function renderEditor() {
  const p = cur(), ed = $("#editor");
  if (S.tab === "settings") return renderSettings();
  if (!p) { ed.innerHTML = `<p class="empty2">Pick a product on the left, or add a new one.</p>`; return; }
  const stockMode = typeof p.stock === "number" || /^\d+$/.test(p.stock) ? "num" : p.stock;
  const action = p.quote ? "quote" : p.custom ? "custom" : "cart";
  const arts = [...new Set(S.products.map(x => x.art))].sort();
  ed.innerHTML = `
  <div class="sh" style="margin-bottom:14px"><div><p class="muted" style="margin:0">${p._new ? "New product" : "Editing"}</p><h2 style="margin:0">${esc(p.name)}</h2></div>
  <div class="cta">${p._new ? "" : `<a class="btn sm ghost" href="products/${esc(p.id)}.html" target="_blank" rel="noopener">View page</a>`}<button class="btn sm ghost" id="dupBtn">Duplicate</button><button class="btn sm danger" id="delBtn">Delete</button></div></div>
  <div class="sec"><h2>Photos</h2><div class="photos" id="photos">${(p.images || []).map((im, i) => `<div class="ph"><img src="${esc(S.previews.get(im) || im)}" alt="">${i === 0 ? '<span class="tag">Main</span>' : ""}<div class="b"><button type="button" data-mv="-1" data-i="${i}" aria-label="Move left">‹</button><button type="button" data-rm="${i}" aria-label="Remove photo">🗑</button><button type="button" data-mv="1" data-i="${i}" aria-label="Move right">›</button></div></div>`).join("")}
  <label class="ph add">+ Add photos<br><small>JPG/PNG, auto-resized</small><input type="file" id="phIn" accept="image/*" multiple hidden></label></div>
  <p class="muted" style="font-size:13px;margin:10px 0 0">${p.images?.length ? "The first photo is the main one." : "No photo yet — the drawn illustration is shown. Use your own photos only."}</p></div>
  <div class="sec"><h2>Basics</h2>
  <div class="fld"><label for="e_name">Product name</label><input id="e_name" data-k="name" value="${esc(p.name)}"></div>
  <div class="g2"><div class="fld"><label for="e_id">Page address (ID) <small>${p._new ? "letters, numbers and -" : "changing it breaks old links"}</small></label><input id="e_id" value="${esc(p.id)}" ${p._new ? "" : "readonly"}></div>
  <div class="fld"><label for="e_cat">Category</label><input id="e_cat" data-k="cat" value="${esc(p.cat)}" list="catList"><datalist id="catList">${[...new Set(S.products.map(x => x.cat))].map(c => `<option value="${esc(c)}">`).join("")}</datalist></div></div>
  <div class="g3"><div class="fld"><label for="e_brand">Brand</label><select id="e_brand" data-k="brand"><option value="xeno"${p.brand === "xeno" ? " selected" : ""}>Xeno Minds</option><option value="chotto"${p.brand === "chotto" ? " selected" : ""}>Chotto Surprise</option></select></div>
  <div class="fld"><label for="e_price">Price (৳)</label><input id="e_price" data-k="price" data-num type="number" min="0" step="1" inputmode="numeric" value="${esc(p.price)}"></div>
  <div class="fld"><label for="e_cmp">Old price (৳) <small>for “Save ৳…”, 0 = none</small></label><input id="e_cmp" data-k="compare" data-num type="number" min="0" step="1" inputmode="numeric" value="${esc(p.compare || 0)}"></div></div>
  <div class="g3"><div class="fld"><label for="e_stockMode">Stock</label><select id="e_stockMode"><option value="num"${stockMode === "num" ? " selected" : ""}>In stock (quantity)</option><option value="order"${stockMode === "order" ? " selected" : ""}>Available on order</option><option value="pre"${stockMode === "pre" ? " selected" : ""}>Pre-order</option><option value="svc"${stockMode === "svc" ? " selected" : ""}>Made to order / service</option></select></div>
  <div class="fld"><label for="e_qty">Quantity <small>0 = sold out</small></label><input id="e_qty" type="number" min="0" step="1" inputmode="numeric" value="${stockMode === "num" ? esc(p.stock) : ""}" ${stockMode === "num" ? "" : "disabled"}></div>
  <div class="fld"><label for="e_action">Buy button</label><select id="e_action"><option value="cart"${action === "cart" ? " selected" : ""}>Add to cart</option><option value="quote"${action === "quote" ? " selected" : ""}>Get quote (3D print page)</option><option value="custom"${action === "custom" ? " selected" : ""}>Custom request form</option></select></div></div>
  <label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="e_new" style="width:18px;min-height:0;height:18px"${p.new ? " checked" : ""}> Show a “New” badge</label></div>
  <div class="sec"><h2>Description</h2>
  <div class="fld"><label for="e_short">Short line <small>shown near the price and in Google results</small></label><textarea id="e_short" data-k="short" rows="2">${esc(p.short)}</textarea></div>
  <div class="fld"><label for="e_desc">Full description <small>leave an empty line between paragraphs</small></label><textarea id="e_desc" rows="7">${esc((p.desc || []).join("\n\n"))}</textarea></div>
  <div class="fld"><label for="e_feats">Key features <small>one per line</small></label><textarea id="e_feats" rows="4">${esc((p.feats || []).join("\n"))}</textarea></div>
  <div class="fld"><label for="e_bn">Bangla description</label><textarea id="e_bn" data-k="bn" rows="2" class="bn">${esc(p.bn)}</textarea></div>
  <div class="fld"><label for="e_tags">Search words <small>helps your site search and Google, e.g. “oled display i2c 128x64”</small></label><input id="e_tags" data-k="tags" value="${esc(p.tags)}"></div></div>
  <div class="sec"><h2>Specifications</h2><div class="rows" id="specs">${rowsSpec(p.specs || [], "", 0, 1, "Name (e.g. Voltage)", "Value (e.g. 5 V)")}</div><button type="button" class="btn sm ghost" data-add="specs" style="margin-top:10px">+ Add spec</button></div>
  <div class="sec"><h2>Options <small class="muted" style="font-weight:400">(e.g. colour, RPM, size — same price)</small></h2><div class="rows" id="variants">${(p.variants || []).map((v, i) => `<div class="rowE v" data-i="${i}"><input data-c="0" value="${esc(v[0])}" placeholder="Option name" aria-label="Option name"><input data-c="1" type="color" value="${esc(v[1] || "#ffd400")}" title="Colour swatch (optional)" aria-label="Colour swatch"${v[1] ? "" : ' data-none="1"'}><button type="button" class="x" data-del aria-label="Remove option">×</button></div>`).join("")}</div><button type="button" class="btn sm ghost" data-add="variants" style="margin-top:10px">+ Add option</button></div>
  <div class="sec"><h2>Questions &amp; answers</h2><div class="rows" id="faq">${rowsSpec(p.faq || [], "", 0, 1, "Question", "Answer")}</div><button type="button" class="btn sm ghost" data-add="faq" style="margin-top:10px">+ Add question</button></div>
  <div class="sec"><h2>More</h2><div class="g2">
  <div class="fld"><label for="e_fbt">“Frequently bought together” <small>product IDs, comma separated</small></label><input id="e_fbt" value="${esc((p.fbt || []).join(", "))}" list="idList"><datalist id="idList">${S.products.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</datalist></div>
  <div class="fld"><label for="e_art">Illustration <small>used when there is no photo</small></label><input id="e_art" data-k="art" value="${esc(p.art)}" list="artList"><datalist id="artList">${arts.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div></div></div>`;
  bindEditor(p);
}
function bindEditor(p) {
  const ed = $("#editor");
  $$("[data-k]", ed).forEach(el => el.addEventListener("input", () => { p[el.dataset.k] = el.dataset.num !== undefined ? Math.max(0, Math.round(+el.value || 0)) : el.value; markDirty(); if (["name", "price", "cat", "brand"].includes(el.dataset.k)) renderList(); }));
  $("#e_id").addEventListener("change", e => { const id = uniqueId(slug(e.target.value), p); const old = p.id; p.id = id; e.target.value = id; S.sel = id; S.products.forEach(x => x.fbt = (x.fbt || []).map(f => f === old ? id : f)); markDirty(); renderList(); });
  $("#e_name").addEventListener("change", () => { if (p._new && /^new-product/.test(p.id)) { const id = uniqueId(slug(p.name), p); p.id = id; S.sel = id; $("#e_id").value = id; renderList(); } });
  $("#e_desc").addEventListener("input", e => { p.desc = e.target.value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean); markDirty(); });
  $("#e_feats").addEventListener("input", e => { p.feats = e.target.value.split("\n").map(s => s.trim()).filter(Boolean); markDirty(); });
  $("#e_fbt").addEventListener("change", e => { p.fbt = e.target.value.split(",").map(s => s.trim()).filter(Boolean); markDirty(); });
  $("#e_new").addEventListener("change", e => { if (e.target.checked) p.new = 1; else delete p.new; markDirty(); });
  $("#e_action").addEventListener("change", e => { delete p.quote; delete p.custom; if (e.target.value !== "cart") p[e.target.value] = true; markDirty(); });
  const sm = $("#e_stockMode"), qty = $("#e_qty");
  const setStock = () => { if (sm.value === "num") { qty.disabled = false; p.stock = Math.max(0, Math.round(+qty.value || 0)); } else { qty.disabled = true; p.stock = sm.value; } markDirty(); renderList(); };
  sm.addEventListener("change", () => { if (sm.value === "num" && qty.value === "") qty.value = 10; setStock(); }); qty.addEventListener("input", setStock);
  // spec / faq / variant rows
  const rowsOf = id => id === "specs" ? (p.specs ||= []) : id === "faq" ? (p.faq ||= []) : (p.variants ||= []);
  ["specs", "faq", "variants"].forEach(id => {
    const box = $("#" + id);
    box.addEventListener("input", e => { const row = e.target.closest(".rowE"); if (!row) return; const arr = rowsOf(id), i = +row.dataset.i, c = +e.target.dataset.c;
      arr[i][c] = e.target.value; if (id === "variants" && c === 1) delete e.target.dataset.none; markDirty(); });
    box.addEventListener("click", e => { if (!e.target.closest("[data-del]")) return; rowsOf(id).splice(+e.target.closest(".rowE").dataset.i, 1); markDirty(); renderEditor(); });
  });
  $$("[data-add]", ed).forEach(b => b.addEventListener("click", () => { rowsOf(b.dataset.add).push(b.dataset.add === "variants" ? ["", ""] : ["", ""]); markDirty(); renderEditor(); const rows = $$(`#${b.dataset.add} .rowE input`); rows[rows.length - 2]?.focus(); }));
  // photos
  $("#photos").addEventListener("click", e => {
    const mv = e.target.closest("[data-mv]"), rm = e.target.closest("[data-rm]");
    if (mv) { const i = +mv.dataset.i, j = i + +mv.dataset.mv; if (j < 0 || j >= p.images.length) return; [p.images[i], p.images[j]] = [p.images[j], p.images[i]]; markDirty(); renderEditor(); renderList(); }
    if (rm) { const [gone] = p.images.splice(+rm.dataset.rm, 1); S.uploads.delete(gone); markDirty(); renderEditor(); renderList(); }
  });
  $("#phIn").addEventListener("change", async e => {
    const files = [...e.target.files]; if (!files.length) return; toast(`Preparing ${files.length} photo${files.length > 1 ? "s" : ""}…`);
    for (const [n, f] of files.entries()) {
      try { const dataUrl = await resize(f, 1200); const path = `assets/img/uploads/${p.id}-${Date.now().toString(36)}${n}.jpg`;
        S.uploads.set(path, dataUrl.split(",")[1]); S.previews.set(path, dataUrl); (p.images ||= []).push(path); }
      catch { toast(`Couldn't read ${f.name}.`); }
    }
    markDirty(); renderEditor(); renderList();
  });
  $("#dupBtn").addEventListener("click", () => { const c = JSON.parse(JSON.stringify(p)); c.id = uniqueId(p.id + "-copy"); c.name = p.name + " (copy)"; c._new = true; S.products.splice(S.products.indexOf(p) + 1, 0, c); S.sel = c.id; markDirty(); renderAll(); });
  $("#delBtn").addEventListener("click", e => { if (!armed("del-" + p.id, e.currentTarget)) return; const i = S.products.indexOf(p); S.products.splice(i, 1); S.products.forEach(x => x.fbt = (x.fbt || []).filter(f => f !== p.id)); (p.images || []).forEach(im => S.uploads.delete(im)); S.sel = S.products[Math.min(i, S.products.length - 1)]?.id; markDirty(); renderAll(); toast("Product deleted — press Save & publish to make it permanent."); });
}
function resize(file, max) {
  return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .85)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); }; img.src = url; });
}

/* ---------- settings ---------- */
function renderSettings() {
  const c = S.config, d = c.delivery || {}, cp = Object.entries(c.coupons || {});
  const f = (k, label, hint = "", type = "text") => `<div class="fld"><label for="c_${k}">${label}${hint ? ` <small>${hint}</small>` : ""}</label><input id="c_${k}" data-ck="${k}" type="${type}" value="${esc(c[k] ?? "")}"></div>`;
  $("#editor").innerHTML = `<div class="sec"><h2>Contact &amp; payments</h2><div class="g2">${f("phone", "Phone", "01XXXXXXXXX")}${f("phoneDisplay", "Phone as shown", "e.g. 01612-215356")}${f("whatsapp", "WhatsApp number", "with 880, no +")}${f("email", "Email", "blank = hidden", "email")}${f("bkash", "bKash number (Send Money)")}${f("nagad", "Nagad number (Send Money)")}</div></div>
  <div class="sec"><h2>Delivery charges (৳)</h2><div class="g2"><div class="fld"><label for="d_inside">Inside Dhaka city</label><input id="d_inside" data-dk="inside" type="number" min="0" value="${esc(d.inside)}"></div><div class="fld"><label for="d_sub">Dhaka suburbs</label><input id="d_sub" data-dk="sub" type="number" min="0" value="${esc(d.sub)}"></div><div class="fld"><label for="d_outside">Outside Dhaka</label><input id="d_outside" data-dk="outside" type="number" min="0" value="${esc(d.outside)}"></div>${f("freeShipOver", "Free delivery over (৳)", "0 = off", "number")}</div></div>
  <div class="sec"><h2>Coupons</h2><div class="rows" id="coupons">${cp.map(([code, v], i) => `<div class="rowE c" data-i="${i}"><input data-f="code" value="${esc(code)}" placeholder="CODE" aria-label="Code"><select data-f="type" aria-label="Type"><option value="pct"${v.type === "pct" ? " selected" : ""}>% off</option><option value="flat"${v.type !== "pct" ? " selected" : ""}>৳ off</option></select><input data-f="v" type="number" min="0" value="${esc(v.v)}" aria-label="Amount"><input data-f="min" type="number" min="0" value="${esc(v.min || 0)}" aria-label="Minimum order" title="Minimum order (৳)"><input data-f="label" value="${esc(v.label || "")}" placeholder="Shown to customer" aria-label="Label"><button type="button" class="x" data-del aria-label="Remove coupon">×</button></div>`).join("")}</div><p class="muted" style="font-size:13px">Columns: code · type · amount · minimum order (৳) · text shown to the customer.</p><button type="button" class="btn sm ghost" id="addCp">+ Add coupon</button></div>
  ${printSettings()}
  ${studioSettings()}
  <div class="sec"><h2>Links &amp; tracking</h2><div class="g2">${f("facebook_xeno", "Xeno Minds Facebook URL", "", "url")}${f("facebook_chotto", "Chotto Surprise Facebook URL", "", "url")}${f("community_url", "Next Gen Robotics BD group link", "", "url")}${f("youtube", "YouTube URL", "", "url")}${f("ga4", "Google Analytics 4 ID", "G-XXXXXXX")}${f("gsc", "Google Search Console code", "the content=\"…\" part")}${f("pixel", "Meta Pixel ID")}${f("formspree", "Formspree URL", "optional: orders by email", "url")}${f("base_url", "Site address", "change only with a custom domain", "url")}</div></div>
  <div class="sec" id="fbSec"><h2>Customer sign-in (Firebase)</h2><p class="muted" style="font-size:13px;margin-top:-6px">Paste the web-app settings from your free Firebase project (Project settings → Your apps). Blank = customers' details are only remembered on their own device.</p><div class="g2">${["apiKey", "authDomain", "projectId", "appId"].map(k => `<div class="fld"><label for="fb_${k}">${k}</label><input id="fb_${k}" data-fb="${k}" value="${esc((c.firebase || {})[k] || "")}"></div>`).join("")}</div></div>`;
  $$("[data-ck]").forEach(el => el.addEventListener("input", () => { S.config[el.dataset.ck] = el.type === "number" ? Math.max(0, +el.value || 0) : el.value.trim(); markDirty(true); }));
  $$("[data-dk]").forEach(el => el.addEventListener("input", () => { (S.config.delivery ||= {})[el.dataset.dk] = Math.max(0, +el.value || 0); markDirty(true); }));
  const syncCp = () => { const o = {}; $$("#coupons .rowE").forEach(r => { const g = k => $(`[data-f=${k}]`, r).value; const code = g("code").toUpperCase().replace(/\s/g, ""); if (code) o[code] = { type: g("type"), v: +g("v") || 0, min: +g("min") || 0, label: g("label") }; }); S.config.coupons = o; markDirty(true); };
  $("#coupons").addEventListener("input", syncCp); $("#coupons").addEventListener("change", syncCp);
  $("#coupons").addEventListener("click", e => { if (e.target.closest("[data-del]")) { e.target.closest(".rowE").remove(); syncCp(); } });
  $("#addCp").addEventListener("click", () => { S.config.coupons = { ...(S.config.coupons || {}), ["NEWCODE" + (Object.keys(S.config.coupons || {}).length + 1)]: { type: "pct", v: 5, min: 0, label: "5% off" } }; markDirty(true); renderSettings(); });
  bindStudioSettings(); bindPrintSettings();
  $$("[data-fb]").forEach(el => el.addEventListener("input", () => { (S.config.firebase ||= {})[el.dataset.fb] = el.value.trim(); markDirty(true); }));
}
/* ---------- 3D printing prices ---------- */
function printSettings() {
  const pr = S.config.print ||= { materials: {}, setup: 60, minPrice: 150, maxSize: 220 }, m = Object.entries(pr.materials || {});
  return `<div class="sec" id="printSec"><h2>3D printing prices</h2><p class="muted" style="font-size:13px;margin-top:-6px">Price per gram for each filament. The quote page multiplies the model's weight by this price, then adds the setup fee.</p>
  <div class="rows" id="mats">${m.map(([n, v]) => `<div class="rowE m"><input data-mf="name" value="${esc(n)}" aria-label="Material name"><input data-mf="perGram" type="number" step="0.5" min="0" value="${esc(v.perGram)}" aria-label="Price per gram (৳)" title="৳ per gram"><input data-mf="density" type="number" step="0.01" min="0.5" value="${esc(v.density)}" aria-label="Density g/cm³" title="Density g/cm³"><button type="button" class="x" data-delm aria-label="Remove material">×</button></div>`).join("")}</div>
  <p class="muted" style="font-size:13px">Columns: material · ৳ per gram · density (g/cm³).</p><button type="button" class="btn sm ghost" id="addMat">+ Add material</button>
  <div class="g2" style="margin-top:14px"><div class="fld"><label for="pr_setup">Setup fee per part (৳)</label><input id="pr_setup" data-pk="setup" type="number" min="0" value="${esc(pr.setup)}"></div><div class="fld"><label for="pr_min">Minimum price (৳)</label><input id="pr_min" data-pk="minPrice" type="number" min="0" value="${esc(pr.minPrice)}"></div><div class="fld"><label for="pr_max">Largest print size (mm)</label><input id="pr_max" data-pk="maxSize" type="number" min="0" value="${esc(pr.maxSize)}"></div></div></div>`;
}
function bindPrintSettings() {
  const pr = S.config.print; if (!pr || !$("#printSec")) return;
  const sync = () => { const o = {}; $$("#mats .rowE").forEach(r => { const n = $("[data-mf=name]", r).value.trim(); if (n) o[n] = { perGram: Math.max(0, +$("[data-mf=perGram]", r).value || 0), density: +$("[data-mf=density]", r).value || 1.24 }; }); pr.materials = o; markDirty(true); };
  $("#mats").addEventListener("input", sync);
  $("#mats").addEventListener("click", e => { if (e.target.closest("[data-delm]")) { e.target.closest(".rowE").remove(); sync(); } });
  $("#addMat").addEventListener("click", () => { pr.materials = { ...(pr.materials || {}), ["New material " + (Object.keys(pr.materials || {}).length + 1)]: { perGram: 5, density: 1.24 } }; markDirty(true); renderSettings(); });
  $$("[data-pk]").forEach(el => el.addEventListener("input", () => { pr[el.dataset.pk] = Math.max(0, +el.value || 0); markDirty(true); }));
}
/* ---------- design studio settings (colours in stock, prices) ---------- */
function studioSettings() {
  const st = S.config.studio ||= { maxColors: 4, filaments: [], products: {}, extraColor: 30, logoFee: 60, bulk: [], quoteOver: 100 };
  const P = st.products || {}, fil = st.filaments || [];
  const num = (k, label, hint = "") => `<div class="fld"><label for="st_${k}">${label}${hint ? ` <small>${hint}</small>` : ""}</label><input id="st_${k}" data-sk="${k}" type="number" min="0" value="${esc(st[k] ?? "")}"></div>`;
  const txt = (k, label, hint = "") => `<div class="fld"><label for="st_${k}">${label}${hint ? ` <small>${hint}</small>` : ""}</label><input id="st_${k}" data-sk="${k}" value="${esc(st[k] ?? "")}"></div>`;
  return `<div class="sec" id="studioSec"><h2>Design studio — colours in stock</h2><p class="muted" style="font-size:13px;margin-top:-6px">Untick a colour when the filament runs out; customers will see it crossed out and can't pick it. Changes go live after you press Save &amp; publish.</p>
  <div class="rows" id="fils">${fil.map((f, i) => `<div class="rowE f" data-i="${i}"><input type="color" data-ff="hex" value="${esc(f.hex)}" aria-label="Colour"><input data-ff="name" value="${esc(f.name)}" aria-label="Colour name"><label class="ck"><input type="checkbox" data-ff="stock"${f.stock !== false ? " checked" : ""}> In stock</label><button type="button" class="x" data-delf aria-label="Remove colour">×</button></div>`).join("")}</div>
  <button type="button" class="btn sm ghost" id="addFil">+ Add colour</button>
  <div class="g2" style="margin-top:14px">${num("maxColors", "Max colours per design")}${num("extraColor", "Extra per colour above 2 (৳)")}${num("logoFee", "Logo fee (৳)")}${num("quoteOver", "Ask for a quote from (pcs)")}</div>
  <h3 style="margin:16px 0 8px;font-size:15px">Starting prices (৳)</h3><div class="g2">${Object.entries(P).map(([k, v]) => `<div class="fld"><label for="sp_${k}">${esc(v.label || k)}</label><input id="sp_${k}" data-sp="${k}" type="number" min="0" value="${esc(v.price)}"></div>`).join("")}</div>
  <div class="fld" style="margin-top:10px"><label for="st_bulk">Bulk discounts <small>pieces:percent, e.g. 10:10, 50:20</small></label><input id="st_bulk" value="${esc((st.bulk || []).map(b => b.min + ":" + b.off).join(", "))}"></div>
  <h3 style="margin:16px 0 8px;font-size:15px">Optional connections</h3><div class="g2">${txt("aiEndpoint", "AI helper address", "blank = built-in helper")}${txt("cloudinaryCloud", "Cloudinary cloud name", "auto-upload 3D files")}${txt("cloudinaryPreset", "Cloudinary unsigned preset")}</div></div>`;
}
function bindStudioSettings() {
  const st = S.config.studio; if (!st || !$("#studioSec")) return;
  const syncF = () => { st.filaments = $$("#fils .rowE").map(r => ({ name: $("[data-ff=name]", r).value.trim(), hex: $("[data-ff=hex]", r).value, stock: $("[data-ff=stock]", r).checked })).filter(f => f.name); markDirty(true); };
  $("#fils").addEventListener("input", syncF); $("#fils").addEventListener("change", syncF);
  $("#fils").addEventListener("click", e => { if (e.target.closest("[data-delf]")) { e.target.closest(".rowE").remove(); syncF(); } });
  $("#addFil").addEventListener("click", () => { st.filaments = [...(st.filaments || []), { name: "New colour", hex: "#888888", stock: true }]; markDirty(true); renderSettings(); });
  $$("[data-sk]").forEach(el => el.addEventListener("input", () => { st[el.dataset.sk] = el.type === "number" ? Math.max(0, +el.value || 0) : el.value.trim(); markDirty(true); }));
  $$("[data-sp]").forEach(el => el.addEventListener("input", () => { (st.products[el.dataset.sp] ||= {}).price = Math.max(0, +el.value || 0); markDirty(true); }));
  $("#st_bulk").addEventListener("input", e => { st.bulk = e.target.value.split(",").map(x => x.split(":").map(n => +n.trim())).filter(([a, b]) => a > 0 && b >= 0 && b < 100).map(([min, off]) => ({ min, off })); markDirty(true); });
}
$$(".tabsA button").forEach(b => b.addEventListener("click", () => { S.tab = b.dataset.tab; $$(".tabsA button").forEach(x => x.setAttribute("aria-selected", x === b)); $(".side").style.display = S.tab === "settings" ? "none" : ""; $("#app").style.gridTemplateColumns = S.tab === "settings" ? "1fr" : ""; renderEditor(); }));

/* ---------- validate + save (one commit) ---------- */
function validate() {
  const ids = new Set();
  for (const p of S.products) {
    if (!p.name?.trim()) return `A product has no name (${p.id}).`;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id)) return `“${p.name}” has an invalid page address: ${p.id}`;
    if (ids.has(p.id)) return `Two products share the address ${p.id}.`; ids.add(p.id);
    if (!(p.price >= 0)) return `“${p.name}” needs a price.`;
  }
  return "";
}
const clean = () => S.products.map(p => { const q = { ...p }; delete q._new; q.specs = (q.specs || []).filter(r => r[0] || r[1]); q.faq = (q.faq || []).filter(r => r[0] || r[1]);
  q.variants = (q.variants || []).filter(v => v[0]).map(v => [v[0], v[1] || ""]); return q; });
$("#saveBtn").addEventListener("click", async () => {
  const msg = $("#saveMsg"), btn = $("#saveBtn");
  if (!S.dirty && !S.cfgDirty) { toast("Nothing to save."); return; }
  const bad = validate(); if (bad) { msg.textContent = bad; msg.style.color = "var(--bad)"; return; }
  if (S.mode !== "gh") { msg.textContent = "Demo mode: connect with your GitHub token to publish changes."; msg.style.color = "var(--warn)"; return; }
  btn.disabled = true; msg.style.color = "var(--muted)";
  try {
    msg.textContent = "Checking for changes made elsewhere…";
    const [p0, c0] = await Promise.all([getFile("_src/products.json"), getFile("_src/config.json")]);
    if (p0.sha !== S.base.products || (S.cfgDirty && c0.sha !== S.base.config)) throw new Error("The products were changed somewhere else since you opened this page. Copy your edits, reload, and try again.");
    const products = clean(), used = new Set(products.flatMap(p => p.images || []));
    const files = [{ path: "_src/products.json", b64: enc64(JSON.stringify(products, null, 1) + "\n") }];
    if (S.cfgDirty) files.push({ path: "_src/config.json", b64: enc64(JSON.stringify(S.config, null, 1) + "\n") });
    for (const [path, b64] of S.uploads) if (used.has(path)) files.push({ path, b64 });
    const ref = await api(`${repo()}/git/ref/heads/${encodeURIComponent(S.gh.branch)}`), head = ref.object.sha;
    const commit = await api(`${repo()}/git/commits/${head}`);
    const tree = [];
    for (const [i, f] of files.entries()) { msg.textContent = `Uploading ${i + 1} of ${files.length}…`; const b = await api(`${repo()}/git/blobs`, { method: "POST", body: JSON.stringify({ content: f.b64, encoding: "base64" }) }); tree.push({ path: f.path, mode: "100644", type: "blob", sha: b.sha }); }
    msg.textContent = "Publishing…";
    const t = await api(`${repo()}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree }) });
    const n = S.products.filter(p => p._new).length, ups = files.length - 1 - (S.cfgDirty ? 1 : 0);
    const c = await api(`${repo()}/git/commits`, { method: "POST", body: JSON.stringify({ message: `Store admin: update products${n ? `, add ${n}` : ""}${ups ? `, ${ups} photo${ups > 1 ? "s" : ""}` : ""}${S.cfgDirty ? ", settings" : ""}`, tree: t.sha, parents: [head] }) });
    await api(`${repo()}/git/refs/heads/${encodeURIComponent(S.gh.branch)}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
    const [p1, c1] = await Promise.all([getFile("_src/products.json"), getFile("_src/config.json")]); S.base = { products: p1.sha, config: c1.sha };
    S.products.forEach(p => delete p._new); S.uploads.clear(); S.dirty = S.cfgDirty = false;
    msg.innerHTML = `Saved ✓ Your site is rebuilding and will be live in about 1–2 minutes. <a href="https://github.com/${esc(S.gh.owner)}/${esc(S.gh.repo)}/actions" target="_blank" rel="noopener" style="color:var(--y)">Watch progress</a>`; msg.style.color = "var(--ok)";
    renderList();
  } catch (e) { msg.textContent = "Not saved: " + e.message; msg.style.color = "var(--bad)"; }
  finally { btn.disabled = false; }
});
$("#discardBtn").addEventListener("click", e => { if (!S.dirty && !S.cfgDirty) return; if (!armed("discard", e.currentTarget)) return; location.reload(); });

function renderAll() { renderList(); renderEditor(); }
}
