/* Portfolio chat assistant: answers from this portfolio's own content.
   Optional: set CHAT_API_URL to a deployed chat-worker.js to let an AI model answer open questions. */
(function(){
  'use strict';
  const CHAT_API_URL = '';
  const PAGE_AR = document.documentElement.lang === 'ar';
  const UI = {
    en:{title:'Ask about Ahmed', sub:'Instant answers about his work', ph:'Ask a question…', send:'Send', open:'Open chat', close:'Close chat',
      hello:"Hi! I'm Ahmed's portfolio assistant. Ask me about his experience, skills, projects or availability.",
      chips:["What's his experience?","Which skills does he use?","Show me his projects","Is he available for hire?","How can I contact him?"]},
    ar:{title:'اسأل عن أحمد', sub:'إجابات فورية عن أعماله', ph:'اكتب سؤالك…', send:'إرسال', open:'فتح المحادثة', close:'إغلاق المحادثة',
      hello:'أهلًا! أنا مساعد موقع أحمد. اسألني عن خبراته ومهاراته ومشاريعه وتوفره للعمل.',
      chips:['ما خبرته؟','ما المهارات التي يستخدمها؟','أرني مشاريعه','هل هو متاح للعمل؟','كيف أتواصل معه؟']}
  };
  const T = PAGE_AR ? UI.ar : UI.en;

  const norm = s => s.toLowerCase().replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[^\p{L}\p{N}\s@.+-]/gu,' ').replace(/\s+/g,' ').trim();

  const E = (k, en, ar) => ({k:k.map(norm), en, ar});
  const KB = [
    E(['hi','hello','hey','salam','good morning','مرحبا','اهلا','السلام','هلا'],
      `Hi! I can answer questions about Ahmed's experience, skills, projects and availability. What would you like to know?`,
      `أهلًا! يمكنني الإجابة عن أسئلتك حول خبرات أحمد ومهاراته ومشاريعه وتوفره للعمل. ماذا تود أن تعرف؟`),
    E(['who is','about ahmed','introduce','who are','من هو','عن احمد','نبذه','عرفني','تعريف'],
      `Ahmed Mahmoud Hassan is a Flutter developer based in Giza, Egypt. He builds cross-platform iOS and Android apps with Flutter and Dart, using Clean Architecture, Bloc and Firebase. He currently works at The Arab Contractors in Cairo, where three of his apps replaced paper-based workflows across four departments.`,
      `أحمد محمود حسن مطوّر Flutter مقيم في الجيزة، مصر. يبني تطبيقات iOS وAndroid متعددة المنصات باستخدام Flutter وDart مع Clean Architecture وBloc وFirebase. يعمل حاليًا في المقاولون العرب بالقاهرة، حيث حلّت ثلاثة من تطبيقاته محل العمل الورقي في أربعة أقسام.`),
    E(['skill','stack','technolog','tools','languages','what does he use','مهار','تقني','ادوات'],
      `Core stack: Flutter and Dart with Clean Architecture and MVVM. State management with Bloc/Cubit and Provider. Firebase (Authentication, Firestore, Cloud Storage), REST APIs with Dio, and local storage with Hive and Sqflite. The Skills section has the full list.`,
      `الأساس: Flutter وDart مع Clean Architecture وMVVM. إدارة الحالة بـ Bloc/Cubit وProvider. Firebase (المصادقة وFirestore وCloud Storage) وواجهات REST عبر Dio والتخزين المحلي بـ Hive وSqflite. ستجد القائمة الكاملة في قسم المهارات.`),
    E(['clean architecture','architecture','bloc','cubit','mvvm','state management','provider','معماري','بلوك','هيكل'],
      `He structures every app in layers — Presentation (widgets, Bloc/Cubit), Domain (use cases, business rules) and Data (repositories over data sources) — using Clean Architecture and MVVM. He'd rather spend an extra day on architecture than pay for it in bugs later.`,
      `يبني كل تطبيق على طبقات — العرض (الواجهات وBloc/Cubit) والنطاق (حالات الاستخدام وقواعد العمل) والبيانات (مستودعات فوق مصادر البيانات) — باستخدام Clean Architecture وMVVM. يفضّل قضاء يوم إضافي في ضبط البنية على دفع ثمنها لاحقًا في الأخطاء.`),
    E(['current','right now','arab contractors','contractors','where does he work','job now','حاليا','المقاولون','يعمل','شركه'],
      `Since March 2025 he's been a Flutter Developer at The Arab Contractors in Cairo. He architects and maintains three cross-platform Flutter apps that replaced paper-based workflows across four departments, cutting manual processing time by about 60%, working in 4–8 week agile cycles.`,
      `منذ مارس 2025 يعمل مطوّر Flutter في المقاولون العرب بالقاهرة. يصمّم ويصون ثلاثة تطبيقات متعددة المنصات حلّت محل العمل الورقي في أربعة أقسام، وقلّلت زمن المعالجة اليدوية بنحو 60%، بدورات Agile من 4 إلى 8 أسابيع.`),
    E(['experience','background','career','history','years','intern','freelance','previous','worked','خبر','سنوات','تدريب','مستقل','فريلانس','سابق'],
      `Since March 2025 he's been at The Arab Contractors. Before that, he contributed to four Flutter projects at Easy Pro Code, freelanced on fintech, e-commerce and travel apps (2 client apps end-to-end and 5+ third-party apps), and interned at HDS Technology in Dubai. Exact dates are in the Experience section.`,
      `يعمل منذ مارس 2025 في المقاولون العرب. قبل ذلك ساهم في أربعة مشاريع Flutter في Easy Pro Code، وعمل بشكل حر في تطبيقات التقنية المالية والتجارة الإلكترونية والسفر (تطبيقان لعملاء من البداية للنهاية وأكثر من 5 تطبيقات لجهات خارجية)، وتدرّب في HDS Technology بدبي. التواريخ الدقيقة في قسم الخبرات.`),
    E(['project','portfolio','what has he built','apps built','work samples','مشاريع','مشروع','اعمال','تطبيقات'],
      `Five projects are showcased: Shop Deal (e-commerce, 6 modules), Book-Rental (peer-to-peer book rental), Fantasy Sky (flight, hotel and car booking with VR previews), Harith (fintech smart wallet) and Shoppable Cart (demo storefront from his HDS Technology internship). Ask me about any of them.`,
      `يعرض خمسة مشاريع: Shop Deal (تجارة إلكترونية بـ 6 وحدات) وBook-Rental (تأجير كتب بين الأفراد) وFantasy Sky (حجز طيران وفنادق وسيارات مع معاينة VR) وHarith (محفظة ذكية للتقنية المالية) وShoppable Cart (متجر تجريبي من تدريبه في HDS Technology). اسألني عن أي منها.`),
    E(['shop deal','shopdeal','e-commerce app','ecommerce','متجر'],
      `Shop Deal is a complete e-commerce app with 6 modules — multi-method auth (phone, Facebook, Google), smart search, cart, order tracking and multi-gateway payments — delivered in a single 4-week sprint. It's a personal project from 2024.`,
      `Shop Deal تطبيق تجارة إلكترونية متكامل بـ 6 وحدات — مصادقة متعددة الطرق (الهاتف وFacebook وGoogle) وبحث ذكي وسلة وتتبّع للطلبات ومدفوعات عبر بوابات متعددة — سُلّم في sprint واحد مدته 4 أسابيع. مشروع شخصي من 2024.`),
    E(['book-rental','book rental','rental','books','كتب','تأجير'],
      `Book-Rental is a peer-to-peer book rental app (graduation project, 2022). Ahmed was the sole developer across the full lifecycle — requirements, UI/UX, API integration, testing and on-time delivery.`,
      `Book-Rental تطبيق لتأجير الكتب بين الأفراد (مشروع التخرج 2022). كان أحمد المطوّر الوحيد على دورة الحياة كاملة — المتطلبات وتصميم الواجهات وتجربة المستخدم وربط الـ API والاختبار والتسليم في الموعد.`),
    E(['fantasy','sky','flight','hotel','travel','vr','طيران','سفر','فنادق'],
      `Fantasy Sky is a flight, hotel and car rental booking platform with VR destination previews, freelance work in travel, built to boost user engagement and session duration.`,
      `Fantasy Sky منصة حجز طيران وفنادق وسيارات مع معاينة افتراضية (VR) للوجهات، عمل حر في مجال السفر، صُمّمت لرفع تفاعل المستخدمين ومدة الجلسة.`),
    E(['harith','wallet','fintech','bills','محفظ','حارث','فواتير'],
      `Harith is a fintech smart wallet for bill payments, transportation and event ticketing (freelance). Ahmed personally coded 90%+ of the production UI from design specs.`,
      `Harith محفظة رقمية ذكية لسداد الفواتير والمواصلات وتذاكر الفعاليات (عمل حر). برمج أحمد بنفسه أكثر من 90% من واجهات الإنتاج انطلاقًا من مواصفات التصميم.`),
    E(['shoppable','cart','hds','storefront','سله'],
      `Shoppable Cart is a demo storefront built during his internship at HDS Technology — payment processing, live order tracking and a responsive, production-grade UI, developed under senior mentorship.`,
      `Shoppable Cart متجر تجريبي بُني أثناء تدريبه في HDS Technology — معالجة مدفوعات وتتبّع لحظي للطلبات وواجهة متجاوبة بجودة الإنتاج، بإشراف مطوّرين أكبر خبرة.`),
    E(['education','university','degree','study','graduat','benha','college','جامع','تعليم','دراس','بكالوريوس','بنها'],
      `B.Sc. in Computer Science from Benha University (Banha, Al-Qalyubia, Egypt), December 2022.`,
      `بكالوريوس علوم الحاسب من جامعة بنها (بنها، القليوبية، مصر)، ديسمبر 2022.`),
    E(['certificate','certification','course','udemy','odc','orange','workshop','شهاد','كورس','دورات','ورشه'],
      `Five certificates, all linked in the Education section: Deep Dive into Clean Architecture in Flutter; Flutter Advanced: Bloc and MVVM Pattern; Flutter Clean Architecture; Flutter Advanced: Payment Gateway Integration (all on Udemy), and a Flutter workshop (Dart, Widgets, REST APIs & State Mgmt) from Orange Digital Center.`,
      `خمس شهادات، كلها مرتبطة في قسم التعليم: Deep Dive into Clean Architecture in Flutter وFlutter Advanced: Bloc and MVVM Pattern وFlutter Clean Architecture وFlutter Advanced: Payment Gateway Integration (على Udemy)، وورشة Flutter (Dart وWidgets وREST APIs وإدارة الحالة) من Orange Digital Center.`),
    E(['contact','email','mail','reach','phone','call','whatsapp','number','linkedin','github','تواصل','ايميل','بريد','رقم','هاتف'],
      `Email: ahmedrosea20@gmail.com · Phone: +20 112-871-3021 · GitHub: github.com/ahmedmahmoud-softwaredev · LinkedIn: linkedin.com/in/ahmed-mahmoud-abaa771a7. You can also use the contact form at the bottom of the page.`,
      `البريد: ahmedrosea20@gmail.com · الهاتف: +20 112-871-3021 · GitHub: github.com/ahmedmahmoud-softwaredev · LinkedIn: linkedin.com/in/ahmed-mahmoud-abaa771a7. ويمكنك أيضًا استخدام نموذج التواصل أسفل الصفحة.`),
    E(['where','location','based','live','giza','cairo','egypt','remote','مكان','اين','يقيم','مقيم','الجيزه','القاهره','عن بعد'],
      `He's based in Giza, Egypt, works in Cairo, and is happy to work remotely.`,
      `مقيم في الجيزة، مصر، ويعمل في القاهرة، ويسعده العمل عن بُعد.`),
    E(['hire','hiring','available','availability','open to','opportunit','full-time','full time','contract','متاح','توظيف','وظيف','للعمل','تعاقد'],
      `Yes — Ahmed is open to full-time Flutter roles and to freelance or contract work (alongside his job, for scoped mobile projects). The quickest way to reach him is the contact form or ahmedrosea20@gmail.com.`,
      `نعم — أحمد متاح لوظائف Flutter بدوام كامل وللعمل الحر أو التعاقدي (بجانب وظيفته لمشاريع موبايل محددة النطاق). أسرع طريقة للوصول إليه هي نموذج التواصل أو ahmedrosea20@gmail.com.`),
    E(['salary','rate','price','cost','how much','pay','سعر','راتب','تكلف','اجر','اسعار'],
      `I don't have rate or salary information. Please email Ahmed at ahmedrosea20@gmail.com to discuss.`,
      `ليست لدي معلومات عن الأسعار أو الرواتب. راسل أحمد على ahmedrosea20@gmail.com للنقاش.`),
    E(['cv','resume','سيره ذاتيه','سيرته','سيرتك'],
      `You can download his CV with the "Download CV" link at the top of the page.`,
      `يمكنك تحميل سيرته الذاتية من رابط «تحميل السيرة الذاتية» أعلى الصفحة.`),
    E(['service','offer','what can you','help with','خدمات','خدمه'],
      `Freelance and contract work: cross-platform Flutter app builds (iOS and Android from one codebase), Clean Architecture refactors of existing apps, and Firebase integration (auth, Firestore, Cloud Storage, messaging).`,
      `العمل الحر والتعاقدي: بناء تطبيقات Flutter متعددة المنصات (iOS وAndroid من قاعدة كود واحدة)، وإعادة هيكلة التطبيقات الحالية إلى Clean Architecture، وتكامل Firebase (المصادقة وFirestore وCloud Storage والرسائل).`),
    E(['thanks','thank you','thx','شكرا','شكراً'],
      `You're welcome! Anything else you'd like to know about Ahmed?`,
      `العفو! هل تود معرفة شيء آخر عن أحمد؟`)
  ];
  const FALLBACK = {
    en:`I don't have that information here. I can answer about Ahmed's skills, experience, projects, education, certifications and availability — or you can email him at ahmedrosea20@gmail.com.`,
    ar:`لا أملك هذه المعلومة. يمكنني الإجابة عن مهارات أحمد وخبراته ومشاريعه وتعليمه وشهاداته وتوفره للعمل — أو راسله على ahmedrosea20@gmail.com.`
  };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

  function localAnswer(text){
    const q = norm(text), padded = ' ' + q + ' ';
    const useAr = /[\u0600-\u06FF]/.test(text) ? true : (/[a-z]/i.test(text) ? false : PAGE_AR);
    let best = null, bestScore = 0;
    KB.forEach(e=>{
      let s = 0;
      e.k.forEach(k=>{
        const latin = /^[a-z]/.test(k);
        const hit = latin ? (k.length <= 3 ? new RegExp('(^| )' + esc(k) + '( |$)').test(q) : padded.includes(' ' + k)) : q.includes(k);
        if(hit) s += k.length;
      });
      if(s > bestScore){ bestScore = s; best = e; }
    });
    if(!best || bestScore < 2) return {text: useAr ? FALLBACK.ar : FALLBACK.en, miss:true};
    return {text: useAr ? best.ar : best.en, miss:false};
  }
  window.__chatAnswer = localAnswer;

  /* ---------- UI ---------- */
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if(cls) n.className = cls; if(txt) n.textContent = txt; return n; };
  const fab = el('button', 'chat-fab'); fab.type = 'button'; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'chat-panel'); fab.setAttribute('aria-label', T.open);
  const ICON_OPEN = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  const ICON_CLOSE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  fab.innerHTML = ICON_OPEN;

  const panel = el('section', 'chat'); panel.id = 'chat-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T.title);
  const head = el('div', 'chat-head');
  const titles = el('div'); titles.append(el('strong', 'chat-title', T.title), el('span', 'chat-sub', T.sub));
  head.append(titles);
  const msgs = el('div', 'chat-msgs'); msgs.setAttribute('role', 'log'); msgs.setAttribute('aria-live', 'polite');
  const chips = el('div', 'chat-chips');
  const form = el('form', 'chat-form');
  const input = el('input'); input.type = 'text'; input.placeholder = T.ph; input.setAttribute('aria-label', T.ph); input.autocomplete = 'off'; input.maxLength = 300;
  const send = el('button', 'chat-send', T.send); send.type = 'submit';
  form.append(input, send);
  panel.append(head, msgs, chips, form);
  document.body.append(panel, fab);

  function linkify(parent, text){
    const re = /([\w.+-]+@[\w-]+\.[\w.-]*\w|(?:https?:\/\/)?(?:github|linkedin)\.com\/[\w\-\/.]*[\w\/])/g;
    let last = 0, m;
    while((m = re.exec(text))){
      parent.append(document.createTextNode(text.slice(last, m.index)));
      const a = document.createElement('a'), t = m[0];
      a.textContent = t; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.href = t.includes('@') ? 'mailto:' + t : (/^https?:/.test(t) ? t : 'https://' + t);
      parent.append(a); last = m.index + t.length;
    }
    parent.append(document.createTextNode(text.slice(last)));
  }
  function addMsg(role, text){
    const m = el('div', 'msg ' + role); linkify(m, text); msgs.append(m); msgs.scrollTop = msgs.scrollHeight; return m;
  }
  function addTyping(){
    const m = el('div', 'msg bot typing'); m.append(el('i'), el('i'), el('i')); msgs.append(m); msgs.scrollTop = msgs.scrollHeight; return m;
  }
  function showChips(){
    chips.textContent = '';
    T.chips.forEach(c=>{ const b = el('button', 'chat-chip', c); b.type = 'button'; b.addEventListener('click', ()=> ask(c)); chips.append(b); });
  }

  const history = []; let busy = false, greeted = false;
  async function ask(text){
    text = text.trim(); if(!text || busy) return;
    busy = true; chips.textContent = '';
    addMsg('user', text); history.push({role:'user', content:text}); input.value = '';
    const typing = addTyping();
    let reply = null, miss = false;
    if(CHAT_API_URL){
      try{
        const r = await fetch(CHAT_API_URL, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({messages:history.slice(-6)})});
        if(r.ok){ const j = await r.json(); reply = j.reply || null; }
      }catch(e){ /* fall back to built-in answers */ }
    }
    if(!reply){
      await new Promise(r=> setTimeout(r, 450 + Math.random()*350));
      const a = localAnswer(text); reply = a.text; miss = a.miss;
    }
    typing.remove(); addMsg('bot', reply); history.push({role:'assistant', content:reply});
    if(miss) showChips();
    busy = false; input.focus();
  }

  function setOpen(open){
    panel.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', String(open));
    fab.setAttribute('aria-label', open ? T.close : T.open);
    fab.innerHTML = open ? ICON_CLOSE : ICON_OPEN;
    if(open){
      if(!greeted){ greeted = true; addMsg('bot', T.hello); showChips(); }
      setTimeout(()=> input.focus(), 250);
    }else fab.focus();
  }
  fab.addEventListener('click', ()=> setOpen(!panel.classList.contains('open')));
  form.addEventListener('submit', e=>{ e.preventDefault(); ask(input.value); });
  document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });
})();
