/* Xeno Minds × Chotto Surprise — store logic (no framework, no backend needed) */
{
const S = window.SITE, P = window.PRODUCTS || [];
const ROOT = document.body.dataset.root || "";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
P.forEach(p => { p.art = String(p.art).replace(/__ROOT__/g, ROOT); });
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const tk = n => "৳" + Math.round(n).toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const wa = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
window.XC = { tk, esc, wa, byId };

/* ---------- analytics (only if IDs are set in config.js) ---------- */
function track(ev, data) {
  try { if (window.gtag) gtag("event", ev, data); } catch {}
  try { if (window.fbq) fbq("track", ({add_to_cart:"AddToCart",purchase:"Purchase",begin_checkout:"InitiateCheckout",view_item:"ViewContent"})[ev] || ev, data); } catch {}
}
if (S.ga4) {
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + S.ga4; document.head.append(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); }; gtag("js", new Date()); gtag("config", S.ga4);
}
if (S.pixel) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq("init", S.pixel); fbq("track", "PageView");
}

/* ---------- toast ---------- */
const toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.append(toastEl);
let tt; function toast(html) { toastEl.innerHTML = html; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("on"), 3200); }

/* ---------- cart ---------- */
const cart = {
  items() { return store.get("xc_cart", []).filter(i => byId[i.id]); },
  save(it) { store.set("xc_cart", it); badge(); dispatchEvent(new CustomEvent("xc:cart", { detail: it })); },
  add(id, v = "", q = 1) {
    const it = this.items(), f = it.find(i => i.id === id && i.v === v);
    if (f) f.q = Math.min(99, f.q + q); else it.push({ id, v, q });
    this.save(it); track("add_to_cart", { currency: "BDT", value: byId[id].price * q, items: [{ item_id: id, item_name: byId[id].name }] });
  },
  setQ(idx, q) { const it = this.items(); if (q <= 0) it.splice(idx, 1); else it[idx].q = Math.min(99, q); this.save(it); },
  count() { return this.items().reduce((a, i) => a + i.q, 0); },
  subtotal() { return this.items().reduce((a, i) => a + byId[i.id].price * i.q, 0); },
  clear() { this.save([]); }
};
window.XC.cart = cart;
function badge() { $$(".ct").forEach(b => { const n = cart.count(); b.textContent = n; b.classList.toggle("on", n > 0); }); }
badge();
/* the account script (account.js) merges a signed-in customer's saved cart and fires this */
addEventListener("xc:synced", () => { badge(); if (document.body.dataset.page === "cart" || location.pathname.endsWith("/cart.html")) location.reload(); });

function flyTo(fromEl) {
  const target = $("#cartBtn"); if (!fromEl || !target || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
  const d = document.createElement("div"); d.className = "fly";
  d.style.left = a.left + a.width / 2 - 23 + "px"; d.style.top = a.top + a.height / 2 - 23 + "px"; document.body.append(d);
  requestAnimationFrame(() => { d.style.transform = `translate(${b.left - a.left - a.width / 2 + 23}px,${b.top - a.top - a.height / 2 + 23}px) scale(.3)`; d.style.opacity = ".3"; });
  setTimeout(() => { d.remove(); target.classList.remove("bump"); void target.offsetWidth; target.classList.add("bump"); }, 700);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]"); if (!b) return;
  e.preventDefault(); const p = byId[b.dataset.add]; if (!p) return;
  if (p.variants && p.variants.length && !b.dataset.v) { location.href = ROOT + p.url; return; }
  cart.add(p.id, b.dataset.v || "", +(b.dataset.q || 1)); flyTo(b);
  toast(`Added <b>${esc(p.name)}</b> &nbsp;<a href="${ROOT}cart.html">View cart →</a>`);
});

