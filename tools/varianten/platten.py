"""Bereitet die Werkfotos für die Varianten R bis U auf (Aufruf: py tools/varianten/platten.py [Nr …]).

Rechteckige Werke werden auf die Blattkante entzerrt, freie Formen an der Außenkontur
freigestellt. Innen bleibt alles, wie es ist, auch die weißen Kartonteile und das Weiß dazwischen.
Ein Weißabgleich über die mitfotografierte Wand oder das Papier nimmt nur den Grau- und Farbstich heraus.
Ergebnis: assets/platten/NN.webp (lange Kante bis 1800 px) und NN-s.webp (bis 800 px).
"""
import sys, os, json
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'assets', 'works', 'werk-%02d.jpg')
OUT = os.path.join(ROOT, 'assets', 'platten')

# Ecken in Prozent der Bildkante: links oben, rechts oben, rechts unten, links unten; dazu Einzug in Prozent
ECKEN = {
    2: ((12.2, 9.5), (89.3, 9.2), (89.3, 88.2), (12.1, 88.6), 1.2),
    3: ((6.2, 7.1), (86.3, 6.3), (87.9, 88.6), (9.0, 90.0), 1.2),
    4: ((10.6, 6.2), (94.0, 6.3), (93.2, 91.3), (11.9, 91.2), 1.0),
    5: ((7.9, 7.7), (93.0, 7.0), (92.3, 93.7), (9.4, 94.5), 1.2),
    9: ((13.9, 2.9), (87.1, 3.2), (88.2, 96.1), (13.7, 96.5), .7),
    10: ((18.6, 4.8), (83.2, 4.9), (82.0, 94.0), (17.3, 93.9), .6),
    11: ((19.1, 7.4), (81.9, 7.4), (81.5, 93.3), (19.4, 93.0), .8),
    15: ((17.5, .9), (82.1, .8), (85.5, 96.1), (21.0, 97.7), .9),
}
RAND = {14: 1.6, 17: .5, 18: .9, 19: .5, 20: .5, 21: 1.6, 22: .5, 23: 1.4}   # nur knapp beschneiden
FREI = {1: 5, 6: 26, 7: 24, 8: 26, 12: 22, 13: 22, 16: 26}                   # Schließradius in px bei 2000 px
MASS = {2: 39.7/54.5, 3: 39.7/54.5, 4: 39.7/54.5, 5: 39.7/54.5, 9: .6, 10: 114/222, 11: 114/222}


def grund(a, wand):
    """Helligkeitsverlauf der Wand je Kanal als Polynom dritten Grades."""
    h, w, _ = a.shape
    y, x = np.mgrid[0:h, 0:w]
    y, x = y / h - .5, x / w - .5
    T = np.stack([x**i * y**j for i in range(4) for j in range(4 - i)], -1)
    s = wand & (np.random.default_rng(1).random((h, w)) < 60000 / max(1, wand.sum()))
    out = np.empty_like(a)
    for c in range(3):
        k, *_ = np.linalg.lstsq(T[s], a[..., c][s], rcond=None)
        out[..., c] = T @ k
    return out


def abgleich(a, ziel=(.972, .968, .958), chroma=.13, hell=62):
    m = a.max(-1); n = a.min(-1); l = a.mean(-1)
    wand = (m - n < chroma) & (l > np.percentile(l, hell) * .82)
    g = grund(a, wand)
    r = l / g.mean(-1)
    wand &= (r > .94) & (r < 1.08)
    g = grund(a, wand)
    return np.clip(a * np.array(ziel) / np.clip(g, .2, 1), 0, 1)


