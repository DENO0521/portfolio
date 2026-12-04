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
  opener.addEventListener('click', () => {
    menu.showModal();
    opener.setAttribute('aria-expanded', 'true');
  });
  menu.querySelector('.site-menu-close').addEventListener('click', () => menu.close());
  menu.addEventListener('click', event => { if (event.target.closest('a')) menu.close(); });
  menu.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
  matchMedia('(max-width:820px)').addEventListener('change', event => {
    if (!event.matches && menu.open) menu.close();
  });
})();

(()=>{
  // Specular border cursor tracking across all .spec-card + 3D tilt on .project-cover
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.querySelectorAll('.spec-card').forEach(card=>{
      const isCover=card.classList.contains('project-cover');
      let pending=0,cx=0,cy=0;
      card.addEventListener('pointermove',e=>{
        if(document.documentElement.dataset.motion==='off')return;
        cx=e.clientX;cy=e.clientY;
        if(pending)return;
        pending=requestAnimationFrame(()=>{
          pending=0;
          const b=card.getBoundingClientRect();
          const x=cx-b.left,y=cy-b.top;
          card.style.setProperty('--mx',x+'px');
          card.style.setProperty('--my',y+'px');
          if(isCover){
            const px=Math.max(0,Math.min(x/b.width,1)),py=Math.max(0,Math.min(y/b.height,1));
            card.style.setProperty('--pointer-x',px*100+'%');
            card.style.setProperty('--pointer-y',py*100+'%');
            card.style.setProperty('--tilt-x',(py-.5)*-6+'deg');
            card.style.setProperty('--tilt-y',(px-.5)*6+'deg');
          }
        });
      });
      if(isCover){
        card.addEventListener('pointerleave',()=>{
          if(pending)cancelAnimationFrame(pending);pending=0;
          card.style.setProperty('--tilt-x','0deg');
          card.style.setProperty('--tilt-y','0deg');
        });
      }
    });
  }

})();
/* Scroll progress, nav morph, reveal & metric counters */
(()=>{
  const root=document.documentElement;
  const motionOff=()=>root.dataset.motion==='off';
  const nav=document.getElementById('nav');
  const bar=document.getElementById('scroll-bar');
  const onScroll=()=>{
    const y=scrollY;
    nav.classList.toggle('scrolled',y>24);
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    bar.style.setProperty('--p',Math.min(1,Math.max(0,y/max)).toFixed(4));
  };
  onScroll();addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);

  const items=[...document.querySelectorAll('[data-reveal]')];
  function count(el){
    if(el.dataset.done)return;el.dataset.done='1';
    const target=parseFloat(el.dataset.count),dec=+(el.dataset.decimals||0);
    const suffix=el.querySelector('small')?el.querySelector('small').outerHTML:'';
    if(motionOff())return;
    const start=performance.now(),dur=1300;
    const step=now=>{
      const t=motionOff()?1:Math.min(1,(now-start)/dur),e=1-Math.pow(1-t,4);
      el.innerHTML=(target*e).toFixed(dec)+suffix;
      if(t<1)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if(!('IntersectionObserver' in window)){items.forEach(i=>i.classList.add('in'));return;}
  const io=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(!e.isIntersecting)continue;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(e.target);
    }
  },{threshold:.1,rootMargin:'0px 0px -5% 0px'});
  items.forEach(i=>io.observe(i));
})();
