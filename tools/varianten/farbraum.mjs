import fs from 'node:fs';
import { werke, werk, buecher, mail, verlag, farben, bild, link, angaben, seite, recht, vita, esc, nn } from './daten.mjs';
const details = JSON.parse(fs.readFileSync(new URL('./details.json', import.meta.url), 'utf8'));

// Die Kette: Jede Wand hat die Farbe des Flecks, durch den man gekommen ist.
// wand = Wandfarbe (nahe am gemessenen Fleck, etwas satter), schrift = Farbe des Wandtitels, durch = Name der nächsten Farbe
const KETTE = [
  { nr: 18, wand: '#ff6fa8', schrift: '#e0141f', quer: ['BLAUES', 'CAFÉ 2'], durch: 'Blau' },
  { nr: 13, wand: '#2370b8', schrift: '#ff5a1f', quer: ['WERK', '13'], durch: 'Gelb' },
  { nr: 5, wand: '#ffea2e', schrift: '#ff7ab8', quer: ['WERK 5'], durch: 'Türkis' },
  { nr: 22, wand: '#00a3cf', schrift: '#0b2f8a', quer: ['WÄCHTER'], durch: 'Grün' },
  { nr: 1, wand: '#3f7a18', schrift: '#ffb3d9', quer: ['WERK', '1'], durch: 'Rot' },
  { nr: 9, wand: '#dc2a2c', schrift: '#ffb400', quer: ['WERK 9'], durch: 'Rosa' },
  { nr: 19, wand: '#f07f86', schrift: '#5b1a8c', quer: ['BLAUES', 'CAFÉ 3'], durch: 'Nachtblau' },
  { nr: 8, wand: '#071a52', schrift: '#2f7bff', quer: ['WERK 8'], durch: 'Weiß' },
];
const ENDE = { nr: 0, wand: '#f1efee', schrift: ['#dc2a2c', '#2370b8', '#ff7a1a', '#3f7a18', '#5b1a8c', '#ff6fa8'], quer: ['FARBEN'] };
const daten = [...KETTE.map(k => { const w = werk(k.nr); return { ...k, w: w.w, h: w.h, ziel: details[k.nr] }; }), ENDE];

const raum = (k, i) => {
  const w = werk(k.nr), n = [...KETTE, { wand: ENDE.wand }][i + 1];
  return `<li class="raum" id="raum-${k.nr}" style="--wand:${k.wand};--schrift:${k.schrift}">
  ${link(w, bild(w, { sizes: '(min-aspect-ratio:1/1) 66vw, 200vw', eager: i < 1 }))}
  <div class="schild"><h2>${esc(w.titel)}</h2><p>${[...angaben(w), w.datum?.text].filter(Boolean).join('<br>')}</p>
  <a class="weiter" href="#${i < KETTE.length - 1 ? `raum-${KETTE[i + 1].nr}` : 'farben'}" style="--f:${n.wand}">Durch das ${k.durch}</a></div>
</li>`;
};

const lch = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .8086757660 * s;
  return { L, C: Math.hypot(a, B), H: (Math.atan2(B, a) * 180 / Math.PI + 360) % 360 }; };
const bahn = w => {
  const p = farben[w.nr].palette.map(([h, a]) => ({ h, a, ...lch(h) }));
  const bunt = p.filter(x => x.C >= .045).sort((a, b) => a.H - b.H), grau = p.filter(x => x.C < .045).sort((a, b) => a.L - b.L);
  const haupt = [...bunt].sort((a, b) => b.a * b.C - a.a * a.C)[0] || p[0];
  return `<li data-nr="${w.nr}" data-ton="${haupt.H.toFixed(0)}" data-flaeche="${Math.round(w.hoch * w.breit)}">${link(w, `<span class="band">${[...bunt, ...grau].map(x => `<i style="flex:${x.a};background:${x.h}"></i>`).join('')}</span>${bild(w, { sizes: '(min-width:800px) 76vw, 96vw', klasse: 'im-band' })}<span class="bahn-text"><b>${esc(w.titel)}</b> <span>${[w.art, w.mass].filter(Boolean).join(', ')}</span></span>`)}</li>`;
};

