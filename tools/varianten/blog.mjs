import { werke, werk, buecher, mail, verlag, bild, link, angaben, seite, recht, vita, esc } from './daten.mjs';

// Grund, Datumsziffer und Text je Eintrag. Die Töne kommen aus dem jeweiligen Werk oder setzen es ab.
const F = {
  1: ['#ff9fb2', '#c4101a', '#2a0a12'], 11: ['#4a2a96', '#ff7038', '#fff'], 10: ['#ff6b22', '#0c3d9c', '#1c0a00'],
  13: ['#1546be', '#ffd31c', '#fff'], 5: ['#ffcd17', '#d22b0e', '#241700'], 4: ['#ff5a4e', '#5b0f7a', '#2b0502'],
  3: ['#bda2f2', '#4a1f9e', '#190838'], 2: ['#12764a', '#ffd31c', '#fff'], 14: ['#0a5f66', '#ff8a26', '#fff'],
  12: ['#ffd31c', '#e2197f', '#241700'], 7: ['#0b57c4', '#7fdcf5', '#fff'], 9: ['#101f6e', '#ff8a94', '#fff'],
  8: ['#cf1f2d', '#8fdcf0', '#fff'], 6: ['#f7a823', '#4b2a9c', '#241200'],
};
const datiert = werke.filter(w => w.datum).sort((a, b) => b.datum.tag - a.datum.tag);
const jahrStart = Date.UTC(2026, 0, 1) / 864e5;
const luecke = d => Math.max(150, d * 22);

const eintrag = (w, i) => {
  const vor = i ? luecke(datiert[i - 1].datum.tag - w.datum.tag) / 2 : 0;
  const nach = i < datiert.length - 1 ? luecke(w.datum.tag - datiert[i + 1].datum.tag) / 2 : 160;
  const [g, z, t] = F[w.nr];
  const quer = w.w / w.h > 1.15;
  // Anteil der tatsächlichen Größe, bezogen auf das größte datierte Werk (438 cm breit)
  return `<li class="eintrag${quer ? ' quer' : ''}" id="t-${w.datum.iso}" data-tag="${w.datum.tag}" style="--g:${g};--z:${z};--t:${t};--vor:${Math.round(vor)}px;--nach:${Math.round(nach)}px;--ar:${(w.w / w.h).toFixed(4)};--cm:${w.breit}">
  <p class="zahl" aria-hidden="true"><span class="gross">${w.datum.t}</span><span class="monat">${w.datum.text.split(' ')[1]}</span></p>
  <article>
    ${link(w, bild(w, { sizes: quer ? '(min-width:800px) 70vw, 92vw' : '(min-width:800px) 44vw, 84vw', eager: i === 0 }))}
    <div class="text"><h2>${esc(w.titel)}</h2><p><time datetime="${w.datum.iso}">${w.datum.text}</time><br>${angaben(w).join('<br>')}</p></div>
  </article>
</li>`;
};

const B = { 'Vulkane, Paradiese und andere Zumutungen': ['#d42a12', '#ffd31c', '#fff'], 'Letzter Reigen': ['#ffd31c', '#1546be', '#241700'], 'Tage der Tauben': ['#8fd3ea', '#0c3d78', '#04182e'] };
const MASS = { vulkane: [640, 1026], reigen: [640, 1005], tauben: [570, 845] };
const buch = b => {
  const [g, z, t] = B[b.title];
  return `<li class="eintrag buch" data-jahr="${b.year}" style="--g:${g};--z:${z};--t:${t};--vor:${b.year === '2024' ? 160 : 200}px;--nach:200px">
  <p class="zahl jahre" aria-hidden="true"><span class="gross">${b.year}</span></p>
  <article>
    <a class="deckel" href="${b.url}"><img src="assets/platten/buch-${b.cover}.webp" width="${MASS[b.cover][0]}" height="${MASS[b.cover][1]}" alt="Buchumschlag: ${esc(b.title)}" loading="lazy"></a>
    <div class="text"><h2>${esc(b.title)}</h2><p>Roman, ${b.year}${b.author ? `, ${b.author}` : ''}<br>${b.pages} Seiten<br><a href="${b.url}">Beim Verlag ansehen</a></p></div>
  </article>
</li>`;
};
const ohne = [[18], [17, 19, 20], [22, 21, 15], [23, 16]];
const lauf = datiert.map(w => `<a href="#t-${w.datum.iso}" style="--x:${((w.datum.tag - jahrStart) / 270).toFixed(4)};--g:${F[w.nr][0]}" aria-label="${w.datum.text}: ${esc(w.titel)}"></a>`).join('');
const monate = ['März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September'].map((m, i) => `<span style="--x:${((Date.UTC(2026, i + 2, 1) / 864e5 - jahrStart) / 270).toFixed(4)}">${m}</span>`).join('');

