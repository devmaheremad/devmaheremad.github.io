"""The photos of the pages for businesses: public/fields/<slug>-<n>-<width>.webp, five per field, 5:4.

All of them are from Unsplash, under the Unsplash License (docs/LICENSES.md). Photo 0 opens the page, 1 to 4 stand next to
the four chapters, in the order of `points` in src/content/fields.ts.

  python scripts/make-field-photos.py <folder for the originals> [slug ...]

Downloads what the folder does not have yet, then writes the sizes. To swap a photo, change its line and run again.
Needs Pillow (pip install pillow); a local tool only, not a site dependency.
"""

import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "fields"
# The largest is for 4K screens; phones get the smallest or the middle one.
SIZES = {2400: 72, 1440: 76, 800: 76}
# The cards on /business/ and at the foot of each page show photo 0 at this width.
CARD = 480

# (the file at images.unsplash.com, its page at unsplash.com/photos/<id>, the point the crop keeps: 0 to 1 across and down)
PHOTOS = {
    "restaurants": [
        ("1532636875304-0c89119d9b4d", "3lnsCAQm23U", (0.5, 0.5)),
        ("1777891257688-cdf5c386bbb2", "-AlYYc8JRAs", (0.5, 0.5)),
        ("1488992783499-418eb1f62d08", "boaDpmC-_Xo", (0.5, 0.5)),
        ("1797396191939-ab133676aa44", "AU7rer-XroA", (0.5, 0.5)),
        ("1652196140815-99d54d124dab", "0RqG0TMr5I8", (0.5, 0.5)),
    ],
    "cafes": [
        ("1541167760496-1628856ab772", "nzyzAUsbV0M", (0.5, 0.5)),
        ("1439242088854-0c76045f4124", "_FilM6g6DEQ", (0.5, 0.5)),
        ("1610930628532-38724609f76e", "vXu9QbMNTEk", (0.5, 0.5)),
        ("1524350876685-274059332603", "obV_LM0KjxY", (0.5, 0.5)),
        ("1600093463592-8e36ae95ef56", "xhKG01FN2uk", (0.5, 0.5)),
    ],
    "sweets": [
        ("1556953410-b77c8b035596", "WddjbJWlQ34", (0.5, 0.5)),
        ("1739132124985-6c9277e268b5", "A6RzCIiQUKs", (0.5, 0.5)),
        ("1660383534593-6b5221ab80d2", "Ep0guUBbbfQ", (0.5, 0.5)),
        ("1652555286866-1bef20014bc0", "cFiuE9O2Md8", (0.5, 0.5)),
        ("1568254183919-78a4f43a2877", "go3DT3PpIw4", (0.5, 0.5)),
    ],
    "fast-food": [
        ("1568901346375-23c9450c58cd", "sc5sTPMrVfk", (0.5, 0.5)),
        ("1594212699903-ec8a3eca50f5", "PxJ9zkM2wdA", (0.5, 0.5)),
        ("1623653387945-2fd25214f8fc", "SQ1vUOxSIZc", (0.5, 0.5)),
        ("1551782450-17144efb9c50", "CK6tjAIMJWM", (0.5, 0.5)),
        ("1564019709518-6182bdabe251", "wPgIiL4DDug", (0.5, 0.5)),
    ],
    "clinics": [
        ("1629909613654-28e377c37b09", "e7MJLM5VGjY", (0.5, 0.5)),
        ("1721045028160-3637f5063047", "oLtNPzG0_uU", (0.5, 0.5)),
        ("1532938911079-1b06ac7ceec7", "hIgeoQjS_iE", (0.5, 0.5)),
        ("1600170311833-c2cf5280ce49", "VckdJzo7ig0", (0.5, 0.5)),
        ("1648775507324-b48dd3791fa5", "X8Y3CJA0aNs", (0.5, 0.5)),
    ],
    "beauty": [
        ("1679307658813-da95b901ecd9", "UMarDF260aY", (0.5, 0.5)),
        ("1637777277337-f114350fb088", "sbZi_DLSjzo", (0.5, 0.5)),
        ("1610992015732-2449b76344bc", "SyCC0GQi5S4", (0.5, 0.5)),
        ("1571582159064-31fbb694f6a6", "BpGLWQc3ra4", (0.5, 0.5)),
        ("1704727591509-14afa99f3410", "ETBn5k2xuHw", (0.5, 0.5)),
    ],
    "gyms": [
        ("1674834726923-3ba828d37846", "WH-RyVhNEes", (0.5, 0.5)),
        ("1597076537061-a6b58163aa45", "uwk8IS-HfJ8", (0.5, 0.5)),
        ("1783841193384-4269c68aa050", "GQuXJnv4t60", (0.5, 0.5)),
        ("1688720303339-2b2cc623e9c9", "ZYNg5xkuDts", (0.5, 0.5)),
        ("1778828494354-9b717d36dc99", "iW79tgCbiMs", (0.5, 0.5)),
    ],
    "hotels": [
        ("1596436889106-be35e843f974", "_twiIcIsp2s", (0.5, 0.5)),
        ("1596436891234-ab1fbd9353e5", "MOMg_740mgQ", (0.5, 0.5)),
        ("1558959357-685f9c7ace7b", "VnACB-m22es", (0.5, 0.5)),
        ("1611892440504-42a792e24d32", "T5pL6ciEn-I", (0.5, 0.5)),
        ("1582078021253-f9daf1d0eba2", "v1yEQyTK1hE", (0.5, 0.5)),
    ],
    "shops": [
        ("1572611932849-7f0f116fb2f1", "KfqgYzoH3Vk", (0.42, 0.5)),
        ("1555494183-648c287e29bc", "WPpnBH2jdFM", (0.5, 0.5)),
        ("1760565030243-c92ed557e8da", "mS_QzcElEAo", (0.5, 0.5)),
        ("1729864210127-0c0dc835dd78", "IZDEH8Qd7Cg", (0.5, 0.5)),
        ("1790059630968-c69c0ae37b8a", "nfLosdbjQQo", (0.5, 0.5)),
    ],
}


