(() => {
  'use strict';

  const line = 'https://lin.ee/DGhde7E';
  const product = document.body.dataset.product || document.querySelector('.hero .eyebrow b')?.textContent.trim();
  const dialog = document.createElement('dialog');
  if (!product || typeof dialog.showModal !== 'function') return;

  // Keep the original LINE links usable without JavaScript or native dialog support.
  const links = document.querySelectorAll(`a[href="${line}"], a[data-consult]`);
  if (!links.length) return;

  dialog.id = 'consult';
  dialog.setAttribute('aria-labelledby', 'consult-title');
  dialog.setAttribute('aria-describedby', 'consult-guide');
  dialog.innerHTML = `
    <div class="consult-panel">
      <button type="button" class="consult-close" aria-label="關閉諮詢視窗" autofocus>
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d="M5 5L15 15M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      </button>
      <p class="consult-brand"></p>
      <h2 id="consult-title">用 LINE 諮詢</h2>
      <p id="consult-guide">先複製訊息，再到 LINE 貼上並送出。</p>
      <label for="consult-message">諮詢訊息<span>可自行修改</span></label>
      <textarea id="consult-message" rows="3" autocomplete="off"></textarea>
      <div class="consult-buttons">
        <button type="button" class="consult-copy">複製訊息</button>
        <a href="${line}" target="_blank" rel="noopener noreferrer">開啟 LINE<i class="arrow ext" aria-hidden="true"></i></a>
      </div>
      <p class="consult-status" role="status" aria-live="polite"></p>
    </div>`;
  document.body.append(dialog);
  dialog.querySelector('.consult-brand').textContent = product;
  const message = dialog.querySelector('textarea');
  const copy = dialog.querySelector('.consult-copy');
  const status = dialog.querySelector('.consult-status');
  let opener;

  function brief(link) {
    const plan = link.closest('.plan')?.querySelector('h3')?.textContent.trim();
    const feature = link.closest('.feature, .panel, .duo article')?.querySelector('.kicker, .measure')?.textContent.trim();
    const intent = [link.dataset.consult, link.textContent].join(' ');
    const subject = feature ? `${product} 的「${feature}」` : product;
    const scale = {
      luredash: '我們有＿位成員，管理＿個 Meta 廣告帳號。',
      lurechat: '我們管理＿個 Facebook 粉專，想加快預約私訊的回覆速度。',
      lurebot: '我們需要管理＿個 LINE 群組，想設定自動回覆和每週摘要。'
    }[product];
    if (plan) return `您好，我想了解 ${product} 的 ${plan} 方案。${scale}請問這個方案適合我們嗎？`;
    if (/試用|trial/i.test(intent)) return `您好，我想試用 ${subject}。請問可以申請嗎？`;
    if (/導入|方案|月費|plan|pricing/i.test(intent)) return `您好，我們想使用 ${subject}。${scale}請問適合哪種月費方案？`;
    if (/預約/.test(intent)) return `您好，我想預約 ${product} 的產品諮詢，了解${feature ? '「' + feature + '」的用法' : '功能與月費'}。請問有哪些時段？`;
    return `您好，我想了解 ${subject}。${scale}請問可以如何導入？`;
  }

  function resetCopy() {
    status.textContent = '';
    copy.textContent = '複製訊息';
    copy.disabled = !message.value.trim();
  }
  message.addEventListener('input', resetCopy);
  copy.addEventListener('click', async () => {
    const original = message.value;
    try {
      await navigator.clipboard.writeText(original);
      if (!dialog.open || original !== message.value) return;
      copy.textContent = '已複製';
      status.textContent = '訊息已複製。請開啟 LINE 貼上並送出。';
    } catch {
      if (!dialog.open || original !== message.value) return;
      message.focus();
      message.select();
      status.textContent = '請手動複製上方訊息，再到 LINE 貼上。';
    }
  });

  links.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      message.value = brief(link);
      resetCopy();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  dialog.querySelector('.consult-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    opener?.focus({preventScroll: true});
  });
})();
