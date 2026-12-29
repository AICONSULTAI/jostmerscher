// Varianten V und W: Startgruppen, Filter, Werkansicht, Journal und Newsletter.
import { leafShadows } from '../laubblick.js';
const $ = (s, e = document) => e.querySelector(s);
const alle = (s, e = document) => [...e.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const werke = JSON.parse($('#werkdaten').textContent);
const sanft = () => (ruhig.matches ? 'instant' : 'smooth');

// Wischen: nur eindeutig waagerechte Gesten zählen, Zoomen mit zwei Fingern bleibt frei.
function wischen(el, weiter) {
  let von;
  el.addEventListener('touchstart', e => { von = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!von || e.touches.length || visualViewport?.scale > 1.05) return;
    const dx = e.changedTouches[0].clientX - von.clientX, dy = e.changedTouches[0].clientY - von.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) weiter(dx < 0 ? 1 : -1);
  });
}

// ---------- Start: drei Gruppen, kein automatischer Wechsel ----------
const wand = $('.wand'), gruppen = alle('.gruppe');
let stelle = 0;
function haengen(schritt) {
  const alt = gruppen[stelle];
  stelle = (stelle + schritt + gruppen.length) % gruppen.length;
  const neu = gruppen[stelle];
  // Die neue Gruppe kommt aus der Richtung des Pfeils, die alte geht auf die andere Seite.
  neu.style.transition = 'none';
  neu.style.setProperty('--seite', schritt);
  neu.offsetWidth;
  neu.style.transition = '';
  alt.style.setProperty('--seite', -schritt);
  alt.classList.remove('da');
  neu.classList.add('da');
}
$('.links', wand).onclick = () => haengen(-1);
$('.rechts', wand).onclick = () => haengen(1);
wischen(wand, haengen);

