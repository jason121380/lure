(() => {
  const team = document.querySelector('.role-switch');
  const tabs = [...team.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const toggle = team.querySelector('.role-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 7000;

  // Each target uses percentages of the corresponding screenshot's viewBox.
  const scenes = {
    luredash: [
      [28,15,10,10,'查看廣告花費'],
      [38,25,21,10,'對照私訊數與平均成本'],
      [81,48,11,36,'找出私訊成本偏高的素材']
    ],
    lurechat: [
      [5,18,21,8,'找到廣告帶來的私訊'],
      [30,66,19,14,'確認顧客想預約的時段'],
      [28,84,17,6,'查看 AI 建議回覆']
    ],
    lurebiz: [
      [17,17,20,7,'找到最新評論'],
      [21,24,13,5,'辨識顧客提到的問題'],
      [25,35,7,5,'用 AI 草擬回覆']
    ],
    lurebot: [
      [16,14,26,6,'篩選 LINE 群組'],
      [62,21,21,26,'查看訊息數與最後活動'],
      [1,50,12,5,'開啟 AI 群組摘要']
    ]
  };
  let index = 0, elapsed = 0, last = 0, frame = 0, step = -1;
  let visible = !window.IntersectionObserver, paused = reduced.matches;
  const cues = panels.map(panel => {
    const frame = panel.querySelector('figure a');
    const focus = document.createElement('span');
    focus.className = 'role-focus';
    focus.setAttribute('aria-hidden','true');
    frame.append(focus);
    const label = document.createElement('span');
    label.className = 'role-action';
    label.setAttribute('aria-hidden','true');
    panel.querySelector('figcaption').before(label);
    return {focus,label};
  });

  function paint() {
    tabs[index].style.setProperty('--role-progress', (elapsed / duration).toFixed(4));
    const guide = scenes[tabs[index].dataset.product];
    const current = Math.min(guide.length - 1, Math.floor(elapsed / duration * guide.length));
    if (step === current) return;
    step = current;
    const [left,top,width,height,text] = guide[step];
    const {focus,label} = cues[index];
    Object.assign(focus.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
    label.textContent = text;
  }
  function select(next) {
    tabs[index].style.removeProperty('--role-progress');
    index = next;
    elapsed = 0;
    step = -1;
    last = performance.now();
    tabs.forEach((tab,i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected',String(i === index));
      panels[i].hidden = i !== index;
    });
    paint();
  }
  function tick(now) {
    elapsed += Math.max(0,now - last);
    last = now;
    if (elapsed >= duration) select((index+1) % tabs.length);
    else paint();
    frame = requestAnimationFrame(tick);
  }
  function sync(event) {
    cancelAnimationFrame(frame);
    const active = event?.type === 'focusout' ? event.relatedTarget : document.activeElement;
    const focused = active?.closest?.('.role-detail') || active?.matches?.('[role=tab]:focus-visible');
    if (visible && !paused && !focused && !document.hidden && !document.querySelector('dialog[open]')) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function setPaused(value) {
    paused = value;
    const label = paused ? '播放角色輪播' : '暫停角色輪播';
    toggle.setAttribute('aria-label',label);
    toggle.title = label;
    toggle.querySelector('path').setAttribute('d',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14');
    sync();
  }
  tabs.forEach((tab,i) => {
    tab.addEventListener('click',() => select(i));
    tab.addEventListener('keydown',event => {
      const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[event.key];
      if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.focus();
      target.click();
    });
  });
  toggle.hidden = false;
  toggle.addEventListener('click',() => setPaused(!paused));
  team.addEventListener('focusin',sync);
  team.addEventListener('focusout',sync);
  document.addEventListener('visibilitychange',sync);
  document.querySelectorAll('dialog').forEach(dialog => {
    new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  });
  reduced.addEventListener('change',() => setPaused(reduced.matches));
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      sync();
    },{threshold:[0,.2]}).observe(team);
  }
  function navigate() {
    const hash = location.hash.slice(1);
    const next = tabs.findIndex(tab => tab.dataset.product === hash);
    if (next >= 0) {
      select(next);
      document.getElementById('tools').scrollIntoView();
    }
    if (hash === 'login') {
      const dialog = document.getElementById('products-login');
      if (!dialog.open) dialog.showModal();
      history.replaceState(null,'',location.pathname + location.search);
    }
  }
  select(0);
  setPaused(paused);
  addEventListener('hashchange', navigate);
  navigate();
})();
