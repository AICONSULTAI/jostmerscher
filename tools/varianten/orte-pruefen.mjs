// Rechnet die Maßstäbe der Variante W nach: node tools/varianten/orte-pruefen.mjs
import fs from 'node:fs';
import { orte, haengung, groesse } from './orte.mjs';
import { liste } from './wand.mjs';
const werke = liste.filter(w => w.katalog), html = fs.readFileSync(new URL('../../orte.html', import.meta.url), 'utf8');
const daten = JSON.parse(html.match(/id="werkdaten">(.*?)<\/script>/s)[1]);
let fehler = 0; const f = (x, n = 1) => x.toFixed(n).padStart(7);
console.log('Raum                    px/cm   Gegenprobe');
for (const o of orte) {
  const cm = o.mass.px / o.mass.cm, p = o.probe.px / cm, gut = p >= o.probe.cm[0] - .5 && p <= o.probe.cm[1] + .5;
  if (!gut) fehler++;
  console.log(o.name.padEnd(22), f(cm, 3), ` ${o.probe.was}: ${p.toFixed(0)} cm (üblich ${o.probe.cm.join(' bis ')})${gut ? '' : '  ABWEICHUNG'}`);
}
// Jedes gezeigte Werk aus der fertigen Seite zurückrechnen: Rahmen in Prozent des Raumbildes → cm
for (const w of werke) for (const r of daten[w.id].raeume) {
  const o = orte.find(x => x.name === r.name), cm = o.mass.px / o.mass.cm, z = k => Number(r.rahmen.match(new RegExp(`(?:^|;)${k}:([\\d.]+)%`))[1]) / 100;
  const ist = [z('height') * 992 / cm, z('width') * 1586 / cm], g = groesse(w), soll = w.katalog.height ? Math.max(w.katalog.height, w.katalog.width) : null;
  if (Math.abs(ist[0] - g.hoehe) > .3 || Math.abs(ist[1] - g.breite) > .3 || (soll && Math.abs(Math.max(...ist) - soll) > .5)) { fehler++; console.log('FALSCH', w.reihe, r.name, ist, soll); }
  // Gedrehte Werke: Der Rahmen steht gerade in den Daten, an der Wand zählt die Raute um denselben Mittelpunkt.
  const [pb, ph] = w.raute ? [(ist[0] + ist[1]) / Math.SQRT2, (ist[0] + ist[1]) / Math.SQRT2] : [ist[1], ist[0]];
  const l = z('left') * 1586 + (ist[1] - pb) / 2 * cm + 1e-3, t = z('top') * 992 + (ist[0] - ph) / 2 * cm + 1e-3;
  if (!!r.raute !== w.raute) { fehler++; console.log('DREHUNG FEHLT', w.reihe, r.name); }
  if (!o.plaetze.some(({ frei: q }) => l >= q[0] && t >= q[1] && l + pb * cm <= q[2] + .5 && t + ph * cm <= q[3] + .5)) { fehler++; console.log('RAGT HERAUS', w.reihe, r.name); }
}
console.log('\nWerk  H × B laut Liste    im Raum      fehlt in (zu groß)');
for (const w of werke.sort((a, b) => groesse(a).hoehe * groesse(a).breite - groesse(b).hoehe * groesse(b).breite)) {
  const g = groesse(w), a = w.katalog;
  console.log(String(w.reihe).padStart(3), (a.height ? `${a.height} × ${a.width}` : 'geschätzt').padEnd(18), `${f(g.hoehe)} ×${f(g.breite)}   `, orte.filter(o => !haengung(w, o)).map(o => o.name).join(', ') || '–');
}
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles maßstäblich.'); process.exitCode = fehler ? 1 : 0;
