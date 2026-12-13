// Coordinates refer to the original PNGs. The overlays never change the source image.
(() => {
  const book = document.querySelector('.sketchbook');
  const caseBox = document.getElementById('case-lightbox');
  if ((!book && !caseBox) || !window.HTMLDialogElement?.prototype.showModal) return;

  // center x, center y, width to keep visible. Lines are [x1, x2, baseline].
  const calls = [
    { file:'a1-input', label:'05:12 询价', title:'“怎么合作呢？合作模式和费用”',
      origin:'通话转写 · 2026.09.04', note:'第 5 分钟，客户主动问起报价。', size:[1200,3297],
      focus:[737,1207,300], lines:[[607,869,1219]], max:1.42 },
    { file:'a1-action', label:'16:09 顾虑', title:'“上上试试，因为不知道课程”',
      origin:'行动建议 · 2026.09.06', note:'报告建议直接约课程试听或线上演示。', size:[1060,377],
      focus:[497,262,240], lines:[[438,594,272],[844,994,272]] },
    { file:'a1-checklist', label:'19:12 跟进', title:'“看看您给我发的这些资料和图片”',
      origin:'质检清单 · 2026.09.06', note:'第 5 项已发资料，第 6 项还没定下日期。', size:[1060,623],
      focus:[594,396,283], lines:[[536,719,406],[754,826,451]] }
  ];
  const rows = [[4,17],[5,4],[8,14]].map(([number, lesson]) => ({
    file:'a4-chemistry-mapping', label:'第 ' + number + ' 题', number,
    title:'D-CHEM-00' + number + '　→　第 ' + lesson + ' 招',
    origin:'化学知识库 · 原表摘录', note:'从左到右核对题目编号、题号和课程讲次。', size:[1388,163],
    focus:[140,number*18+9,291], lines:[[2,85,number*18+17.5],[195,lesson<10?270:278,number*18+17.5]]
  }));
  const status = ['已确认','待确认','待补'].map((label,i)=>({
    file:'a2-comparison-20260910', label, origin:'决策对比 · 2026.09.10',
    title:'“规模”标签 · ' + label + ' ' + [0,1,4][i] + ' 家',
    note:'此处只统计“规模”一个标签。资料库共有 14 个标签。', size:[1440,1113],
    focus:[1256,367,240], lines:[[1168+65*i,1216+65*i,378]]
  }));
  const other = [
    { file:'a3-workflow', origin:'岗位 AI 培训', title:'工作流练习 · 第 40 页', size:[1920,1080] },
    { file:'a4-course-prototype', origin:'试卷分析与课程推荐', title:'课程推荐原型 · 示例数据', size:[395,768] }
  ];
  function getSet(link) {
    const file = new URL(link.href).pathname.split('/').pop().replace(/\.png$/i,'');
    const group = [calls,rows,status].find(group=>group.some(item=>item.file===file));
    if (!group) {
      const item = other.find(entry=>entry.file===file);
      return item ? [[item],0] : null;
    }
    const option = link.closest('.folio-note')?.querySelector('.folio-options input:checked');
    const selected = group === calls ? group.findIndex(item=>item.file===file) :
      group === rows ? group.findIndex(item=>item.number===Number(option?.value)) :
      ['confirmed','pending','empty'].indexOf(option?.value);
    return [group, Math.max(0,selected)];
  }
  function marking(item) {
    if (!item.lines) return '';
    const strokes = item.lines.map(([start,end,y]) => {
      const span = end-start;
      const h = item.file === 'a1-input' ? 22 : 14;
      return '<rect x="'+start+'" y="'+(y-h-1)+'" width="'+span+'" height="'+h+'" />' +
        '<path vector-effect="non-scaling-stroke" d="M'+start+' '+y+
        'q '+span*.45+' -1.5 '+span+' 0 m '+(-span*.14)+' 1.1 q '+(-span*.25)+' -0.6 '+(-span*.51)+' 0"/>';
    }).join('');
    return '<svg aria-hidden="true" class="inspect-ink" viewBox="0 0 '+item.size.join(' ')+'" preserveAspectRatio="none">'+strokes+'</svg>';
  }
  function panByDragging(area) {
    let start;
    area.addEventListener('pointerdown', e=>{
      if (e.pointerType!=='mouse' || e.button || !e.isPrimary) return;
      start = [e.clientX+area.scrollLeft, e.clientY+area.scrollTop];
      area.setPointerCapture(e.pointerId);
    });
    area.addEventListener('pointermove',e=>{
      if (start && area.hasPointerCapture(e.pointerId)) area.scrollTo(start[0]-e.clientX,start[1]-e.clientY);
    });
    area.addEventListener('lostpointercapture',()=>{ start = null; });
  }

  if (book) setupNotebook();
  function setupNotebook() {
    const dialog = document.createElement('dialog');
    dialog.id='inspect-original';
    dialog.setAttribute('aria-labelledby','inspect-title');
    dialog.setAttribute('aria-describedby','inspect-note');
    dialog.innerHTML = `
      <div class="inspect-head">
        <div class="inspect-origin"></div>
        <button class="inspect-save" type="button" aria-pressed="false">
          <svg viewBox="0 0 20 24" aria-hidden="true"><path d="M3 2H17V21L10 16L3 21Z"/><path d="M6 9l3 3 5-6"/></svg>
          <span aria-live="polite">摘录</span>
        </button>
        <a class="inspect-direct" href="assets/evidence/a1-action.png" target="_blank" rel="noopener" aria-label="在新标签页打开原图">打开原图 ↗</a>
        <button type="button" class="inspect-close" autofocus aria-label="关闭原件查看器">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
        </button>
      </div>
      <div class="inspect-selection" role="group" aria-label="选择要核对的位置"></div>
      <div class="inspect-reading" aria-live="polite" aria-atomic="true">
        <h2 id="inspect-title"></h2><p id="inspect-note"></p>
      </div>
      <div class="inspect-stage">
        <div class="inspect-view" tabindex="0" role="region" aria-label="原图，可拖动或使用方向键移动">
          <div class="inspect-paper"><img draggable="false" alt=""><div class="inspect-mark"></div></div>
        </div>
      </div>
      <div class="inspect-tools">
        <button type="button" class="inspect-target"><svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 0v5m0 14v5M0 12h5m14 0h5"/></svg>定位原文</button>
        <button type="button" class="inspect-fit">全图</button>
        <button type="button" class="inspect-minus" aria-label="缩小">−</button>
        <button type="button" class="inspect-scale" aria-label="恢复原始尺寸" title="恢复原始尺寸"></button>
        <button type="button" class="inspect-plus" aria-label="放大">＋</button>
      </div>`;
    document.body.append(dialog);
    const find = selector => dialog.querySelector(selector);
    const view = find('.inspect-view'), sheet = find('.inspect-paper'), image = find('img');
    const strip = find('.inspect-selection'), locate = find('.inspect-target');
    let items, current, opener, ratio = 1, mode, buttons;
    function render(zoom, point, style) {
      mode = style;
      const [width,height] = current.size;
      const min = Math.min(view.clientWidth/width,view.clientHeight/height,1);
      ratio = Math.min(3, Math.max(min,zoom));
      sheet.style.width=width*ratio+'px';
      sheet.style.height=height*ratio+'px';
      view.scrollTo(point[0]*ratio-view.clientWidth/2,point[1]*ratio-view.clientHeight/2);
      find('.inspect-scale').textContent = Math.round(ratio*100)+'%';
      find('.inspect-minus').setAttribute('aria-disabled',String(ratio<=min));
      find('.inspect-plus').setAttribute('aria-disabled',String(ratio>=3));
      view.classList.toggle('is-pannable',view.scrollWidth>view.clientWidth || view.scrollHeight>view.clientHeight);
      sheet.classList.toggle('is-overview', style==='fit');
    }
    function home() {
      if (!current.focus) return fit();
      render(Math.min(current.max || 2, (view.clientWidth-14)/current.focus[2]),current.focus,'focus');
    }
    function fit() { render(0, [0,0], 'fit'); }
    function adjust(scale) {
      const center = [(view.scrollLeft+Math.min(view.clientWidth,sheet.offsetWidth)/2)/ratio,
                      (view.scrollTop+Math.min(view.clientHeight,sheet.offsetHeight)/2)/ratio];
      render(scale,center,'manual');
    }
    const save=find('.inspect-save');
    let fragment;
    function updateClip() {
      save.hidden=!window.briefExcerpts;
      if(save.hidden)return;
      const selected=window.briefExcerpts.selected(fragment);
      save.setAttribute('aria-pressed',String(selected));
      save.setAttribute('aria-label',selected?'移除这条摘录':'将原文和追问加入面试摘记');
      save.title=save.getAttribute('aria-label');
      save.querySelector('span').textContent=selected?'已摘录':'摘录';
    }
    save.addEventListener('click',()=>{
      const on=!window.briefExcerpts.selected(fragment);
      const id=window.briefExcerpts.select(fragment,on);
      if(!id)return;
      updateClip();
      document.dispatchEvent(new CustomEvent('portfolio:clip',{detail:{id,on}}));
    });
    function show(index) {
      current = items[index];
      fragment=current.file+((items===rows || items===status)?'-'+index:'');
      updateClip();
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      const url = new URL(current.file+'.png',opener.href).href;
      const [kind,date]=current.origin.split(' · ');
      const origin=find('.inspect-origin');
      origin.textContent=kind;
      if(date){
        const sub=document.createElement('span');
        sub.textContent=date;
        origin.append(sub);
      }
      find('#inspect-title').textContent=current.title;
      find('#inspect-note').textContent=current.note || '';
      find('.inspect-direct').href=url;
      locate.hidden = !current.focus;
      find('.inspect-stage').classList.toggle('compact',items===rows);
      image.alt=current.origin+'，'+current.title;
      image.src=url;
      find('.inspect-mark').innerHTML=marking(current);
      if (dialog.open) home();
    }
    function open(link,set) {
      opener=link;
      items=set[0];
      strip.hidden=items.length===1;
      buttons=items.map((item,index)=>{
        const button=document.createElement('button');
        button.type='button';
        button.textContent=item.label || item.title;
        button.addEventListener('click',()=>show(index));
        return button;
      });
      strip.replaceChildren(...buttons);
      show(set[1]);
      link.focus({preventScroll:true});
      window.portfolioDialog.open(dialog,link.querySelector('img') || link);
      home();
    }
    for (const link of book.querySelectorAll('a[href$=".png"]')) {
      if (!getSet(link)) continue;
      link.setAttribute('aria-haspopup','dialog');
      link.setAttribute('aria-controls',dialog.id);
      link.addEventListener('click',event=>{
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !window.portfolioDialog) return;
        const set=getSet(link);
        if (!set) return;
        event.preventDefault();
        open(link,set);
      });
    }
    function close() { window.portfolioDialog.close(dialog); }
    find('.inspect-close').addEventListener('click',close);
    locate.addEventListener('click',home);
    find('.inspect-fit').addEventListener('click',fit);
    find('.inspect-minus').addEventListener('click',()=>adjust(ratio/1.4));
    find('.inspect-scale').addEventListener('click',()=>adjust(1));
    find('.inspect-plus').addEventListener('click',()=>adjust(ratio*1.4));
    strip.addEventListener('keydown',event=>{
      const index=buttons.indexOf(event.target);
      const next={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:items.length-1}[event.key];
      if (next===undefined) return;
      event.preventDefault();
      const button=buttons[(next+items.length)%items.length];
      button.focus();
      button.click();
    });
    dialog.addEventListener('click',event=>{
      if (event.target!==dialog) return;
      const bounds=dialog.getBoundingClientRect();
      if(event.clientX<bounds.left || event.clientX>bounds.right ||
        event.clientY<bounds.top || event.clientY>bounds.bottom) close();
    });
    dialog.addEventListener('close',()=>{
      if (!dialog.open && opener?.isConnected) opener.focus({preventScroll:true});
    });
    panByDragging(view);
    if(window.ResizeObserver) new ResizeObserver(()=>{
      if(!dialog.open) return;
      if(mode==='fit') fit(); else if(mode==='focus') home();
    }).observe(view);
  }
  // Keep the casebook's existing zoom, dialog and native link fallback. Add
  // a thin overlay sized to the actual image, including any letterboxing.
  if (caseBox) {
    const view = caseBox.querySelector('.image-viewport');
    const image = view.querySelector('img');
    const zoom = caseBox.querySelector('.zoom');
    const guide = document.createElement('div');
    guide.className = 'inspect-guide';
    guide.innerHTML = '<span></span><a href="assets/evidence/a1-action.png" target="_blank" rel="noopener">打开原图 ↗</a>';
    view.before(guide);
    const overlay = document.createElement('div');
    overlay.className = 'inspect-overlay';
    view.append(overlay);
    panByDragging(view);
    image.draggable=false;
    let item;
    function position(center) {
      if (!item || !image.complete || image.naturalWidth!==item.size[0] || image.naturalHeight!==item.size[1]) return;
      const w=image.offsetWidth, h=image.offsetHeight, x=image.offsetLeft, y=image.offsetTop;
      Object.assign(overlay.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
      if (center) view.scrollTo(x+item.focus[0]*w/item.size[0]-view.clientWidth/2,
                              y+item.focus[1]*h/item.size[1]-view.clientHeight/2);
    }
    function select(next) {
      item=next;
      overlay.innerHTML=marking(item);
      for(const button of guide.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.textContent===item.label));
      }
      position(true);
    }
    image.addEventListener('load',()=>position(true));
    if (window.ResizeObserver) new ResizeObserver(()=>position(false)).observe(image);
    zoom.addEventListener('click',()=>position(view.hasAttribute('data-zoomed')));
    for (const link of document.querySelectorAll('.cases-page .artifact-frame')) {
      link.addEventListener('click', event=>{
        if (!event.defaultPrevented || !caseBox.open) return;
        const set=getSet(link);
        guide.querySelector('a').href=link.href;
        guide.firstElementChild.replaceChildren();
        item=null;
        overlay.replaceChildren();
        overlay.removeAttribute('style');
        if (!set || !set[0][0].focus) return;
        const choices = set[0].filter(entry=>entry.file===set[0][set[1]].file);
        guide.firstElementChild.append('定位');
        for (const choice of choices) {
          const button=document.createElement('button');
          button.type='button';
          button.textContent=choice.label;
          button.addEventListener('click',()=>{
            if (!view.hasAttribute('data-zoomed')) zoom.click();
            select(choice);
          });
          guide.firstElementChild.append(button);
        }
        select(choices[0]);
      });
    }
  }
})();
