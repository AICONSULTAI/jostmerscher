(() => {
  const $=selector=>document.querySelector(selector);
  const all=selector=>[...document.querySelectorAll(selector)];
  const wrap=(i,n)=>(i+n)%n;
  function gestures(element,move){
    let start;
    element.addEventListener('touchstart',e=>{
      start=e.touches.length===1?e.touches[0]:null;
    },{passive:true});
    element.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY))move(dx<0?1:-1);
    });
  }
  function arrows(move){
    document.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      if(['ArrowRight','ArrowLeft'].includes(e.key))move(e.key==='ArrowRight'?1:-1);
    });
  }
  if($('.selection')){
    const slides=all('.slide');
    let index=0;
    const move=step=>{
      index=wrap(index+step,slides.length);
      slides.forEach((s,i)=>s.hidden=i!==index);
    };
    $('.next').onclick=()=>move(1);
    $('.prev').onclick=()=>move(-1);
    gestures($('.slides'),move);
    arrows(step=>{if($('.selection').getBoundingClientRect().bottom>0)move(step)});
  }
  if($('.grid')){
    const items=all('.grid a'),links=all('.filters a'),buttons=all('.layout button');
    function filter(){
      const key=links.find(a=>a.hash===location.hash)||links[0];
      links.forEach(a=>a===key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
      items.forEach(item=>item.hidden=key!==links[0]&&item.dataset.group!==key.hash.slice(1));
      $('#total').textContent=items.filter(a=>!a.hidden).length;
    }
    function layout(list){
      $('.grid').classList.toggle('list',list);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(list))));
    }
    buttons.forEach((b,i)=>b.onclick=()=>layout(i===1));
    addEventListener('hashchange',filter);
    filter();
  }
  if($('.exhibit')){
    const views=all('.view'),buttons=all('.views button'),dialog=$('dialog'),focus=$('.focus');
    const anchors=['','#detail','#weisser-raum','#warmer-raum'];
    let current=0;
    function enlarge(){
      const source=views[current],content=source.firstElementChild.cloneNode(true);
      if(content.matches('img')){
        content.removeAttribute('srcset');
        content.src=source.href;
      }
      focus.classList.remove('zoom');
      focus.setAttribute('aria-label',current===0?'Gesamtansicht, mit Eingabetaste zoomen':source.dataset.label);
      focus.replaceChildren(content);
      $('.tools span').textContent=source.dataset.label;
      if(!dialog.open)dialog.showModal();
    }
    function show(i,update=true){
      current=wrap(i,views.length);
      if(update && location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search+anchors[current]);
      views.forEach((v,j)=>v.hidden=j!==current);
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)));
      $('.scale').hidden=current<2;
      if(dialog.open)enlarge();
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));
    views.forEach(v=>v.onclick=e=>{e.preventDefault();enlarge()});
    $('.close').onclick=()=>dialog.close();
    dialog.onclose=()=>{
      focus.classList.remove('zoom');
      focus.replaceChildren();
      views[current].focus({preventScroll:true});
    };
    $('.tools button').onclick=()=>show(current-1);
    $('.tools button:last-child').onclick=()=>show(current+1);
    function zoom(clientX,clientY){
      if(current!==0)return;
      const img=focus.firstElementChild;
      const box=img.getBoundingClientRect();
      const factor=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
      const x=.5+(clientX-box.left-box.width/2)/(img.naturalWidth*factor);
      const y=.5+(clientY-box.top-box.height/2)/(img.naturalHeight*factor);
      if(focus.classList.toggle('zoom')){
        focus.scrollLeft=img.clientWidth*x-focus.clientWidth/2;
        focus.scrollTop=img.clientHeight*y-focus.clientHeight/2;
      }
    }
    focus.onclick=e=>zoom(e.clientX,e.clientY);
    focus.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){
        e.preventDefault();
        zoom(focus.clientWidth/2,focus.clientHeight/2);
      }
    };
    gestures($('.images'),d=>show(current+d));
    gestures(focus,d=>{if(!focus.classList.contains('zoom'))show(current+d)});
    arrows(d=>{if(!dialog.open||!focus.classList.contains('zoom'))show(current+d)});
    function readAnchor(){show(Math.max(0,anchors.indexOf(location.hash)),false)}
    addEventListener('hashchange',readAnchor);
    readAnchor();
  }
})();
