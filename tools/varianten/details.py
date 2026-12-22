"""Farbraum (T): scharfe Ausschnitte rund um die Farbflecken, durch die der Zoom führt.
Quelle sind die Originalfotos; fehlt eines, dient die Platte. Je Werk zwei Stufen:
assets/platten/details/NN-1.webp (Umkreis 9 Fleckradien) und NN-2.webp (Umkreis 2,8).
Aufruf: py tools/varianten/details.py [Nr …]"""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(__file__))
import platten as P

HIER = os.path.dirname(__file__)
OUT = os.path.join(HIER, '../../assets/platten/details')
FOTOS = os.path.join(os.environ.get('WERKFOTOS', ''), '')  # Ordner mit den Originalfotos, z. B. set WERKFOTOS=…
ORIG = {5: 'Werk 5.jpg', 9: 'Werk 9.jpg', 18: 'Blaues Café 2.jpg', 19: 'Blaues Café 3.jpg', 22: 'Wächter.jpg'}
KETTE = [18, 13, 5, 22, 1, 9, 19, 8]
STUFEN = (9, 2.8)
KANTE = 1400


def quelle(n, platte):
    """Werk in höchster Auflösung, deckungsgleich mit der Platte."""
    pfad = FOTOS + ORIG.get(n, '-')
    if not os.path.exists(pfad):
        return platte
    im = Image.open(pfad).convert('RGB')
    klein = Image.open(P.SRC % n)
    if (im.width > im.height) != (klein.width > klein.height):
        kand = [im.rotate(w, expand=True) for w in (90, 270)]
        ziel = np.asarray(klein.convert('L').resize((90, 120)), float)
        im = max(kand, key=lambda k: np.corrcoef(np.asarray(k.convert('L').resize((90, 120)), float).ravel(), ziel.ravel())[0, 1])
    if n in P.ECKEN:
        return P.eck(n, im)
    r = P.RAND[n] / 100 * min(im.size)
    return im.crop((round(r), round(r), round(im.width - r), round(im.height - r)))


def schaerfen(a, n):
    """Schockfilter: zieht die Kanten nach dem Vergrößern wieder zusammen, ohne neue Formen zu erfinden."""
    for _ in range(n):
        l = nd.gaussian_filter(a.mean(-1), 1.6)
        gy, gx = np.gradient(l)
        s = np.tanh(nd.laplace(l) * 60)[..., None]
        mx = np.stack([nd.maximum_filter(a[..., c], 3) for c in range(3)], -1)
        mn = np.stack([nd.minimum_filter(a[..., c], 3) for c in range(3)], -1)
        a = np.where(s < 0, a + (mx - a) * -s * .45, a - (a - mn) * s * .45)
    return a


def ausschnitt(im, cx, cy, r, kante):
    """Quadrat um (cx, cy) mit halber Seite r, stufenweise vergrößert und nachgeschärft."""
    box = (cx - r, cy - r, cx + r, cy + r)
    s = min(kante, max(64, round(2 * r)))
    a = np.asarray(im.transform((s, s), Image.EXTENT, box, Image.BICUBIC), np.float32) / 255
    while s < kante:
        s = min(kante, s * 2)
        b = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((s, s), Image.BICUBIC)
        a = schaerfen(np.asarray(b, np.float32) / 255, 3)
    return np.clip(a, 0, 1)


def werk(n):
    z = json.load(open(os.path.join(HIER, 'farben.json')))[str(n)]['ziel']
    platte = Image.open(os.path.join(P.OUT, f'{n:02d}.webp')).convert('RGB')
    im = quelle(n, platte)
    x, y, r = z['x'] * im.width, z['y'] * im.height, z['r'] * im.width
    # Fleck in der hohen Auflösung nachmessen: größter Kreis gleicher Farbe nahe dem Ziel
    R = int(r * 2.2); feld = np.asarray(im.crop((int(x) - R, int(y) - R, int(x) + R, int(y) + R)), np.float32)
    f = nd.gaussian_filter(feld, (1, 1, 0)); m = np.median(f[R - R // 5:R + R // 5, R - R // 5:R + R // 5].reshape(-1, 3), 0)
    gut = np.abs(f - m).max(-1) < 46
    gut = nd.binary_opening(nd.binary_closing(np.pad(gut, 6), iterations=3), iterations=2)[6:-6, 6:-6]
    d = nd.distance_transform_edt(np.pad(gut, 1))[1:-1, 1:-1]
    j, i = np.unravel_index(d.argmax(), d.shape)
    if d.max() > r * .55:
        x, y, r = int(x) - R + i, int(y) - R + j, d.max() * .94
    # Farben an die Platte angleichen
    fak = platte.width / im.width
    pr = 9 * r
    q = np.asarray(im.transform((120, 120), Image.EXTENT, (x - pr, y - pr, x + pr, y + pr)), np.float32) / 255
    p = np.asarray(platte.transform((120, 120), Image.EXTENT, tuple(v * fak for v in (x - pr, y - pr, x + pr, y + pr))), np.float32) / 255
    innen = (p.sum(-1) > 0) & (q.sum(-1) > 0)
    k = [np.polyfit(nd.gaussian_filter(q[..., c], 2)[innen], nd.gaussian_filter(p[..., c], 2)[innen], 1) for c in range(3)]
    for s, mal in enumerate(STUFEN, 1):
        a = ausschnitt(im, x, y, mal * r, KANTE)
        if im is not platte:
            a = np.clip(np.stack([np.polyval(k[c], a[..., c]) for c in range(3)], -1), 0, 1)
        if n in P.FREI:   # freie Formen: Durchsichtigkeit der Platte mitnehmen
            al = Image.open(os.path.join(P.OUT, f'{n:02d}.webp')).getchannel('A')
            al = al.transform((KANTE, KANTE), Image.EXTENT, (x - mal * r, y - mal * r, x + mal * r, y + mal * r), Image.BICUBIC)
            aa = np.asarray(al, np.float32) / 255
            aa = np.clip((nd.gaussian_filter(aa, 3) - .5) * 5 + .5, 0, 1)
            a = np.dstack([a, aa])
        else:   # außerhalb des Bildrands durchsichtig
            t = np.linspace(-mal * r, mal * r, KANTE)
            ix, iy = (t + x > 0) & (t + x < im.width), (t + y > 0) & (t + y < im.height)
            a = np.dstack([a, np.outer(iy, ix).astype(np.float32)])
        Image.fromarray((a * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, f'{n:02d}-{s}.webp'), quality=80, method=5)
        c = KANTE // 2; h = int(KANTE / mal / 2 * .6)
        farbe = np.median((a[c - h:c + h, c - h:c + h, :3] * 255).reshape(-1, 3), 0).round().astype(int).tolist()
    return n, {'x': round(x / im.width, 5), 'y': round(y / im.height, 5), 'r': round(r / im.width, 5), 'farbe': '#%02x%02x%02x' % tuple(farbe), 'quelle': im.size}


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    ns = [int(x) for x in sys.argv[1:]] or KETTE
    pfad = os.path.join(HIER, 'details.json')
    d = json.load(open(pfad)) if os.path.exists(pfad) else {}
    with Pool(6) as p:
        for n, z in p.imap_unordered(werk, ns):
            print(n, z); z.pop('quelle'); d[str(n)] = z
    json.dump(d, open(pfad, 'w'), indent=1)
