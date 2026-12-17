(() => {
  const controls = document.querySelector('.walk-controls');
  const steps = [...controls.querySelectorAll('button')];
  controls.hidden = false;
  for (const step of steps) {
    step.addEventListener('click', () => {
      for (const button of steps) {
        const selected = button === step;
        button.setAttribute('aria-pressed', String(selected));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
      }
    });
  }
})();
