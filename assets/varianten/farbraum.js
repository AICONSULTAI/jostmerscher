import { beiScroll, werkansicht, klemm, misch, strecke, sanft, ruhig } from './gemeinsam.js';
import LETTERN from './lettern.js';
werkansicht();

const $ = s => document.querySelector(s), wurzel = document.documentElement;
const raeume = JSON.parse($('#daten').textContent), N = raeume.length - 1;
const cv = $('#wand'), c = cv.getContext('2d', { alpha: false });
const zug = $('.zug'), lis = [...document.querySelectorAll('.raum')], punkte = [...document.querySelectorAll('.kette a')];
let B = 0, H = 0, dpr = 1, weg = 1, hoch = false, neu = () => {};

/* ---------- Wandtitel: Zeilen, die über die Breitenachse der Schrift genau die Wand füllen ---------- */
const TINTE = { oben: z => (z === 'É' || z === 'Ä' ? Math.max(...LETTERN[z].p[1].filter((_, i) => i % 2)) : 690), eng: -14 };
const laenge = (zeile, u) => { let b = 0; for (const z of zeile) b += breite(LETTERN[z].b, u) + TINTE.eng; return b - TINTE.eng; };
const breite = (m, u) => (u < .5 ? misch(m[0], m[1], u * 2) : misch(m[1], m[2], u * 2 - 1));
function glyphe(z, u, x, y, sx, sy) {
  const g = LETTERN[z], [a, b] = u < .5 ? [g.p[0], g.p[1]] : [g.p[1], g.p[2]], t = u < .5 ? u * 2 : u * 2 - 1;
  let i = 0; const X = () => x + misch(a[i], b[i++], t) * sx, Y = () => y - misch(a[i], b[i++], t) * sy;
  for (const o of g.f) {
    if (o === 'M') c.moveTo(X(), Y()); else if (o === 'L') c.lineTo(X(), Y()); else if (o === 'Q') c.quadraticCurveTo(X(), Y(), X(), Y()); else c.closePath();
  }
}
/** Titel in ein Feld fw × fh um den Ursprung; auf = 0…1 öffnet die Zeilen aus der Mitte heraus. */
function titel(r, fw, fh, auf) {
  const n = r.quer.length, spalt = fh * .035, zh = (fh - spalt * (n - 1)) / n;
  r.quer.forEach((zeile, k) => {
    const oben = Math.max(...[...zeile].map(TINTE.oben)), sy = zh / oben, soll = fw * misch(.42, 1, auf);
    let lo = 0, hi = 1;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; laenge(zeile, m) * sy < soll ? lo = m : hi = m; }
    const u = (lo + hi) / 2, l = laenge(zeile, u), sx = soll / l, y = -fh / 2 + zh * (k + 1) + spalt * k;
    let x = -soll / 2;
    [...zeile].forEach((z, i) => {
      c.beginPath(); glyphe(z, u, x, y, sx, sy);
      c.fillStyle = Array.isArray(r.schrift) ? r.schrift[i % r.schrift.length] : r.schrift; c.fill();
      x += (breite(LETTERN[z].b, u) + TINTE.eng) * sx;
    });
  });
}

/* ---------- Bilder ---------- */
const lade = r => {
  if (!r.nr || r.det) return;
  r.det = [1, 2].map(s => { const i = new Image(); i.decoding = 'async'; i.src = `assets/platten/details/${String(r.nr).padStart(2, '0')}-${s}.webp`; i.decode().then(() => { i.fertig = true; neu(); }, () => {}); return i; });
};
raeume.forEach((r, i) => { r.img = lis[i]?.querySelector('img'); if (r.img && !r.img.complete) r.img.addEventListener('load', () => neu()); });

