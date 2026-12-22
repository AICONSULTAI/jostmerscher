import fs from 'node:fs';
import { werke, werk, buecher, mail, verlag, bild, link, angaben, seite, recht, vita, esc } from './daten.mjs';
const atlas = JSON.parse(fs.readFileSync(new URL('./atlas.json', import.meta.url), 'utf8'));

// Reihenfolge der Bühne: freie Formen und Rechtecke im Wechsel. Grund und Schriftfarbe je Werk.
const D = '#0d0d14', H = '#ffffff';
const FOLGE = [
  [13, '#d81b7e', H], [22, '#ff9dbb', D], [6, '#0a6b4b', H], [18, '#ff8a00', D], [12, '#1c2fb8', H], [19, '#8fdcca', D], [1, '#6fd0f2', D], [5, '#d42020', H],
  [9, '#0b767d', H], [20, '#ffc91f', D], [16, '#6a1fb5', H], [10, '#ff6f45', D], [17, '#f9b4d3', D], [8, '#0052cc', H], [21, '#3fb878', D], [7, '#ff62a0', D],
  [14, '#0b2a7a', H], [11, '#ffb000', D], [2, '#7d28cf', H], [15, '#ff5230', D], [3, '#ffdc22', D], [23, '#1746c9', H], [4, '#0b8053', H],
];
if (new Set(FOLGE.map(f => f[0])).size !== 23) throw new Error('Reihenfolge unvollständig');
const MASS = { vulkane: [640, 1026], reigen: [640, 1005], tauben: [570, 845] };
const daten = { atlas, folge: FOLGE.map(([nr, g]) => ({ nr, g, ar: +(werk(nr).w / werk(nr).h).toFixed(4) })), buecher: buecher.map(b => ({ k: b.cover, ar: +(MASS[b.cover][0] / MASS[b.cover][1]).toFixed(4) })) };

export default seite({
  buchstabe: 'U', klasse: 'stuecke', titel: 'Jost Merscher – Stücke', grund: '#ffffff', voraus: '<link rel="preload" href="assets/platten/atlas.webp" as="fetch" crossorigin>\n', frueh: "if(matchMedia('(prefers-reduced-motion: no-preference)').matches&&document.createElement('canvas').getContext('webgl2'))document.documentElement.classList.add('lebt')", schrift: ['FamiljenGrotesk'],
  kopf: `<a class="marke" href="#anfang">Jost Merscher</a>
<nav class="menue" aria-label="Hauptnavigation"><a href="#werk-13">Werke</a><a href="#alle">Alle</a><a href="#romane">Romane</a><a href="#person">Person</a><a href="#kontakt">Kontakt</a></nav>`,
  inhalt: `<main id="inhalt">
<div class="strecke" id="strecke" style="--zustaende:${FOLGE.length + 2}">
<div class="buehne" id="buehne">
  <canvas id="lage" aria-hidden="true"></canvas>
  <section class="tafel start" id="anfang"><h1>Gemälde, Objekte, Collagen <span>und Romane</span></h1><p>Ausschnitte aus allen 23 Werken, nach Farbe sortiert</p></section>
  <ol class="folge">
${FOLGE.map(([nr, g, t], i) => { const w = werk(nr); return `<li class="tafel stueck${w.w / w.h > 1.4 ? ' breit' : ''}" id="werk-${nr}" style="--g:${g};--t:${t}">${link(w, bild(w, { sizes: '(min-width:800px) 60vw, 92vw' }))}<div class="text"><h2>${esc(w.titel)}</h2><p>${[...angaben(w), w.datum?.text].filter(Boolean).join('<br>')}</p></div></li>`; }).join('\n')}
  </ol>
  <section class="tafel alle" id="alle" aria-labelledby="alle-h"><h2 id="alle-h">Alle Werke</h2><p id="alle-name" aria-hidden="true"></p><ul>${FOLGE.map(([nr]) => `<li><a href="#werk-${nr}" data-nr="${nr}">${esc(werk(nr).titel)}</a></li>`).join('')}</ul></section>
  <section class="tafel romane" id="romane" aria-labelledby="romane-h"><h2 id="romane-h">Romane</h2>
${buecher.map(b => `<article><a href="${b.url}" aria-label="${esc(b.title)}, beim Verlag ansehen"><img src="assets/platten/buch-${b.cover}.webp" width="${MASS[b.cover][0]}" height="${MASS[b.cover][1]}" alt="Buchumschlag: ${esc(b.title)}" loading="lazy"></a><div><h3>${esc(b.title)}</h3><p>${b.year}${b.author ? `, ${b.author}` : ''}, ${b.pages} Seiten<br><a href="${b.url}">Beim Verlag ansehen</a></p></div></article>`).join('\n')}</section>
</div>
</div>
<section class="person" id="person" aria-labelledby="person-h"><h2 id="person-h">Person</h2><div>${vita.map(p => `<p>${p}</p>`).join('')}</div></section>
</main>
<footer class="fuss" id="kontakt"><h2 class="unsichtbar">Kontakt</h2>
  <a class="post" href="mailto:${mail}">${mail.replace('@', '@<wbr>')}</a>
  <p>Die Romane sind bei der <a href="${verlag}">Ganymed Edition</a> erschienen. <span>© 2026 Jost Merscher</span> ${recht}</p>
</footer>
<script type="application/json" id="daten">${JSON.stringify(daten)}</script>`,
});
