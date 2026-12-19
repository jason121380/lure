// Keep the original text selectable on phones and when clipboard access is denied.
(() => {
  const button = document.querySelector('#copy-template');
  const example = document.querySelector('#template blockquote');
  const feedback = document.querySelector('#template .copy-feedback');
  if (!button || !example || !feedback || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(example.textContent.trim());
      feedback.textContent = feedback.dataset.done;
    } catch {
      window.getSelection()?.selectAllChildren(example);
      feedback.textContent = feedback.dataset.manual;
    }
  });
})();
