/* Shared behavior for the ES and EN home pages. Text lives in the HTML. */
/* Accessibility panel: same 'a11y-prefs' contract as the previous site. */
(function(){
  var R=document.documentElement, LS='a11y-prefs', CLASES=['a11y-contraste','a11y-claro','a11y-fuente','a11y-links','a11y-quieto'], P={cls:[],txt:1};
  try{var s=JSON.parse(localStorage.getItem(LS)); if(s&&typeof s==='object'){P.cls=Array.isArray(s.cls)?s.cls.filter(function(c){return CLASES.indexOf(c)>-1;}):[];P.txt=[0,1,2].indexOf(s.txt)>-1?s.txt:1;}}catch(_){}
  function guarda(){try{localStorage.setItem(LS,JSON.stringify(P));}catch(_){}}
  function aplica(){
    CLASES.forEach(function(c){R.classList.toggle(c,P.cls.indexOf(c)>-1);});
    R.classList.toggle('a11y-txt1',P.txt===1); R.classList.toggle('a11y-txt2',P.txt===2);
    document.querySelectorAll('.a11y-sw').forEach(function(b){b.setAttribute('aria-pressed',P.cls.indexOf(b.dataset.cls)>-1?'true':'false');});
    document.querySelectorAll('.a11y-txt button').forEach(function(b){b.classList.toggle('on',+b.dataset.txt===P.txt);});
  }
  var btn=document.getElementById('a11yBtn'), pan=document.getElementById('a11yPanel');
  if(btn&&pan){
    function cierra(foco){pan.classList.remove('open');btn.setAttribute('aria-expanded','false');if(foco)btn.focus();}
    btn.addEventListener('click',function(){var ab=pan.classList.toggle('open');btn.setAttribute('aria-expanded',ab?'true':'false');if(ab)pan.querySelector('button').focus();});
    pan.addEventListener('click',function(e){
      var sw=e.target.closest('.a11y-sw');
      if(sw){var c=sw.dataset.cls,i=P.cls.indexOf(c);
        if(i>-1)P.cls.splice(i,1); else {P.cls.push(c); var otra=c==='a11y-contraste'?'a11y-claro':c==='a11y-claro'?'a11y-contraste':null; if(otra&&P.cls.indexOf(otra)>-1)P.cls.splice(P.cls.indexOf(otra),1);}
        guarda();aplica();return;}
      var t=e.target.closest('[data-txt]'); if(t){P.txt=+t.dataset.txt;guarda();aplica();}
    });
    var reset=document.getElementById('a11yReset'); if(reset)reset.addEventListener('click',function(){P={cls:[],txt:1};guarda();aplica();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pan.classList.contains('open'))cierra(true);});
    document.addEventListener('pointerdown',function(e){if(pan.classList.contains('open')&&!e.target.closest('.a11y-panel')&&!e.target.closest('.a11y-btn'))cierra(false);});
  }
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&P.cls.indexOf('a11y-quieto')<0)P.cls.push('a11y-quieto');
  aplica();
})();

(function(){
  const buttons=[...document.querySelectorAll('[data-route]')];
  buttons.forEach(button=>button.addEventListener('click',()=>{
    buttons.forEach(item=>{
      const selected=item===button;
      item.setAttribute('aria-pressed',String(selected));
      const panel=document.getElementById(item.dataset.route);
      if(panel)panel.hidden=!selected;
    });
    button.closest('.switch')?.classList.toggle('business',buttons.indexOf(button)===1);
  }));
  const fine=matchMedia('(pointer: fine)');
  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('pointermove',event=>{
      if(!fine.matches||document.documentElement.classList.contains('a11y-quieto')||document.documentElement.classList.contains('a11y-contraste')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const rect=card.getBoundingClientRect();
      card.style.setProperty('--mx',event.clientX-rect.left+'px');
      card.style.setProperty('--my',event.clientY-rect.top+'px');
    });
    card.addEventListener('pointerleave',()=>{card.style.removeProperty('--mx');card.style.removeProperty('--my');});
  });
})();

