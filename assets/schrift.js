(() => {
  const root=document.documentElement;
  const query=new URLSearchParams(location.search);
  const edition=root.dataset.edition||query.get('ansicht');
  if(!['p','q'].includes(edition))return;
  root.dataset.edition=edition;
  const palette=['karton','cafe','abendrot','tinte'];
  const selected=Math.max(0,palette.indexOf(query.get('farbe')));
  if(edition==='p')root.dataset.tone=selected;
  document.addEventListener('DOMContentLoaded',()=>{
    const menu=document.querySelector('.editions');
    if(menu){
      document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
      document.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
      });
    }
    const home=edition==='p'?'farbflug.html':'cafeglas.html';
    const swatches=document.querySelector('.swatches');
    const buttons=swatches?[...swatches.querySelectorAll('button')]:[];
    const links=[...document.querySelectorAll('a[href]')].filter(a=>
      !a.closest('.editions')&&/^(?:index|werk(?:e|-\d+)|datenschutz|impressum)\.html/.test(a.getAttribute('href')));
    const apply=i=>{
      if(edition==='p')root.dataset.tone=i;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      if(swatches)swatches.querySelector('span').textContent=buttons[i].title;
      for(const a of links){
        const url=new URL(a.href);
        if(url.pathname.endsWith('/index.html'))url.pathname=url.pathname.replace(/index\.html$/,home);
        if(!url.pathname.endsWith(home))url.searchParams.set('ansicht',edition);
        if(edition==='p'&&i)url.searchParams.set('farbe',palette[i]);
        else url.searchParams.delete('farbe');
        a.href=url.href;
      }
    };
    buttons.forEach((b,i)=>b.onclick=()=>{
      apply(i);
      if(location.protocol==='file:')return;
      const url=new URL(location.href);
      if(i)url.searchParams.set('farbe',palette[i]);
      else url.searchParams.delete('farbe');
      history.replaceState(null,'',url);
    });
    apply(selected);
  });
})();