// ---------- Filter: Kunst über die Adresse, Verzeichnis über Knöpfe ----------
const galerie = $('.galerie'), kacheln = alte => alle('[data-filter]', alte);
function sieben(behaelter, wahl) {
  const teile = kacheln(behaelter);
  teile.forEach(t => { t.hidden = wahl !== 'alle' && t.dataset.filter !== wahl; });
  behaelter.classList.toggle('eins', teile.filter(t => !t.hidden).length === 1);
  behaelter.classList.remove('neu'); behaelter.offsetWidth; behaelter.classList.add('neu');
}
const kunstfilter = alle('#kunst .filter a');
function kunstWaehlen(wahl) {
  const vorher = kunstfilter.find(a => a.hasAttribute('aria-current'));
  if (vorher?.dataset.filter === wahl) return;
  kunstfilter.forEach(a => (a.dataset.filter === wahl ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  sieben(galerie, wahl);
}
const gruppenfilter = ['collagen', 'gemaelde', 'objekte'];
function zurKunst(wahl, art = sanft()) {
  kunstWaehlen(wahl);
  $('#kunst').scrollIntoView({ behavior: art });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const ziel = a.hash.slice(1);
  if (gruppenfilter.includes(ziel) || ziel === 'kunst') {
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    zurKunst(ziel === 'kunst' ? 'alle' : ziel);
  } else if (ziel && !a.classList.contains('skip')) {
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    document.getElementById(ziel)?.scrollIntoView({ behavior: sanft() });
  }
});
alle('#verzeichnis .filter button').forEach((b, _, reihe) => {
  b.onclick = () => {
    reihe.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    sieben($('.zeilen'), b.dataset.filter);
    const kopf = $('#verzeichnis');
    if (kopf.getBoundingClientRect().top < 0) kopf.scrollIntoView({ behavior: 'instant' });
  };
});
// Menüpunkt des sichtbaren Abschnitts
const punkte = Object.fromEntries(alle('.menu a').map(a => [a.hash.slice(1), a]));
const blick = new IntersectionObserver(es => es.forEach(e => {
  const p = punkte[e.target.id];
  if (p) e.isIntersecting ? p.setAttribute('aria-current', 'location') : p.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54.5% 0px' });
alle('main > section').forEach(s => blick.observe(s));

// ---------- Werkansicht ----------
const schau = $('#schau'), flaeche = $('.flaeche'), leiste = $('.ansichten');
let reihe = [], platz = 0, ansicht = 0, ausloeser = null, hoehe = 0;
const element = (name, klasse, innen = '') => Object.assign(document.createElement(name), { className: klasse, innerHTML: innen });

function raum(w, r, mitLicht) {
  const el = element('div', `raum ${r.szene}`, `<div class="innen" style="${r.raum}"><div class="rahmen${r.raute ? ' raute' : ''}" style="${r.rahmen}"><img alt=""${mitLicht && r.satz ? ` srcset="${r.satz}" sizes="${r.sizes}"` : ''} src="${mitLicht ? r.bild : r.klein || w.klein}" style="${r.druck}"></div></div>`);
  if (mitLicht) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${w.alt}. Ansicht im Raum, KI-generiert.`);
    if (!ruhig.matches && !r.ort) {
      const laub = Object.assign(document.createElement('canvas'), { className: 'laub', width: 420, height: 450 });
      $('.innen', el).append(laub);
      leafShadows(laub, el, ruhig, null);
    }
  }
  return el;
}
const ansichtenVon = w => [{ name: 'Gesamtansicht', ganz: true }, ...w.ansichten, ...w.raeume.map(r => ({ name: r.name, raum: r }))];

function zeigen(i) {
  const w = werke[reihe[platz]], liste = ansichtenVon(w);
  ansicht = (i + liste.length) % liste.length;
  const a = liste[ansicht];
  let el;
  if (a.raum) el = raum(w, a.raum, true);
  else {
    el = new Image();
    el.alt = a.ganz ? w.alt : `${a.name} aus: ${w.alt}`;
    if (a.ganz) {
      el.className = w.raute ? 'ganz raute' : 'ganz'; el.width = w.w; el.height = w.h; el.src = w.mittel;
      // Erst die geladene Fassung, dann ohne Sprung die große.
      if (w.gross !== w.mittel) { const g = new Image(); g.src = w.gross; g.decode().then(() => { if (el.isConnected) el.src = w.gross; }, () => {}); }
      flaeche.style.setProperty('--hoch', `${(90 * w.h / w.w).toFixed(1)}vw`);
    } else { el.className = 'ausschnitt'; el.src = a.src; }
  }
  if (!a.ganz) flaeche.style.setProperty('--hoch', a.raum ? '56.3vw' : '90vw');
  const blatt = element('div', 'blatt neu'), text = a.raum ? (a.raum.ort ? `${a.name}. ` : '') + (a.raum.geschaetzt ? 'Raum KI-generiert. Größe des Werks geschätzt, Maße folgen.' : 'Raum KI-generiert. Größe des Werks annähernd maßstäblich.') : a.ganz ? '' : a.name;
  blatt.append(el, ...(text ? [Object.assign(element('p', 'hinweis'), { textContent: text })] : []));
  flaeche.replaceChildren(blatt);
  alle('button', leiste).forEach((b, k) => b.setAttribute('aria-pressed', String(k === ansicht)));
  // Auf dem Telefon läuft die Leiste aus dem Bild: die gewählte Ansicht in die Mitte holen.
  const b = leiste.children[ansicht];
  if (leiste.scrollWidth > leiste.clientWidth) leiste.scrollTo({ left: b.offsetLeft - leiste.offsetLeft - (leiste.clientWidth - b.offsetWidth) / 2, behavior: sanft() });
  return el;
}
function fuellen(p) {
  platz = (p + reihe.length) % reihe.length;
  const w = werke[reihe[platz]];
  leiste.replaceChildren(...ansichtenVon(w).map((a, i) => {
    const b = element('button', '');
    b.type = 'button';
    b.setAttribute('aria-label', a.raum ? `${a.name}, KI-generiert` : a.name);
    b.title = a.name;
    b.append(a.raum ? raum(w, a.raum, false) : Object.assign(new Image(), { alt: '', src: a.ganz ? w.klein : a.src, className: a.ganz && w.raute ? 'raute' : '' }));
    b.onclick = () => { if (i !== ansicht) zeigen(i); };
    return b;
  }));
  $('#schau-titel').replaceChildren(
    Object.assign(element('span', `nr${w.nummer ? '' : ' offen'}`), { textContent: w.nummer || '# folgt' }),
    ...(w.titel ? ['\u00a0/ ', Object.assign(element('span', 'titel'), { textContent: w.titel })] : []));
  $('.tafel dl').replaceChildren(...w.angaben.map(([k, v]) => {
    const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k; dd.textContent = v || 'folgt'; dd.classList.toggle('offen', !v);
    d.append(dt, dd); return d;
  }));
  $('.stand').textContent = `${platz + 1} von ${reihe.length}`;
  const el = zeigen(0);
  for (const n of [1, -1]) new Image().src = werke[reihe[(platz + n + reihe.length) % reihe.length]].mittel;
  return el;
}
const blaettern = n => { if (reihe.length > 1) { fuellen(platz + n); schau.scrollTop = 0; } };

const imBild = el => { const r = el?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight; };
function uebergang(quelle, tun, ziel) {
  if (!document.startViewTransition || ruhig.matches || !imBild(quelle())) { tun(); return; }
  const a = quelle();
  a.style.viewTransitionName = 'werk';
  const v = document.startViewTransition(async () => {
    a.style.viewTransitionName = '';
    const b = (await tun(), ziel());
    if (b) { b.closest('.blatt')?.classList.remove('neu'); b.style.viewTransitionName = 'werk'; await b.decode?.().catch(() => {}); }
  });
  v.finished.finally(() => alle('img[style*="view-transition-name"]').forEach(i => { i.style.viewTransitionName = ''; }));
  v.ready.catch(() => {});
}
function oeffnen(a) {
  ausloeser = a;
  hoehe = scrollY;
  // Blättern bleibt in dem, was gerade zu sehen ist: Startgruppe, gefilterte Kunst oder Verzeichnis.
  reihe = alle('.oeffner', a.closest('.haengung, .galerie, .zeilen')).filter(x => x.checkVisibility()).map(x => x.dataset.werk);
  uebergang(() => $('img', a), () => { fuellen(reihe.indexOf(a.dataset.werk)); schau.showModal(); schau.scrollTop = 0; }, () => $('.ganz', flaeche));
  history.scrollRestoration = 'manual';
  history.pushState({ schau: true }, '');
}
function schliessen() {
  if (!schau.open) return;
  const bild = $('img', ausloeser), gleich = reihe[platz] === ausloeser.dataset.werk && ansicht === 0;
  uebergang(() => (gleich ? $('.ganz', flaeche) : null), () => { schau.close(); scrollTo({ top: hoehe, behavior: 'instant' }); ausloeser.focus({ preventScroll: true }); }, () => bild);
  history.scrollRestoration = 'auto';
}
// Schließen und die Zurück-Taste des Telefons tun dasselbe; die Seite bleibt, wo sie war.
const zumachen = () => (history.state?.schau ? history.back() : schliessen());
addEventListener('popstate', () => {
  // Der Browser springt nach dem Zurück noch zur Adresse (#kunst). Das geschieht hinter der offenen Ansicht.
  if (schau.open && !history.state?.schau) return requestAnimationFrame(schliessen);
  if (!history.state?.schau) ausAdresse('instant');
});
document.addEventListener('click', e => {
  const a = e.target.closest('a.oeffner');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  oeffnen(a);
});
$('.zu').onclick = zumachen;
schau.addEventListener('cancel', e => { e.preventDefault(); zumachen(); });
$('.links', schau).onclick = () => blaettern(-1);
$('.rechts', schau).onclick = () => blaettern(1);
wischen($('.buehne'), blaettern);
schau.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key], v = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (n) { e.preventDefault(); blaettern(n); }
  if (v) { e.preventDefault(); zeigen(ansicht + v); if (leiste.contains(document.activeElement)) $$fokus(); }
});
const $$fokus = () => leiste.children[ansicht].focus();

// ---------- Journal ----------
for (const s of alle('.schieber')) {
  const ul = $('ul', s), links = $('.links', s), rechts = $('.rechts', s);
  const stand = () => {
    links.disabled = ul.scrollLeft < 4;
    rechts.disabled = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 4;
  };
  const weiter = n => {
    const kanten = [...ul.children].map(li => li.offsetLeft - ul.firstElementChild.offsetLeft), x = ul.scrollLeft;
    const ziel = n > 0 ? kanten.find(k => k > x + 8) : kanten.findLast(k => k < x - 8);
    ul.scrollTo({ left: ziel ?? (n > 0 ? ul.scrollWidth : 0), behavior: sanft() });
  };
  links.onclick = () => weiter(-1);
  rechts.onclick = () => weiter(1);
  ul.addEventListener('scroll', stand, { passive: true });
  new ResizeObserver(stand).observe(ul);
}

// ---------- Newsletter: fertige Nachricht im eigenen Mailprogramm ----------
$('.newsletter').addEventListener('submit', e => {
  e.preventDefault();
  const adresse = $('#nl-mail').value.trim(), an = $('.mail').href.replace(/^mailto:/, '').split('?')[0];
  const text = `Guten Tag,\n\nbitte tragen Sie mich in den Newsletter von Jost Merscher ein:\n${adresse}\n`;
  location.href = `mailto:${an}?subject=${encodeURIComponent('Newsletter Jost Merscher')}&body=${encodeURIComponent(text)}`;
  $('.antwort').textContent = `Ihr Mailprogramm öffnet sich mit der fertigen Nachricht. Bitte dort noch absenden. Öffnet sich nichts, schreiben Sie bitte an ${an}.`;
});

// ---------- Aufruf mit Adresse, etwa jostmerscher.de/#gemaelde ----------
function ausAdresse(art) {
  const ziel = location.hash.slice(1);
  if (gruppenfilter.includes(ziel)) zurKunst(ziel, art);
  else if (ziel === 'kunst') zurKunst('alle', art);
}
if (history.state?.schau) history.replaceState(null, '');
ausAdresse('instant');
