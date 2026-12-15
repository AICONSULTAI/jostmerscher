"""Werkfoto für die Website aufbereiten.

Aufruf:  py tools/werkbild.py <quellfoto> <nummer> [--rot 90|180|270] [--crop l,o,r,u]

Erzeugt assets/works/werk-NN.jpg (lange Kante 2400 px), werk-NN-1200.jpg und
werk-NN-800.jpg (lange Kante 1200 bzw. 800 px), progressives JPEG, Qualität 86.
--rot dreht gegen den Uhrzeigersinn (PIL-Konvention): 270 = im Uhrzeigersinn.
--crop schneidet vor dem Verkleinern in Pixeln des Quellfotos zu.
Gibt am Ende Breite/Höhe der 1200er-Datei und das Seitenverhältnis (--ar) aus.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / "assets" / "works"


def save(im, path, edge):
    w, h = im.size
    s = min(1.0, edge / max(w, h))
    if s < 1:
        im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    im.save(path, "JPEG", quality=86, progressive=True, optimize=True)
    return im.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("nr", type=int)
    ap.add_argument("--rot", type=int, choices=[90, 180, 270])
    ap.add_argument("--crop")
    a = ap.parse_args()

    im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB")
    if a.crop:
        im = im.crop(tuple(int(v) for v in a.crop.split(",")))
    if a.rot:
        im = im.rotate(a.rot, expand=True)

    base = OUT / f"werk-{a.nr:02d}"
    save(im, f"{base}.jpg", 2400)
    w, h = save(im, f"{base}-1200.jpg", 1200)
    w8, _ = save(im, f"{base}-800.jpg", 800)
    print(f"werk-{a.nr:02d}: 1200er {w}x{h}, 800er Breite {w8}, --ar:{w / h:.3f}")


if __name__ == "__main__":
    main()