/* ---------- header: menu + search ---------- */
const nav = $(".nav"), mb = $(".menu-btn");
mb && mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
const sb = $("#sbox"), si = $("#sq"), sr = $("#sres");
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
function search(q) {
  q = q.toLowerCase().trim(); if (!q) return P.slice(0, 6);
  const qt = q.split(/\s+/);
  return P.map(p => {
    const hay = (p.name + " " + p.tags + " " + p.cat + " " + p.brandName).toLowerCase(), words = hay.split(/[^a-z0-9ঀ-৿]+/);
    let s = 0;
    for (const t of qt) { if (hay.includes(t)) s += 3; else if (t.length > 3 && words.some(w => w.length > 3 && lev(t, w) <= (t.length > 6 ? 2 : 1))) s += 2; else s -= 2; }
    return [s, p];
  }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 8);
}
function renderSearch() {
  const r = search(si.value);
  sr.innerHTML = r.length ? r.map((p, i) => `<a href="${ROOT + p.url}" class="${i ? "" : "act"}"><span class="th">${p.art}</span><span><b>${esc(p.name)}</b><br><small class="muted">${esc(p.brandName)} · ${esc(p.cat)}</small></span><span class="pr">${tk(p.price)}</span></a>`).join("")
    : `<div class="none">No match for “${esc(si.value)}”. Try “sensor”, “ESP32” or “keychain” — or <a href="${wa("Hi! I'm looking for: " + si.value)}">ask us on WhatsApp</a>; we source rare parts too.</div>`;
}
function openSearch() { sb.classList.add("open"); si.value = ""; renderSearch(); setTimeout(() => si.focus(), 30); }
function closeSearch() { sb.classList.remove("open"); }
$$("[data-search]").forEach(b => b.addEventListener("click", openSearch));
if (sb) {
  sb.addEventListener("click", e => { if (e.target === sb) closeSearch(); });
  si.addEventListener("input", renderSearch);
  si.addEventListener("keydown", e => {
    const links = $$("a", sr), i = links.findIndex(a => a.classList.contains("act"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length; links.forEach((a, k) => a.classList.toggle("act", k === n)); links[n]?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter" && links[i]) location.href = links[i].href;
  });
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeSearch(); nav?.classList.remove("open"); }
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});

