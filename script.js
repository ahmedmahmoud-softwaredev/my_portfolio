/* ---------- preferences: language, motion, first-visit intro ---------- */
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
};
const lang = (store.get('ah-lang') === 'ar' && window.AR) ? 'ar' : 'en';
const motionOff = store.get('ah-motion') === 'off';
let introSeen = false;
try{ introSeen = !!sessionStorage.getItem('ah-intro'); }catch(e){}
const introDelay = introSeen ? .15 : 2.5;
const tr = s => (lang === 'ar' && window.AR[s]) || s;

if(lang === 'ar'){
  const html = document.documentElement;
  html.lang = 'ar'; html.dir = 'rtl';
  const font = document.createElement('link');
  font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap';
  document.head.appendChild(font);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n=>{
    if(n.parentElement.closest('script,style')) return;
    const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    if(t && window.AR[t]) n.nodeValue = window.AR[t];
  });
  document.querySelectorAll('[aria-label],[placeholder],[alt]').forEach(el=>{
    ['aria-label', 'placeholder', 'alt'].forEach(k=>{ const v = el.getAttribute(k); if(v && window.AR[v]) el.setAttribute(k, window.AR[v]); });
  });
  document.title = window.AR['__title'];
}

(function(){
  const lb = document.getElementById('lang-toggle'), mb = document.getElementById('motion-toggle');
  const PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>';
  if(lb){
    lb.textContent = lang === 'ar' ? 'EN' : 'عربي';
    if(lang === 'ar') lb.lang = 'en';
    lb.setAttribute('aria-label', tr('Switch language'));
    lb.addEventListener('click', ()=>{ store.set('ah-lang', lang === 'ar' ? 'en' : 'ar'); location.reload(); });
  }
  if(mb){
    mb.innerHTML = motionOff ? PLAY : PAUSE;
    mb.setAttribute('aria-pressed', String(!motionOff));
    mb.setAttribute('aria-label', tr(motionOff ? 'Turn animations on' : 'Turn animations off'));
    mb.addEventListener('click', ()=>{ store.set('ah-motion', motionOff ? 'on' : 'off'); location.reload(); });
  }
})();

/* ---------- theme toggle ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches || motionOff;
const root = document.body;
const themeBtn = document.getElementById('theme-toggle');
const iconMoon = document.getElementById('icon-moon');
function setTheme(t){
  root.setAttribute('data-theme', t);
  try{ localStorage.setItem('ah-theme', t); }catch(e){}
  themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
  iconMoon.innerHTML = t === 'dark'
    ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
    : '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
}
try{
  const saved = localStorage.getItem('ah-theme');
  if(saved) setTheme(saved); else setTheme('dark');
}catch(e){ setTheme('dark'); }
themeBtn.addEventListener('click', ()=>{
  const cur = root.getAttribute('data-theme');
  setTheme(cur === 'dark' ? 'light' : 'dark');
});

/* ---------- scroll progress + back to top ---------- */
const progressBar = document.getElementById('scroll-progress');
const totop = document.getElementById('totop');
window.addEventListener('scroll', ()=>{
  const h = document.documentElement;
  const scrolled = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  progressBar.style.transform = 'scaleX(' + scrolled + ')';
  totop.classList.toggle('show', h.scrollTop > 500);
});
totop.addEventListener('click', ()=>{ window.__lenis ? window.__lenis.scrollTo(0, {duration:1.4}) : window.scrollTo({top:0, behavior:'smooth'}); });

/* ---------- copy email ---------- */
document.getElementById('copy-email').addEventListener('click', ()=>{
  const email = document.getElementById('email-val').textContent;
  (navigator.clipboard?.writeText(email) ?? Promise.reject()).then(showToast(tr('Email copied to clipboard')), showToast(tr('Copy failed. Select the address instead.')));
});
function showToast(msg){
  return function(){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'), 2200);
  }
}

