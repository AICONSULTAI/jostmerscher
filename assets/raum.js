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
  const [page,manifest,formats] = await Promise.all(['original.html','assets/raeume/index.json','assets/raumteile/formate.json'].map(url=>fetch(url)));
  if(!page.ok || !manifest.ok || !formats.ok) throw Error('Werkdaten fehlen');
  const rooms = await manifest.json();
  const sizes = await formats.json();
  const backgrounds = ['Ledersofa','Altbau','Palisander','Travertin','Gartenhaus','Schreibtisch','Lesezimmer','Betonhalle','Blaues Sideboard'];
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
    // Fit the unaltered artwork independently of the full-bleed room.
    const W=wall.clientWidth,H=wall.clientHeight;
    const top=$('header').offsetHeight+Math.max(14,.03*H);
    const bottom=H-$('.desk').offsetHeight-12;
    const [fw,fh]=sizes[works[pos].id];
    const roomHeight=Math.max(H,Math.min(W*941/1672,H*1.1));
    const roomWidth=Math.max(W,roomHeight*1672/941);
    const dy=(H-roomHeight)*.72;
    rooms[works[pos].id].forEach(([name,x,y,,h],i)=>{
      const layer=layers[i].parentElement;
      // On phones retain a furnishing at the edge, with the work centred above it.
      const anchors={Lesezimmer:390,Altbau:1270,Gartenhaus:1150,Betonhalle:410};
      const focus=W<H && anchors[name] ? anchors[name] : x;
      const dx=Math.min(0,Math.max(W-roomWidth,W/2-focus*roomWidth/1672));
      layer.style.backgroundSize=roomWidth+'px '+roomHeight+'px';
      layer.style.backgroundPosition=dx+'px '+dy+'px';
      const portrait=W<H && anchors[name];
      const left=portrait && name==='Lesezimmer'?Math.max(.06*W,dx+300*roomWidth/1672):.06*W;
      const right=portrait && name==='Gartenhaus'?Math.min(.94*W,dx+1410*roomWidth/1672):.94*W;
      const center=W<H?(left+right)/2:dx+x*roomWidth/1672;
      const edge=portrait ? (name==='Lesezimmer'?520:635) : 744;
      const limit=Math.min(bottom,dy+(name==='Ledersofa'?552:edge)*roomHeight/941);
      const scale=Math.min(h*roomHeight/941/fh,(right-left)/fw,Math.max(1,limit-top)/fh);
      const target=W<H?(top+limit)/2:dy+y*roomHeight/941;
      const mid=Math.min(limit-fh*scale/2,Math.max(top+fh*scale/2,target));
      // Each transparent frame includes 64 source pixels of shadow on every edge.
      Object.assign(layers[i].style,{width:(fw+128)*scale+'px',height:(fh+128)*scale+'px',
        left:center+'px',top:mid+'px'});
    });
    stage.style.setProperty('--head',$('header').offsetHeight+'px');
    stage.style.setProperty('--foot',$('.desk').offsetHeight+'px');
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
      img.src='assets/raumteile/werk-'+work.id+'.webp';
      img.alt=work.title+' · '+room;
      tabs[i].style.backgroundImage='url("'+image(work.id,i)+'")';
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
    const scenes=layers.slice(0,3).map((img,i)=>{
      const layer=document.createElement('div');
      layer.style.backgroundImage='url(assets/raumteile/'+backgrounds.indexOf(rooms[work.id][i][0])+'.webp)';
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
    img.src=original?works[pos].full:image(works[pos].id,active);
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
  const observer=new ResizeObserver(()=>{fit();schedule()});
  [wall,$('header'),$('.desk')].forEach(el=>observer.observe(el));
  window.addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener('change',schedule);
  if(location.hash && document.getElementById(location.hash.slice(1))) document.getElementById(location.hash.slice(1)).scrollIntoView();
}
setup().catch(error=>{
  console.error(error);
  $('.desk').innerHTML='<a href="./">Werke konnten nicht geladen werden. Zur Startseite →</a>';
});
