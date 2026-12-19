import {leafShadows} from "./laubblick.js";

// Keep the print and its light in each room image's pixel coordinates.
const rooms = {
  m:{width:1586, height:992, center:796, sofaTop:755, sofaWidth:556, wideGap:132},
  n:{width:1586, height:992, center:793, sofaTop:731, sofaWidth:490, wideGap:55}
};
const estimatedWidth = {'15':79,'16':88,'17':83,'18':195,'19':85,'20':88,'21':84,'22':86,'23':205};
// Trim the surrounding wall or bookshelf only in this view. The viewer keeps the whole photo.
const edges = {
  '01':[0,.09,0,.08],
  '02':[.12,.09,.12,.11], '03':[.065,.07,.13,.10], '04':[.12,.06,.07,.08],
  '05':[.09,.07,.08,.06], '06':[.14,0,.13,0], '07':[0,.02,0,.07], '08':[.09,0,.16,0],
  '09':[.135,.02,.12,.03], '10':[.17,.045,.16,.055], '11':[.18,.065,.17,.065],
  '13':[.16,0,.15,0], '15':[.18,.016,.16,.03], '16':[0,.10,0,.10]
};
function mount(work,photo,room) {
  const pxPerCm = room.sofaWidth / 250;
  const size=work.meta.match(/([\d,]+) x ([\d,]+) cm/);
  const number=s=>Number(s.replace(',','.'));
  const [left,top,right,bottom]=edges[work.id]||[0,0,0,0];
  const x=1-left-right, y=1-top-bottom;
  const ratio=photo.naturalWidth*x/(photo.naturalHeight*y);
  // Match the catalogue's long edge without stretching the image to the measured ratio.
  const width=pxPerCm*(size ? Math.max(number(size[2]),number(size[1]))*Math.min(1,ratio) : estimatedWidth[work.id]);
  const height=width/ratio;
  return {width,height,left,top,x,y};
}