(function(){
  const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quiet=()=>reduced.matches||root.classList.contains('a11y-quieto')||root.classList.contains('a11y-contraste');
  document.querySelectorAll('.switch button').forEach(button=>button.addEventListener('click',()=>{
    const sw=button.closest('.switch'); if(quiet())return;
    sw.classList.remove('moving'); void sw.offsetWidth; sw.classList.add('moving');
  }));
  document.querySelectorAll('.log-line').forEach((line,i)=>{
    if(quiet())line.classList.add('show');
    else setTimeout(()=>line.classList.add('show'),300+i*500);
  });
  const counters=document.querySelectorAll('[data-count]');
  const reveals=document.querySelectorAll('.revela');
  if('IntersectionObserver' in window){
    if(!quiet())root.classList.add('js-revela');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return; observer.unobserve(entry.target);
      const el=entry.target;
      if(el.classList.contains('revela')){el.classList.add('visible');return;}
      if(quiet())return;
      const raw=el.dataset.count,target=Number(raw),decimals=raw.includes('.')?raw.split('.')[1].length:0,start=performance.now();
      function tick(now){if(quiet()){el.textContent=raw;return;}const p=Math.min((now-start)/900,1);el.textContent=(target*(1-Math.pow(1-p,3))).toFixed(decimals);if(p<1)requestAnimationFrame(tick);}
      requestAnimationFrame(tick);
    }),{threshold:.2});
    counters.forEach(el=>observer.observe(el));
    /* Tall sections can never reach a ratio threshold, so reveal as soon as any part enters. */
    const revealer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealer.unobserve(entry.target);}}),{threshold:0,rootMargin:'0px 0px -8% 0px'});
    reveals.forEach(el=>revealer.observe(el));
  }
  const hero=document.querySelector('.hero'), zoom=document.querySelector('.hero-zoom');
  function update(){if(!hero||!zoom)return;if(quiet()){zoom.style.transform='';return;}const progress=Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/Math.max(hero.offsetHeight,1)));zoom.style.transform='scale('+Math.exp(progress*Math.log(1.06))+')';}
  window.addEventListener('scroll',update,{passive:true});reduced.addEventListener?.('change',update);
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']});update();
})();