/* ---------- contact form: sends through FormSubmit, falls back to the visitor's email app ---------- */
// Option A (default): FormSubmit, needs a one-time activation email.
// Option B: paste a free access key from web3forms.com below and it is used instead (no activation, works where FormSubmit is blocked).
const WEB3FORMS_KEY = 'aca6ee58-c515-42a0-9354-ac9e5b94a374';
const FORM_ENDPOINT = WEB3FORMS_KEY ? 'https://api.web3forms.com/submit' : 'https://formsubmit.co/ajax/ahmedrosea20@gmail.com';
document.getElementById('contact-form').addEventListener('submit', async function(e){
  e.preventDefault();
  const form = this;
  if(form.querySelector('[name="_honey"]').value) return;
  const btn = form.querySelector('button[type="submit"],button'), status = form.querySelector('.form-status');
  const name = document.getElementById('cf-name').value;
  const email = document.getElementById('cf-email').value;
  const msg = document.getElementById('cf-msg').value;
  btn.disabled = true;
  let out = null;
  status.className = 'form-status'; status.textContent = tr('Sending…');
  try{
    const res = await fetch(FORM_ENDPOINT, {
      method:'POST',
      headers:{'Content-Type':'application/json', 'Accept':'application/json'},
      body:JSON.stringify(WEB3FORMS_KEY
        ? {access_key:WEB3FORMS_KEY, name, email, message:msg, subject:'Portfolio contact from ' + name}
        : {name, email, message:msg, _subject:'Portfolio contact from ' + name, _replyto:email, _captcha:'false'})
    });
    out = await res.json();
    if(!res.ok || String(out.success) !== 'true') throw new Error('send failed');
    form.reset();
    status.classList.add('ok'); status.textContent = tr('Thanks! Your message was sent.');
  }catch(err){
    console.error('Contact form error:', err, out);
    const reason = out && out.message ? ' (' + out.message + ')' : '';
    status.classList.add('err');
    status.textContent = tr("Couldn't send your message. Please email me directly:") + reason + ' ';
    const mail = document.createElement('a');
    mail.href = 'mailto:ahmedrosea20@gmail.com?subject=' + encodeURIComponent('Portfolio contact from ' + name) + '&body=' + encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
    mail.textContent = tr('Open email app');
    status.appendChild(mail);
  }finally{
    btn.disabled = false;
  }
});

/* ---------- phone screen cycling ---------- */
const apps = [
  {name:'Shop Deal', build:'Build succeeded in 1.4s'},
  {name:'Harith', build:'Build succeeded in 1.1s'},
  {name:'Fantasy Sky', build:'Build succeeded in 1.6s'},
  {name:'Book-Rental', build:'Build succeeded in 0.9s'}
];
let appIdx = 0;
setInterval(()=>{
  appIdx = (appIdx+1) % apps.length;
  const nameEl = document.getElementById('phone-app-name');
  const buildEl = document.getElementById('build-text');
  if(window.gsap && !reduceMotion){
    gsap.to(nameEl, {opacity:0, y:-6, duration:.25, onComplete:()=>{
      nameEl.textContent = apps[appIdx].name;
      gsap.fromTo(nameEl, {opacity:0,y:6}, {opacity:1,y:0,duration:.3});
    }});
  } else {
    nameEl.textContent = apps[appIdx].name;
  }
  buildEl.textContent = apps[appIdx].build;
}, 3200);

/* ---------- GSAP scroll reveals ---------- */
if(window.gsap && window.ScrollTrigger && !reduceMotion){
  gsap.registerPlugin(ScrollTrigger);

  ScrollTrigger.batch('.reveal:not(.section-title)', {
    start:'top 90%', once:true,
    onEnter:batch=> gsap.to(batch, {opacity:1, y:0, duration:1.2, ease:'expo.out', stagger:.1, overwrite:true})
  });

  // hero entrance sequence
  gsap.timeline({delay:introDelay})
    .from('.hero-eyebrow', {opacity:0, y:16, duration:.6, ease:'expo.out'})
    .from('.hero-desc', {opacity:0, y:18, duration:.6, ease:'expo.out'}, '-=.4')
    .from('.hero-actions', {opacity:0, y:16, duration:.6, ease:'expo.out'}, '-=.35')
    .from('.hero-stat', {opacity:0, y:14, duration:.5, stagger:.08, ease:'expo.out'}, '-=.3')
    .from('.phone', {opacity:0, scale:.9, rotateY:14, duration:1, ease:'expo.out'}, '-=.9')
    .from('.build-toast', {opacity:0, y:16, duration:.5, ease:'expo.out'}, '-=.2');


  // timeline dots pulse for current role
  gsap.to('.tl-item.current .tl-dot', {scale:1.15, duration:1, repeat:-1, yoyo:true, ease:'sine.inOut'});

} else {
  document.querySelectorAll('.reveal').forEach(el=>{el.style.opacity=1; el.style.transform='none';});
}