def frei(n, im):
    f = 2000 / max(im.size)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS) if f < 1 else im
    a = np.asarray(im, np.float32) / 255
    if n == 1:
        # Triptychon: die Wand ist glatt, die Kartonstücke sind kleinteilig. Also entscheidet die Struktur.
        l = a.mean(-1)
        fein = l - nd.gaussian_filter(l, 4)
        fg = np.sqrt(nd.gaussian_filter(fein ** 2, 5)) > .042
        farbe = nd.binary_opening((a.max(-1) - a.min(-1) > .34) | (l < .4), iterations=1)
        farbe = nd.distance_transform_edt(~farbe) < 9
        farbe = nd.distance_transform_edt(farbe) > 6
        a = np.clip(a * (1.03, 1.03, 1.06), 0, 1)
    else:
        a = abgleich(a)
        m, mi, l = a.max(-1), a.min(-1), a.mean(-1)
        fg = nd.binary_opening((m - mi > .2) | (l < .5), iterations=1)
    lab, k = nd.label(fg)
    size = nd.sum(fg, lab, range(1, k + 1))
    fg = np.isin(lab, 1 + np.flatnonzero(size > (4000 if n == 1 else 220)))
    r = FREI[n] * max(im.size) / 2000
    pad = int(r) + 4
    P = np.pad(fg, pad)
    zu = nd.distance_transform_edt(~P) < r
    zu = nd.distance_transform_edt(zu) >= r
    zu = nd.binary_fill_holes(zu | P)[pad:-pad, pad:-pad]
    if n == 1:
        zu = nd.binary_erosion(zu, iterations=2) & nd.binary_fill_holes(farbe)
    lab, k = nd.label(zu)
    size = nd.sum(zu, lab, range(1, k + 1))
    zu = np.isin(lab, 1 + np.flatnonzero(size > size.max() * .0006))
    al = np.clip(nd.gaussian_filter(zu.astype(np.float32), 1.3) * 2.2 - .75, 0, 1)
    ys, xs = np.where(al > .02)
    b = (max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4)
    out = np.dstack([a, al])
    return Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA').crop(b)


def eck(n, im):
    *q, ein = ECKEN[n]
    c = np.array(q, float)
    m = c.mean(0)
    c = m + (c - m) * (1 - ein / 50)
    W, H = im.size
    p = c / 100 * [W, H]
    h = (np.linalg.norm(p[3] - p[0]) + np.linalg.norm(p[2] - p[1])) / 2
    w = h * MASS[n] if n in MASS else (np.linalg.norm(p[1] - p[0]) + np.linalg.norm(p[2] - p[3])) / 2
    w, h = round(w), round(h)
    A, B = [], []
    for (x, y), (u, v) in zip([(0, 0), (w, 0), (w, h), (0, h)], p):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    k = np.linalg.solve(np.array(A), np.array(B))
    im = im.transform((w, h), Image.PERSPECTIVE, k, Image.BICUBIC)
    if n in (2, 3, 4, 5):
        im = Image.fromarray((abgleich(np.asarray(im, np.float32) / 255, hell=80) * 255 + .5).astype(np.uint8))
    return im


def werk(n):
    im = Image.open(SRC % n).convert('RGB')
    if n in FREI:
        im = frei(n, im)
    elif n in ECKEN:
        im = eck(n, im)
    else:
        r = RAND[n] / 100 * min(im.size)
        oben = r * (2.2 if n == 21 else 1)
        unten = r * (2.4 if n == 23 else 1)
        im = im.crop((round(r), round(oben), round(im.width - r), round(im.height - unten)))
    for name, kante, q in (('', 1800, 86), ('-s', 800, 80)):
        k = im.copy(); k.thumbnail((kante, kante), Image.LANCZOS)
        k.save(os.path.join(OUT, f'{n:02d}{name}.webp'), quality=q, method=5)
        if not name: gross = k.size
    return n, gross


if __name__ == '__main__':
    ns = [int(x) for x in sys.argv[1:]] or range(1, 24)
    pfad = os.path.join(OUT, 'masse.json')
    m = json.load(open(pfad)) if os.path.exists(pfad) else {}
    with Pool(6) as p:
        for n, s in p.imap_unordered(werk, ns):
            m[str(n)] = s
    json.dump(dict(sorted(m.items(), key=lambda x: int(x[0]))), open(pfad, 'w'))
    print(m)
