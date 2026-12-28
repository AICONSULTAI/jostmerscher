// Erzeugt die Varianten R bis W: node tools/varianten/bau.mjs
import fs from 'node:fs';
const ziel = { blog: 'blog.html', zeitung: 'zeitung.html', farbraum: 'farbraum.html', stuecke: 'stuecke.html', wand: 'index.html', orte: 'orte.html' };
for (const [m, datei] of Object.entries(ziel)) {
  const quelle = new URL(`./${m}.mjs`, import.meta.url);
  if (!fs.existsSync(quelle)) continue;
  const html = (await import(quelle)).default;
  fs.writeFileSync(new URL(`../../${datei}`, import.meta.url), html);
  console.log(datei, (html.length / 1024).toFixed(0) + ' KB');
}
// Frühere Adresse der Startseite
fs.writeFileSync(new URL('../../wand.html', import.meta.url), `<!doctype html>
<html lang="de"><meta charset="utf-8"><title>Jost Merscher</title><meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="https://www.jostmerscher.de/">
<script>location.replace('./' + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=./"></noscript>
<a href="./">Zur Startseite</a></html>
`);
