const demo = document.querySelector('.demo');
const sheets = demo.querySelectorAll('.sheet');
const status = demo.querySelector('[role=status]');

// Con teclado el cambio es inmediato; con puntero los pasos se marcan en cascada.
function reset(sheet) {
  sheet.classList.add('instant');
  sheet.classList.remove('done');
  sheet.querySelector('.run').textContent = sheet.querySelector('.run').dataset.run;
  sheet.getBoundingClientRect();
}

demo.addEventListener('click', (e) => {
  const pick = e.target.closest('[data-skill]');
  const run = e.target.closest('.run');
  if (pick) {
    demo.querySelectorAll('[data-skill]').forEach((b) => b.setAttribute('aria-pressed', b === pick));
    sheets.forEach((s) => { reset(s); s.hidden = s.id !== pick.dataset.skill; });
  }
  if (run) {
    const sheet = run.closest('.sheet');
    const done = !sheet.classList.contains('done');
    sheet.classList.toggle('instant', e.detail === 0 || !done);
    sheet.classList.toggle('done', done);
    run.textContent = done ? run.dataset.again : run.dataset.run;
    status.textContent = done ? status.dataset.done : status.dataset.reset;
  }
});

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.hidden = false;
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = button.dataset.ok;
    } catch {
      button.textContent = button.dataset.fail;
    }
    clearTimeout(button.timer);
    button.timer = setTimeout(() => (button.textContent = label), 2000);
  });
});
demo.querySelectorAll('button').forEach((b) => (b.disabled = false));
