import { rechner } from './stuecke-rechnen.js';
let r = null, gesendet = new Set(), stand = 0;
onmessage = ({ data: d }) => {
  if (d.art === 'start') r = rechner(d);
  else if (d.art === 'maße') { r.setze(d.m); gesendet = new Set(); stand = d.stand; }
  else if (d.stand === stand) {
    const neu = [d.a, d.b].filter(i => !gesendet.has(i)).map(i => { gesendet.add(i); const { n, zeilen, d: werte, quads, tex } = r.zustand(i); return { i, n, zeilen, werte, quads, tex }; });
    const p = r.paar(d.a, d.b);
    postMessage({ stand, a: d.a, b: d.b, neu, p }, [p.buffer]);
  }
};
