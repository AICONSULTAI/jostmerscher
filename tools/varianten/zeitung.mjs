import { werke, werk, buecher, mail, verlag, bild, link, angaben, seite, recht, vita, esc, zahl } from './daten.mjs';

// 16 Seiten. Auf der Bühne liegen immer zwei nebeneinander, am Handy stehen sie untereinander.
const SEITE = { 20: 1, 18: 2, 17: 2, 19: 3, 22: 4, 21: 5, 10: 6, 11: 7, 23: 8, 14: 8, 15: 8, 16: 9, 9: 9, 2: 10, 3: 10, 4: 10, 5: 10, 6: 11, 7: 11, 8: 11, 12: 11, 13: 11, 1: 16 };
if (Object.keys(SEITE).length !== 23) throw new Error('Nicht jedes Werk hat eine Seite');
const voll = w => [`<b>${esc(w.titel)}</b>`, ...angaben(w).map(esc), w.datum?.text].filter(Boolean).join(', ');
const abb = (n, { sizes = '(min-width:1000px) 44vw, 94vw', klasse = '', eager = false, text = true, knapp = false } = {}) => { const w = werk(n); return `<figure class="abb ${klasse}" style="--ar:${(w.w / w.h).toFixed(4)}">${link(w, bild(w, { sizes, eager }))}${text ? `<figcaption>${knapp ? kurz(w) : voll(w)}</figcaption>` : ''}</figure>`; };
const s = (n, klasse, innen, { kopf = true, titel } = {}) => `<section class="seite ${klasse}" id="seite-${n}" data-n="${n}" aria-label="Seite ${n}${titel ? `: ${titel}` : ''}"><div class="innen">${kopf ? `<p class="kolumne"><span>${n}</span><span>Werkverzeichnis Jost Merscher</span></p>` : ''}${innen}</div></section>`;
const kurz = w => `<b>${esc(w.titel)}</b><br>${[w.mass, w.datum?.text.replace(' 2026', '')].filter(Boolean).join(', ')}`;
const lineal = cm => `<div class="lineal" aria-hidden="true">${Array.from({ length: Math.floor(cm / 20) + 1 }, (_, i) => `<i style="bottom:${(i * 20 / cm * 100).toFixed(2)}%">${i % 5 ? '' : `<span>${i * 20}</span>`}</i>`).join('')}</div>`;
const quer = (n, halb) => { const w = werk(n); return `<figure class="quer ${halb}" style="--ar:${(w.w / w.h).toFixed(4)}">${link(w, bild(w, { sizes: '(min-width:1000px) 90vw, 100vw' }), halb === 'rechts' ? ' tabindex="-1" aria-hidden="true"' : '')}</figure>`; };

const teaser = [[18, 'Blaues Café', 2], [22, 'Wächter', 4], [11, 'Der letzte Tag', 7], [5, 'Vier Blätter in sieben Tagen', 10], [13, 'Freie Formen', 11]];
const qm = w => w.hoch ? `${(w.hoch * w.breit / 1e4).toFixed(2).replace('.', ',')}` : '';
const MASSE = [[1, 14], [12, 10, 11, 7], [8, 9, 13, 6, 5, 4, 3, 2]];
const B = { vulkane: [640, 1026], reigen: [640, 1005], tauben: [570, 845] };

