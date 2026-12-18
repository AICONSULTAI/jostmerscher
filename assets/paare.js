const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const dialog = $('dialog');
let sequence, position;
const pair = ['22','09'];
let side = 1;

function route() {
  const section = all('section').find(el => '#' + el.id === location.hash) || $('#werke');
  all('section').forEach(el => el.hidden = el !== section);
  all('.menu a').forEach(a => a.setAttribute('aria-current',a.hash === '#' + section.id ? 'page' : 'false'));
  document.title = 'Jost Merscher · ' + $('.menu [aria-current=page]').textContent;
  scrollTo(0,0);
}
addEventListener('hashchange', route);
route();

// Dieselben Beschriftungen, Dateien und Verlagslinks wie im Werkbestand von A–C.
async function start() {
  const response = await fetch('index.html');
  if (!response.ok) throw Error(response.status);
  const source = new DOMParser().parseFromString(await response.text(),'text/html');
  const works = [...source.querySelectorAll('.hang')].map(h => {
    const [label,kind,meta] = [...h.querySelectorAll('.label > *')].map(el=>el.textContent);
    const date = label.match(/, \d+\.\d+\.(\d{4})$/);
    const img = h.querySelector('img');
    return {id:img.src.match(/werk-(\d+)/)[1], label, title:date ? label.slice(0,date.index) : label,
      year:h.dataset.year || date?.[1] || 'NA',kind,meta,cat:h.dataset.cat,alt:img.alt,
      src:img.src,small:img.src.replace('-1200','-800'),full:h.querySelector('a').href};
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
  $('#shelf').onclick = () => view('15');
  function choose(i) {
    side=i;
    all('[data-side]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
    all('.cuts button').forEach(el=>{
      el.setAttribute('aria-pressed',el.dataset.id===pair[i]);
      el.disabled = el.dataset.id===pair[1-i];
    });
  }
  function render() {
    $('.pair').innerHTML = pair.map(id=>{
      const w=find(id);
      return `<button data-id="${id}"><img src="${w.src}" alt="${w.alt}"><span>${w.title}</span><small>${w.kind} · ${w.year}</small></button>`;
    }).join('');
    all('.pair button').forEach(el=>el.onclick=()=>view(el.dataset.id,pair.map(find)));
    choose(side);
  }
  function place(id,i) {
    if(pair[1-i]===id) pair.reverse();
    else pair[i]=id;
    side=i;
    render();
  }
  $('.swap').onclick = ()=>{ pair.reverse(); render(); };
  all('[data-side]').forEach((el,i)=>el.onclick=()=>choose(i));
  for (const w of works) {
    const cut=document.createElement('button');
    cut.dataset.id=w.id;
    cut.title=w.title;
    cut.innerHTML=`<img src="${w.small}" alt="${w.title}">`;
    cut.onclick=()=>place(w.id,side);
    $('.cuts').append(cut);
  }
  render();
  function filter(cat) {
    const group=works.filter(w=>cat==='alle'||w.cat===cat);
    $('#list').innerHTML=group.map(w=>`<div class="entry" data-id="${w.id}">
      <button class="record"><img loading="lazy" src="${w.small}" alt="">
      <span>${w.title}</span><time title="Entstehungsjahr">${w.year}</time>
      <small>${w.kind} · ${w.meta}</small></button>
      <div><button aria-label="${w.title} links zeigen">Links</button><button aria-label="${w.title} rechts zeigen">Rechts</button></div></div>`).join('');
    all('.entry').forEach(el=>{
      el.querySelector('.record').onclick=()=>view(el.dataset.id,group);
      el.querySelectorAll('div button').forEach((btn,i)=>btn.onclick=()=>{
        place(el.dataset.id,i);
        location.hash='werke';
      });
    });
    all('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.cat===cat));
  }
  all('[data-cat]').forEach(btn=>btn.onclick=()=>filter(btn.dataset.cat));
  filter('alle');
  const books=[...source.querySelectorAll('.book')].reverse();
  function read(book) {
    const link=book.querySelector('h3 a');
    $('#book').innerHTML=`<img src="${book.querySelector('img').src}" alt="Umschlag von ${link.textContent}">
      <div><h3>${link.textContent}</h3><p>${book.querySelector('.book-meta').textContent}</p>
      <a href="${link.href}">Zur Ganymed Edition ↗</a></div>`;
    if (link.href.includes('vulkane')) {
      $('#book').insertAdjacentHTML('beforeend',`<button id="motif"><img src="${find('17').small}" alt="">Zum Vergleich<br>Blaues Café 1</button>`);
      $('#motif').onclick=()=>view('17');
    }
    all('#titles button').forEach((el,i)=>el.setAttribute('aria-pressed',books[i]===book));
  }
  books.forEach(book=>{
    const button=document.createElement('button');
    button.textContent=book.querySelector('.book-meta').textContent.slice(0,4);
    button.title=book.querySelector('h3').textContent;
    button.onclick=()=>read(book);
    $('#titles').append(button);
  });
  read(books[0]);
}
start().catch(e=>{
  console.error(e);
  $('main').innerHTML='<p>Die Werke konnten nicht geladen werden. <a href="./">Zur Originalseite</a></p>';
});
$('#copy').onclick=async function(){
  try { await navigator.clipboard.writeText($('.mail').href.slice(7)); this.textContent='Adresse kopiert'; }
  catch { this.textContent='Zum Kopieren die Adresse markieren'; }
};
