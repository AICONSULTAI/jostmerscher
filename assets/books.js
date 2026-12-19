// A–C render the books directly. D replaces a single book on title change.
(() => {
  const shelf=document.querySelector('#romane .books, #book');
  if(!shelf || !window.IntersectionObserver) return;
  const timers=new WeakMap();
  function stop(book){
    clearTimeout(timers.get(book));
    book.classList.remove('book-hint');
  }
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const book=entry.target;
      stop(book);
      if(entry.intersectionRatio<.38 || !book.isConnected) continue;
      const link=book.closest('a');
      if(link.matches(':hover,:focus-visible')) continue;
      const index=[...shelf.querySelectorAll('.book3d')].indexOf(book);
      timers.set(book,setTimeout(()=>{
        book.classList.add('book-hint');
        timers.set(book,setTimeout(()=>stop(book),1250));
      },180+index*145));
    }
  },{threshold:.38});
  function observe(book){
    visible.observe(book);
    const link=book.closest('a');
    link.addEventListener('pointerenter',()=>stop(book));
    link.addEventListener('focus',()=>stop(book));
  }
  shelf.querySelectorAll('.book3d').forEach(observe);
  new MutationObserver(records=>{
    for(const record of records){
      for(const node of record.removedNodes){
        if(node.matches?.('.book3d')){
          stop(node);
          visible.unobserve(node);
        }
      }
      for(const node of record.addedNodes){
        if(node.matches?.('.book3d')) observe(node);
        else node.querySelectorAll?.('.book3d').forEach(observe);
      }
    }
  }).observe(shelf,{childList:true});
})();
