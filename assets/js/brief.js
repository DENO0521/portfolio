// This page is composed exclusively from the public records below. The visitor
// selects the entries and their order, but no free text is read or retained.
(() => {
  const records = {
    sales: {
      name:'AI 销售教练',
      work:'与 15 位销冠拆解 63 段对话，独立设计规则、开发并测试销售教练。',
      proof:'05:12 客户询价，16:09 才提到想试课。历史报告建议约试听，后续执行情况未留存。',
      ask:'如果只看到 05:12 的询价，教练该追问什么？哪些结论还缺证据？'
    },
    competitor: {
      name:'竞品情报平台',
      work:'负责需求和产品设计，用 Flask 和 SQLite 独立开发部署，15 个工作日完成首版。',
      proof:'2026 年 9 月 10 日，70 项资料中已确认 43 项，话术有 35 条草稿，正式发布 0 条。',
      ask:'报价来源已经核实，为什么还要单独审核销售话术？谁能决定对外发布？'
    },
    training: {
      name:'企业 AI 培训',
      work:'与团队访谈 18 位岗位负责人，独立设计课程、主讲并分析问卷。',
      proof:'89 份匿名答卷，12 项体验均分 4.38 / 5。讲师专业能力 4.53 分，课程节奏 4.19 分。',
      ask:'如果想知道同事能否独立复用学员的方法，你会怎样设计一次换材料的测试？'
    },
    exam: {
      name:'AI 试卷分析',
      work:'主笔需求文档、制定数据标准并协调研发，11 天交付分析首版。',
      proof:'化学历史样表中，题号 D-CHEM-004 对应第 17 招，D-CHEM-005 对应第 4 招。',
      ask:'如果题号没有对应讲次，模型却给出了相似课程，系统该怎么处理？谁来复核？'
    }
  };
// A clip is an ID of a public fragment, never a copy of the visitor's input.
  const excerpts = {
    'a1-input': ['sales','05:12 客户问“怎么合作呢？合作模式和费用”。这段转写没有说明他是否体验过课程。','如果只拿到这句话，教练可以判断什么？什么还需要销售追问？'],
    'a1-action': ['sales','16:09 客户说“上上试试，因为不知道课程”。历史报告建议直接约试听或线上演示。','哪句原话改变了跟进建议？如果销售只发了报价，复盘时应该怎么提醒？'],
    'a1-checklist': ['sales','19:12 客户提到已经收到资料。质检表第 5 项完成，第 6 项简化，双方没约定日期。','客户答应下次再聊，怎样区分口头意向和可以执行的约定？'],
    'a2-comparison-20260910-0': ['competitor','9 月 10 日的比较页里，“规模”标签下 5 家竞品均无已确认记录。','资料库已经有 43 项确认，为什么单看规模时仍不能给竞品排名？'],
    'a2-comparison-20260910-1': ['competitor','9 月 10 日的比较页里，5 家竞品中有 1 家的规模待确认，另 4 家待补。','信息待确认和从未录入有什么区别？各自该交给谁处理？'],
    'a2-comparison-20260910-2': ['competitor','9 月 10 日的比较页里，5 家竞品中有 4 家的规模资料待补。','如果只找到一家的数据，比较页应该如何呈现其余四家的空缺？'],
    'a3-workflow': ['training','岗位培训课件第 40 页展示了拆解工作流的练习。课后问卷只衡量课程体验。','换一位同事、换一份输入材料，你会怎样判断这套工作流能否复用？'],
    'a4-course-prototype': ['exam','课程推荐原型展示从试卷分析到课程的入口。页面中的分数为示例数据。','如果学生点不开推荐的课程，该怎么区分映射错误和课程资源失效？'],
    'a4-chemistry-mapping-0': ['exam','化学原表的 D-CHEM-004 对应第 17 招，涉及金属冶炼与溶液配制。','如果模型给同一知识点换了名称，怎样确保学生仍然能打开对应的课？'],
    'a4-chemistry-mapping-1': ['exam','化学原表的 D-CHEM-005 对应第 4 招，上一题却对应第 17 招。','为什么不能按题号顺序直接推荐课程？如何验证每一行映射？'],
    'a4-chemistry-mapping-2': ['exam','化学原表的 D-CHEM-008 对应第 14 招，课程内容是检验与鉴别技巧。','新试卷中第 8 题考点变了，怎样避免把学生带到旧试卷对应的课程？']
  };
  const selectedClips = {};
  const itemFor = id => {
    const clip = excerpts[selectedClips[id]];
    return clip ? {...records[id], proof:clip[1], ask:clip[2]} : records[id];
  };
  window.briefExcerpts = {
    selected: key => Object.hasOwn(excerpts,key) && selectedClips[excerpts[key][0]]===key,
    select(key, on=true) {
      if(!Object.hasOwn(excerpts,key))return;
      const id = excerpts[key][0];
      if (on) selectedClips[id]=key;
      else delete selectedClips[id];
      return id;
    },
    snapshot: () => Object.values(selectedClips)
  };

  const heading = '面试摘记 · 张晗 Daniel';
  const role = '求职方向 · AI 应用产品经理';
  const profile = '三陶（上海）AI 学科产品架构师';
  const contact = '上海　994415182@qq.com　180 5539 0909';
  const localSource = id => selectedClips[id]
    ? 'assets/evidence/' + selectedClips[id].replace(/-\d$/,'') + '.png'
    : 'projects.html#' + id + '-evidence';
  const source = id => 'https://hanielbowlong.tech/' + localSource(id);
  const serial = index => String(index + 1).padStart(2, '0');

  function asText(ids) {
    const rows = ids.map((id,i) => {
      const item = itemFor(id);
      return [serial(i) + '　' + item.name, '分工　' + item.work, '证据　' + item.proof,
        '追问　' + item.ask, source(id)].join('\n');
    });
    return [[heading, role, profile].join('\n'), ...rows, contact].join('\n\n');
  }

  function entry(id,i) {
    const item = itemFor(id);
    return `<section class="bf-entry">
      <div class="bf-icon bf-${id}" aria-hidden="true"><img src="assets/project-sketches.webp" width="660" height="660" alt=""></div>
      <div class="bf-text">
        <div class="bf-project"><h3><i>${serial(i)}</i>${item.name}</h3>
          <a href="${localSource(id)}" data-source="${source(id)}" target="_blank" rel="noopener" aria-label="核对${item.name}原件"><span>核对原件 ↗</span><small>${source(id).replace('https://','')}</small></a>
        </div>
        <p><b>分工</b><span>${item.work}</span></p>
        <p><b>${selectedClips[id]?"摘录":"证据"}</b><span>${item.proof}</span></p>
        <p class="bf-ask"><b>追问</b><span>${item.ask}</span></p>
      </div>
    </section>`;
  }

  window.renderDeskBrief = ids => {
    const host = document.getElementById('desk-brief');
    if (!host) return;
    const chosen = [...new Set(Array.isArray(ids) ? ids : [])]
      .filter(id => typeof id === 'string' && Object.hasOwn(records,id));
    if (!chosen.length) chosen.push('sales');

    host.innerHTML = `<article class="bf-page">
      <header class="bf-header">
        <div class="bf-person">
          <h2 aria-label="${heading}">张晗<span class="bf-sign">Daniel</span></h2>
          <div><strong>${role}</strong><p>${profile}</p></div>
        </div>
        <div class="bf-tools">
          <button type="button" data-brief-copy><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/></svg><span aria-live="polite">复制摘记</span></button>
          <button type="button" data-brief-print><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h1"/></svg>打印 / 保存 PDF</button>
        </div>
        <h3 class="bf-print-title">面试摘记</h3>
      </header>
      <div class="bf-fallback" hidden><label>已选中摘记，请用系统复制功能<textarea readonly rows="3"></textarea></label></div>
      ${chosen.map(entry).join('')}
      <aside class="bf-notes"><strong>面谈记录</strong><div></div></aside>
      <footer class="bf-contact"><strong>张晗 Daniel</strong><span>上海</span><span>994415182@qq.com</span><span>180 5539 0909</span></footer>
    </article>`;
    // Reuse the site's original signature, excluding the temporary animation mask.
    const signature = document.querySelector('.hero .wordmark > g');
    if (signature) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 262 122');
      svg.setAttribute('fill','none');
      svg.setAttribute('aria-hidden','true');
      const strokes = signature.cloneNode(true);
      strokes.removeAttribute('mask');
      svg.append(strokes);
      host.querySelector('.bf-sign').replaceChildren(svg);
    }

    host.querySelector('[data-brief-print]').addEventListener('click', () => window.print());
    const copy = host.querySelector('[data-brief-copy]');
    copy.addEventListener('click', async () => {
      const text = asText(chosen);
      const fallback = host.querySelector('.bf-fallback');
      try {
        await navigator.clipboard.writeText(text);
        fallback.hidden = true;
        copy.querySelector('span').textContent = '已复制';
      } catch {
        fallback.hidden = false;
        const area = fallback.querySelector('textarea');
        area.value = text;
        area.style.height = area.scrollHeight + 6 + 'px';
        area.select();
      }
    });
    host.hidden = false;
  };

  // Chrome renders native modal dialogs in a clipped top layer. Print the
  // document in normal page flow and leave the original dialog state intact.
  let printPage;
  window.addEventListener('beforeprint', () => {
    const brief = document.querySelector('#desk-sheet[open][data-page="brief"] #brief-page:not([hidden]) .bf-page');
    if (!brief || brief.closest('[hidden]')) return;
    printPage?.remove();
    printPage = brief.cloneNode(true);
    printPage.id = 'brief-print-page';
    printPage.querySelectorAll('[data-source]').forEach(a => { a.href = a.dataset.source; });
    printPage.querySelector('.bf-tools').remove();
    printPage.querySelector('.bf-fallback').remove();
    const notes = printPage.querySelector('.bf-notes div');
    notes.innerHTML = '<span>' + '<i></i>'.repeat(24) + '</span>';
    document.body.append(printPage);
  });
  window.addEventListener('afterprint', () => {
    printPage?.remove();
    printPage = null;
  });
})();
