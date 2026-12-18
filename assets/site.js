/* Jost Merscher – Version 2.1 (nach Gespräch mit Jost, 29.11.2026): Werkarten als Filter, Wand unter dem Kopf, Romane */
(() => {
  const root = document.documentElement;
  const folded = root.classList.contains("leporello");
  const catalog = root.classList.contains('katalog');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const GLIDE = 'cubic-bezier(.76, 0, .24, 1)';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const header = $('.site-header');
  const wall = $('#werke');
  const track = $('#track');
  const hangs = $$('.hang', track);
  /* Ansicht B. Die Katalogseiten verwenden dieselben Werkdaten wie die Wand. */
  if (catalog) {
    $('meta[name="theme-color"]')?.setAttribute('content', folded ? '#ffffff' : '#faf9f5');
    $('.ansicht a').removeAttribute('aria-current');
    $$('.ansicht a')[folded ? 2 : 1].setAttribute('aria-current', 'page');
    $('.brand').innerHTML = '<span>Jost Merscher</span>';
    $('.brand').insertAdjacentHTML('afterbegin', `
      <svg class="zeichen" viewBox="0 0 70 48" aria-hidden="true">
        <path fill="#d53c20" d="M1 7 6 1C14 2 22 9 30 10L36 16Q25 23 19 34C22 23 13 10 1 7Z"/>
        <path fill="#191917" d="M25 25C40 6 56 10 69 27C54 18 42 27 25 25Z"/>
        <path fill="#edaa13" d="M6 38Q21 39 33 28Q41 30 54 28L35 40Q28 39 10 47Z"/>
      </svg>`);
    const cover = $('#top');
    cover.className = 'catalog-cover';
    $('.opening-in', cover).hidden = true;
    cover.insertAdjacentHTML('beforeend', `
      <div class="cover-title">
        <h1>Jost <i>Merscher</i></h1>
      </div>
      <div class="fragments" role="group" aria-label="Werkdetails"></div>
      <div class="cover-controls">
        <div class="turn">
          <button type="button" aria-label="Vorherige Auswahl">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12H2m8-8-8 8 8 8"/></svg>
          </button>
          <button type="button" aria-label="Nächste Auswahl">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-8-8 8 8-8 8"/></svg>
          </button>
          <span aria-live="polite" aria-atomic="true"></span>
        </div>
        <a href="#werke"><span class="long-label">Zu den Werken</span><span class="short-label">Werke</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v21m-8-8 8 8 8-8"/></svg></a>
      </div>`);
    if (folded) {
      const strip = $('.fragments', cover);
      strip.className = 'fold-strip';
      strip.setAttribute('aria-label', 'Leporello');
      const toggle = document.createElement('button');
      toggle.className = 'unfold';
      toggle.textContent = 'Auffalten';
      toggle.addEventListener('click', () => {
        const flat = strip.classList.toggle('flat');
        toggle.textContent = flat ? 'Falten' : 'Auffalten';
      });
      $('.turn', cover).after(toggle);
    }
    $('.wall-head').insertAdjacentHTML('afterbegin', '<h2>Werke</h2>');
    $('.wall-head').insertAdjacentHTML('beforeend', `
      <div class="density" role="group" aria-label="Anordnung der Werke">
        <button type="button" aria-label="Galerie" title="Galerie" aria-pressed="true">
          <svg viewBox="0 0 20 18" aria-hidden="true"><path d="M0 1h8v16H0zM11 1h9v16h-9z"/></svg>
        </button>
        <button type="button" aria-label="Kompakte Übersicht" title="Kompakte Übersicht" aria-pressed="false">
          <svg viewBox="0 0 20 18" aria-hidden="true"><path d="M0 0h5v5H0zM7.5 0h5v5h-5zM15 0h5v5h-5zM0 6.5h5v5H0zM7.5 6.5h5v5h-5zM15 6.5h5v5h-5zM0 13h5v5H0zM7.5 13h5v5h-5zM15 13h5v5h-5z"/></svg>
        </button>
      </div>`);
    const views = $$('.density button');
    views.forEach((button, i) => button.addEventListener('click', () => {
      views.forEach(v => v.setAttribute('aria-pressed', String(v === button)));
      track.classList.toggle('compact', i === 1);
      catalogStart(wall);
    }));

    $$('.wall-filter button, .index-filter button').forEach(button => {
      const cat = button.dataset.wf || button.dataset.filter;
      const total = hangs.filter(h => cat === 'alle' || h.dataset.cat === cat).length;
      button.hidden = !total;
      button.setAttribute('aria-label', button.textContent + ' (' + total + ')');
      button.insertAdjacentHTML('beforeend', `<sup>${total}</sup>`);
    });
    hangs.forEach(hang => {
      const img = $('img', hang);
      const wide = +img.getAttribute('width') > 1.8 * img.getAttribute('height');
      hang.classList.toggle('wide', wide);
      img.sizes = wide ? '(max-width: 720px) 91vw, 51vw' : '(max-width: 720px) 44vw, 25vw';
      img.loading = 'lazy';
      $('.art', hang).removeAttribute('data-cursor');
      $('.label', hang).addEventListener('click', () => $('.art', hang).click());
    });
    $$('.section-head, .wall-head').forEach(head => head.classList.add('chapter'));
    $$('.person h2, .contact h2').forEach(h => {
      const head = document.createElement('div');
      head.className = 'chapter';
      h.before(head);
      head.append(h);
    });
    $$('.chapter h2').forEach(h => h.removeAttribute('data-rise'));
    $('.library .chapter').append($('.section-note'));
    $('.mail').removeAttribute('data-roll');
    const arrow = '<svg class="diagonal" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 21 21 3M5 3h16v16"/></svg>';
    $$('.section-note a, .book-info a, .mail').forEach(a => a.insertAdjacentHTML('beforeend', arrow));
    $('.site-footer .wrap').insertAdjacentHTML('beforeend', '<a href="#top">Nach oben ↑</a>');
  }
  function catalogStart(section) {
    // Bei kürzeren Filterergebnissen den ersten Treffer unter dem Titel zeigen.
    const top = section.getBoundingClientRect().top + scrollY - header.offsetHeight;
    scrollTo({top, behavior: 'instant'});
  }
  const arts = hangs.map(h => $('.art', h));
  const stage = $('.wall-stage');
  const meterNow = $('#meter-now'), meterFill = $('#meter-fill'), meterAll = $('#meter-all');
  const isOnWall = () => { const r = wall.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  const settle = els => els.forEach(el => el.getAnimations().forEach(a => a.cancel()));
  const shown = () => hangs.map((h, i) => i).filter(i => !hangs[i].hidden);

  /* ---------- Wand: horizontal auf breiten Schirmen ---------- */
  let isH = false, dist = 0, wallTop = 0, wallH = 0, cur = 0, offs = [];
  const measure = () => {
    isH = !catalog && innerWidth >= 900 && innerHeight >= 560 && !reduce;
    root.classList.toggle('is-h', isH);
    const vis = shown();
    hangs.forEach((h, i) => h.classList.toggle('is-first', i === vis[0]));
    meterAll.textContent = String(vis.length).padStart(2, '0');
    if (!isH) { track.style.transform = ''; wall.style.removeProperty('--wall-h'); return; }
    wall.style.setProperty('--avail', Math.round(stage.clientHeight * .84) + 'px');
    const last = track.lastElementChild;
    const w = last.offsetLeft + last.offsetWidth;
    dist = Math.max(0, w - innerWidth);
    wall.style.setProperty('--wall-h', (dist + innerHeight) + 'px');
    wallTop = wall.getBoundingClientRect().top + scrollY;
    wallH = dist + innerHeight;
    offs = hangs.map(h => ({ left: h.offsetLeft, width: h.offsetWidth }));
  };
  const wallTarget = () => clamp((scrollY - wallTop) / Math.max(1, wallH - innerHeight)) * dist;

  /* Tastatur: ein fokussiertes Werk an der Wand sofort in die Mitte holen */
  const standAt = i => {
    if (!isH || !dist) return;
    const x = clamp(offs[i].left + offs[i].width / 2 - innerWidth / 2, 0, dist);
    scrollTo({ top: wallTop + (x / dist) * (wallH - innerHeight), behavior: 'instant' });
    cur = x;
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
    hangs[i].style.setProperty('--in', 1); hangs[i].style.setProperty('--label', 1);
  };
  hangs.forEach((h, i) => h.addEventListener('focusin', () => standAt(i)));

  /* ---------- Raeume, Kopf, Navigation ---------- */
  const theme = $('meta[name="theme-color"]');
  const roomColor = { wand: '#f5f5f3', bibliothek: '#e4e3de', abend: '#141413' };
  const navLinks = $$('.nav a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const room = e.target.dataset.room;
      if (room && root.dataset.room !== room) { root.dataset.room = room; theme && theme.setAttribute('content', roomColor[room]); }
      if (e.target.id) navLinks.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  if (!catalog) $$('[data-room]', document.body).forEach(s => io.observe(s));
  else {
    let active;
    const coverTitle = $('.cover-title');
    const sections = navLinks.map(a => $(a.hash));
    const markSection = () => {
      const y = header.offsetHeight + 4;
      header.classList.toggle('on-cover', coverTitle.getBoundingClientRect().bottom > y);
      const current = sections.filter(s => s.getBoundingClientRect().top <= y).pop() || null;
      if (current === active) return;
      active = current;
      navLinks.forEach(a => a.setAttribute('aria-current', String(!!current && a.hash === '#' + current.id)));
    };
    addEventListener('scroll', markSection, {passive: true});
    addEventListener('resize', markSection);
    markSection();
  }

  /* Spruenge: weich anfahren; der Hinweis auf der Wand geht ein Stueck an ihr entlang */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#inhalt') return;
    let top;
    if (id === '#top') top = 0;
    else { const el = id.length > 1 && $(id); if (!el) return; top = el.getBoundingClientRect().top + scrollY; }
    if (catalog) top -= header.offsetHeight;
    e.preventDefault();
    const longJump = catalog && Math.abs(top - scrollY) > innerHeight * 3;
    scrollTo({ top, behavior: reduce || longJump ? 'instant' : 'smooth' });
    history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
  }));

  /* ---------- Ueberschriften: Woerter steigen aus ihrer Zeile ---------- */
  $$('h2[data-rise]').forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w-mask"><span class="w-in" style="--i:${i}">${w}</span></span>`).join(' ');
  });
  const once = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); once.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: .15 });
  $$('h2[data-rise], .books').forEach(el => once.observe(el));
  hangs.forEach(h => once.observe(h));

  const words = [], statement = null;

  /* ---------- E-Mail: Buchstaben rollen ins Kursive ---------- */
  $$('[data-roll]').forEach(a => {
    const t = a.textContent.trim();
    a.setAttribute('aria-label', t);
    a.innerHTML = [...t].map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}"><span>${c}</span><span>${c}</span></span>`).join('');
  });

  /* ---------- Verzeichnis aus den Werken der Wand ---------- */
  const rowsEl = $('#rows');
  const works = hangs.map((h, i) => {
    const a = $('.art', h), img = $('img', a), lab = $$('.label > *', h);
    const title = lab[0].textContent;
    const date = title.match(/, \d{1,2}\.\d{1,2}\.(\d{4})$/);
    return {
      indexTitle: date ? title.slice(0, date.index) : title,
      year: h.dataset.year || date?.[1] || 'NA',
      i, cat: h.dataset.cat, href: a.getAttribute('href'), mid: img.getAttribute('src'),
      small: img.getAttribute('src').replace('-1200', '-800'), alt: img.alt,
      w: +img.getAttribute('width'), h: +img.getAttribute('height'),
      title, kind: lab[1].textContent, meta: lab[2].textContent, art: a
    };
  });
  rowsEl.innerHTML = works.map(w => `<li class="row" data-cat="${w.cat}"><a href="${w.href}" data-i="${w.i}">
      <span class="nr">${String(w.i + 1).padStart(2, '0')}</span>
      <img class="thumb" src="${w.small}" alt="" loading="lazy" width="56" height="56">
      <span class="t">${w.indexTitle}</span>
      <span class="year" title="Entstehungsjahr"><span class="visually-hidden">Entstehungsjahr </span>${w.year}</span>
      <span class="k">${w.kind}</span><span class="m">${w.meta}</span>
      <svg class="go" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></a></li>`).join('');
  const rows = $$('.row', rowsEl);

  /* ---------- Filter: Wand und Verzeichnis haben jeder ihren eigenen ---------- */
  const countOf = cat => works.filter(w => cat === 'alle' || w.cat === cat).length;
  const wallBtns = $$('.wall-filter button'), kindBtns = $$('.kind[data-wf]'), kinds = $('.kinds');
  const idxBtns = $$('.index-filter button');

  const catName = { gemaelde: 'Gemälde', objekt: 'Objekte', collage: 'Collagen' };
  const emptyText = cat => `${catName[cat]} folgen hier in Kürze.`;
  const wallEmpty = $('.wall-empty'), rowsEmpty = $('.rows-empty');
  let wallCat = 'alle';
  const setWall = (cat, jump) => {
    const changed = cat !== wallCat;
    wallCat = cat;
    wallBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.wf === cat)));
    kindBtns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.wf === cat)));
    kinds.classList.toggle('is-filtered', cat !== 'alle');
    /* Wer gerade an der Wand steht, bleibt an der Wand: nach dem Filtern geht es am Anfang der Wand weiter,
       nicht dort, wo die nun kürzere Wand längst zu Ende wäre */
    const wasOnWall = isOnWall();
    const swap = () => {
      hangs.forEach(h => { h.hidden = !(cat === 'alle' || h.dataset.cat === cat); });
      const none = shown().length === 0;
      wallEmpty.hidden = !none; wallEmpty.textContent = emptyText(cat);
      $('.wall-end').hidden = none; $('.wall-meter').style.visibility = none ? 'hidden' : '';
      measure();
      if (catalog) catalogStart(wall);
      else if (wasOnWall) {
        const top = isH ? wallTop : wall.getBoundingClientRect().top + scrollY;
        scrollTo({ top, behavior: 'instant' }); cur = 0;
      }
    };
    if (changed) {
      if (!catalog && !reduce && wasOnWall) {
        track.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
          swap(); settle([track]);
          track.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: EASE });
        });
      } else swap();
    }
    if (jump) scrollTo({ top: wall.getBoundingClientRect().top + scrollY, behavior: reduce ? 'instant' : 'smooth' });
  };
  wallBtns.forEach(b => b.addEventListener('click', () => setWall(b.dataset.wf)));
  kindBtns.forEach(b => b.addEventListener('click', () => setWall(b.getAttribute('aria-pressed') === 'true' ? 'alle' : b.dataset.wf, true)));

  let idxCat = 'alle';
  idxBtns.forEach(b => b.addEventListener('click', () => {
    const cat = b.dataset.filter;
    if (cat === idxCat) return;
    idxCat = cat;
    idxBtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const before = catalog ? null : new Map(rows.filter(r => !r.hidden).map(r => [r, r.getBoundingClientRect().top]));
    rows.forEach(r => { r.hidden = !(cat === 'alle' || r.dataset.cat === cat); });
    rowsEmpty.hidden = rows.some(r => !r.hidden); rowsEmpty.textContent = emptyText(cat);
    if (catalog) {
      catalogStart($('#verzeichnis'));
      showPlate(rows.find(r => !r.hidden));
      return;
    }
    if (reduce) return;
    rows.filter(r => !r.hidden).forEach((r, n) => {
      const top = r.getBoundingClientRect().top;
      if (before.has(r)) {
        const dy = before.get(r) - top;
        if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 650, easing: EASE });
      } else {
        r.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 60 + n * 35, easing: EASE, fill: 'backwards' });
      }
    });
  }));

  /* Vorschau am Zeiger */
  const peek = $('.peek'), peekImg = $('img', peek);
  let peekOn = false, px = 0, py = 0, pxT = 0, pyT = 0;
  // Fester Platz neben dem Verzeichnis, auch beim Scrollen ohne Zeiger.
  const showPlate = row => {
    if (!row || row.classList.contains('current')) return;
    const link = $('a', row);
    const w = works[+link.dataset.i];
    $('.row.current')?.classList.remove('current');
    row.classList.add('current');
    peekImg.src = w.small;
    $('.plate-title', peek).textContent = w.title;
  };
  if (catalog) {
    $('.index .wrap').append(peek);
    peek.insertAdjacentHTML('beforeend', '<span class="plate-title"></span>');
    rows.forEach(row => {
      row.addEventListener('mouseenter', () => showPlate(row));
      row.addEventListener('focusin', () => showPlate(row));
    });
    const previewHead = $('.index .chapter');
    const syncPlate = () => {
      if (!peek.offsetWidth) return;
      const top = previewHead.getBoundingClientRect().bottom;
      if (top >= innerHeight || top <= header.offsetHeight) return;
      const current = $('.row.current', rowsEl)?.getBoundingClientRect();
      if (current && current.bottom > top && current.top < innerHeight) return;
      showPlate(rows.find(row => !row.hidden && row.getBoundingClientRect().bottom > top + 8));
    };
    addEventListener('scroll', syncPlate, {passive: true});
    addEventListener('resize', syncPlate);
    showPlate(rows[0]);
  } else if (fine) {
    rows.forEach(r => r.addEventListener('mouseenter', () => {
      const w = works[+$('a', r).dataset.i];
      if (peekImg.getAttribute('src') !== w.small) {
        peekImg.src = w.small;
        if (peekOn && !reduce) peekImg.animate([{ opacity: .2, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
      }
      peek.classList.add('is-on'); peekOn = true;
    }));
    rowsEl.addEventListener('mouseleave', () => { peek.classList.remove('is-on'); peekOn = false; });
  }

  /* ---------- Zeiger ---------- */
  const cursor = $('.cursor'), cursorLabel = $('span', cursor);
  let mx = -200, my = -200, cx = -200, cy = -200;
  if (!catalog) addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    pxT = mx + 28; pyT = my - 120;
    if (!fine) return;
    const t = e.target.closest && e.target.closest('[data-cursor]');
    if (t && !viewer.open) { cursorLabel.textContent = t.dataset.cursor; cursor.classList.add('is-on'); }
    else cursor.classList.remove('is-on');
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));

  /* ---------- Werkansicht: das Werk wandert von der Wand in den Raum und zurueck ---------- */
  const viewer = $('#viewer');
  const vImg = $('.viewer-img', viewer), vBg = $('.viewer-bg', viewer);
  const vBars = [$('.viewer-top', viewer), $('.viewer-bottom', viewer)];
  const vCap = $('.viewer-caption', viewer);
  const vTitle = $('h3', vCap), vMeta = $('p', vCap), vCount = $('.viewer-count', viewer);
  let seq = works.map(w => w.i), pos = 0, hiddenSrc = null, busy = false;

  const fill = w => {
    vImg.width = w.w; vImg.height = w.h; vImg.alt = w.alt;
    vImg.dataset.i = w.i;
    vImg.src = w.mid;
    const big = new Image(); big.src = w.href;
    big.decode().then(() => { if (vImg.dataset.i === String(w.i)) vImg.src = w.href; }).catch(() => {});
    vTitle.textContent = w.title; vMeta.textContent = `${w.kind} · ${w.meta}`;
    vCount.textContent = `${pos + 1} / ${seq.length}`;
  };
  const visibleRect = el => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null;
  };
  const flip = (from, to) => {
    const sx = from.width / to.width, sy = from.height / to.height;
    if (Math.abs(sx / sy - 1) < .06) return { t: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`, s: sx };
    const s = Math.min(sx, sy);
    const dx = from.left + (from.width - to.width * s) / 2 - to.left, dy = from.top + (from.height - to.height * s) / 2 - to.top;
    return { t: `translate(${dx}px, ${dy}px) scale(${s})`, s };
  };
  /* Schatten an der Wand und im Raum, beim Flug ineinander uebergeblendet (durch den Massstab geteilt, damit er echt bleibt) */
  const wallShadow = s => `0 ${1 / s}px ${1 / s}px rgb(0 0 0 / .05), 0 ${24 / s}px ${44 / s}px ${-26 / s}px rgb(0 0 0 / .38)`;
  const roomShadow = '0 0 0 0 rgb(0 0 0 / 0), 0 40px 90px -40px rgb(0 0 0 / .8)';

  const open = (i, sourceEl, list) => {
    if (busy || viewer.open) return;
    seq = list || works.map(w => w.i);
    pos = Math.max(0, seq.indexOf(i));
    fill(works[i]);
    viewer.showModal();
    root.style.overflow = 'hidden';
    cursor.classList.remove('is-on');
    const from = visibleRect(sourceEl);
    if (catalog) {
      if (!reduce) viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 210, easing: EASE });
      return;
    }
    if (reduce || !from) {
      viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 200 : 450, easing: EASE });
      return;
    }
    busy = true;
    hiddenSrc = sourceEl; sourceEl.style.visibility = 'hidden';
    const to = vImg.getBoundingClientRect();
    vBg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    header.animate([{ opacity: 0 }], { duration: 200, fill: 'forwards' });
    vBars.forEach((b, n) => b.animate([{ opacity: 0, transform: `translateY(${n ? 12 : -12}px)` }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 560, easing: EASE, fill: 'backwards' }));
    const f = flip(from, to);
    vImg.animate([{ transform: f.t, boxShadow: wallShadow(f.s) }, { offset: .25, boxShadow: wallShadow(f.s) }, { transform: 'none', boxShadow: roomShadow }], { duration: 860, easing: GLIDE }).finished.finally(() => { busy = false; });
  };

  const close = () => {
    if (busy || !viewer.open) return;
    const w = works[seq[pos]];
    /* An der Wand: vor das Werk treten, das gerade gezeigt wird, damit es an seinen Platz zurueckfliegt */
    if (isH && isOnWall() && !visibleRect(w.art)) {
      if (hiddenSrc) { hiddenSrc.style.visibility = ''; hiddenSrc = null; }
      standAt(w.i);
    }
    const thumb = $(`.row a[data-i="${w.i}"] .thumb`);
    const target = (isOnWall() && visibleRect(w.art)) ? w.art : (visibleRect(thumb) ? thumb : null);
    const done = () => {
      viewer.close(); root.style.overflow = '';
      if (hiddenSrc) hiddenSrc.style.visibility = '';
      hiddenSrc = null; busy = false;
      settle([vImg, vBg, ...vBars, viewer]);
    };
    if (catalog) {
      busy = true;
      if (reduce) done();
      else viewer.animate([{opacity: 1}, {opacity: 0}], {duration: 160, fill: 'forwards'}).finished.then(done);
      return;
    }
    { const a = header.animate([{ opacity: 1 }], { duration: 400, delay: 200, fill: 'forwards' }); a.finished.then(() => a.cancel(), () => {}); }
    const link = isOnWall() ? w.art : $(`.row a[data-i="${w.i}"]`);
    busy = true;
    if (reduce || !target) {
      viewer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 200 : 320, easing: 'ease-in', fill: 'forwards' }).finished.then(done);
    } else {
      if (hiddenSrc && hiddenSrc !== target) hiddenSrc.style.visibility = '';
      hiddenSrc = target; target.style.visibility = 'hidden';
      const from = vImg.getBoundingClientRect(), to = target.getBoundingClientRect();
      vBars.forEach(b => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }));
      vBg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, delay: 100, easing: 'ease-in-out', fill: 'forwards' });
      const f = flip(to, from);
      vImg.animate([{ transform: 'none', boxShadow: roomShadow }, { offset: .75, boxShadow: wallShadow(f.s) }, { transform: f.t, boxShadow: wallShadow(f.s) }], { duration: 760, easing: GLIDE, fill: 'forwards' }).finished.then(done);
    }
    link && link.focus({ preventScroll: true });
  };

  /* Blaettern: aus dem aktuellen Zustand heraus, damit schnelles Weiterklicken nie springt */
  const freeze = el => { el.getAnimations().forEach(a => { try { a.commitStyles(); } catch (e) {} a.cancel(); }); };
  const unfreeze = el => { el.style.opacity = ''; el.style.transform = ''; };
  const step = dir => {
    if (busy) return;
    pos = (pos + dir + seq.length) % seq.length;
    const w = works[seq[pos]];
    if (catalog && reduce) { fill(w); return; }
    if (reduce) {
      vImg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 70, fill: 'forwards' }).finished.then(() => { fill(w); settle([vImg]); vImg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90 }); });
      return;
    }
    busy = true;
    freeze(vImg); freeze(vCap);
    Promise.all([
      vImg.animate([{ opacity: 0, transform: `translateX(${-dir * 40}px)` }], { duration: 160, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished,
      vCap.animate([{ opacity: 0 }], { duration: 160, fill: 'forwards' }).finished
    ]).then(() => {
      fill(w);
      settle([vImg, vCap]); unfreeze(vImg); unfreeze(vCap);
      vImg.animate([{ opacity: 0, transform: `translateX(${dir * 50}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
      vCap.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80, easing: EASE, fill: 'backwards' });
      busy = false;
      const n = works[seq[(pos + dir + seq.length) % seq.length]]; const pre = new Image(); pre.src = n.mid;
    });
  };

  // Titelseiten B und C. Die Bildauswahl wird aus den Originalen zusammengestellt.
  if (catalog) {
    const strip = $(folded ? '.fold-strip' : '.fragments');
    const pageLabel = $('.turn span');
    const pages = folded ? [
      ['22', '05', '20', '09', '19'],
      ['01', '06', '12', '07', '16'],
      ['17', '18', '21', '13', '15'],
      ['02', '03', '04', '08', '23'],
      ['14', '10', '11']
    ] : [
      ['22', '05', '20', '01'],
      ['06', '21', '13', '19'],
      ['17', '09', '16', '11']
    ];
    const sets = pages.map(ids => ids.map(id => works.find(w => w.href.endsWith('/werk-' + id + '.jpg'))).filter(Boolean))
      .filter(set => folded ? set.length : set.length === 4);
    if (!sets.length) sets.push(works.slice(0, 4));
    let page = 0, request = 0;
    const turn = async direction => {
      const current = ++request;
      page = (page + direction + sets.length) % sets.length;
      const selection = sets[page];
      const links = selection.map(w => {
        const link = document.createElement('a');
        link.href = w.href;
        link.dataset.title = w.title;
        link.setAttribute('aria-label', w.title + ' – ganzes Werk ansehen');
        const image = new Image();
        image.alt = 'Detail aus „' + w.title + '“';
        image.fetchPriority = 'high';
        image.src = w.mid;
        link.append(image);
        link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          open(w.i, link, selection.map(item => item.i));
        });
        return link;
      });
      // Beim Blättern erst umschalten, wenn alle vier Bilder bereit sind.
      if (direction) {
        await Promise.all(links.map(link => $('img', link).decode().catch(() => {})));
        if (current !== request) return;
      }
      if (folded) {
        strip.style.setProperty('--sheets', links.length);
        strip.scrollLeft = 0;
      }
      strip.replaceChildren(...links);
      pageLabel.textContent = (folded ? 'Leporello ' : 'Werkdetails ') + (page + 1) + ' / ' + sets.length;
      if (direction && !reduce) strip.animate([{opacity: .3}, {opacity: 1}], {duration: 380, easing: EASE});
    };
    $$('.turn button').forEach((button, i) => {
      button.hidden = sets.length < 2;
      button.addEventListener('click', () => turn(i ? 1 : -1));
    });
    turn(0);
  }

  arts.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); open(i, a, shown()); }));
  rowsEl.addEventListener('click', e => {
    const a = e.target.closest('a[data-i]'); if (!a) return;
    e.preventDefault();
    const list = rows.filter(r => !r.hidden).map(r => +$('a', r).dataset.i);
    const fromPeek = fine && peekOn;
    open(+a.dataset.i, fromPeek ? peekImg : $('.thumb', a), list);
    if (fromPeek) { peek.classList.remove('is-on'); peekOn = false; peekImg.style.visibility = ''; hiddenSrc = null; }
  });
  $('.viewer-close', viewer).addEventListener('click', close);
  $('.viewer-prev', viewer).addEventListener('click', () => step(-1));
  $('.viewer-next', viewer).addEventListener('click', () => step(1));
  viewer.addEventListener('cancel', e => { e.preventDefault(); close(); });
  viewer.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  $('.viewer-stage', viewer).addEventListener('click', e => { if (e.target === e.currentTarget) close(); });
  let tx = null;
  viewer.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------- Ein Takt fuer alles, was der Bewegung folgt ---------- */
  const lastK = [];
  const tick = () => {
    if (isH) {
      const target = wallTarget();
      cur += (target - cur) * .11;
      if (Math.abs(target - cur) < .05) cur = target;
      track.style.transform = `translate3d(${(-cur).toFixed(2)}px, 0, 0)`;
      let best = 0, bestD = Infinity, nr = 0;
      for (let i = 0; i < hangs.length; i++) {
        const o = offs[i];
        if (!o.width) continue;
        nr++;
        const left = o.left - cur, center = left + o.width / 2;
        const inn = easeOut(clamp((innerWidth * 1.02 - left) / (innerWidth * .34)));
        const lab = clamp((inn - .75) / .25);
        const drift = clamp((center - innerWidth / 2) / innerWidth, -1, 1) * -o.width * .025;
        const s = hangs[i].style;
        s.setProperty('--in', inn.toFixed(3)); s.setProperty('--label', lab.toFixed(3)); s.setProperty('--drift', drift.toFixed(1));
        const d = Math.abs(center - innerWidth / 2);
        if (d < bestD && left < innerWidth) { bestD = d; best = nr; }
      }
      meterFill.style.setProperty('--p', (dist ? cur / dist : 0).toFixed(4));
      const now = String(cur < 40 ? 0 : best).padStart(2, '0');
      if (meterNow.textContent !== now) meterNow.textContent = now;
    }
    header.classList.toggle('is-solid', scrollY > 8);

    if (words.length && !reduce) {
      const r = statement.getBoundingClientRect();
      const p = clamp((innerHeight * .82 - r.top) / (r.height + innerHeight * .3));
      const n = words.length;
      for (let i = 0; i < n; i++) {
        const k = clamp(p * (n + 5) - i, 0, 5) / 5;
        if (lastK[i] !== k) { words[i].style.setProperty('--k', k.toFixed(3)); lastK[i] = k; }
      }
    }
    if (fine) {
      cx += (mx - cx) * .22; cy += (my - cy) * .22;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      if (peekOn) { px += (pxT - px) * .14; py += (pyT - py) * .14; peek.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`; }
      else { px = pxT; py = pyT; }
    }
    requestAnimationFrame(tick);
  };

  /* ---------- Eroeffnung: Rahmen zeichnet sich, das Werk erscheint, die Werkarten steigen auf ---------- */

  const runIntro = () => {
    try { sessionStorage.setItem('jm-intro', '1'); } catch (e) {}
    const anims = [];
    const add = a => (anims.push(a), a);
    $$('.kl-in', kinds).forEach((l, n) => add(l.animate([{ transform: 'translateY(115%)' }, { transform: 'none' }], { duration: 1250, delay: 380 + n * 140, easing: EASE, fill: 'backwards' })));
    const foot = $('.opening-foot');
    if (foot) add(foot.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1300, delay: 900, easing: GLIDE, fill: 'backwards' }));
    $$('[data-intro="fade"]').forEach((el, n) => add(el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 1300 + n * 110, easing: EASE, fill: 'backwards' })));
    const art = arts[0], img = $('img', art), lab = $('.label', hangs[0]);
    const r = art.getBoundingClientRect();
    if (isH && r.width && r.top < innerHeight && r.bottom > 0) {
      const svg = $('.intro-frame'), rect = $('rect', svg);
      svg.style.display = 'block';
      svg.setAttribute('width', r.width + 1); svg.setAttribute('height', r.height + 1);
      svg.style.transform = `translate(${r.left - .5}px, ${r.top - .5}px)`;
      rect.setAttribute('width', r.width); rect.setAttribute('height', r.height);
      const per = 2 * (r.width + r.height);
      rect.style.strokeDasharray = per;
      add(rect.animate([{ strokeDashoffset: per }, { strokeDashoffset: 0 }], { duration: 1100, easing: GLIDE, fill: 'both' }));
      const fade = add(svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 1750, fill: 'forwards' }));
      fade.finished.then(() => { svg.style.display = 'none'; }, () => { svg.style.display = 'none'; });
      add(art.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 1200, delay: 750, easing: GLIDE, fill: 'backwards' }));
      add(img.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 1900, delay: 750, easing: EASE, fill: 'backwards' }));
      add(lab.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 1800, easing: EASE, fill: 'backwards' }));
    }
    root.classList.remove('intro');
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const off = () => evs.forEach(ev => removeEventListener(ev, skip));
    const skip = () => { anims.forEach(a => { try { a.finish(); } catch (e) {} }); off(); };
    evs.forEach(ev => addEventListener(ev, skip, { passive: true }));
    setTimeout(off, 3300);
  };

  /* Einstieg: die Zeile der Werkarten genau auf die Breite setzen */
  const fitLine = $('.kinds-fit'), fitBox = $('.opening-in');
  const fit = () => {
    if (catalog || !fitLine) return;
    /* zweimal messen: die Schrift passt ihre Form der Größe an (optische Größen), daher ist die Breite nicht linear */
    let fs = 100;
    for (let k = 0; k < 3; k++) {
      fitLine.style.fontSize = fs + 'px';
      const w = fitLine.firstElementChild.getBoundingClientRect().width;
      if (!w) return;
      fs = Math.min(260, fs * fitBox.clientWidth / w);
    }
    fitLine.style.fontSize = Math.floor(fs * 0.995) + 'px';
  };
  fit();
  if (document.fonts) { document.fonts.load('330 100px "Source Serif 4"').then(fit, fit); document.fonts.ready.then(fit); }
  addEventListener('load', fit);
  if (window.ResizeObserver && fitBox) new ResizeObserver(fit).observe(fitBox);

  /* Start */
  measure();
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
  addEventListener('load', measure);
  hangs.forEach(h => { const im = $('img', h); if (!im.complete) im.addEventListener('load', measure, { once: true }); });
  cur = wallTarget();
  if (!catalog) requestAnimationFrame(tick);

  if (root.classList.contains('intro')) {
    const firstImg = $('img', arts[0]);
    Promise.race([
      Promise.all([document.fonts && document.fonts.ready, firstImg.decode ? firstImg.decode().catch(() => {}) : null]),
      new Promise(r => setTimeout(r, 900))
    ]).then(() => { if (scrollY < 10) runIntro(); else root.classList.remove('intro'); });
  }
})();
