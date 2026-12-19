// Built by scripts/i18n.cjs from assets/catalog.js. Do not edit: change assets/catalog.js or i18n/en/assets/catalog.js.json.
// Use the visible list as the source of choices for this inquiry only.
(() => {
  const labels = all('#catalog .list b').map(item => item.textContent);
  inquiryTypes.otherTools = {
    title: 'Ask about other tools\' pricing',
    labels,
    hint: 'Choose the tools you want to know about. You can pick more than one.',
    message: choices => 'Hi, I\'d like to ask about ' + (choices.length ? choices : labels).join(', ') +
      ' (monthly fees, plan details, and how to get started).'
  };
  $('#inquiry').addEventListener('click', () => inquire('otherTools'));
})();
