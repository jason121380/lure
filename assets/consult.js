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
  dialog.className = 'site-dialog';
  dialog.setAttribute('aria-labelledby', 'consult-title');
  dialog.setAttribute('aria-describedby', 'consult-guide');
  dialog.innerHTML = `
    <button type="button" class="consult-close dialog-close" aria-label="關閉諮詢視窗" autofocus>×</button>
    <p class="consult-brand"></p>
    <h2 id="consult-title" class="dialog-title">用 LINE 諮詢</h2>
    <p id="consult-guide">先複製訊息，再到 LINE 貼上並送出。</p>
    <label for="consult-message">諮詢訊息<span>可自行修改</span></label>
    <textarea id="consult-message" rows="3" autocomplete="off"></textarea>
    <div class="dialog-actions">
      <button type="button" class="consult-copy pill">複製訊息</button>
      <a class="link" href="${line}" target="_blank" rel="noopener noreferrer">開啟 LINE</a>
    </div>
    <p class="consult-status" role="status" aria-live="polite"></p>`;
  document.body.append(dialog);
  dialog.querySelector('.consult-brand').textContent = product;
  const message = dialog.querySelector('textarea');
  const copy = dialog.querySelector('.consult-copy');
  const status = dialog.querySelector('.consult-status');
  let opener;

  function brief(link) {
    const plan = link.closest('.plan')?.querySelector('h3')?.textContent.trim();
    const feature = link.dataset.topic || link.closest('.feature, .panel, .duo article')?.querySelector('.kicker, .measure')?.textContent.trim();
    const intent = [link.dataset.consult, link.textContent].join(' ');
    const subject = feature ? `${product} 的「${feature}」` : product;
    const scale = {
      lurebiz: '我們有＿間門市，想集中管理 Google 評論。',
      luredash: '我們有＿位成員，管理＿個 Meta 廣告帳號。',
      lurechat: '我們管理＿個 Facebook 粉專，想加快預約私訊的回覆速度。',
      lurebot: '我們需要管理＿個 LINE 群組，想設定自動回覆和每週摘要。'
    }[product] || '';
    if (product === 'lurebiz') {
      const trial = /試用|trial/i.test(intent);
      const activate = link.dataset.consult === 'activate';
      dialog.querySelector('#consult-title').textContent =
        trial ? '用 LINE 申請試用' : activate ? '用 LINE 洽詢開通' : '用 LINE 諮詢';
      dialog.querySelector('#consult-guide').textContent =
        (trial || activate ? '帳號由管理員人工開通。' : '') + '填入門市數，複製訊息，再到 LINE 貼上並送出。';
      if (trial) return '您好，我想申請試用 lurebiz。我們有＿間門市，請問如何開通？';
      if (activate) return `您好，我想洽詢 lurebiz 的開通方式。${scale}請問需要準備哪些資料？`;
      if (feature) return `您好，我想了解 ${subject}。${scale}請問這項功能怎麼使用？`;
    }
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
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    opener?.focus({preventScroll: true});
  });
})();
