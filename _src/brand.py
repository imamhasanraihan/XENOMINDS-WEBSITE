import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "img") + "/"
os.makedirs(OUT + "brand", exist_ok=True)
a = np.array(Image.open(sys.argv[1]).convert("L")).astype(float)
ink = np.clip((235 - a) / 195, 0, 1)
rows = np.nonzero((ink > .5).sum(1) > 3)[0]
split = [rows[i] for i in range(len(rows) - 1) if rows[i + 1] - rows[i] > 20][-1] + 10   # gap between mark and wordmark
def crop(al, pad=8):
    ys, xs = np.nonzero(al > .05); return al[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
def rgba(al, col):
    im = np.zeros(al.shape + (4,), np.uint8); im[..., :3] = col; im[..., 3] = (al * 255).astype(np.uint8); return Image.fromarray(im, "RGBA")
mark, full = crop(ink[:split]), crop(ink)
for name, al, col, size in [("xm-mark-white", mark, (255, 255, 255), 256), ("xm-mark-black", mark, (11, 11, 12), 256), ("xm-logo-white", full, (255, 255, 255), 600), ("xm-logo-black", full, (11, 11, 12), 600)]:
    im = rgba(al, col); im.thumbnail((size, size), Image.LANCZOS); im.save(OUT + "brand/" + name + ".png", optimize=True)
ck = Image.open(sys.argv[2]).convert("RGB")
ck.resize((640, 640), Image.LANCZOS).save(OUT + "brand/chotto-surprise-logo.jpg", quality=86, optimize=True, progressive=True)
ck.resize((320, 320), Image.LANCZOS).save(OUT + "brand/chotto-surprise-logo-sm.jpg", quality=86, optimize=True)
m = rgba(mark, (11, 11, 12))
def icon(s, r=.22, pad=.16):
    b = Image.new("RGBA", (s, s), (0, 0, 0, 0)); ImageDraw.Draw(b).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * r), fill=(255, 212, 0, 255))
    mm = m.copy(); mm.thumbnail((int(s * (1 - 2 * pad)),) * 2, Image.LANCZOS); b.alpha_composite(mm, ((s - mm.width) // 2, (s - mm.height) // 2)); return b
icon(64).save(OUT + "favicon.png"); icon(180, 0, .14).convert("RGB").save(OUT + "apple-touch-icon.png")
icon(192).save(OUT + "icon-192.png"); icon(512).save(OUT + "icon-512.png"); icon(512, 0, .12).convert("RGB").save(OUT + "logo.png")
og = Image.new("RGB", (1200, 630), (11, 11, 12)); d = ImageDraw.Draw(og); d.rectangle([0, 560, 1200, 630], fill=(255, 212, 0))
xl = rgba(full, (255, 255, 255)); xl.thumbnail((420, 400), Image.LANCZOS); og.paste(xl, (90 + (420 - xl.width) // 2, 80 + (400 - xl.height) // 2), xl)
c = ck.resize((440, 440), Image.LANCZOS); mk = Image.new("L", (440, 440), 0); ImageDraw.Draw(mk).ellipse([0, 0, 439, 439], fill=255); og.paste(c, (660, 60), mk)
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
d.text((600, 280), "×", font=F(60), fill=(255, 212, 0), anchor="mm")
d.text((600, 595), "Robotics parts · 16-CH LFR array · Custom gifts · Cash on Delivery across Bangladesh", font=F(24), fill=(17, 17, 17), anchor="mm")
og.save(OUT + "og.png", optimize=True); print("brand images written")
