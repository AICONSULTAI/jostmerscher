"""Bilder der Variante V: Detailausschnitte der Werke, Porträt, Objekt und Ausstellung.
Aufruf: py tools/varianten/wandbilder.py <paps-Ordner> <Ordner mit den Fotos des Kunstvereins>
Ohne Ordner entstehen nur die Detailausschnitte. Liegt später ein echtes Detailfoto vor,
wird es in tools/varianten/wand.json unter "ansichten" eingetragen."""
import json, os, sys
from PIL import Image, ImageOps

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.join(HIER, '..', '..')
OUT = os.path.join(WURZEL, 'assets', 'wand')
# Reihenfolge im Schieber: zuerst die Räume, dann einzelne Arbeiten. Doppelte Fotos der Seite fehlen.
AUSSTELLUNG = ['img_0013', 'img_0032', 'img_0012', 'img_0021', '_21', '_2-def', '_p7101242']


def lade(p):
    return ImageOps.exif_transpose(Image.open(p)).convert('RGB')


def sichern(im, name, kante=None, q=84):
    if kante and max(im.size) > kante:
        im = im.copy(); im.thumbnail((kante, kante), Image.LANCZOS)
    im.save(os.path.join(OUT, name), 'WEBP', quality=q, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


def detail(im, x, y, anteil, mindestens=620):
    w, h = im.size
    s = min(w, h, max(mindestens, round(anteil * min(w, h))))
    l, o = (round(min(max(p * k - s / 2, 0), k - s)) for p, k in ((x, w), (y, h)))
    return im.crop((l, o, l + s, o + s))


def main():
    os.makedirs(OUT, exist_ok=True)
    werke = json.load(open(os.path.join(WURZEL, 'galerie/katalog/werke.json'), encoding='utf8'))['art']
    for a in werke:
        fx, fy = a.get('focus') or (50, 50)
        sichern(detail(lade(os.path.join(WURZEL, 'galerie/works/werk-%02d.jpg' % a['id'])), fx / 100, fy / 100, .46),
                'detail-%02d.webp' % a['id'], 1000)
    if len(sys.argv) < 3:
        return
    paps, fotos = sys.argv[1:3]
    objekt = lade(os.path.join(paps, 'Objekt_1.jpg'))
    sichern(objekt, 'objekt-1.webp', q=88)
    sichern(detail(objekt, .44, .58, .6, 0).resize((820, 820), Image.LANCZOS), 'objekt-1-detail.webp', q=88)
    # Rechts ragt eine fremde Locke ins Bild, deshalb der etwas engere Ausschnitt.
    sichern(lade(os.path.join(paps, 'Jost_Merscher.jpg')).crop((56, 14, 494, 598)), 'jost-merscher.webp', q=92)
    alle = os.listdir(fotos)
    for i, teil in enumerate(AUSSTELLUNG, 1):
        datei = next(f for f in alle if f.endswith(teil + '.jpg'))
        sichern(lade(os.path.join(fotos, datei)), 'komplexe-relationen-%d.webp' % i, q=86)


main()
