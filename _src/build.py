# -*- coding: utf-8 -*-
"""Builds the whole static site. Run from anywhere:  python3 _src/build.py"""
import json, os, sys, datetime, subprocess
from html import escape as E
sys.path.insert(0, os.path.dirname(__file__))
from site_data import CONFIG as C, PRODUCTS, POSTS, HOME_FAQ, DISTRICTS
from art import product_art, LOGO, ART, svg

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BASE = C["base_url"].rstrip("/") + "/"
TODAY = datetime.date.today().isoformat()
BRANDS = {"xeno": "Xeno Minds", "chotto": "Chotto Surprise"}
SHOP = {"xeno": "xenominds.html", "chotto": "chotto-surprise.html"}
P = {p["id"]: p for p in PRODUCTS}
for i, p in enumerate(PRODUCTS):
    p["pop"] = i; p.setdefault("variants", []); p["url"] = f"products/{p['id']}.html"
PAGES = []

def tk(n): return "৳" + f"{round(n):,}"
def ico(name):
    d = {"search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
         "cart": '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
         "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>', "box": '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
         "truck": '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
         "shield": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
         "chat": '<path d="M4 5h16v11H8l-4 4z"/>', "cash": '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
         "arrow": '<path d="M7 17 17 7M9 7h8v8"/>', "orders": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
         "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'}[name]
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'

def pimg(p, r, v=None, eager=False):
    """Real photo if the shop uploaded one, otherwise the drawn illustration."""
    if p.get("images"):
        return f'<img src="{r}{E(p["images"][0])}" alt="{E(p["name"])}" {"" if eager else 'loading="lazy" '}decoding="async">'
    return product_art(p, v)

def stock_info(p):
    s = p["stock"]
    if s == "order": return ("", "Available on order", "BackOrder")
    if s == "pre": return ("pre", "Pre-order — ships in the next batch", "PreOrder")
    if s == "svc": return ("", "Made to order", "InStock")
    if s == 0: return ("no", "Sold out", "OutOfStock")
    if s <= 5: return ("low", f"Only {s} left", "InStock")
    return ("", "In stock", "InStock")

def price_html(p):
    if p.get("custom"): return f'<span class="price">From {tk(p["price"])}<small style="font-size:12px;font-weight:500">/pc</small></span>'
    if p["stock"] == "svc": return f'<span class="price">From {tk(p["price"])}</span>'
    was = "<s>" + tk(p["compare"]) + "</s>" if p["compare"] else ""
    return f'<span class="price">{tk(p["price"])}{was}</span>'

def card(p, r):
    cls, txt, _ = stock_info(p)
    tag = ""
    if p["stock"] == "pre": tag = '<span class="tag pre">Pre-order</span>'
    elif p["compare"]: tag = f'<span class="tag{" ck" if p["brand"] == "chotto" else ""}">Save {tk(p["compare"] - p["price"])}</span>'
    elif p.get("new"): tag = '<span class="tag">New</span>'
    if p.get("quote"): btn = f'<a class="btn sm add" href="{r}3d-print-quote.html">Get quote</a>'
    elif p.get("custom"): btn = f'<a class="btn sm pink add" href="{r}chotto-surprise.html#custom">Request</a>'
    elif p["stock"] == 0: btn = '<span class="btn sm ghost add" aria-disabled="true">Sold out</span>'
    elif p["variants"]: btn = f'<a class="btn sm{" pink" if p["brand"] == "chotto" else ""} add" href="{r}{p["url"]}">Options</a>'
    else: btn = f'<button class="btn sm{" pink" if p["brand"] == "chotto" else ""} add" data-add="{p["id"]}">Add</button>'
    st = 0 if p["stock"] == 0 else 1
    return (f'<article class="card rv" data-cat="{E(p["cat"])}" data-price="{p["price"]}" data-stock="{st}" data-pop="{p["pop"]}" data-new="{p.get("new", 0)}">{tag}'
            f'<div class="im">{pimg(p, r)}</div><div class="bd"><span class="br">{BRANDS[p["brand"]]} · {E(p["cat"])}</span>'
            f'<h3><a href="{r}{p["url"]}">{E(p["name"])}</a></h3><span class="stock {cls}"><i></i>{txt}</span>'
            f'<div class="ft">{price_html(p)}{btn}</div></div></article>')

def org_schema():
    o = {"@context": "https://schema.org", "@type": "Organization", "name": C["name"], "url": BASE, "logo": BASE + "assets/img/logo.png",
         "contactPoint": {"@type": "ContactPoint", "telephone": "+88" + C["phone"], "contactType": "customer service", "areaServed": "BD", "availableLanguage": ["en", "bn"]},
         "brand": [{"@type": "Brand", "name": "Xeno Minds"}, {"@type": "Brand", "name": "Chotto Surprise"}]}
    same = [u for u in (C["facebook_xeno"], C["facebook_chotto"], C["youtube"]) if u]
    if same: o["sameAs"] = same
    return o

def crumbs(items):
    return ({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + u} for i, (n, u) in enumerate(items)]},
            '<nav class="bc wrap" aria-label="Breadcrumb"><ol>' + "".join("<li>" + ('<a href="{R}' + u + '">' + E(n) + "</a>" if i < len(items) - 1 else '<span aria-current="page">' + E(n) + "</span>") + "</li>" for i, (n, u) in enumerate(items)) + '</ol></nav>')

def faq_schema(qs): return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qs]}
def faq_html(qs): return '<div class="faq">' + "".join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in qs) + '</div>'

def header(r, cur):
    nav = [("xenominds.html", "Robotics"), ("chotto-surprise.html", "Gifts"), ("design-studio.html", "Design Studio"), ("products/lfr-16ch-ir-array.html", "LFR Array"), ("3d-print-quote.html", "3D Print"), ("community.html", "Community"), ("blog.html", "Blog")]
    AC = ' aria-current="page"'
    links = "".join(f'<a href="{r}{u}"{AC if cur == u else ""}>{t}</a>' for u, t in nav)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap"><a class="logo" href="{r}index.html" aria-label="Home — Xeno Minds and Chotto Surprise"><img class="lg-xm" src="{r}assets/img/brand/xm-mark-white.png" alt="" width="46" height="33"><img class="lg-ck" src="{r}assets/img/brand/chotto-surprise-logo-sm.jpg" alt="" width="34" height="34"><span>Xeno Minds<small>× Chotto Surprise</small></span></a>
<nav class="nav" id="nav" aria-label="Main">{links}</nav>
<div class="hico"><button class="ibtn" data-search aria-label="Search products (press /)">{ico("search")}</button><a class="ibtn" href="{r}orders.html" aria-label="My orders">{ico("orders")}</a><a class="ibtn" id="acctBtn" href="{r}account.html" aria-label="Sign in">{ico("user")}</a><a class="ibtn" id="cartBtn" href="{r}cart.html" aria-label="Cart">{ico("cart")}<span class="ct">0</span></a><button class="ibtn menu-btn" aria-label="Menu" aria-controls="nav" aria-expanded="false">{ico("menu")}</button></div></div></header>
<div class="sbox" id="sbox" role="dialog" aria-label="Search"><div class="in"><input id="sq" type="search" placeholder="Search sensors, ESP32, keychains…" autocomplete="off" aria-label="Search products"><div class="sres" id="sres"></div></div></div>'''

def footer(r):
    fb = "".join(f'<li><a href="{u}" rel="noopener">{n}</a></li>' for u, n in ((C["facebook_xeno"], "Xeno Minds on Facebook"), (C["facebook_chotto"], "Chotto Surprise on Facebook"), (C["youtube"], "YouTube")) if u)
    em = f'<li>Email: <a href="mailto:{C["email"]}">{C["email"]}</a></li>' if C["email"] else ""
    return f'''<footer class="ftr"><div class="wrap"><div class="cols">
