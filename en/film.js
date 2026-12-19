// Built by scripts/i18n.cjs from film.js. Do not edit: change film.js or i18n/en/film.js.json.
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
  const priceBar = (name, price, width) => `<div class="film-bar"><div class="film-line"><span>${name}</span><b>NT$${price}</b></div><div><i style="width:${width}%"></i></div></div>`;
  const reply = text => `<div class="film-draft"><b>${spark} AI reply suggestion</b>${text}</div>`;
  const steps = [
    {
      label:'Sees the ad', product:'luredash', context:'Facebook ad',
      title:'Yu-ching stops scrolling <br>at this hair color photo.',
      copy:'The salon manager tested two ads: a muted-tone color and highlights. AI compares the cost per message and suggests keeping the cheaper muted-tone ad.',
      screen:`<div class="film-line">${brand('facebook.svg','Cost per message')}<small>Last 7 days</small></div>
        ${priceBar('Muted-tone color',62,65)}${priceBar('Highlights',95,100)}
        <div class="film-note">${spark} Muted-tone color costs NT$33 (about US$1) less per message</div>`
    },
    {
      label:'Sends a message', product:'lurechat', context:'Messenger message',
      title:'"How much for this color? <br>Can I still book Saturday?"',
      copy:'Yu-ching taps the ad and opens Messenger. When the manager opens the message, they already know which color she wants.',
      screen:`<div class="film-line">${brand('messenger.svg','Message from ad')}<small>Fri 7:10 PM</small></div>
        <div class="film-source"><small>From ad</small><b>Muted-tone color · Milk tea brown</b></div>
        <div class="film-message"><span>Y</span><div>My hair is shoulder length and I'd like the milk tea brown in the photo. How much is it? Do you have time Saturday afternoon?</div></div>`
    },
    {
      label:'AI reply', product:'lurechat', context:'AI reply suggestion',
      title:'First the price, <br>then when she last colored.',
      copy:'AI drafts a reply from the salon\'s price list. The manager checks it, adds a booking link, and sends it.',
      screen:`<div class="film-line">${brand('messenger.svg','Yu-ching')}<small>Fri 7:11 PM</small></div>
        ${reply('Milk tea brown for shoulder-length hair is about NT$2,800 (about US$87) and takes 3 hours. When did you last color your hair?')}
        <div class="film-note">${check} Checked and sent by the manager</div>`
    },
    {
      label:'Books a visit', product:'meimate-c', context:'Online booking',
      title:'Saturday at 2 PM <br>is open.',
      copy:'Yu-ching replies that she had dark brown six months ago. She uses the link to pick stylist Mia and a time. Once Mia accepts, she can see the booking.',
      screen:`<div class="film-line"><b>My bookings</b><small>${check} Booked</small></div>
        <div class="film-time"><small>Sat · Zhongshan salon</small><strong>2:00 – 5:00 PM</strong></div>
        <div class="film-line"><span>Muted-tone color · 3 hours</span><b>Mia</b></div>`
    },
    {
      label:'Visits the salon', product:'meimate-store', context:'Salon app · Checkout',
      title:'The color is done, <br>and the front desk checks the bill.',
      copy:'The front desk goes over the price with Yu-ching and records how she paid. At closing, the manager can check the day\'s takings.',
      screen:`<div class="film-line"><b>Zhongshan salon · Receipt</b><small>Sat 5:00 PM</small></div>
        <div class="film-receipt"><div class="film-line"><span>Muted-tone color × 1</span><b>NT$2,800 (about US$87)</b></div>
        <div class="film-line"><span>Stylist</span><span>Mia</span></div></div>
        <div class="film-line"><span>Cash received</span><strong>NT$2,800 (about US$87)</strong></div>`
    },
    {
      label:'Leaves a review', product:'lurebiz', context:'Google Business Profile',
      title:'"The milk tea brown looks so natural. <br>My coworkers all asked where I got it!"',
      copy:'Yu-ching gives five stars. AI puts the details she mentioned into a reply draft, and the manager reviews it before posting.',
      screen:`<div class="film-line">${brand('google-business.png','Yu-ching')}<span class="film-stars" aria-label="5 stars">★★★★★</span></div>
        <div>The milk tea brown Mia did looks so natural. My coworkers all asked where I got it!</div>
        ${reply('Thank you, Yu-ching! We\'re so glad you love your milk tea brown. We\'ll pass your kind words on to Mia.')}`
    },
    {
      label:'Comes back', product:'meimate-store', context:'AI return reminder', concept:true,
      title:'Six weeks later, Yu-ching <br>returns for a root touch-up.',
      copy:'In the future, AI can remind the manager based on each service\'s cycle. Once the client agrees to receive messages, the manager sends an invitation that follows the platform\'s rules.',
      screen:`<div class="film-line"><b>Return invitation draft</b><small>Concept</small></div>
        <div class="film-source"><small>Last service</small><b>Muted-tone color · 6 weeks ago</b></div>
        <div class="film-draft">Hi Yu-ching, how is your color holding up? If you'd like a root touch-up, Mia is free this Saturday.</div>`
    }
  ];
  const logos = {'meimate-c':'meimate', 'meimate-store':'meimate'};
  const number = i => String(i + 1).padStart(2, '0');
  film.setAttribute('role', 'region');
  film.setAttribute('aria-label', 'A hair salon client\'s journey, in 7 steps');
  film.innerHTML = `
    <div class="film-track" role="group" aria-label="Switch journey step">
      ${steps.map(({label,product},i)=>`<button type="button" data-mark="${product}" aria-controls="journey-${i}" aria-label="${number(i)} ${label}"><span>${label}</span><i></i></button>`).join('')}
    </div>
    <div class="film-stage" aria-live="off">
      ${steps.map(({label,product,context,concept,title,copy,screen},i)=>`
        <article id="journey-${i}" class="film-shot" data-product="${product}" aria-label="${number(i)} ${label}">
          <div class="film-text">
            <div class="film-brand"><img src="../assets/${logos[product] || product}.svg" alt="${logos[product] || product}"><span>${context}</span>${concept?'<b>In development</b>':''}</div>
            <h3>${title}</h3>
            <p>${copy}</p>
          </div>
          <div class="film-screen">${screen}</div>
        </article>`).join('')}
    </div>
    <div class="film-controls">
      <button class="film-toggle" type="button"></button>
      <span class="film-clock"></span>
      <span class="film-disclosure">Sample data</span>
      <span class="film-swipe">Swipe up or down</span>
      <button type="button" class="film-reset" aria-label="Replay from the start" title="Replay from the start">${replay}</button>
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
    toggle.title = run ? 'Pause the client journey' : elapsed === duration ? 'Replay the client journey' : 'Play the client journey';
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
