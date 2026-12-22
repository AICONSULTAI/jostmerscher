import { SCHRITT, SPALTEN, lab, lin } from './stuecke-rechnen.js';
import { beiScroll, werkansicht, klemm, misch, strecke, sanft, ruhig } from './gemeinsam.js';
werkansicht();

const $ = s => document.querySelector(s), wurzel = document.documentElement;
const { atlas, folge, buecher } = JSON.parse($('#daten').textContent);
const cv = $('#lage'), gl = ruhig.matches ? null : cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
if (gl) starten().then(() => wurzel.classList.add('liegt'), e => { console.warn(e); wurzel.classList.remove('lebt'); }); else wurzel.classList.remove('lebt');

async function starten() {
  const ECKEN = 12, L = .5;
  const klein = matchMedia('(max-width: 760px)').matches, N = klein ? 3600 : 7000;
  const START = 0, ALLE = folge.length + 1, ROMANE = folge.length + 2, ENDE = ROMANE;
  const GRUND = ['#ffffff', ...folge.map(f => f.g), '#101a5c', '#0c8273'];

  /* ---------- Atlas laden, verkleinert lesen für Farbe und Umriss ---------- */
  // Schlägt das Laden fehl (auch mitten in der Datei), folgt ein zweiter Versuch; danach bleibt die Seite ohne Schnipsel stehen.
  const hole = async (url, o) => { const r = await fetch(url, o); if (!r.ok) throw new Error(url); return createImageBitmap(new Blob([await r.arrayBuffer()], { type: 'image/webp' }), { premultiplyAlpha: 'premultiply' }); };
  const bild = url => hole(url).catch(() => new Promise(w => setTimeout(w, 500)).then(() => hole(url, { cache: 'reload' })));
  const blatt = await bild('assets/platten/atlas.webp');
  const lw = atlas.b / 2, lh = atlas.h / 2, lc = new OffscreenCanvas(lw, lh).getContext('2d', { willReadFrequently: true });
  lc.drawImage(blatt, 0, 0, lw, lh);
  const lese = lc.getImageData(0, 0, lw, lh).data;

  /* ---------- Maße und Lagen ---------- */
  let B = 0, H = 0, dpr = 1, rand = 0, zust = [], kacheln = [], deckel = [], flug = null, neu = () => {}; const paare = new Map();
  const einpassen = (ar, x, y, w, h) => { const b = Math.min(w, h * ar), k = b / ar; return [x + (w - b) / 2, y + (h - k) / 2, b, k]; };
  function ortWerk(ar) {
    if (B <= 760) return einpassen(ar, rand, 92, B - 2 * rand, H - 92 - 206);
    return ar > 1.4 ? einpassen(ar, rand, 96, B - 2 * rand, H - 96 - rand - klemm(B * .058, 72, 116) - 34) : einpassen(ar, B * .335, 92, B * .665 - rand, H - 92 - rand);
  }
  /** Alle Werke in Reihen, die gemeinsam die Bühne füllen */
  function reihen(teile, x, y, w, h, spalt) {
    let bestes = null;
    for (let n = 2; n <= 9; n++) {
      const soll = teile.reduce((s, t) => s + t.ar, 0) / n, zeilen = [[]]; let s = 0;
      for (const t of teile) { if (s + t.ar / 2 > soll && zeilen.length < n && zeilen.at(-1).length) { zeilen.push([]); s = 0; } zeilen.at(-1).push(t); s += t.ar; }
      const hoehen = zeilen.map(z => (w - spalt * (z.length - 1)) / z.reduce((a, t) => a + t.ar, 0)), summe = hoehen.reduce((a, b) => a + b, 0) + spalt * (zeilen.length - 1), f = Math.min(1, h / summe);
      const guete = hoehen.reduce((a, k) => a + k, 0) * f * f * (Math.min(...hoehen) / Math.max(...hoehen)) ** .3;   // belegte Fläche
      if (!bestes || guete > bestes.guete) bestes = { zeilen, hoehen, f, guete, summe };
    }
    const aus = [], { zeilen, hoehen, f, summe } = bestes; let yy = y + (h - summe * f) / 2;
    zeilen.forEach((z, i) => { const k = hoehen[i] * f, breite = z.reduce((a, t) => a + t.ar * k, 0) + spalt * f * (z.length - 1); let xx = x + (w - breite) / 2; for (const t of z) { aus.push({ ...t, r: [xx, yy, t.ar * k, k] }); xx += t.ar * k + spalt * f; } yy += k + spalt * f; });
    return aus;
  }

  /* ---------- Rechnen im Hintergrund: Zuschnitt und Zuordnung kommen fertig zurück ---------- */
  const arbeiter = new Worker(new URL('./stuecke-arbeiter.js', import.meta.url), { type: 'module' });
  arbeiter.postMessage({ art: 'start', lese, lw, lh, atlas, folge, N, klein }, [lese.buffer]);
  let stand = 0; const bestellt = new Map();
  /** Zuordnung a → b; null, solange sie noch gerechnet wird */
  const paar = (a, b) => {
    const k = a * 100 + b; if (paare.has(k)) return paare.get(k);
    if (!bestellt.has(k)) { let fertig; const v = new Promise(r => { fertig = r; }); bestellt.set(k, { v, fertig }); arbeiter.postMessage({ art: 'paar', a, b, stand }); }
    return null;
  };
  const wartePaar = (a, b) => paar(a, b) ? Promise.resolve() : bestellt.get(a * 100 + b).v;
  arbeiter.onmessage = ({ data: d }) => {
    if (d.stand !== stand) return;
    for (const z of d.neu) {
      z.lage = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, z.lage);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, SPALTEN * SCHRITT, z.zeilen, 0, gl.RGBA, gl.FLOAT, z.werte); z.werte = null;
      for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
      zust[z.i] = z;
    }
    const k = d.a * 100 + d.b; paare.set(k, d.p); bestellt.get(k)?.fertig(); bestellt.delete(k);
    if (!flug) neu();
  };

  /* ---------- WebGL ---------- */
  const programm = (v, f) => {
    const p = gl.createProgram();
    for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n' + q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const stk = programm(`
    layout(location=0) in vec2 aZ; layout(location=1) in vec4 aR;
    uniform sampler2D uPA, uPB; uniform vec2 uB; uniform float uT; uniform int uGang;
    out vec2 vA, vB; out float vM, vL, vK;
    vec4 h(sampler2D s, int c, int k) { return texelFetch(s, ivec2((c % ${SPALTEN}) * ${SCHRITT} + k, c / ${SPALTEN}), 0); }
    vec2 pt(sampler2D s, int c, int i) { vec4 t = h(s, c, i / 2); return i % 2 == 0 ? t.xy : t.zw; }
    void main() {
      float roh = clamp((uT - aR.x * ${(1 - L).toFixed(2)}) / ${L.toFixed(2)}, 0., 1.);
      int lage = roh <= 0. ? 0 : roh >= 1. ? 1 : 2;
      gl_Position = vec4(2., 2., 2., 1.); vA = vB = vec2(0.); vM = vL = vK = 0.;
      if ((uGang == 3 ? 2 : uGang) != lage) return;
      int a = int(aZ.x), b = int(aZ.y), i = gl_VertexID == 0 ? 12 : (gl_VertexID - 1) % 12;
      vec2 pa = pt(uPA, a, i), pb = pt(uPB, b, i), ca = pt(uPA, a, 12), cb = pt(uPB, b, 12);
      vec4 ra = h(uPA, a, 7), rb = h(uPB, b, 7), ua = h(uPA, a, 8), ub = h(uPB, b, 8);
      vA = ua.xy + pa * ua.zw; vB = ub.xy + pb * ub.zw;
      float e = roh < .5 ? 4. * roh * roh * roh : 1. - pow(2. - 2. * roh, 3.) / 2.;
      float hub = sin(3.14159265 * roh);
      vec2 A = ra.xy + ca * ra.zw, B = rb.xy + cb * rb.zw, weg = B - A;
      vec2 mitte = mix(A, B, e) + vec2(-weg.y, weg.x) * hub * (.16 + .1 * aR.y);
      vec2 o = mix((pa - ca) * ra.zw, (pb - cb) * rb.zw, e);
      o += normalize(o + 1e-5) * .45;                         // kleine Überdeckung, damit keine Fugen aufblitzen
      float w = hub * aR.y * 1.5, k = hub * aR.z * 1.05;       // Drehung in der Fläche, Kippen um die eigene Achse
      float ax = aR.w * 6.283; vec2 n = vec2(cos(ax), sin(ax));
      o = mat2(cos(w), sin(w), -sin(w), cos(w)) * o;
      o -= n * dot(o, n) * (1. - cos(k));
      o *= 1. + .55 * hub;
      vK = sin(k) * dot(n, vec2(-.6, -.8)); vL = hub; vM = smoothstep(.3, .7, roh);
      if (uGang == 3) { o *= 1.3; mitte += vec2(5., 13.) * hub + vec2(1., 2.); vK = gl_VertexID == 0 ? 1. : 0.; }
      vec2 q = (mitte + o) / uB * 2. - 1.;
      gl_Position = vec4(q.x, -q.y, 0., 1.);
    }`, `
    in vec2 vA, vB; in float vM, vL, vK; uniform sampler2D uTA, uTB; uniform vec4 uUA, uUB; uniform int uGang; out vec4 f;
    void main() {
      if (uGang == 3) { f = vec4(0., 0., 0., smoothstep(0., .75, vK) * .34 * smoothstep(0., .3, vL)); return; }
      vec4 a = vM < 1. ? texture(uTA, uUA.xy + vA * uUA.zw) : vec4(0.), b = vM > 0. ? texture(uTB, uUB.xy + vB * uUB.zw) : vec4(0.);
      f = mix(a, b, vM); f.rgb *= 1. + .5 * vK; 
    }`);
  const blattP = programm(`
    uniform vec4 uR, uU; uniform vec2 uB; uniform float uS; out vec2 v; out vec2 w;
    void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1), r = p * (uR.zw + 2. * uS) - uS; w = r / uR.zw; v = uU.xy + w * uU.zw;
      vec2 q = (uR.xy + r + (uS > 0. ? vec2(0., uS * .34) : vec2(0.))) / uB * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.); }`, `
    in vec2 v, w; uniform sampler2D uTx; uniform vec4 uR, uU; uniform float uS, uA; out vec4 f;
    void main() {
      if (uS <= 0.) { f = texture(uTx, v); return; }
      float s = 0.;
      for (int i = 0; i < 20; i++) { float r = sqrt((float(i) + .5) / 20.), a = float(i) * 2.39996; vec2 k = w + vec2(cos(a), sin(a)) * r * uS / uR.zw;
        if (all(greaterThan(k, vec2(0.))) && all(lessThan(k, vec2(1.)))) s += textureLod(uTx, uU.xy + k * uU.zw, 3.5).a; }
      s /= 20.; f = vec4(0., 0., 0., s * s * uA);
    }`);
  const vao = gl.createVertexArray(), puffer = gl.createBuffer(), leer = gl.createVertexArray(); let imPuffer = null;
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferData(gl.ARRAY_BUFFER, N * 24, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(0, 1);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8); gl.vertexAttribDivisor(1, 1);

  const textur = q => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); return t; };
  const atlasTex = textur(blatt), voll = new Map(); blatt.close();
  function lade(i) {
    const w = folge[i - 1]; if (!w || voll.has(w.nr)) return;
    voll.set(w.nr, null);
    bild(`assets/platten/${String(w.nr).padStart(2, '0')}.webp`).then(b => {
      voll.set(w.nr, textur(b)); b.close();
      const da = [...voll].filter(x => x[1]);
      if (da.length > 7) { const weit = da.map(([nr]) => [Math.abs(folge.findIndex(f => f.nr === nr) + 1 - jetzt), nr]).sort((a, b) => b[0] - a[0])[0][1]; gl.deleteTexture(voll.get(weit)); voll.delete(weit); }
      neu();
    }).catch(() => voll.delete(w.nr));
  }
  const quelle = z => z.tex === 'atlas' ? [atlasTex, [0, 0, 1, 1]] : voll.get(z.tex) ? [voll.get(z.tex), [0, 0, 1, 1]] : [atlasTex, atlas.l[z.tex]];

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), oklab = GRUND.map(h => lab(...rgb(h).map(v => lin[v])));
  const zurueck = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => { v = klemm(v); return v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055; }); };

  /** Grundfarbe unterwegs: über den Farbkreis statt durch die graue Mitte */
  function grund(a, b, t) {
    const [p, q] = [oklab[a], oklab[b]], c1 = Math.hypot(p[1], p[2]), c2 = Math.hypot(q[1], q[2]);
    let h1 = Math.atan2(p[2], p[1]), h2 = Math.atan2(q[2], q[1]);
    if (c1 < .02) h1 = h2; if (c2 < .02) h2 = h1;
    let d = h2 - h1; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    const h = h1 + d * t, c = misch(c1, c2, t);
    return zurueck([misch(p[0], q[0], t), c * Math.cos(h), c * Math.sin(h)]);
  }

  function blaetter(z, schatten, staerke = 1) {
    if (!z.quads.length || staerke <= 0) return;
    const [t, u] = quelle(z);
    gl.useProgram(blattP.p); gl.bindVertexArray(leer); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(blattP.u.uTx, 0); gl.uniform2f(blattP.u.uB, B, H); gl.uniform1f(blattP.u.uA, .5 * staerke);
    for (const q of z.quads) {
      gl.uniform4f(blattP.u.uR, q[0], q[1], q[2], q[3]); gl.uniform4f(blattP.u.uU, u[0] + q[4] * u[2], u[1] + q[5] * u[3], q[6] * u[2], q[7] * u[3]);
      gl.uniform1f(blattP.u.uS, schatten ? klemm(Math.min(q[2], q[3]) * .06, 5, 30) : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  function zeichne(a, b, t) {
    // Noch nicht fertig gerechnet: das nähere Werk ruhend zeigen
    const d = paar(a, b); if (!d) { const n = t < .5 || !zust[b] ? a : b; if (!zust[n]) return; if (!zust[n].quads.length) return; a = b = n; t = 0; }
    const A = zust[a], Z = zust[b], g = sanft(klemm(t));
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(...grund(a, b, g), 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (t <= 0 && A.quads.length) { blaetter(A, true); return blaetter(A, false); }
    if (t >= 1 && Z.quads.length) { blaetter(Z, true); return blaetter(Z, false); }
    blaetter(A, true, 1 - strecke(t, .02, .3)); blaetter(Z, true, strecke(t, .7, .98));
    if (imPuffer !== d) { gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); imPuffer = d; }
    gl.useProgram(stk.p); gl.bindVertexArray(vao);
    const [ta, ua] = quelle(A), [tb, ub] = quelle(Z);
    [[A.lage, 'uPA'], [Z.lage, 'uPB'], [ta, 'uTA'], [tb, 'uTB']].forEach(([x, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(stk.u[n], i); });
    gl.uniform4f(stk.u.uUA, ...ua); gl.uniform4f(stk.u.uUB, ...ub); gl.uniform2f(stk.u.uB, B, H); gl.uniform1f(stk.u.uT, klemm(t));
    for (const gang of [0, 1, 3, 2]) { gl.uniform1i(stk.u.uGang, gang); gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, ECKEN + 2, N); }
  }

  /* ---------- Bühne und Scrollen ---------- */
  const tafeln = [$('#anfang'), ...document.querySelectorAll('.stueck'), $('#alle'), $('#romane')], strecke_ = $('#strecke'), kopf = $('.kopf');
  let weg = 1, jetzt = 0;
  function messen() {
    B = innerWidth; H = $('#buehne').clientHeight; dpr = Math.min(devicePixelRatio || 1, B * H > 2.2e6 ? 1 : 1.75);
    rand = parseFloat(getComputedStyle($('.start h1')).left) || 20;
    cv.width = Math.round(B * dpr); cv.height = Math.round(H * dpr);
    weg = (strecke_.offsetHeight - H) / ENDE;
    zust.forEach(z => z && gl.deleteTexture(z.lage)); zust = []; paare.clear(); bestellt.clear(); imPuffer = null; flug = null;
    const oben = B > 760 ? 104 : 96;
    kacheln = reihen(folge.map(f => ({ ar: f.ar, l: atlas.l[f.nr], nr: f.nr })), rand, oben, B - 2 * rand, H - oben - (B > 760 ? 70 : 26), B > 760 ? 16 : 10);
    const setz = (el, r) => Object.assign(el.style, { left: `${r[0]}px`, top: `${r[1]}px`, width: `${r[2]}px`, height: `${r[3]}px` });
    kacheln.forEach(k => setz($(`#alle a[data-nr="${k.nr}"]`), k.r));
    folge.forEach((f, i) => setz(tafeln[i + 1].querySelector('a.werk'), ortWerk(f.ar)));
    const breit = B > 760, artikel = [...document.querySelectorAll('.romane article')], sp = (B - 2 * rand) / 3;
    deckel = buecher.map((b, i) => {
      const r = breit ? einpassen(b.ar, 0, 0, sp * .74, H * .52) : einpassen(b.ar, 0, 0, B * .34, (H - 190) / 3 - 18);
      const zh = (H - 190) / 3; r[0] = breit ? rand + sp * i : rand; r[1] = breit ? Math.max(210, H * .235) : 158 + zh * i;
      setz(artikel[i].querySelector('a'), r);
      Object.assign(artikel[i].querySelector('div').style, breit ? { left: `${r[0]}px`, top: `${r[1] + r[3] + 4}px`, width: `${sp * .84}px` } : { left: `${rand + r[2] + 18}px`, top: `${r[1]}px`, width: `${B - 2 * rand - r[2] - 18}px` });
      return { ar: b.ar, l: atlas.l[b.k], r };
    });
    const kasten = $('.start h1').getBoundingClientRect(), b0 = $('#buehne').getBoundingClientRect().top;
    const loch = [0, kasten.top - b0 - 26, kasten.right + (breit ? 34 : B), H + 40];
    arbeiter.postMessage({ art: 'maße', stand: ++stand, m: { B, H, loch, werke: folge.map(f => ortWerk(f.ar)), kacheln, deckel } });
  }
  const zeige = (a, b, raus, rein) => tafeln.forEach((el, i) => {
    const o = i === a ? raus : i === b ? rein : 0; if (el.o === o) return; el.o = o;
    el.classList.toggle('da', o > .25); el.style.opacity = o; el.style.color = '';
  });
  let davor = 0;
  function bildSchirm(y) {
    if (y > strecke_.offsetTop + strecke_.offsetHeight - H * .9 && y > davor + 2) kopf.classList.add('fort'); else if (y < davor - 2 || y < strecke_.offsetTop + strecke_.offsetHeight - H * .9) kopf.classList.remove('fort');
    davor = y;
    if (flug || y > strecke_.offsetTop + strecke_.offsetHeight) return;
    const p = klemm((y - strecke_.offsetTop) / weg, 0, ENDE), i = Math.min(ENDE - 1, Math.floor(p)), f = p - i;
    jetzt = Math.round(p); [jetzt, jetzt + 1, jetzt - 1].forEach(lade);
    zeichne(i, i + 1, strecke(f, .2, .92));
    zeige(i, i + 1, 1 - strecke(f, .13, .24), strecke(f, .87, .97));
    vorbereiten(i);
  }
  const vorbereiten = i => { for (const k of [i, i + 1, i - 1, i + 2]) if (k >= 0 && k < ENDE) paar(k, k + 1); while (paare.size > 14) paare.delete(paare.keys().next().value); };

  /** Sprung: Die Stücke fliegen direkt vom gezeigten Werk zum gewünschten. */
  async function springe(b) {
    const oben = strecke_.offsetTop + b * weg, weit = scrollY > strecke_.offsetTop + strecke_.offsetHeight - H * .3, a = jetzt;
    lade(b); if (weit || a === b) return scrollTo({ top: oben, behavior: 'instant' });
    const nr = flug = {};
    scrollTo({ top: oben, behavior: 'instant' });
    await wartePaar(a, b); if (flug !== nr) return;
    const start = performance.now();
    const schritt = zeit => {
      if (flug !== nr) return;
      const t = klemm((zeit - start) / 1700);
      zeichne(a, b, t); zeige(a, b, 1 - strecke(t, 0, .12), strecke(t, .86, 1));
      if (t < 1) return requestAnimationFrame(schritt);
      flug = null; jetzt = b; neu();
    };
    requestAnimationFrame(schritt);
  }
  const ziel = h => h === '#anfang' ? START : h === '#alle' ? ALLE : h === '#romane' ? ROMANE : h?.startsWith('#werk-') ? folge.findIndex(f => `#werk-${f.nr}` === h) + 1 : -1;

  wurzel.classList.add('lebt');
  await document.fonts.load('700 40px Familjen').catch(() => {}); await document.fonts.ready;
  messen();
  await wartePaar(START, START + 1);
  neu = beiScroll(y => bildSchirm(y));
  let ruhe = 0, bv = B; addEventListener('resize', () => { clearTimeout(ruhe); ruhe = setTimeout(() => { if (innerWidth === bv && Math.abs($('#buehne').clientHeight - H) < 2) return; bv = innerWidth; messen(); neu(); }, 120); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), h = a?.getAttribute('href'), i = ziel(h);
    if (i < 0) return; e.preventDefault(); history.replaceState(null, '', h); springe(i);
  });
  if (ziel(location.hash) > 0) { scrollTo({ top: strecke_.offsetTop + ziel(location.hash) * weg, behavior: 'instant' }); neu(); }
  const name = $('#alle-name');
  document.querySelectorAll('#alle a').forEach(a => { const an = () => { name.textContent = a.textContent; }; a.addEventListener('pointerenter', an); a.addEventListener('focus', an); a.addEventListener('pointerleave', () => { name.textContent = ''; }); });
  cv.addEventListener('webglcontextlost', () => wurzel.classList.remove('lebt'));
}