<div><a class="flogos" href="{r}index.html" aria-label="Home"><img src="{r}assets/img/brand/xm-logo-white.png" alt="Xeno Minds logo" width="130" height="110" loading="lazy"><img class="ck" src="{r}assets/img/brand/chotto-surprise-logo-sm.jpg" alt="Chotto Surprise logo" width="110" height="110" loading="lazy"></a><p class="muted" style="margin-top:14px;max-width:40ch">Robotics parts we design and test ourselves, and handmade little gifts — from {C["city"]}.</p>
<div class="pay"><span>Cash on Delivery</span><span>bKash</span><span>Nagad</span></div></div>
<div><h4>Shop</h4><ul><li><a href="{r}xenominds.html">Xeno Minds — Robotics</a></li><li><a href="{r}chotto-surprise.html">Chotto Surprise — Gifts</a></li><li><a href="{r}products/lfr-16ch-ir-array.html">16-CH LFR Array</a></li><li><a href="{r}3d-print-quote.html">3D Print Quote</a></li><li><a href="{r}design-studio.html">Design your own keychain</a></li><li><a href="{r}chotto-surprise.html#custom">Custom &amp; bulk orders</a></li></ul></div>
<div><h4>Help</h4><ul><li><a href="{r}orders.html">My orders</a></li><li><a href="{r}shipping-policy.html">Delivery</a></li><li><a href="{r}return-policy.html">Returns &amp; refunds</a></li><li><a href="{r}contact.html">Contact</a></li><li><a href="{r}index.html#faq">FAQ</a></li></ul></div>
<div><h4>Contact</h4><ul><li>Call: <a href="tel:+88{C["phone"]}">{C["phoneDisplay"]}</a></li><li><a href="https://wa.me/{C["whatsapp"]}" rel="noopener">WhatsApp us</a></li>{em}<li><a href="{r}community.html">Next Gen Robotics BD</a></li>{('<li><a href="' + C["community_url"] + '" target="_blank" rel="noopener">Join our Messenger community</a></li>') if C["community_url"] else ""}<li><a href="{r}about.html">About us</a></li>{fb}</ul></div>
</div><div class="bot"><span>© <span data-year>{datetime.date.today().year}</span> Xeno Minds × Chotto Surprise · {C["city"]}</span><span><a href="{r}privacy-policy.html">Privacy</a> · <a href="{r}terms.html">Terms</a></span></div></div></footer>'''

def seo_title(t, n=65):
    """Keep titles short enough for Google: drop the brand suffix first, then cut at a word."""
    if len(t) <= n: return t
    if " | " in t:
        head, tail = t.rsplit(" | ", 1)
        for suf in (" | " + tail, " | Xeno Minds", ""):
            if len(head + suf) <= n: return head + suf
        t = head
    return t[:n].rsplit(" ", 1)[0].rstrip(" -—,·|")

def seo_desc(d, n=158):
    if len(d) <= n: return d
    return d[:n].rsplit(" ", 1)[0].rstrip(" ,.;:—-") + "…"

def page(path, title, desc, body, schema=(), cur="", head="", scripts=(), og=None, index=True, ogtype="website"):
    r = "../" * path.count("/")
    title, desc = seo_title(title), seo_desc(desc)
    url = BASE + ("" if path == "index.html" else path)
    og = og or BASE + "assets/img/og.png"
    NOIDX = '<meta name="robots" content="noindex, follow">'
    sch = "".join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in schema)
    js = "".join((f'<script type="module" src="{r}assets/js/{s[:-4]}.js"></script>' if s.endswith(".mod") else f'<script src="{r}assets/js/{s}" defer></script>') for s in ("config.js", "products.js", "app.js", "account.js") + tuple(scripts))
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="claude:search" content="An online store website for two Bangladeshi brands: Xeno Minds (robotics parts and a self-designed 16-channel line-follower sensor array with an interactive 3D exploded view) and Chotto Surprise (personalised keychains and small gifts). Visitors browse, search, add to cart and check out with Cash on Delivery, bKash or Nagad. Dark black-and-yellow tech look with a cream-and-pink gift section, like a maker shop.">
<meta name="description" content="{E(desc)}">
{NOIDX if not index else ""}
<link rel="canonical" href="{url}">{('<meta name="google-site-verification" content="' + E(C.get("gsc", "")) + '">') if C.get("gsc") else ""}
<meta property="og:type" content="{ogtype}"><meta property="og:site_name" content="{E(C["name"])}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{og}"><meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="bn_BD">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{og}">
<meta name="theme-color" content="#0b0b0c">
<link rel="icon" href="{r}assets/img/favicon.png" type="image/png"><link rel="apple-touch-icon" href="{r}assets/img/apple-touch-icon.png"><link rel="manifest" href="{r}site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600;700&family=Hind+Siliguri:wght@400;600&display=swap">
<link rel="stylesheet" href="{r}assets/css/main.css">
{head}{sch}
</head>
<body data-root="{r}">
{header(r, cur)}
<main id="main">
{body.replace("{R}", r)}
</main>
{footer(r)}
{js}
</body>
</html>
'''
    full = os.path.join(OUT, path); os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(html)
    if index: PAGES.append(path)

# ---------------------------------------------------------------- HOME
def home():
    xeno = [p for p in PRODUCTS if p["brand"] == "xeno" and p["id"] != "lfr-16ch-ir-array"][:8]
    ck = [p for p in PRODUCTS if p["brand"] == "chotto"][:4]
    lfr = P.get("lfr-16ch-ir-array")
    spot = f'''<section class="band"><div class="wrap spot">
<div class="vis rv"><svg viewBox="0 0 200 200" role="img" aria-label="Animated XenoMinds 16-channel sensor array scanning a line"><g class="float">{ART["array"]()}</g><g class="scan"><rect x="96" y="150" width="9" height="40" rx="2" fill="#f4f2ec" opacity=".9"/></g></svg></div>
<div class="rv d1"><p class="muted" style="margin-bottom:8px">Designed &amp; made by Xeno Minds</p><h2>Our 16-channel line-follower sensor array</h2>
<p>{E(lfr["short"])} Explore every part in an interactive, realistic 3D exploded view — then pre-order the next batch.</p>
<ul>{"".join(f"<li>{E(f)}</li>" for f in lfr["feats"][:4])}</ul>
<div class="cta"><a class="btn" href="{{R}}{lfr["url"]}#exploded">Open 3D exploded view</a><button class="btn ghost" data-add="{lfr["id"]}">Pre-order · {tk(lfr["price"])}</button></div></div>
</div></section>''' if lfr else ""
    mq = " ✦ ".join(["Cash on Delivery all over Bangladesh", "bKash & Nagad accepted", "Our own 16-channel LFR sensor array", "Custom & bulk gift orders", "Rare components? Ask us", "Free delivery over " + tk(C["freeShipOver"])])
    body = f'''
<section class="hero"><canvas id="trace" aria-hidden="true"></canvas><div class="wrap">
<div><h1><span class="ln"><span>Build <em>smart.</em></span></span><span class="ln"><span>Gift <span class="ck">sweet.</span></span></span></h1>
<p class="lead">Robotics parts we design and test ourselves — and handmade little surprises for the people you love. Two shops, one cart, delivered across Bangladesh.</p>
<p class="bnl bn">রোবোটিক্সের পার্টস থেকে প্রিয়জনের উপহার — সব এক জায়গায়।</p>
<div class="cta"><a class="btn" href="{{R}}products/lfr-16ch-ir-array.html">See the 16-CH LFR array in 3D</a><a class="btn ghost" href="{{R}}chotto-surprise.html">Shop gifts</a></div></div>
<div class="portals">
<a class="portal tilt rv" href="{{R}}xenominds.html"><span class="art xm"><img src="{{R}}assets/img/brand/xm-mark-white.png" alt="Xeno Minds logo" width="256" height="182"></span><span><h3>Xeno Minds</h3><p>Sensors, boards, motors, kits and 3D printing — tested on our own robots.</p></span><span class="go">{ico("arrow")}</span></a>
<a class="portal ck tilt rv d1" href="{{R}}chotto-surprise.html"><span class="art ck"><img src="{{R}}assets/img/brand/chotto-surprise-logo-sm.jpg" alt="Chotto Surprise logo" width="320" height="320"></span><span><h3>Chotto Surprise</h3><p>Name keychains, desk buddies, couple sets and gift boxes — made to order.</p></span><span class="go">{ico("arrow")}</span></a>
</div></div></section>
<div class="mq" aria-hidden="true"><div class="tr"><span>{mq}</span><span>{mq}</span></div></div>

{spot}

<section class="band" style="padding-top:0"><div class="wrap" data-shop><div class="sh"><div><h2>Xeno Minds — robotics</h2><p>Parts we use in our own line followers and rovers. Need something rare? We'll find it.</p></div><a class="btn ghost" href="{{R}}xenominds.html">All robotics →</a></div>
<div class="grid">{"".join(card(p, "{R}") for p in xeno)}</div></div></section>

<section class="band ckband"><div class="wrap"><div class="sh"><div><h2>Chotto Surprise — <em>tiny gifts, big smiles</em></h2><p>Personalised keychains, desk buddies and gift boxes, made to order with the name you choose.</p><p class="bn" style="margin-top:6px">ছোট্ট উপহার, বড় হাসি।</p></div><a class="btn pink" href="{{R}}chotto-surprise.html">All gifts →</a></div>
<div class="grid">{"".join(card(p, "{R}") for p in ck)}</div></div></section>

<section class="band"><div class="wrap"><div class="sh"><div><h2>Ordering is simple</h2><p>No account needed. Pay the way you like.</p></div></div>
<div class="steps"><div class="step rv"><b>1</b><h3>Add to cart</h3><p>Mix robotics parts and gifts in one order.</p></div><div class="step rv d1"><b>2</b><h3>Choose payment</h3><p>Cash on Delivery, bKash or Nagad.</p></div><div class="step rv d2"><b>3</b><h3>Confirm on WhatsApp</h3><p>Your order goes to us with one tap. We confirm personally.</p></div><div class="step rv d3"><b>4</b><h3>Delivered</h3><p>1–2 days in Dhaka, 2–4 days elsewhere.</p></div></div></div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="comm rv"><span class="flag"></span><p class="muted" style="margin-bottom:6px">Community</p><h2>Next Gen Robotics BD</h2>
<p style="max-width:60ch">Our robotics community for students across Bangladesh — school, college, university, polytechnic and madrasa. Share ideas, build together, and get help finding rare components.</p>
<a class="btn" href="{C["community_url"] or "{R}community.html"}"{' target="_blank" rel="noopener"' if C["community_url"] else ""}>Join the community{" on Messenger" if C["community_url"] else ""}</a></div></div></section>

<section class="band" style="padding-top:0"><div class="wrap"><div class="sh"><div><h2>From the blog</h2><p>Tutorials from our workbench and gift ideas from the Chotto team.</p></div><a class="btn ghost" href="{{R}}blog.html">All posts →</a></div>
<div class="grid">{"".join(post_card(b, "{R}") for b in POSTS)}</div></div></section>

<section class="band" id="faq" style="padding-top:0"><div class="wrap" style="max-width:860px"><h2>Questions, answered</h2>{faq_html(HOME_FAQ)}</div></section>'''
    site = {"@context": "https://schema.org", "@type": "WebSite", "name": C["name"], "url": BASE, "inLanguage": ["en", "bn"]}
    page("index.html", "Xeno Minds × Chotto Surprise | Robotics Parts & Custom Gifts in Bangladesh",
         "Robotics parts, our own 16-channel LFR sensor array, ESP32 and Arduino boards, plus personalised keychains and gifts. Cash on Delivery, bKash & Nagad across Bangladesh.",
         body, [org_schema(), site, faq_schema(HOME_FAQ)], cur="index.html", scripts=("hero.js",))

