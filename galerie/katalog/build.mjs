import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {covers} from './schrift.mjs';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const {artist,groups,art,books}=JSON.parse(readFileSync('katalog/werke.json','utf8'));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=n=>String(n).padStart(2,'0');
const slug=w=>'werk-'+num(w.id);
const src=(w,size='')=>'works/'+slug(w)+(size?'-'+size:'')+'.jpg';
const page=w=>slug(w)+'.html';
// Read the actual dimensions of each JPEG, including rounded web sizes.
function dimensions(file){
  const b=readFileSync(file);
  for(let i=2;i+8<b.length && b[i]===255;i+=2+b.readUInt16BE(i+2)){
    if([192,193,194].includes(b[i+1]))return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)];
  }
  throw Error('Kein unterstütztes JPEG: '+file);
}
for(const w of art){
  [w.pixels,w.lines]=dimensions(src(w));
  w.ratio=w.pixels/w.lines;
  w.small=dimensions(src(w,800))[0];
  w.medium=dimensions(src(w,1200))[0];
}
const byId=id=>art.find(w=>w.id===id);
const groupOf=w=>groups.find(g=>g.ids.includes(w.id));
const archive=groups.flatMap(g=>g.ids.map(byId));
assert.deepEqual(archive.map(w=>w.id).sort(),art.map(w=>w.id).sort(),'Jedes Werk genau einer Gruppe zuordnen');
assert.equal(new Set(art.map(w=>w.id)).size,art.length);
assert.equal(new Set(groups.map(g=>g.slug)).size,groups.length);
for(const g of groups)assert(/^[a-z0-9-]+$/.test(g.slug)&&g.ids.includes(g.selection));
for(const w of art){
  assert(Number.isInteger(w.id)&&w.title&&w.alt&&w.type);
  assert((w.focus||[50,50]).every(value=>value>=0&&value<=100));
}
const cm=n=>n.toLocaleString('de-DE');
const size=w=>w.width&&w.height?cm(w.height)+' × '+cm(w.width)+' cm':'';
const year=w=>w.date?.split('.').at(-1);
const sub=w=>[w.material||w.type,year(w)].filter(Boolean).join(', ');
const mail=(subject='')=>'mailto:'+artist.email+(subject?'?subject='+encodeURIComponent(subject):'');
const arrow=(direction='right')=>`<svg class="arrow ${direction}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M2 16h27M17 4l12 12-12 12"/></svg>`;
const nav=(front)=>`<nav class="navigation" aria-label="Hauptnavigation">
 <a href="${front?'':'index.html'}#werkgruppen">Werkgruppen</a>
 <a href="werke.html">Werke<sup>${art.length}</sup></a>
 <a href="${front?'':'index.html'}#person">Vita</a>
 <a href="#kontakt">Kontakt</a>
</nav>`;
// Take the switch from original.html (A) and resolve its links relative to the gallery.
const picker=readFileSync('../original.html','utf8').replaceAll('\r\n','\n')
  .match(/<nav class="ansicht view-picker"[\s\S]*?<\/nav>/)[0]
  .replace(' aria-current="page"','').replaceAll('href="','href="../');
