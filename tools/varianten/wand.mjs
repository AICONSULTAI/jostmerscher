// Variante V: Weiterentwicklung von E nach dem Feedback vom 27.12.2026. Variante W (orte.mjs) nutzt dieselbe Vorlage mit anderen Räumen.
// Werke 1 bis 23 kommen aus galerie/katalog/werke.json; Werke 24 bis 43 (ohne 36, das ist Werk 9), Objekte, Startgruppen und Journal aus wand.json.
import fs from 'node:fs';
import { werke, buecher, mail, verlag, auswahl, esc, nn, zahl } from './daten.mjs';
const lies = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const wand = lies('./wand.json');
const katalog = Object.fromEntries(lies('../../galerie/katalog/werke.json').art.map(a => [a.id, a]));

// ---------- Werke: Kategorie, Nummer, Reihenfolge ----------
const neue = wand.neu.filter(w => !w.doppelt).map(w => ({ ...w, art: w.art || '', technik: w.technik || '', mass: `${zahl(w.hoch)} × ${zahl(w.breit)} cm`, datum: w.datum && datumAus(w.datum) }));
const artFilter = art => art.startsWith('Gemälde') ? 'gemaelde' : art.startsWith('Objekt') ? 'objekte' : art ? 'collagen' : 'offen';
const stamm = [...werke, ...neue].map(w => {
  // raute: Das Werk ist um 45 Grad gedreht. Die Fotos zeigen es auf Weiß, in den Räumen dreht das CSS die gerade Fassung.
  const a = katalog[w.nr] || { height: w.hoch, width: w.breit }, raute = Math.abs(w.dreh) === 45, kante = Math.max(...masse(`galerie/works/werk-${nn(w.nr)}.jpg`)), [bw, bh] = masse(`galerie/works/werk-${nn(w.nr)}-1200.jpg`), [kw] = masse(`galerie/works/werk-${nn(w.nr)}-800.jpg`);
  return { id: `w${nn(w.nr)}`, titel: /^Werk \d+$/.test(w.titel) ? '' : w.titel, art: w.art, filter: artFilter(w.art), raute,
    datum: w.datum || (wand.daten[w.nr] ? datumAus(wand.daten[w.nr]) : null), technik: w.technik, mass: w.mass.replace(/ /g, '\u00a0'), alt: w.alt, w: bw, h: bh, kante, katalog: a, reihe: w.nr,
    klein: `galerie/works/werk-${nn(w.nr)}-800.jpg`, kleinW: kw, mittel: `galerie/works/werk-${nn(w.nr)}-1200.jpg`, gross: `galerie/works/werk-${nn(w.nr)}.jpg`,
    ansichten: wand.ansichten[w.nr] || [['Detail', `assets/wand/detail-${nn(w.nr)}.webp`]] };
});
const objekte = wand.objekte.map((o, i) => ({ ...o, filter: 'objekte', datum: o.datum && datumAus(o.datum), reihe: 1000 + i, klein: o.bild, mittel: o.bild, gross: o.bild, kleinW: o.w }));

