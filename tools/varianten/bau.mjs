// Erzeugt die Varianten R bis V: node tools/varianten/bau.mjs
import fs from 'node:fs';
const ziel = { blog: 'blog.html', zeitung: 'zeitung.html', farbraum: 'farbraum.html', stuecke: 'stuecke.html', wand: 'wand.html' };
for (const [m, datei] of Object.entries(ziel)) {
  const quelle = new URL(`./${m}.mjs`, import.meta.url);
  if (!fs.existsSync(quelle)) continue;
  const html = (await import(quelle)).default;
  fs.writeFileSync(new URL(`../../${datei}`, import.meta.url), html);
  console.log(datei, (html.length / 1024).toFixed(0) + ' KB');
}