function layout(file,title,description,content,cover,kind='',customHeader=''){
  const active=['p','q'].includes(kind)?kind.toUpperCase():'O';
  const switcher=picker.replace('>'+active+'</a>', ' aria-current="page">'+active+'</a>');
  const front=file==='index.html';
  const name=front?'Jost Merscher – Künstler':title+' – Jost Merscher';
  const head=front?`<h1>Jost Merscher <span>Künstler</span></h1>`:'<a class="brand" href="index.html">Jost Merscher</a>';
  const displayFont=kind==='p'?'FarbflugPapier':'Cafeglas';
  const preload=customHeader?`
<link rel="preload" href="../assets/fonts/${displayFont}.woff2" as="font" type="font/woff2" crossorigin>`:'';
  const typography=front?'':`${preload}
<link rel="stylesheet" href="../assets/schrift.css">
<script src="../assets/schrift.js?v=2"></script>`;
  const html=`<!doctype html>
<html lang="de"${customHeader?` data-edition="${kind}"`: ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex,nofollow">
<meta property="og:title" content="${esc(name)}">
<meta property="og:description" content="${esc(description)}">
${cover?`<meta property="og:image" content="https://www.jostmerscher.de/galerie/${src(cover,1200)}">`:''}
<link rel="icon" href="../assets/icon.svg">
<link rel="preload" href="../assets/fonts/libre-franklin-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/galerie.css">${typography}
<link rel="stylesheet" href="../assets/wechsel.css?v=21">
<link rel="stylesheet" href="../assets/auswahl.css">
<script src="../assets/galerie.js" defer></script>
</head>
<body class="${kind}" id="oben">
<!-- Aus galerie/katalog/werke.json mit node galerie/katalog/build.mjs erzeugt. -->
<a class="skip" href="#inhalt">Zum Inhalt</a>
<header class="gallery-header">
${switcher}
${customHeader||head+nav(front)}</header>
<main id="inhalt">${content}</main>
<footer id="kontakt">
 <div class="contact"><h2>Kontakt</h2><a href="${mail()}">kontakt@<wbr>jostmerscher.de ${arrow('out')}</a></div>
 <div class="fine"><span>© Jost Merscher</span><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="../">Startseite</a><a href="#oben">Nach oben ${arrow('up')}</a></div>
</footer>
</body>
</html>\n`;
  writeFileSync(file,html);
}
function img(w,sizes,priority=false){
  return `<img src="${src(w,1200)}" srcset="${src(w,800)} ${w.small}w, ${src(w,1200)} ${w.medium}w, ${src(w)} ${w.pixels}w" sizes="${sizes}" width="${w.pixels}" height="${w.lines}" alt="${esc(w.alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`;
}
const selection=`
<section class="selection" aria-label="Ausgewählte Werke">
 <button class="prev" aria-label="Vorherige Auswahl">${arrow('left')}</button>
 <div class="slides" aria-live="polite">
 ${groups.map((g,i)=>{
    const w=byId(g.selection);
    return `<a class="slide" href="${page(w)}" ${i?'hidden':''}>
      <div class="feature">${img(w,'(max-width: 760px) 92vw, 65vw',i===0)}</div>
      <div class="caption"><div><strong>${esc(w.title)}</strong><span>${esc(sub(w))}</span></div><span class="counter">${num(i+1)} <b></b> ${num(groups.length)}</span></div>
    </a>`;
 }).join('\n')}
 </div>
 <button class="next" aria-label="Nächste Auswahl">${arrow()}</button>
</section>`;
const overview=`
<section class="groups" id="werkgruppen">
 <div class="section-top"><h2>Werkgruppen</h2><a class="link" href="werke.html">Alle ${art.length} Werke ${arrow()}</a></div>
 ${groups.map((g,i)=>`<a class="group" href="werke.html#${g.slug}">
    <span class="serial">${num(i+1)}</span><h3>${esc(g.title)}<sup>${g.ids.length}</sup></h3>
    <div class="samples">${g.ids.slice(0,3).map(id=>`<img src="${src(byId(id),800)}" loading="lazy" alt="">`).join('')}</div>
    ${arrow('out')}
  </a>`).join('\n')}
</section>`;
const about=`
<section class="bio" id="person">
 <div><h2>Vita</h2><p>Jost Merscher wurde 1952 in Montreal, Kanada, geboren. Er studierte zunächst Mathematik und Physik, später Philosophie und Geschichte.</p>
 <p>Nach vielen Jahren im kaufmännischen Bereich widmete er sich der bildenden Kunst und der Literatur. Sein Werk umfasst Gemälde, Objekte und Collagen.</p></div>
 <figure>${img(byId(15),'(max-width:760px) 92vw, 36vw')}<figcaption><a href="werk-15.html">Werk 15 ${arrow('out')}</a></figcaption></figure>
</section>
<section class="books" id="romane">
 <div class="section-top"><h2>Romane</h2><a class="link" href="https://www.ganymed-edition.de/autoren-bei-ganymed/jost-merscher/">Ganymed Edition ${arrow('out')}</a></div>
 <div class="publications">${books.map(b=>`<a href="${esc(b.url)}"><img src="../assets/books/${b.cover}.jpg" alt="" loading="lazy"><div><h3>${esc(b.title)}</h3><span>${[b.author,b.year,b.pages+' Seiten'].filter(Boolean).join(' · ')}</span></div>${arrow('out')}</a>`).join('')}</div>
</section>`;
layout('index.html','','Ausgewählte Werke, Werkgruppen, Vita und Romane des bildenden Künstlers Jost Merscher.',selection+overview+about,byId(groups[0].selection),'home');

