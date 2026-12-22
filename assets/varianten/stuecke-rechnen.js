// Stücke (U): Zuschnitt der Papierstücke und ihre Zuordnung von Werk zu Werk. Läuft im Hintergrund (stuecke-arbeiter.js).
const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const SCHRITT = 9, SPALTEN = 220;
export const lin = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
export const lab = (r, g, b) => {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};

/** lese = Bilddaten des verkleinerten Atlas (lw × lh); m = Maße der Bühne: B, H, loch, werke, kacheln, deckel */
export function rechner({ lese, lw, lh, atlas, folge, N, klein }) {
  let B = 0, H = 0, m = null, zust = [];
  const START = 0, ALLE = folge.length + 1, ROMANE = folge.length + 2;
  const alpha = (u, v) => lese[((Math.min(lh - 1, v * lh | 0)) * lw + Math.min(lw - 1, u * lw | 0)) * 4 + 3];
  const farbe = (u, v, du, dv) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (const [a, c] of [[0, 0], [-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]]) {
      const x = klemm((u + a * du) * lw, 0, lw - 1) | 0, y = klemm((v + c * dv) * lh, 0, lh - 1) | 0, k = (y * lw + x) * 4;
      if (lese[k + 3] < 90) continue; r += lin[lese[k]]; g += lin[lese[k + 1]]; b += lin[lese[k + 2]]; n++;
    }
    return n ? lab(r / n, g / n, b / n) : [.8, 0, 0];
  };
  let saat = 7; const zufall = () => { saat = (saat + 0x6D2B79F5) | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- Zuschnitt: ein lückenloses Raster aus Stücken mit gebogenen Kanten ---------- */
  function zuschnitt(ar, menge, da) {
    const c = Math.max(2, Math.round(Math.sqrt(menge * ar))), r = Math.max(2, Math.round(menge / c));
    const V = [], W = [], S = [], z = a => (zufall() - .5) * a;
    for (let j = 0; j <= r; j++) for (let i = 0; i <= c; i++) V.push([i + (i && i < c ? z(.62) : 0), j + (j && j < r ? z(.62) : 0)]);
    const v = (i, j) => V[j * (c + 1) + i], bogen = (a, b, fest) => { const k = fest ? 0 : z(.95); return [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k]; };
    for (let j = 0; j <= r; j++) for (let i = 0; i < c; i++) W.push(bogen(v(i, j), v(i + 1, j), !j || j === r));
    for (let j = 0; j < r; j++) for (let i = 0; i <= c; i++) S.push(bogen(v(i, j), v(i, j + 1), !i || i === c));
    const q = (a, m, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]]; };
    const zellen = [];
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
      const a = v(i, j), b = v(i + 1, j), d = v(i + 1, j + 1), e = v(i, j + 1), mx = (a[0] + b[0] + d[0] + e[0]) / 4, my = (a[1] + b[1] + d[1] + e[1]) / 4;
      if (da && !da(mx / c, my / r, .5 / c, .5 / r)) continue;
      const o = W[j * c + i], u = W[(j + 1) * c + i], l = S[j * (c + 1) + i], re = S[j * (c + 1) + i + 1];
      const p = [a, q(a, o, b, 1 / 3), q(a, o, b, 2 / 3), b, q(b, re, d, 1 / 3), q(b, re, d, 2 / 3), d, q(d, u, e, 1 / 3), q(d, u, e, 2 / 3), e, q(e, l, a, 1 / 3), q(e, l, a, 2 / 3), [mx, my]];
      zellen.push({ p: p.map(([x, y]) => [x / c, y / r]), du: 1 / c, dv: 1 / r });
    }
    return zellen;
  }
  const imBlatt = l => (u, v, du, dv) => [[0, 0], [-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]].some(([a, b]) => { const x = u + a * du, y = v + b * dv; return x > 0 && x < 1 && y > 0 && y < 1 && alpha(l[0] + x * l[2], l[1] + y * l[3]) > 60; });
  const deckung = l => { let n = 0; for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) n += alpha(l[0] + (i + .5) / 40 * l[2], l[1] + (j + .5) / 40 * l[3]) > 60; return n / 1600; };

  function packen(gruppen, quads, tex) {
    const n = gruppen.reduce((s, g) => s + g.zellen.length, 0), zeilen = Math.ceil(n / SPALTEN), d = new Float32Array(SPALTEN * SCHRITT * zeilen * 4), f = new Float32Array(n * 3), m = new Float32Array(n * 2);
    let k = 0;
    for (const g of gruppen) for (const z of g.zellen) {
      let o = ((k / SPALTEN | 0) * SPALTEN + k % SPALTEN) * SCHRITT * 4;
      const uv = z.uv || g.uv, r = g.r, c = z.p[12];
      z.p.forEach(([x, y], i) => { d[o + i * 2] = x; d[o + i * 2 + 1] = y; });
      d.set(r, o + 28); d.set(g.eigen ? [0, 0, 1, 1] : uv, o + 32);
      f.set(z.f || farbe(uv[0] + c[0] * uv[2], uv[1] + c[1] * uv[3], z.du * uv[2], z.dv * uv[3]), k * 3);
      m[k * 2] = r[0] + c[0] * r[2]; m[k * 2 + 1] = r[1] + c[1] * r[3]; k++;
    }
    return { n, zeilen, d, f, m, quads, tex };
  }

  const bauen = {
    feld() {
      // Startbild: Ausschnitte aus allen Werken, nach Farbton über die Breite und nach Helligkeit über die Höhe sortiert
      const loch = m.loch;
      const frei = klemm(1 - Math.max(0, Math.min(B, loch[2])) * Math.max(0, H - loch[1]) / (B * H), .3, 1);
      const zellen = zuschnitt(B / H, N / frei, (u, v) => !(u * B < loch[2] && v * H > loch[1])).slice(0, N);
      const q = klein ? 1 : .8, sx = B * q / atlas.b, sy = H * q / atlas.h, stk = [], namen = folge.map(x => atlas.l[x.nr]);
      let versuche = 0;
      while (stk.length < zellen.length) {
        const l = namen[zufall() * namen.length | 0], u = l[0] + zufall() * l[2], v = l[1] + zufall() * l[3], du = sx * zellen[0].du, dv = sy * zellen[0].dv;
        if ([[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]].some(([a, b]) => { const x = u + a * du, y = v + b * dv; return x < l[0] || x > l[0] + l[2] || y < l[1] || y > l[1] + l[3] || alpha(x, y) < 250; })) continue;
        const f = farbe(u, v, du, dv), C = Math.hypot(f[1], f[2]);
        // möglichst einfarbige Ausschnitte, Grautöne nur zum Teil
        if (versuche++ < N * 40 && ([[-.45, -.45], [.45, -.45], [.45, .45], [-.45, .45]].some(([a, b]) => { const g = farbe(u + a * du, v + b * dv, 0, 0); return Math.hypot(f[0] - g[0], f[1] - g[1], f[2] - g[2]) > .085; }) || C < .045 && zufall() > .3)) continue;
        stk.push({ u, v, f, L: f[0], k: C < .045 ? 1000 + f[0] : (Math.atan2(f[2], f[1]) * 180 / Math.PI + 375) % 360 });
      }
      stk.sort((a, b) => a.k - b.k);
      const spalten = new Map(); zellen.forEach(z => { const s = Math.round(z.p[12][0] / z.du - .5); (spalten.get(s) || spalten.set(s, []).get(s)).push(z); });
      let i = 0;
      for (const s of [...spalten.keys()].sort((a, b) => a - b)) {
        const zs = spalten.get(s).sort((a, b) => a.p[12][1] - b.p[12][1]), teil = stk.slice(i, i += zs.length).sort((a, b) => b.L - a.L);
        zs.forEach((z, k) => { const t = teil[k], c = z.p[12]; z.uv = [t.u - c[0] * sx, t.v - c[1] * sy, sx, sy]; z.f = t.f; });
      }
      return packen([{ zellen, r: [0, 0, B, H] }], [], 'atlas');
    },
    werk(i) {
      const w = folge[i], l = atlas.l[w.nr], r = m.werke[i], d = deckung(l);
      const zellen = zuschnitt(w.ar, N / d * .97, d < .97 ? imBlatt(l) : null).slice(0, N);
      return Object.assign(packen([{ zellen, r, uv: l, eigen: true }], [[...r, 0, 0, 1, 1]], w.nr), { r });
    },
    viele(teile) {
      const summe = teile.reduce((s, t) => s + t.r[2] * t.r[3] * (t.d = deckung(t.l)), 0);
      return packen(teile.map(t => ({ zellen: zuschnitt(t.ar, Math.max(12, N * .97 * t.r[2] * t.r[3] / summe), t.d < .97 ? imBlatt(t.l) : null), r: t.r, uv: t.l })), teile.map(t => [...t.r, ...t.l]), 'atlas');
    },
  };
  const zustand = i => {
    if (zust[i]) return zust[i];
    saat = 11 + i * 97;
    return zust[i] = i === START ? bauen.feld() : i === ALLE ? bauen.viele(m.kacheln) : i === ROMANE ? bauen.viele(m.deckel) : bauen.werk(i - 1);
  };

  /* ---------- Zuordnung: jedes Stück sucht sich im nächsten Werk einen Platz gleicher Farbe ---------- */
  function paar(a, b) {
    const k = a * 100 + b;
    const A = zustand(a), Z = zustand(b), hell = z => { const o = Array.from({ length: N }, (_, i) => i % z.n); return o.sort((x, y) => ton(z.f, x) - ton(z.f, y)); };
    const ton = (f, i) => f[i * 3] + f[i * 3 + 1] * .9 + f[i * 3 + 2] * .55;
    const von = hell(A), nach = hell(Z), q = 1 / (B * B + H * H);
    const preis = (i, j) => { const x = i * 3, y = j * 3, l = A.f[x] - Z.f[y], m = A.f[x + 1] - Z.f[y + 1], n = A.f[x + 2] - Z.f[y + 2], u = A.m[i * 2] - Z.m[j * 2], v = A.m[i * 2 + 1] - Z.m[j * 2 + 1]; return l * l + 3 * (m * m + n * n) + .09 * (u * u + v * v) * q; };
    saat = k; const runden = N * 70;
    for (let r = 0; r < runden; r++) {
      const i = zufall() * N | 0, j = zufall() * N | 0, x = nach[i], y = nach[j];
      if (preis(von[i], y) + preis(von[j], x) < preis(von[i], x) + preis(von[j], y)) { nach[i] = y; nach[j] = x; }
    }
    // Reihenfolge: eine Welle quer über das Blatt, die Richtung wechselt von Werk zu Werk
    const w = k * 2.39996, cx = Math.cos(w), cy = Math.sin(w), d = new Float32Array(N * 6); let lo = 1e9, hi = -1e9; const s = new Float32Array(N);
    for (let i = 0; i < N; i++) { s[i] = Z.m[nach[i] * 2] * cx + Z.m[nach[i] * 2 + 1] * cy; lo = Math.min(lo, s[i]); hi = Math.max(hi, s[i]); }
    for (let i = 0; i < N; i++) d.set([von[i], nach[i], klemm((s[i] - lo) / (hi - lo) * .72 + zufall() * .28), zufall() * 2 - 1, zufall() * 2 - 1, zufall()], i * 6);
    return d;
  }

  return { setze(neu) { m = neu; B = m.B; H = m.H; zust = []; }, zustand, paar };
}
