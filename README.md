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

## Design studio (design-studio.html)

Customers design name keychains, logo keychains, couple sets, bike/car tags, desk name plates and home welcome signs, with a live preview and a 3D view.

- **Fonts:** 38 Google Fonts, including 6 Bangla fonts.
- **Shapes:** 9 shapes, plus a raised border.
- **Logo:** customers can upload a logo. It prints in one colour.
- **Colours:** up to the colour limit (4 by default), chosen only from colours that are in stock.

**When a customer presses "Send design on WhatsApp":**
- **On a phone:** the 3MF print file is shared straight into WhatsApp. The customer picks your chat.
- **On a computer:** the 3MF downloads and WhatsApp opens with the order details. The customer attaches the file.
- **Design link:** every message includes a link that reopens the exact design in the studio. Open it and use "Download the 3D print files" to get the 3MF (each colour is its own part) or STL.

**Your settings:** Admin → Shop settings → Design studio.
- Tick or untick the colours that are in stock.
- Change the colour limit, prices, logo fee and bulk discounts.

**Optional:**
- **Fully automatic file delivery:** create a free Cloudinary account and an *unsigned* upload preset that allows "raw" files. Enter the cloud name and preset name in the admin. Each 3MF is then uploaded automatically and its link goes in the WhatsApp message.
- **Real AI helper:** the built-in helper already understands names, fonts, shapes, colours, stock and prices. For free-form chat, deploy `_src/ai-helper-worker.js` (free Cloudflare Worker + Gemini key; steps are in the file) and paste its address into the admin.

## After going live (SEO)
- Google Search Console → add the site → submit `sitemap.xml`.
- Google Business Profile for both brands.
- Fill `ga4` / `pixel` IDs in `_src/site_data.py` to turn on Google Analytics / Meta Pixel.
- If you buy a domain: add a `CNAME` file with the domain, set it in Settings → Pages, and change `base_url` in `site_data.py`.

## How orders work
No backend: the cart lives in the shopper's browser. At checkout the order (with COD / bKash / Nagad + TrxID) is sent to your WhatsApp in one tap. Optional: set a free Formspree URL in `formspree` to also receive orders by email.

## Customer sign-in (optional, free)

Without any setup, the site remembers each customer's delivery details and cart **on their own device** and fills in checkout for them.
To let customers sign in (Google, Facebook, email or phone) and keep their cart, details and orders on every device:

1. Go to <https://console.firebase.google.com> → **Add project** (free Spark plan is fine).
2. **Build → Authentication → Get started**, then switch on the sign-in methods you want:
   - **Google** — one click.
   - **Email/Password** — one click.
   - **Phone** — one click (the free plan allows a small number of SMS per day).
   - **Facebook** — needs a free app at <https://developers.facebook.com>; paste its App ID and secret into Firebase.
3. **Authentication → Settings → Authorized domains** → add `imamhasanraihan.github.io` (and your own domain if you get one).
4. **Build → Firestore Database → Create database**, then **Rules** → paste and publish:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /users/{uid} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```
5. **Project settings → Your apps → Web (</>)** → register the app and copy `apiKey`, `authDomain`, `projectId`, `appId`.
6. Open **Admin → Shop settings → Customer sign-in (Firebase)**, paste the four values, and press **Save & publish**.

These Firebase web settings are designed to be public — the rules above are what keep each customer's data private.

## 3D printing prices

Admin → Shop settings → **3D printing prices**: price per gram for each filament (PLA+, PETG, TPU, ABS, carbon fiber), setup fee, minimum price and largest size. The quote page and its price table update after you publish.
