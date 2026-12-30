const labels = {
  resume: 'Résumé', article: 'Engineering blog', series: 'Planned series',
  agent: 'Work at Omneky', omni: 'Omni for Mac', areq: 'areq',
  saga: 'Chapter one · Manuscript excerpt', story: 'Short fiction · Excerpt', aalam: 'Game diary'
};

export function initReader(frame, dialog) {
  const body = dialog.querySelector('#article');
  const title = dialog.querySelector('#modalTitle');
  const close = dialog.querySelector('#dismiss');
  const gallery = frame.querySelector('#photos');
  const collection = gallery.querySelector('#collection');
  const highlights = gallery.querySelector('.highlights');
  const toggle = gallery.querySelector('[data-gallery]');
  const allLabel = toggle.querySelector('span').textContent;
  const all = [...collection.querySelectorAll('.print')];
  const featured = [...highlights.querySelectorAll('.print')];
  const query = new URLSearchParams(location.search);
  let photos;
  let current;
  let request;
  let trigger;

  function setGallery(expanded) {
    photos = expanded ? all : featured;
    collection.hidden = !expanded;
    highlights.hidden = expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('span').textContent = expanded ? 'Back to highlights' : allLabel;
    toggle.querySelector('use').setAttribute('href', expanded ? '#camera' : '#grid');
  }
  setGallery(query.get('gallery') === 'all');
  toggle.hidden = gallery.querySelector('.galleryEnd').hidden = false;
  gallery.addEventListener('click', event => {
    if (!event.target.closest('[data-gallery]')) return;
    setGallery(collection.hidden);
    const url = new URL(location.href);
    if (collection.hidden) url.searchParams.delete('gallery');
    else url.searchParams.set('gallery', 'all');
    url.hash = 'photos';
    history.replaceState(null, '', url);
    toggle.focus({ preventScroll: true });
    gallery.scrollIntoView({ block: 'start' });
  });

  function show(caption, photo = false) {
    title.textContent = caption;
    dialog.classList.toggle('viewphoto', photo);
    if (!dialog.open) {
      dialog.showModal();
      close.focus({ preventScroll: true });
    }
    body.scrollTop = 0;
  }

  function viewPhoto(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const item = all.find(el => el.dataset.panel === link.dataset.panel);
    if (!body.querySelector('.lightbox')) {
      body.replaceChildren(document.querySelector('#lightbox').content.cloneNode(true));
      body.querySelector('.next').onclick = () => viewPhoto(current + 1);
      body.querySelector('.prev').onclick = () => viewPhoto(current - 1);
    }
    const image = item.querySelector('img').cloneNode();
    image.loading = 'eager';
    image.src = item.href;
    body.querySelector('.photoStage').replaceChildren(image);
    body.querySelector('.groupName').textContent = item.closest('.series').querySelector('h3').textContent;
    body.querySelector('.counter').textContent = (current + 1) + ' / ' + photos.length;
    show(item.querySelector('.printName').textContent, true);
  }

  // Use the same published document for the in-page reader and its direct URL.
  async function readPage(link) {
    const url = new URL(link.href);
    const job = new AbortController();
    request?.abort();
    request = job;
    body.textContent = 'Loading…';
    body.setAttribute('aria-busy', 'true');
    show(labels[link.dataset.panel]);
    const full = document.createElement('a');
    full.href = url;
    full.className = 'fullPage';
    full.textContent = 'Open full page';
    try {
      const response = await fetch(url, { signal: job.signal });
      if (!response.ok || new URL(response.url).origin !== location.origin) throw Error();
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const main = page.querySelector('main');
      const section = url.hash && page.getElementById(url.hash.slice(1));
      if (!main || (url.hash && !section)) throw Error();
      if (job.signal.aborted) return;
      main.querySelectorAll('style, script, .print-only').forEach(el => el.remove());
      for (const node of main.querySelectorAll('[id]')) {
        if (document.getElementById(node.id)) node.removeAttribute('id');
      }
      if (section) body.replaceChildren(section, full);
      else body.replaceChildren(...main.children, full);
    } catch {
      if (!job.signal.aborted) body.replaceChildren('Couldn’t load this section here.', full);
    } finally {
      if (request === job) body.removeAttribute('aria-busy');
    }
  }

  if (!dialog.showModal) return;
  frame.addEventListener('click', event => {
    const link = event.target.closest('a[data-panel]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || link.origin !== location.origin) return;
    event.preventDefault();
    trigger = link;
    if (link.classList.contains('print')) viewPhoto(photos.indexOf(link));
    else readPage(link);
  });

  close.onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    request?.abort();
    if (trigger?.closest('.siteNav') && !trigger.getClientRects().length) {
      frame.querySelector('.menu').focus({ preventScroll: true });
    }
    body.removeAttribute('aria-busy');
    body.replaceChildren();
  });
  dialog.addEventListener('keydown', event => {
    if (!dialog.classList.contains('viewphoto')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      viewPhoto(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let start;
  body.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && event.target.closest('.photoStage') ? event.touches[0] : null;
  }, { passive: true });
  body.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) viewPhoto(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  if (query.get('read') === 'story' && location.hash === '#writing') {
    readPage(frame.querySelector('[data-panel="story"]'));
    dialog.addEventListener('close', () => {
      const url = new URL(location.href);
      url.searchParams.delete('read');
      history.replaceState(null, '', url);
    }, { once: true });
  }
}
