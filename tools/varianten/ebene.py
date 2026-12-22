"""Hängt WebP-Bildern ohne Transparenz eine (fast) volle Alpha-Ebene an, ohne sie neu zu komprimieren.

Grund: Chrome zeichnet deckende WebP- und JPEG-Bilder auf manchen Grafikkarten in getrennten Farbebenen.
Bei bestimmten Breiten und starker Verkleinerung verrutschen die Ebenen (blasses Bild, grüner Streifen rechts).
Mit Alpha-Ebene nimmt Chrome den anderen Weg. Aufruf: py tools/varianten/ebene.py [Datei …], sonst alle Tafeln.
Nach platten.py und details.py ausführen.
"""
import glob, io, os, struct, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def teile(b):
    aus, i = {}, 12
    while i < len(b):
        n = struct.unpack('<I', b[i + 4:i + 8])[0]
        aus[b[i:i + 4]] = b[i + 8:i + 8 + n]
        i += 8 + n + n % 2
    return aus


def ebene(pfad):
    roh = open(pfad, 'rb').read(); t = teile(roh)
    if b'VP8 ' not in t or b'ALPH' in t:
        return False
    w, h = Image.open(io.BytesIO(roh)).size
    leer = Image.new('RGBA', (w, h), (0, 0, 0, 255)); leer.putpixel((0, 0), (0, 0, 0, 254))
    p = io.BytesIO(); leer.save(p, 'WEBP', quality=1)
    alph = teile(p.getvalue())[b'ALPH']
    kopf = struct.pack('<I', 0x10) + struct.pack('<I', w - 1)[:3] + struct.pack('<I', h - 1)[:3]
    stueck = lambda n, d: n + struct.pack('<I', len(d)) + d + b'\0' * (len(d) % 2)
    k = b'WEBP' + stueck(b'VP8X', kopf) + stueck(b'ALPH', alph) + stueck(b'VP8 ', t[b'VP8 '])
    open(pfad, 'wb').write(b'RIFF' + struct.pack('<I', len(k)) + k)
    return True


if __name__ == '__main__':
    p = os.path.join(ROOT, 'assets', 'platten')
    for f in glob.glob(os.path.join(ROOT, 'assets', 'books', '*.jpg')):
        z = os.path.join(p, 'buch-' + os.path.basename(f)[:-4] + '.webp')
        if not os.path.exists(z): Image.open(f).convert('RGB').save(z, quality=88, method=6)
    ziele = sys.argv[1:] or glob.glob(os.path.join(p, '**', '*.webp'), recursive=True)
    print(sum(ebene(f) for f in ziele), 'von', len(ziele), 'ergänzt')
