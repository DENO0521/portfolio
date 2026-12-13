(() => {
  const section = document.getElementById('paths');
  if (!section) return;
  const modes = [...section.querySelectorAll('button[data-mode]')];
  const sheet = section.querySelector('.rule-sheet');
  const toggle = sheet.querySelector('input');
  const output = sheet.querySelector('output');
  const notes = modes.map(button => document.getElementById(button.getAttribute('aria-controls').split(' ')[1]));
  let active = 0;

  function updateEffect() {
    const example = notes[active].dataset;
    output.textContent = toggle.checked ? example.after : example.before;
  }

  function choose(index) {
    if (index === active) return;
    active = index;
    modes.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      notes[i].hidden = index !== i;
    });
    const example = notes[index].dataset;
    sheet.dataset.sketch = index;
    sheet.querySelector('figcaption i').textContent = 'Fig. 0' + (index + 1);
    sheet.querySelector('figcaption span').textContent = example.fig;
    sheet.querySelector('.rule-fact').textContent = example.fact;
    sheet.querySelector('label span').textContent = example.test;
    toggle.checked = false;
    updateEffect();
  }

  modes.forEach((button, i) => {
    button.addEventListener('click', () => choose(i));
    button.addEventListener('keydown', event => {
      const last = modes.length - 1;
      const next = {ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      modes[next].focus();
      choose(next);
    });
  });
  toggle.addEventListener('change', updateEffect);
  updateEffect();
})();
