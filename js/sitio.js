/* Shared behavior for the ES and EN home pages. Text lives in the HTML. */
/* Accessibility panel: same 'a11y-prefs' contract as the previous site. */
(function(){
  var R=document.documentElement, LS='a11y-prefs', CLASES=['a11y-contraste','a11y-claro','a11y-fuente','a11y-links','a11y-quieto'], P={cls:[],txt:1};
  function lee(){
    P={cls:[],txt:1};
    try{var s=JSON.parse(localStorage.getItem(LS)); if(s&&typeof s==='object'){P.cls=Array.isArray(s.cls)?s.cls.filter(function(c){return CLASES.indexOf(c)>-1;}):[];P.txt=[0,1,2].indexOf(s.txt)>-1?s.txt:1;}}catch(_){}
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&P.cls.indexOf('a11y-quieto')<0)P.cls.push('a11y-quieto');
  }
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
  lee(); aplica();
  /* Back/forward restores the page with the classes it had when you left: apply what other pages saved since. */
  addEventListener('pageshow',function(e){if(e.persisted){lee();aplica();}});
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
  }
  const hero=document.querySelector('.hero'), zoom=document.querySelector('.hero-zoom');
  function update(){if(!hero||!zoom)return;if(quiet()){zoom.style.transform='';return;}const progress=Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/Math.max(hero.offsetHeight,1)));zoom.style.transform='scale('+Math.exp(progress*Math.log(1.06))+')';}
  window.addEventListener('scroll',update,{passive:true});reduced.addEventListener?.('change',update);
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']});update();
})();


/* Chapter number fill progress, from its own chapter only: 1 exactly when the sticky number tops out (the chapter's
   bottom reaches the number's bottom, its "invisible floor"); it starts PAUSA_CAPITULO px of scroll after that line
   is reached by the previous chapter, so the next number never starts the instant the previous one is full. */
var PAUSA_CAPITULO=80;
function finCapitulo(n){
  var top=parseFloat(getComputedStyle(n).top)||0, pb=parseFloat(getComputedStyle(n.parentElement).paddingBottom)||0;
  return top+n.offsetHeight+pb;
}
function avanceCapitulo(n){
  var r=n.parentElement.getBoundingClientRect(), fin=finCapitulo(n), inicio=fin-PAUSA_CAPITULO;
  return (inicio-r.top)/Math.max(r.height+inicio-fin,1);
}

/* Chapter rail: follows the numbers; a chapter becomes current once its own number is visibly filling (3%), so
   the previous chapter stays current through the pause between numbers. */
(function(){
  const links=[...document.querySelectorAll('#casos .rail a')];
  const chapters=links.map(link=>document.querySelector(link.getAttribute('href')));
  if(chapters.length&&chapters.every(Boolean)){
    let pend=false;
    const marca=()=>{
      pend=false;let k=0;
      chapters.forEach((chapter,n)=>{const num=chapter.querySelector('.chapter-number');if(num?avanceCapitulo(num)>=0.03:chapter.getBoundingClientRect().top<innerHeight*0.4)k=n;});
      links.forEach((link,n)=>{if(n===k)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
    };
    const pide=()=>{if(!pend){pend=true;requestAnimationFrame(marca);}};
    addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});addEventListener('pageshow',pide);
    pide();
  }
})();