/* ---------- reveal + tilt ---------- */
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .12 });
$$(".rv").forEach(el => io.observe(el));
if (matchMedia("(hover:hover)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
  $$(".tilt").forEach(el => {
    el.addEventListener("mousemove", e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`; });
    el.addEventListener("mouseleave", () => el.style.transform = "");
  });
}

/* ---------- shop filters (static cards, filtered in place) ---------- */
$$("[data-shop]").forEach(shop => {
  const grid = $(".grid", shop), cards = $$(".card", grid), st = { cat: "all", sort: "pop", stock: false, max: Infinity };
  function apply() {
    let vis = cards.filter(c => (st.cat === "all" || c.dataset.cat === st.cat) && (!st.stock || c.dataset.stock !== "0") && +c.dataset.price <= st.max);
    cards.forEach(c => c.hidden = !vis.includes(c));
    const o = [...cards].sort((a, b) => st.sort === "lo" ? a.dataset.price - b.dataset.price : st.sort === "hi" ? b.dataset.price - a.dataset.price : st.sort === "new" ? b.dataset.new - a.dataset.new : a.dataset.pop - b.dataset.pop);
    o.forEach(c => grid.append(c));
    const n = $(".cnt", shop); if (n) n.textContent = vis.length + (vis.length === 1 ? " product" : " products");
  }
  $$(".chip[data-cat]", shop).forEach(ch => ch.addEventListener("click", () => { $$(".chip[data-cat]", shop).forEach(c => c.setAttribute("aria-pressed", c === ch)); st.cat = ch.dataset.cat; apply(); }));
  $("[name=sort]", shop)?.addEventListener("change", e => { st.sort = e.target.value; apply(); });
  $("[name=stock]", shop)?.addEventListener("change", e => { st.stock = e.target.checked; apply(); });
  $("[name=max]", shop)?.addEventListener("change", e => { st.max = +e.target.value || Infinity; apply(); });
  apply();
});

/* ---------- product page ---------- */
const pp = $("[data-product]");
if (pp) {
  const p = byId[pp.dataset.product]; let v = p.variants?.[0]?.name || "", q = 1;
  track("view_item", { currency: "BDT", value: p.price, items: [{ item_id: p.id, item_name: p.name }] });
  const main = $(".gal .main"), thumbs = $$(".gal .thumbs button");
  thumbs.forEach(t => t.addEventListener("click", () => { main.innerHTML = t.innerHTML; thumbs.forEach(x => x.setAttribute("aria-pressed", x === t)); }));
  main?.addEventListener("mousemove", e => { const s = $("svg, img", main); if (!s) return; const r = main.getBoundingClientRect(); s.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; s.style.transform = "scale(1.8)"; });
  main?.addEventListener("mouseleave", () => { const s = $("svg, img", main); if (s) s.style.transform = ""; });
  $$(".opt", pp).forEach(o => o.addEventListener("click", () => { $$(".opt", pp).forEach(x => x.setAttribute("aria-pressed", x === o)); v = o.dataset.v; $("#vsel").textContent = v; }));
  const qi = $(".qty input", pp);
  $$(".qty button", pp).forEach(b => b.addEventListener("click", () => { q = Math.max(1, Math.min(99, (+qi.value || 1) + +b.dataset.d)); qi.value = q; }));
  qi?.addEventListener("change", () => { q = Math.max(1, Math.min(99, parseInt(qi.value) || 1)); qi.value = q; });
  const doAdd = el => { cart.add(p.id, v, q); flyTo(el); toast(`Added <b>${esc(p.name)}</b>${v ? " (" + esc(v) + ")" : ""} &nbsp;<a href="${ROOT}cart.html">View cart →</a>`); };
  $$("[data-addp]").forEach(b => b.addEventListener("click", () => doAdd(b)));
  $$("[data-buynow]").forEach(b => b.addEventListener("click", () => { cart.add(p.id, v, q); location.href = ROOT + "checkout.html"; }));
  const wq = $("[data-waq]"); wq && (wq.href = wa(`Hi! I want to ask about: ${p.name} (${location.href})`));
  $$(".tabs button").forEach(t => t.addEventListener("click", () => { $$(".tabs button").forEach(x => x.setAttribute("aria-selected", x === t)); $$(".tp").forEach(x => x.hidden = x.id !== t.getAttribute("aria-controls")); }));
  $$("[data-fbt]").forEach(b => b.addEventListener("click", () => { b.dataset.fbt.split(",").forEach(id => cart.add(id)); flyTo(b); toast(`Bundle added &nbsp;<a href="${ROOT}cart.html">View cart →</a>`); }));
  const sticky = $(".sticky-buy"), mainBuy = $(".buy");
  if (sticky && mainBuy) new IntersectionObserver(([e]) => sticky.classList.toggle("on", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(mainBuy);
}

/* ---------- cart page ---------- */
const cv = $("#cartView");
function shipFee(zone, sub) { if (S.freeShipOver && sub >= S.freeShipOver) return 0; return S.delivery[zone] ?? S.delivery.outside; }
function coupon(code, sub) { const c = S.coupons[(code || "").toUpperCase().trim()]; if (!c) return null; if (sub < (c.min || 0)) return { err: `Needs a subtotal of ${tk(c.min)}` }; return { off: c.type === "pct" ? Math.round(sub * c.v / 100) : c.v, label: c.label }; }
function itemRow(it, i, editable) {
  const p = byId[it.id];
  return `<div class="ci"><a class="th" href="${ROOT + p.url}" aria-label="${esc(p.name)}">${p.art}</a><div><div class="nm">${esc(p.name)}</div><div class="vr">${it.v ? esc(it.v) + " · " : ""}${tk(p.price)} each${p.stock === "pre" ? " · Pre-order" : ""}</div>
  ${editable ? `<div style="display:flex;gap:14px;align-items:center;margin-top:6px"><span class="qty"><button data-i="${i}" data-d="-1" aria-label="Decrease">−</button><input value="${it.q}" aria-label="Quantity" data-iq="${i}" inputmode="numeric"><button data-i="${i}" data-d="1" aria-label="Increase">+</button></span><button class="rm" data-rm="${i}">Remove</button></div>` : `<div class="vr">Qty ${it.q}</div>`}</div><b class="price" style="font-size:17px">${tk(p.price * it.q)}</b></div>`;
}
function renderCart() {
  const it = cart.items();
  if (!it.length) { cv.innerHTML = `<div class="empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg><h2>Your cart is empty</h2><p class="muted">Robotics parts or a sweet gift — start here.</p><div class="cta" style="justify-content:center"><a class="btn" href="${ROOT}xenominds.html">Shop Xeno Minds</a><a class="btn pink" href="${ROOT}chotto-surprise.html">Shop Chotto Surprise</a></div></div>`; return; }
  const sub = cart.subtotal(), left = S.freeShipOver - sub;
  cv.innerHTML = `<div class="co" style="padding-top:8px"><div class="cl">${it.map((x, i) => itemRow(x, i, true)).join("")}</div>
  <aside class="sum"><h3 style="margin:0">Order summary</h3><div class="r"><span>Subtotal</span><b>${tk(sub)}</b></div><div class="r muted"><span>Delivery</span><span>Calculated at checkout</span></div>
  ${S.freeShipOver ? `<div class="note">${left > 0 ? `Add <b>${tk(left)}</b> more for free delivery.` : "🎉 You've unlocked free delivery!"}</div>` : ""}
  <a class="btn" href="${ROOT}checkout.html">Checkout</a><a class="btn ghost" href="${ROOT}xenominds.html">Continue shopping</a></aside></div>`;
}
if (cv) {
  renderCart();
  cv.addEventListener("click", e => { const b = e.target.closest("[data-d]"), r = e.target.closest("[data-rm]"); const it = cart.items();
    if (b) { const i = +b.dataset.i; cart.setQ(i, it[i].q + +b.dataset.d); renderCart(); }
    if (r) { cart.setQ(+r.dataset.rm, 0); renderCart(); } });
  cv.addEventListener("change", e => { const q = e.target.closest("[data-iq]"); if (q) { cart.setQ(+q.dataset.iq, parseInt(q.value) || 0); renderCart(); } });
}

/* ---------- checkout ---------- */
const cf = $("#checkout");
if (cf) {
  const it = cart.items();
  if (!it.length) { cf.innerHTML = `<div class="empty"><h2>Nothing to check out yet</h2><a class="btn" href="${ROOT}index.html">Go shopping</a></div>`; }
  else {
    track("begin_checkout", { currency: "BDT", value: cart.subtotal() });
    $("#coItems").innerHTML = it.map((x, i) => itemRow(x, i, false)).join("");
    const dist = $("#district"); dist.innerHTML = `<option value="">Select district</option>` + S.districts.map(d => `<option>${d}</option>`).join("");
    const fill = () => { const saved = store.get("xc_addr", {}); ["name", "phone", "address", "district"].forEach(k => { if (saved[k] && cf.elements[k] && !cf.elements[k].value) { cf.elements[k].value = saved[k]; cf.elements[k].dispatchEvent(new Event("change", { bubbles: true })); } }); };
    fill(); addEventListener("xc:profile", fill);
    const zoneWrap = $("#zoneWrap");
    let cp = null;
    function zone() { const d = dist.value; if (d === "Dhaka") return cf.elements.dzone.value; if (["Gazipur", "Narayanganj"].includes(d)) return "sub"; return "outside"; }
    function calc() {
      zoneWrap.hidden = dist.value !== "Dhaka";
      const sub = cart.subtotal(), fee = dist.value ? shipFee(zone(), sub) : null, off = cp && !cp.err ? cp.off : 0, tot = sub - off + (fee || 0);
      $("#sSub").textContent = tk(sub); $("#sShip").textContent = fee === null ? "Select district" : fee === 0 ? "FREE" : tk(fee);
      $("#sDisc").parentElement.hidden = !off; $("#sDisc").textContent = "−" + tk(off); $("#sTot").textContent = tk(tot);
      const pm = cf.elements.pay.value, mob = pm === "bkash" || pm === "nagad";
      $("#mfs").hidden = !mob;
      if (mob) $("#mfsTxt").innerHTML = `Open ${pm === "bkash" ? "bKash" : "Nagad"} → <b>Send Money</b> to <b>${S[pm]}</b> (${pm === "bkash" ? "bKash" : "Nagad"} Personal) → amount <b>${tk(tot)}</b> → reference: your phone number. Then enter the Transaction ID below.`;
      return { sub, fee, off, tot };
    }
    cf.addEventListener("input", calc); cf.addEventListener("change", calc);
    $("#applyCp").addEventListener("click", () => { cp = coupon(cf.elements.coupon.value, cart.subtotal()); $("#cpMsg").textContent = !cp ? "Code not valid." : cp.err ? cp.err : `Applied: ${cp.label}`; $("#cpMsg").style.color = cp && !cp.err ? "var(--ok)" : "var(--bad)"; if (cp?.err) cp = null; calc(); });
    calc();
    cf.addEventListener("submit", e => {
      e.preventDefault();
      if (cf.elements.website.value) return; // honeypot: bots fill this
      const f = cf.elements, er = {}, phone = f.phone.value.replace(/[\s-]/g, "").replace(/^\+?88/, "");
      if (f.name.value.trim().length < 2) er.name = "Please enter your name.";
      if (!/^01[3-9]\d{8}$/.test(phone)) er.phone = "Enter a valid 11-digit BD mobile number (01XXXXXXXXX).";
      if (!f.district.value) er.district = "Select your district.";
      if (f.address.value.trim().length < 8) er.address = "Please write your full address (house, road, area).";
      const pm = f.pay.value;
      if ((pm === "bkash" || pm === "nagad") && !/^[A-Za-z0-9]{8,12}$/.test(f.trx.value.trim())) er.trx = "Enter the Transaction ID from your payment SMS.";
      $$(".err", cf).forEach(x => x.textContent = er[x.dataset.for] || "");
      const first = Object.keys(er)[0]; if (first) { f[first].focus(); return; }
      const t = calc(), d = new Date(), pad = n => String(n).padStart(2, "0");
      const id = `XC-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const items = cart.items().map(x => ({ ...x, name: byId[x.id].name, price: byId[x.id].price }));
      const order = { id, at: d.toLocaleString("en-GB"), items, ...t, pay: pm, trx: f.trx.value.trim(), name: f.name.value.trim(), phone, district: f.district.value, zone: zone(), address: f.address.value.trim(), note: f.note.value.trim(), coupon: cp && !cp.err ? f.coupon.value.toUpperCase() : "" };
      store.set("xc_addr", { name: order.name, phone, address: order.address, district: order.district });
      const orders = store.get("xc_orders", []); orders.unshift(order); store.set("xc_orders", orders.slice(0, 30));
      dispatchEvent(new CustomEvent("xc:order", { detail: order }));
      const payName = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" }[pm];
      const msg = `🛒 NEW ORDER ${id}\n\n${items.map(x => `• ${x.name}${x.v ? " (" + x.v + ")" : ""} × ${x.q} = ${tk(x.price * x.q)}`).join("\n")}\n\nSubtotal: ${tk(t.sub)}${t.off ? `\nDiscount (${order.coupon}): −${tk(t.off)}` : ""}\nDelivery: ${t.fee ? tk(t.fee) : "FREE"}\nTOTAL: ${tk(t.tot)}\n\nPayment: ${payName}${order.trx ? " · TrxID " + order.trx : ""}\n\nName: ${order.name}\nPhone: ${phone}\nAddress: ${order.address}, ${order.district}${order.note ? "\nNote: " + order.note : ""}`;
      if (S.formspree) { try { fetch(S.formspree, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ order: id, message: msg, phone }) }).catch(() => {}); } catch {} }
      track("purchase", { transaction_id: id, currency: "BDT", value: t.tot, shipping: t.fee || 0 });
      cart.clear();
      cf.innerHTML = `<div class="empty rv in" style="max-width:620px;margin:0 auto"><svg viewBox="0 0 24 24" fill="none" stroke="#3ddc84" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="m7 12.5 3.2 3.2L17 9"/></svg>
        <h2>One last step: send your order</h2><p>Your order <b>${id}</b> is ready. Tap below to send it to us on WhatsApp — we confirm every order personally${pm === "cod" ? " and call before dispatching Cash on Delivery orders" : ""}.</p>
        <p><a class="btn wa" href="${wa(msg)}" target="_blank" rel="noopener">Send order on WhatsApp</a></p>
        <p class="muted" style="font-size:14px">No WhatsApp? Call or SMS <b>${S.phoneDisplay}</b> with your order ID. You can see this order anytime under <a href="${ROOT}orders.html">My orders</a>.</p></div>`;
      scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* ---------- my orders ---------- */
const ov = $("#ordersView");
if (ov) {
  const o = store.get("xc_orders", []);
  ov.innerHTML = o.length ? o.map(x => `<div class="ci" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="nm">${esc(x.id)} <span class="muted" style="font-weight:400">· ${esc(x.at)}</span></div><div class="vr">${x.items.map(i => esc(i.name) + " × " + i.q).join(", ")}</div><div class="vr">${esc({ cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" }[x.pay])} · ${esc(x.district)}</div>
    <a class="btn sm wa" style="margin-top:8px" href="${wa(`Hi! What's the status of my order ${x.id}?`)}" target="_blank" rel="noopener">Ask for status</a></div><b class="price">${tk(x.tot)}</b></div>`).join("")
    : `<div class="empty"><h2>No orders on this device yet</h2><p class="muted">Orders you place from this browser show up here.</p><a class="btn" href="${ROOT}index.html">Start shopping</a></div>`;
}

/* ---------- custom / bulk order form (Chotto) ---------- */
const cu = $("#customForm");
cu && cu.addEventListener("submit", e => {
  e.preventDefault(); const f = cu.elements; if (f.website.value) return;
  const ph = f.phone.value.replace(/[\s-]/g, "").replace(/^\+?88/, "");
  const er = $(".err", cu);
  if (f.name.value.trim().length < 2 || !/^01[3-9]\d{8}$/.test(ph)) { er.textContent = "Please add your name and a valid 01XXXXXXXXX number."; return; }
  er.textContent = "";
  const m = `🎁 CUSTOM ORDER REQUEST\nType: ${f.kind.value}\nQuantity: ${f.qty.value}\nText / name on item: ${f.text.value}\nColours: ${f.colors.value}\nNeeded by: ${f.date.value || "flexible"}\nDetails: ${f.details.value}\n\nName: ${f.name.value}\nPhone: ${ph}`;
  const a = $("#customSend"); a.href = wa(m); a.hidden = false; a.focus();
  toast("Request ready — tap “Send on WhatsApp” to send it.");
});

/* ---------- copy buttons ---------- */
$$("[data-copy]").forEach(b => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied!"; } catch { b.textContent = b.dataset.copy; } }));
$$("[data-year]").forEach(y => y.textContent = new Date().getFullYear());
}
