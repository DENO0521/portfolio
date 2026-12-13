(() => {
  const notes = document.querySelectorAll('.folio-note[data-notebook]');
  if (!notes.length) return;

  const ledgerStates = {
    confirmed: {count: 43, start: 0, label: '资料项已确认'},
    pending: {count: 5, start: 43, label: '资料项仍待核实'},
    empty: {count: 22, start: 48, label: '资料项尚未补齐'}
  };
  const moments = {
    price: {
      time: '05:12', quote: '怎么合作呢？合作模式和费用',
      speaker: '客户原话，摘自脱敏转写',
      reading: '客户主动询问合作条件。先记录这条事实，继续听他对课程还有什么顾虑。',
      material: '同一通话 · 转写原文脱敏摘录', source: 'a1-input',
      size: [1200,3297], title: '脱敏转写', caption: '2026-09-04 的通话摘录。05:12 客户询价。'
    },
    trust: {
      time: '16:09', quote: '上上试试，因为不知道课程',
      speaker: '客户原话，摘自历史报告',
      reading: '报告把未体验课程列为第一障碍，建议直接约试听或线上演示。',
      material: '同案例历史报告 · 行动建议', source: 'a1-action',
      size: [1060,377], title: '历史报告', caption: '2026-09-06 的报告建议约试听。尚无执行记录。'
    },
    follow: {
      time: '19:12', quote: '看看您给我发的这些资料和图片',
      speaker: '客户原话，摘自历史报告',
      reading: '质检清单给“加微信／发资料”打勾，另把“约明确下一步”记为简化，通话里还没有定下日期。',
      material: '同案例历史报告 · 必做项清单', source: 'a1-checklist',
      size: [1060,623], title: '检查清单', caption: '2026-09-06 的报告第 5、6 项核对资料与后续约定。'
    }
  };
  // Counts are in ascending score order, transcribed from training-summary.csv.
  // The all row sums the five score columns across all twelve questions.
  const survey = {
    all: {label: '12 项体验评分等权均值', counts: [15,34,101,303,615]},
    expertise: {label: '主讲讲师专业能力', counts: [1,3,4,21,60]},
    pace: {label: '课程时长与节奏安排合理性', counts: [1,6,11,28,43]},
    equipment: {label: '线上直播画质／线下场地设备体验', counts: [4,7,15,33,30]}
  };
  const chemistry = {
    4: {id: 'D-CHEM-004', lesson: '第 17 招', skill: '基础实验（下）—— 金属冶炼与溶液配制', module: '化学实验基本操作规范'},
    5: {id: 'D-CHEM-005', lesson: '第 4 招', skill: '微观世界模块技巧归纳', module: '化学方程式书写、质量守恒定律，基本反应类型判断'},
    8: {id: 'D-CHEM-008', lesson: '第 14 招', skill: '检验与鉴别技巧', module: '物质的检验与鉴别、实验方案设计'}
  };

  function ledger(note) {
    const dots = note.querySelector('.folio-dots');
    const cells = Array.from({length: 70}, () => {
      const dot = document.createElement('i');
      dots.append(dot);
      return dot;
    });
    return value => {
      const status = ledgerStates[value];
      cells.forEach((cell, index) =>
        cell.classList.toggle('is-marked', index >= status.start && index < status.start + status.count)
      );
      note.querySelector('[data-number]').textContent = status.count;
      note.querySelector('[data-description]').textContent = status.label;
      return note.querySelector('.folio-number');
    };
  }

  // The three stops are excerpts, not simulated audio. Keep native radio
  // controls for taps and the keyboard, and scrub horizontally over the ruler.
  function timeline(bar) {
    const points = Array.from(bar.querySelectorAll('input'));
    let start, dragged = false;
    function seek(clientX) {
      const box = bar.getBoundingClientRect();
      const index = Math.floor((clientX - box.left) * points.length / box.width);
      const point = points[Math.max(0,Math.min(points.length - 1,index))];
      if (point.checked) return;
      point.checked = true;
      point.dispatchEvent(new Event('change',{bubbles:true}));
    }
    bar.addEventListener('pointerdown',event=>{
      if (event.button!==0 || !event.isPrimary) return;
      start = {id:event.pointerId, x:event.clientX, y:event.clientY};
      dragged = false;
    });
    bar.addEventListener('pointermove',event=>{
      if (event.pointerId!==start?.id) return;
      if (!dragged) {
        const dx = Math.abs(event.clientX-start.x);
        if (dx < 6 || dx < Math.abs(event.clientY-start.y)) return;
        bar.setPointerCapture(event.pointerId);
        dragged = true;
        bar.classList.add('scrubbing');
      }
      seek(event.clientX);
    });
    function finish(event) {
      if (event.pointerId!==start?.id) return;
      if (event.type==='pointerup' && (dragged || event.target===bar)) seek(event.clientX);
      start = null;
      bar.classList.remove('scrubbing');
    }
    bar.addEventListener('pointerup',finish);
    bar.addEventListener('pointercancel',finish);
    bar.addEventListener('pointerleave',event=>{
      if (!dragged && event.pointerId===start?.id) start=null;
    });
    bar.addEventListener('click',event=>{
      if (dragged && event.detail>0) event.preventDefault();
    },true);
  }

  function call(note) {
    timeline(note.querySelector('.folio-time'));
    const detail = note.querySelector('.folio-source');
    const image = detail.querySelector('img');
    return value => {
      const item = moments[value];
      note.querySelector('[data-quote]').textContent = '“' + item.quote + '”';
      note.querySelector('[data-speaker]').textContent = item.time + ' · ' + item.speaker;
      note.querySelector('[data-reading]').textContent = item.reading;
      note.querySelector('[data-material]').textContent = item.material;
      const file = 'assets/evidence/' + item.source;
      note.querySelector('[data-primary-link]').href = file + '.png';
      detail.querySelector('figure a').href = file + '.png';
      detail.querySelector('summary').textContent = item.title + '原图';
      detail.querySelector('figcaption span').textContent = item.caption;
      image.width = item.size[0];
      image.height = item.size[1];
      image.alt = item.time + ' · ' + item.material;
      image.src = file + '.webp';
      return note.querySelector('.folio-quote');
    };
  }

  function questionnaire(note) {
    const chart = note.querySelector('.folio-bars');
    const bars = Array.from({length: 5}, (_, i) => {
      const grade = document.createElement('div');
      grade.className = 'folio-grade';
      const count = document.createElement('small');
      const bar = document.createElement('i');
      const label = document.createElement('em');
      label.textContent = (i + 1) + ' 分';
      grade.append(count, bar, label);
      chart.append(grade);
      return {count, bar};
    });
    return value => {
      const {counts, label} = survey[value];
      const samples = counts.reduce((sum, n) => sum + n, 0);
      const total = counts.reduce((sum, n, i) => sum + n * (i + 1), 0);
      counts.forEach((n, i) => {
        bars[i].count.textContent = n;
        bars[i].bar.style.setProperty('--fraction', n / samples);
      });
      const frequencies = counts.map((n, i) => (i + 1) + ' 分 ' + n + ' 次').join('，');
      chart.setAttribute('aria-label', label + '，' + frequencies);
      note.querySelector('[data-mean]').textContent = (total / samples).toFixed(2);
      note.querySelector('[data-question]').textContent = label;
      note.querySelector('[data-formula]').textContent = total.toLocaleString('zh-CN') + ' 总分 ÷ ' +
        samples.toLocaleString('zh-CN') + (value === 'all' ? ' 个评分。每份答卷均有 12 项评分。' : ' 份答卷。图中为各分值的答卷数。');
      return note.querySelector('.folio-number');
    };
  }

  function mapRow(note) {
    return value => {
      const row = chemistry[value];
      note.querySelector('[data-id]').textContent = row.id;
      note.querySelector('[data-lesson]').textContent = row.lesson;
      note.querySelector('[data-skill]').textContent = row.skill;
      note.querySelector('[data-module]').textContent = '知识模块 · ' + row.module;
      return note.querySelector('.folio-map');
    };
  }

  const setups = {ledger, call, survey: questionnaire, map: mapRow};
  for (const note of notes) {
    const options = note.querySelector('.folio-options');
    const render = setups[note.dataset.notebook](note);
    render(options.querySelector('input:checked').value);
    options.hidden = false;
    options.addEventListener('change', event => {
      if (!event.target.matches('input:checked')) return;
      const output = render(event.target.value);
      // Restart only this note's short transition after a new selection.
      output.classList.remove('folio-changed');
      void output.offsetWidth;
      output.classList.add('folio-changed');
    });
  }
})();
