(() => {
  'use strict';
  const film = document.getElementById('film');
  if (!film) return;

  const icon = d => `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const play = icon('M7 4l12 8-12 8z');
  const pause = icon('M8 5v14M16 5v14');
  const replay = icon('M3 5v6h6M3 11a9 9 0 1 1 2 7');
  const spark = icon('M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z');
  const check = icon('M20 6L9 17l-5-5');
  const brand = (file, text) => `<b class="film-app"><img src="../assets/platforms/${file}" alt="">${text}</b>`;
  const priceBar = (name, price, width) => `<div class="film-bar"><div class="film-line"><span>${name}</span><b>NT$ ${price}</b></div><div><i style="width:${width}%"></i></div></div>`;
  const reply = text => `<div class="film-draft"><b>${spark} AI 回覆建議</b>${text}</div>`;
  const steps = [
    {
      label:'看見廣告', product:'luredash', context:'Facebook 廣告',
      title:'滑到這張霧感染髮照　<br>語晴停了下來。',
      copy:'店長試了霧感染髮和挑染兩組廣告。AI 比較每則私訊的成本　建議保留成本較低的霧感染髮。',
      screen:`<div class="film-line">${brand('facebook.svg','每則私訊成本')}<small>近 7 天</small></div>
        ${priceBar('霧感染髮',62,65)}${priceBar('挑染',95,100)}
        <div class="film-note">${spark} 霧感染髮每則私訊少花 NT$ 33</div>`
    },
    {
      label:'私訊詢問', product:'lurechat', context:'Messenger 私訊',
      title:'「染這個顏色多少錢？<br>週六還能約嗎？」',
      copy:'語晴從廣告點進 Messenger。店長打開私訊　就知道她想染哪個髮色。',
      screen:`<div class="film-line">${brand('messenger.svg','廣告私訊')}<small>週五 19:10</small></div>
        <div class="film-source"><small>來自廣告</small><b>霧感染髮・奶茶棕</b></div>
        <div class="film-message"><span>晴</span><div>我頭髮到肩膀　想染照片裡的奶茶棕。請問多少錢？週六下午有空嗎？</div></div>`
    },
    {
      label:'AI 回覆', product:'lurechat', context:'AI 回覆建議',
      title:'先說明費用　<br>再問上次染髮的時間。',
      copy:'AI 參考店內價目表寫好草稿。店長核對內容　附上預約連結後再送出。',
      screen:`<div class="film-line">${brand('messenger.svg','語晴')}<small>週五 19:11</small></div>
        ${reply('及肩髮染奶茶棕約 NT$ 2,800　預留 3 小時。妳上次染髮是什麼時候呢？')}
        <div class="film-note">${check} 店長已確認並傳送</div>`
    },
    {
      label:'完成預約', product:'meimate-c', context:'線上預約',
      title:'週六下午兩點　<br>剛好有空。',
      copy:'語晴回覆半年前染過深棕色。她從連結選好設計師 Mia 和時段　等 Mia 接單後就能看到預約紀錄。',
      screen:`<div class="film-line"><b>我的預約</b><small>${check} 預約成功</small></div>
        <div class="film-time"><small>週六・中山店</small><strong>14:00 – 17:00</strong></div>
        <div class="film-line"><span>霧感染髮・3 小時</span><b>Mia</b></div>`
    },
    {
      label:'到店消費', product:'meimate-store', context:'門市端・結帳',
      title:'染好奶茶棕　<br>櫃檯核對這筆帳。',
      copy:'櫃檯和語晴核對染髮費用　記下付款方式。日結時　店長可以核對當天的實收金額。',
      screen:`<div class="film-line"><b>中山店・消費明細</b><small>週六 17:00</small></div>
        <div class="film-receipt"><div class="film-line"><span>霧感染髮 × 1</span><b>NT$ 2,800</b></div>
        <div class="film-line"><span>設計師</span><span>Mia</span></div></div>
        <div class="film-line"><span>現金實收</span><strong>NT$ 2,800</strong></div>`
    },
    {
      label:'顧客評論', product:'lurebiz', context:'Google 商家',
      title:'「奶茶棕好自然　<br>同事都問我在哪染！」',
      copy:'語晴給了五星。AI 把她提到的細節寫進回覆草稿　店長看過再發布。',
      screen:`<div class="film-line">${brand('google-business.png','語晴')}<span class="film-stars" aria-label="5 星">★★★★★</span></div>
        <div>Mia 染的奶茶棕好自然　同事都問我在哪染！</div>
        ${reply('謝謝語晴！很開心妳喜歡這次的奶茶棕　我們會把妳的鼓勵轉告 Mia。')}`
    },
    {
      label:'再次回訪', product:'beautyos', context:'AI 回訪提醒', concept:true,
      title:'六週後　語晴回來<br>補染髮根。',
      copy:'未來　AI 可依服務週期提醒店長。確認顧客同意接收訊息後　店長再依平台規範發出邀請。',
      screen:`<div class="film-line"><b>回訪邀請草稿</b><small>概念展示</small></div>
        <div class="film-source"><small>上次服務</small><b>霧感染髮・6 週前</b></div>
        <div class="film-draft">語晴　最近髮色維持得如何？如果想補染髮根　這週六可以再約 Mia 喔。</div>`
    }
  ];
  const logos = {'meimate-c':'meimate', 'meimate-store':'meimate'};
  const names = {'meimate-c':'Meimate', 'meimate-store':'meimate', beautyos:'BeautyOS'};
  const number = i => String(i + 1).padStart(2, '0');
  film.setAttribute('role', 'region');
  film.setAttribute('aria-label', '美髮顧客旅程　7 個步驟');
  film.innerHTML = `
    <div class="film-track" role="group" aria-label="切換旅程步驟">
      ${steps.map(({label,product},i)=>`<button type="button" data-mark="${product}" aria-controls="journey-${i}" aria-label="${number(i)} ${label}"><span>${label}</span><i></i></button>`).join('')}
    </div>
    <div class="film-stage" aria-live="off">
      ${steps.map(({label,product,context,concept,title,copy,screen},i)=>`
        <article id="journey-${i}" class="film-shot" data-product="${product}" aria-label="${number(i)} ${label}">
          <div class="film-text">
            <div class="film-brand"><img src="../assets/${logos[product] || product}.svg" alt="${names[product] || product}"><span>${context}</span>${concept?'<b>開發中</b>':''}</div>
            <h3>${title}</h3>
            <p>${copy}</p>
          </div>
          <div class="film-screen">${screen}</div>
        </article>`).join('')}
    </div>
    <div class="film-controls">
      <button class="film-toggle" type="button"></button>
      <span class="film-clock"></span>
      <span class="film-disclosure">模擬資料</span>
      <span class="film-swipe">上下滑動</span>
      <button type="button" class="film-reset" aria-label="從頭重播" title="從頭重播">${replay}</button>
    </div>`;

  const stage = film.querySelector('.film-stage');
  const shots = [...stage.children];
  const track = film.querySelector('.film-track');
  const marks = [...track.children];
  const toggle = film.querySelector('.film-toggle');
  const clock = film.querySelector('.film-clock');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 760px)');
  const interval = 5000, duration = steps.length * interval;
  let current = -1, elapsed = 0, frame = 0, since = 0;
  let playing = false, inView = false, manual = null;
  const automatic = () => !reduced.matches && !document.documentElement.classList.contains('still');
  const time = ms => '0:' + String(Math.floor(ms / 1000)).padStart(2, '0');

  function align() {
    stage.scrollTop = mobile.matches ? shots[current].offsetTop : 0;
  }
  function paint(ms, fromScroll = false) {
    elapsed = Math.min(duration, Math.max(ms, 0));
    const index = Math.min(steps.length - 1, Math.floor(elapsed / interval));
    if (index !== current) {
      current = index;
      film.dataset.product = steps[current].product;
      marks.forEach((mark,i) => {
        mark.setAttribute('aria-current', i === current ? 'step' : 'false');
        mark.classList.toggle('film-past', i < current);
        shots[i].classList.toggle('film-current', i === current);
        shots[i].setAttribute('aria-hidden', String(!mobile.matches && i !== current));
      });
      if (!fromScroll) align();
    }
    marks[current].style.setProperty('--fill', elapsed / interval - current);
    const reading = time(elapsed) + ' / ' + time(duration);
    if (clock.textContent !== reading) clock.textContent = reading;
  }
  function tick(now) {
    paint(now - since);
    if (elapsed === duration) return setPlaying(false);
    frame = requestAnimationFrame(tick);
  }
  function setPlaying(run) {
    cancelAnimationFrame(frame);
    playing = run;
    film.classList.toggle('film-playing',run);
    toggle.innerHTML = run ? pause : play;
    toggle.title = run ? '暫停顧客旅程' : elapsed === duration ? '重播顧客旅程' : '播放顧客旅程';
    toggle.setAttribute('aria-label',toggle.title);
    if (run) {
      since = performance.now() - elapsed;
      frame = requestAnimationFrame(tick);
    }
  }
  function interact(index,run,fromScroll = false) {
    manual = run;
    if (index !== null) paint(index * interval, fromScroll);
    setPlaying(run);
    window.dispatchEvent(new CustomEvent('lure:track', {detail:{
      event:'click_demo', product:steps[current].product, demo:'journey', step:current+1
    }}));
  }
  toggle.onclick = () => interact(elapsed === duration ? 0 : null, !playing);
  film.querySelector('.film-reset').onclick = () => interact(0, true);
  marks.forEach((mark, i) => mark.onclick = () => interact(i, false));
  film.addEventListener('keydown', event => {
    const delta = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1};
    if (!Object.hasOwn(delta, event.key) && !['Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : current + delta[event.key];
    const index = Math.min(steps.length - 1, Math.max(0,next));
    interact(index,false);
    marks[index].focus({preventScroll:true});
  });

  // Native vertical snapping lets the user scroll on to the next section at either end.
  stage.addEventListener('scroll', () => {
    if (!mobile.matches) return;
    const nearest = shots.reduce((a,b) => Math.abs(a.offsetTop - stage.scrollTop) <= Math.abs(b.offsetTop - stage.scrollTop) ? a : b);
    if (nearest !== shots[current]) interact(shots.indexOf(nearest), false, true);
  }, {passive:true});
  function layout() {
    shots.forEach((shot,i) => shot.setAttribute('aria-hidden', String(!mobile.matches && i !== current)));
    align();
  }
  mobile.addEventListener('change',layout);
  new ResizeObserver(align).observe(stage);
  function sync() {
    setPlaying(inView && !document.hidden && elapsed < duration && (manual ?? automatic()));
  }
  paint(0);
  layout();
  sync();
  document.addEventListener('visibilitychange',sync);
  let lastAutomatic = automatic();
  function motionChanged() {
    if (automatic() === lastAutomatic) return;
    lastAutomatic = automatic();
    if (manual === true) manual = null;
    sync();
  }
  reduced.addEventListener('change',motionChanged);
  new MutationObserver(motionChanged).observe(document.documentElement, {attributes:true,attributeFilter:['class']});
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && (inView || entry.intersectionRatio >= .25);
    sync();
  }, {threshold:[0,.25]}).observe(film);
})();
