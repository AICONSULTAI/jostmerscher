// Gemeinsame Daten der Varianten R bis U. Quelle der Werkangaben ist galerie/katalog/werke.json.
import fs from 'node:fs';
const lies = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const katalog = lies('../../galerie/katalog/werke.json');
const masse = lies('../../assets/platten/masse.json');
export const farben = lies('./farben.json');

export const nn = n => String(n).padStart(2, '0');
export const zahl = x => String(x).replace('.', ',');
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const werke = katalog.art.map(a => {
  const [w, h] = masse[a.id];
  let datum = null;
  if (a.date) {
    const [t, m, j] = a.date.split('.').map(Number);
    datum = { t, m, j, iso: `${j}-${nn(m)}-${nn(t)}`, text: `${t}. ${MONATE[m - 1]} ${j}`, tag: Math.round(Date.UTC(j, m - 1, t) / 864e5) };
  }
  return { nr: a.id, titel: a.title, art: a.type, technik: a.material || '', hoch: a.height || 0, breit: a.width || 0, alt: a.alt, w, h, datum,
    mass: a.height ? `${zahl(a.height)} × ${zahl(a.width)} cm` : '' };
}).sort((a, b) => a.nr - b.nr);
export const werk = n => werke[n - 1];
export const buecher = katalog.books;
export const mail = katalog.artist.email;
export const verlag = 'https://www.ganymed-edition.de/autoren-bei-ganymed/jost-merscher/';
export const angaben = w => [w.art, w.technik, w.mass].filter(Boolean);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function bild(w, { sizes = '60vw', eager = false, klasse = '' } = {}) {
  const f = 800 / Math.max(w.w, w.h), sw = Math.round(w.w * f);
  return `<img${klasse ? ` class="${klasse}"` : ''} src="assets/platten/${nn(w.nr)}.webp" srcset="assets/platten/${nn(w.nr)}-s.webp ${sw}w, assets/platten/${nn(w.nr)}.webp ${w.w}w" sizes="${sizes}" width="${w.w}" height="${w.h}" alt="${esc(w.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
export const link = (w, innen, extra = '') => `<a class="werk" href="assets/platten/${nn(w.nr)}.webp" data-nr="${w.nr}" data-titel="${esc(w.titel)}" data-info="${esc([...angaben(w), w.datum?.text].filter(Boolean).join(' · '))}"${extra}>${innen}</a>`;

const VARIANTEN = [
  ['A', 'original.html', 'Original'], ['B', 'original.html?ansicht=b', 'Werkübersicht'], ['C', 'original.html?ansicht=c', 'Leporello'], ['D', 'd.html', 'Bildpaare'],
  ['E', 'kunst.html?ansicht=e', 'Ausstellungswand'], ['F', 'kunst.html?ansicht=f', 'Plakat'], ['G', 'kunst.html?ansicht=g', 'Bilderfeld'], ['H', 'kunst.html?ansicht=h', 'Bildfolge'],
  ['I', 'kunst.html?ansicht=i', 'Bilderfeld auf Weiß'], ['J', 'kunst.html?ansicht=j', 'Fächer'], ['K', 'kunst.html?ansicht=k', 'Umlauf'], ['L', 'raum.html', 'Im Raum'],
  ['M', 'kunst.html?ansicht=m', 'Warmer Raum'], ['N', 'kunst.html?ansicht=n', 'Weißer Raum'], ['O', 'galerie/', 'Galerie'], ['P', 'galerie/farbflug.html', 'Farbflug'], ['Q', 'galerie/cafeglas.html', 'Cafeglas'],
  ['R', 'blog.html', 'Blog'], ['S', 'zeitung.html', 'Zeitung'], ['T', 'farbraum.html', 'Farbraum'], ['U', 'stuecke.html', 'Stücke'], ['V', './', 'Ausstellungswand, überarbeitet'], ['W', 'orte.html', 'Andere Orte'],
];
export const NEU = VARIANTEN.slice(17);
const AKTUELL = 2; // V und W stehen in der Leiste
const knopf = ([b, u, t], aktiv) => `  <a href="${u}" aria-label="${b} – ${t}" title="${t}"${b === aktiv ? ' aria-current="page"' : ''}>${b}</a>`;
// V und W sind die aktuellen Fassungen, alle anderen liegen im Archiv.
export const auswahl = aktiv => `<nav class="view-picker" aria-label="Ansicht wechseln">
${VARIANTEN.slice(-AKTUELL).map(v => knopf(v, aktiv)).join('\n')}
  <button type="button" popovertarget="archiv">Archiv</button>
  <div class="archiv" id="archiv" popover>
${VARIANTEN.slice(0, -AKTUELL).map(v => '  ' + knopf(v, aktiv)).join('\n')}
  </div>
</nav>`;

export const seite = ({ buchstabe, klasse, titel, grund, schrift, kopf, inhalt, skript, frueh = '', voraus = '' }) => `<!doctype html>
<html lang="de" class="${klasse}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titel}</title>
<meta name="description" content="Gemälde, Objekte, Collagen und Romane von Jost Merscher, geboren 1952 in Montreal.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${grund}">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<script>document.documentElement.classList.add('js')${frueh && `;${frueh}`}</script>
${schrift.map(s => `<link rel="preload" href="assets/fonts/${s}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${voraus}<link rel="stylesheet" href="assets/varianten/gemeinsam.css">
<link rel="stylesheet" href="assets/auswahl.css">
<link rel="stylesheet" href="assets/varianten/${klasse}.css">
<script type="module" src="assets/varianten/${skript || klasse}.js"${frueh && ` onerror="document.documentElement.classList.remove('lebt','zoom')"`}></script>
</head>
<body>
<!-- Erzeugt mit: node tools/varianten/bau.mjs. Änderungen dort oder in galerie/katalog/werke.json vornehmen. -->
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="kopf">
${auswahl(buchstabe)}
${kopf}
</header>
${inhalt}
<dialog class="schau" id="schau" aria-label="Werkansicht">
  <div class="schau-bild"></div>
  <div class="schau-fuss">
    <p class="schau-text" aria-live="polite"><b></b><span></span></p>
    <div class="schau-knoepfe">
      <button type="button" data-schritt="-1" aria-label="Vorheriges Werk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
      <button type="button" data-schritt="1" aria-label="Nächstes Werk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>
      <button type="button" data-zu aria-label="Ansicht schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    </div>
  </div>
</dialog>
</body>
</html>
`;
export const recht = `<a href="impressum.html">Impressum</a> <a href="datenschutz.html">Datenschutz</a>`;
export const vita = ['Jost Merscher wurde 1952 in Montreal, Kanada, geboren. Er studierte zunächst Mathematik und Physik, später Philosophie und Geschichte.',
  'Nach vielen Jahren im kaufmännischen Bereich widmete er sich der bildenden Kunst und der Literatur. Sein Werk umfasst Gemälde, Objekte und Collagen.'];