(function(){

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
  document.querySelectorAll('#casos .shot[data-video], #proyectos .shot[data-video], .carrusel .shot[data-video]').forEach(shot=>{
    const card=shot.closest('.case,.slide')||shot;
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

/* Chapter numbers fill: each sticky number fills bottom-up with the accent gradient as its chapter is read; quieto / reduced motion keep the outline. */
(function(){
  var nums=[].slice.call(document.querySelectorAll('.chapter-number')); if(!nums.length)return;
  var R=document.documentElement, mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null, pend=false;
  function quieto(){return R.classList.contains('a11y-quieto')||(mq&&mq.matches);}
  function pinta(){
    pend=false;
    if(quieto()){nums.forEach(function(n){n.style.removeProperty('--p');});return;}
    var vh=innerHeight;
    nums.forEach(function(n){
      /* starts when the chapter crosses 60% of the viewport, reaches 100% exactly when the sticky number tops out
         (the chapter's bottom reaches the number's bottom and it stops moving) */
      var p=avanceCapitulo(n);
      n.style.setProperty('--p',Math.min(1,Math.max(0,p)).toFixed(3));
    });
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(pinta);}}
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});
  if(mq&&mq.addEventListener)mq.addEventListener('change',pide);
  if('MutationObserver' in window)new MutationObserver(pide).observe(R,{attributes:true,attributeFilter:['class']});
  pide();
})();

/* Section reveal: geometric check instead of IntersectionObserver, which measures the target through its own
   clip-path (inset(0 50%) = zero width) and so never revealed a section that a reload restored mid-viewport. */
(function(){
  var pend=[].slice.call(document.querySelectorAll('.revela')), toca=false; if(!pend.length)return;
  function revisa(){
    toca=false; var vh=innerHeight;
    pend=pend.filter(function(el){var r=el.getBoundingClientRect();if(r.top<vh*0.92&&r.bottom>0){el.classList.add('visible');return false;}return true;});
    if(!pend.length){removeEventListener('scroll',pide);removeEventListener('resize',pide);}
  }
  function pide(){if(!toca){toca=true;requestAnimationFrame(revisa);}}
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});
  addEventListener('load',pide);addEventListener('pageshow',pide);
  pide();
})();

/* Demo carousel: advances alone, pauses on hover/focus/hidden tab, never moves with reduced motion or quieto. */
(function(){
  var c=document.querySelector('.carrusel'); if(!c)return;
  var R=document.documentElement, slides=[].slice.call(c.querySelectorAll('.slide')), dots=[].slice.call(c.querySelectorAll('.dot')), i=0, t=null, detenido=false;
  function quieto(){return R.classList.contains('a11y-quieto')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
  function ir(n){
    i=(n+slides.length)%slides.length;
    slides.forEach(function(s,k){var on=k===i;s.setAttribute('aria-hidden',on?'false':'true');if(on)s.removeAttribute('inert');else{s.setAttribute('inert','');s.querySelectorAll('video').forEach(function(v){v.pause();});var sh=s.querySelector('.shot');if(sh)sh.classList.remove('con-video');}});
    dots.forEach(function(d,k){if(k===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
  }
  function para(){if(t){clearInterval(t);t=null;}}
  function arranca(){para();if(detenido||quieto()||document.hidden)return;t=setInterval(function(){ir(i+1);},5200);}
  c.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();ir(i+1);}if(e.key==='ArrowLeft'){e.preventDefault();ir(i-1);}});
  c.addEventListener('mouseenter',function(){detenido=true;para();});c.addEventListener('mouseleave',function(){detenido=false;arranca();});
  c.addEventListener('focusin',function(){detenido=true;para();});c.addEventListener('focusout',function(){detenido=false;arranca();});
  document.addEventListener('visibilitychange',arranca);
  if('MutationObserver' in window)new MutationObserver(arranca).observe(R,{attributes:true,attributeFilter:['class']});
  var izq=c.querySelector('.flecha.izq'), der=c.querySelector('.flecha.der');
  if(izq)izq.addEventListener('click',function(){ir(i-1);});if(der)der.addEventListener('click',function(){ir(i+1);});
  dots.forEach(function(d,k){d.addEventListener('click',function(){ir(k);});});
  ir(0);arranca();
})();

/* Cursor flashlight: one light for the whole page, like the lab. Every visible card near the cursor gets the
   cursor position relative to itself, so the light also reaches the borders of neighbouring cards. */
(function(){
  var cards=[].slice.call(document.querySelectorAll('.card')); if(!cards.length)return;
  var R=document.documentElement, fine=matchMedia('(pointer: fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), x=0, y=0, pend=false, lit=[];
  var ALCANCE=parseFloat(getComputedStyle(R).getPropertyValue('--linterna-alcance'))||420; /* same knob as the inner glow in css/sitio.css */
  function apagada(){return !fine.matches||reduced.matches||R.classList.contains('a11y-quieto')||R.classList.contains('a11y-contraste');}
  /* Border light run (L53, L54): --bx/--by go corner to corner (top-left, top-right, bottom-right, bottom-left) with
     keyframe offsets proportional to the perimeter, so the light runs at a constant VEL_LUZ px/s and is the same
     length on every side. */
  var VEL_LUZ=350;
  function vuelta(c){
    if(c._vuelta||!c.animate)return;
    var w=c.offsetWidth, h=c.offsetHeight, per=2*(w+h);
    var kf=[{'--bx':'0px','--by':'0px',offset:0},{'--bx':w+'px','--by':'0px',offset:w/per},{'--bx':w+'px','--by':h+'px',offset:(w+h)/per},{'--bx':'0px','--by':h+'px',offset:(2*w+h)/per},{'--bx':'0px','--by':'0px',offset:1}];
    try{c._vuelta=c.animate(kf,{duration:per/VEL_LUZ*1000,iterations:Infinity});}catch(e){}
  }
  function suelta(c){c.classList.remove('encima');if(c._vuelta){c._vuelta.cancel();c._vuelta=null;}}
  function apaga(c){c.style.removeProperty('--mx');c.style.removeProperty('--my');c.classList.remove('luz');suelta(c);}
  function pinta(){
    pend=false;
    if(apagada()){lit.forEach(apaga);lit=[];return;}
    var rects=cards.map(function(c){return c.getBoundingClientRect();}), now=[];
    cards.forEach(function(c,i){
      var r=rects[i];
      var cerca=x>r.left-ALCANCE&&x<r.right+ALCANCE&&y>r.top-ALCANCE&&y<r.bottom+ALCANCE&&r.bottom>0&&r.top<innerHeight;
      if(cerca){c.style.setProperty('--mx',(x-r.left)+'px');c.style.setProperty('--my',(y-r.top)+'px');c.classList.add('luz');now.push(c);
        if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){c.classList.add('encima');vuelta(c);}
        else suelta(c);}
    });
    lit.forEach(function(c){if(now.indexOf(c)<0)apaga(c);});
    lit=now;
  }
  document.addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;if(!pend){pend=true;requestAnimationFrame(pinta);}},{passive:true});
  addEventListener('scroll',function(){if(lit.length&&!pend){pend=true;requestAnimationFrame(pinta);}},{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){lit.forEach(apaga);lit=[];});
})();

