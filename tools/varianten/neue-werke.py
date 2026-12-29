"""Fotos der Werke 24 bis 43 aufbereiten: py tools/varianten/neue-werke.py <Ordner mit bild-01.jpg bis bild-20.jpg>
Quelle sind die entzerrten Fotos aus Josts PDF mit den Originalmaßen (29.12.2026). Zuordnung und Drehung stehen in wand.json
unter "neu" (foto, dreh). Es entstehen galerie/works/werk-NN.jpg, -1200.jpg, -800.jpg und assets/wand/detail-NN.webp.
Werke mit "dreh" (45 oder -45) hängen auf der Spitze: Die Dateien zeigen sie gedreht auf Weiß, dazu kommt je eine ungedrehte Fassung
(-gerade) für die Raumansichten, wo das CSS dreht. Danach orte.py ohne Argument und bau.mjs starten.
"""
import json, sys
from pathlib import Path
from PIL import Image

wurzel = Path(__file__).resolve().parents[2]
works, wand = wurzel / 'galerie' / 'works', wurzel / 'assets' / 'wand'
RAND = 7  # Pixel: schmale Streifen des Untergrunds am Blattrand


def sichern(bild, name):
    for zusatz, kante in (('', 2400), ('-1200', 1200), ('-800', 800)):
        k = bild.copy()
        k.thumbnail((kante, kante), Image.LANCZOS)
        k.save(works / f'{name}{zusatz}.jpg', quality=88, progressive=True, optimize=True)


for w in json.loads((Path(__file__).parent / 'wand.json').read_text('utf8'))['neu']:
    if w.get('doppelt'):
        continue
    bild = Image.open(Path(sys.argv[1]) / f"bild-{w['foto']:02d}.jpg").convert('RGB')
    bild = bild.crop((RAND, RAND, bild.width - RAND, bild.height - RAND))
    name = f"werk-{w['nr']}"
    if w.get('dreh'):
        s = min(bild.size)
        bild = bild.resize((s, s), Image.LANCZOS)
        if w['dreh'] < 0:  # nach links: vorher eine Vierteldrehung nach links, dann wie sonst 45 Grad nach rechts
            bild = bild.transpose(Image.ROTATE_90)
        sichern(bild, name + '-gerade')
        # PIL dreht gegen den Uhrzeigersinn, dreh zählt im Uhrzeigersinn: 45 nach rechts, -45 nach links
        bild = bild.resize((2 * s, 2 * s), Image.LANCZOS).rotate(-45, Image.BICUBIC, expand=True, fillcolor='white')
        bild = bild.resize((bild.width // 2, bild.height // 2), Image.LANCZOS)
    sichern(bild, name)
    (x, y), s = w.get('focus', (50, 50)), round(.46 * min(bild.size))
    l, o = (round(min(max(p / 100 * k - s / 2, 0), k - s)) for p, k in ((x, bild.width), (y, bild.height)))
    bild.crop((l, o, l + s, o + s)).save(wand / f"detail-{w['nr']}.webp", quality=86, method=6)
    print(name, bild.size, 'Detail', s)
