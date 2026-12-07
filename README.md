# Xeno Minds × Chotto Surprise — store website

A static store site (no server needed) for **Xeno Minds** (robotics) and **Chotto Surprise** (gifts). It is hosted free on GitHub Pages.

## Put it online (GitHub Pages, free)
1. Open https://github.com/imamhasanraihan/XENOMINDS-WEBSITE → **Add file → Upload files**.
2. Drag in **everything inside this folder** (the files, plus the `assets`, `products`, `blog` and `_src` folders). Commit to `main`.
   *(This replaces the old `index.html`; the old 3D-print estimator now lives at `3d-print-quote.html`.)*
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**
4. After 1–2 minutes the site is live at **https://imamhasanraihan.github.io/XENOMINDS-WEBSITE/**

## Change prices, products, phone numbers
Everything lives in **`_src/site_data.py`**. Edit it, then run:
```
python3 _src/build.py        # needs Python 3.12+
```
This regenerates every page, `sitemap.xml`, `robots.txt` and `assets/js/config.js`.
(Optional: `npm i sharp` lets the build re-create the PNG product/OG images.)

Quick-only changes (phone, bKash/Nagad number, delivery charges) can also be made directly in `assets/js/config.js`, but rebuild later so the pages match.

## Use your real PCB in the 3D view
Export top and bottom renders of your KiCad board (aspect 196 × 70) as
`assets/img/pcb-bottom.png` (component side) and `assets/img/pcb-top.png` (solder side). The 3D viewer uses them automatically instead of the drawn artwork.

## After going live (SEO)
- Google Search Console → add the site → submit `sitemap.xml`.
- Google Business Profile for both brands.
- Fill `ga4` / `pixel` IDs in `_src/site_data.py` to turn on Google Analytics / Meta Pixel.
- If you buy a domain: add a `CNAME` file with the domain, set it in Settings → Pages, and change `base_url` in `site_data.py`.

## How orders work
No backend: the cart lives in the shopper's browser. At checkout the order (with COD / bKash / Nagad + TrxID) is sent to your WhatsApp in one tap. Optional: set a free Formspree URL in `formspree` to also receive orders by email.