/* Section number shine: the numbers sit behind the headings (z-index -1), so hover is detected by geometry;
   .brilla runs the light sweep and leaving removes it, which resets the stripe for the next pass. */
(function(){
  var nums=[].slice.call(document.querySelectorAll('.sec-num')); if(!nums.length)return;
  var R=document.documentElement, fine=matchMedia('(pointer: fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), x=-1, y=-1, pend=false;
  function revisa(){
    pend=false;
    var off=!fine.matches||reduced.matches||R.classList.contains('a11y-quieto');
    var rects=nums.map(function(n){return n.getBoundingClientRect();});
    nums.forEach(function(n,i){var r=rects[i];n.classList.toggle('brilla',!off&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);});
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(revisa);}}
  document.addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;pide();},{passive:true});
  addEventListener('scroll',pide,{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){x=y=-1;pide();});
})();

/* Git diff: «Cómo trabajo» rewrites itself between versions with a word-level LCS diff (from demo-efectos #e3).
   Autoplays only while on screen and the tab is visible; quieto / reduced motion never autoplay and the button
   then swaps versions instantly. */
(function(){
  var box=document.querySelector('.git-diff'); if(!box)return;
  var V=JSON.parse(box.dataset.versiones), el=box.querySelector('.diff'), R=document.documentElement;
  var hash=box.querySelector('.diff-hash'), msg=box.querySelector('.diff-msg'), mas=box.querySelector('.mas'), menos=box.querySelector('.menos');
  var reduced=matchMedia('(prefers-reduced-motion: reduce)'), vi=0, ocupado=false;
  function quieto(){return reduced.matches||R.classList.contains('a11y-quieto');}
  function espera(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function esPunt(w){return /^[^\p{L}\p{N}]+$/u.test(w);}
  function tokens(t){return t.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]+/gu)||[];}
  function lcs(a,b){
    var L=[],i,j;for(i=0;i<=a.length;i++){L.push(new Array(b.length+1).fill(0));}
    for(i=a.length-1;i>=0;i--)for(j=b.length-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
    var ops=[];i=0;j=0;
    while(i<a.length&&j<b.length){if(a[i]===b[j]){ops.push({w:a[i],t:'='});i++;j++;}else if(L[i+1][j]>=L[i][j+1])ops.push({w:a[i++],t:'-'});else ops.push({w:b[j++],t:'+'});}
    while(i<a.length)ops.push({w:a[i++],t:'-'});while(j<b.length)ops.push({w:b[j++],t:'+'});
    return ops;
  }
  /* the space goes before each word and only counts words of its own version, so collapsing never leaves "SAT ." */
  function pinta(ops){
    el.textContent='';
    ops.forEach(function(o,k){
      var otra=o.t==='-'?'+':'-', antes=ops.slice(0,k).some(function(p){return p.t!==otra;});
      var w=document.createElement('span'), s=document.createElement('span');
      w.className='w'+(o.t==='+'?' cerrado':'');w.dataset.t=o.t;s.textContent=(antes&&!esPunt(o.w)?' ':'')+o.w;w.appendChild(s);el.appendChild(w);
    });
  }
  pinta(tokens(V[0].t).map(function(w){return {w:w,t:'='};}));
  async function siguiente(){
    if(ocupado)return;ocupado=true;
    var sig=(vi+1)%V.length, ops=lcs(tokens(V[vi].t),tokens(V[sig].t)), rapido=quieto();
    pinta(ops);
    var salen=[].slice.call(el.querySelectorAll('[data-t="-"]')), entran=[].slice.call(el.querySelectorAll('[data-t="+"]'));
    hash.textContent=Math.random().toString(16).slice(2,9).padEnd(7,'0');msg.textContent=V[sig].msg;mas.textContent='+'+entran.length;menos.textContent='−'+salen.length;
    await espera(rapido?0:60);
    salen.forEach(function(w){w.classList.add('del');});
    await espera(rapido?0:900);
    salen.forEach(function(w){w.classList.add('cerrado');});
    entran.forEach(function(w){w.classList.remove('cerrado');w.classList.add('add');});
    await espera(rapido?0:1500);
    entran.forEach(function(w){w.classList.remove('add');});
    vi=sig;ocupado=false;
  }
  box.querySelector('.diff-sig').addEventListener('click',siguiente);
  function enPantalla(){var r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
  (async function ciclo(){for(;;){await espera(1800);if(!document.hidden&&!quieto()&&enPantalla())await siguiente();}})();
})();

/* Pinned scene: section scroll progress drives --e (0 = dark, 1 = light) and marks the current phrase. */
(function(){
  var sc=document.querySelector('.escena'); if(!sc)return;
  var vista=sc.querySelector('.escena-vista'), frases=[].slice.call(sc.querySelectorAll('.escena-frases li')), pend=false;
  function pinta(){
    pend=false;
    var r=sc.getBoundingClientRect(), recorrido=Math.max(r.height-innerHeight,1);
    var p=Math.min(1,Math.max(0,-r.top/recorrido)), e=Math.min(1,Math.max(0,(p-.15)/.6));
    vista.style.setProperty('--e',e.toFixed(3));
    var paso=p<.33?0:p<.8?1:2;
    frases.forEach(function(li,k){if(k===paso)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(pinta);}}
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});
  pide();
})();

