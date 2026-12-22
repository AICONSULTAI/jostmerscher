import { beiScroll, werkansicht, klemm, strecke, ruhig } from './gemeinsam.js';
werkansicht();

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const $ = s => document.querySelector(s);
const liste = sel => [...document.querySelectorAll(sel)].map(el => ({
  el, wert: +(el.dataset.tag || el.dataset.jahr), artikel: el.querySelector('article'),
  gross: el.querySelector('.gross'), monat: el.querySelector('.monat'), alt: null,
}));
const tage = liste('.eintrag[data-tag]'), jahre = liste('.eintrag[data-jahr]');
const lauf = $('#lauf'), zeiger = $('#zeiger'), jahr = $('#jahr'), marken = [...document.querySelectorAll('.skala a')];
const start = Date.UTC(2026, 0, 1) / 864e5;
let grenzen = { a: 0, b: 0 };

function messen() {
  const y = scrollY;
  for (const e of [...tage, ...jahre]) {
    const r = e.el.getBoundingClientRect(), a = e.artikel.getBoundingClientRect();
    e.oben = r.top + y; e.unten = r.bottom + y; e.a = a.top + y; e.b = a.bottom + y; e.alt = null;
  }
  const j = jahr.getBoundingClientRect(); grenzen = { a: j.top + y, b: j.bottom + y };
  // Maßstab: 438 cm entsprechen der Breite, die das größte Werk auf dem Schirm hat
  const px = tage[0].el.querySelector('a.werk img').offsetWidth / 438;
  for (const e of tage) {
    const img = e.el.querySelector('a.werk img');
    img.style.setProperty('--s', klemm(+getComputedStyle(e.el).getPropertyValue('--cm') * px / img.offsetWidth, .04, 1).toFixed(4));
  }
}

// Zwischen zwei Einträgen zählt der Kalender, am Eintrag selbst steht er.
function stand(e, c) {
  for (let i = 0; i < e.length - 1; i++) {
    const x = e[i], z = e[i + 1], puffer = Math.min(140, (z.a - x.b) * .22);
    if (c < z.a - puffer) return x.wert + (z.wert - x.wert) * strecke(c, x.b + puffer, z.a - puffer);
  }
  return e.at(-1).wert;
}
function setze(e, wert, y, vh) {
  for (const x of e) {
    if (x.unten < y - 50 || x.oben > y + vh + 50 || x.alt === wert) continue;
    x.alt = wert;
    if (x.monat) {
      const d = new Date(wert * 864e5), m = MONATE[d.getUTCMonth()];
      x.gross.textContent = d.getUTCDate();
      if (x.monat.textContent !== m) x.monat.textContent = m;
    } else x.gross.textContent = wert;
  }
}
let aktuell = null;
messen();
const neu = beiScroll((y, vh) => {
  const c = y + vh * .5, t = stand(tage, c), wert = Math.round(t);
  setze(tage, wert, y, vh);
  setze(jahre, Math.round(stand(jahre, c)), y, vh);
  zeiger.style.left = `${((t - start) / 270 - .2) / .75 * 100}%`;
  lauf.classList.toggle('da', c > grenzen.a + vh * .3 && c < grenzen.b - vh * .2);
  const m = marken.find((_, i) => tage[i].wert === wert) || null;
  if (m !== aktuell) { aktuell?.removeAttribute('aria-current'); m?.setAttribute('aria-current', 'true'); aktuell = m; }
}, { glatt: false });
new ResizeObserver(() => { messen(); neu(); }).observe(document.body);

// Sprünge landen beim Werk, nicht am Anfang der Pause davor
const hin = (e, weich) => scrollTo({ top: e.a - Math.max(80, (innerHeight - (e.b - e.a)) / 2), behavior: weich && !ruhig.matches ? 'smooth' : 'auto' });
marken.forEach((m, i) => m.addEventListener('click', ev => { ev.preventDefault(); hin(tage[i], true); }));
const ziele = { '#jahr': tage[0], '#romane': jahre[0], '#person': jahre.at(-1) };
document.addEventListener('click', ev => {
  const h = ev.target.closest('a[href^="#"]')?.getAttribute('href');
  if (ziele[h]) { ev.preventDefault(); hin(ziele[h]); history.replaceState(null, '', h); }
});
if (ziele[location.hash]) addEventListener('load', () => { messen(); hin(ziele[location.hash]); });

$('#massstab').addEventListener('click', ev => {
  ev.currentTarget.setAttribute('aria-pressed', document.documentElement.classList.toggle('im-massstab'));
});