export default seite({
  buchstabe: 'R', klasse: 'blog', titel: 'Jost Merscher – Blog 2026', grund: '#d9261c', schrift: ['Playfair', 'FamiljenGrotesk'],
  kopf: `<a class="marke" href="#anfang">Jost Merscher</a>
<nav class="menue" aria-label="Hauptnavigation"><a href="#jahr">2026</a><a href="#ohne-datum">Ohne Datum</a><a href="#romane">Romane</a><a href="#person">Person</a><a href="#kontakt">Kontakt</a></nav>`,
  inhalt: `<main id="inhalt">
<section class="anfang" id="anfang" aria-label="Einstieg">
  <h1>Gemälde, Objekte, Collagen <span>und Romane</span></h1>
  <figure>${link(werk(18), bild(werk(18), { sizes: '100vw', eager: true }))}
  <figcaption><b>Blaues Café 2</b><span>${angaben(werk(18)).join(', ')}</span><a href="#jahr">Zuletzt: ${datiert[0].datum.text}</a></figcaption></figure>
</section>
<section id="jahr" aria-label="Werke aus dem Jahr 2026, das neueste zuerst">
<ol class="strom">
${datiert.map(eintrag).join('\n')}
</ol>
<div class="lauf" id="lauf">
  <button type="button" id="massstab" aria-pressed="false">Im Maßstab</button>
  <nav aria-label="Zu einem Datum springen"><div class="skala">${monate}${lauf}<i id="zeiger" aria-hidden="true"></i></div></nav>
</div>
</section>
<section class="ohne" id="ohne-datum" aria-labelledby="ohne-h">
  <h2 id="ohne-h">Ohne Datum</h2>
  ${ohne.map(z => `<div class="zeile">${z.map(n => { const w = werk(n); return `<figure style="--ar:${(w.w / w.h).toFixed(4)}">${link(w, bild(w, { sizes: z.length === 1 ? '92vw' : '(min-width:800px) 34vw, 92vw' }))}<figcaption><b>${esc(w.titel)}</b><span>${angaben(w).join(', ')}</span></figcaption></figure>`; }).join('')}</div>`).join('\n  ')}
</section>
<section id="romane" aria-label="Romane"><ol class="strom">
${buecher.map(buch).join('\n')}
<li class="eintrag person" id="person" data-jahr="1952" style="--g:#14130f;--z:#ff9fb2;--t:#fff;--vor:470px;--nach:180px">
  <p class="zahl jahre" aria-hidden="true"><span class="gross">1952</span></p>
  <article><div class="text"><h2>Jost Merscher</h2>${vita.map(p => `<p>${p}</p>`).join('')}</div></article>
</li>
</ol></section>
</main>
<footer class="fuss" id="kontakt"><h2 class="unsichtbar">Kontakt</h2>
  <a class="post" href="mailto:${mail}">${mail.replace('@', '@<wbr>')}</a>
  <p>Die Romane sind bei der <a href="${verlag}">Ganymed Edition</a> erschienen. <span>© 2026 Jost Merscher</span> ${recht}</p>
</footer>`,
});