/* Split headline: progressive enhancement of the real <h1> text. Letters (<i>, so the `h1 span` gradient rule
   does not hit them) rise one after another; screen readers get the sentence from an .sr-only copy. Letters of
   the gradient word carry the word's own gradient, sized and offset so it stays continuous. Never runs with
   quieto / reduced motion. */
(function(){
  var h=document.querySelector('.hero h1'), R=document.documentElement;
  if(!h||R.classList.contains('a11y-quieto')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var frase=h.innerText.replace(/\s+/g,' ').trim(), n=0;
  function palabras(txt,dest){
    txt.split(/(\s+)/).forEach(function(t){
      if(!t)return;
      if(/^\s+$/.test(t)){dest.appendChild(document.createTextNode(' '));return;}
      var pal=document.createElement('i');pal.className='pal';
      Array.from(t).forEach(function(c){var l=document.createElement('i');l.className='l';l.textContent=c;l.style.setProperty('--i',n++);pal.appendChild(l);});
      dest.appendChild(pal);
    });
  }
  var vis=document.createElement('i');vis.className='vis';vis.setAttribute('aria-hidden','true');
  [].slice.call(h.childNodes).forEach(function(nd){
    if(nd.nodeType===3)palabras(nd.textContent,vis);
    else if(nd.nodeName==='BR')vis.appendChild(document.createElement('br'));
    else{var c=nd.cloneNode(false);palabras(nd.textContent,c);vis.appendChild(c);}
  });
  var sr=document.createElement('span');sr.className='sr-only';sr.textContent=frase;
  h.textContent='';h.appendChild(sr);h.appendChild(vis);h.classList.add('split');
  var grad=vis.querySelector('span'), letras=grad?[].slice.call(grad.querySelectorAll('.l')):[];
  function degradado(){
    if(!grad)return;
    grad.style.backgroundImage='';var g=getComputedStyle(grad).backgroundImage;grad.style.backgroundImage=g==='none'?'':'none';
    var r=grad.getBoundingClientRect();
    letras.forEach(function(l){
      if(g==='none'){l.style.backgroundImage='';l.style.color='';return;}
      l.style.backgroundImage=g;l.style.color='transparent';
      l.style.backgroundSize=r.width+'px 100%';l.style.backgroundPosition=-(l.offsetLeft-letras[0].offsetLeft)+'px 0';
    });
  }
  degradado();
  if('MutationObserver' in window)new MutationObserver(degradado).observe(R,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',degradado,{passive:true});
  requestAnimationFrame(function(){requestAnimationFrame(function(){h.classList.add('in');});});
})();

/* Magnetic buttons: primary buttons lean toward a nearby cursor (pointer only; not quieto / reduced motion). */
(function(){
  var bs=[].slice.call(document.querySelectorAll('.btn.primary')); if(!bs.length)return;
  var R=document.documentElement, fine=matchMedia('(pointer: fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), x=0, y=0, pend=false;
  var CAMPO=80, FUERZA=6;
  function suelta(b){b.style.removeProperty('--mgx');b.style.removeProperty('--mgy');}
  function pinta(){
    pend=false;
    if(!fine.matches||reduced.matches||R.classList.contains('a11y-quieto')){bs.forEach(suelta);return;}
    var rects=bs.map(function(b){return b.getBoundingClientRect();});
    bs.forEach(function(b,i){
      var r=rects[i], cx=r.left+r.width/2, cy=r.top+r.height/2, dx=x-cx, dy=y-cy, d=Math.hypot(dx,dy), lim=Math.max(r.width,r.height)/2+CAMPO;
      if(d>=lim||d===0){suelta(b);return;}
      var k=(1-d/lim)*FUERZA/d;
      b.style.setProperty('--mgx',(dx*k).toFixed(2)+'px');b.style.setProperty('--mgy',(dy*k).toFixed(2)+'px');
    });
  }
  document.addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;if(!pend){pend=true;requestAnimationFrame(pinta);}},{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){bs.forEach(suelta);});
})();

/* Case parallax: per visible capture, distance from the viewport centre drives frame drift/scale and the
   counter-move of the image inside it. */
(function(){
  var shots=[].slice.call(document.querySelectorAll('.chapter-preview .shot')); if(!shots.length)return;
  var R=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)'), pend=false;
  function limpia(s){s.style.removeProperty('--py');s.style.removeProperty('--ps');s.style.removeProperty('--pi');s.style.removeProperty('--pz');}
  function pinta(){
    pend=false;
    if(reduced.matches||R.classList.contains('a11y-quieto')){shots.forEach(limpia);return;}
    var vh=innerHeight, rects=shots.map(function(s){return s.getBoundingClientRect();});
    shots.forEach(function(s,i){
      var r=rects[i]; if(r.bottom<-200||r.top>vh+200)return;
      var d=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/(vh/2+r.height/2))); /* -1 above, 0 centre, 1 below */
      s.style.setProperty('--py',(d*-36).toFixed(1)+'px');
      s.style.setProperty('--ps',(1-Math.abs(d)*.06).toFixed(4));
      s.style.setProperty('--pi',(d*22).toFixed(1)+'px');
      s.style.setProperty('--pz','1.1');
    });
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(pinta);}}
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});
  if('MutationObserver' in window)new MutationObserver(pide).observe(R,{attributes:true,attributeFilter:['class']});
  pide();
})();

