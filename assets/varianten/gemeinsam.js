// Varianten R bis U: Rechenhelfer, eine gemeinsame Bildschleife, Werkansicht.
export const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const misch = (a, b, t) => a + (b - a) * t;
export const strecke = (v, a, b) => klemm((v - a) / (b - a));
export const sanft = t => t * t * (3 - 2 * t);
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

/** Ruft fn(y, vh) nur auf, wenn sich die (zeitbasiert geglättete) Scrollposition bewegt. */
export function beiScroll(fn, { glatt = true } = {}) {
  let y = scrollY, zuletzt = -1, vh = innerHeight, vor = 0, neu = true, laeuft = false;
  const bild = jetzt => {
    const dt = Math.min(.05, (jetzt - vor) / 1000); vor = jetzt;
    const ziel = scrollY;
    const weit = Math.abs(ziel - y) > innerHeight * 3;
    y = !glatt || ruhig.matches || weit ? ziel : misch(y, ziel, 1 - Math.exp(-dt * 11));
    if (Math.abs(ziel - y) < .3) y = ziel;
    if (neu || y !== zuletzt) { zuletzt = y; neu = false; fn(y, vh); requestAnimationFrame(bild); }
    else laeuft = false;
  };
  const los = () => { if (!laeuft) { laeuft = true; vor = performance.now(); requestAnimationFrame(bild); } };
  const mess = () => { vh = innerHeight; neu = true; los(); };
  addEventListener('scroll', los, { passive: true });
  addEventListener('resize', mess);
  addEventListener('load', mess);
  document.fonts?.ready.then(mess);
  los();
  return mess;
}

/** Werkansicht: jedes a.werk öffnet sich groß, das Bild wandert dabei aus der Seite in die Ansicht. */
export function werkansicht() {
  const d = document.getElementById('schau'), img = new Image(), b = d.querySelector('b'), sp = d.querySelector('span');
  const feld = d.querySelector('.schau-bild');
  img.alt = ''; img.decoding = 'async'; feld.append(img);
  let liste = [], i = 0, start = null;
  const zeig = k => {
    i = (k + liste.length) % liste.length;
    const a = liste[i];
    d.classList.remove('nah');
    img.src = a.href; img.alt = a.querySelector('img')?.alt || a.dataset.alt || '';
    b.textContent = a.dataset.titel; sp.textContent = a.dataset.info;
    d.dispatchEvent(new CustomEvent('werk', { detail: +a.dataset.nr }));
  };
  const wechsel = async (quelle, tun) => {
    if (!document.startViewTransition || ruhig.matches || !quelle) return tun();
    quelle.style.viewTransitionName = 'werk';
    const vt = document.startViewTransition(async () => { quelle.style.viewTransitionName = ''; await tun(); });
    try { await vt.finished; } catch { /* übersprungen */ }
  };
  const oeffne = a => {
    const alle = [...document.querySelectorAll('a.werk')], da = new Set();
    liste = alle.filter(x => !x.closest('[inert]') && !da.has(x.dataset.nr) && da.add(x.dataset.nr));
    start = a; const k = liste.findIndex(x => x.dataset.nr === a.dataset.nr);
    a.classList.add('offen');   // manche Seiten zeichnen das Werk selbst und zeigen das Bild nur für den Übergang
    wechsel(a.querySelector('img'), async () => { a.classList.remove('offen'); zeig(k); d.showModal(); await img.decode().catch(() => {}); });
  };
  const zu = () => {
    d.classList.remove('nah');
    const q = liste[i]?.dataset.nr === start?.dataset.nr ? start?.querySelector('img') : null;
    if (!document.startViewTransition || ruhig.matches || !q) return d.close();
    document.startViewTransition(() => { d.close(); start.classList.add('offen'); q.style.viewTransitionName = 'werk'; }).finished.finally(() => { q.style.viewTransitionName = ''; start.classList.remove('offen'); });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a.werk');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); oeffne(a);
  });
  d.addEventListener('click', e => {
    const k = e.target.closest('button');
    if (k?.dataset.schritt) return zeig(i + +k.dataset.schritt);
    if (k) return zu();
    if (e.target === img) { ort(e); d.classList.toggle('nah'); } else if (e.target === feld) zu();
  });
  const ort = e => { const r = feld.getBoundingClientRect(); img.style.transformOrigin = `${klemm((e.clientX - r.left) / r.width) * 100}% ${klemm((e.clientY - r.top) / r.height) * 100}%`; };
  feld.addEventListener('pointermove', e => { if (d.classList.contains('nah')) ort(e); });
  d.addEventListener('cancel', e => { e.preventDefault(); zu(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') zeig(i + 1); if (e.key === 'ArrowLeft') zeig(i - 1); });
  return { oeffne };
}