def post_card(b, r):
    return f'<a class="post rv" href="{r}blog/{b["id"]}.html"><span class="pv">{svg(ART[b["art"]](), label=b["title"])}</span><span class="bd"><span class="k">{E(b["kicker"])}</span><h3>{E(b["title"])}</h3><p>{E(b["desc"])}</p></span></a>'

# ---------------------------------------------------------------- SHOPS
def shop(brand):
    items = [p for p in PRODUCTS if p["brand"] == brand]
    cats = []; [cats.append(p["cat"]) for p in items if p["cat"] not in cats]
    ck = brand == "chotto"
    chips = '<button class="chip" data-cat="all" aria-pressed="true">All</button>' + "".join(f'<button class="chip" data-cat="{E(c)}" aria-pressed="false">{E(c)}</button>' for c in cats)
    filt = f'''<div class="filt">{chips}<select name="sort" aria-label="Sort"><option value="pop">Most popular</option><option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select>
<select name="max" aria-label="Max price"><option value="">Any price</option><option value="300">Under ৳300</option><option value="500">Under ৳500</option><option value="1000">Under ৳1,000</option></select>
<label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" name="stock" style="width:18px;min-height:0;height:18px"> In stock only</label><span class="cnt muted" style="margin-left:auto;font-size:14px"></span></div>'''
    sch, bc = crumbs([("Home", "index.html"), (BRANDS[brand], SHOP[brand])])
    lst = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": BASE + p["url"], "name": p["name"]} for i, p in enumerate(items)]}
    if ck:
        hero = f'''<section class="phero c"><div class="wrap"><div><p style="margin-bottom:6px;color:#a05a74">Chotto Surprise</p><h1>Tiny gifts with <span style="color:var(--pink)">big</span> feelings</h1>
<p style="max-width:56ch">Personalised name keychains, couple sets, desk buddies and gift boxes — each one made to order with the name you choose. Custom and bulk orders welcome.</p><p class="bn">প্রিয় মানুষের নাম দিয়ে বানানো ছোট্ট উপহার — কাস্টম ও বাল্ক অর্ডার নেওয়া হয়।</p>
<div class="cta"><a class="btn pink" href="{{R}}design-studio.html">✏️ Design your own</a><a class="btn pink" href="#shop" style="--c:#fff;color:var(--pink);box-shadow:inset 0 0 0 1.5px var(--pink)">Shop gifts</a><a class="btn ghost" style="color:var(--choc);box-shadow:inset 0 0 0 1.5px #e9c5b8" href="#custom">Custom order</a></div></div><div class="art float"><img class="ckround" src="{{R}}assets/img/brand/chotto-surprise-logo.jpg" alt="Chotto Surprise — Keychains, Gifts and More. Small things, big happiness." width="640" height="640"></div></div></section>'''
        extra = custom_form()
        title, desc = "Chotto Surprise | Custom Name Keychains & Gifts in Bangladesh", "Personalised name keychains, couple keychain sets, desk name plates, mini desk buddies and gift boxes from ৳180. Custom & bulk orders. Cash on Delivery across Bangladesh."
    else:
        hero = f'''<section class="phero x"><div class="wrap"><div><p class="muted" style="margin-bottom:6px">Xeno Minds</p><h1>Robotics parts, <span style="color:var(--y)">tested on real robots</span></h1>
<p class="muted" style="max-width:56ch">Sensors, microcontrollers, motors, drivers and our own 16-channel LFR sensor array. Every part here is something we use in our own line followers and rovers.</p><p class="bn" style="color:var(--y2)">লাইন ফলোয়ার, রোভার ও IoT প্রজেক্টের জন্য পরীক্ষিত রোবোটিক্স পার্টস।</p>
<div class="cta"><a class="btn" href="#shop">Shop parts</a><a class="btn ghost" href="{{R}}3d-print-quote.html">3D print quote</a></div></div><div class="art float"><img src="{{R}}assets/img/brand/xm-logo-white.png" alt="Xeno Minds logo" width="600" height="506"></div></div></section>'''
        extra = f'<section class="band" style="padding-top:0"><div class="wrap"><div class="note">Can\'t find a part? We help source rare components. <a href="https://wa.me/{C["whatsapp"]}?text=Hi%20Xeno%20Minds!%20I%27m%20looking%20for%3A%20" style="color:var(--y)">Ask on WhatsApp →</a></div></div></section>'
        title, desc = "Xeno Minds | Robotics Parts, Sensors & LFR Kits in Bangladesh", "Buy TCRT5000L sensors, our 16-channel LFR sensor array, ESP32, Arduino Nano, TB6612FNG, 25GA-370 motors and more. 3D printing service. Cash on Delivery, bKash & Nagad."
    body = f'''{bc}{hero}<section class="band{" ckband" if ck else ""}" id="shop"><div class="wrap" data-shop>{filt}<div class="grid">{"".join(card(p, "{R}") for p in items)}</div></div></section>{extra}'''
    page(SHOP[brand], title, desc, body, [org_schema(), sch, lst], cur=SHOP[brand])

