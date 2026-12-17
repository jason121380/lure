(() => {
  'use strict';
  const film = document.getElementById('film');
  if (!film || typeof wordmark !== 'function') return;
  const scenes = [
    [0,'luredash','Facebook 廣告','想主打法式美甲，<br>哪張照片更吸睛？','AI 建議用相同預算測試兩張作品照，比較每則私訊的成本。'],
    [2,'lurechat','Messenger 私訊','「這款要卸甲嗎？<br>大概多少錢？」','AI 建議回覆「方便傳張現在的指甲照嗎？我先幫你評估卸甲費用。」'],
    [3,'lurebot','LINE 官方帳號','「週六下午，<br>還能約美甲嗎？」','依設定自動回覆「想約幾點、做哪一款呢？請稍候，讓門市確認空檔。」'],
    [1,'lurebiz','Google 商家評論','「線條好細緻，<br>同事都問我在哪做！」','AI 回覆草稿「謝謝你喜歡這次的法式美甲！期待下次再見。」']
  ];
  const channels = {
    luredash:'facebook.svg', lurechat:'messenger.svg',
    lurebot:'line-oa.png', lurebiz:'google-business.png'
  };
  const mark = name => `<img class="platform-mark" src="assets/platforms/${channels[name]}" width="96" height="96" alt="">`;
  const icon = path => '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="'+path+'"/></svg>';
  const play = icon('M6 4Q6 2.4 7.5 3.3L21 11Q22.5 12 21 13L7.5 20.7Q6 21.6 6 20Z');
  const pause = icon('M5 4h5v16H5zM14 4h5v16h-5z');
  const replay = icon('M4.5 4v6h6M5 9a8.25 8.25 0 1 1-.7 5');
  film.setAttribute('role','group');
  film.setAttribute('aria-label','門市故事，20 秒動畫情境示範');
  film.innerHTML = `
    <div class="film-cover" aria-hidden="true">${scenes.map(([id])=>'<div>'+wordmark(id)+'</div>').join('')}</div>
    <div class="film-stage" aria-live="off"></div>
    <div class="film-controls">
      <button type="button" class="film-toggle">${play}<span>播放門市故事</span><time>0:20</time></button>
      <div class="film-track" hidden>${scenes.map((s,i)=>'<button type="button" data-mark="'+s[1]+'" aria-label="播放第'+(i+1)+'幕，'+s[2]+'" title="'+s[2]+'"><span></span></button>').join('')}</div>
      <time class="film-clock" hidden></time>
      <button type="button" class="film-reset" aria-label="從頭重播" title="從頭重播" hidden>${replay}</button>
    </div>`;
  const find = s=>film.querySelector('.film-'+s);
  const toggle = find('toggle'), stage = find('stage'), clock = find('clock'), reset = find('reset'), track = find('track');
  const marks = Array.from(track.children);
  const duration = 20000, shot = duration/scenes.length;
  let playing = false, elapsed = 0, since = 0, current = -1, frame = 0;
  function paint(ms) {
    elapsed = Math.min(ms,duration);
    const index = Math.min(scenes.length-1,Math.floor(elapsed/shot));
    if(index!==current) {
      const [id,name,label,headline,caption] = scenes[index];
      film.dataset.product = name;
      stage.innerHTML = `<div class="film-shot">
        <div class="film-art" aria-hidden="true">${wordmark(id)}</div>
        <div class="film-text"><div class="film-label"><b>${name}</b><span>${mark(name)}${label}</span></div>
        <div class="film-head">${headline}</div><div class="film-caption">${caption}</div></div></div>`;
      current = index;
      marks.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
    }
    marks.forEach((b,i)=>b.style.setProperty('--fill',Math.max(0,Math.min(1,elapsed/shot-i))));
    const time = '0:'+String(Math.floor(elapsed/1000)).padStart(2,'0')+' / 0:20';
    if(clock.textContent!==time) clock.textContent=time;
  }
  function tick(now) {
    paint(Math.max(0,now-since));
    if(elapsed>=duration) return setState(false);
    frame=requestAnimationFrame(tick);
  }
  function setState(run,start=elapsed) {
    cancelAnimationFrame(frame);
    if(current<0) {
      find('cover').hidden=true;
      track.hidden=reset.hidden=clock.hidden=false;
      film.classList.add('film-started');
    }
    playing=run;
    film.classList.toggle('film-playing',playing);
    paint(start);
    const done=elapsed>=duration;
    toggle.innerHTML=playing?pause:play;
    toggle.title=playing?'暫停門市故事':done?'重播門市故事':'繼續播放門市故事';
    toggle.setAttribute('aria-label',toggle.title);
    if(playing) {
      since=performance.now()-elapsed;
      frame=requestAnimationFrame(tick);
    }
  }
  toggle.onclick=()=>setState(!playing,elapsed>=duration?0:elapsed);
  reset.onclick=()=>{current=-1; setState(true,0)};
  marks.forEach((mark,i)=>mark.onclick=()=>{current=-1; setState(true,i*shot)});
  film.addEventListener('keydown',event=>{
    if(current<0 || !['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const i=Math.max(0, Math.min(scenes.length - 1,current+(event.key==='ArrowRight'?1:-1)));
    marks[i].click();
    marks[i].focus({preventScroll:true});
  });
  // Only resume a pause caused by leaving the viewport or hiding the tab.
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let inView=false, resume=false;
  function syncPlayback(){
    if(!inView || document.hidden){
      if(playing){
        resume=true;
        setState(false);
      }
    }else if(resume || (current<0 && !reducedMotion.matches)){
      resume=false;
      setState(true);
    }
  }
  document.addEventListener('visibilitychange',syncPlayback);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting && (inView || entry.intersectionRatio>=0.25);
    syncPlayback();
  },{threshold:[0,0.25]}).observe(film);
})();
