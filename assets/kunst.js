const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const dialog = $('dialog');
let sequence, position;
const mode=document.documentElement.className;
if(mode==='i') document.documentElement.classList.add('g');
$('.versions a[href="?ansicht='+mode+'"]').setAttribute('aria-current','page');
// Dieselben Beschriftungen, Dateien und Verlagslinks wie im Werkbestand von A–C.
async function start() {
  const response = await fetch('index.html');
  if (!response.ok) throw Error(response.status);
  const source = new DOMParser().parseFromString(await response.text(),'text/html');
  const inRoom=mode==='m'||mode==='n';
  const photo=url=>inRoom ? url.replace('/assets/works/','/galerie/works/') : url;
  const works = [...source.querySelectorAll('.hang')].map(h => {
    const [label,kind,meta] = [...h.querySelectorAll('.label > *')].map(el=>el.textContent);
    const date = label.match(/, \d+\.\d+\.(\d{4})$/);
    const img = h.querySelector('img');
    return {id:img.src.match(/werk-(\d+)/)[1], label, title:date ? label.slice(0,date.index) : label,
      year:h.dataset.year || date?.[1] || 'NA',kind,meta,cat:h.dataset.cat,alt:img.alt,
      src:photo(img.src),small:photo(img.src).replace('-1200','-800'),full:photo(h.querySelector('a').href)};
  });
  const find = id => works.find(w=>w.id===id);
  function show(step) {
    position = (position + step + sequence.length) % sequence.length;
    const w = sequence[position];
    $('dialog img').src = w.full;
    $('dialog img').alt = w.alt;
    $('dialog span').textContent = [w.label,w.kind,w.meta].join(' · ');
  }
  function view(id, list=works) {
    sequence = list;
    position = list.indexOf(find(id));
    show(0);
    dialog.showModal();
  }
  $('#prev').onclick = () => show(-1);
  $('#next').onclick = () => show(1);
  $('#close').onclick = () => dialog.close();
  dialog.onkeydown = e => {
    if(e.key==='ArrowRight') show(1);
    if(e.key==='ArrowLeft') show(-1);
  };
  let touch;
  dialog.ontouchstart=e=>touch=e.touches[0].clientX;
  dialog.ontouchend=e=>{
    const distance=e.changedTouches[0].clientX-touch;
    if(Math.abs(distance)>60) show(distance<0?1:-1);
  };
  const button=(w,group=works)=>{
    const btn=document.createElement('button');
    btn.className='picture';
    btn.innerHTML=`<img alt="${w.alt}" src="${w.src}"><span>${w.title}</span>`;
    btn.title=w.title;
    btn.onclick=()=>view(w.id,group);
    return btn;
  };
  const home=$('#start');
  const books=[...source.querySelectorAll('.book')];
  for(const book of books.reverse()){
    const a=book.querySelector('h3 a');
    const card=document.createElement('a');
    card.href=a.href;
    const binding=book.querySelector('.book3d');
    card.innerHTML=`<span class="book3d" style="${binding.getAttribute('style')}">${binding.innerHTML}</span><div><h3>${a.textContent}</h3><small>${book.querySelector('.book-meta').textContent}</small></div>`;
    $('.books').append(card);
  }
  for(const target of ['werke','verzeichnis']){
    const filters=document.createElement('div');
    filters.className='filter';
    $('#'+target+' .heading').append(filters);
    const refresh=cat=>{
      const group=works.filter(w=>cat==='alle'||w.cat===cat);
      for(const ctrl of filters.children) ctrl.setAttribute('aria-pressed',ctrl.dataset.cat===cat);
      if(target==='werke'){
        $('.gallery').replaceChildren(...group.map(w=>{
          const el=button(w,group);
          el.querySelector('img').loading='lazy';
          return el;
        }));
      } else {
        $('.records').replaceChildren(...group.map(w=>{
          const el=document.createElement('button');
          el.innerHTML=`<img loading="lazy" src="${w.small}" alt=""><strong>${w.title}</strong><span title="Entstehungsjahr">${w.year}</span><small>${w.kind} · ${w.meta}</small>`;
          el.onclick=()=>view(w.id,group);
          return el;
        }));
      }
    };
    for(const [key,value] of Object.entries({alle:'Alle',gemaelde:'Gemälde',collage:'Collagen'})){
      const ctrl=document.createElement('button');
      ctrl.dataset.cat=key;
      ctrl.textContent=value;
      ctrl.onclick=()=>{refresh(key);$('#'+target).scrollIntoView()};
      filters.append(ctrl);
    }
    refresh('alle');
  }

  if(inRoom){
    const {zimmer}=await import('./zimmer.js?v=2');
    zimmer({home,works,find,view,mode});
    $('.bio').prepend(button(find('15')));
  } else if(mode==='k'){
    const {umlauf}=await import('./umlauf.js');
    umlauf({home,button,find,$,all});
  } else if(mode==='e'){
    const rooms=[
      ['Blaues Café','Acryl auf Bütten',['17','18','19']],
      ['Papier und Karton','Collagen aus dem März 2026',['06','07','08']],
      ['Aufbruch und Der letzte Tag','Acrylfarbe und farbiger Karton auf Papier',['10','11']],
      ['Collagen auf Bütten','Juni 2026',['02','03','04','05']],
      ['Figuren','Acryl auf Bütten',['20','21','22']]
    ];
    home.innerHTML='<div class="wall"></div><div class="legend"><button aria-label="Vorige Werkgruppe">←</button><div aria-live="polite"></div><button aria-label="Nächste Werkgruppe">→</button></div>';
    let room=0;
    function hang(delta){
      room=(room+delta+rooms.length)%rooms.length;
      const [title,medium,ids]=rooms[room];
      const group=ids.map(find);
      $('.wall').replaceChildren(...group.map(w=>{
        const el=button(w,group);
        const img=source.querySelector('[src$="werk-'+w.id+'-1200.jpg"]');
        el.style.flex=img.width/img.height;
        return el;
      }));
      $('.legend div').innerHTML=`<h1>${title}</h1><small>${medium}</small>`;
    }
    $('.legend button').onclick=()=>hang(-1);
    $('.legend button:last-child').onclick=()=>hang(1);
    hang(0);
    $('.bio').prepend(button(find('15')));
  } else if(mode==='f'){
    home.innerHTML=`<h1>Jost <img src="${find('01').src}" alt=""> Merscher</h1>
      <a href="#werke" data-pick="gemaelde"><img src="${find('22').src}" alt=""> Gemälde</a>
      <a href="#werke" data-pick="collage">Collagen <img src="${find('05').src}" alt=""></a>
      <a href="#romane"><img src="${find('17').src}" alt=""> Romane</a>`;
    all('[data-pick]').forEach(a=>a.onclick=()=>$('#werke [data-cat="'+a.dataset.pick+'"]').click());
    $('.bio').append(button(find('01')));
  } else if(mode==='j'){
    home.innerHTML=`<div class="stage">
      <h1>Jost Merscher</h1>
      <div class="fan"></div>
      <a href="#werke" class="jump">Alle ${works.length} Werke <span aria-hidden="true">↓</span></a>
    </div>`;
    const group=['17','08','22','05','20','19'].map(find);
    const panels=group.map(w=>button(w,group));
    $('.fan').append(...panels);
    $('.bio').prepend(button(find('01')));
    const stage=$('.stage');
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    const ease=t=>t*t*(3-2*t);
    let frame;
    // Keep the measurements independent of the moving images and text.
    const chapters=all('main section:not(#start)');
    const nav=all('.menu a');
    const ink=document.createElementNS('http://www.w3.org/2000/svg','svg');
    ink.setAttribute('viewBox','0 0 1000 48');
    ink.setAttribute('preserveAspectRatio','none');
    ink.setAttribute('aria-hidden','true');
    ink.innerHTML='<path pathLength="1" d="M4 35 Q340 -4 984 15 Q1010 17 976 20 Q827 23 692 39"/>';
    $('.mail').append(ink);
    function chaptersAtScroll(){
      const vh=innerHeight;
      const end=document.documentElement.scrollHeight-vh-scrollY;
      const bar=$('header').offsetHeight;
      const changes=[];
      let active=-1;
      chapters.forEach((section,index)=>{
        const box=section.getBoundingClientRect();
        if(box.top<=bar+8 || end<=1) active=index;
        if(box.bottom<0 || box.top>vh) return;
        const progress=Math.min(1,Math.max(0,(vh-box.top)/Math.max(1,Math.min(box.height,end+vh-box.top))));
        const heading=section.querySelector('.heading');
        changes.push([heading,'--read',progress]);
        changes.push([heading,'--lift',ease(Math.min(1,Math.max(0,1-(vh-box.top)/(vh*.28))))]);
        // Filters rebuild the lists. Read only the current chapter's live items.
        const items=section.querySelectorAll('.gallery button,.records button,.books a,.bio button,.bio p,.mail');
        for(const item of items){
          const {top,bottom}=item.getBoundingClientRect();
          if(top>vh+100 || bottom<0) continue;
          const distance=section.id==='verzeichnis' ? .22 : .44;
          const remaining=Math.min(vh*distance,end+vh-top);
          const entered=(vh-top)/Math.max(1,remaining);
          changes.push([item,'--enter',ease(Math.min(1,Math.max(0,entered)))]);
        }
      });
      for(const [el,key,n] of changes){
        const value=n.toFixed(4);
        if(el.style.getPropertyValue(key)!==value) el.style.setProperty(key,value);
      }
      nav.forEach((link,i)=>{
        const state=i===active?'location':'false';
        if(link.getAttribute('aria-current')!==state) link.setAttribute('aria-current',state);
      });
    }
    const layout=new ResizeObserver(schedule);
    chapters.forEach(el=>layout.observe(el));
    new MutationObserver(schedule).observe($('.gallery'),{childList:true});
    new MutationObserver(schedule).observe($('.records'),{childList:true});
    function draw(){
      frame=0;
      const rect=home.getBoundingClientRect();
      chaptersAtScroll();
      if(rect.bottom<0) return;
      const width=stage.clientWidth, height=stage.clientHeight;
      const portrait=width<height;
      const cols=portrait?2:3, rows=6/cols;
      const clamp=x=>Math.max(0,Math.min(1,x));
      const p=still.matches?1:clamp((parseFloat(getComputedStyle(stage).top)-rect.top)/Math.max(1,rect.height-height));
      const open=ease(clamp(p/.88));
      const spread=Math.sin(Math.PI*open);
      const cell=Math.min(width*.91/cols,(height*.74/rows)*.82);
      const size=Math.min(width*(portrait ? .34 : .215),height*.316);
      const mix=(a,b)=>a+(b-a)*open;
      const title=$('.stage h1');
      title.style.transform=`translateY(${mix(height*(portrait ? .22 : .18),height*.075)}px) translateY(-50%) scale(${mix(1,portrait ? .46 : .36)})`;
      panels.forEach((panel,i)=>{
        const d=i-2.5;
        const x=mix(d*width*(portrait ? .103 : .125), (i%cols-(cols-1)/2)*cell*1.05)+spread*d*width*.019;
        const y=mix(height*(.525+d*d*.014),height*.51+(Math.floor(i/cols)-(rows-1)/2)*cell/.82);
        const angle=d*(portrait?10:8)*(1-open);
        panel.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}deg) scale(${mix(size,cell*.86)/200})`;
      });
    }
    function schedule(){if(!frame) frame=requestAnimationFrame(draw)}
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    still.addEventListener('change',schedule);
    draw();
  } else if(mode==='h'){
    home.innerHTML=`<h1>Jost <i>Merscher</i></h1>
      <div class="strip"></div>
      <div class="sequence">
        <button aria-label="Vorige Bildfolge">←</button>
        <span aria-live="polite"></span>
        <button aria-label="Nächste Bildfolge">→</button>
      </div>`;
    const sets=[
      ['17','07','22','05','18','01','19'],
      ['02','03','13','20','06','10','04','08'],
      ['09','14','11','21','12','15','16','23']
    ];
    let current=0;
    function change(step){
      current=(current+step+sets.length)%sets.length;
      const group=sets[current].map(find);
      $('.strip').replaceChildren(...group.map(w=>{
        const el=button(w,group);
        el.querySelector('img').src=w.small;
        return el;
      }));
      $('.sequence span').textContent='0'+(current+1)+' / 0'+sets.length;
    }
    $('.sequence button').onclick=()=>change(-1);
    $('.sequence button:last-child').onclick=()=>change(1);
    change(0);
    $('.bio').prepend(button(find('01')));
  } else {
    home.innerHTML='<h1>Jost<br><i>Merscher</i></h1>';
    ['01','22','05','18','16','20','07','13','19','21'].map(find).forEach(w=>home.append(button(w)));
    $('.bio').prepend(button(find('06')),button(find('08')));
  }
  function navigate(){
    const active=all('section').find(el=>'#'+el.id===location.hash)||home;
    if(mode==='g'||mode==='i'){
      all('section').forEach(el=>el.hidden=el!==active);
      scrollTo(0,0);
    }else if(location.hash) active.scrollIntoView();
    if(mode==='j'||mode==='k') return;
    all('.menu a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+active.id?'page':'false'));
  }
  addEventListener('hashchange',navigate);
  navigate();
}
start().catch(e=>{
  console.error(e);
  $('main').innerHTML='<p>Die Werke konnten nicht geladen werden. <a href="./">Zur Originalseite</a></p>';
});