const B = { vulkane: ['#d62c16', '#ffffff', [640, 1026]], reigen: ['#ffcf1a', '#1a1200', [640, 1005]], tauben: ['#6fc6ea', '#04182e', [570, 845]] };

export default seite({
  buchstabe: 'T', klasse: 'farbraum', titel: 'Jost Merscher – Farbraum', grund: KETTE[0].wand, frueh: "if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('zoom')", schrift: ['Anybody', 'SofiaSansCondensed'],
  kopf: `<a class="marke" href="#raum-18">Jost Merscher</a>
<nav class="menue" aria-label="Hauptnavigation"><a href="#raum-18">Werke</a><a href="#farben">Farben</a><a href="#romane">Romane</a><a href="#person">Person</a><a href="#kontakt">Kontakt</a></nav>`,
  inhalt: `<main id="inhalt">
<h1 class="unsichtbar">Gemälde, Objekte, Collagen und Romane von Jost Merscher</h1>
<section class="zug" id="werke" aria-label="Acht Werke, verbunden durch ihre Farben" style="--n:${KETTE.length}">
<div class="buehne">
  <canvas id="wand" aria-hidden="true"></canvas>
  <ol class="raeume">
${KETTE.map(raum).join('\n')}
  </ol>
  <nav class="kette" aria-label="Zu einem Werk springen">${KETTE.map(k => `<a href="#raum-${k.nr}" style="--f:${k.wand}" aria-label="${esc(werk(k.nr).titel)}"></a>`).join('')}<a href="#farben" style="--f:${ENDE.wand}" aria-label="Farben aller Werke"></a></nav>
</div>
</section>
<section class="register" id="farben" aria-labelledby="farben-h">
  <div class="reg-kopf"><h2 id="farben-h">Farben</h2><p>Jede Zeile zeigt ein Werk als Anteile seiner Farben, gemessen am Foto.</p>
  <div class="ordnen" role="group" aria-label="Reihenfolge"><button type="button" data-nach="nr" aria-pressed="true">Nummer</button><button type="button" data-nach="ton" aria-pressed="false">Farbton</button><button type="button" data-nach="flaeche" aria-pressed="false">Größe</button></div></div>
  <ol class="bahnen">
${werke.map(bahn).join('\n')}
  </ol>
</section>
<section class="romane" id="romane" aria-labelledby="romane-h"><h2 id="romane-h">Romane</h2>
<div class="waende">${buecher.map(b => { const [g, t, m] = B[b.cover]; return `<article style="--wand:${g};--t:${t}"><a href="${b.url}"><img src="assets/platten/buch-${b.cover}.webp" width="${m[0]}" height="${m[1]}" alt="Buchumschlag: ${esc(b.title)}" loading="lazy"></a><h3>${esc(b.title)}</h3><p>${b.year}${b.author ? `, ${b.author}` : ''}, ${b.pages} Seiten<br><a href="${b.url}">Beim Verlag ansehen</a></p></article>`; }).join('')}</div></section>
<section class="person" id="person" aria-labelledby="person-h"><h2 id="person-h">Person</h2>${vita.map(p => `<p>${p}</p>`).join('')}</section>
</main>
<footer class="fuss" id="kontakt"><h2 class="unsichtbar">Kontakt</h2>
  <a class="post" href="mailto:${mail}" aria-label="${mail}"><span>${mail.split('@')[0]}@</span><span>${mail.split('@')[1]}</span></a>
  <p>Die Romane sind bei der <a href="${verlag}">Ganymed Edition</a> erschienen. <span>© 2026 Jost Merscher</span> ${recht}</p>
</footer>
<script type="application/json" id="daten">${JSON.stringify(daten)}</script>`,
});
