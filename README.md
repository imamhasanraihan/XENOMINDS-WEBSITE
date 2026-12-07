# Xeno Minds × Chotto Surprise — store website

A static store site (no server needed) for **Xeno Minds** (robotics) and **Chotto Surprise** (gifts). It is hosted free on GitHub Pages.

## Put it online (GitHub Pages, free)
1. Open https://github.com/imamhasanraihan/XENOMINDS-WEBSITE → **Add file → Upload files**.
2. Drag in **everything inside this folder**, including the hidden `.github` folder (on a Mac press Cmd+Shift+. to show it). Commit to `main`.
   If the `.github` folder won't upload, create the file on GitHub instead: **Add file → Create new file**, name it `.github/workflows/build-and-deploy.yml` and paste the contents of that file.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. Open the **Actions** tab and wait for “Build and deploy site” to turn green (1–2 minutes). The site is live at **https://imamhasanraihan.github.io/XENOMINDS-WEBSITE/**

## Add, edit or delete products (admin page)
Open **https://imamhasanraihan.github.io/XENOMINDS-WEBSITE/admin.html**, sign in with a GitHub token (instructions are on the page), edit, then press **Save & publish**. Each save is one commit; the Action rebuilds the whole site (product pages, search, sitemap, Google data) in 1–2 minutes.
- Photos you upload are resized in the browser and stored in `assets/img/uploads/`. Use your own photos only.
- Shop settings (phone, bKash/Nagad, delivery charges, coupons, Facebook links, analytics) are on the **Shop settings** tab.
- Without a token you can open the admin in demo mode to look around; nothing is saved.

Products live in `_src/products.json`, settings in `_src/config.json`, blog posts in `_src/site_data.py`. To build locally: `python3 _src/build.py` (Python 3.12+).

## The 3D robot view (products/lfr-16ch-ir-array.html)
- `assets/lfr/*.mesh.json` are your real print files (body + XENOMINDS text, top deck, wheel rim, TPU tyre), converted from the 3MF/STL.
- `assets/lfr/lfr.json` + `pcb-bottom.png` / `pcb-top.png` are the v8 board: outline, holes and every part position, traced from your board drawing at 14.01 px/mm.
- To regenerate after a design change, see `_src/lfr_tools/prep.py` (Python 3 + numpy, scipy, scikit-image, Pillow).

## After going live (SEO)
- Google Search Console → add the site → submit `sitemap.xml`.
- Google Business Profile for both brands.
- Fill `ga4` / `pixel` IDs in `_src/site_data.py` to turn on Google Analytics / Meta Pixel.
- If you buy a domain: add a `CNAME` file with the domain, set it in Settings → Pages, and change `base_url` in `site_data.py`.

## How orders work
No backend: the cart lives in the shopper's browser. At checkout the order (with COD / bKash / Nagad + TrxID) is sent to your WhatsApp in one tap. Optional: set a free Formspree URL in `formspree` to also receive orders by email.
