// Built by scripts/i18n.cjs from assets/team.js. Do not edit: change assets/team.js or i18n/en/assets/team.js.json.
(() => {
  const team = document.querySelector('.role-switch');
  const tabs = [...team.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const toggle = team.querySelector('.role-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 7000;

  // Each target uses percentages of the corresponding screenshot.
  const scenes = {
    luredash: [
      [23.5,13.4,7.1,7.3,'Check ad spend'],
      [84.4,13.4,14.9,7.3,'Compare messages and average cost'],
      [28.5,40.5,56,5,'Find campaigns with high cost per message']
    ],
    lurechat: [
      [4.3,17,19.8,6.8,'Find messages that came from ads'],
      [27.5,63.3,11.2,6.6,'See when the client wants to book'],
      [25.8,78.9,72.8,10.2,'See the AI suggested reply']
    ],
    lurebiz: [
      [17.5,17.2,15,5.5,'Find the latest review'],
      [21.3,23.3,9.5,3.1,'Spot the issue the client mentions'],
      [24.5,31.4,6.4,4,'Draft a reply with AI']
    ],
    lurebot: [
      [15.5,13,31.4,4.4,'Filter LINE groups'],
      [64.4,19.2,18,27,'See message counts and last activity'],
      [0.7,50,11.1,3.6,'Open the AI group summary']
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
    const label = paused ? 'Play the role slideshow' : 'Pause the role slideshow';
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
