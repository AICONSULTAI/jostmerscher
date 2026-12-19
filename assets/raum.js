'use strict';
const $ = selector => document.querySelector(selector);
const tabs = [...document.querySelectorAll('.scene')];
const stage = $('.stage'), pin = $('#werke'), wall = $('.wall');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pad = n => String(n).padStart(2,'0');
const clamp = t => Math.max(0, Math.min(1,t));
const ease = t => t*t*(3-2*t);
const image = (id,i) => 'assets/raeume/'+id+'-'+(i+1)+'.webp';

async function setup(){
  const [page,manifest] = await Promise.all(['index.html','assets/raeume/index.json'].map(url=>fetch(url)));
  if(!page.ok || !manifest.ok) throw Error('Werkdaten fehlen');
  const rooms = await manifest.json();
  const source = new DOMParser().parseFromString(await page.text(),'text/html');
  const works = [...source.querySelectorAll('.hang')].map(figure=>{
    const [label,kind,meta] = [...figure.querySelectorAll('.label > *')].map(el=>el.textContent);
    const img = figure.querySelector('img');
    const id = img.src.match(/werk-(\d+)/)[1];
    const date = label.match(/, \d+\.\d+\.(\d{4})$/);
    return {id,title:date?label.slice(0,date.index):label,year:figure.dataset.year||date?.[1]||'NA',
      kind,meta,src:img.src,alt:img.alt,full:figure.querySelector('a').href};
  }).filter(w=>rooms[w.id]);
  let pos = works.findIndex(w=>w.id==='18'), layers, original=false, active=-1, frame;
  function fit(){
    // Keep the entire work in view even when a phone crops the sides of the room.
    const W=wall.clientWidth,H=wall.clientHeight;
    rooms[works[pos].id].forEach(([,x,y,w,h],i)=>{
      const scale=Math.min(Math.max(W/1672,H/941),W/(w+65),H/(h+70));
      const width=1672*scale,height=941*scale;
      const offset=(viewport,length,focus)=>length<viewport?(viewport-length)/2:
        Math.max(viewport-length,Math.min(0,viewport/2-focus*scale));
      const layer=layers[i].parentElement;
      layer.classList.toggle('fill',width<W-1 || height<H-1);
      Object.assign(layers[i].style,{width:width+'px',height:height+'px',
        left:offset(W,width,x)+'px',top:offset(H,height,y)+'px'});
    });
  }
  function paint(){
    frame=0;
    const distance=pin.offsetHeight-stage.offsetHeight;
    const progress=clamp(-pin.getBoundingClientRect().top/distance);
    const step=progress*2;
    const current=Math.round(step);
    if(active!==current){
      active=current;
      original=false;
    }
    tabs.forEach((tab,i)=>{
      const mix=reduced.matches?Number(current>=i):ease(clamp((step-i+.72)/.44));
      layers[i].parentElement.style.opacity=i===0?1:mix;
      tab.setAttribute('aria-pressed',!original && i===current);
    });
    layers[3].style.opacity=Number(original);
    const caption = original?'Original':rooms[works[pos].id][current][0];
    if($('#caption').textContent!==caption) $('#caption').textContent=caption;
    $('#original').setAttribute('aria-pressed',original);
    $('.track').style.transform='scaleX('+progress+')';
    if(!reduced.matches) $('#layers').style.transform='scale('+(1+.026*Math.sin(Math.PI*step)**2)+')';
  }
  function schedule(){if(!frame) frame=requestAnimationFrame(paint)}
  function show(index){
    pos=(index+works.length)%works.length;
    const work=works[pos];
    $('h1').textContent=work.title;
    $('#meta').textContent=[work.kind,work.meta].filter(Boolean).join(' · ');
    $('#counter').textContent=pad(pos+1)+'　/　'+works.length;
    layers=rooms[work.id].map(([room],i)=>{
      const img=new Image();
      img.src=image(work.id,i);
      img.alt=work.title+' · '+room;
      tabs[i].style.backgroundImage='url("'+img.src+'")';
      tabs[i].title=room;
      tabs[i].setAttribute('aria-label','Raum '+(i+1)+' · '+room);
      return img;
    });
    const clean=new Image();
    clean.className='art';
    clean.alt=work.alt;
    clean.src=work.src;
    layers.push(clean);
    const container=$('#layers');
    const scenes=layers.slice(0,3).map(img=>{
      const layer=document.createElement('div');
      layer.style.setProperty('--room','url("'+img.src+'")');
      layer.append(img);
      return layer;
    });
    container.replaceChildren(...scenes,clean);
    fit();
    paint();
    if(!reduced.matches) container.animate([{filter:'brightness(.65)'},{filter:'brightness(1)'}],{duration:420});
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>{
    original=false;
    paint();
    window.scrollTo({top:pin.offsetTop+(pin.offsetHeight-stage.offsetHeight)*i/2,
      behavior:reduced.matches?'instant':'smooth'});
  });
  $('#original').onclick=()=>{original=!original;paint()};
  $('#prev').onclick=()=>show(pos-1);
  $('#next').onclick=()=>show(pos+1);
  const dialog=$('dialog');
  $('#enlarge').onclick=()=>{
    const img=$('dialog img');
    img.src=original?works[pos].full:layers[active].src;
    img.alt=layers[original?3:active].alt;
    dialog.showModal();
  };
  dialog.onclick=()=>dialog.close();
  document.addEventListener('keydown',event=>{
    if(dialog.open || stage.getBoundingClientRect().bottom<innerHeight/2 || event.altKey || event.metaKey) return;
    if(event.key==='ArrowRight') show(pos+1);
    if(event.key==='ArrowLeft') show(pos-1);
  });
  let start;
  wall.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  wall.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>1.6*Math.abs(e.changedTouches[0].clientY-start.clientY)) show(pos-Math.sign(dx));
  });
  works.forEach((w,i)=>{
    const button=document.createElement('button');
    const img=new Image(), title=document.createElement('b'),info=document.createElement('small');
    img.loading='lazy';
    img.src=w.src.replace('-1200','-800');
    img.alt=w.alt;
    title.textContent=w.title;
    info.textContent=[w.year,w.kind,w.meta].filter(Boolean).join(' · ');
    button.append(img,title,info);
    button.onclick=()=>{
      original=false;
      window.scrollTo(0,0);
      show(i);
      $('#original').focus({preventScroll:true});
      history.replaceState(null,'','#werke');
    };
    $('#grid').append(button);
  });
  show(pos);
  new ResizeObserver(()=>{fit();schedule()}).observe(wall);
  window.addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener('change',()=>{$('#layers').style.transform='';schedule()});
  if(location.hash && document.getElementById(location.hash.slice(1))) document.getElementById(location.hash.slice(1)).scrollIntoView();
}
setup().catch(error=>{
  console.error(error);
  $('.desk').innerHTML='<a href="./">Werke konnten nicht geladen werden. Zur Hauptansicht →</a>';
});