export function zimmer({home,works,find,view,mode}){
  const room=rooms[mode];
  home.style.setProperty('--center',room.center+'px');
  const $=s=>document.querySelector(s);
  const sequence=[find('18'),...works.filter(w=>w.id!=='18')];
  home.style.setProperty('--steps',sequence.length-1);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
  home.innerHTML=`
    <div class="salon">
      <div class="room"><canvas class="leaves" width="420" height="450" aria-hidden="true"></canvas>
        <button class="canvas" aria-label="Werk vergrößern"></button>
      </div>
      <div class="room-info">
        <div class="placard" aria-live="polite" aria-atomic="true"><h1></h1><p></p></div>
        <button class="down">Scrollen ${arrow}</button>
        <div class="browse">
          <span class="counter"></span>
          <button aria-label="Vorheriges Werk">${arrow}</button>
          <button aria-label="Nächstes Werk">${arrow}</button>
        </div>
      </div>
    </div>`;
  const stage=$('.salon'), wall=$('.room'), canvas=$('.canvas');
  const header=$('header'),versions=$('.versions');
  leafShadows($(".leaves"),stage,reduce);
  const toggle=document.createElement('button');
  toggle.className='room-switch';
  toggle.innerHTML='Ansicht '+mode.toUpperCase()+' <span aria-hidden="true">⌄</span>';
  toggle.setAttribute('aria-expanded','false');
  header.insertBefore(toggle,versions);
  versions.hidden=true;
  function switchMenu(open){
    versions.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.onclick=()=>switchMenu(versions.hidden);
  document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&!versions.contains(e.target)) switchMenu(false)});
  header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget)) switchMenu(false)});

  let current=-1, step, last, active, requested, target=-1;
  function frame(){
    if(!active)return;
    const {width,height}=stage.getBoundingClientRect();
    const top=Math.max(header.offsetHeight+12,height*.142);
    const gap=active.width>510?room.wideGap:55;
    const bottom=room.height-room.sofaTop+gap;
    // Pull back for tall works. The camera stops at the edges of the photograph.
    const coverWidth=2*Math.min(room.center,room.width-room.center);
    const cover=Math.max(Math.min(width,height*2.35)/coverWidth,height/room.height);
    const scale=Math.max(cover,Math.min(height/606,width/530,(height-top)/(bottom+active.height),width*.84/active.width));
    const maxHeight=Math.max(1,(height-top)/scale-bottom);
    const fit=Math.min(1,maxHeight/active.height,(width*.87/scale)/active.width);
    const w=active.width*fit,h=active.height*fit;
    const center=Math.min(room.height-height*(width < height ? .55 : .635)/scale,room.sofaTop-gap-h/2);
    const y=Math.max(room.height-(height-top)/scale,center-h/2);
    const oldScale=wall.getBoundingClientRect().width/room.width;
    wall.style.transform='translateX(-'+room.center+'px) scale('+scale+')';
    canvas.style.cssText=`width:${w}px;height:${h}px;left:${room.center-w/2}px;top:${y}px;--light-x:${w/2-room.center}px;--light-y:${-y}px`;
    // Keep an incoming tall piece below the navigation while the camera pulls back.
    canvas.getAnimations().forEach(animation=>animation.cancel());
    if(!reduce.matches && oldScale>scale && stage.classList.contains('ready')){
      canvas.style.transformOrigin='center '+(room.height-y)+'px';
      canvas.animate([{transform:'scale('+scale/oldScale+')'},{transform:'scale(1)'}],
        {duration:860,easing:'cubic-bezier(.22,.65,.24,1)'});
    }
  }

  function show(index){
    current=index;
    const w=sequence[index];
    const image=new Image();
    image.alt=w.alt;
    image.src=w.src;
    requested=image;
    image.onload=()=>{
      if(requested!==image)return;
      active=mount(w,image,room);
      frame();
      image.style.cssText=`width:${100/active.x}%;height:${100/active.y}%;left:${-100*active.left/active.x}%;top:${-100*active.top/active.y}%`;
      const print=document.createElement('span');
      print.className='print';
      print.append(image);
      canvas.replaceChildren(print);
      canvas.setAttribute('aria-label',w.title+' vergrößern');
      canvas.onclick=()=>view(w.id,sequence);
      $('.placard h1').textContent=w.title;
      $('.placard p').textContent=[w.kind,w.meta==='Angaben folgen'?'':w.meta.replace(' x ',' × ')].filter(Boolean).join(' · ');
      $('.counter').innerHTML=String(index+1).padStart(2,'0')+' <i></i> '+sequence.length;
      if(!reduce.matches){
        canvas.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'});
        $('.placard').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:380});
      }
      stage.classList.add('ready');
    };
  }
  function scroll(){
    const pos=-home.getBoundingClientRect().top;
    const index=Math.max(0,Math.min(sequence.length-1,Math.round(pos/step)));
    if(index!==current)show(index);
    header.classList.toggle('paper',pos>=last+stage.clientHeight-header.offsetHeight-2);
    if(Math.abs(pos-target*step)<1)target=-1;
  }
  function resize(){
    last=home.offsetHeight-stage.clientHeight;
    step=last/(sequence.length-1);
    scroll();
    frame();
  }
  function move(delta){
    const from=target<0?current:target;
    target=(from+delta+sequence.length)%sequence.length;
    const adjacent=Math.abs(target-from)===1;
    window.scrollBy({top:home.getBoundingClientRect().top+target*step,behavior:reduce.matches||!adjacent?'instant':'smooth'});
  }
  $('.browse button').onclick=()=>move(-1);
  $('.browse button:last-child').onclick=()=>move(1);
  $('.down').onclick=()=>current===sequence.length-1?$('#werke').scrollIntoView():move(1);
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!versions.hidden){switchMenu(false);toggle.focus();return}
    if($('dialog').open||e.altKey||e.metaKey||e.ctrlKey||!versions.hidden)return;
    if(home.getBoundingClientRect().bottom<stage.clientHeight*.9)return;
    if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
      const delta=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
      if(e.key==='ArrowDown'&&current===sequence.length-1)return;
      e.preventDefault();
      move(delta);
    }
  });
  for(const name of ['touchstart','wheel'])addEventListener(name,()=>target=-1,{passive:true});
  addEventListener('scroll',scroll,{passive:true});
  new ResizeObserver(resize).observe(stage);
  resize();
}
