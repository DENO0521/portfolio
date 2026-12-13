(() => {
  'use strict';
  const mount = () => {
    const root = document.getElementById('desk-catalog');
    if (!root || root.dataset.ready) return;
    const catalog = (window.portfolioIndex || []).filter(entry => entry.name);
    root.dataset.ready = 'true';
    if (!catalog.length) {
      const link = document.createElement('a');
      link.href = 'projects.html#atlas';
      link.textContent = '打开全部项目档案 ↗';
      root.append(link);
      return;
    }
    root.innerHTML = `
      <div class="dc-layout">
        <div class="dc-index">
          <div class="dc-head"><h2>项目索引</h2><span class="dc-count" role="status"></span></div>
          <div class="dc-search"><label for="dc-query">搜索项目</label><input id="dc-query" type="search" placeholder="项目名、技能或工具" autocomplete="off"><button type="button" class="dc-clear" aria-label="清空搜索" hidden>×</button></div>
          <div class="dc-tabs" role="tablist" aria-label="项目索引"></div>
        </div>
        <div class="dc-preview">
          <div class="dc-card" role="tabpanel" id="dc-panel" tabindex="0">
            <div class="dc-mark"><span class="dc-folio"></span><i aria-hidden="true"></i></div>
            <div class="dc-leaf"><h3></h3><p class="dc-answer"></p><details class="dc-extra"><summary>补充记录</summary><p class="dc-note"></p></details>
              <div class="dc-links"><a class="dc-open">打开项目档案 <span aria-hidden="true">↗</span></a><a class="dc-proof">看原始材料 <span aria-hidden="true">↗</span></a><button hidden type="button" class="dc-collect" aria-pressed="false"></button></div>
            </div>
            <div class="dc-turn"><button type="button" data-step="-1" aria-label="上一份项目"><span aria-hidden="true">←</span></button><span class="dc-position"></span><button type="button" data-step="1" aria-label="下一份项目"><span aria-hidden="true">→</span></button></div>
          </div>
          <div class="dc-empty" hidden><h3>没有找到项目</h3><p>可试试「销售」「访谈」或「Excel」。</p><button type="button">清空搜索</button></div>
        </div>
      </div>`;
    const find = selector => root.querySelector(selector);
    const tabs = find('.dc-tabs'), card = find('.dc-card'), query = find('#dc-query');
    const note = find('.dc-note'), proof = find('.dc-proof'), empty = find('.dc-empty');
    const steps = Array.from(root.querySelectorAll('[data-step]'));
    const extra = find('.dc-extra'), leaf = find('.dc-leaf');
    const reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
    let turnMotion;
    function respectMotion() {
      if (reduced.matches || document.documentElement.dataset.motion !== 'on') turnMotion?.cancel();
    }
    reduced.addEventListener('change', respectMotion);
    document.addEventListener('site:motion', respectMotion);
    const normalize = value => value.normalize('NFKC').toLowerCase();
    const rows = catalog.map((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'dc-tab-' + entry.id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'dc-panel');
      button.textContent = entry.name;
      tabs.append(button);
      const words = [entry.id, entry.id.replace(/^a(\d)$/,'a-$1'),entry.name,entry.terms,entry.skills,entry.answer,entry.note].join(' ');
      return {entry, button, index, text:normalize(words).replace(/\s+/g, '')};
    });
    let matches = rows, active;
    const narrow = window.matchMedia('(max-width:690px)');
    function orientation() {
      tabs.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
      extra.open = !narrow.matches;
    }
    function revealTab(button) {
      // Scroll only the index. Selecting a card keeps the surrounding dialog in place.
      const frame = tabs.getBoundingClientRect(), item = button.getBoundingClientRect();
      if (narrow.matches) {
        if (item.left < frame.left) tabs.scrollLeft += item.left - frame.left;
        if (item.right > frame.right) tabs.scrollLeft += item.right - frame.right;
      } else {
        if (item.top < frame.top) tabs.scrollTop += item.top - frame.top;
        if (item.bottom > frame.bottom) tabs.scrollTop += item.bottom - frame.bottom;
      }
    }
    function display(row, focusTab = false) {
      if (row && !matches.includes(row)) return;
      const previous = active;
      active = row;
      card.hidden = !row;
      empty.hidden = !!row;
      for (const item of rows) {
        const selected = item === row;
        item.button.tabIndex = selected ? 0 : -1;
        item.button.setAttribute('aria-selected', String(selected));
      }
      if (!row) return;
      const {entry, button, index} = row;
      card.setAttribute('aria-labelledby', button.id);
      card.dataset.project = entry.id;
      find('.dc-folio').textContent = 'No. ' + String(index + 1).padStart(2, '0');
      find('.dc-card h3').textContent = entry.name;
      find('.dc-answer').textContent = entry.answer;
      note.textContent = entry.note || '';
      extra.hidden = !entry.note;
      if (previous !== row) extra.open = !narrow.matches;
      find('.dc-open').href = 'projects.html#project-' + encodeURIComponent(entry.id);
      const source = (entry.refs || []).find(([,href]) => /^projects\.html#[\w-]+-evidence$/.test(href));
      proof.hidden = !source;
      if (source) proof.href = source[1]; else proof.removeAttribute('href');
      const position = matches.indexOf(row);
      steps[0].disabled = position === 0;
      steps[1].disabled = position === matches.length - 1;
      find('.dc-position').textContent = (position + 1) + ' / ' + matches.length;
      document.dispatchEvent(new CustomEvent('portfolio:card',{detail:{id:entry.id,focused:focusTab}}));
      revealTab(button);
      if (focusTab) button.focus({preventScroll:true});
      if (previous && previous !== row && !root.hidden && !reduced.matches && document.documentElement.dataset.motion === 'on' && leaf.animate) {
        turnMotion?.cancel();
        const offset = row.index > previous.index ? 6 : -6;
        turnMotion = leaf.animate([{opacity:0,transform:'translateX(' + offset + 'px)'},{opacity:1,transform:'translateX(0)'}],{duration:200,easing:'ease-out'});
      }
    }
    function filter() {
      const tokens = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
      matches = rows.filter(row => tokens.every(word => row.text.includes(word)));
      const visible = new Set(matches);
      rows.forEach(row => {row.button.hidden = !visible.has(row);});
      find('.dc-count').textContent = tokens.length ? matches.length + ' / ' + rows.length + ' 份' : rows.length + ' 份';
      find('.dc-clear').hidden = !query.value;
      display(visible.has(active) ? active : matches[0]);
    }
    function reset() {query.value = '';filter();query.focus({preventScroll:true});}
    for (const row of rows) {
      row.button.addEventListener('click', () => display(row));
      row.button.addEventListener('keydown', event => {
        const index = matches.indexOf(row);
        const prev = narrow.matches ? 'ArrowLeft' : 'ArrowUp';
        const next = narrow.matches ? 'ArrowRight' : 'ArrowDown';
        const jump = {[prev]:(index + matches.length - 1) % matches.length,[next]:(index + 1) % matches.length,Home:0,End:matches.length-1};
        if (Object.hasOwn(jump,event.key)) {event.preventDefault();display(matches[jump[event.key]],true);}
      });
    }
    steps.forEach(button => button.addEventListener('click',() => {
      const row = matches[matches.indexOf(active) + Number(button.dataset.step)];
      if (row) display(row);
    }));
    query.addEventListener('input', filter);
    find('.dc-clear').addEventListener('click',reset);
    empty.querySelector('button').addEventListener('click',reset);
    narrow.addEventListener('change', orientation);
    orientation();filter();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