(function(){
  const links=[...document.querySelectorAll('#casos .rail a')];
  const chapters=links.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if('IntersectionObserver' in window && chapters.length){
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!visible)return;
      links.forEach(link=>{if(link.getAttribute('href')==='#'+visible.target.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
    },{rootMargin:'-15% 0px -55% 0px',threshold:[0,.1,.3]});
    chapters.forEach(chapter=>observer.observe(chapter));
  }

  function quieto(){return document.documentElement.classList.contains('a11y-quieto')||matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function reproduce(cont){
    if(quieto())return;
    const img=cont.querySelector('img[data-base]');if(!img)return;
    const root=document.documentElement;
    const suffix=root.classList.contains('a11y-contraste')?'-contraste':root.classList.contains('a11y-claro')?'-claro':'';
    const base=img.dataset.base.replace(/^\/?img\//,'')+suffix;
    let v=cont.querySelector('video');
    if(v&&v.dataset.base!==base){v.remove();v=null;}
    if(!v){v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.dataset.base=base;v.innerHTML='<source src="/video/'+base+'.webm" type="video/webm"><source src="/video/'+base+'.mp4" type="video/mp4">';cont.appendChild(v);}
    cont.classList.add('con-video');const p=v.play();if(p&&p.catch)p.catch(()=>para(cont));
  }
  function para(cont){const v=cont.querySelector('video');if(v){v.pause();try{v.currentTime=0;}catch(_){}}cont.classList.remove('con-video');}
  const car=document.querySelector('.carrusel');
  if(car){
    function enter(){const active=car.querySelector('.dia.activa');if(active)reproduce(active);}
    function leave(){car.querySelectorAll('.dia').forEach(para);}
    car.addEventListener('pointerenter',enter);car.addEventListener('pointerleave',leave);
    car.addEventListener('focusin',enter);car.addEventListener('focusout',leave);
    car.addEventListener('click',event=>{if(event.target.closest('.flecha'))setTimeout(()=>{leave();enter();},70);});
  }
  document.querySelectorAll('#casos .shot[data-video], #proyectos .shot[data-video]').forEach(shot=>{
    const card=shot.closest('.case')||shot;
    card.addEventListener('pointerenter',()=>reproduce(shot));card.addEventListener('pointerleave',()=>para(shot));
    card.addEventListener('focusin',()=>reproduce(shot));card.addEventListener('focusout',()=>para(shot));
  });
})();

/* Copy email: every [data-mail] button copies and shows the toast; mailto if the clipboard is unavailable. */
(function(){
  var tst=document.getElementById('toast');
  document.querySelectorAll('[data-mail]').forEach(function(b){b.addEventListener('click',function(){
    var m=b.dataset.mail;
    function show(){if(!tst)return;tst.classList.add('show');setTimeout(function(){tst.classList.remove('show');},1900);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(m).then(show).catch(function(){location.href='mailto:'+m;});
    else location.href='mailto:'+m;
  });});
})();

/* Demo carousel: advances alone, pauses on hover/focus/hidden tab, never moves when motion is reduced. */
(function(){
  var c=document.querySelector('.carrusel'); if(!c)return;
  var dias=[].slice.call(c.querySelectorAll('.dia')), pie=c.querySelector('.pie-dia'), i=0, t=null, detenido=false;
  function quieto(){return document.documentElement.classList.contains('a11y-quieto')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
  function ir(n){i=(n+dias.length)%dias.length;dias.forEach(function(d,k){d.classList.toggle('activa',k===i);d.setAttribute('aria-hidden',k===i?'false':'true');d.tabIndex=k===i?0:-1;});if(pie)pie.textContent=dias[i].dataset.pie||'';}
  function para(){if(t){clearInterval(t);t=null;}}
  function arranca(){para();if(detenido||quieto())return;t=setInterval(function(){ir(i+1);},5200);}
  c.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();ir(i+1);arranca();}if(e.key==='ArrowLeft'){e.preventDefault();ir(i-1);arranca();}});
  c.addEventListener('mouseenter',function(){detenido=true;para();});
  c.addEventListener('mouseleave',function(){detenido=false;arranca();});
  c.addEventListener('focusin',function(){detenido=true;para();});
  c.addEventListener('focusout',function(){detenido=false;arranca();});
  document.addEventListener('visibilitychange',function(){document.hidden?para():arranca();});
  var izq=c.querySelector('.flecha.izq'), der=c.querySelector('.flecha.der');
  if(izq)izq.addEventListener('click',function(){ir(i-1);arranca();});
  if(der)der.addEventListener('click',function(){ir(i+1);arranca();});
  ir(0);arranca();
})();

/* Screenshots follow the active theme (claro / contraste). */
(function(){
  var imgs=[].slice.call(document.querySelectorAll('img[data-base]')); if(!imgs.length)return;
  var R=document.documentElement, actual=null;
  function tema(){return R.classList.contains('a11y-contraste')?'-contraste':R.classList.contains('a11y-claro')?'-claro':'';}
  function pinta(){var t=tema();if(t===actual)return;actual=t;imgs.forEach(function(im){im.src=im.dataset.base+t+'.webp';});}
  pinta();
  if('MutationObserver' in window)new MutationObserver(pinta).observe(R,{attributes:true,attributeFilter:['class']});
})();

/* Narrow screens: the nav links form a scrollable row; keep the focused link fully visible. */
(function(){
  var fila=document.querySelector('.nav ul'); if(!fila)return;
  fila.addEventListener('focusin',function(e){
    if(fila.scrollWidth<=fila.clientWidth)return;
    var quieto=document.documentElement.classList.contains('a11y-quieto')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    e.target.scrollIntoView({block:'nearest',inline:'nearest',behavior:quieto?'auto':'smooth'});
  });
})();
