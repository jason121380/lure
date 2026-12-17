// Use the visible list as the source of choices for this inquiry only.
(() => {
  const labels = all('#catalog .list b').map(item => item.textContent);
  inquiryTypes.otherTools = {
    title: '詢問其他工具月費',
    labels,
    hint: '選擇想了解的工具，可複選。',
    message: choices => '您好，我想了解 ' + (choices.length ? choices : labels).join('、') +
      ' 的每月費用、方案內容與開通方式。'
  };
  $('#inquiry').addEventListener('click', () => inquire('otherTools'));
})();
