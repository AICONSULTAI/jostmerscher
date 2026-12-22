"""Stücke (U): alle 23 Werke und die drei Buchumschläge auf einem Blatt.
Schreibt assets/platten/atlas.webp und tools/varianten/atlas.json (Lage je Bild, Anteil 0…1).
Aufruf: py tools/varianten/atlas.py"""
import json, os
from PIL import Image
W = os.path.join(os.path.dirname(__file__), '../..')
KANTE, RAND, BREIT = 600, 10, 3072
stk = [(str(n), Image.open(f'{W}/assets/platten/{n:02d}.webp').convert('RGBA')) for n in range(1, 24)]
stk += [(b, Image.open(f'{W}/assets/books/{b}.jpg').convert('RGBA')) for b in ('vulkane', 'reigen', 'tauben')]
for _, im in stk: im.thumbnail((KANTE, KANTE), Image.LANCZOS)
stk.sort(key=lambda s: -s[1].height)
lage, x, y, zeile = {}, 0, 0, 0
for k, im in stk:
    if x + im.width + 2 * RAND > BREIT: x, y, zeile = 0, y + zeile, 0
    lage[k] = (x + RAND, y + RAND, im); x += im.width + 2 * RAND; zeile = max(zeile, im.height + 2 * RAND)
hoch = (y + zeile + 63) // 64 * 64
blatt = Image.new('RGBA', (BREIT, hoch))
for x, y, im in lage.values(): blatt.paste(im, (x, y))
blatt.save(f'{W}/assets/platten/atlas.webp', quality=82, method=5)
json.dump({'b': BREIT, 'h': hoch, 'l': {k: [round(v, 6) for v in (x / BREIT, y / hoch, im.width / BREIT, im.height / hoch)] for k, (x, y, im) in lage.items()}}, open(f'{W}/tools/varianten/atlas.json', 'w'))
print(BREIT, hoch, os.path.getsize(f'{W}/assets/platten/atlas.webp') // 1024, 'KB')
