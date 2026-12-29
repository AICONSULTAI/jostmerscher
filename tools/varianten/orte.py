"""Bereitet die Bilder der Variante W auf: py tools/varianten/orte.py [Ordner mit den PNG-Dateien der leeren Räume]
Ohne Ordner entstehen nur die Werkbilder neu (nach neuen Werken oder Fotos).
Je Raum entstehen in assets/orte/ das Raumbild, eine kleine Fassung für die Vorschau und eine Lichtkarte.
Die Lichtkarte ist die weichgezeichnete Helligkeit der freien Wand, bezogen auf ihre hellste Stelle, in der Farbe
von weißem Papier an dieser Wand (licht in orte.json). Sie wird über das Werk multipliziert.
Für die Werke entstehen in assets/orte/werke/ drei Fassungen der Fotos aus galerie/works, weil Chrome stark verkleinerte
JPEG-Bilder teils mit grünem Streifen zeichnet. Aus demselben Grund bekommen alle Bilder die Alpha-Ebene aus ebene.py.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from ebene import ebene

hier = Path(__file__).parent
ziel = hier.parents[1] / 'assets' / 'orte'
ziel.mkdir(exist_ok=True)
def raum(ort):
    bild = Image.open(Path(sys.argv[1]) / f"{ort['id']}.png").convert('RGB')
    assert bild.size == (1586, 992), (ort['id'], bild.size)
    bild.save(ziel / f"{ort['id']}.webp", quality=84, method=6)
    bild.resize((397, 248), Image.LANCZOS).save(ziel / f"{ort['id']}-klein.webp", quality=74, method=6)
    lum = np.asarray(bild).astype(float) @ [.2126, .7152, .0722]
    maske = np.zeros_like(lum)
    for p in ort['plaetze']:
        l, o, r, u = p['frei']
        maske[o:u, l:r] = 1
    rgb = np.median(np.asarray(bild)[maske > 0], axis=0)
    # Farbwechsel der Wand (zweifarbiger Anstrich) sind kein Licht: unterhalb der Kante (anstrich, y in Pixeln) wird angeglichen
    if kante := ort.get('anstrich'):
        oben = np.median(lum[kante - 40:kante - 6][:, maske[kante - 20] > 0])
        unten = np.median(lum[kante + 6:kante + 40][:, maske[kante + 20] > 0])
        lum[kante:] *= oben / unten
    weich = gaussian_filter(lum * maske, 34) / np.maximum(gaussian_filter(maske, 34), 1e-3)
    weich = np.where(gaussian_filter(maske, 34) > .02, weich, np.median(weich[maske > 0]))
    hell = np.clip(weich / np.percentile(weich[maske > 0], 92), 0, 1.0)
    karte = np.clip(hell[..., None] * np.array(ort['licht']), 0, 255).astype('uint8')
    Image.fromarray(karte).resize((397, 248), Image.BOX).save(ziel / f"{ort['id']}-licht.webp", quality=80, method=6)
    print(f"{ort['id']:15} Wandfarbe {rgb.astype(int)}  Licht {hell[maske > 0].min():.2f} bis {hell[maske > 0].max():.2f}")


def werk(foto):
    # Um 45 Grad gedrehte Werke: die gerade Fassung nehmen, im Raum dreht das CSS (siehe neue-werke.py)
    gerade = foto.with_name(foto.stem + '-gerade.jpg')
    bild = Image.open(gerade if gerade.exists() else foto).convert('RGB')
    for name, kante in (('', 1200), ('-m', 800), ('-s', 480)):
        klein = bild.copy()
        klein.thumbnail((kante, kante), Image.LANCZOS)
        klein.save(ziel / 'werke' / f'{foto.stem[5:]}{name}.webp', quality=86, method=5)


raeume = json.loads((hier / 'orte.json').read_text('utf8'))['orte'] if len(sys.argv) > 1 else []
(ziel / 'werke').mkdir(exist_ok=True)
with ThreadPoolExecutor(4) as vier:
    list(vier.map(raum, raeume))
    list(vier.map(werk, sorted((ziel.parents[1] / 'galerie' / 'works').glob('werk-??.jpg'))))
print(sum(ebene(str(f)) for f in ziel.rglob('*.webp')), 'Bilder mit Alpha-Ebene')
