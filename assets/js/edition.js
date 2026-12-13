// Keep project links usable with scripts disabled, then enhance them into a book.
(() => {
  const list = document.querySelector('.projects-list');
  const tabs = [...list.querySelectorAll('[data-study]')];
  const panels = tabs.map(tab => document.getElementById('study-' + tab.dataset.study));
  const book = document.querySelector('.sketchbook');
  const paging = document.querySelector('.page-turn');
  const count = paging.querySelector('.turn-count');
  let page = -1;
  const pageNo = n => String(n+1).padStart(2,'0');
  function show(index, direction = Math.sign(index-page)) {
    if (page === index) return;
    const first = page === -1;
    page = index;
    for (const [i,tab] of tabs.entries()) {
      const on = i === page;
      tab.setAttribute('aria-selected',String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    }
    const label = panels[page].getAttribute('aria-label');
    count.textContent = pageNo(page) + '   /   ' + pageNo(tabs.length-1);
    count.setAttribute('aria-label', '第 '+(page+1)+' 篇，共 '+tabs.length+' 篇。'+label);
    for(const button of paging.querySelectorAll('button')) {
      const step = Number(button.dataset.turn);
      const to = (page+step+tabs.length)%tabs.length;
      button.querySelector('span').textContent = panels[to].getAttribute('aria-label');
      button.setAttribute('aria-label',(step<0?'上一篇，':'下一篇，')+panels[to].getAttribute('aria-label'));
    }
    if(first)return;
    document.dispatchEvent(new CustomEvent('portfolio:study',{detail:tabs[page].dataset.study}));
    book.dataset.direction = direction < 0 ? 'prev':'next';
    if (location.hash.startsWith('#study-')) history.replaceState(history.state,'','#'+panels[index].id);
  }
  list.setAttribute('role','tablist');
  tabs.forEach((tab,i)=>{
    const panel = panels[i];
    tab.id='choose-'+tab.dataset.study;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    panel.tabIndex=0;
    tab.addEventListener('click',e=>{
      if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || e.button) return;
      e.preventDefault();
      show(i);
      if (panel.getBoundingClientRect().top > innerHeight*.55)list.scrollIntoView({block:'start',behavior:'instant'});
    });
    tab.addEventListener('keydown',event=>{
      if (event.key===' ') {event.preventDefault();tab.click();return}
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const change = event.key==='ArrowLeft' ? -1 : 1;
      const next = event.key==='Home'?0 : event.key==='End'?tabs.length-1 : (i+change+tabs.length)%tabs.length;
      show(next);
      tabs[next].focus();
    });
  });
  function turn(step, viaButton) {
    const index = (page+step+tabs.length)%tabs.length;
    show(index,step);
    const panel=panels[index];
    if (viaButton) panel.focus({preventScroll:true});
    const top = book.getBoundingClientRect().top;
    if (top<52 || top>innerHeight*.42) book.scrollIntoView({block:'start',behavior:'instant'});
  }
  paging.hidden=false;
  paging.addEventListener('click',e=>{
    const btn=e.target.closest('[data-turn]');
    if(btn)turn(Number(btn.dataset.turn),true);
  });
  let start;
  book.addEventListener('touchstart',e=>{
    start = e.touches.length===1 && !e.target.closest('a,button,label,details,input,.folio-time') ? e.touches[0] : null;
  },{passive:true});
  book.addEventListener('touchcancel',()=>{start=null});
  book.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0];
    const dx=end.clientX-start.clientX, dy=end.clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>70 && Math.abs(dx)>2.5*Math.abs(dy))turn(dx<0?1:-1,false);
  },{passive:true});
  function selectFromHash(){
    const index=panels.findIndex(p=>'#'+p.id===location.hash);
    if(index>=0) {
      show(index);
      list.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  window.openStudy = async function (id, moment) {
    const index=tabs.findIndex(tab=>tab.dataset.study===id);
    if(index===-1)return;
    const inDesk=window.studyInDesk?.();
    show(index);
    const radio=[...panels[index].querySelectorAll('.folio-options input')].find(el=>el.value===moment);
    radio?.click();
    const target=radio?.closest('.folio-note') || panels[index];
    if(inDesk){
      const wrap=target.closest('.sheet-body');
      if(wrap)wrap.scrollTop+=target.getBoundingClientRect().top-wrap.getBoundingClientRect().top-22;
      (radio || panels[index]).focus({preventScroll:true});
    }else window.jumpFromDesk('#'+panels[index].id,target,radio || panels[index]);
  };
  selectFromHash();
  if(page===-1)show(0);
  addEventListener('hashchange',selectFromHash);

  // Mark each chapter just once. Text and controls never depend on the observer.
  const stops=[book,document.querySelector('.crossing')];
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target} of entries){
        if(!isIntersecting)continue;
        target.classList.add('opened');
        observer.unobserve(target);
      }
    },{rootMargin:'0px 0px -12% 0px'});
    stops.forEach(block=>observer.observe(block));
  }
})();