const {paper,cafe,menu,gallery}=covers({arrow,byId,esc,groups,img,num,page,total:art.length});
function themed(html,edition){
  return html.replace(/href="(werk(?:e|-\d+)\.html)/g,`href="$1?ansicht=${edition}`);
}
layout('farbflug.html','Farbflug','Collagen, Gemälde und Objekte von Jost Merscher.',
  paper+gallery+themed(about,'p'),byId(5),'p',menu('p'));
layout('cafeglas.html','Cafeglas','Blaues Café und weitere Werkgruppen von Jost Merscher.',
  cafe+themed(overview+about,'q'),byId(18),'q',menu('q'));

const gridIcon='<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z"/></svg>';
const listIcon='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 3h20M0 10h20M0 17h20"/></svg>';
const catalogue=`
<div class="archive-title"><h1>Werke<sup id="total">${archive.length}</sup></h1>
 <div class="layout" aria-label="Darstellung" role="group"><button aria-label="Raster" aria-pressed="true">${gridIcon}</button><button aria-label="Liste" aria-pressed="false">${listIcon}</button></div></div>
<nav class="filters" aria-label="Werkgruppe">
 <a href="#alle" aria-current="true">Alle</a>${groups.map(g=>`<a href="#${g.slug}">${esc(g.title)}</a>`).join('')}
</nav>
<div class="grid">${archive.map((w,i)=>`
 <a href="${page(w)}" data-group="${groupOf(w).slug}">
   <div class="plate">${img(w,'(max-width:760px) 43vw, 29vw',i<3)}</div>
   <h2>${esc(w.title)}</h2><span>${esc(sub(w))}</span><span class="measure">${size(w)}</span>${arrow('out')}
 </a>`).join('')}
</div>`;
layout('werke.html','Werke','Alle Werke von Jost Merscher, nach Werkgruppen geordnet.',catalogue,archive[0],'archive');

// Wall, frame and daylight share one coordinate system. Never stretch a work to fill a frame.
const rooms=[
  {scene:'atelier',center:793,sofa:490,top:731,gap:56,title:'Weißer Raum'},
  {scene:'zimmer',center:796,sofa:556,top:755,gap:56,title:'Warmer Raum'}
];
function mockup(w,r){
  const [l,t,right,bottom]=w.trim||[0,0,0,0];
  const dx=1-l-right,dy=1-t-bottom,ratio=w.ratio*dx/dy;
  const ideal=r.sofa/250*(size(w)?Math.max(w.width,w.height)*Math.min(1,ratio):w.estimate||90);
  const gap=r.scene==='zimmer'&&ideal>510?135:r.gap;
  const width=Math.min(ideal,ratio*(r.top-gap-47),1180);
  const height=width/ratio;
  const zoom=Math.min(1.69,932/(992-r.top+gap+height),1300/width);
  const x=r.center-width/2,y=r.top-gap-height;
  const pct=n=>Number((n*100).toFixed(4))+'%';
  return `<span class="space ${r.scene}" role="img" aria-label="${esc(w.title)} · ${r.title}, Raumvisualisierung">
  <span class="interior" style="width:${pct(zoom)};left:${pct(.5-zoom*r.center/1586)}">
  <span class="framed" style="left:${pct(x/1586)};top:${pct(y/992)};width:${pct(width/1586)};height:${pct(height/992)};--wall:${pct(1586/width)} ${pct(992/height)};--sun:${pct(x/(1586-width))} ${pct(y/(992-height))}">
  <img alt="" src="${src(w,1200)}" loading="lazy" style="width:${pct(1/dx)};height:${pct(1/dy)};left:${pct(-l/dx)};top:${pct(-t/dy)}"></span></span></span>`;
}
const field=(key,value)=>value?`<div><dt>${key}</dt><dd>${value}</dd></div>`:'';
for(const [i,w] of archive.entries()){
  const g=groupOf(w);
  const previous=archive.at(i-1),next=archive[(i+1)%archive.length];
  const [x,y]=w.focus||[50,50];
  const views=[
    ['Gesamtansicht',img(w,'(max-width:760px) 92vw, 61vw',true)],
    ['Detail',`<span class="detail" style="--x:${x}%;--y:${y}%"><img src="${src(w)}" loading="lazy" alt="Bildausschnitt aus ${esc(w.title)}"></span>`],
    ...rooms.map(r=>[r.title,mockup(w,r)])
  ];
  const body=`
<nav class="pager" aria-label="Werknavigation">
 <a href="werke.html#${g.slug}">${arrow('left')} ${esc(g.title)}</a>
 <div><a href="${page(previous)}" aria-label="Vorheriges Werk – ${esc(previous.title)}">${arrow('left')}</a>
 <a href="werke.html" aria-label="Alle Werke" class="position">${num(i+1)} / ${archive.length}</a>
 <a href="${page(next)}" aria-label="Nächstes Werk – ${esc(next.title)}">${arrow()}</a></div>
</nav>
<article class="work">
 <div class="exhibit" style="--ratio:${w.ratio.toFixed(5)}">
  <div class="images">
  ${views.map(([label,html],index)=>`<a href="${src(w)}" class="view" aria-label="${label} vergrößern" data-label="${label}">${html}<span class="enlarge" aria-hidden="true">+</span></a>`).join('\n')}
  </div>
  <div class="views" role="group" aria-label="Ansicht wechseln">
    ${views.map(([name],index)=>`<button aria-pressed="${index===0}">${name}</button>`).join('')}
  </div>
  <p class="scale" hidden>Raumvisualisierung · ${size(w)?'Größe annähernd maßstäblich':'Größe geschätzt'}</p>
 </div>
 <div class="info">
  <h1>${esc(w.title)}</h1>
  <p>Jost Merscher</p>
  <dl>${field('Werkart',esc(w.type))}${field('Technik',esc(w.material||''))}${field('Maße (H × B)',size(w))}${field('Entstanden',w.date)}${field('Werkgruppe',`<a href="werke.html#${g.slug}">${esc(g.title)} ${arrow('out')}</a>`)}</dl>
  <a class="link inquiry" href="${mail('Anfrage zu „'+w.title+'“')}">Werkanfrage ${arrow('out')}</a>
 </div>
</article>
<a class="following" href="${page(next)}"><span>Nächstes Werk</span><strong>${esc(next.title)}</strong><img alt="" loading="lazy" src="${src(next,800)}">${arrow()}</a>
<dialog aria-label="${esc(w.title)}, vergrößerte Ansicht">
 <button class="close" aria-label="Schließen" autofocus>×</button>
 <div class="focus" tabindex="0" aria-label="Bildansicht"></div>
 <div class="tools"><button aria-label="Vorherige Ansicht">${arrow('left')}</button><span aria-live="polite"></span><button aria-label="Nächste Ansicht">${arrow()}</button></div>
</dialog>`;
  layout(page(w),w.title,[w.title,w.type,w.material,size(w),w.date].filter(Boolean).join(' · '),body,w,'item');
}

const imprint=`<article class="legal"><h1>Impressum</h1>
<div><h2>Angaben gemäß § 5 DDG</h2>
<p>${esc(artist.name)}<br>${artist.street?esc(artist.street)+'<br>':''}${esc([artist.postalCode,artist.city].filter(Boolean).join(' '))}<br><a href="${mail()}">${esc(artist.email)}</a></p>
<h2>Verantwortlich für den Inhalt</h2><p>Jost Merscher gemäß § 18 Abs. 2 MStV</p>
<h2>Bildnachweise</h2><p>Werke und Werkabbildungen © Jost Merscher. Vervielfältigung nur mit Zustimmung. Buchcover © Ganymed Edition, Hannover.</p>
<p>Die Raumansichten kombinieren die Werkfotografien mit digital erzeugten Innenräumen. Sie zeigen beispielhafte Hängungen.</p></div></article>`;
layout('impressum.html','Impressum','Anbieter und Bildnachweise',imprint,null,'text-page');

const privacy=`<article class="legal"><h1>Datenschutz</h1><div>
<h2>Verantwortlicher</h2><p>Jost Merscher, Kontaktdaten im <a href="impressum.html">Impressum</a>.</p>
<h2>Hosting</h2><p>Diese Website wird über GitHub Pages bereitgestellt, einen Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Aufruf der Seite verarbeitet der Anbieter technisch notwendige Daten wie die IP-Adresse in Server-Protokollen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.</p>
<h2>Cookies und Analyse</h2><p>Diese Website setzt keine Cookies und bindet keine Analyse- oder Werbedienste ein. Alle Schriften und Bilder werden von dieser Website geladen.</p>
<h2>E-Mail</h2><p>Wenn Sie eine E-Mail schreiben, werden Ihre Angaben nur zur Beantwortung Ihrer Anfrage verwendet.</p>
<h2>Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch. Sie können sich bei einer Aufsichtsbehörde beschweren, in Niedersachsen beim Landesbeauftragten für den Datenschutz.</p></div></article>`;
layout('datenschutz.html','Datenschutz','Datenschutzhinweise',privacy,null,'text-page');
console.log(`${art.length} Werke, ${groups.length} Werkgruppen`);
if(!artist.street||!artist.postalCode)console.warn('Vor Veröffentlichung die vollständige Anschrift ergänzen.');
