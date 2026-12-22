import { beiScroll, werkansicht, klemm, misch, strecke, sanft } from './gemeinsam.js';
werkansicht();

const $ = s => document.querySelector(s), wurzel = document.documentElement;
const heft = matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 1160px) and (min-height: 660px)');
heft.addEventListener('change', () => location.reload());
if (heft.matches) starten(); else wurzel.classList.remove('heft');

function starten() {
  const TISCH = ['#d3151c', '#ff8f1f', '#0b7f70', '#ffce1c', '#17a3c9', '#6a2fc0', '#d81b72', '#1746c9', '#d3151c'];
  const lauf = $('#lauf'), tisch = $('#tisch'), blatt = $('#blatt'), seiten = [...document.querySelectorAll('.seite')], falz = $('#falz'), fall = $('#fall'), spruch = $('#spruch');
  const vor = $('#vor'), zurueck = $('#zurueck'), menue = [...document.querySelectorAll('.menue a')];
  const N = 8, ZOOM = 1.5, S0 = 7;                       // acht Blätter; Länge des Rasterzooms in Schirmhöhen; Anfangsmaßstab
  let W = 0, H = 0, B = 0, T = 0, ruhe = null, neu = () => {};

  function messen() {
    B = innerWidth; T = tisch.clientHeight; H = T - 60; W = Math.min(H * .74, (B - 150) / 2);
    blatt.style.setProperty('--sb', `${W}px`); tisch.style.setProperty('--sb', `${W}px`);
    blatt.style.top = `${46}px`; H = Math.min(H, W / .74); blatt.style.height = `${H}px`; blatt.style.top = `${46 + (T - 60 - H) / 2}px`;
    blatt.style.transform = 'none';
    const r = $('#seite-1 .abb img').getBoundingClientRect(), t = tisch.getBoundingClientRect();
    ruhe = { x: r.left - t.left, y: r.top - t.top, w: r.width, h: r.height, by: blatt.offsetTop };
    raster.groesse();
  }

  /* ---------- Rasterdruck: das Titelbild in vier Farbauszügen, so nah, dass man nur Punkte sieht ---------- */
  const raster = (() => {
    const cv = $('#druck'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return { groesse() {}, zeichne() {} };
    const bau = (t, q) => { const s = gl.createShader(t); gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${q}`); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, bau(gl.VERTEX_SHADER, `uniform vec4 uR; uniform vec2 uB; out vec2 v; void main() { v = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 q = (uR.xy + v * uR.zw) / uB * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.); }`));
    gl.attachShader(p, bau(gl.FRAGMENT_SHADER, `
      in vec2 v; uniform sampler2D uT; uniform vec2 uG; uniform float uM, uP, uA, uL; out vec4 f;
      vec4 auszug(vec2 p) { vec3 c = textureLod(uT, clamp(p / uG, .002, .998), uL).rgb; float k = 1. - max(c.r, max(c.g, c.b)); return vec4((1. - c - k * .75) / max(.25, 1. - k * .75), smoothstep(.3, 1.05, k) * .95); }
      float punkt(vec2 p, float w, int i) {
        mat2 m = mat2(cos(w), sin(w), -sin(w), cos(w)); vec2 r = m * p / uP, b = floor(r - .5) + .5; float d = 1e3;
        for (int k = 0; k < 4; k++) { vec2 c = b + vec2(k & 1, k >> 1); float t = clamp(auszug(transpose(m) * c * uP)[i], 0., 1.); d = min(d, length(r - c) - sqrt(t) * .72); }
        float a = .75 / (uP * uM); return smoothstep(a, -a, d);
      }
      void main() {
        vec2 p = v * uG; float o = uP * .1;
        float c = punkt(p + vec2(o, 0.), .2618, 0), m = punkt(p + vec2(0., -o), 1.309, 1), y = punkt(p, 0., 2), k = punkt(p, .7854, 3);
        vec3 t = vec3(.914, .929, .941);
        t *= mix(vec3(1.), vec3(1., .87, .02), y); t *= mix(vec3(1.), vec3(.93, .06, .46), m); t *= mix(vec3(1.), vec3(.02, .62, .9), c); t *= mix(vec3(1.), vec3(.1, .1, .13), k);
        f = vec4(t, 1.) * uA;
      }`));
    gl.linkProgram(p); gl.useProgram(p); const u = n => gl.getUniformLocation(p, n), U = { R: u('uR'), B: u('uB'), G: u('uG'), M: u('uM'), P: u('uP'), A: u('uA'), L: u('uL') };
    let fertig = false; const img = $('#seite-1 .abb img');
    const lade = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); fertig = true; neu(); };
    img.decode().then(lade, () => {});
    let da = null;
    return {
      groesse() { const d = Math.min(devicePixelRatio || 1, B * T > 1.6e6 ? 1 : 1.5); cv.width = Math.round(B * d); cv.height = Math.round(T * d); da = null; },
      zeichne(x, y, m, a) {
        const an = fertig && a > 0; if (an !== da) { cv.style.visibility = an ? 'visible' : 'hidden'; da = an; } if (!an) return;
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        const pitch = ruhe.w / 74;
        gl.uniform4f(U.R, x, y, ruhe.w * m, ruhe.h * m); gl.uniform2f(U.B, B, T); gl.uniform2f(U.G, ruhe.w, ruhe.h); gl.uniform1f(U.M, m * cv.width / B); gl.uniform1f(U.P, pitch); gl.uniform1f(U.A, a);
        gl.uniform1f(U.L, Math.log2(pitch * img.naturalWidth / ruhe.w) - .4);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  })();

  /* ---------- Blättern: Falz als Mittelsenkrechte zwischen der Ecke und ihrem neuen Ort ---------- */
  const schnitt = (poly, mx, my, nx, ny, vz) => {   // Halbebene (X − M)·n · vz ≥ 0
    const aus = [], d = ([x, y]) => ((x - mx) * nx + (y - my) * ny) * vz;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], da = d(a), db = d(b); if (da >= 0) aus.push(a); if (da * db < 0) { const t = da / (da - db); aus.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
    return aus;
  };
  const pfad = p => p.length ? `polygon(${p.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(',')})` : 'polygon(0 0)';
  let vorher = '';
  function heftZeigen(q) {
    const i = Math.min(N - 1, Math.floor(q)), t = q - i, unterwegs = t > .0005 && t < .9995, k = t >= .9995 ? i + 1 : i;
    // Sichtbar sind die Doppelseite und beim Blättern die beiden Seiten des Blattes
    const links = seiten[2 * k - 1], rechts = seiten[2 * k], vorn = seiten[2 * i], hinten = seiten[2 * i + 1], da = unterwegs ? [seiten[2 * i - 1], seiten[2 * i + 2], vorn, hinten] : [links, rechts];
    const naechste = unterwegs ? [] : [seiten[2 * k + 1], seiten[2 * k + 2]];   // liegen schon verdeckt bereit, damit beim Umblättern nichts mehr gezeichnet werden muss
    const wer = da.map(s => s?.id).join() + unterwegs;
    if (wer !== vorher) {
      seiten.forEach(s => { const n = da.indexOf(s), v = k < N - 1 ? naechste.indexOf(s) : -1; s.style.visibility = n >= 0 || v >= 0 ? 'visible' : 'hidden'; s.style.zIndex = n < 0 ? 0 : [1, 1, 3, 5][n]; s.style.clipPath = ''; s.style.transform = v === 0 ? `translateX(${W}px)` : ''; s.inert = n < 0 || unterwegs; });
      falz.style.cssText = fall.style.cssText = ''; vorher = wer;
    }
    if (!unterwegs) return;
    const e = sanft(t), w = Math.PI * e, px = W * Math.cos(w), py = H - W * .3 * Math.sin(w) ** 1.2;
    const mx = (W + px) / 2, my = (H + py) / 2, l = Math.hypot(W - px, H - py), nx = (W - px) / l, ny = (H - py) / l;
    const rand = [[0, 0], [W, 0], [W, H], [0, H]], weg = schnitt(rand, mx, my, nx, ny, 1);
    vorn.style.clipPath = pfad(schnitt(rand, mx, my, nx, ny, -1));
    // Rückseite: gespiegelt am Falz und an der Blattkante, zusammen eine Drehung
    const lin = (x, y) => { const s = (x - mx) * nx + (y - my) * ny; return [x - 2 * s * nx, y - 2 * s * ny]; }, o = lin(W, 0);
    hinten.style.clipPath = pfad(weg.map(([x, y]) => [W - x, y]));
    hinten.style.transform = `translate(${W}px, 0) matrix(${2 * nx * nx - 1},${2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${o[0]},${o[1]})`;
    // Licht auf dem umgeschlagenen Teil, Schatten auf der freigelegten Seite
    const winkel = Math.atan2(ny, nx), kraft = Math.sin(w);
    falz.style.cssText = `visibility:visible;z-index:6;clip-path:${pfad(weg.map(([x, y]) => { const [a, b] = lin(x, y); return [a + W, b]; }))}`;
    falz.firstElementChild.style.cssText = `opacity:${klemm(kraft * 1.6)};transform:translate(${mx + W}px,${my}px) rotate(${winkel + Math.PI}rad) translateY(-50%)`;
    fall.style.cssText = `visibility:visible;z-index:2;clip-path:${pfad(weg.map(([x, y]) => [x + W, y]))}`;
    fall.firstElementChild.style.cssText = `opacity:${klemm(kraft * 1.3)};transform:translate(${mx + W}px,${my}px) rotate(${winkel}rad) translateY(-50%)`;
  }

  /* ---------- Scrollen ---------- */
  const schirm = () => (lauf.offsetHeight - T - ZOOM * T) / N, ort = k => lauf.offsetTop + ZOOM * T + k * schirm();
  let stelle = -1, nah = null;
  function bild(y) {
    const a = y - lauf.offsetTop, z = klemm(a / (ZOOM * T * .9)), q = klemm((a - ZOOM * T) / schirm(), 0, N), i = Math.min(N - 1, Math.floor(q)), f = i + strecke(q - i, .14, .92);
    // Zoom: exponentiell und auf einen Punkt im Bild bezogen
    const s = Math.exp(Math.log(S0) * (1 - sanft(z))), g = (s - 1) / (S0 - 1), lx = ruhe.x + ruhe.w * .56 - B / 2, ly = ruhe.y + ruhe.h * .3 - ruhe.by;
    const seite1 = -W / 2 * (1 - sanft(klemm(f))) + W / 2 * sanft(klemm(f - N + 1));
    const zx = misch(B / 2 - W / 2 + lx, B / 2, g), zy = misch(ruhe.by + ly, T / 2, g);
    if (s > 1.0001) blatt.style.transform = `translate(${zx - B / 2 - s * lx}px, ${zy - ruhe.by - s * ly}px) scale(${s})`;
    else blatt.style.transform = `translate(${seite1}px, 0)`;
    raster.zeichne(zx - s * ruhe.w * .56, zy - s * ruhe.h * .3, s, strecke(s, 1.12, 2.4));
    spruch.style.transform = `translateY(${(strecke(z, .04, .3) ** 2 * 110).toFixed(2)}%)`; spruch.style.visibility = z > .3 ? 'hidden' : '';
    if (nah !== s > 1.0001) { kopf.classList.toggle('nah', nah = s > 1.0001); blatt.classList.toggle('liegt', !nah); }
    heftZeigen(f);
    const k = Math.min(TISCH.length - 2, Math.floor(f));
    tisch.style.backgroundColor = `color-mix(in oklch, ${TISCH[k + 1]} ${(sanft(f - k) * 100).toFixed(1)}%, ${TISCH[k]})`;
    const n = Math.round(f);
    if (n !== stelle) {
      stelle = n; zurueck.hidden = n === 0; vor.hidden = n === N;
      const an = n === 0 ? [0] : n < 6 ? [1] : n === 6 ? [2] : n === 7 ? [3, 4] : [5];
      menue.forEach((x, j) => an.includes(j) ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
    }
    const h = n === 1 || n === 3 || n === 4 ? '#12151b' : '#fff'; if (kopf.style.color !== h) kopf.style.color = h;
  }
  const kopf = $('.kopf');

  let fahrt = 0;
  function gehe(k) {
    k = klemm(k, 0, N); const von = scrollY, nach = k ? ort(k) : ort(0), weit = Math.abs(nach - von) / schirm(), dauer = klemm(1000 * weit ** .55, 700, 2600), t0 = performance.now(), nr = ++fahrt;
    const halt = () => { fahrt++; }; addEventListener('wheel', halt, { once: true, passive: true }); addEventListener('touchstart', halt, { once: true, passive: true });
    const schritt = z => { if (nr !== fahrt) return; const t = klemm((z - t0) / dauer); scrollTo({ top: misch(von, nach, sanft(t)), behavior: 'instant' }); if (t < 1) requestAnimationFrame(schritt); };
    requestAnimationFrame(schritt);
  }
  const jetzt = () => Math.round(klemm((scrollY - lauf.offsetTop - ZOOM * T) / schirm(), -1, N));
  vor.addEventListener('click', () => gehe(scrollY < ort(0) - 20 ? 0 : jetzt() + 1)); zurueck.addEventListener('click', () => gehe(jetzt() - 1));
  addEventListener('keydown', e => { if ($('#schau').open || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') gehe(scrollY < ort(0) - 20 ? 0 : jetzt() + 1); if (e.key === 'ArrowLeft') gehe(jetzt() - 1); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#seite-"]'); if (!a) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); gehe(Math.floor(+a.getAttribute('href').slice(7) / 2)); });

  // Verdeckte Seiten laden ihre Bilder nicht von selbst: erst das Titelbild, dann der Reihe nach alle
  const holen = async () => { for (const s of seiten) await Promise.all([...s.querySelectorAll('img')].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })); };
  if (document.readyState === 'complete') holen(); else addEventListener('load', holen, { once: true });

  messen();
  neu = beiScroll(y => bild(y));
  document.fonts.ready.then(() => { messen(); neu(); });
  addEventListener('resize', () => { messen(); vorher = ''; neu(); });
  if (/^#seite-\d+$/.test(location.hash)) addEventListener('load', () => scrollTo({ top: ort(Math.floor(+location.hash.slice(7) / 2)), behavior: 'instant' }));
}