/* Stack terminal: once, when the terminal is on screen and its section revealed, types the command and lets the
   rows out one by one. quieto / reduced motion (or toggling them mid-way) show everything at once. */
(function(){
  var t=document.querySelector('.stack-term'); if(!t)return;
  var R=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  var cmd=t.querySelector('.cmd'), partes=[].slice.call(t.querySelectorAll('.row, .stack-fin')), sec=t.closest('.revela');
  function quieto(){return reduced.matches||R.classList.contains('a11y-quieto');}
  if(!cmd||quieto())return;
  var texto=cmd.textContent, cur=document.createElement('span'), hecho=false, pend=false;
  cur.className='cursor';cmd.textContent='';cmd.after(cur);t.classList.add('escribe');
  function espera(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function todo(){cmd.textContent=texto;partes.forEach(function(p){p.classList.add('sale');});}
  async function corre(){
    for(var i=1;i<=texto.length;i++){if(quieto())return todo();cmd.textContent=texto.slice(0,i);await espera(55);}
    await espera(350);
    for(var k=0;k<partes.length;k++){if(quieto())return todo();partes[k].classList.add('sale');await espera(170);}
  }
  function revisa(){
    pend=false; if(hecho)return;
    var r=t.getBoundingClientRect();
    if(r.top<innerHeight*0.8&&r.bottom>0&&(!sec||sec.classList.contains('visible'))){hecho=true;removeEventListener('scroll',pide);removeEventListener('resize',pide);corre();}
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(revisa);}}
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide,{passive:true});addEventListener('load',pide);addEventListener('pageshow',pide);
  if('MutationObserver' in window)new MutationObserver(function(){if(quieto())todo();}).observe(R,{attributes:true,attributeFilter:['class']});
  pide();
})();

