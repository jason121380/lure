(() => {
  const section = document.getElementById('solutions');
  if (!section) return;
  const choices = section.querySelector('.needs-options');
  const results = [...section.querySelectorAll('.needs-results > article')];
  if (!choices?.hidden || !results.length) return;

  function select(index) {
    results.forEach((article, i) => {
      article.hidden = i !== index;
      choices.children[i].setAttribute('aria-pressed', String(i === index));
    });
  }

  results.forEach((article, index) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = article.dataset.need;
    choice.setAttribute('aria-controls', article.id);
    choice.addEventListener('click', () => select(index));
    choices.append(choice);
  });
  select(0);
  choices.hidden = false;
})();
