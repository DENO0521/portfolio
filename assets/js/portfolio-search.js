/* Offline retrieval. Answers and project evidence always come from portfolioIndex. */
(() => {
  'use strict';

  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function phrase(value) {
    const parts = normalize(value).match(/[a-z0-9]+|[^\s]/gu) || [];
    const text = parts.map(escape).join('\\s*');
    // Latin skill names are whole words: Flask and SQL are different from Flasky and SQLite.
    const left = /^[a-z0-9]/.test(text) ? '(?:^|[^a-z0-9])' : '';
    const right = /[a-z0-9]$/.test(text) ? '(?![a-z0-9])' : '';
    return new RegExp(left + text + right, 'iu');
  }
  function terms(value) {
    return [...new Set((value || '').split('|').filter(Boolean))].map(label => ({
      label, length: Math.min(label.replace(/\s/g, '').length, 8), test: phrase(label)
    }));
  }

  const aliases = {
    fit:'为什么我要招聘你|招聘你|录取你|雇用你|为什么是你|为什么是我|选择你的理由|优势是什么|强在哪里|你最擅长|想做什么|求职意向|求职方向|目标岗位|期望岗位|期望职位|理想职位|求职目标|凭什么招|给个录用|用你的理由|你的亮点|有什么特别的地方|能为我们做什么|自荐|与其他候选人|适合这个岗位|why hire|why should we hire',
    build:'你负责哪些部分|分工是什么|哪块是你做的|产品有哪些|自己负责|做了哪些|你负责什么|你做了什么|自己做了什么|自己动手|一个人做|一人做|亲手实现|独立完成|自己从零|从零到一|你自己做的|个人做的|独立写的|哪些代码|做过哪些项目|做过哪些产品|做过哪些ai项目|做过哪些工具',
    impact:'有什么结果|有什么效果|项目结果|衡量效果|衡量成效|如何衡量|怎么衡量|销售业绩|提效多少|有没有人用|有人用吗|有多少人在用|有效吗|核实|核对效果|证明成效|真实成效|真实效果|业务结果|成效|效果怎么样|效果如何|落地效果|真的有用|指标|增长了多少|提高了多少|节约了多少',
    tradeoff:'最牛|最满意|最成功|最出色|最得意|最拿手|最突出|最骄傲|做得最好|比较难|值得讲|印象深刻',
    career:'主要做什么|你是干什么|现在做啥|工作了多久|在哪里工作|在哪工作|工作地点|目前公司|目前职位|多少年工作经验|工作多少年',
    education:'英国经历|读的什么|读什么专业|研究生|海外经历|在哪里读|哪所学校',
    tech:'哪些技术|技术水平|哪些技能|会些什么|技术背景|vibe coding|python|技术选型|靠什么开发|用了什么技术|什么框架|什么语言开发|tech stack',
    awards:'拿过什么奖|什么奖励|得过什么奖|有哪些奖|拿过的奖|获得过什么奖|拿过奖|获过奖',
    contact:'咋联系|如何联系|联系到你|找你聊聊',
    reliability:'避免乱说|胡编|瞎编|保证可靠|防止出错',
    a1:'销售辅导|销售助手|销冠经验', a2:'竞争对手|竞对平台',
    a3:'培训反馈|课程体验', a4:'分析试卷|课程推送|推送课程',
    archive:'讲义分析|文件归档|课表整理', knowledge:'知识点关联|关联讲义|知识库原型',
    feynman:'费曼学习', 'teaching-materials':'教学材料|授课模板',
    'service-platform':'教学平台升级', 'video-tools':'课程视频|视频修订',
    'production-traceability':'质量追踪|课程生产', 'exam-processing':'试卷采集|收集试卷',
    'event-pmo':'飞书比赛|组织比赛', merchandise:'供应商比价|供应商评审'
  };

  const weakQuestions = new Set(['平台','目前','手机','多久','技能','上线','背景','收入','调整','边界','建议是什么','采集','在用','学校','政策','客户为什么']);
  const weakSkills = new Set(['教育','教学','销售','视频','llm','企业级','产品经理','ai工具','b端','tob']);
  const genericImplementation = /^(?:LLM|Agent|智能体|大模型应用|AI应用|人工智能应用|知识库)$/i;
  let indexed, rows;
  function index() {
    const data = window.portfolioIndex;
    if (!Array.isArray(data)) return [];
    if (data !== indexed) {
      indexed = data;
      rows = data.map(entry => ({
        entry,
        questions: terms([entry.terms, aliases[entry.id]].filter(Boolean).join('|')).filter(t => !weakQuestions.has(t.label)),
        skills: terms(entry.skills),
        name: entry.name ? phrase(entry.name) : null
      }));
    }
    return rows;
  }

  const training = /(?:大模型|语言模型|基础模型|模型|llm)\s*(?:的)?(?:预训练|训练|精调|微调)|(?:预训练|训练|微调)\s*(?:了|过)?(?:大模型|模型)|微调|预训练|\b(?:sft|rlhf|lora)\b|fine[- ]?tun(?:e|ing)/iu;
  const personal = /(?:薪[资水酬]|月薪|年薪|工资|待遇|期望薪|底薪|报价多少|婚[育姻]|结婚|年龄|几岁|生日|身份证|家庭住址|户籍|星座|离职原因|为什么离职|到岗|签证|国籍|性别|身高|体重|健康状况|政治面貌|gpa|绩点|salary|compensation)/iu;
  const unsupportedTech = /\b(?:react|vue|angular|java|golang|rust|kubernetes|k8s|docker|redis|mongodb|mysql|postgres(?:ql)?|pytorch|tensorflow|spark|hadoop|langchain|rag|cuda|c\+\+|aws|azure)(?![a-z0-9])|高并发|分布式训练|千亿参数|模型参数量/iu;
  const genericOffTopic = /天气|菜谱|股价|算命|彩票|旅游攻略|导航去|帮我订|手机推荐|新闻|选购|几次世界杯/;
  function intent(q) {
    if(/这个网[站页]|作品集是怎么|站点实现|你的网站|网站怎么|这套问答|这个作品集|网站是谁|这个站|网页是谁|简历网站|问答功能/.test(q))return 'website';
    if(/带过.{0,5}人|带过团队|带团队|团队规模|团队管理|团队多少|管理经验|项目管理经验|你.{0,5}怎么协调|研发不配合|协作方式|怎么跟研发|跨部门沟通/.test(q))return 'team';
    // Distinguish business outcomes from model evaluation and delivery timelines.
    const competitor = /竞品|竞对|竞争对手|销售支持平台|\ba\s*-?\s*2\b/.test(q);
    const sales = /销售教练|销冠|销售辅导|销售助手|销售项目|\ba\s*-?\s*1\b/.test(q);
    const outcome = /转化|成交|提效|效率提升|节省|节约|省了|查询(?:时间|耗时)|活跃|日活|月活|使用(?:量|率|人数|规模|情况)|用户数|多少(?:个)?用户|多少人.{0,4}用|有人用|采纳率|采用率|留存率|roi|业务(?:结果|价值)|成效/.test(q);
    if ((competitor || sales) && (outcome || (/效果/.test(q) && !/模型|准确|验收|评测/.test(q)))) {
      return competitor ? 'competitor-impact' : 'impact';
    }
    if(/销售.{0,10}(?:验收|评估|准确率|评测)|验收标准|如何验收/.test(q))return 'evaluation';
    if(/为什么.{0,7}(?:招你|雇你|选你|聘你|录取你)|值得约|面试你|面试机会/.test(q))return 'fit';
    if(/做过哪些.{0,5}(?:项目|工具|产品|应用)|哪些.{0,3}独立开发/.test(q))return 'build';
    if (/4[.]38|89\s*(?:份|人).{0,12}(?:问卷|评分)|培训.{0,8}(?:算出|评分怎么算)/.test(q)) return 'a3';
    if (/转化率|成交率|提分|(?:提升|提高|改善).{0,4}成绩|活跃|roi|采用率|用户数|使用量/i.test(q)) return 'impact';
    if (/求职(?:意向|方向|目标)|(?:目标|意向|期望|期待|理想).{0,5}(?:岗位|职位)|(?:想|希望).{0,3}(?:应聘|找什么工作)/.test(q)) return 'fit';
    if (/(?:知识库|企业知识管理|问答库)/.test(q)) {
      if (/(?:做过|做的|搭过|建过|当时|做了|原型|实际项目|知识图谱)/.test(q)) return 'knowledge';
      if (/怎么|怎样|如何|从哪|先做|如果|假如|给你|让你|帮我们|方案|从零|设计|搭建|建设|企业知识库|公司知识库/.test(q)) return 'knowledge-plan';
    }
    if (/验收|准确率|准确性|通过率|测试集|评测|(?:评估|测试)(?:标准|指标|方法)|(?:怎么|怎样|如何).{0,3}评估|(?:模型|输出|报告).{0,5}达标/.test(q)) return 'evaluation';
    if (/(?:能|可以).{0,2}(?:给|为)我们.{0,2}(?:带来|创造).{0,2}(?:什么|哪些)/.test(q)) return 'fit';
    if (/为什么.{0,6}(?:招你|招聘你|录用你|雇你|选你)|凭什么.{0,5}(?:招|选|用)|给.{0,5}(?:录用|聘用).{0,5}理由/.test(q)) return 'fit';
    if (/真实(?:成效|效果)|核实.{0,8}(?:效果|结果)|多少人.{0,3}(?:使用|在用|用过|用了)|有没有.{0,5}(?:成效|效果)|效果(?:怎样|如何|怎么样)/i.test(q)) return 'impact';
    if (/(?:通话|谈单|试听|客户).{0,15}(?:建议|障碍|顾虑|卡点)|(?:具体|真实).{0,4}(?:通话|对话)案例/.test(q)) return 'call';
    if (/技术栈|tech\s*stack|用.{0,3}什么.{0,3}(?:语言|框架|技术)/i.test(q)) return 'tech';
    if (/(?:英国|埃克塞特|exeter|留学|海外).{0,14}(?:经历|研究|学习|读|工作|做过)|研究.{0,8}(?:英国|埃克塞特)/i.test(q)) return 'education';
    if (/(?:本科|博士).{0,8}(?:哪|学校|专业|学位|毕业)|哪.{0,8}(?:本科|博士)|(?:本科学校|本科专业|博士学历)/.test(q)) return null;
    return '';
  }
  function ask(query) {
    if (typeof query !== 'string') return [];
    const q = normalize(query.slice(0, 1200));
    if (!q || personal.test(q) || training.test(q) || genericOffTopic.test(q)) return [];
    const preferred = intent(q);
    if (preferred === null) return [];
    if (!preferred && roleTitle.test(q)) return job(q).matches.map(match => match.entry);
    // A proposed knowledge base can be discussed conceptually. Prior RAG implementation is undocumented.
    const technologies = preferred === 'knowledge-plan' ? q.replace(/\brag\b/giu, '') : q;
    if (unsupportedTech.test(technologies)) return [];
    const ranked = [];
    for (const row of index()) {
      const e = row.entry;
      if (e.id === 'knowledge-plan' && preferred === 'knowledge') continue;
      const hits = row.questions.filter(t => t.test.test(q)).sort((a, b) => b.length - a.length);
      let score = hits.length ? hits[0].length + Math.min(3, hits.length - 1) * 0.8 : 0;
      if (row.name?.test(q)) score += 6;
      if (q === normalize(e.title || '')) score += 20;
      if (preferred === e.id) score += 18;
      if (/^a[1-4]$/.test(e.id) && new RegExp('(?:^|[^a-z0-9])a\\s*[-－]?\\s*'+e.id[1]+'(?![a-z0-9])','i').test(q)) score += 16;
      if (score) ranked.push({entry: e, score});
    }
    ranked.sort((a, b) => b.score - a.score);
    if (!ranked.length) return [];
    const threshold = Math.max(2, ranked[0].score * 0.53);
    return ranked.filter(result => result.score >= threshold).slice(0, 3).map(result => result.entry);
  }

  // These are vocabulary equivalences for requirements, never additional credentials.
  const equivalents = [
    [/独立.{0,5}(?:产品|工具|应用|系统).{0,3}(?:开发|实现)|独立研发|自主开发/gu,'独立开发'],
    [/从零到一|从\s*0\s*到\s*1/gu,'从0到1'],
    [/需求梳理|分析.{0,3}业务需求/gu,'需求分析'],
    [/用户走访|访谈用户/gu,'用户访谈'],
    [/requirements?\s+analysis/giu,'需求分析'],
    [/independent\s+product\s+development/giu,'独立开发'],
    [/user\s+research/giu,'用户研究'],
    [/user\s+interviews?/giu,'用户访谈'],
    [/product\s+design/giu,'产品设计'],
    [/cross[- ]functional\s+(?:collaboration|delivery)/giu,'跨部门'],
    [/prompt\s*engineering|提示词工程/giu,'提示词'],
    [/(?:llm|大语言模型)\s*应用/giu,'大模型应用'],
    [/大语言模型\s*(?:api|接口)|llm\s*(?:api|接口)/giu,'大模型API']
  ];
  // A broad AI product role implies application design. Only expand a complete role title,
  // so an unrelated industry title or an incidental mention of AI cannot qualify on its own.
  const roleTitle = /^(?!.*(?:你|我|想|应聘|求职|如何|怎么|哪|请问|适合|是否|期望|目标))[\p{L}\d+ -]{1,32}(?:产品经理|产品负责人|product\s+manager)$/iu;
  const aiProductRole = /^(?:(?:招聘|招募|诚聘|岗位|职位|职位名称)\s*[:：]?\s*)?(?:(?:高级|资深|初级|中级|实习|senior|junior)\s*)?(?:AI|人工智能)\s*(?:应用\s*)?(?:产品经理|产品负责人|product\s+manager)$/iu;
  function subjectOf(clause) {
    // Identify the object of the work, independently of supporting requirements, e.g.
    // “知识库的需求管理” and “客服 Agent 的场景设计” each name the project direction first.
    return clause.match(/^.{1,48}?(?=的(?:需求|场景|产品|设计|开发|规划|研发|落地|建设|交付|运营|管理|功能|测试|质量|方案|验收)|(?:产品经理|产品负责人)\s*$)/iu)?.[0] || '';
  }
  const qualification = /(?:学士|专科|本科|硕士|博士)(?:学历|学位)?(?:及以上|或以上|以上)?(?:学历|学位)?|学历|学位|毕业于|专业毕业|(?:[0-9一二三四五六七八九十]+)\s*(?:[+—–至到~-]\s*\d*)?\s*年(?:及以上|以上)?(?:工作经验|从业经验|相关经验|经验)?|(?:\d+\s*\+?\s*)?years?\s+(?:of\s+)?experience|\b(?:bachelor'?s?|master'?s?|ph\.?d)(?:\s+degree)?\b|持证|资格证|职业认证|雅思|托福|英语[四六]级/iu;
  const headers = /^(?:岗位职责|任职要求|岗位要求|职位描述|岗位描述|工作职责|加分项|职责|要求|优先条件|preferred qualifications|required skills|responsibilities|jd)\s*[:：]?\s*$/iu;
  const restrictions = [personal, qualification, training, unsupportedTech].map(pattern =>
    new RegExp(pattern.source, 'giu')
  );
  function clauses(text) {
    return text.normalize('NFKC').split(/[\n；;，,。！!？?、|]+|\s*[/&]\s*|\s+\+\s+|\b(?:and|plus)\b|(?:以及|同时(?:还)?(?:需要|要求|需)?|并且|且需|并熟悉|并掌握|(?<!亲)和(?!平|谐|亲)|(?<!参)与(?!会|否))/iu)
      .map(s => s.trim().replace(/^(?:[-*•]+\s*|[（(]?\d{1,2}[)）.．]\s*)/,'').replace(/^(?:岗位职责|工作职责|岗位要求|任职要求|职位描述|加分项|要求)\s*[:：]\s*/,'').trim())
      .filter(s => s && !/^\d+$/.test(s) && !headers.test(s) && !/^(?:学历|经验|专业|工作年限)?不限$/.test(s));
  }
  function job(text) {
    const matches = [], gaps = new Set();
    if (typeof text !== 'string' || !text.trim()) return {matches, gaps: []};
    const projects = index().filter(row => row.entry.skills && row.entry.example);
    const evidence = new Map(), focused = new Set();
    for (const clause of clauses(text.slice(0, 12000))) {
      let q = clause;
      const missing = [];
      const implementation = training.test(clause) || unsupportedTech.test(clause);
      // Keep any independently evidenced skill in phrases with a qualification, e.g. “五年以上需求分析经验”.
      for (const pattern of restrictions) {
        q = q.replace(pattern, word => {
          missing.push(word);
          return ' ';
        });
      }
      const subject = implementation ? '' : subjectOf(q.trim());
      if (aiProductRole.test(q.trim())) q += ' AI应用 产品设计';
      for (const [pattern, word] of equivalents) q = q.replace(pattern, word);
      let found = false;
      for (const row of projects) {
        const hits = row.skills.filter(t =>
          t.test.test(q) && !(implementation && genericImplementation.test(t.label))
        );
        const specific = hits.filter(t => !weakSkills.has(normalize(t.label)));
        if (!specific.length) continue;
        if (row.name?.test(q) || specific.some(t => subject && t.test.test(subject))) focused.add(row.entry);
        // Count only the most specific spelling when one matched skill contains another.
        const distinct = hits.filter(t => !hits.some(other =>
          other.label.length > t.label.length && normalize(other.label).includes(normalize(t.label))
        ));
        found = true;
        if (!evidence.has(row.entry)) evidence.set(row.entry, new Map());
        const labels = evidence.get(row.entry);
        for (const t of distinct) labels.set(normalize(t.label), t);
      }
      if (found) {
        for (const requirement of missing) gaps.add(requirement);
      } else {
        gaps.add(clause);
      }
    }
    for (const [entry, labels] of evidence) {
      const hits = [...labels.values()].sort((a, b) => b.length - a.length);
      const strength = hits.reduce((total, t) =>
        total + (weakSkills.has(normalize(t.label)) ? 0.5 : Math.min(5, t.length)), 0
      );
      matches.push({entry, keywords: hits.map(t => t.label), strength});
    }
    matches.sort((a, b) =>
      Number(focused.has(b.entry)) - Number(focused.has(a.entry)) || b.strength - a.strength
    );
    return {matches: matches.slice(0, 4).map(({entry, keywords}) => ({entry, keywords})), gaps: [...gaps]};
  }
  window.portfolioSearch = Object.freeze({ask, job});
})();
