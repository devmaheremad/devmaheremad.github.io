"""Half-width copies of the work captures, for srcset (public/work/<name>-<half width>.webp).

Same image, same crop, half the pixels: phones and 1x screens download about a quarter of the bytes.
Run after adding or replacing a capture:  python scripts/make-half-images.py
Needs Pillow (pip install pillow); a local tool only, not a site dependency.
"""

from pathlib import Path

from PIL import Image

WORK = Path(__file__).resolve().parent.parent / "public" / "work"
# Phone captures (-m) are already shown at their own small size; the half copies are not inputs either.
SKIP_SUFFIXES = ("-m",)


def main() -> None:
    for src in sorted(WORK.glob("*.webp")):
        stem = src.stem
        if stem.endswith(SKIP_SUFFIXES) or stem.rsplit("-", 1)[-1].isdigit():
            continue
        with Image.open(src) as im:
            w, h = im.size
            half = (w // 2, round(h * (w // 2) / w))
            out = WORK / f"{stem}-{half[0]}.webp"
            im.resize(half, Image.LANCZOS).save(out, "WEBP", quality=80, method=6)
            print(f"{out.name}: {half[0]}x{half[1]}, {out.stat().st_size // 1024} KB (from {src.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