/* Live log: the bitácora acts like `tail -f`. The oldest line folds away at the top and a copy of it is typed key
   by key at the bottom (time, module, message) with the clock moved forward; failures flash red once typed. The log
   height is locked while live, so the card never grows during the swap. Pauses while the tab is hidden or the
   terminal is off screen; quieto / reduced motion stop it (a line mid-typing is completed at once). */
(function(){
  const term=document.querySelector('.terminal'), log=term&&term.querySelector('.log'); if(!log)return;
  const R=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quiet=()=>reduced.matches||R.classList.contains('a11y-quieto');
  const espera=ms=>new Promise(r=>setTimeout(r,ms));
  const lines=()=>[...log.querySelectorAll('.log-line:not(.sale)')];
  const last=lines().at(-1)?.querySelector('time')?.textContent||'11:30';
  let min=(+last.slice(0,2))*60+(+last.slice(3,5));
  const hhmm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
  async function escribe(line){
    const partes=[...line.children], textos=partes.map(p=>p.textContent);
    partes.forEach(p=>p.textContent='');
    line.classList.add('escribiendo');
    for(let k=0;k<partes.length;k++){
      partes[k].classList.add('tecla');
      for(const ch of textos[k]){
        if(quiet()){partes.forEach((p,n)=>p.textContent=textos[n]);break;}
        partes[k].textContent+=ch;
        await espera(ch===' '?40:18+Math.random()*30);
      }
      if(!quiet())await espera(120);
      partes[k].classList.remove('tecla');
    }
    line.classList.remove('escribiendo');
    if(line.classList.contains('danger'))line.classList.add('alerta');
  }
  async function tick(){
    if(quiet()){term.classList.remove('vivo');log.style.height='';return;}
    const r=term.getBoundingClientRect();
    if(document.hidden||r.bottom<0||r.top>innerHeight)return;
    const ls=lines(); if(ls.length<2||ls.some(l=>!l.classList.contains('show')))return;
    if(!term.classList.contains('vivo')){log.style.height=log.offsetHeight+'px';term.classList.add('vivo');}
    const old=ls[0], nueva=old.cloneNode(true);
    min+=3+Math.floor(Math.random()*23);
    const t=nueva.querySelector('time'); if(t)t.textContent=hhmm(min);
    nueva.classList.remove('entra','alerta','escribiendo'); nueva.classList.add('show','entra');
    old.style.height=old.offsetHeight+'px'; void old.offsetHeight;
    old.classList.add('sale'); old.style.height='0px';
    setTimeout(()=>old.remove(),600);
    log.appendChild(nueva);
    await escribe(nueva);
  }
  addEventListener('resize',()=>{log.style.height='';term.classList.remove('vivo');},{passive:true});
  const enPantalla=()=>{const r=term.getBoundingClientRect();return !document.hidden&&r.bottom>0&&r.top<innerHeight*0.85;};
  // From the start: once the log is on screen, the real lines are hidden (keeping their space, so the height is
  // already final) and typed one by one before the live rotation begins.
  async function inicio(){
    while(!enPantalla())await espera(250);
    if(quiet())return;
    const ls=lines();
    log.style.height=log.offsetHeight+'px';term.classList.add('vivo');
    ls.forEach(l=>{l.classList.add('show','espera');});
    for(const l of ls){
      if(quiet())break;
      l.classList.remove('espera');await escribe(l);await espera(350);
    }
    ls.forEach(l=>l.classList.remove('espera'));
  }
  (async function bucle(){await inicio();for(;;){await espera(1400);await tick();}})();
})();

