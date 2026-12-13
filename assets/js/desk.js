// One drawing, one set of objects. The full desk borrows the same DOM and
// puts it back so that the lamp, report and native focus all keep their state.
(() => {
  const root = document.documentElement;
  const desk = document.querySelector('.studio');
  const room = document.querySelector('#desk');
  const frame = room.querySelector('.room-frame');
  const text = room.querySelector('#room-text');
  const launch = document.querySelector('#desk-explore');
  const lamp = document.querySelector('#lamp');
  const go = room.querySelector('#room-go');
  const tools = [...desk.querySelectorAll('[data-spot]')];
  const motion = () => root.dataset.motion === 'on' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entries = {
    call:['显示器','AI 销售教练','客户问了价格。你会先算一笔账，还是问问他怎么选课？用一段真实的通话试一次。','试一次通话'],
    notes:['笔记本','四篇项目手记','从销售教练到试卷分析，每一篇都记下了我的一次取舍。翻开原件，看看当时的依据。','翻开手记'],
    pen:['钢笔','谁来确认？','一条报价经过核实，就可以直接对客户说吗？在手稿上勾选条件，看看结果怎么变。','给手稿打勾'],
    files:['资料夹','14 份项目档案','按能力或交付进度查找作品，核对我负责的部分、协作分工和实际交付物。','检索档案'],
    story:['窗外','从英国到上海','从埃克塞特的教育研究到上海的 AI 产品设计，沿着这幅长卷，看看我怎么把课堂观察写进产品。','展开履历'],
    coffee:['咖啡杯','约个时间聊聊','带上一个正在解决的业务问题。我们可以从如何验证第一版开始聊。','邀请面试']
  };
  const two = n => String(n).padStart(2,'0');
  const close = room.querySelector('.leave');
  const holder = document.createElement('div');
  holder.className = 'studio-slot';
  holder.setAttribute('aria-hidden','true');
  let active = -1, trigger, returning, lastRect, dwell;
  const pos = (n) => (n + tools.length) % tools.length;
  function showSpot(index) {
    if(index===active)return;
    active=pos(index);
    clearTimeout(dwell);
    const current=tools[active];
    room.dataset.spot=current.dataset.spot;
    const screen=desk.querySelector('.monitor-preview');
    screen.querySelectorAll('g').forEach(view=>view.classList.toggle('on',view.dataset.display===current.dataset.spot));
    screen.querySelector('text').textContent=['','项目手记','产品判断','项目档案','个人经历','联系张晗'][active];
    for (const item of tools) item.classList.toggle('pointed',item===current);
    const [object,title,detail,action]=entries[current.dataset.spot];
    room.querySelector('.locator').textContent=two(active+1);
    text.querySelector('.desk-object').textContent=object;
    text.querySelector('h2').textContent=title;
    text.querySelector('.room-detail').textContent=detail;
    room.querySelector('.room-position').textContent=two(active+1)+' / '+two(tools.length);
    go.querySelector('span').textContent=action;
    if(room.open)storeChanges();
    tools[0].setAttribute('aria-label',active===0?'试试销售教练':'屏幕预览 · '+title+'，编号 01 为销售教练');
    if(motion() && room.open && text.animate) {
      text.getAnimations().forEach(a=>a.cancel());
      text.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
    }
  }
  function unlock() {
    if(desk.parentElement!==frame)return;
    holder.replaceWith(desk);
    tools[0].setAttribute('aria-label','试试销售教练');
    for(const t of tools)t.classList.remove('pointed');
    if (location.hash==='#desk')history.replaceState(history.state,'',location.pathname+location.search);
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    if(lastRect && motion() && desk.animate && trigger===launch){
      const to=desk.getBoundingClientRect();
      if(to.width>0)desk.animate([{transform:fromRect(lastRect,to)},{transform:'none'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)'});
    }
    returning=null;
  }
  function fromRect(a,b){
    return 'translate3d('+(a.x-b.x)+'px,'+(a.y-b.y)+'px,0) scale('+(a.width/b.width)+')';
  }
  function enter(link=launch){
    if(room.open || !room.showModal)return;
    trigger=link;
    lastRect=null;
    const from=desk.getBoundingClientRect();
    desk.classList.remove('develop');
    desk.replaceWith(holder);
    frame.append(desk);
    const index=active>=0 ? active:0;
    active=-1;
    showSpot(index);
    window.portfolioDialog.open(room,link);
    room.scrollTop=0;
    const to=desk.getBoundingClientRect();
    if(link===launch && motion() && desk.animate && to.width>0 && from.bottom>0) {
      desk.animate([{transform:fromRect(from,to)},{transform:'none'}],{duration:285,easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }
  function exit(){
    if(!room.open) return Promise.resolve();
    if(!returning) {
      lastRect=desk.getBoundingClientRect();
      returning=window.portfolioDialog.close(room).then(ok=>{if(ok)unlock()});
    }
    return returning;
  }

  room.addEventListener('close',()=>{ if(!room.open)unlock() });
  room.addEventListener('cancel',()=>{lastRect=desk.getBoundingClientRect()});
  close.addEventListener('click',exit);
  room.querySelector('#room-light').addEventListener('click',()=>lamp.click());
  room.querySelector('.prev').addEventListener('click',()=>showSpot(active-1));
  room.querySelector('.next').addEventListener('click',()=>showSpot(active+1));
  go.addEventListener('click',()=>tools[active].click());
  room.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      showSpot(active+(event.key==='ArrowRight'?1:-1));
      go.focus({preventScroll:true});
    }
  });
  launch.addEventListener('click',()=>enter());
  document.querySelectorAll('a[href="#desk"],[data-open-desk]').forEach(link=>link.addEventListener('click',e=>{
    if(e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)return;
    e.preventDefault();
    enter(link);
  }));
  // Instant native navigation with a short ink reveal on the destination.
  // The section, controls and text remain usable throughout.
  window.jumpFromDesk = (hash, target, focus) => {
    const section=document.getElementById(hash.slice(1));
    if(!section)return;
    if (hash==='#about')document.dispatchEvent(new Event('route:arrival'));
    if (location.hash!==hash)history.pushState(null,'',hash);
    const destination=target || section;
    destination.scrollIntoView({behavior:'instant',block:'start'});
    if(!focus) {
      focus=section.querySelector('h2');
      if(focus)focus.tabIndex=-1;
    }
    focus?.focus({preventScroll:true});
    if(motion() && destination.animate) {
      const left=hash==='#selected';
      destination.animate([
        {opacity:0,transform:'perspective(1100px) translateY(12px) rotateX('+(left?'4':'0')+'deg)'},
        {opacity:1,transform:'none'}
      ],{duration:260,easing:'cubic-bezier(.2,.9,.24,1)'});
    }
  };
  // The four documents are borrowed, not copied. Listeners, user input,
  // selected tabs, image zoom and keyboard state belong to a single instance.
  const sheet=document.getElementById('desk-sheet');
  const sheetBody=sheet.querySelector('.sheet-body');
  const catalog=sheet.querySelector('#desk-catalog');
  const sections={notes:'selected',pen:'paths',files:'desk-catalog',story:'about',brief:'brief-page'};
  const brief=document.getElementById('brief-page');
  const picks=[...brief.querySelectorAll('input')];
  const counter=room.querySelector('.brief-count');
  const chosen=new Set();
  const briefBtn=room.querySelector('#room-brief');
  const candidates=picks.map(p=>p.value);
  const ruleProjects=['competitor','sales','training','exam'];
  let customSelection=false;
  const clips=window.briefExcerpts;
  const cardProjects={a1:'sales',a2:'competitor',a3:'training',a4:'exam'};
  const currentCard=()=>cardProjects[catalog.querySelector('.dc-card:not([hidden])')?.dataset.project];
  const takeaway=document.createElement('button');
  takeaway.className='folio-takeaway';
  takeaway.type='button';
  takeaway.hidden=true;
  takeaway.dataset.spot='brief';
  takeaway.setAttribute('aria-haspopup','dialog');
  takeaway.setAttribute('aria-controls','desk-sheet');
  takeaway.textContent='查看面试摘记 ↗';
  document.getElementById('selected').append(takeaway);
  function syncCollection(){
    counter.textContent=String(chosen.size);
    counter.hidden=!chosen.size;
    briefBtn.setAttribute('aria-label',chosen.size?'面试摘记，已选 '+chosen.size+' 个项目':'面试摘记');
    takeaway.hidden=!clips.snapshot().length;
    const collect=catalog.querySelector('.dc-collect');
    if(!collect)return;
    const id=currentCard();
    collect.hidden=!id;
    collect.setAttribute('aria-pressed',String(chosen.has(id)));
    collect.textContent=chosen.has(id)?'✓ 已加入面试摘记':'＋ 加入面试摘记';
  }
  function notice(id) {
    if(!candidates.includes(id) || chosen.has(id))return;
    chosen.add(id);
    syncCollection();
  }
  function removeProject(id){
    chosen.delete(id);
    syncCollection();
  }
  function drawBrief(){
    if(!chosen.size && !customSelection)notice('sales');
    for(const p of picks)p.checked=chosen.has(p.value);
    syncCollection();
    if(chosen.size)window.renderDeskBrief([...chosen]);
    else document.getElementById('desk-brief').innerHTML='<p class="bf-empty">请勾选想聊的项目，生成一页面试摘记。</p>';
  }
  document.addEventListener('portfolio:clip',e=>{
    if(e.detail.on)notice(e.detail.id);
    syncCollection();
  });
  document.addEventListener('portfolio:card',e=>{
    if(e.detail.focused && !customSelection)notice(cardProjects[e.detail.id]);
    syncCollection();
  });
  catalog.addEventListener('input',event=>{
    if(!customSelection && event.target.id==='dc-query' && catalog.querySelectorAll('.dc-tabs button:not([hidden])').length===1)notice(currentCard());
  });
  catalog.addEventListener('click',event=>{
    if(!event.target.closest('.dc-collect'))return;
    customSelection=true;
    const id=currentCard();
    if(chosen.has(id))removeProject(id);
    else notice(id);
  });
  brief.querySelector('.brief-picks').addEventListener('change',e=>{
    customSelection=true;
    if(e.target.checked)notice(e.target.value);
    else removeProject(e.target.value);
    drawBrief();
  });
  // Only the public identifier of a project is used. Never record a reader's
  // answers, pasted job descriptions, or search text in the takeaway.
  document.addEventListener('portfolio:study',event=>{
    if(!customSelection)notice(event.detail);
  });
  document.addEventListener('click',event=>{
    if(customSelection)return;
    const tab=event.target.closest('[data-study]');
    const rule=event.target.closest('[data-mode]');
    if(tab)notice(tab.dataset.study);
    if(rule)notice(ruleProjects[Number(rule.dataset.mode)]);
    if(event.target.closest('[data-coach-choice]'))notice('sales');
    if(event.target.closest('.dc-tabs button,.dc-turn button'))notice(currentCard());
    if(event.target.closest('.study .folio-source,.study .folio-material-line a'))notice(event.target.closest('.study').id.slice(6));
  });
  document.addEventListener('change',event=>{
    if(customSelection)return;
    const article=event.target.closest('.study');
    if(article)notice(article.id.slice(6));
    if(event.target.closest('.rule-toggle'))notice(ruleProjects[Number(document.querySelector('[data-mode][aria-pressed=true]').dataset.mode)]);
  });
  document.querySelectorAll('[data-spot=brief]').forEach(button=>button.addEventListener('click',()=>openSheet(button)));
  function stamp(){
    if(!chosen.size || !room.open || !motion() || !briefBtn.animate)return;
    counter.animate([{transform:'scale(.95) rotate(-12deg)',opacity:.15},{transform:'scale(1.14) rotate(2deg)',offset:.67},{transform:'none'}],{duration:270,easing:'ease-out'});
  }

  let borrowed, slot, prior;
  function restoreSheet(){
    if(!borrowed || sheet.open)return;
    if(borrowed===catalog || borrowed===brief)borrowed.hidden=true;
    else slot.replaceWith(borrowed);
    if(borrowed!==brief)stamp();
    borrowed=null;
    if(prior?.isConnected && !prior.closest('dialog:not([open])')) prior.focus({preventScroll:true});
  }
  function openSheet(tool) {
    if(sheet.open)return;
    restoreSheet();
    prior=document.activeElement;
    const id=tool.dataset.spot;
    borrowed=document.getElementById(sections[id]);
    if(!borrowed)return;
    if(borrowed===brief) {brief.hidden=false;drawBrief()}
    else if(borrowed===catalog){catalog.hidden=false;syncCollection()}
    else {
      slot=document.createElement('div');
      slot.style.height=borrowed.getBoundingClientRect().height+'px';
      borrowed.replaceWith(slot);
      sheetBody.append(borrowed);
    }
    sheet.dataset.page=id;
    sheet.querySelector('#put-back span').textContent=room.open?'回到工作台':tool===takeaway?'回到手记':'返回首页';
    sheet.querySelector('#sheet-numeral').textContent=id==='brief'?'':two(tools.indexOf(tool)+1);
    sheet.querySelector('#sheet-name').textContent=id==='brief'?'面试摘记':entries[id][0];
    window.portfolioDialog.open(sheet,tool);
    sheetBody.scrollTop=0;
  }
  function closeSheet(){window.portfolioDialog.close(sheet).then(restoreSheet)}
  sheet.querySelectorAll('header button').forEach(button=>button.addEventListener('click',closeSheet));
  sheet.addEventListener('click',event=>{
    if(event.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)closeSheet();
  });
  sheet.addEventListener('close',restoreSheet);
  window.studyInDesk=()=>{
    if(!room.open)return false;
    showSpot(1);
    if(!sheet.open)openSheet(tools[1]);
    return true;
  };
  const follow = link => {
    if(room.open)openSheet(link);
    else window.jumpFromDesk(link.hash);
  };
  for(const [index,button] of tools.entries()){
    const marker=document.createElement('span');
    marker.className='desk-pin';
    marker.setAttribute('aria-hidden','true');
    marker.textContent=two(index+1);
    button.append(marker);
    // A brief hover opens the preview. Passing over another tool while
    // reaching for the left action must not change the reader's selection.
    const highlight=()=>{if(room.open && !room.hasAttribute('data-closing') && !document.querySelector('dialog:not(#desk)[open]'))showSpot(index)};
    const hoverTarget = index===0 ? marker : button;
    hoverTarget.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse' || !room.open)return;
      clearTimeout(dwell);
      dwell=setTimeout(highlight,145);
    });
    hoverTarget.addEventListener('pointerleave',()=>clearTimeout(dwell));
    button.addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))highlight()});
    button.addEventListener('click',event=>{
      if(event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey)return;
      clearTimeout(dwell);
      if(room.open && index===0 && active>0 && event.detail && !marker.contains(event.target)) {
        // The monitor displays the current chapter. Only its 01 pin always
        // points to the call exercise.
        event.preventDefault();event.stopImmediatePropagation();go.click();return;
      }
      if(room.open && active!==index && event.detail && event.pointerType!=='mouse') {
        event.preventDefault();event.stopImmediatePropagation();showSpot(index);return;
      }
      if(room.open && active!==index)showSpot(index);
      if(['#selected','#paths','#about'].includes(button.hash) || (room.open && button.dataset.spot==='files')){
        event.preventDefault();follow(button);
      }
    },true);
  }
  document.querySelector('.hero-actions a[href="#selected"]').addEventListener('click',e=>{
    if(e.button || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)return;
    e.preventDefault();follow(e.currentTarget);
  });
  // Short gestures share the same light switch as click, touch and keyboard.
  let pull=null, inhibit=false;
  const cord=desk.querySelector('.pull');
  lamp.addEventListener('pointerdown',e=>{
    if(e.button || !e.isPrimary)return;
    inhibit=false;
    pull={id:e.pointerId, y:e.clientY, distance:0};
    lamp.setPointerCapture(e.pointerId);
  });
  lamp.addEventListener('pointermove',e=>{
    if(e.pointerId!==pull?.id)return;
    const d=Math.max(0,e.clientY-pull.y);
    pull.distance=d;
    lamp.classList.toggle('pulling',d>6);
    if(motion())cord.style.transform='translateY('+Math.min(37,d*900/desk.offsetWidth)+'px)';
  });
  function release(e){
    if(e.pointerId!==pull?.id)return;
    const toggle=pull.distance>14 && e.type==='pointerup';
    pull=null;
    lamp.classList.remove('pulling');
    cord.style.removeProperty('transform');
    if(toggle){
      lamp.click();
      inhibit=true;
    }
  }
  lamp.addEventListener('pointerup',release);
  lamp.addEventListener('pointercancel',release);
  lamp.addEventListener('click',e=>{
    if(inhibit&&e.detail){e.preventDefault();e.stopImmediatePropagation();inhibit=false}
    if(motion() && !e.detail && !pull)lamp.classList.remove('pulling');
  },true);