def custom_form():
    return f'''<section class="band ckband" id="custom" style="padding-top:0"><div class="wrap" style="max-width:780px"><h2>Custom &amp; bulk orders</h2><p class="muted">Tell us what you'd like — a name, a logo, an event — and we'll reply on WhatsApp with a price and time.</p>
<form id="customForm" novalidate><div class="row2"><div class="fld"><label for="cuKind">What would you like?</label><select id="cuKind" name="kind"><option>Name keychains</option><option>Logo / event keychains (bulk)</option><option>Couple set</option><option>Desk name plate</option><option>Gift box</option><option>Something else</option></select></div>
<div class="fld"><label for="cuQty">Quantity</label><input id="cuQty" name="qty" type="number" min="1" value="1" inputmode="numeric"></div></div>
<div class="row2"><div class="fld"><label for="cuText">Name / text on the item</label><input id="cuText" name="text" placeholder="e.g. Ayesha, or your club name"></div><div class="fld"><label for="cuCol">Colours</label><input id="cuCol" name="colors" placeholder="e.g. pink + white"></div></div>
<div class="row2"><div class="fld"><label for="cuDate">Needed by</label><input id="cuDate" name="date" type="date"></div><div class="fld"><label for="cuName">Your name</label><input id="cuName" name="name" autocomplete="name"></div></div>
<div class="fld"><label for="cuPhone">Phone (WhatsApp)</label><input id="cuPhone" name="phone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" autocomplete="tel"></div>
<div class="fld"><label for="cuDet">Details</label><textarea id="cuDet" name="details" rows="3" placeholder="Size, logo file (send it on WhatsApp), occasion…"></textarea></div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="err" role="alert"></p>
<div class="cta"><button class="btn pink" type="submit">Prepare request</button><a class="btn wa" id="customSend" hidden target="_blank" rel="noopener" href="#">Send on WhatsApp</a></div></form></div></section>'''

# ---------------------------------------------------------------- PRODUCT
def viewer3d():
    return '''<section class="band" id="exploded" style="padding-top:8px"><div class="wrap"><div class="sh"><div><h2>Take the whole robot apart — in 3D</h2><p>Our real print files and the v8 board, to scale: the printed body, top deck, 75 mm wheels and TPU tyres, two 25GA-370 motors, the wing-shaped PCB with 16 TCRT5000L sensors, 16 × 330 Ω and 16 × 10 kΩ resistors, the HW-178 mux, J1, the power LED and the ball caster. Drag to orbit, pinch or scroll to zoom.</p></div></div>
<div class="v3d" id="v3d"><div class="stage"><div class="load"><div><b>Loading 3D…</b><span class="msg">Starting up</span></div></div><span class="hint">Drag to rotate · scroll / pinch to zoom</span></div>
<div class="bar"><button class="btn sm" id="btnExplode">Explode</button><label>Explode <input type="range" id="explode" min="0" max="100" value="0" aria-label="Explode amount"></label>
<button class="btn sm ghost" id="btnIR" aria-pressed="true">IR on</button><button class="btn sm ghost" data-view="iso">Whole robot</button><button class="btn sm ghost" data-view="under">Array underside</button><button class="btn sm ghost" data-view="sensor">Sensor close-up</button><button class="btn sm ghost" data-view="side">Side</button><button class="btn sm ghost" data-view="front">Front</button><button class="btn sm ghost" data-view="top">Top</button></div>
<div class="readout" id="readout" aria-hidden="true"></div><div class="readout-lbl"><span>S0</span><span>Live readout as the robot drives · line position <b id="rPos">0</b> · PID error <b id="rErr">0</b></span><span>S15</span></div></div>
<p class="muted" style="font-size:13px;margin-top:10px">The purple IR glow is what a phone camera shows — real IR is invisible to your eyes. Loads about 1.3 MB of 3D parts.</p></div></section>
<script>setTimeout(function(){if(!window.__lfr3d){var l=document.querySelector("#v3d .load");if(l)l.innerHTML="<span>The 3D view needs WebGL and an internet connection to load. Try refreshing, or open this page in Chrome.</span>";}},25000);</script>'''

THREE_HEAD = '''<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js">'''

STUDIO_TYPE = {"custom-name-keychain": "keychain", "couple-keychain-set": "couple", "bike-key-tag": "tag", "desk-name-plate": "plate", "bulk-custom-keychains": "logo"}

