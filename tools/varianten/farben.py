"""Liest aus den freigestellten Werken Farbpaletten und einfarbige Stellen (für T) aus.
Aufruf: py tools/varianten/farben.py  ->  tools/varianten/farben.json"""
import json, os
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'assets', 'platten')


def lab(a):
    a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    l = np.cbrt(a @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]]))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.7936177850, -2.4285922050, .7827717662], [-.0040720468, .4505937099, -.8086757660]])


hexa = lambda c: '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in c)
# Kette der Räume in T: aus welchem Werk in welche Farbe
ZIEL = {18: (.15, .33, .66), 13: (.98, .86, .25), 5: (.05, .55, .60), 22: (.14, .36, .16), 1: (.82, .16, .16), 9: (.93, .47, .50), 19: (.05, .11, .33), 8: (.93, .93, .94)}


def werk(n):
    im = Image.open(os.path.join(P, f'{n:02d}-s.webp')).convert('RGBA')
    a = np.asarray(im, np.float32) / 255
    px = a[a[..., 3] > .9][:, :3]
    px = px[np.random.default_rng(n).choice(len(px), min(len(px), 14000), replace=False)]
    L = lab(px)
    best = None
    for s in range(3):
        c, z = kmeans2(L * [1, 2.2, 2.2], 11, minit='++', seed=s)
        e = ((L * [1, 2.2, 2.2] - c[z]) ** 2).sum()
        if best is None or e < best[0]: best = (e, z)
    z = best[1]
    pal = [(hexa(np.median(px[z == k], 0)), round(float((z == k).mean()), 3)) for k in range(11) if (z == k).any()]
    ziel = None
    if n in ZIEL:
        im = Image.open(os.path.join(P, f'{n:02d}.webp')).convert('RGBA')
        a = np.asarray(im, np.float32) / 255
        d = np.sqrt((((lab(a[..., :3]) - lab(np.array(ZIEL[n]))) * [1, 1.6, 1.6]) ** 2).sum(-1))
        m = (d < .1) & (a[..., 3] > .95)
        m = nd.binary_closing(m, iterations=2)
        m[[0, -1]] = 0; m[:, [0, -1]] = 0
        D = nd.distance_transform_edt(m)
        y, x = np.unravel_index(D.argmax(), D.shape)
        r = D.max()
        q = max(2, int(r * .5))
        f = np.median(a[y - q:y + q, x - q:x + q, :3].reshape(-1, 3), 0)
        ziel = dict(x=round(x / a.shape[1], 4), y=round(y / a.shape[0], 4), r=round(r / a.shape[1], 5), farbe=hexa(f))
    return n, dict(palette=pal, ziel=ziel)


if __name__ == '__main__':
    with Pool(6) as p: d = dict(p.map(werk, range(1, 24)))
    json.dump(d, open(os.path.join(ROOT, 'tools', 'varianten', 'farben.json'), 'w'), indent=0)
    for n in ZIEL: print(n, d[n]['ziel'])