// Back works one sheet at a time. Store only published item identifiers
  // and view settings, never the contents of search or job description fields.
  const layers = [];
  let following = false, popping = false, pendingSave;
  const tracked = new Set(['desk','desk-sheet','studio-coach','inspect-original','invitation']);
  function snapshot(){
    const selected=document.querySelector('[data-study][aria-selected="true"]')?.dataset.study;
    return {
      layers:layers.map(d=>d.id), spot:active, lit:root.classList.contains('lit'),
      sheet:sheet.dataset.page, y:sheetBody.scrollTop, included:[...chosen], customSelection, clips:clips.snapshot(),
      rule:document.querySelector('[data-mode][aria-pressed="true"]')?.dataset.mode,
      confirmed:document.querySelector('.rule-toggle input').checked,
      year:document.querySelector('[data-route][aria-selected="true"]')?.dataset.route,
      project:catalog.querySelector('[aria-selected="true"]')?.id,
      study:selected, sample:document.querySelector('#study-'+selected+' input:checked')?.value,
      scene:document.querySelector('[data-coach-scene][aria-pressed="true"]')?.dataset.coachScene
    };
  }
  function saveDesk(){
    if(!layers.length || following || popping)return;
    try { history.replaceState({...history.state,workbench:snapshot()},''); } catch {}
  }
  function storeChanges(){
    if (!room.open || following || popping)return;
    clearTimeout(pendingSave);
    pendingSave=setTimeout(saveDesk,90);
  }
  document.addEventListener('change',storeChanges);
  document.addEventListener('click',storeChanges);
  document.addEventListener('keydown',storeChanges);
  catalog.addEventListener('input',storeChanges);
  sheetBody.addEventListener('scroll',storeChanges,{passive:true});
  function pushLayer(dialog){
    if(!tracked.has(dialog.id) || !room.open || following || layers.includes(dialog))return;
    if(popping) {
      window.addEventListener('popstate',()=>{if(dialog.open)pushLayer(dialog)},{once:true});
      return;
    }
    saveDesk();
    layers.push(dialog);
    try { history.pushState({...history.state,workbench:snapshot()},''); }
    catch {layers.pop()}
  }
  function removeLayer(dialog){
    if(following || layers.at(-1)!==dialog)return;
    saveDesk();
    layers.pop();
    if(history.state?.workbench?.layers.at(-1)!==dialog.id)return;
    popping=true;
    history.back();
  }
  document.addEventListener('portfolio:layer',e=>{
    if(e.detail.entering)pushLayer(e.detail.dialog);
    else removeLayer(e.detail.dialog);
  });
  async function restore(state) {
    if(popping){popping=false;saveDesk();return}
    if(following)return;
    clearTimeout(pendingSave);
    following=true;
    try {
      const ids=state?.layers || [];
      let common=0;
      while(common<layers.length && layers[common].id===ids[common])common++;
      while(layers.length>common){
        const d=layers.pop();
        await window.portfolioDialog.close(d);
        if(d===sheet)restoreSheet();
        if(d===room)unlock();
      }
      if(!state || ids.length===common)return;
      if(state.lit!==root.classList.contains('lit'))lamp.click();
      if(!room.open)enter(launch);
      if(!chosen.size && !customSelection){
        for(const key of state.clips||[])clips.select(key);
        for(const id of state.included||[])notice(id);
        customSelection=Boolean(state.customSelection);
      }
      if(tools[state.spot])showSpot(state.spot);
      for(const id of ids.slice(common)){
        if(id==='desk-sheet'){
          const tool=state.sheet==='brief'?briefBtn:tools.find(el=>el.dataset.spot===state.sheet);
          if(!tool)break;
          openSheet(tool);
          if(state.sheet==='pen'){
            document.querySelector('[data-mode="'+state.rule+'"]')?.click();
            const box=document.querySelector('.rule-toggle input');
            if(box.checked!==state.confirmed)box.click();
          } else if(state.sheet==='notes'){
            document.getElementById('choose-'+state.study)?.click();
            const fields=borrowed.querySelectorAll('.study:not([hidden]) input');
            [...fields].find(i=>i.value===state.sample)?.click();
          } else if(state.sheet==='story'){
            document.querySelector('[data-route="'+state.year+'"]')?.click();
          } else if(state.sheet==='files' && state.project) {
            const saved=document.getElementById(state.project);
            if(saved && catalog.contains(saved) && !saved.hidden)saved.click();
          }
          sheetBody.scrollTop=state.y||0;
        } else if(id==='studio-coach'){
          (sheet.open?document.querySelector('[data-start-coach]'):tools[0]).click();
          document.querySelector('[data-coach-scene="'+state.scene+'"]')?.click();
        } else if(id==='inspect-original'){
          document.querySelector('.study:not([hidden]) a[aria-controls="inspect-original"]')?.click();
        } else if(id==='invitation')tools[5].click();
        const d=document.getElementById(id);
        if(d?.open)layers.push(d);
      }
    } finally {following=false}
  }
  addEventListener('popstate',e=>restore(e.state?.workbench));
  addEventListener('pagehide',saveDesk);
  document.addEventListener('click',event=>{
    if (!room.open || !event.target.closest('a[href]'))return;
    saveDesk();
  },true);
  function fromURL(){
    if(location.hash!=='#desk' || room.open || following)return;
    history.replaceState(history.state,'',location.pathname+location.search);
    enter(document.querySelector('.site-brand'));
  }
  addEventListener('hashchange',fromURL);
  if(history.state?.workbench){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>restore(history.state.workbench),{once:true});
    else restore(history.state.workbench);
  } else fromURL();
})();