def original(folder: Path, name: str) -> Path:
    path = folder / f"{name}.jpg"
    if not path.exists():
        request = Request(f"https://images.unsplash.com/photo-{name}?w=3200&q=88&fm=jpg", headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(request, timeout=60) as r:
            path.write_bytes(r.read())
    return path


def make(folder: Path, slug: str, n: int) -> str:
    name, _, (fx, fy) = PHOTOS[slug][n]
    with Image.open(original(folder, name)) as im:
        im = im.convert("RGB")
        w, h = im.size
        cw, ch = (round(h * 1.25), h) if w / h > 1.25 else (w, round(w / 1.25))
        left, top = round((w - cw) * fx), round((h - ch) * fy)
        im = im.crop((left, top, left + cw, top + ch))
        weights = []
        for width, quality in (SIZES if n else {**SIZES, CARD: 76}).items():
            out = OUT / f"{slug}-{n}-{width}.webp"
            small = im.resize((width, width * 4 // 5), Image.LANCZOS)
            small.save(out, "WEBP", quality=quality, method=5)
            # A photo full of grain or powder is heavy for nothing: it steps down until it is light enough.
            while width == 2400 and out.stat().st_size > 420_000 and quality > 52:
                quality -= 6
                small.save(out, "WEBP", quality=quality, method=5)
            weights.append(f"{width}: {out.stat().st_size // 1024} KB")
    return f"{slug}-{n} from {w}x{h}  " + "  ".join(weights)


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    slugs = sys.argv[2:] or list(PHOTOS)
    with ThreadPoolExecutor(6) as pool:
        for line in pool.map(lambda job: make(folder, *job), [(s, n) for s in slugs for n in range(5)]):
            print(line, flush=True)
