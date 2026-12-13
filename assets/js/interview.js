/* This module runs before site.js so these native dialogs share the site's
   motion preference, focus return, and Escape handling. Input stays in memory. */
(() => {
  if (!window.HTMLDialogElement || !window.portfolioSearch) return;
  const icon = (path) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const icons = {
    close:icon('M5 5 19 19M19 5 5 19'), arrow:icon('M4 12h16m-6-6 6 6-6 6'),
    enter:icon('M5 12 12 5 19 12M12 5v15'),
    copy:icon('M8 8h12v13H8zM4 16H3V3h12v1'),
    mail:icon('M3 5h18v14H3zM3 6l9 7 9-7'),
    phone:icon('M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5q-1 2-5 1Q4 17 3 6q0-2 1-3z'),
    external:icon('M5 19 19 5M6 5h13v13'),
    search:icon('M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l5 5')
  };
  const all = window.portfolioIndex;
  document.querySelectorAll('[data-interview]').forEach(b=>{
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-controls',b.dataset.interview==='contact'?'invitation':'interview');
  });
  const get = id => all.find(item => item.id === id);
  const questionIds = ['fit','build','tradeoff','impact','knowledge-plan','evaluation'];
  const interview = document.createElement('dialog');
  interview.id = 'interview';
  interview.className = 'paper-dialog';
  interview.setAttribute('aria-label','问张晗，查项目');
  interview.innerHTML = [
    '<div class="paper-top"><div role="group" aria-label="查询方式" class="paper-switch"><button type="button" data-page="ask" aria-pressed="true">问我项目</button><button type="button" data-page="job" aria-pressed="false">对照岗位</button></div>',
    '<button type="button" class="paper-close" data-dismiss aria-label="关闭项目问答">'+icons.close+'</button></div>',
    '<div class="paper-scroll">',
    '<section id="ask-page"><form class="paper-form" role="search" aria-label="搜索项目回答"><label for="cv-ask" class="read-only">查阅张晗的项目回答</label>',
    icons.search+'<input type="search" id="cv-ask" maxlength="200" autocomplete="off" placeholder="想了解我的哪段经历？" enterkeyhint="search" spellcheck="false">',
    '<button aria-label="查看回答" type="submit">'+icons.enter+'</button></form>',
    '<div class="paper-answer" aria-live="polite" aria-atomic="true"></div></section>',
    '<section id="job-page" hidden><form class="job-form">',
    '<label for="job-text">用你的岗位要求，找到相关作品</label>',
    '<textarea id="job-text" maxlength="4000" placeholder="粘贴职位描述，或选择下方示例。" autocomplete="off" spellcheck="false"></textarea>',
    '<div class="job-controls"><button type="button" data-try="app">企业 AI 产品</button><button type="button" data-try="edu">教育科技</button><button type="button" data-try="agent">智能体</button></div>',
    '<div class="job-submit"><span>仅在本机检索，不上传或保存输入。</span><button type="submit">查找项目 '+icons.arrow+'</button></div></form>',
    '<div class="role-results" aria-live="polite" aria-atomic="true"></div></section></div>',
    '<div class="paper-end"><a href="assets/daniel-zhang.pdf" download="张晗-AI产品简历.pdf">下载一页简历 ↓</a><button type="button" data-intro>邀请面试 '+icons.external+'</button></div>'
  ].join('');
  const contact=document.createElement('dialog');
  contact.className='paper-dialog invite-sheet';
  contact.id='invitation';
  contact.setAttribute('aria-labelledby','invitation-title');
  const mail='994415182@qq.com';
  const phone='18055390909';
  const mailto='mailto:'+mail+'?subject='+encodeURIComponent('面试邀请 · 张晗')+'&body='+encodeURIComponent('张晗，你好！\n\n看了你的作品集，想约你聊聊我们团队的岗位。\n\n公司与岗位：\n想聊的项目：\n建议时间与面试方式：\n\n期待你的回复。');
  contact.innerHTML=[
    '<div class="paper-top"><span class="paper-label">Daniel Zhang　/　上海</span><button type="button" data-dismiss class="paper-close" aria-label="关闭联系方式">'+icons.close+'</button></div>',
    '<div class="invite-body"><h2 id="invitation-title">约个时间聊聊。</h2>',
    '<p>欢迎带着具体的岗位或项目来聊。可以通过邮件约时间，也可以直接给我打电话。</p>',
    '<div class="invite-line"><a href="mailto:'+mail+'">'+icons.mail+mail+'</a><button data-copy="'+mail+'">复制邮箱 '+icons.copy+'</button></div>',
    '<div class="invite-line"><a href="tel:'+phone+'">'+icons.phone+'180 5539 0909</a><button data-copy="'+phone+'">复制号码 '+icons.copy+'</button></div>',
    '<p class="copy-note" role="status"></p>',
    '<div class="invite-actions"><a class="btn btn-primary" href="'+mailto+'">写面试邀请 '+icons.external+'</a><a class="link-arrow" href="assets/daniel-zhang.pdf" download="张晗-AI产品简历.pdf">下载简历 ↓</a></div></div>'
  ].join('');
  document.body.append(interview,contact);

  const input=interview.querySelector('#cv-ask');
  const description=interview.querySelector('#job-text');
  const result=interview.querySelector('.paper-answer');
  const roles=interview.querySelector('.role-results');
  const scroll=interview.querySelector('.paper-scroll');
  const status=contact.querySelector('.copy-note');
  const el=(tag,cls,text)=>{
    const item=document.createElement(tag);
    if (cls) item.className=cls;
    if (text) item.textContent=text;
    return item;
  };
  function link(label,href){
    const a=el('a','paper-source',label);
    a.href=href;
    a.insertAdjacentHTML('beforeend',icons.external);
    if(href.endsWith('.pdf')) a.download='张晗-AI产品简历.pdf';
    return a;
  }
  function promptButton(item){
    const b=el('button','paper-prompt',item.title);
    b.type='button';
    b.insertAdjacentHTML('beforeend',icons.arrow);
    b.addEventListener('click',()=>{
      input.value=item.title;
      render([item]);
      result.querySelector('h2').focus({preventScroll:true});
    });
    return b;
  }
  function render(items){
    const entry=items && items[0];
    result.replaceChildren();
    const title=el('h2','',entry?entry.title:items?'暂时没查到对应记录。':'从哪一题开始？');
    title.tabIndex=-1;
    if(entry){
      const bar=el('div','answer-bar');
      bar.append(el('span','paper-label','履历与项目检索'));
      const reset=el('button','', '换个问题');
      reset.type='button';
      reset.addEventListener('click',()=>{input.value='';render();input.focus()});
      bar.append(reset);
      result.append(bar,title,el('p','',entry.answer));
      if(entry.note) result.append(el('p','',entry.note));
      const sources=el('div','paper-sources');
      entry.refs.forEach(([label,href])=>sources.append(link(label,href)));
      result.append(sources,el('h3','paper-label',items.length>1?'相关问题':'接着问'));
    } else {
      result.append(title,el('p','paper-guide',items?
        '试试项目名或关键词。薪资、到岗时间等个人安排，欢迎直接联系。':
        '从我的 14 份项目档案和履历中检索整理好的回答，每条都附有出处。'));
    }
    const next=entry?[...new Set([...items.slice(1),...entry.next.map(get)])].slice(0,3):questionIds.map(get);
    for(const item of next)result.append(promptButton(item));
    scroll.scrollTop=0;
  }
  const ask=query=>{
    const q=query.trim();
    input.value=q;
    if (!q) {render();input.focus();return}
    const exact=all.find(item=>item.title===q);
    render(exact?[exact]:window.portfolioSearch.ask(q));
  };
  interview.querySelector('.paper-form').addEventListener('submit',e=>{
    e.preventDefault();
    ask(input.value);
    if(input.value)result.querySelector('h2').focus({preventScroll:true});
  });
  input.addEventListener('input',()=>{if(!input.value)render()});

  const samples={
    app:'负责企业 AI 工具从 0 到 1 的产品设计、用户访谈和独立开发，推动跨部门交付。',
    edu:'教育科技产品经理，负责教研需求分析、PRD 与数据标准，搭建知识库并参与用户研究。',
    agent:'负责销售智能体的需求分析、提示词和大模型 API 调用，能设计人工复核与异常处理流程。'
  };
  function showRole(){
    const text=description.value.trim();
    description.form.classList.toggle('has-result',Boolean(text));
    roles.replaceChildren();
    if(!text){description.focus();return}
    const {matches,gaps}=window.portfolioSearch.job(text);
    const heading=el('div','answer-bar');
    heading.append(el('h3','paper-label',matches.length?'按关键词找到 '+matches.length+' 个相关项目':'没有找到对应的项目记录'));
    roles.append(heading);
    if(matches.length){
      const transfer=el('button','transfer','复制项目摘要');
      transfer.type='button';
      const hint=el('div','copy-feedback');
      hint.setAttribute('role','status');
      heading.append(transfer);roles.append(hint);
      transfer.addEventListener('click',async()=>{
        // Share only portfolio records. Never transfer pasted requirements or private notes.
        const summary=['张晗 Daniel ｜ AI 应用产品 · 上海','现任三陶 AI 学科产品架构师，英国埃克塞特大学硕士。'];
        for(const {entry} of matches){
          const url=new URL(entry.refs[0][1],'https://hanielbowlong.tech/');
          summary.push('',entry.example,url.href);
        }
        summary.push('','作品集  https://hanielbowlong.tech/');
        const text=summary.join('\n');
        try {
          await navigator.clipboard.writeText(text);
          hint.textContent='已复制相关项目与公开链接，不含职位原文。';
        } catch {
          const area=el('textarea','summary-output');
          area.readOnly=true;area.value=text;
          area.setAttribute('aria-label','项目摘要，可手动复制');
          hint.replaceChildren(area);area.focus();area.select();
        }
      });
    }
    for(const {entry,keywords} of matches){
      const row=link('',entry.refs[0][1]);
      const item=el('div','');
      item.append(el('small','',keywords.slice(0,4).join(' · ')),el('strong','',entry.example));
      row.prepend(item);
      roles.append(row);
    }
    if(gaps.length)roles.append(el('p','role-gaps','面谈时可进一步确认　'+gaps.slice(0,6).join('、')));
    roles.append(el('p','paper-guide',matches.length?'根据项目关键词检索，不对候选人打分。':'可以换成具体任务，例如协同研发交付课程推荐。'));
    const reset=el('button','role-clear','清除岗位描述');
    reset.type='button';
    reset.addEventListener('click',()=>{description.value='';showRole();scroll.scrollTop=0});
    roles.append(reset);
    // Align to the controls or to the first result without cutting a control in half.
    scroll.scrollTop=0;
    const area=scroll.getBoundingClientRect();
    if(roles.getBoundingClientRect().top>area.bottom-225){
      scroll.scrollTop=interview.querySelector('.job-submit').getBoundingClientRect().top-area.top;
    }
  }
  interview.querySelectorAll('[data-try]').forEach(btn=>btn.addEventListener('click',()=>{
    description.value=samples[btn.dataset.try];showRole();
  }));
  interview.querySelector('.job-form').addEventListener('submit',e=>{e.preventDefault();e.submitter?.focus();showRole()});
  description.addEventListener('input',()=>{roles.replaceChildren();description.form.classList.remove('has-result')});
  function switchPage(id){
    if(id==='ask' && !result.firstChild)render();
    interview.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.page===id)));
    interview.querySelector('#ask-page').hidden=id!=='ask';
    interview.querySelector('#job-page').hidden=id!=='job';
    scroll.scrollTop=0;
  }
  interview.querySelectorAll('[data-page]').forEach(btn=>btn.addEventListener('click',()=>switchPage(btn.dataset.page)));
  const openAsk=(page,q)=>{
    switchPage(page);
    if(page==='ask')ask(q||'');
    window.portfolioDialog.open(interview);
    if(page==='ask' && !q && matchMedia('(pointer:fine)').matches)input.focus();
    if(q) result.querySelector('h2').focus({preventScroll:true});
    scroll.scrollTop=0;
  };
  const invite=trigger=>{
    status.textContent='';
    window.portfolioDialog.open(contact,trigger instanceof Element ? trigger : trigger?.currentTarget);
  };
  interview.querySelector('[data-intro]').addEventListener('click', invite);
  for(const dialog of [interview,contact]){
    const close=()=>window.portfolioDialog.close(dialog);
    dialog.querySelector('[data-dismiss]').addEventListener('click',close);
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)close();
    });
  }
  contact.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      status.textContent=b.dataset.copy===phone?'号码已复制':'邮箱已复制';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(b.previousElementSibling);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      status.textContent='已选中，可使用系统复制操作。';
    }
  }));
  // Leave all ordinary links (including Ctrl/Cmd-click) intact.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.shiftKey||event.metaKey||event.button)return;
    const trigger=event.target.closest('[data-interview]');
    if(!trigger)return;
    event.preventDefault();
    if(trigger.dataset.interview==='contact')invite(trigger);
    else openAsk(trigger.dataset.interview,trigger.dataset.query);
  });
  interview.addEventListener('close',()=>{
    description.form.classList.remove('has-result');description.value='';input.value='';roles.replaceChildren();result.replaceChildren();
  });
  document.querySelector('.ask-inline')?.addEventListener('submit',e=>{
    e.preventDefault();const field=e.currentTarget.querySelector('input');
    openAsk('ask',field.value);field.value='';
  });
  // Same-document navigation must release the modal before scrolling to an exhibit.
  interview.addEventListener('click', async event=>{
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button)return;
    const target=new URL(link.href);
    if(!target.hash||target.origin!==location.origin||target.pathname!==location.pathname)return;
    event.preventDefault();
    if(!await window.portfolioDialog.close(interview))return;
    if(location.hash!==target.hash) {
      location.hash=target.hash;
      return;
    }
    // Re-open disclosures even if the current fragment didn't change.
    document.dispatchEvent(new Event('portfolio:revisit'));
    document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView();
  });
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
      e.preventDefault();openAsk('ask');
    }
  });
})();