def product(p):
    r = "{R}"; ck = p["brand"] == "chotto"
    cls, txt, avail = stock_info(p)
    variants = p["variants"]
    thumbs = ""
    if len(p.get("images") or []) > 1:
        thumbs = '<div class="thumbs">' + "".join(f'<button aria-pressed="{str(i == 0).lower()}" aria-label="Photo {i + 1}"><img src="{r}{E(im)}" alt="" loading="lazy"></button>' for i, im in enumerate(p["images"])) + '</div>'
    elif variants and p["art"] in ("keychain", "couple", "plate", "buddy", "keytag") and not p.get("images"):
        thumbs = '<div class="thumbs">' + "".join(f'<button aria-pressed="{str(i == 0).lower()}" aria-label="{E(v[0])}">{product_art(p, v)}</button>' for i, v in enumerate(variants)) + '</div>'
    opts = ""
    if variants:
        opts = f'<p style="margin:0;font-size:14px">Option: <b id="vsel">{E(variants[0][0])}</b></p><div class="opts">' + "".join(f'<button class="opt" data-v="{E(n)}" aria-pressed="{str(i == 0).lower()}">{('<i style="background:' + c + '"></i>') if c else ""}{E(n)}</button>' for i, (n, c) in enumerate(variants)) + '</div>'
    btncls = " pink" if ck else ""
    if p.get("quote"):
        buy = f'<div class="buy"><a class="btn{btncls}" href="{r}3d-print-quote.html">Get an instant estimate</a><a class="btn wa" data-waq target="_blank" rel="noopener" href="#">Ask on WhatsApp</a></div>'
    elif p.get("custom"):
        buy = f'<div class="buy"><a class="btn pink" href="{r}chotto-surprise.html#custom">Request a quote</a><a class="btn wa" data-waq target="_blank" rel="noopener" href="#">Ask on WhatsApp</a></div>'
    elif p["stock"] == 0:
        buy = '<div class="buy"><span class="btn ghost">Sold out</span><a class="btn wa" data-waq target="_blank" rel="noopener" href="#">Notify me on WhatsApp</a></div>'
    else:
        buy = f'''<div class="buy"><span class="qty"><button data-d="-1" aria-label="Decrease quantity">−</button><input value="1" inputmode="numeric" aria-label="Quantity"><button data-d="1" aria-label="Increase quantity">+</button></span>
<button class="btn{btncls}" data-addp>{"Pre-order" if p["stock"] == "pre" else "Add to cart"}</button><button class="btn ghost" data-buynow>Buy now</button><a class="ibtn" data-waq target="_blank" rel="noopener" href="#" aria-label="Ask on WhatsApp" style="background:#25d366;color:#062;border:0">{ico("chat")}</a></div>'''
    dl = f'1–2 days inside Dhaka ({tk(C["delivery"]["inside"])}), 2–4 days outside Dhaka ({tk(C["delivery"]["outside"])}). Free over {tk(C["freeShipOver"])}.'
    info = f'''<div class="info"><div>{ico("truck")}<span>{dl}</span></div><div>{ico("cash")}<span>Cash on Delivery, bKash or Nagad.</span></div><div>{ico("shield")}<span>Arrived damaged or faulty? <a href="{r}return-policy.html">We replace it.</a></span></div></div>'''
    desc = "".join(f"<p>{E(d)}</p>" for d in p["desc"])
    feats = "<ul>" + "".join(f"<li>{E(f)}</li>" for f in p["feats"]) + "</ul>"
    specs = '<table class="spec">' + "".join(f"<tr><th>{E(k)}</th><td>{E(v)}</td></tr>" for k, v in p["specs"]) + "</table>"
    faqs = p.get("faq") or []
    # frequently bought together
    fbt = ""
    others = [P[i] for i in p.get("fbt", []) if i in P and P[i]["stock"] not in (0, "svc") and not P[i]["variants"]]
    if others and p["stock"] not in (0, "svc") and not variants:
        grp = [p] + others; tot = sum(x["price"] for x in grp)
        fbt = f'''<section class="band" style="padding-top:0"><div class="wrap"><h2 style="font-size:26px">Frequently bought together</h2><div class="fbt">{'<span class="plus">+</span>'.join(f'<a class="it" href="{r}{x["url"]}" style="text-decoration:none"><span class="th">{pimg(x, r)}</span><span style="font-size:14px">{E(x["name"])}<br><b class="price" style="font-size:15px">{tk(x["price"])}</b></span></a>' for x in grp)}
<span style="margin-left:auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span>Total <b class="price">{tk(tot)}</b></span><button class="btn" data-fbt="{",".join(x["id"] for x in grp)}">Add all {len(grp)}</button></span></div></div></section>'''
    rel = [x for x in PRODUCTS if x["brand"] == p["brand"] and x["id"] != p["id"]]
    rel.sort(key=lambda x: (x["cat"] != p["cat"], x["pop"])); rel = rel[:4]
    sch, bc = crumbs([("Home", "index.html"), (BRANDS[p["brand"]], SHOP[p["brand"]]), (p["name"], p["url"])])
    img = BASE + (p["images"][0] if p.get("images") else f"assets/img/p/{p['id']}.png")
    prod = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "image": [img], "description": " ".join(p["desc"]), "sku": p["id"], "brand": {"@type": "Brand", "name": BRANDS[p["brand"]]},
            "category": p["cat"], "offers": {"@type": "Offer", "url": BASE + p["url"], "priceCurrency": "BDT", "price": p["price"], "availability": "https://schema.org/" + avail, "itemCondition": "https://schema.org/NewCondition",
                                             "seller": {"@type": "Organization", "name": BRANDS[p["brand"]]},
                                             "shippingDetails": {"@type": "OfferShippingDetails", "shippingRate": {"@type": "MonetaryAmount", "value": C["delivery"]["inside"], "currency": "BDT"}, "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "BD"}}}}
    schema = [prod, sch] + ([faq_schema(faqs)] if faqs else [])
    tabs = [("tDesc", "Description", desc + feats + f'<p class="bn" style="font-size:17px">{E(p["bn"])}</p>'), ("tSpec", "Specifications", specs)]
    if faqs: tabs.append(("tFaq", "FAQ", faq_html(faqs)))
    tabs.append(("tRev", "Reviews", f'<p>No reviews yet. Bought this? Send us a photo and a few words on <a href="https://wa.me/{C["whatsapp"]}?text={E("Review for " + p["name"] + ": ")}" style="color:var(--y)">WhatsApp</a> and we\'ll add it here.</p>'))
    tabbar = '<div class="tabs" role="tablist">' + "".join(f'<button role="tab" aria-selected="{str(i == 0).lower()}" aria-controls="{t}">{n}</button>' for i, (t, n, _) in enumerate(tabs)) + '</div>'
    panes = "".join(f'<div class="tp prose" id="{t}" role="tabpanel"{" hidden" if i else ""}>{c}</div>' for i, (t, _, c) in enumerate(tabs))
    sticky = "" if (p.get("quote") or p.get("custom") or p["stock"] == 0) else f'<div class="sticky-buy"><span class="nm">{E(p["name"])}<br>{price_html(p)}</span><button class="btn sm{btncls}" data-addp>{"Pre-order" if p["stock"] == "pre" else "Add to cart"}</button></div>'
    body = f'''{bc}<div class="wrap" data-product="{p["id"]}"><div class="pp"><div class="gal"><div class="main">{pimg(p, r, eager=True)}</div>{thumbs}</div>
<div class="pi"><p class="muted" style="margin:0 0 6px"><a href="{r}{SHOP[p["brand"]]}" style="text-decoration:none">{BRANDS[p["brand"]]}</a> · {E(p["cat"])}</p><h1>{E(p["name"])}</h1>
<p style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">{price_html(p)}<span class="stock {cls}"><i></i>{txt}</span></p><p>{E(p["short"])}</p>
{f'<p><a class="btn sm ghost" href="#exploded">▶ Explore the 3D exploded view</a></p>' if p.get("has3d") else ""}{f'<p><a class="btn sm pink" href="{r}design-studio.html?type={STUDIO_TYPE[p["id"]]}">✏️ Design it yourself — see it live</a></p>' if p["id"] in STUDIO_TYPE else ""}{opts}{buy}{info}</div></div>
{sticky}</div>
{viewer3d() if p.get("has3d") else ""}
<section class="band" style="padding-top:8px"><div class="wrap">{tabbar}{panes}</div></section>
{fbt}
<section class="band{" ckband" if ck else ""}" style="padding-top:{"48px" if ck else "0"}"><div class="wrap"><h2 style="font-size:26px">You may also like</h2><div class="grid">{"".join(card(x, r) for x in rel)}</div></div></section>'''
    page(p["url"], f'{p["name"]} Price in Bangladesh | {BRANDS[p["brand"]]}', f'{p["short"]} Buy at {tk(p["price"])} with Cash on Delivery, bKash or Nagad anywhere in Bangladesh.'[:300],
         body, schema, cur="products/lfr-16ch-ir-array.html" if p.get("has3d") else SHOP[p["brand"]],
         head=THREE_HEAD if p.get("has3d") else "", scripts=("lfr3d.mod",) if p.get("has3d") else (), og=img, ogtype="product")

# ---------------------------------------------------------------- SIMPLE PAGES
def simple(path, title, desc, h1, inner, schema=(), index=True, scripts=(), cur="", wide=False):
    sch, bc = crumbs([("Home", "index.html"), (h1, path)])
    st = "" if wide else ' style="max-width:900px"'
    body = f'{bc}<section class="band" style="padding-top:24px"><div class="wrap"{st}><h1>{E(h1)}</h1>{inner}</div></section>'
    page(path, title, desc, body, [sch, *schema], index=index, scripts=scripts, cur=cur)

def checkout():
    zone = f'''<div class="fld" id="zoneWrap" hidden><label>Area in Dhaka</label><div class="pm"><label><input type="radio" name="dzone" value="inside" checked> Inside Dhaka city ({tk(C["delivery"]["inside"])})</label><label><input type="radio" name="dzone" value="sub"> Savar, Keraniganj, Ashulia &amp; other suburbs ({tk(C["delivery"]["sub"])})</label></div></div>'''
    inner = f'''<form id="checkout" novalidate><div class="co"><div>
<h2 style="font-size:22px">Delivery details</h2>
<div class="row2"><div class="fld"><label for="coName">Full name</label><input id="coName" name="name" autocomplete="name" required><span class="err" data-for="name"></span></div>
<div class="fld"><label for="coPhone">Mobile number</label><input id="coPhone" name="phone" type="tel" inputmode="tel" placeholder="01XXXXXXXXX" autocomplete="tel" required><span class="err" data-for="phone"></span></div></div>
<div class="fld"><label for="district">District</label><select id="district" name="district" required></select><span class="err" data-for="district"></span></div>{zone}
<div class="fld"><label for="coAddr">Full address</label><textarea id="coAddr" name="address" rows="2" placeholder="House, road, area, thana" autocomplete="street-address" required></textarea><span class="err" data-for="address"></span></div>
<div class="fld"><label for="coNote">Order note (optional)</label><textarea id="coNote" name="note" rows="2" placeholder="Name for your keychain, colour choice, best time to call…"></textarea></div>
<h2 style="font-size:22px;margin-top:10px">Payment</h2>
<div class="pm"><label><input type="radio" name="pay" value="cod" checked> <span><b>Cash on Delivery</b><br><small class="muted">Pay when it arrives. We call to confirm first.</small></span></label>
<label><input type="radio" name="pay" value="bkash"> <span><b>bKash</b><br><small class="muted">Send Money, then enter the TrxID</small></span></label>
<label><input type="radio" name="pay" value="nagad"> <span><b>Nagad</b><br><small class="muted">Send Money, then enter the TrxID</small></span></label></div>
<div id="mfs" hidden style="margin-top:12px"><p class="note" id="mfsTxt"></p><div class="fld"><label for="coTrx">Transaction ID (TrxID)</label><input id="coTrx" name="trx" autocomplete="off" placeholder="e.g. 9A7B6C5D4E"><span class="err" data-for="trx"></span></div></div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
</div><aside class="sum"><h3 style="margin:0">Your order</h3><div class="cl" id="coItems"></div>
<div class="fld" style="margin:4px 0 0"><label for="coCp">Coupon</label><div style="display:flex;gap:8px"><input id="coCp" name="coupon" placeholder="Code"><button type="button" class="btn sm ghost" id="applyCp">Apply</button></div><span class="err" id="cpMsg"></span></div>
<div class="r"><span>Subtotal</span><b id="sSub"></b></div><div class="r"><span>Discount</span><b id="sDisc"></b></div><div class="r"><span>Delivery</span><b id="sShip"></b></div><div class="r tot"><span>Total</span><span id="sTot"></span></div>
<button class="btn" type="submit">Place order</button><p class="muted" style="font-size:13px;margin:0">You'll send the order to us on WhatsApp in the next step. By ordering you agree to our <a href="{{R}}terms.html">terms</a>.</p></aside></div></form>'''
    simple("checkout.html", "Checkout | Xeno Minds × Chotto Surprise", "Complete your order with Cash on Delivery, bKash or Nagad.", "Checkout", inner, index=False, wide=True)

def account_page():
    inner = '<div id="acct"><p class="muted">Loading…</p></div>'
    simple("account.html", "My account | Xeno Minds × Chotto Surprise", "Sign in to keep your cart on every device and check out faster.", "My account", inner, index=False)

def quote_page():
    mats = "".join(f'<option>{m}</option>' for m in C["print"]["materials"])
    inner = f'''<p class="muted" style="max-width:62ch">Upload an STL file to get an instant weight and price estimate. Your file stays in your browser — nothing is uploaded until you send it to us.</p>
<form id="quote" class="co" style="padding-top:12px"><div><div class="fld"><label for="qFile">STL file (ASCII or binary)</label><input id="qFile" name="file" type="file" accept=".stl"></div><p id="qInfo" class="muted" style="font-size:14px">No file selected.</p>
<div class="row2"><div class="fld"><label for="qMat">Material</label><select id="qMat" name="mat">{mats}</select></div><div class="fld"><label for="qWalls">Walls</label><select id="qWalls" name="walls"><option value="2">2 walls (light)</option><option value="3" selected>3 walls (standard)</option><option value="4">4 walls (strong)</option></select></div></div>
<div class="row2"><div class="fld"><label for="qInf">Infill <span id="infillV">20%</span></label><input id="qInf" name="infill" type="range" min="5" max="100" step="5" value="20" style="padding:0;border:0;accent-color:var(--y)"></div><div class="fld"><label for="qQty">Quantity</label><input id="qQty" name="qty" type="number" min="1" value="1" inputmode="numeric"></div></div></div>
<aside class="sum"><h3 style="margin:0">Estimate</h3><div id="qOut"><p class="muted" style="margin:0">Upload a file to see the estimate.</p></div><a class="btn wa" id="qSend" hidden target="_blank" rel="noopener" href="#">Send for a confirmed price</a></aside></form>
<h2 style="font-size:24px;margin-top:40px">Filament prices</h2><table class="spec" style="max-width:520px"><tr><th>Material</th><td><b>Price per gram</b></td></tr>{"".join(f"<tr><th>{E(m)}</th><td>{tk(v['perGram']) if float(v['perGram']).is_integer() else '৳' + str(v['perGram'])}</td></tr>" for m, v in C["print"]["materials"].items())}</table>
<p class="muted" style="font-size:14px">Plus {tk(C["print"]["setup"])} setup per part · minimum {tk(C["print"]["minPrice"])} · largest size {C["print"]["maxSize"]} mm.</p>'''
    simple("3d-print-quote.html", "3D Printing Service in Bangladesh — Instant STL Quote | Xeno Minds", "Upload your STL for an instant 3D printing estimate in PLA+, PETG, TPU, ABS or carbon fiber. Robot parts, enclosures and prototypes printed in Dhaka by Xeno Minds.", "3D printing — instant quote", inner, scripts=("quote.js",), cur="3d-print-quote.html", wide=True)

def blog():
    inner = '<div class="grid" style="margin-top:24px">' + "".join(post_card(b, "{R}") for b in POSTS) + "</div>"
    simple("blog.html", "Blog — Robotics Tutorials & Gift Ideas | Xeno Minds × Chotto Surprise", "Line-follower and ESP32 tutorials from the Xeno Minds workbench, and gift ideas from Chotto Surprise.", "Blog", inner, cur="blog.html", wide=True)
    for b in POSTS:
        sch, bc = crumbs([("Home", "index.html"), ("Blog", "blog.html"), (b["title"], f"blog/{b['id']}.html")])
        art = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": b["title"], "description": b["desc"], "datePublished": b["date"], "dateModified": b["date"], "inLanguage": "en",
               "author": {"@type": "Organization", "name": BRANDS[b["brand"]]}, "publisher": {"@type": "Organization", "name": C["name"], "logo": {"@type": "ImageObject", "url": BASE + "assets/img/logo.png"}},
               "mainEntityOfPage": BASE + f"blog/{b['id']}.html", "image": BASE + "assets/img/og.png"}
        rel = '<div class="grid">' + "".join(card(P[i], "{R}") for i in b["related"] if i in P) + "</div>"
        body = f'''{bc}<article class="band" style="padding-top:24px"><div class="wrap" style="max-width:820px"><p class="muted">{E(b["kicker"])} · <time datetime="{b["date"]}">{datetime.date.fromisoformat(b["date"]).strftime("%-d %B %Y")}</time></p><h1>{E(b["title"])}</h1><div class="prose">{b["body"]}</div></div></article>
<section class="band{" ckband" if b["brand"] == "chotto" else ""}" style="padding-top:{"48px" if b["brand"] == "chotto" else "0"}"><div class="wrap"><h2 style="font-size:26px">Products in this post</h2>{rel}</div></section>'''
        page(f"blog/{b['id']}.html", b["title"] + " | " + BRANDS[b["brand"]], b["desc"], body, [art, sch], cur="blog.html", ogtype="article")

def misc():
    simple("cart.html", "Your cart | Xeno Minds × Chotto Surprise", "Your shopping cart.", "Your cart", '<div id="cartView"></div>', index=False, wide=True)
    checkout(); account_page(); quote_page(); blog()
    simple("orders.html", "My orders | Xeno Minds × Chotto Surprise", "Orders placed from this device.", "My orders", '<p class="muted">Orders you placed from this browser. For the latest status, tap “Ask for status”.</p><div class="cl" id="ordersView"></div>', index=False)
    comm = f'<a class="btn" href="{C["community_url"]}" target="_blank" rel="noopener">Join the group on Messenger</a>' if C["community_url"] else f'<a class="btn" href="https://wa.me/{C["whatsapp"]}?text=Hi!%20I%20want%20to%20join%20Next%20Gen%20Robotics%20BD" rel="noopener">Ask to join on WhatsApp</a>'
    simple("community.html", "Next Gen Robotics BD — Robotics Community in Bangladesh", "Join Next Gen Robotics BD: a robotics community for students across Bangladesh to share ideas, build together, find rare components and enter competitions.", "Next Gen Robotics BD",
           f'''<p class="bn" style="font-size:19px;color:var(--y2)">একসাথে শিখি, একসাথে বানাই।</p><p>Next Gen Robotics BD is our robotics community for students from everywhere — school, college, university, polytechnic and madrasa. Members share ideas, build projects together and help each other find rare components.</p>
<div class="steps" style="margin:28px 0"><div class="step"><b>1</b><h3>Share ideas</h3><p>Post your project, get feedback, find teammates.</p></div><div class="step"><b>2</b><h3>Build together</h3><p>Collaborative projects and workshops.</p></div><div class="step"><b>3</b><h3>Rare parts help</h3><p>We help members source hard-to-find components.</p></div><div class="step"><b>4</b><h3>Compete</h3><p>Events, and teams for national and international competitions.</p></div></div>
<p>Our goal is to grow this into a national robotics organisation for Bangladesh.</p>{comm}''', cur="community.html")
    simple("about.html", "About Us | Xeno Minds × Chotto Surprise", "Xeno Minds builds and sells robotics parts and kits; Chotto Surprise makes personalised little gifts. Both are run from Dhaka by Imam Hasan.", "About us",
           '''<p>We are two small brands with one workbench in Dhaka.</p><h2 style="font-size:26px">Xeno Minds</h2><p>Xeno Minds started from building robots — line followers, rescue rovers and agriculture rovers. The parts we sell are the parts we use, and our own designs, like the 16-channel LFR sensor array, come straight from those builds.</p>
<h2 style="font-size:26px">Chotto Surprise</h2><p>Chotto Surprise makes small, personal gifts — name keychains, couple sets, desk buddies and gift boxes — made to order with the name you choose.</p><p>Both are founded and run by Imam Hasan, a computer science student and robot builder.</p>''')
    simple("contact.html", "Contact | Xeno Minds × Chotto Surprise", f"Call or WhatsApp {C['phoneDisplay']} for orders, custom requests and robotics part sourcing.", "Contact us",
           f'''<p>The fastest way to reach us is WhatsApp.</p><div class="cta" style="margin:20px 0"><a class="btn wa" href="https://wa.me/{C["whatsapp"]}" rel="noopener">WhatsApp {C["phoneDisplay"]}</a><a class="btn ghost" href="tel:+88{C["phone"]}">Call {C["phoneDisplay"]}</a></div>
{f'<p>Email: <a href="mailto:{C["email"]}">{C["email"]}</a></p>' if C["email"] else ""}<p class="muted">Location: {C["city"]}. Online orders only — delivery across Bangladesh.</p>''')
    simple("shipping-policy.html", "Delivery Policy | Xeno Minds × Chotto Surprise", "Delivery charges and times for orders across Bangladesh: inside Dhaka, Dhaka suburbs and all 64 districts, with Cash on Delivery, bKash and Nagad.", "Delivery",
           f'''<div class="prose"><table class="spec"><tr><th>Inside Dhaka city</th><td>{tk(C["delivery"]["inside"])} · usually 1–2 days</td></tr><tr><th>Dhaka suburbs</th><td>{tk(C["delivery"]["sub"])} · usually 1–3 days</td></tr><tr><th>Outside Dhaka</th><td>{tk(C["delivery"]["outside"])} · usually 2–4 days</td></tr><tr><th>Free delivery</th><td>Orders over {tk(C["freeShipOver"])}</td></tr></table>
<p>Made-to-order gifts usually take 1–3 extra days. Pre-order items ship with their batch — we confirm the date on WhatsApp.</p><p>For Cash on Delivery orders we call to confirm before dispatch. Please keep your phone reachable.</p></div>''')
    simple("return-policy.html", "Returns & Refunds | Xeno Minds × Chotto Surprise", "Our replacement and refund policy for damaged, faulty or wrong items.", "Returns & refunds",
           '''<div class="prose"><ul><li>If an item arrives <b>damaged, faulty or wrong</b>, message us within <b>3 days</b> of delivery with photos or a short video. We'll replace it or refund you.</li>
<li><b>Personalised items</b> (name keychains, custom gifts) can't be returned for change of mind, because they're made just for you — but we always fix our own mistakes.</li>
<li>Electronic parts damaged by wrong wiring, over-voltage or soldering can't be replaced. Ask us before you wire — we're happy to help.</li>
<li>Refunds are sent by bKash or Nagad within 3 working days after we confirm the issue.</li></ul></div>''')
    simple("privacy-policy.html", "Privacy Policy | Xeno Minds × Chotto Surprise", "How Xeno Minds and Chotto Surprise handle your name, phone number, address and order details, and how to ask us to delete them.", "Privacy policy",
           '''<div class="prose"><p>We collect only what we need to deliver your order: name, phone, address and order details. You send these to us on WhatsApp when you place an order.</p>
<p>Your cart, saved address and order history are stored <b>only in your own browser</b> (localStorage) so you don't have to type them again. Clearing your browser data removes them.</p>
<p>If analytics are enabled, we use Google Analytics and/or the Meta Pixel to understand which pages are useful. They use cookies; you can block them in your browser.</p>
<p>We never sell your information. Ask us on WhatsApp to delete anything we hold about you.</p></div>''')
    simple("terms.html", "Terms | Xeno Minds × Chotto Surprise", "Terms of sale for Xeno Minds robotics parts and Chotto Surprise gifts: orders, payment, delivery, returns and custom 3D-printed items.", "Terms of sale",
           '''<div class="prose"><ul><li>Prices are in Bangladeshi Taka (৳). An order is confirmed when we confirm it on WhatsApp or by phone.</li><li>Pre-order dates are estimates; if a batch is delayed we'll tell you and you can cancel for a full refund of anything paid.</li>
<li>Electronic parts must be used within their rated limits. You are responsible for safe wiring and use.</li><li>See our <a href="shipping-policy.html">delivery</a> and <a href="return-policy.html">returns</a> policies.</li></ul></div>''')
    page("404.html", "Page not found | Xeno Minds × Chotto Surprise", "This page doesn't exist.",
         '<section class="err404"><div><b>404</b><h1>This page took a wrong turn</h1><p class="muted">Even line followers lose the line sometimes.</p><div class="cta" style="justify-content:center"><a class="btn" href="{R}index.html">Back home</a><button class="btn ghost" data-search>Search products</button></div></div></section>', index=False)

STUDIO_FONTS = ["Pacifico", "Dancing+Script:wght@700", "Lobster", "Great+Vibes", "Satisfy", "Kaushan+Script", "Sacramento", "Allura", "Caveat:wght@700",
    "Fredoka:wght@600", "Baloo+2:wght@800", "Chewy", "Luckiest+Guy", "Lilita+One", "Titan+One", "Comfortaa:wght@700", "Quicksand:wght@700",
    "Poppins:wght@800", "Montserrat:wght@800", "Anton", "Bebas+Neue", "Archivo+Black", "Bangers", "Permanent+Marker", "Bungee",
    "Orbitron:wght@800", "Audiowide", "Russo+One", "Black+Ops+One", "Righteous", "Playfair+Display:wght@800", "Cinzel:wght@700",
    "Hind+Siliguri:wght@700", "Baloo+Da+2:wght@800", "Galada", "Atma:wght@700", "Tiro+Bangla", "Noto+Serif+Bengali:wght@800"]

def studio_page():
    fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?' + "&".join("family=" + f for f in STUDIO_FONTS) + '&display=block">'
    S = C.get("studio", {})
    sch, bc = crumbs([("Home", "index.html"), ("Chotto Surprise", "chotto-surprise.html"), ("Design studio", "design-studio.html")])
    body = bc + f'''<section class="band ckband st-hero"><div class="wrap"><h1>Design studio <em>— make it yours</em></h1><p class="muted" style="max-width:62ch">Pick what you're making, type a name, choose a font, shape and up to {S.get("maxColors", 4)} colours, and see it live. Add your logo if you like. When you're happy, send it to us on WhatsApp — the 3D print file comes with it.</p>
<div class="st-received" id="stReceived" hidden>✅ <b>Design opened from a link.</b> Check it, then download the 3D file below (3MF keeps the colours as separate parts).</div></div></section>
<section class="band ckband" style="padding-top:0"><div class="wrap studio" id="studio">
<div class="st-view"><div class="st-stick">
 <div class="st-stage"><div class="st-tabs" role="tablist"><button type="button" role="tab" data-view="2d" aria-selected="true">Preview</button><button type="button" role="tab" data-view="3d" aria-selected="false">3D — drag to turn</button></div>
  <canvas id="stCanvas" aria-label="Live preview of your design" role="img"></canvas><div id="st3d" hidden></div><div class="st-busy" id="stBusy" hidden><span></span></div></div>
 <div class="st-meta"><span id="stDim"></span><span class="st-used" id="stUsed"></span></div>
 <div class="st-warn" id="stWarn" hidden></div>
 <div class="st-price"><div><small>Your price</small><b id="stPrice">—</b><small id="stPriceNote"></small></div>
  <div class="qty st-qty"><button type="button" data-qd="-1" aria-label="Fewer">−</button><input id="stQty" inputmode="numeric" value="1" aria-label="Quantity"><button type="button" data-qd="1" aria-label="More">+</button></div></div>
 <div class="cta st-cta"><button type="button" class="btn pink" id="stSend">Send design on WhatsApp</button><button type="button" class="btn ghost" id="stBulk">Bulk / company quote</button></div>
 <details class="st-files"><summary>Download the 3D print files</summary><p class="muted">3MF keeps each colour as its own part for multi-colour printing. STL is one single-colour mesh.</p><div class="cta"><button type="button" class="btn sm ghost" id="dl3mf">Download 3MF</button><button type="button" class="btn sm ghost" id="dlstl">Download STL</button></div></details>
</div></div>
<div class="st-ctrl">
 <div class="st-step"><h2><span>1</span> What are you making?</h2><div class="st-kinds" id="stKinds"></div></div>
 <div class="st-step"><h2><span>2</span> Text &amp; font</h2><div id="stLines"></div>
  <div class="chips st-fcats" id="stFontCats"></div><div class="st-fonts" id="stFonts"></div>
  <div class="st-sliders"><label>Letter height <output id="oSize"></output><input type="range" id="stSize" min="5" max="40" step="0.5"></label>
  <label>Letter spacing <output id="oSpace"></output><input type="range" id="stSpace" min="-1" max="4" step="0.1"></label>
  <label>Thicker letters <output id="oBold"></output><input type="range" id="stBold" min="0" max="1" step="0.05"></label></div>
  <p class="muted st-hint">Thin script fonts print best with “Thicker letters” at 0.3 mm or more.</p></div>
 <div class="st-step"><h2><span>3</span> Logo <small>(optional)</small></h2>
  <button type="button" class="btn sm ghost" id="stLogoAdd">+ Add your logo</button>
  <div id="stLogoBox" hidden><label class="st-up"><input type="file" id="stLogo" accept="image/png,image/jpeg,image/webp,image/svg+xml"><span>Upload PNG, JPG or SVG</span></label>
  <div id="stLogoCtl" hidden><div class="st-sliders"><label>Logo height <output id="oLogoH"></output><input type="range" id="stLogoH" min="8" max="120" step="1"></label>
  <label>Detail cut-off<input type="range" id="stLogoCut" min="5" max="95" step="1"></label></div>
  <div class="st-row"><label>Position <select id="stLogoPos"><option value="top">Above the text</option><option value="left">Left of the text</option><option value="center">Behind / centre</option></select></label><label class="ck"><input type="checkbox" id="stLogoInv"> Swap ink and background</label><button type="button" class="btn sm ghost" id="stLogoDel">Remove logo</button></div></div>
  <p class="muted st-hint">The logo prints in one colour. Simple, high-contrast logos work best.</p></div></div>
 <div class="st-step"><h2><span>4</span> Shape</h2><div class="chips" id="stShapes"></div>
  <div class="st-row"><label class="ck"><input type="checkbox" id="stBorder"> Raised border</label><label><span class="sr-only">Holes</span><select id="stHole"></select></label><label id="stSizeWrap" hidden>Size <select id="stSizeOpt"><option value="S">Small</option><option value="M">Medium</option><option value="L">Large</option></select></label></div></div>
 <div class="st-step"><h2><span>5</span> Colours <small>(up to {S.get("maxColors", 4)})</small></h2><div id="stParts"></div></div>
</div></div></section>
<dialog class="st-dlg" id="dlgSend"><form id="sendForm" novalidate><h2>Send your design</h2><pre id="sendSum"></pre>
 <div class="row2"><div class="fld"><label for="sdName">Your name</label><input id="sdName" name="name" autocomplete="name" required></div><div class="fld"><label for="sdPhone">Phone</label><input id="sdPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" required></div></div>
 <div class="fld"><label for="sdArea">Delivery</label><select id="sdArea" name="area"><option>Inside Dhaka</option><option>Dhaka suburbs</option><option>Outside Dhaka</option><option>I'll pick it up</option></select></div>
 <div class="fld"><label for="sdNote">Anything else? <small>optional</small></label><textarea id="sdNote" name="note" rows="2"></textarea></div>
 <p class="st-err" id="sendErr" hidden>Please add your name and a valid 11-digit phone number.</p>
 <p class="muted st-hint">We'll reply on WhatsApp to confirm the price and time. Payment by Cash on Delivery, bKash or Nagad.</p>
 <div class="cta"><button class="btn wa" id="sendGo" type="submit">Continue to WhatsApp</button><button class="btn ghost" type="button" data-close>Close</button></div><p class="st-done" id="sendDone" hidden></p></form></dialog>
<dialog class="st-dlg" id="dlgBulk"><form id="bulkForm" novalidate><h2>Bulk / company quote</h2><p class="muted">For schools, offices, events and shops. {" · ".join(f'{b["min"]}+ pcs: {b["off"]}% off' for b in S.get("bulk", []))}{f' · {S.get("quoteOver")}+ pcs: special price' if S.get("quoteOver") else ""}</p>
 <div class="row2"><div class="fld"><label for="bkName">Name / organisation</label><input id="bkName" name="name" required></div><div class="fld"><label for="bkQty">Quantity</label><input id="bkQty" name="qty" type="number" min="1" value="50"></div></div>
 <div class="fld"><label for="bkDate">Needed by <small>optional</small></label><input id="bkDate" name="date" type="date"></div>
 <div class="fld"><label for="bkNote">Details <small>optional — names list, packaging…</small></label><textarea id="bkNote" name="note" rows="3"></textarea></div>
 <p class="st-err" id="bulkErr" hidden>Please add your name or organisation.</p>
 <div class="cta"><button class="btn wa" id="bulkGo" type="submit">Ask for a quote on WhatsApp</button><button class="btn ghost" type="button" data-close>Close</button></div><p class="st-done" id="bulkDone" hidden></p></form></dialog>
<button type="button" class="st-bot-btn" id="botBtn" aria-controls="bot">✨ Design helper</button>
<div class="st-bot" id="bot" hidden role="dialog" aria-label="Design helper"><header><b>✨ Design helper</b><button type="button" id="botX" aria-label="Close">×</button></header><div class="msgs" id="botMsgs" aria-live="polite"></div>
<div class="chips sugg" id="botSugg"><button type="button" class="chip">Which colours are in stock?</button><button type="button" class="chip">Pink heart keychain with "Nusrat" in cursive</button><button type="button" class="chip">Black and gold welcome sign</button><button type="button" class="chip">Gift ideas</button></div>
<form id="botForm"><input id="botIn" placeholder="Tell me what you want…" autocomplete="off" aria-label="Message"><button class="btn sm pink" type="submit">Send</button></form></div>'''
    page("design-studio.html", "Design Studio — custom name keychains, logo keychains & signs | Chotto Surprise",
         "Design your own 3D-printed name keychain, logo keychain, couple set, bike tag, desk name plate or home welcome sign. Choose fonts, shapes and colours and see it live.",
         body, [sch], cur="design-studio.html", head=THREE_HEAD + fonts, scripts=("studio-geo.js", "studio.js"))

# ---------------------------------------------------------------- DATA FILES
def data_files():
    cfg = dict(C, districts=DISTRICTS)
    open(os.path.join(OUT, "assets/js/config.js"), "w", encoding="utf-8").write("/* generated by _src/build.py from _src/site_data.py */\nwindow.SITE=" + json.dumps(cfg, ensure_ascii=False) + ";\n")
    prods = [{"id": p["id"], "name": p["name"], "brandName": BRANDS[p["brand"]], "cat": p["cat"], "price": p["price"], "stock": p["stock"], "tags": p["tags"], "url": p["url"], "variants": [{"name": n, "color": c} for n, c in p["variants"]], "art": pimg(p, "__ROOT__")} for p in PRODUCTS]
    open(os.path.join(OUT, "assets/js/products.js"), "w", encoding="utf-8").write("/* generated */\nwindow.PRODUCTS=" + json.dumps(prods, ensure_ascii=False) + ";\n")
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
        f'  <url><loc>{BASE + ("" if u == "index.html" else u)}</loc><lastmod>{TODAY}</lastmod><priority>{"1.0" if u == "index.html" else "0.8" if u.startswith("products/") or u in SHOP.values() else "0.6"}</priority></url>\n' for u in PAGES) + "</urlset>\n"
    open(os.path.join(OUT, "sitemap.xml"), "w").write(sm)
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /cart.html\nDisallow: /checkout.html\nDisallow: /orders.html\nDisallow: /account.html\nDisallow: /admin.html\n\nSitemap: {BASE}sitemap.xml\n")
    os.makedirs(os.path.join(OUT, "assets/data"), exist_ok=True)   # public copies for the admin demo mode
    import shutil
    for f in ("products.json", "config.json"): shutil.copy(os.path.join(OUT, "_src", f), os.path.join(OUT, "assets/data", f))
    man = {"name": C["name"], "short_name": "Xeno × Chotto", "start_url": "./index.html", "display": "standalone", "background_color": "#0b0b0c", "theme_color": "#0b0b0c",
           "icons": [{"src": "assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"}]}
    open(os.path.join(OUT, "site.webmanifest"), "w").write(json.dumps(man, indent=1))
    img = os.path.join(OUT, "assets/img"); os.makedirs(os.path.join(img, "p"), exist_ok=True); os.makedirs(os.path.join(OUT, "_src/svg"), exist_ok=True)
    for p in PRODUCTS:
        open(os.path.join(OUT, "_src/svg", p["id"] + ".svg"), "w", encoding="utf-8").write(product_art(p).replace("<svg ", '<svg width="800" height="800" ', 1))
    # og.png, favicon.png and app icons come from the brand logos: see _src/brand.py

if __name__ == "__main__":
    import glob
    for f in glob.glob(os.path.join(OUT, "products", "*.html")): os.remove(f)   # deleted products disappear
    home(); shop("xeno"); shop("chotto")
    for p in PRODUCTS: product(p)
    misc(); studio_page(); data_files()
    # rasterise product images, OG image and icons (needs node + sharp; skipped silently if missing)
    try: subprocess.run(["node", os.path.join(os.path.dirname(__file__), "raster.mjs")], check=True)
    except Exception as e: print("raster step skipped:", e)
    print(f"Built {len(PAGES)} indexable pages into {OUT}")