function messen() {
  B = innerWidth; H = $('.buehne').clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, B * H > 2.6e6 ? 1.25 : 2);
  hoch = H > B * 1.05;
  const w = Math.round(B * dpr), h = Math.round(H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  weg = (zug.offsetHeight - H) / N;
  const oben = hoch ? 86 : 84, unten = hoch ? 238 : 40;
  raeume.forEach((r, i) => {
    if (!r.nr) return;
    const s = Math.min(B * (hoch ? .8 : .64) / r.w, (H - oben - unten) / r.h);
    r.bw = r.w * s; r.bh = r.h * s; r.by = (oben - unten) / 2;
    r.r = r.ziel.r * r.bw;
    r.tx = (r.ziel.x - .5) * r.bw; r.ty = (r.ziel.y - .5) * r.bh + r.by;
    r.Z = Math.hypot(B, H) / 2 / r.r;
    r.fx = r.Z * r.tx / (r.Z - 1); r.fy = r.Z * r.ty / (r.Z - 1);
    const a = lis[i].querySelector('a.werk');
    Object.assign(a.style, { left: `${B / 2 - r.bw / 2}px`, top: `${H / 2 + r.by - r.bh / 2}px`, width: `${r.bw}px`, height: `${r.bh}px` });
  });
}

/** Zeichnet Raum i mit Maßstab z um den aktuellen Ursprung; dient auch für den nächsten Raum im Fleck. */
function raumZeichnen(i, z, auf, mitBild) {
  const r = raeume[i], m = Math.min(B, H) * .028, ob = hoch ? 78 : 80;
  // Ab sechsfacher Größe ist vom Wandtitel nichts mehr zu sehen, er würde nur Rechenzeit kosten.
  const tz = 1 - strecke(z, 3, 6);
  if (tz > 0) {
    c.save();
    c.globalAlpha *= tz;
    c.translate(0, hoch ? 0 : ob / 2 - m / 2);
    if (hoch) { c.rotate(-Math.PI / 2); titel(r, H - ob - m * 2, B - m * 2, auf); } else titel(r, B - m * 2, H - ob - m, auf);
    c.restore();
  }
  if (!r.nr || !mitBild) return;
  const x = -r.bw / 2, y = r.by - r.bh / 2;
  if (r.img.complete && r.img.naturalWidth) {
    c.save();
    const s = klemm(1 - (z - 1) / .6) * strecke(z, .25, .6);
    if (s > 0) { c.shadowColor = `rgba(0,0,0,${.34 * s})`; c.shadowBlur = 34 * dpr * z; c.shadowOffsetY = 16 * dpr * z; }
    c.drawImage(r.img, x, y, r.bw, r.bh);
    c.restore();
  }
  if (z > 1.4) r.det?.forEach((d, k) => {
    if (!d.fertig) return;
    const h = (k ? 2.8 : 9) * r.r, an = strecke(z, k ? r.Z * .1 : 1.5, k ? r.Z * .2 : 2.6);
    if (an > 0) { c.globalAlpha = an; c.drawImage(d, r.tx - h, r.ty - h, h * 2, h * 2); c.globalAlpha = 1; }
  });
}

