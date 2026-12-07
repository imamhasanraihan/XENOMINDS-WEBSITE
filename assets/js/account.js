/* Customer accounts: sign in with Google, Facebook, email or phone (Firebase), keep the cart and
   delivery details in the customer's account, and fill the checkout in for them.
   Without Firebase settings it still remembers details on this device. */
(() => {
const S = window.SITE || {}, FB = S.firebase || {}, ROOT = document.body.dataset.root || "";
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const ON = !!(FB.apiKey && FB.authDomain && FB.projectId);
const BASE = "https://www.gstatic.com/firebasejs/10.12.2/";
const page = $("#acct"), checkout = $("#checkout");
let F = null, user = null, pushT = null, failed = false;

async function boot() {
  if (!ON) return null;
  if (F) return F;
  const [app, auth, fs] = await Promise.all([import(BASE + "firebase-app.js"), import(BASE + "firebase-auth.js"), import(BASE + "firebase-firestore.js")]);
  const a = app.initializeApp({ apiKey: FB.apiKey, authDomain: FB.authDomain, projectId: FB.projectId, appId: FB.appId || undefined });
  F = { auth, fs, au: auth.getAuth(a), db: fs.getFirestore(a) };
  F.au.useDeviceLanguage();
  auth.onAuthStateChanged(F.au, u => { user = u; if (u) { store.set("xc_signed", 1); pull(); } else store.del("xc_signed"); mark(); render(); });
  return F;
}

/* ---------- merge local + account data ---------- */
const key = i => i.id + "|" + (i.v || "");
function mergeCart(a = [], b = []) {
  const m = new Map(); [...a, ...b].forEach(i => { const k = key(i), o = m.get(k); m.set(k, o ? { ...o, q: Math.max(o.q, i.q) } : { id: i.id, v: i.v || "", q: i.q }); });
  return [...m.values()];
}
function mergeOrders(a = [], b = []) {
  const m = new Map(); [...a, ...b].forEach(o => o && o.id && m.set(o.id, o));
  return [...m.values()].sort((x, y) => String(y.id).localeCompare(String(x.id))).slice(0, 30);
}
function ref() { return F.fs.doc(F.db, "users", user.uid); }
async function pull() {
  try {
    const snap = await F.fs.getDoc(ref()), r = snap.exists() ? snap.data() : {};
    const cart = mergeCart(store.get("xc_cart", []), r.cart), orders = mergeOrders(store.get("xc_orders", []), r.orders);
    const profile = { ...store.get("xc_addr", {}), ...(r.profile || {}) };
    if (!profile.name && user.displayName) profile.name = user.displayName;
    if (!profile.phone && user.phoneNumber) profile.phone = user.phoneNumber.replace(/^\+880/, "0");
    store.set("xc_cart", cart); store.set("xc_orders", orders); store.set("xc_addr", profile);
    await F.fs.setDoc(ref(), { cart, orders, profile, email: user.email || "", updated: F.fs.serverTimestamp() }, { merge: true });
    dispatchEvent(new Event("xc:synced")); dispatchEvent(new Event("xc:profile")); render();
  } catch (e) { console.warn("Account sync failed", e); }
}
function push(data) {
  if (!user || !F) return;
  F.fs.setDoc(ref(), { ...data, updated: F.fs.serverTimestamp() }, { merge: true }).catch(e => console.warn("Account save failed", e));
}
addEventListener("xc:cart", e => { clearTimeout(pushT); pushT = setTimeout(() => push({ cart: e.detail || store.get("xc_cart", []) }), 700); });
addEventListener("xc:order", () => push({ profile: store.get("xc_addr", {}), orders: store.get("xc_orders", []), cart: store.get("xc_cart", []) }));

/* ---------- header icon ---------- */
function mark() {
  const b = $("#acctBtn"); if (!b) return;
  b.classList.toggle("in", !!user);
  b.setAttribute("aria-label", user ? "My account (signed in)" : "Sign in");
}

/* ---------- checkout banner ---------- */
function banner() {
  if (!checkout || !checkout.parentNode) return;
  let el = $("#acctNote"); if (!el) { el = document.createElement("p"); el.id = "acctNote"; el.className = "note"; checkout.parentNode.insertBefore(el, checkout); }
  el.innerHTML = user ? `Signed in as <b>${esc(user.displayName || user.email || user.phoneNumber)}</b> — your saved details are filled in, and this order is kept in your account.`
    : ON && !failed ? `<a href="${ROOT}account.html?next=checkout">Sign in</a> with Google, Facebook, email or phone to fill this in automatically and keep your cart on every device.`
    : `We'll remember your details on this device for next time.`;
}

/* ---------- account page ---------- */
function profileForm(p) {
  const d = (S.districts || []).map(x => `<option${x === p.district ? " selected" : ""}>${esc(x)}</option>`).join("");
  return `<form id="profF" class="co" style="display:block;padding:0"><div class="row2"><div class="fld"><label for="pName">Full name</label><input id="pName" name="name" autocomplete="name" value="${esc(p.name)}"></div>
<div class="fld"><label for="pPhone">Mobile number</label><input id="pPhone" name="phone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" autocomplete="tel" value="${esc(p.phone)}"></div></div>
<div class="fld"><label for="pDist">District</label><select id="pDist" name="district"><option value="">Select district</option>${d}</select></div>
<div class="fld"><label for="pAddr">Full address</label><textarea id="pAddr" name="address" rows="2" autocomplete="street-address" placeholder="House, road, area, thana">${esc(p.address)}</textarea></div>
<button class="btn" type="submit">Save my details</button> <span class="muted" id="profMsg" style="font-size:14px;margin-left:8px"></span></form>`;
}
function bindProfile() {
  const f = $("#profF"); if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault();
    const p = { name: f.name.value.trim(), phone: f.phone.value.trim(), district: f.district.value, address: f.address.value.trim() };
    store.set("xc_addr", p); push({ profile: p });
    $("#profMsg").textContent = user ? "Saved to your account." : "Saved on this device.";
  });
}
function render() {
  banner();
  if (!page) return;
  const p = store.get("xc_addr", {}), next = new URLSearchParams(location.search).get("next");
  if (next === "checkout" && user) { location.href = ROOT + "checkout.html"; return; }
  const counts = `<p class="muted" style="font-size:14px">${store.get("xc_cart", []).length} item(s) in your <a href="${ROOT}cart.html">cart</a> · ${store.get("xc_orders", []).length} <a href="${ROOT}orders.html">order(s)</a></p>`;
  if (ON && !F && !failed) { page.innerHTML = `<p class="muted">Loading sign-in…</p>`; return; }
  if (!ON || failed) {
    page.innerHTML = `<h2 style="font-size:22px">Your delivery details</h2><p class="muted">Save them once and checkout fills itself in. They stay on this device only.</p>${profileForm(p)}${counts}`;
    return bindProfile();
  }
  if (user) {
    const how = (user.providerData[0] || {}).providerId || "";
    page.innerHTML = `<div class="note" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span>Signed in as <b>${esc(user.displayName || user.email || user.phoneNumber)}</b>${how ? ` <span class="muted">(${esc({ "google.com": "Google", "facebook.com": "Facebook", password: "email", phone: "phone" }[how] || how)})</span>` : ""}</span><button class="btn sm ghost" id="outBtn" type="button" style="margin-left:auto">Sign out</button></div>
<h2 style="font-size:22px">Your delivery details</h2><p class="muted">Saved to your account and filled in at checkout on any phone or computer.</p>${profileForm(p)}${counts}`;
    bindProfile();
    $("#outBtn").addEventListener("click", () => F.auth.signOut(F.au));
    return;
  }
  page.innerHTML = `<p class="muted" style="max-width:60ch">Sign in to keep your cart on every device, see your orders and skip typing your address at checkout.</p>
<div class="acct-btns"><button class="btn ghost" data-prov="google" type="button"><b>G</b>&nbsp; Continue with Google</button><button class="btn ghost" data-prov="facebook" type="button"><b>f</b>&nbsp; Continue with Facebook</button></div>
<div class="acct-grid"><form id="emailF" class="acct-box"><h3>Email</h3><div class="fld"><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="email" required></div><div class="fld"><label for="aPass">Password</label><input id="aPass" type="password" autocomplete="current-password" minlength="6" required></div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="submit" data-mode="in">Sign in</button><button class="btn ghost" type="submit" data-mode="up">Create account</button></div><button class="lnk" type="button" id="forgot">Forgot password?</button></form>
<form id="phoneF" class="acct-box"><h3>Phone</h3><div class="fld"><label for="aPhone">Mobile number</label><input id="aPhone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" autocomplete="tel" required></div><div class="fld" id="codeWrap" hidden><label for="aCode">6-digit code from SMS</label><input id="aCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>
<button class="btn" type="submit" id="phoneBtn">Send code</button><div id="recap"></div></form></div>
<p class="err" id="aErr" role="alert"></p><hr style="border:0;border-top:1px solid var(--line);margin:24px 0"><h2 style="font-size:20px">Or just save your details on this device</h2>${profileForm(p)}`;
  bindProfile();
  const err = m => { $("#aErr").textContent = m; };
  const nice = e => ({ "auth/invalid-credential": "Wrong email or password.", "auth/email-already-in-use": "That email already has an account — sign in instead.", "auth/weak-password": "Use at least 6 characters.", "auth/popup-closed-by-user": "", "auth/invalid-phone-number": "Check the mobile number.", "auth/invalid-verification-code": "That code isn't right.", "auth/operation-not-allowed": "This sign-in option isn't switched on yet.", "auth/too-many-requests": "Too many tries — wait a little and try again." }[e.code] ?? (e.message || "Something went wrong."));
  page.querySelectorAll("[data-prov]").forEach(b => b.addEventListener("click", async () => {
    err(""); const P = b.dataset.prov === "google" ? new F.auth.GoogleAuthProvider() : new F.auth.FacebookAuthProvider();
    try { await F.auth.signInWithPopup(F.au, P); } catch (e) { if (/popup-blocked|operation-not-supported/.test(e.code)) F.auth.signInWithRedirect(F.au, P); else err(nice(e)); }
  }));
  const ef = $("#emailF"); let mode = "in";
  ef.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { mode = b.dataset.mode; }));
  ef.addEventListener("submit", async e => {
    e.preventDefault(); err("");
    try { const em = $("#aEmail").value.trim(), pw = $("#aPass").value;
      if (mode === "up") await F.auth.createUserWithEmailAndPassword(F.au, em, pw); else await F.auth.signInWithEmailAndPassword(F.au, em, pw);
    } catch (x) { err(nice(x)); }
  });
  $("#forgot").addEventListener("click", async () => { const em = $("#aEmail").value.trim(); if (!em) return err("Type your email first."); try { await F.auth.sendPasswordResetEmail(F.au, em); err("We sent a reset link to " + em + "."); } catch (x) { err(nice(x)); } });
  const pf = $("#phoneF"); let conf = null, rv = null;
  pf.addEventListener("submit", async e => {
    e.preventDefault(); err("");
    try {
      if (!conf) {
        let n = $("#aPhone").value.replace(/[\s-]/g, ""); if (/^01\d{9}$/.test(n)) n = "+88" + n; else if (/^8801\d{9}$/.test(n)) n = "+" + n;
        rv = rv || new F.auth.RecaptchaVerifier(F.au, "recap", { size: "invisible" });
        conf = await F.auth.signInWithPhoneNumber(F.au, n, rv);
        $("#codeWrap").hidden = false; $("#phoneBtn").textContent = "Verify code"; $("#aCode").focus();
      } else await conf.confirm($("#aCode").value.trim());
    } catch (x) { err(nice(x)); }
  });
}

mark(); render();
/* load Firebase only where it is needed: the account and checkout pages, or for someone already signed in */
if (ON && (page || checkout || store.get("xc_signed", 0))) boot().then(() => F && F.auth.getRedirectResult(F.au).catch(() => {})).catch(e => { console.warn("Sign-in unavailable", e); failed = true; render(); if (page) page.insertAdjacentHTML("afterbegin", `<p class="note">Online sign-in couldn't load right now — you can still save your details on this device below.</p>`); });
})();
