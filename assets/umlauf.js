export function umlauf({home,button,find,$,all}){
  document.title='Jost Merscher · Umlauf';
  home.innerHTML=`<div class="orbit"><h1>Jost <i>Merscher</i></h1>
    <a href="#werke" aria-label="Zu den Werken">↓</a></div>`;
  const orbit=$('.orbit');
  const group=['17','06','22','05','20','07','19','02','13','01','21','08'].map(find);
  const pictures=group.map(w=>{
    const el=button(w,group);
    el.querySelector('img').src=w.small;
    orbit.append(el);
    return el;
  });
  const list=$('.records');
  const preview=document.createElement('button');
  preview.className='proof';
  preview.innerHTML='<img alt=""><span></span>';
  list.before(preview);
  let current;
  preview.onclick=()=>current?.click();
  const novels=$('#romane');
  const shelf=document.createElement('div');
  shelf.className='shelf';
  shelf.append(...novels.children);
  novels.append(shelf);
  const track=$('.books'), books=all('.books a');
  const bio=$('.bio');
  bio.prepend(button(find('01')));
  const sign=document.createElement('a');
  sign.className='signature';
  sign.href='#start';
  sign.innerHTML='Jost <i>Merscher</i> ↑';
  $('#kontakt footer').before(sign);

  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const nav=all('.menu a');
  const chapters=all('main section');
  const header=$('header');
  const gallery=$('.gallery');
  let frame=0, hovered=null;
  function schedule(){if(!frame) frame=requestAnimationFrame(draw)}
  function show(row){
    if(!row||row===current) return;
    current?.classList.remove('lit');
    current=row;
    row.classList.add('lit');
    const title=row.querySelector('strong').textContent;
    preview.setAttribute('aria-label',title+' öffnen');
    preview.firstChild.src=row.querySelector('img').src;
    preview.lastChild.textContent=title;
    if(!still.matches) preview.firstChild.animate([
      {clipPath:'inset(0 0 75% 0)',transform:'scale(.93) rotate(-3deg)'},
      {clipPath:'inset(0)',transform:'none'}
    ],{duration:380,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  list.onpointermove=e=>{if(e.pointerType==='mouse') hovered=e.target.closest('button');schedule()};
  list.onpointerleave=()=>{hovered=null;schedule()};
  list.onfocusin=e=>show(e.target.closest('button'));
  new MutationObserver(()=>{hovered=null;schedule()}).observe(list,{childList:true});
  new MutationObserver(schedule).observe(gallery,{childList:true});
  const large=matchMedia('(min-height:600px)');
  const reel=()=>!still.matches&&large.matches;
  books.forEach((book,i)=>book.onfocus=()=>{
    if(reel() && (book.matches(':focus-visible') || !book.matches(':hover'))){
      scrollTo(0,novels.offsetTop-header.offsetHeight+i/2*(novels.offsetHeight-shelf.offsetHeight));
    }
  });

  function draw(){
    frame=0;
    const vh=innerHeight, bar=header.offsetHeight;
    const boxes=chapters.map(el=>el.getBoundingClientRect());
    const [start,art,index,roman,person,contact]=boxes;
    const active=boxes.findLastIndex(r=>r.top<=bar+8);
    nav.forEach((a,i)=>{
      const state=i+1===active?'location':'false';
      if(a.getAttribute('aria-current')!==state)a.setAttribute('aria-current',state);
    });
    if(start.bottom>0){
      const w=orbit.clientWidth,h=orbit.clientHeight, tall=h>w;
      const p=still.matches?0:clamp((bar-start.top)/Math.max(1,start.height-h));
      const spin=smooth(p/.73), align=smooth((p-.46)/.51);
      // One half-turn, then the upper and lower arcs become ordered strips.
      pictures.forEach((el,i)=>{
        const angle=(i+.5)*Math.PI/6+spin*Math.PI;
        const col=i<6?i:11-i;
        const x=mix(.394*w*Math.cos(angle),(col-2.5)*w/6,align);
        const y=mix(.375*h*Math.sin(angle),(i<6?-1:1)*h*.292,align);
        const size=mix(Math.min(w*(tall ? .17 : .124),h*.15),Math.min(w*.145,h*.235),align);
        const tilt=mix(12*Math.cos(angle),0,align);
        el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${size/150})`;
      });
      orbit.style.setProperty('--spin',spin);
    }
    function enter(el,progress){
      el.style.setProperty('--away',still.matches?0:1-smooth(progress));
    }
    if(art.top<vh&&art.bottom>0){
      for(const tile of gallery.children){
        const {top,bottom}=tile.getBoundingClientRect();
        if(top<vh+50&&bottom>0) enter(tile,(vh-top)/(.54*vh));
      }
    }
    if(index.top<vh&&index.bottom>0){
      let nearest,dist=Infinity;
      for(const row of list.children){
        const rect=row.getBoundingClientRect();
        const d=Math.abs(rect.top+rect.height/2-vh*.59);
        if(d<dist){dist=d;nearest=row}
        if(rect.top<vh+40&&rect.bottom>0) enter(row,(vh-rect.top)/(.25*vh));
      }
      show(hovered||nearest);
    }
    if(roman.top<vh&&roman.bottom>0){
      const p=clamp((bar-roman.top)/Math.max(1,roman.height-shelf.offsetHeight));
      const travel=reel()?2*smooth((p-.04)/.92):0;
      track.style.transform=`translate3d(${-travel*books[0].offsetWidth}px,0,0)`;
      books.forEach((el,i)=>{
        if(reel()) el.style.setProperty('--away',clamp(Math.abs(i-travel)));
        else enter(el,(vh-el.getBoundingClientRect().top)/(.46*vh));
      });
    }
    if(person.top<vh&&person.bottom>0) enter(bio,(vh-person.top)/(.82*vh));
    if(contact.top<vh) enter($('#kontakt'),(vh-contact.top)/Math.min(vh*.88,contact.height));
  }
  addEventListener('scroll',()=>{hovered=null;schedule()},{passive:true});
  addEventListener('resize',schedule);
  still.addEventListener('change',schedule);
  const resize=new ResizeObserver(schedule);
  chapters.forEach(el=>resize.observe(el));
  draw();
}