let stelle = -1, davor = 0;
const kopf = $('.kopf');
function bild(y) {
  // Unterhalb der Bühne macht die Kopfleiste Platz, beim Zurückscrollen kommt sie wieder
  if (y < zug.offsetTop + zug.offsetHeight - H * .9 || y < davor - 2) kopf.classList.remove('fort'); else if (y > davor + 2) kopf.classList.add('fort');
  davor = y;
  const p = klemm((y - zug.offsetTop) / weg, 0, N), i = Math.min(N - 1, Math.floor(p)), f = p - i, r = raeume[i], n = raeume[i + 1];
  if (y > zug.offsetTop + zug.offsetHeight) return;
  // Ruhe vor dem Werk, dann gleichmäßig tiefer: Der Maßstab wächst exponentiell.
  const t = sanft(strecke(f, .16, .97)), z = Math.exp(Math.log(r.Z) * t);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = r.wand; c.fillRect(0, 0, B, H);
  c.translate(B / 2, H / 2);
  c.save();
  c.translate(r.fx * (1 - z), r.fy * (1 - z)); c.scale(z, z);
  raumZeichnen(i, z, 1, true);
  c.restore();
  // Der Fleck füllt den Schirm und wird zur nächsten Wand
  const flut = sanft(strecke(Math.log(z / r.Z), Math.log(.3), Math.log(.8)));
  if (flut > 0) { c.globalAlpha = flut; c.fillStyle = n.wand; c.fillRect(-B / 2, -H / 2, B, H); c.globalAlpha = 1; }
  const k = z / r.Z, da = sanft(strecke(k, .05, .16));
  if (da > 0) {
    c.save(); c.globalAlpha = da;
    c.translate(r.fx * (1 - z) + r.tx * z, r.fy * (1 - z) + r.ty * z); c.scale(k, k);
    raumZeichnen(i + 1, k, sanft(strecke(k, .12, 1)), true);
    c.restore();
  }
  // Schild und Klickfläche gehören zum ruhenden Raum
  lis.forEach((li, j) => {
    const o = j === i ? 1 - strecke(f, .17, .27) : j === i + 1 ? strecke(f, .93, .99) : 0;
    if (li.o === o) return; li.o = o;
    li.classList.toggle('da', o > .3); li.querySelector('.schild').style.opacity = o;
  });
  const s = Math.round(p);
  if (s !== stelle) { stelle = s; punkte.forEach((a, j) => j === s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  [i, i + 1].forEach(j => { lade(raeume[j]); if (raeume[j].img) raeume[j].img.loading = 'eager'; });
}

/* ---------- Wege: Sprünge fahren denselben Zoom ab ---------- */
let fahrt = 0;
function fahre(ziel, dauer) {
  const von = scrollY, start = performance.now(), nr = ++fahrt;
  const halt = () => { fahrt++; };
  addEventListener('wheel', halt, { once: true, passive: true }); addEventListener('touchstart', halt, { once: true, passive: true });
  const schritt = jetzt => {
    if (nr !== fahrt) return;
    const t = klemm((jetzt - start) / dauer);
    scrollTo({ top: misch(von, ziel, sanft(t)), behavior: 'instant' });
    if (t < 1) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}
const ort = h => { const i = raeume.findIndex(r => h === `#raum-${r.nr}`); return i >= 0 ? zug.offsetTop + i * weg : h === '#farben' ? zug.offsetTop + N * weg : null; };

if (!ruhig.matches && c) {
  wurzel.classList.add('zoom');
  messen();
  neu = beiScroll(y => bild(y));
  addEventListener('resize', () => { messen(); neu(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), z = a && ort(a.getAttribute('href'));
    if (z == null) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
    const weit = Math.abs(z - scrollY) / weg;
    if (weit > 1.6) { fahrt++; scrollTo({ top: z, behavior: 'instant' }); } else fahre(z, 2100 * Math.max(.5, weit));
  });
  if (ort(location.hash) != null) addEventListener('load', () => scrollTo({ top: ort(location.hash), behavior: 'instant' }));
}

/* ---------- Register ordnen ---------- */
const liste = $('.bahnen'), knoepfe = [...document.querySelectorAll('.ordnen button')];
knoepfe.forEach(k => k.addEventListener('click', () => {
  knoepfe.forEach(x => x.setAttribute('aria-pressed', x === k));
  const li = [...liste.children], vor = new Map(li.map(x => [x, x.offsetTop])), n = k.dataset.nach;
  li.sort((a, b) => (n === 'flaeche' ? b.dataset[n] - a.dataset[n] : a.dataset[n] - b.dataset[n]) || a.dataset.nr - b.dataset.nr).forEach(x => liste.append(x));
  if (!ruhig.matches) li.forEach(x => x.animate({ translate: [`0 ${vor.get(x) - x.offsetTop}px`, '0 0'] }, { duration: 750, easing: 'cubic-bezier(.7, 0, .2, 1)' }));
}));
