// Variante W: wie V, aber die Werke hängen an Josts Orten statt in Wohnräumen. Raumdaten in orte.json, Bilder aus orte.py.
import fs from 'node:fs';
import { wandseite } from './wand.mjs';
export const orte = JSON.parse(fs.readFileSync(new URL('./orte.json', import.meta.url), 'utf8')).orte;
const B = 1586, H = 992, AUGE = 155, ZOOM = 1.7, LUFT = 34; // Raumbild in Pixeln, Hängehöhe der Bildmitte in cm, größter Ausschnitt, Rand im Ausschnitt
const pct = n => Number((n * 100).toFixed(3)) + '%';
const klemme = (x, a, b) => Math.min(Math.max(x, a), b);

// Größe des Werks in cm wie in V: Die längere Seite stimmt, die andere folgt dem Foto. Ohne Maße gilt die geschätzte Breite.
export function groesse(w) {
  const a = w.katalog, [l, o, r, u] = a.trim || [0, 0, 0, 0], ratio = w.w / w.h * (1 - l - r) / (1 - o - u);
  const breite = a.height ? Math.max(a.width, a.height) * Math.min(1, ratio) : a.estimate || 90;
  const hoehe = breite / ratio, spitze = (breite + hoehe) / Math.SQRT2; // Platzbedarf eines um 45 Grad gedrehten Werks
  return { breite, hoehe, platz: w.raute ? [spitze, spitze] : [breite, hoehe], trim: [l, o, r, u] };
}
// Platz an der Wand in Pixeln des Raumbildes. null: Das Werk ist für diesen Raum zu groß, verkleinert wird nie.
export function haengung(w, ort) {
  const cm = ort.mass.px / ort.mass.cm, g = groesse(w), [b, h] = g.platz.map(n => n * cm);
  for (const { frei: [l, o, r, u], mitte, rand } of ort.plaetze) {
    const s = rand * cm;
    if (b > r - l - 2 * s || h > u - o - 2 * s) continue;
    return { cm, b, h, innen: [g.breite * cm, g.hoehe * cm], x: klemme(mitte - b / 2, l + s, r - s - b), y: klemme(ort.boden - AUGE * cm - h / 2, o + s, u - s - h), trim: g.trim };
  }
  return null;
}
// Drei Fassungen aus orte.py, der Browser wählt nach Anzeigegröße. Fehlen sie noch, dient das Foto der Galerie.
function fotos(w, anteil) {
  // Bei gedrehten Werken enthält orte/werke die gerade Fassung, der Rahmen dreht sich im CSS.
  const p = art => `assets/orte/werke/${String(w.reihe).padStart(2, '0')}${art}.webp`;
  if (!fs.existsSync(new URL('../../' + p('-s'), import.meta.url))) return { bild: w.mittel };
  const breite = kante => Math.round(kante * Math.min(1, w.w / w.h));
  return { bild: p(''), klein: p('-s'), satz: [['-s', 480], ['-m', 800], ['', 1200]].map(([a, k]) => `${p(a)} ${breite(k)}w`).join(', '),
    sizes: `(max-width:850px) ${(anteil * 90).toFixed(1)}vw, ${(anteil * 56).toFixed(1)}vw` };
}
function raum(w, ort) {
  const p = haengung(w, ort);
  if (!p) return null;
  const { cm, b, h, innen: [ib, ih], x, y, trim: [l, o, r, u] } = p;
  // Ausschnitt: Werk, Fußboden und das, woran man den Ort und die Größe erkennt, bleiben zusammen im Bild.
  const q = ort.bezug;
  const [x0, y0, x1, y1] = [Math.min(x, q[0]) - LUFT, Math.min(y - LUFT, q[1]) - LUFT, Math.max(x + b, q[2]) + LUFT, Math.max(ort.boden, q[3]) + LUFT];
  const zoom = klemme(Math.min(B / (x1 - x0), H / (y1 - y0)), 1, ZOOM), fb = B / zoom, fh = H / zoom;
  const fx = klemme((x0 + x1 - fb) / 2, 0, B - fb), fy = klemme((y0 + y1 - fh) / 2, 0, H - fh);
  const [sx, sy, weich, stark] = ort.schatten;
  // Der Schatten dreht sich mit dem Rahmen, deshalb wird sein Versatz zurückgedreht.
  const dreh = w.raute ? `;--sx:${((sx + sy) / Math.SQRT2).toFixed(3)};--sy:${((sy - sx) / Math.SQRT2).toFixed(3)}` : '';
  return { name: ort.name, szene: `ort ${ort.id}`, ort: true, geschaetzt: !w.katalog.height, ...(w.raute && { raute: true }), ...fotos(w, ib * zoom / B / (1 - l - r)),
    raum: `--zoom:${zoom.toFixed(4)};--cm:${(cm * zoom / B * 100).toFixed(4)}cqw;--sx:${sx};--sy:${sy};--weich:${weich};--stark:${stark};width:${pct(zoom)};left:${pct(-fx / fb)};bottom:${pct(-(H - fy - fh) / fh)}`,
    rahmen: `left:${pct((x + (b - ib) / 2) / B)};top:${pct((y + (h - ih) / 2) / H)};width:${pct(ib / B)};height:${pct(ih / H)};--wand:${pct(B / b)} ${pct(H / h)};--licht:${pct(x / (B - b))} ${pct(y / (H - h))}${dreh}`,
    druck: `width:${pct(1 / (1 - l - r))};height:${pct(1 / (1 - o - u))};left:${pct(-l / (1 - l - r))};top:${pct(-o / (1 - o - u))}` };
}
export default wandseite({ buchstabe: 'W', raeumeVon: w => orte.map(o => raum(w, o)).filter(Boolean), kopf: '<link rel="stylesheet" href="assets/varianten/orte.css">\n' });
