import {readFileSync} from 'node:fs';

const illustration=name=>readFileSync('katalog/'+name+'.svg','utf8');
const colors=['Karton','Blaues Café','Abendrot','Einfarbig'];
const swatches=colors.map((title,i)=>`<button data-tone="${i}" aria-label="${title}" title="${title}" aria-pressed="${i===0}"></button>`).join('');

export function covers({arrow,byId,esc,groups,img,num,page,total}){
  const menu=variant=>`<span class="monogram">JM</span>
  <nav class="navigation" aria-label="Hauptnavigation">
   <a href="werke.html?ansicht=${variant}">Werke<sup>${total}</sup></a><a href="#person">Vita</a><a href="#romane">Romane</a><a href="#kontakt">Kontakt</a>
  </nav>`;

  const portrait=id=>{
    const w=byId(id);
    return `<a class="portrait" href="${page(w)}?ansicht=q">
      ${img(w,'(max-width:680px) 25vw, 18vw',true)}
      <span>${esc(w.title)} ${arrow('out')}</span></a>`;
  };
  const cafe=`<section class="cafe">
    <h1>Jost Merscher</h1>
    <p class="profession">Künstler</p>
    <div class="triptych">${portrait(17)}
      <a class="table" href="werk-18.html?ansicht=q" aria-label="Blaues Café 2 ansehen">${illustration('cafeglas')}</a>
      ${portrait(19)}</div>
    <a class="descend" href="#werkgruppen">Werkgruppen ${arrow('down')}</a>
  </section>`;
  const paper=`<section class="cut">
    <h1>Jost <span>Merscher</span></h1>
    <p class="profession">Künstler</p>
    <a class="cutout" href="werke.html?ansicht=p#buetten" aria-label="Collagen auf Bütten ansehen">${illustration('farbflug')}</a>
    <div class="swatches" role="group" aria-label="Farbpalette"><span aria-live="polite">Karton</span>${swatches}</div>
  </section>`;
  const order=['buetten','karton','strukturen','blaues-cafe','malerei'];
  const rank=g=>order.includes(g.slug)?order.indexOf(g.slug):order.length;
  const gallery=`<section class="sheets" id="werkgruppen">
    <div class="section-top"><h2>Werkgruppen</h2><a class="link" href="werke.html?ansicht=p">Alle ${total} Werke ${arrow()}</a></div>
    <div class="cut-grid">${[...groups].sort((a,b)=>rank(a)-rank(b)).map((g,i)=>{
      const w=byId(g.selection);
      return `<a href="werke.html?ansicht=p#${g.slug}">
        <div class="cut-plate">${img(w,'(max-width:680px) 90vw, 43vw')}</div>
        <div class="legend"><span>${num(i+1)}</span><h3>${esc(g.title)}</h3>${arrow('out')}</div>
      </a>`;
    }).join('')}</div>
  </section>`;
  return {paper,cafe,menu,gallery};
}
