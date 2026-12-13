(() => {
  const page = document.querySelector('.cases-page');
  const index = page.querySelector('.read-path');
  const entries = Array.from(index.querySelectorAll('a'), link => ({
    link, section:document.getElementById(link.hash.slice(1))
  }));
  let current;
  function markSection() {
    const line = Math.max(index.getBoundingClientRect().bottom + 28, innerHeight * .36);
    let active = entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top <= line) active = entry;
    }
    if (active === current) return;
    current = active;
    for (const entry of entries) {
      if (entry === active) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    }
  }
  let update;
  function queueMark() {
    if (!update) update = requestAnimationFrame(() => { update = null; markSection(); });
  }
  addEventListener('scroll', queueMark, {passive:true});
  addEventListener('resize', queueMark);
  addEventListener('pageshow', queueMark);
  if (window.ResizeObserver) new ResizeObserver(queueMark).observe(page);

  for (const gallery of page.querySelectorAll('.evidence-gallery')) {
    const panels = [...gallery.querySelectorAll('.evidence-panel')];
    const tabs = [...gallery.querySelectorAll('.source-tabs button')];
    const initial = panels.findIndex(panel => panel.hasAttribute('data-initial-panel'));
    let previous;
    function select(index) {
      if (previous === index) return;
      if (previous !== undefined) {
        panels[previous].removeAttribute('data-turn');
        panels[index].dataset.turn = index > previous ? 'forward' : 'back';
      }
      previous = index;
      tabs.forEach((tab, position) => {
        const selected = index === position;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[position].hidden = !selected;
      });
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        let next;
        switch (event.key) {
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          default: return;
        }
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });
    gallery.dataset.ready = "";
    const direct = panels.findIndex(panel => panel.id === location.hash.slice(1));
    select(direct === -1 ? initial : direct);
  }

  // Source references in the text work as ordinary fragment links without JS.
  function showSource(hash, keyboard) {
    const panel = document.getElementById(hash.slice(1));
    if (!panel?.classList.contains('evidence-panel')) return;
    const tab = document.getElementById(panel.id + '-tab');
    tab.click();
    const gallery = panel.closest('.evidence-gallery');
    const bounds = gallery.getBoundingClientRect();
    if (bounds.top < index.getBoundingClientRect().bottom || bounds.bottom > innerHeight) {
      gallery.scrollIntoView({block:'start', behavior:'instant'});
    }
    if (keyboard) tab.focus({preventScroll:true});
  }
  for (const link of page.querySelectorAll('.case-intro a')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      showSource(link.hash, event.detail === 0);
    });
  }
  addEventListener('hashchange', () => showSource(location.hash, false));

  for (const panel of page.querySelectorAll('details')) {
    const summary = panel.querySelector('summary');
    const sync = () => summary.setAttribute('aria-expanded', String(panel.open));
    sync();
    panel.addEventListener('toggle', sync);
  }

  const dialog = document.querySelector('.case-lightbox');
  if (typeof dialog.showModal !== 'function') return;
  const preview = dialog.querySelector('img');
  const viewport = dialog.querySelector('.image-viewport');
  const zoom = dialog.querySelector('.zoom');
  const hint = dialog.querySelector('.viewer-hint');
  function updateHint() {
    hint.hidden = !viewport.hasAttribute('data-zoomed') || viewport.scrollWidth <= viewport.clientWidth;
  }
  preview.addEventListener('load',updateHint);
  if (window.ResizeObserver) new ResizeObserver(updateHint).observe(viewport);
  function setZoom(enabled) {
    viewport.toggleAttribute('data-zoomed', enabled);
    zoom.textContent = enabled ? '适应窗口' : '原始尺寸';
    zoom.setAttribute('aria-pressed', String(enabled));
    viewport.scrollTo(0, 0);
    updateHint();
  }
  function closePreview() {
    if (window.portfolioDialog) window.portfolioDialog.close(dialog);
    else dialog.close();
  }
  page.querySelectorAll('.artifact-frame').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const caption = link.closest('figure').querySelector('figcaption');
      dialog.querySelector('h2').textContent = caption.querySelector('b').textContent;
      dialog.querySelector('.viewer-info').textContent = caption.lastChild.textContent;
      viewport.toggleAttribute('data-document', link.classList.contains('document'));
      preview.src = link.href;
      preview.alt = link.querySelector('img').alt;
      const startLarge = matchMedia('(max-width:700px)').matches && link.querySelector('img').width < Number(link.querySelector('img').getAttribute('width'));
      setZoom(startLarge);
      if (window.portfolioDialog) window.portfolioDialog.open(dialog);
      else dialog.showModal();
    });
  });
  zoom.addEventListener('click', () => setZoom(!viewport.hasAttribute('data-zoomed')));
  dialog.querySelector('.close').addEventListener('click', closePreview);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) closePreview();
  });
})();