/* Grid glints on the hero grid (.scene .rejilla-viva), the same effect as the demos: short lights travel along the 56px
   lines. Off with prefers-reduced-motion, a11y-quieto and a11y-contraste, and paused while the hero is off-screen. */
(function(){
  var canvas=document.querySelector('.scene .rejilla-viva'); if(!canvas||!canvas.getContext)return;
  var ctx=canvas.getContext('2d'); if(!ctx)return;
  var root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)'), frame=0, w=0, h=0, visible=true;
  var glints=Array.from({length:7},function(_,i){return {vertical:i%2===0,line:i*7+2,offset:i*137,speed:12+i*2,phase:i*.85};});
  function off(){return !visible||document.hidden||reduced.matches||root.classList.contains('a11y-quieto')||root.classList.contains('a11y-contraste');}
  function size(){var r=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  function draw(ms){
    frame=0; if(off())return;
    ctx.clearRect(0,0,w,h);
    var light=root.classList.contains('a11y-claro');
    glints.forEach(function(g,i){
      var along=g.vertical?h:w, across=g.vertical?w:h;
      var pos=(g.offset+ms/1000*g.speed)%(along+100)-50, fixed=(g.line%Math.max(1,Math.ceil(across/56)))*56;
      var alpha=.25+.65*(.5+.5*Math.sin(ms/1500+g.phase));
      var color=light?(i%2?'124,58,237':'194,65,12'):(i%2?'183,140,255':'46,211,221');
      var x=g.vertical?fixed:pos, y=g.vertical?pos:fixed, x2=g.vertical?x:x+48, y2=g.vertical?y+48:y;
      var grad=ctx.createLinearGradient(x,y,x2,y2);
      grad.addColorStop(0,'rgba('+color+',0)');grad.addColorStop(.5,'rgba('+color+','+alpha+')');grad.addColorStop(1,'rgba('+color+',0)');
      ctx.strokeStyle=grad;ctx.lineWidth=2;ctx.shadowColor='rgba('+color+','+alpha+')';ctx.shadowBlur=12;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
    });
    ctx.shadowBlur=0; frame=requestAnimationFrame(draw);
  }
  function sync(){ if(off()){if(frame)cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h);} else if(!frame){size();frame=requestAnimationFrame(draw);} }
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;sync();}).observe(canvas);
  addEventListener('resize',function(){if(!off())size();},{passive:true});
  document.addEventListener('visibilitychange',sync); if(reduced.addEventListener)reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']}); sync();
})();
