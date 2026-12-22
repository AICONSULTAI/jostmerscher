"""Farbraum (T): Buchstabenformen der Anybody (wght 900) in drei Breiten, damit die Wandtitel
im Canvas stufenlos breiter werden. Schreibt assets/varianten/lettern.js."""
import json, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
W = os.path.join(os.path.dirname(__file__), '../..')
f = TTFont(os.path.join(W, 'assets/fonts/Anybody.woff2'))
cmap, out = f.getBestCmap(), {}
for z in sorted(set('BLAUES CAFÉ 123 WERK 13 5 WÄCHTER 1 9 8 FARBEN')):
    lagen = []
    for wd in (50, 100, 150):
        gs = f.getGlyphSet(location={'wdth': wd, 'wght': 900})
        pen = DecomposingRecordingPen(gs); g = gs[cmap[ord(z)]]; g.draw(pen)
        form, zahlen = '', []
        for op, pts in pen.value:
            if op == 'moveTo': form += 'M'; zahlen += pts[0]
            elif op == 'lineTo': form += 'L'; zahlen += pts[0]
            elif op == 'qCurveTo':
                if pts[-1] is None:
                    p = list(pts[:-1]); a = tuple((p[-1][k] + p[0][k]) / 2 for k in (0, 1)); form += 'M'; zahlen += a; pts = tuple(p) + (a,)
                for c, e in decomposeQuadraticSegment(pts): form += 'Q'; zahlen += [*c, *e]
            else: form += 'Z'
        lagen.append((form, [round(v / 2) for v in zahlen], round(g.width / 2)))
    assert len({l[0] for l in lagen}) == 1, z
    out[z] = {'f': lagen[0][0], 'b': [l[2] for l in lagen], 'p': [l[1] for l in lagen]}
ziel = os.path.join(W, 'assets/varianten/lettern.js')
open(ziel, 'w', encoding='utf8', newline='\n').write('// Erzeugt mit tools/varianten/lettern.py aus Anybody (SIL Open Font License 1.1). Einheit: 1000 je Geviert.\nexport default ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'Zeichen', os.path.getsize(ziel) // 1024, 'KB')
