(() => {
  'use strict';
  const section = document.querySelector('#about.route-atlas');
  if (!section) return;
  const list = section.querySelector('.route-years');
  const tabs = Array.from(list.querySelectorAll('[data-route]'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (panels.some(panel => !panel)) return;

  const ukPin = section.querySelector('.route-uk');
  const teaching = tabs.findIndex(tab => tab.dataset.route === 'teaching');
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    section.dataset.active = tabs[index].dataset.route;
    const isTeaching = index === teaching;
    ukPin.textContent = isTeaching ? 'Devon' : 'Exeter';
    ukPin.href = isTeaching ? '#route-teaching' : '#route-research';
    ukPin.setAttribute('aria-label', isTeaching ? 'Devon，选择英国课堂教学经历' : 'Exeter，选择英国教育研究经历');
    if (focus) tabs[index].focus({preventScroll:true});
  }
  function fromHash() {
    const match = tabs.findIndex(tab => tab.hash === location.hash);
    if (match >= 0) select(match);
    else if (location.hash === '#about') select(tabs.length - 1);
  }

  section.querySelectorAll('.route-inscription').forEach(pin => {
    pin.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const index = tabs.findIndex(tab => tab.hash === pin.hash);
      if (index >= 0) select(index, true);
    });
  });
  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
    });
    tab.addEventListener('keydown', event => {
      const options = {ArrowRight:(i + 1) % tabs.length, ArrowLeft:(i + tabs.length - 1) % tabs.length, Home:0, End:tabs.length - 1, ' ':i};
      if (!Object.hasOwn(options, event.key)) return;
      event.preventDefault();
      select(options[event.key], true);
    });
  });
  select(tabs.length - 1);
  fromHash();
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('route:arrival', () => select(tabs.length - 1));
})();
