(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.getElementById('site-motion');
  const menu = document.getElementById('site-menu');
  const opener = document.getElementById('site-menu-open');
  const storageKey = 'daniel-portfolio-motion';
  let paused = false;
  try { paused = localStorage.getItem(storageKey) === 'off'; } catch {}

  function applyMotion() {
    const off = paused || preference.matches;
    root.dataset.motion = off ? 'off' : 'on';
    toggle.setAttribute('aria-pressed', String(off));
    toggle.setAttribute('aria-disabled', String(preference.matches));
    const label = preference.matches ? '已跟随系统减少动态效果' : off ? '开启动效' : '暂停动效';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.textContent = off ? '▷' : 'Ⅱ';
    document.dispatchEvent(new Event('site:motion'));
  }

  toggle.addEventListener('click', () => {
    if (preference.matches) return;
    paused = !paused;
    try { localStorage.setItem(storageKey, paused ? 'off' : 'on'); } catch {}
    applyMotion();
  });
  preference.addEventListener('change', applyMotion);
  window.addEventListener('pageshow', () => {
    try { paused = localStorage.getItem(storageKey) === 'off'; } catch {}
    applyMotion();
  });
  applyMotion();
  const navigation = performance.getEntriesByType?.('navigation')[0];
  if (root.dataset.motion==='on' && navigation?.type==='navigate' &&
      (location.protocol==='file:' || document.referrer.startsWith(location.origin + '/'))) {
    root.classList.add('arriving');
    setTimeout(()=>root.classList.remove('arriving'), 275);
  }
  // Keep each native dialog modal (and keyboard focus contained) through its exit.
  const active = new Map();
  const anchors = new WeakMap();
  function changeDialog(dialog, entering, anchor) {
    const previous = active.get(dialog);
    if (previous?.entering === entering) return previous.finished;
    if (!previous && dialog.open === entering) return Promise.resolve(true);
    if (previous) previous.interrupt();

    const drawer = dialog === menu;
    if (entering && !dialog.open) {
      if (anchor instanceof Element) anchors.set(dialog,anchor);
      dialog.showModal();
    }
    dialog.toggleAttribute('data-closing', !entering);
    document.dispatchEvent(new CustomEvent('portfolio:layer',{detail:{dialog,entering}}));
    function settle() {
      if (!entering && dialog.open) {
        dialog.close();
        anchors.delete(dialog);
        if (drawer) opener.focus({preventScroll:true});
      }
      dialog.removeAttribute('data-closing');
      dialog.style.removeProperty('opacity');
      dialog.style.removeProperty('transform');
    }
    if (root.dataset.motion === 'off' || document.hidden || !window.PortfolioMotion || !dialog.animate) {
      settle();
      return Promise.resolve(true);
    }

    // Travel a short distance along the line from the object to the open
    // sheet. Leave the dialog at its natural, responsive layout size.
    const source = anchors.get(dialog);
    let shift = '';
    if (source?.isConnected && source.getClientRects().length && dialog.id!=='desk') {
      const rect = source.getBoundingClientRect();
      const dx = rect.left+rect.width/2-innerWidth/2;
      const dy = rect.top+rect.height/2-innerHeight/2;
      const f = Math.min(.18,62 / (Math.hypot(dx,dy)||1));
      shift = 'translate3d('+(dx*f)+'px,'+(dy*f)+'px,0) ';
    }
    const gesture = {
      notes:'perspective(1350px) rotateY(-9deg) ',
      pen:'rotate(-2.8deg) ',
      files:'translateY(18px) ',
      story:'perspective(1400px) rotateX(-8deg) '
    }[dialog.dataset.page] || '';
    const hiddenTransform = drawer ? 'translateX(100%)' : shift+gesture+'scale(.95)';
    const shownTransform = drawer ? 'translateX(0%)' : 'scale(1)';
    const initialTransform = previous ? null : entering ? hiddenTransform : shownTransform;
    const initialOpacity = previous ? null : entering ? 0 : 1;
    const animation = window.PortfolioMotion.animate(dialog, {
      transform: [initialTransform, entering ? shownTransform : hiddenTransform],
      opacity: [initialOpacity, entering ? 1 : 0]
    }, {
      transform: {duration: drawer || entering ? .26 : .2, ease: entering ? [.16,1,.3,1] : [.4,0,.8,1]},
      opacity: {duration: .2, ease: 'easeOut'}
    });

    let resolve;
    const finished = new Promise(done => { resolve = done; });
    const flight = {
      entering, finished,
      interrupt() {
        active.delete(dialog);
        animation.stop(); // Preserve the current frame for a reversal.
        resolve(false);
      },
      finish() {
        if (active.get(dialog) !== flight) return;
        active.delete(dialog);
        animation.cancel();
        settle();
        resolve(true);
      }
    };
    active.set(dialog, flight);
    animation.finished.then(flight.finish, flight.finish);
    return finished;
  }

  const dialogs = window.portfolioDialog = {
    open: (dialog, anchor) => changeDialog(dialog, true, anchor),
    close: dialog => changeDialog(dialog, false)
  };
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dialogs.close(dialog);
    });
  });
  function finishMotion() {
    for (const flight of active.values()) flight.finish();
  }
  document.addEventListener('site:motion', () => {
    if (root.dataset.motion === 'off') finishMotion();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finishMotion(); });

  opener.addEventListener('click', () => {
    dialogs.open(menu);
    opener.setAttribute('aria-expanded', 'true');
  });
  menu.querySelector('.site-menu-close').addEventListener('click', () => dialogs.close(menu));
  menu.addEventListener('click', async event => {
    const link = event.target.closest('a');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (menu.hasAttribute('data-closing')) return;
    if (await dialogs.close(menu)) location.assign(link.href);
  });
  menu.addEventListener('close', () => opener.setAttribute('aria-expanded', String(menu.open)));
  matchMedia('(max-width:820px)').addEventListener('change', event => {
    if (!event.matches && menu.open) dialogs.close(menu);
  });
})();

(() => {
  const bar = document.getElementById('scroll-bar');
  function updateProgress() {
    const travel = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / travel)));
  }
  updateProgress();
  addEventListener('scroll', updateProgress, {passive:true});
  addEventListener('resize', updateProgress);

  const items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach(item => item.classList.add('in'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    // Stagger only siblings arriving together. A single card entering on mobile is immediate.
    const groups = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      const group = item.parentElement;
      if (group.matches('.build-grid')) {
        const index = groups.get(group) || 0;
        item.style.setProperty('--reveal-delay', (index * 650) + 'ms');
        groups.set(group, index + 1);
      }
      item.classList.add('in');
      observer.unobserve(item);
    }
  }, {threshold:.1, rootMargin:'0px 0px -5% 0px'});
  items.forEach(item => observer.observe(item));
})();