const seiten = [
  s(1, 'titel', `
<p class="leiste"><span>Gemälde, Objekte, Collagen und Romane</span><span>16 Seiten</span></p>
<p class="kopfzeile">Werkverzeichnis</p>
<p class="leiste zweite"><span>Jost Merscher</span><span>23 Werke, drei Romane</span><span>2026</span></p>
<h2>Der Tod des blinden Minotaurus</h2>
<div class="aufmacher">${abb(20, { eager: true, sizes: '(min-width:1000px) 60vw, 94vw' })}
<ol class="teaser">${teaser.map(([n, t, p]) => `<li><a href="#seite-${p}"><span class="klein">${bild(werk(n), { sizes: '160px' }).replace(/alt="[^"]*"/, 'alt=""')}</span><b>${t}</b><span>Seite ${p}</span></a></li>`).join('')}</ol></div>`, { kopf: false, titel: 'Titelseite' }),
  s(2, 'cafe', `${quer(18, 'links')}<div class="unten">${abb(17)}<div><h2>Blaues</h2><p class="unter heftnur"><b>2</b> Links: ${voll(werk(17))}</p></div></div>`, { titel: 'Blaues Café', kopf: false }),
  s(3, 'cafe', `${quer(18, 'rechts')}<div class="unten"><div><h2>Café</h2><p class="unter heftnur">Oben: ${voll(werk(18))}<br>Rechts: ${voll(werk(19))} <b>3</b></p></div>${abb(19)}</div>`, { kopf: false }),
  s(4, 'waechter', `<h2>Wächter</h2>${abb(22)}`, { titel: 'Wächter' }),
  s(5, 'meer', `<p class="kolumne"><span>5</span></p>${abb(21)}<h2>Meeresrauschen</h2>`, { titel: 'Meeresrauschen', kopf: false }),
  s(6, 'hoch aufbruch', `<h2>Aufbruch</h2>${abb(10)}${lineal(222)}`, { titel: 'Aufbruch' }),
  s(7, 'hoch letzter', `<h2>Der letzte Tag</h2>${abb(11)}${lineal(222)}`, { titel: 'Der letzte Tag' }),
  s(8, 'band', `${quer(23, 'links')}<div class="unten"><h2>Werk <span>23</span></h2>${abb(14, { knapp: true })}${abb(15, { knapp: true })}</div>`, { titel: 'Werk 23', kopf: false }),
  s(9, 'band', `${quer(23, 'rechts')}<div class="unten"><p class="unter heftnur">Oben: ${voll(werk(23))}</p>${abb(9, { knapp: true })}${abb(16, { knapp: true })}</div>`, { kopf: false }),
  s(10, 'vier', `<h2>Vier Blätter in sieben Tagen</h2><p class="unter">Alle vier: Acryl und farbiger Karton auf Bütten, 54,5 × 39,7 cm</p><div class="raster">${[2, 3, 4, 5].map(n => `<figure class="abb">${link(werk(n), bild(werk(n), { sizes: '(min-width:1000px) 22vw, 60vw' }))}<figcaption><strong>${werk(n).datum.t}.</strong> Juni<br><b>${werk(n).titel}</b></figcaption></figure>`).join('')}</div>`, { titel: 'Vier Blätter in sieben Tagen' }),
  s(11, 'formen', `<h2>Freie Formen</h2><div class="reihe">${[7, 6].map(n => abb(n, { knapp: true })).join('')}</div><div class="reihe zwei">${[12, 8, 13].map(n => abb(n, { knapp: true, sizes: '(min-width:1000px) 24vw, 70vw' })).join('')}</div>`, { titel: 'Freie Formen' }),
  s(12, 'liste', `<h2>Alle Werke</h2><table><thead><tr><th>Nr.</th><th>Titel</th><th>Werkart</th><th>Technik</th><th>H × B in cm</th><th>m²</th><th>Datum</th><th>Seite</th></tr></thead><tbody>${werke.map(w => `<tr><td>${w.nr}</td><th scope="row">${esc(w.titel)}</th><td>${esc(w.art.replace(' (Triptychon)', ''))}</td><td>${esc(w.technik || '–')}</td><td>${(w.mass || '–').replace(' cm', '')}</td><td>${qm(w) || '–'}</td><td>${w.datum ? `${w.datum.t}.${w.datum.m}.` : '–'}</td><td><a href="#seite-${SEITE[w.nr]}">${SEITE[w.nr]}</a></td></tr>`).join('')}</tbody></table><p class="fuss-note">Alle Daten aus dem Jahr 2026. Ein Strich steht, wo keine Angabe vorliegt.</p>`, { titel: 'Alle Werke' }),
  s(13, 'groessen', `<h2>Alle in einem Maßstab</h2><div class="regal">${MASSE.map(r => `<div>${r.map(n => { const w = werk(n); return `<figure style="--b:${w.breit};--h:${w.hoch}">${link(w, bild(w, { sizes: '(min-width:1000px) 26vw, 60vw' }))}<figcaption>${/^Werk/.test(w.titel) ? w.nr : esc(w.titel)}</figcaption></figure>`; }).join('')}</div>`).join('')}</div><p class="fuss-note">14 Werke mit bekannten Maßen. Das breiteste misst 438 Zentimeter, die vier Blätter je 39,7.</p>`, { titel: 'Größenvergleich' }),
  s(14, 'romane', `<h2>Romane</h2><div class="drei">${buecher.map(b => `<article><a href="${b.url}"><img src="assets/platten/buch-${b.cover}.webp" width="${B[b.cover][0]}" height="${B[b.cover][1]}" alt="Buchumschlag: ${esc(b.title)}" loading="lazy"></a><div><h3>${esc(b.title)}</h3><p>${b.year}${b.author ? `, ${b.author}` : ''}<br>${b.pages} Seiten, Ganymed Edition</p><p><a href="${b.url}">Beim Verlag ansehen</a></p></div></article>`).join('')}</div>`, { titel: 'Romane' }),
  s(15, 'person', `<h2 class="jahr">1952</h2><div class="spalten">${vita.map(p => `<p>${p}</p>`).join('')}</div>`, { titel: 'Person' }),
  s(16, 'rueck', `${abb(1, { text: false, sizes: '(min-width:1000px) 50vw, 100vw' })}<p class="unter">${voll(werk(1))}</p><h2>Kontakt</h2><p class="post"><a href="mailto:${mail}">${mail.replace('@', '@<wbr>')}</a></p><p class="impressum"><span>© 2026 Jost Merscher</span> <a href="${verlag}">Ganymed Edition</a> ${recht}</p>`, { titel: 'Kontakt', kopf: false }),
];

export default seite({
  buchstabe: 'S', klasse: 'zeitung', titel: 'Jost Merscher – Werkverzeichnis', grund: '#d3151c', schrift: ['Besley', 'SofiaSansExtraCondensed'],
  frueh: "if(matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 1160px) and (min-height: 660px)').matches)document.documentElement.classList.add('heft')",
  kopf: `<a class="marke" href="#seite-1">Jost Merscher</a>
<nav class="menue" aria-label="Hauptnavigation"><a href="#seite-1">Titel</a><a href="#seite-2">Werke</a><a href="#seite-12">Verzeichnis</a><a href="#seite-14">Romane</a><a href="#seite-15">Person</a><a href="#seite-16">Kontakt</a></nav>`,
  inhalt: `<main id="inhalt"><h1 class="unsichtbar">Werkverzeichnis Jost Merscher: Gemälde, Objekte, Collagen und Romane</h1>
<div class="lauf" id="lauf"><div class="tisch" id="tisch">
<div class="blatt" id="blatt">
${seiten.join('\n')}
<div class="schein" id="fall" aria-hidden="true"><i></i></div><div class="schein" id="falz" aria-hidden="true"><i></i></div>
</div>
<canvas id="druck" aria-hidden="true"></canvas>
<p class="spruch" id="spruch" aria-hidden="true">Gemälde, Objekte,<br>Collagen und Romane</p>
<button type="button" class="blaettern" id="zurueck" aria-label="Zurückblättern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
<button type="button" class="blaettern" id="vor" aria-label="Weiterblättern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
</div></div></main>`,
});