/* ---------- mobile menu ---------- */
const menuBtn = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
function setMenu(open){
  navLinks.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', tr(open ? 'Close menu' : 'Open menu'));
}
menuBtn.addEventListener('click', ()=> setMenu(!navLinks.classList.contains('open')));
navLinks.addEventListener('click', e=>{ if(e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e=>{ if(e.key === 'Escape') setMenu(false); });

/* ---------- active section indicator ---------- */
const navMap = new Map([...navLinks.querySelectorAll('a[href^="#"]')].map(a=>[a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver(entries=>{
  entries.forEach(en=>{
    if(!en.isIntersecting) return;
    navMap.forEach(a=>a.classList.remove('active'));
    navMap.get(en.target.id)?.classList.add('active');
  });
}, {rootMargin:'-45% 0px -50% 0px'});
navMap.forEach((_, id)=>{ const s = document.getElementById(id); if(s) spy.observe(s); });



/* ---------- extra motion (skipped for reduced motion) ---------- */
(function(){
  if(reduceMotion || !window.gsap) return;
  document.documentElement.classList.add('anim');

  // inertial smooth scrolling, driven by the same ticker as GSAP
  if(window.Lenis){
    const lenis = new Lenis({lerp:.09, smoothWheel:true});
    window.__lenis = lenis;
    if(window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t=> lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', e=>{
      const a = e.target.closest('a[href^="#"]'); if(!a) return;
      const id = a.getAttribute('href');
      const t = id.length > 1 && document.querySelector(id); if(!t) return;
      e.preventDefault();
      lenis.scrollTo(t, {offset:-70, duration:1.4});
    });
  }

  document.querySelectorAll('.hero-stat b').forEach(b=>{
    const m = b.textContent.match(/^(\D*)(\d+)(\D*)$/); if(!m) return;
    const o = {v:0};
    gsap.to(o, {v:+m[2], duration:2, delay:.9, ease:'expo.out', onUpdate:()=>{ b.textContent = m[1] + Math.round(o.v) + m[3]; }});
  });
  if(window.ScrollTrigger){
    gsap.fromTo('.timeline', {'--draw':0}, {'--draw':1, ease:'none', scrollTrigger:{trigger:'.timeline', start:'top 70%', end:'bottom 70%', scrub:.5}});
    gsap.to('.aurora', {yPercent:-15, ease:'none', scrollTrigger:{trigger:document.body, start:'top top', end:'bottom bottom', scrub:.8}});
  }
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;

  // eased pointer follow: the target jumps, the visible value glides toward it
  function follow(apply){
    let tx=0, ty=0, cx=0, cy=0, on=false;
    const tick = ()=>{
      cx += (tx-cx)*.12; cy += (ty-cy)*.12; apply(cx, cy);
      if(Math.abs(tx-cx) + Math.abs(ty-cy) < .1){ gsap.ticker.remove(tick); on = false; }
    };
    return (x, y)=>{ tx = x; ty = y; if(!on){ if(!cx && !cy){ cx = x; cy = y; } on = true; gsap.ticker.add(tick); } };
  }
  const hero = document.getElementById('hero');
  const glow = follow((x,y)=>{ hero.style.setProperty('--hx', x + 'px'); hero.style.setProperty('--hy', y + 'px'); });
  hero.addEventListener('pointermove', e=>{ const r = hero.getBoundingClientRect(); glow(e.clientX - r.left, e.clientY - r.top); });

  const pw = document.querySelector('.phone-wrap'), ph = document.querySelector('.phone');
  gsap.set(ph, {transformPerspective:900});
  const qrx = gsap.quickTo(ph, 'rotationX', {duration:1, ease:'power3.out'});
  const qry = gsap.quickTo(ph, 'rotationY', {duration:1, ease:'power3.out'});
  pw.addEventListener('pointermove', e=>{
    const r = pw.getBoundingClientRect();
    qry(((e.clientX - r.left)/r.width - .5)*14);
    qrx(-((e.clientY - r.top)/r.height - .5)*10);
  });
  pw.addEventListener('pointerleave', ()=>{ qrx(0); qry(0); });

  document.querySelectorAll('.skill-card,.project-card,.service-card,.edu-card,.layer').forEach(el=>{
    el.classList.add('spot');
    const f = follow((x,y)=>{ el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px'); });
    el.addEventListener('pointermove', e=>{ const r = el.getBoundingClientRect(); f(e.clientX - r.left, e.clientY - r.top); });
  });

  document.querySelectorAll('.btn,.btn-nav-cta').forEach(b=>{
    const qx = gsap.quickTo(b, 'x', {duration:.7, ease:'power3.out'});
    const qy = gsap.quickTo(b, 'y', {duration:.7, ease:'power3.out'});
    b.addEventListener('pointermove', e=>{
      const r = b.getBoundingClientRect();
      qx((e.clientX - r.left - r.width/2)*.2); qy((e.clientY - r.top - r.height/2)*.3);
    });
    b.addEventListener('pointerleave', ()=>{ qx(0); qy(0); });
  });
})();

/* ---------- intro, headline reveals, parallax, cursor ---------- */
(function(){
  const loader = document.getElementById('loader');
  if(reduceMotion || !window.gsap){ if(loader) loader.remove(); return; }
  const lenis = window.__lenis;

  if(loader && introSeen){ loader.remove(); }
  else if(loader){
    try{ sessionStorage.setItem('ah-intro', '1'); }catch(e){}
    const num = document.getElementById('ld-num'), o = {v:0};
    const nameEl = loader.querySelector('.ld-name');
    if(lenis) lenis.stop();
    const letters = (lang === 'ar' ? ['أحمد', 'محمود'] : [...'Ahmed Mahmoud']).map(ch=>{
      const w = document.createElement('span'), n = document.createElement('span');
      w.className = 'w'; n.className = 'wi'; n.textContent = ch === ' ' ? '\u00a0' : ch;
      w.appendChild(n); nameEl.appendChild(w); return n;
    });
    gsap.set(letters, {yPercent:115});
    gsap.set('.ld-role', {opacity:0, y:10});
    gsap.timeline({onComplete:()=>{ loader.remove(); if(lenis) lenis.start(); }})
      .to(letters, {yPercent:0, duration:1.1, stagger:.045, ease:'expo.out'}, 0)
      .to('.ld-role', {opacity:1, y:0, duration:.9, ease:'expo.out'}, .5)
      .to(o, {v:100, duration:1.6, ease:'power2.inOut', onUpdate:()=>{ num.textContent = Math.round(o.v); }}, 0)
      .to('.ld-line b', {scaleX:1, duration:1.6, ease:'power2.inOut'}, 0)
      .to(letters, {yPercent:-115, duration:.6, stagger:.025, ease:'power3.in'}, 1.75)
      .to('.ld-role,.ld-foot', {opacity:0, duration:.4, ease:'power2.in'}, 1.75)
      .to('.ld-cols i', {yPercent:-100, duration:1, stagger:{each:.08, from:'center'}, ease:'expo.inOut'}, 2.15);
  }

  function splitWords(el){
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/\s+/).forEach((w, i, a)=>{
      const o = document.createElement('span'), n = document.createElement('span');
      o.className = 'w'; o.setAttribute('aria-hidden', 'true');
      n.className = 'wi'; n.textContent = w;
      o.appendChild(n); el.appendChild(o);
      if(i < a.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return el.querySelectorAll('.wi');
  }

  const heroWords = splitWords(document.querySelector('.hero-title'));
  gsap.set(heroWords, {yPercent:115});
  gsap.to(heroWords, {yPercent:0, duration:1.3, stagger:.09, ease:'expo.out', delay:introDelay});

  if(window.ScrollTrigger){
    document.querySelectorAll('.section-title').forEach(t=>{
      const words = splitWords(t);
      gsap.set(words, {yPercent:115});
      ScrollTrigger.create({trigger:t, start:'top 88%', once:true,
        onEnter:()=> gsap.to(words, {yPercent:0, duration:1.2, stagger:.07, ease:'expo.out'})});
    });
    document.querySelectorAll('.skill-card').forEach(card=>{
      ScrollTrigger.create({trigger:card, start:'top 85%', once:true,
        onEnter:()=> gsap.from(card.querySelectorAll('.chip'), {opacity:0, y:12, scale:.9, duration:.7, stagger:.04, delay:.25, ease:'back.out(1.6)'})});
    });
    // hero scroll effect: computed from the scroll position on every frame, so no stale state survives a resize
    const heroGrid = document.querySelector('.hero-grid'), phoneWrap = document.querySelector('.phone-wrap');
    const heroFx = ()=>{
      if(window.innerWidth <= 900){ heroGrid.style.opacity = ''; heroGrid.style.transform = ''; phoneWrap.style.transform = ''; return; }
      const p = gsap.utils.clamp(0, 1, window.scrollY / Math.max(1, document.getElementById('hero').offsetHeight));
      heroGrid.style.opacity = String(1 - .7*p);
      heroGrid.style.transform = 'scale(' + (1 - .03*p) + ')';
      phoneWrap.style.transform = 'translateY(' + (-10*p) + '%)';
    };
    window.addEventListener('scroll', heroFx, {passive:true});
    window.addEventListener('resize', heroFx);
    heroFx();
  }

  if(lenis){
    const navEl = document.querySelector('nav');
    const skew = gsap.quickTo('.marquee', 'skewX', {duration:.6, ease:'power3.out'});
    lenis.on('scroll', ({velocity, direction, scroll})=>{
      navEl.classList.toggle('hide', direction === 1 && scroll > 240 && !navLinks.classList.contains('open'));
      skew(gsap.utils.clamp(-8, 8, -velocity * .35));
    });
  }

  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const ring = document.createElement('div');
  ring.className = 'cursor'; ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  const rx = gsap.quickTo(ring, 'x', {duration:.45, ease:'power3.out'});
  const ry = gsap.quickTo(ring, 'y', {duration:.45, ease:'power3.out'});
  window.addEventListener('pointermove', e=>{ ring.classList.add('on'); rx(e.clientX); ry(e.clientY); }, {passive:true});
  document.addEventListener('pointerleave', ()=> ring.classList.remove('on'));
  document.addEventListener('pointerover', e=> ring.classList.toggle('big', !!e.target.closest('a,button,.spot,input,textarea')));

  document.querySelectorAll('.project-card').forEach(card=>{
    gsap.set(card, {transformPerspective:1000});
    const tx = gsap.quickTo(card, 'rotationX', {duration:.9, ease:'power3.out'});
    const ty = gsap.quickTo(card, 'rotationY', {duration:.9, ease:'power3.out'});
    card.addEventListener('pointermove', e=>{
      const r = card.getBoundingClientRect();
      ty(((e.clientX - r.left)/r.width - .5)*5); tx(-((e.clientY - r.top)/r.height - .5)*5);
    });
    card.addEventListener('pointerleave', ()=>{ tx(0); ty(0); });
  });
})();

/* ---------- pro layer: network, dots, scramble, section lines, footer ---------- */
(function(){
  if(reduceMotion || !window.gsap) return;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hero = document.getElementById('hero');

  // interactive particle network behind the hero
  const cv = document.createElement('canvas');
  cv.className = 'net'; cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, pts = [], mx = -999, my = -999, visible = true, accent = '#FF8A4C', frame = 0;
  function size(){
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W*d; cv.height = H*d; ctx.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({length:Math.min(70, Math.round(W*H/20000))}, ()=>({x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.25, vy:(Math.random()-.5)*.25}));
  }
  size();
  window.addEventListener('resize', size);
  new IntersectionObserver(e=>{ visible = e[0].isIntersecting; }).observe(hero);
  if(fine){
    hero.addEventListener('pointermove', e=>{ const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', ()=>{ mx = my = -999; });
  }
  gsap.ticker.add(()=>{
    if(!visible) return;
    if(frame++ % 60 === 0) accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || accent;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ctx.strokeStyle = accent;
    for(let i = 0; i < pts.length; i++){
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0 || p.x > W) p.vx *= -1;
      if(p.y < 0 || p.y > H) p.vy *= -1;
      ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 6.283); ctx.fill();
      for(let k = i + 1; k < pts.length; k++){
        const q = pts[k], d = Math.hypot(p.x - q.x, p.y - q.y);
        if(d < 120){ ctx.globalAlpha = (1 - d/120)*.22; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      const dm = Math.hypot(p.x - mx, p.y - my);
      if(dm < 170){ ctx.globalAlpha = (1 - dm/170)*.55; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mx, my); ctx.stroke(); }
    }
  });

  // side dots for section navigation
  const secs = ['hero', ...navMap.keys()].map(id=>document.getElementById(id)).filter(Boolean)
    .sort((a, b)=> a.compareDocumentPosition(b) & 4 ? -1 : 1);
  const ul = document.createElement('ul'); ul.className = 'dots';
  const dots = new Map();
  secs.forEach(s=>{
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + s.id; a.dataset.label = tr(s.id === 'hero' ? 'Intro' : s.id.charAt(0).toUpperCase() + s.id.slice(1));
    a.setAttribute('aria-label', a.dataset.label);
    li.appendChild(a); ul.appendChild(li); dots.set(s.id, a);
  });
  document.body.appendChild(ul);
  const dotSpy = new IntersectionObserver(es=> es.forEach(en=>{
    if(!en.isIntersecting) return;
    dots.forEach(a=> a.classList.remove('active'));
    dots.get(en.target.id)?.classList.add('active');
  }), {rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=> dotSpy.observe(s));

  if(window.ScrollTrigger){
    // section divider lines draw in
    document.querySelectorAll('main>section:not(#hero)').forEach(s=>{
      const line = document.createElement('i'); line.className = 'sec-line'; line.setAttribute('aria-hidden', 'true');
      s.prepend(line);
      gsap.set(line, {'--line':0});
      ScrollTrigger.create({trigger:s, start:'top 85%', once:true, onEnter:()=> gsap.to(line, {'--line':1, duration:1.6, ease:'expo.out'})});
    });
    // footer call-to-action: letters rise one by one
    const cta = document.querySelector('.footer-cta span');
    if(cta){
      const text = cta.textContent;
      cta.textContent = '';
      (lang === 'ar' ? text.split(' ') : [...text]).forEach(ch=>{
        const w = document.createElement('span'), n = document.createElement('span');
        w.className = 'w'; n.className = 'wi'; n.textContent = ch === ' ' ? '\u00a0' : ch;
        w.appendChild(n); cta.appendChild(w);
      });
      const letters = cta.querySelectorAll('.wi');
      gsap.set(letters, {yPercent:115});
      ScrollTrigger.create({trigger:cta, start:'top 92%', once:true, onEnter:()=> gsap.to(letters, {yPercent:0, duration:1.3, stagger:.045, ease:'expo.out'})});
    }
  }
})();

/* ---------- nav link roll hover ---------- */
document.querySelectorAll('.nav-links a').forEach(a=>{
  const text = a.textContent.trim();
  a.textContent = '';
  const wrap = document.createElement('span'), inner = document.createElement('span'), clone = document.createElement('span');
  wrap.className = 'roll'; inner.className = 'roll-i'; clone.className = 'roll-c';
  inner.textContent = text; clone.textContent = text; clone.setAttribute('aria-hidden', 'true');
  inner.appendChild(clone); wrap.appendChild(inner); a.appendChild(wrap);
});

/* ---------- certificate links: fill data-url in the HTML to activate ---------- */
document.querySelectorAll('.cert-item[data-url]').forEach(li=>{
  const url = li.dataset.url.trim();
  if(!url) return;
  const link = document.createElement('a');
  link.className = 'cert-link'; link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', li.querySelector('.cert-name').textContent + ', ' + tr('view certificate (opens in a new tab)'));
  while(li.firstChild) link.appendChild(li.firstChild);
  const arrow = document.createElement('span');
  arrow.className = 'cert-arrow'; arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '\u2197';
  link.appendChild(arrow); li.appendChild(link);
});