function datumAus(s) {
  const [t, m, j] = s.split('.').map(Number);
  return { t, m, j, iso: `${j}-${nn(m)}-${nn(t)}`, text: new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(j, m - 1, t)) };
}
// Breite und Höhe aus dem JPEG-Kopf, damit width/height immer zur Datei passen.
function masse(p) {
  const b = fs.readFileSync(new URL('../../' + p, import.meta.url));
  for (let i = 2; i < b.length;) {
    const marke = b[i + 1];
    if (marke >= 0xc0 && marke <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marke)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw Error('Keine Maße in ' + p);
}

// Neu oben, alt unten. Werke ohne Datum stehen dahinter: Gemälde, Collagen, Objekte, dann Werke ohne Art.
const rang = { gemaelde: 0, collagen: 1, objekte: 2, offen: 3 };
export const liste = [...stamm, ...objekte].sort((a, b) =>
  (b.datum ? 1 : 0) - (a.datum ? 1 : 0) || (a.datum ? b.datum.iso.localeCompare(a.datum.iso) : rang[a.filter] - rang[b.filter]) || (a.datum ? b.reihe - a.reihe : a.reihe - b.reihe));
// #JJJJ-MM-TT, mit .1, .2 … nur, wenn mehrere Werke denselben Tag haben.
for (const w of liste) {
  const tag = liste.filter(x => w.datum && x.datum?.iso === w.datum.iso).sort((a, b) => a.reihe - b.reihe);
  w.nummer = w.datum ? `#${w.datum.iso}${tag.length > 1 ? '.' + (tag.indexOf(w) + 1) : ''}` : '';
}
const finde = id => liste.find(w => w.id === (typeof id === 'number' ? `w${nn(id)}` : id));

// ---------- Bausteine ----------
const pfeil = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 16h27M17 4l12 12-12 12"/></svg>`;
const neu = `<span class="unsichtbar"> (öffnet in neuem Tab)</span>`;
const raus = `<svg class="raus" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14 14 2M3 2h11v11"/></svg>`;
const extern = 'target="_blank" rel="noopener"';
const nr = w => w.nummer ? `<span class="nr">${w.nummer}</span>` : `<span class="nr offen"># folgt</span>`;
const schild = w => `${nr(w)}${w.titel ? `&nbsp;/ <span class="titel">${esc(w.titel)}</span>` : ''}`;
const angaben = w => [w.art, ...(w.technik || w.mass ? [w.technik, w.mass] : ['Angaben folgen'])].filter(Boolean).join(' · ');
const bild = (w, sizes, extra = ' loading="lazy" decoding="async"') => `<img src="${w.mittel}"${w.klein === w.mittel ? '' : ` srcset="${w.klein} ${w.kleinW}w, ${w.mittel} ${w.w}w" sizes="${sizes}"`} width="${w.w}" height="${w.h}" alt="${esc(w.alt)}"${extra}>`;
const oeffner = (w, innen, klasse = '') => `<a class="oeffner${klasse}" href="${w.gross}" data-werk="${w.id}">${innen}</a>`;
const pfeile = (vor, zurueck) => `<button type="button" class="pfeil links" aria-label="${zurueck}">${pfeil}</button><button type="button" class="pfeil rechts" aria-label="${vor}">${pfeil}</button>`;
const filter = [['alle', 'Alle'], ['collagen', 'Collagen'], ['gemaelde', 'Gemälde'], ['objekte', 'Objekte']];

// ---------- Raumansichten: Werk, Sofa und Wand im selben Maßstab ----------
const raeume = [{ szene: 'atelier', mitte: 793, sofa: 490, oben: 731, abstand: 56, name: 'Weißer Raum' }, { szene: 'zimmer', mitte: 796, sofa: 556, oben: 755, abstand: 56, name: 'Warmer Raum' }];
const gerade = p => p.replace(/(-\d+)\.jpg$/, '-gerade$1.jpg');
const pct = n => Number((n * 100).toFixed(3)) + '%';
function raum(w, r) {
  const a = w.katalog, [l, o, re, u] = a.trim || [0, 0, 0, 0], dx = 1 - l - re, dy = 1 - o - u, ratio = w.w / w.h * dx / dy;
  const soll = r.sofa / 250 * (a.height ? Math.max(a.width, a.height) * Math.min(1, ratio) : a.estimate || 90);
  const luft = r.szene === 'zimmer' && soll > 510 ? 135 : r.abstand;
  // Auf der Spitze braucht ein Quadrat die 1,41-fache Breite und Höhe; breite und hoehe sind hier der Platz an der Wand.
  const d = w.raute ? Math.SQRT2 : 1;
  const breite = Math.min(soll * d, ratio * (r.oben - luft - 47), 1180), hoehe = breite / ratio, b = breite / d, h = hoehe / d;
  const zoom = Math.min(1.69, 932 / (992 - r.oben + luft + hoehe), 1300 / breite);
  const x = r.mitte - breite / 2, y = r.oben - luft - hoehe;
  return { name: r.name, szene: r.szene, geschaetzt: !a.height, ...(w.raute ? { raute: true, bild: gerade(w.mittel), klein: gerade(w.klein) } : { bild: w.mittel }),
    raum: `--zoom:${zoom.toFixed(4)};width:${pct(zoom)};left:${pct(.5 - zoom * r.mitte / 1586)}`,
    rahmen: `left:${pct((x + (breite - b) / 2) / 1586)};top:${pct((y + (hoehe - h) / 2) / 992)};width:${pct(b / 1586)};height:${pct(h / 992)};--wand:${pct(1586 / breite)} ${pct(992 / hoehe)};--licht:${pct(x / (1586 - breite))} ${pct(y / (992 - hoehe))}`,
    druck: `width:${pct(1 / dx)};height:${pct(1 / dy)};left:${pct(-l / dx)};top:${pct(-o / dy)}` };
}
const werkdaten = raeumeVon => Object.fromEntries(liste.map(w => [w.id, {
  nummer: w.nummer, titel: w.titel, alt: w.alt, klein: w.klein, mittel: w.mittel, gross: w.gross, w: w.w, h: w.h,
  ...(w.raute && { raute: true }), angaben: [['Datum', w.datum?.text], ['Art', w.art], ['Technik', w.technik], ['Maße (H × B)', w.mass]].map(([k, v]) => [k, v || '']),
  ansichten: w.ansichten.map(([name, src]) => ({ name, src })), raeume: w.katalog ? raeumeVon(w) : [] }]));

// ---------- Abschnitte ----------
const start = `<section id="start" aria-label="Werkgruppen">
<div class="wand">
${wand.start.map((g, i) => `<div class="gruppe${i ? '' : ' da'}" data-filter="${g.filter}">
 <div class="haengung">${g.werke.map(finde).map((w, k) => oeffner(w, bild(w, `(max-width:850px) 76vw, ${Math.round(26 * w.w / w.h)}vw`, i ? ' decoding="async"' : k ? '' : ' fetchpriority="high"'), w === finde(g.breit) ? ' breit' : '').replace('<a ', `<a style="--ar:${(w.w / w.h).toFixed(4)}" `)).join('')}</div>
 <h2><a class="gruppentitel" href="#${g.filter}">${g.titel}<svg viewBox="0 0 16 24" aria-hidden="true"><path d="M8 1v21M2 16l6 6 6-6"/></svg></a></h2>
</div>`).join('\n')}
${pfeile('Nächste Werkgruppe', 'Vorige Werkgruppe')}
</div>
</section>`;

const kunst = `<section id="kunst"><div class="kopfzeile"><h2>Kunst</h2><nav class="filter" aria-label="Kunst filtern">${filter.map(([k, t]) => `<a href="#${k === 'alle' ? 'kunst' : k}"${k === 'alle' ? ' aria-current="true"' : ` id="${k}"`} data-filter="${k}">${t}</a>`).join('')}</nav></div>
<div class="galerie">
${liste.map((w, i) => `<figure data-filter="${w.filter}">${oeffner(w, `${bild(w, '(max-width:850px) 43vw, 27vw', i < 3 ? '' : undefined)}<span class="schild">${schild(w)}</span>`)}</figure>`).join('\n')}
</div></section>`;

const verzeichnis = `<section id="verzeichnis"><div class="kopfzeile"><h2>Verzeichnis</h2><div class="filter" role="group" aria-label="Verzeichnis filtern">${filter.map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === 'alle'}">${t}</button>`).join('')}</div></div>
<div class="zeilen">
${liste.map(w => `<a class="oeffner" href="${w.gross}" data-werk="${w.id}" data-filter="${w.filter}"><img src="${w.klein}" width="${w.w}" height="${w.h}" alt="" loading="lazy" decoding="async"><strong>${schild(w)}</strong>${w.datum ? `<time datetime="${w.datum.iso}">${w.datum.t}.${w.datum.m}.${w.datum.j}</time>` : '<span class="datum offen">folgt</span>'}<small>${esc(angaben(w))}</small></a>`).join('\n')}
</div></section>`;

const RATIO = { tauben: '570/845', reigen: '640/1005', vulkane: '640/1026' };
const romane = `<section id="romane"><div class="kopfzeile"><h2>Romane</h2><a class="verlag" ${extern} href="${verlag}">Ganymed Edition ${raus}${neu}</a></div>
<div class="books">
${buecher.map(b => `<a ${extern} href="${b.url}"><span class="book3d" style="--ba:${RATIO[b.cover]}"><span class="pages" aria-hidden="true"><span class="leaf">Leseprobe und Bestellung beim Verlag</span></span><span class="cover"><img src="assets/books/${b.cover}.jpg" width="${RATIO[b.cover].split('/')[0]}" height="${RATIO[b.cover].split('/')[1]}" alt="" loading="lazy"></span></span><div class="buch"><h3>${esc(b.title)}</h3><small>${[b.year, b.author, `${b.pages} Seiten`].filter(Boolean).join(' · ')}</small>${neu}</div></a>`).join('\n')}
</div></section>`;

const person = `<section id="person"><div class="kopfzeile"><h2>Person</h2></div>
<div class="vita"><img src="assets/wand/jost-merscher.webp" width="438" height="584" alt="Porträt von Jost Merscher" loading="lazy"><p>${esc(wand.person)}</p></div></section>`;

const journal = `<section id="journal"><div class="kopfzeile"><h2>Journal</h2></div>
${wand.journal.map(a => `<article class="eintrag">
<div class="schieber"><ul tabindex="0" aria-label="Bilder zu ${esc(a.titel)}">${a.bilder.map(([src, w, h, alt]) => `<li style="--ar:${(w / h).toFixed(4)}"><img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"></li>`).join('')}</ul>${pfeile('Nächste Bilder', 'Vorige Bilder')}</div>
<div class="zur"><div><h3>${esc(a.titel)}</h3><p>${esc(a.ort)}</p></div><a ${extern} href="${a.quelle}">${esc(a.quelltitel)} ${raus}${neu}</a></div>
</article>`).join('\n')}
</section>`;

const kontakt = `<section id="kontakt" aria-label="Kontakt">
<a class="mail" href="mailto:${mail}">${mail.replace('@', '@<wbr>')}</a>
<form class="newsletter" action="mailto:${mail}" method="post" enctype="text/plain">
<h3>Newsletter</h3>
<p id="nl-wozu">Eine Nachricht, sobald neue Gemälde, Objekte oder Collagen zu sehen sind.</p>
<div class="feld"><label class="unsichtbar" for="nl-mail">Ihre E-Mail-Adresse</label><input id="nl-mail" name="Newsletter" type="email" autocomplete="email" inputmode="email" placeholder="Ihre E-Mail-Adresse" aria-describedby="nl-wozu" required><button type="submit">Eintragen</button></div>
<p class="klein">Abmelden jederzeit per E-Mail. <a href="datenschutz.html">Datenschutz</a></p>
<p class="antwort" role="status"></p>
</form>
<footer>© 2026 Jost Merscher <a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="#start">Nach oben ↑</a></footer>
</section>`;

const schau = `<dialog class="schau" id="schau" aria-labelledby="schau-titel">
<button type="button" class="zu" aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20"/></svg></button>
<div class="ansichten" role="group" aria-label="Ansichten dieses Werks"></div>
<div class="buehne"><div class="flaeche"></div>${pfeile('Nächstes Werk', 'Voriges Werk')}</div>
<div class="tafel"><h2 id="schau-titel" aria-live="polite"></h2><dl></dl><p class="stand"></p></div>
</dialog>`;

const menue = [['kunst', 'Kunst'], ['verzeichnis', 'Verzeichnis'], ['romane', 'Romane'], ['person', 'Person'], ['journal', 'Journal'], ['kontakt', 'Kontakt']];
export const wandseite = ({ buchstabe = 'V', raeumeVon = w => raeume.map(r => raum(w, r)), kopf = '' } = {}) => `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jost Merscher – Gemälde, Objekte, Collagen, Romane</title>
<meta name="description" content="Gemälde, Objekte, Collagen und Romane von Jost Merscher, geboren 1952 in Montreal.">
<link rel="canonical" href="https://www.jostmerscher.de/">
<!-- Zum offiziellen Start diese Zeile entfernen und die Sitemap in robots.txt eintragen. -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Jost Merscher">
<meta property="og:title" content="Jost Merscher – Gemälde, Objekte, Collagen, Romane">
<meta property="og:description" content="Gemälde, Objekte und Collagen. Romane bei der Ganymed Edition.">
<meta property="og:url" content="https://www.jostmerscher.de/">
<meta property="og:image" content="https://www.jostmerscher.de/galerie/works/werk-07-1200.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<script>
document.documentElement.classList.add('js');
// Ältere Adressen: ?ansicht=a bis u liegen im Archiv.
(a => { const z = { a: 'original.html', b: 'original.html?ansicht=b', c: 'original.html?ansicht=c', d: 'd.html', l: 'raum.html', o: 'galerie/', p: 'galerie/farbflug.html', q: 'galerie/cafeglas.html', r: 'blog.html', s: 'zeitung.html', t: 'farbraum.html', u: 'stuecke.html', w: 'orte.html' }[a] || (/^[e-n]$/.test(a) && 'kunst.html?ansicht=' + a); if (z) location.replace(z + location.hash); })(new URLSearchParams(location.search).get('ansicht'));
</script>
<link rel="preload" href="assets/fonts/source-serif-4-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/libre-franklin-latin.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://www.jostmerscher.de/#person",
  "name": "Jost Merscher",
  "url": "https://www.jostmerscher.de/",
  "birthDate": "1952",
  "birthPlace": { "@type": "Place", "name": "Montreal, Kanada" },
  "jobTitle": "Bildender Künstler und Autor",
  "knowsAbout": ["Malerei", "Objektkunst", "Collage", "Literatur"],
  "sameAs": ["https://www.ganymed-edition.de/autoren-bei-ganymed/jost-merscher/"],
  "workExample": [
    { "@type": "Book", "name": "Tage der Tauben", "author": [{ "@id": "https://www.jostmerscher.de/#person" }, { "@type": "Person", "name": "Martin Murch" }], "datePublished": "2018", "isbn": "978-3-946223-65-8", "numberOfPages": 268, "bookFormat": "https://schema.org/Hardcover", "inLanguage": "de", "publisher": { "@type": "Organization", "name": "Ganymed Edition" }, "url": "https://www.ganymed-edition.de/buch-infos/tage-der-tauben/" },
    { "@type": "Book", "name": "Letzter Reigen", "alternativeHeadline": "Roman in achtzehn Begegnungen", "author": { "@id": "https://www.jostmerscher.de/#person" }, "datePublished": "2020", "isbn": "978-3-946223-85-6", "numberOfPages": 152, "bookFormat": "https://schema.org/Hardcover", "inLanguage": "de", "publisher": { "@type": "Organization", "name": "Ganymed Edition" }, "url": "https://www.ganymed-edition.de/buch-infos/letzter-reigen/" },
    { "@type": "Book", "name": "Vulkane, Paradiese und andere Zumutungen", "alternativeHeadline": "Die Abenteuer des Dr. Rochus Moje I", "author": { "@id": "https://www.jostmerscher.de/#person" }, "datePublished": "2024", "isbn": "978-3-949815-00-3", "numberOfPages": 276, "bookFormat": "https://schema.org/Hardcover", "inLanguage": "de", "publisher": { "@type": "Organization", "name": "Ganymed Edition" }, "url": "https://www.ganymed-edition.de/buch-infos/vulkane-paradiese/" }
  ]
}
</script>
<link rel="stylesheet" href="assets/books.css">
<link rel="stylesheet" href="assets/wechsel.css?v=21">
<link rel="stylesheet" href="assets/auswahl.css">
<link rel="stylesheet" href="assets/varianten/wand.css">
${kopf}<script type="module" src="assets/varianten/wand.js"></script>
<script defer src="assets/books.js"></script>
</head>
<body>
<!-- Erzeugt mit: node tools/varianten/bau.mjs. Änderungen in wand.mjs, wand.json oder galerie/katalog/werke.json vornehmen. -->
<a class="skip" href="#kunst">Zum Inhalt springen</a>
<header>
${auswahl(buchstabe).replace('class="view-picker"', 'class="versions view-picker"')}
<h1 class="name"><a href="#start">Jost Merscher</a></h1>
<nav class="menu" aria-label="Hauptnavigation">${menue.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
</header>
<main>
${[start, kunst, verzeichnis, romane, person, journal, kontakt].join('\n')}
</main>
${schau}
<script type="application/json" id="werkdaten">${JSON.stringify(werkdaten(raeumeVon)).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
export default wandseite();
