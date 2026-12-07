/* Cursor flashlight for the demo panels (demos-nueva-base S2), same light as the home: every visible panel near the
   cursor gets the cursor position relative to itself, so neighbouring borders light up too. Pointer only; off with
   reduced motion and the a11y "quieto" / "contraste" modes. Its state classes are namespaced (linterna-on /
   linterna-encima): pages use .luz and .encima for their own elements, and a lit panel turned into a 14px dot. */
(function(){
  var panels=[].slice.call(document.querySelectorAll('.panel')); if(!panels.length)return;
  var R=document.documentElement, fine=matchMedia('(pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion:reduce)'), x=0, y=0, pend=false, lit=[];
  var ALCANCE=parseFloat(getComputedStyle(R).getPropertyValue('--linterna-alcance'))||420;
  function apagada(){return !fine.matches||reduced.matches||R.classList.contains('a11y-quieto')||R.classList.contains('a11y-contraste');}
  function apaga(p){p.style.removeProperty('--mx');p.style.removeProperty('--my');p.classList.remove('linterna-on','linterna-encima');}
  function pinta(){
    pend=false;
    if(apagada()){lit.forEach(apaga);lit=[];return;}
    var now=[];
    panels.forEach(function(p){
      var r=p.getBoundingClientRect();
      if(x>r.left-ALCANCE&&x<r.right+ALCANCE&&y>r.top-ALCANCE&&y<r.bottom+ALCANCE&&r.bottom>0&&r.top<innerHeight){
        p.style.setProperty('--mx',(x-r.left)+'px');p.style.setProperty('--my',(y-r.top)+'px');p.classList.add('linterna-on');
        p.classList.toggle('linterna-encima',x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);now.push(p);
      }
    });
    lit.forEach(function(p){if(now.indexOf(p)<0)apaga(p);});
    lit=now;
  }
  function pide(){if(!pend){pend=true;requestAnimationFrame(pinta);}}
  document.addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;pide();},{passive:true});
  addEventListener('scroll',function(){if(lit.length)pide();},{passive:true});
  R.addEventListener('pointerleave',function(){lit.forEach(apaga);lit=[];});
})();

/* Grid glints travel on the same fixed 56px grid as the CSS background. */
(function(){
  var canvas=document.querySelector('.rejilla-viva');if(!canvas)return;
  var ctx=canvas.getContext('2d');if(!ctx)return;
  var root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)'), frame=0, width=0, height=0, dpr=1;
  var glints=Array.from({length:7},function(_,i){return {vertical:i%2===0,line:i*7+2,offset:i*137,speed:12+i*2,phase:i*.85};});
  function disabled(){return document.hidden||reduced.matches||root.classList.contains('a11y-quieto')||root.classList.contains('a11y-contraste');}
  function size(){width=innerWidth;height=innerHeight;dpr=window.devicePixelRatio||1;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  function draw(ms){
    frame=0;if(disabled())return;
    ctx.clearRect(0,0,width,height);
    var light=root.classList.contains('a11y-claro');
    glints.forEach(function(g,i){
      var along=g.vertical?height:width, across=g.vertical?width:height;
      var pos=(g.offset+ms/1000*g.speed)%(along+100)-50, fixed=(g.line%Math.max(1,Math.ceil(across/56)))*56;
      var alpha=(.25+.65*(.5+.5*Math.sin(ms/1500+g.phase)));
      var color=light?(i%2?'124,58,237':'194,65,12'):(i%2?'183,140,255':'46,211,221');
      var x=g.vertical?fixed:pos,y=g.vertical?pos:fixed;
      var grad=ctx.createLinearGradient(x,y,g.vertical?x:x+48,g.vertical?y+48:y);
      grad.addColorStop(0,'rgba('+color+',0)');grad.addColorStop(.5,'rgba('+color+','+alpha+')');grad.addColorStop(1,'rgba('+color+',0)');
      ctx.strokeStyle=grad;ctx.lineWidth=2;ctx.shadowColor='rgba('+color+','+alpha+')';ctx.shadowBlur=12;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(g.vertical?x:x+48,g.vertical?y+48:y);ctx.stroke();
    });
    ctx.shadowBlur=0;frame=requestAnimationFrame(draw);
  }
  function sync(){if(disabled()){if(frame)cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,width,height);}else if(!frame){size();frame=requestAnimationFrame(draw);}}
  addEventListener('resize',function(){if(!disabled())size();});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});sync();
})();

/* Detect pointer passes geometrically, including numbers behind their headings. */
(function(){
  var root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  var titles=[].slice.call(document.querySelectorAll('.demo-section-title'));
  if('IntersectionObserver' in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}});},{threshold:.1});titles.forEach(function(t){observer.observe(t);});}
  else titles.forEach(function(t){t.classList.add('visible');});
  document.addEventListener('pointermove',function(e){
    var off=reduced.matches||root.classList.contains('a11y-quieto')||root.classList.contains('a11y-contraste');
    titles.forEach(function(t){var n=t.querySelector('.sec-num'),r=n.getBoundingClientRect();n.classList.toggle('brilla',!off&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);});
  },{passive:true});
})();

/* Clip variant for the current theme: high contrast wins over claro (S13), dark has no suffix. */
function temaClip(R){return R.classList.contains('a11y-contraste')?'-contraste':R.classList.contains('a11y-claro')?'-claro':'';}

/* «Cómo funciona» clips (S10): muted looping videos that look like GIFs. Sources load only when a clip comes on
   screen, it pauses when it leaves, light mode plays the -claro version, and with reduced motion or the quieto mode
   it never plays (the poster stays). */
(function(){
  var clips=[].slice.call(document.querySelectorAll('.paso-clip video[data-clip]')); if(!clips.length)return;
  var R=document.documentElement, reducido=matchMedia('(prefers-reduced-motion:reduce)');
  function quieto(){return reducido.matches||R.classList.contains('a11y-quieto');}
  function base(v){return v.dataset.clip+temaClip(R);}
  function carga(v){
    var b=base(v); if(v._base===b)return; v._base=b;
    [].slice.call(v.querySelectorAll('source')).forEach(function(s){v.removeChild(s);});
    ['webm','mp4'].forEach(function(ext){var s=document.createElement('source');s.setAttribute('src',b+'.'+ext);s.setAttribute('type','video/'+ext);v.appendChild(s);});
    v.load();
  }
  function suelta(v){ if(!v._base)return; v.pause(); [].slice.call(v.querySelectorAll('source')).forEach(function(s){v.removeChild(s);}); v._base=null; v.load(); }
  function juega(v){ v.setAttribute('poster',base(v)+'.webp'); if(quieto()){suelta(v);return;} carga(v); var p=v.play(); if(p&&p.catch)p.catch(function(){}); }
  clips.forEach(function(v){v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');});
  if(!('IntersectionObserver' in window))return; /* without it the posters stay, which is fine */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._visible=e.isIntersecting;if(e.isIntersecting)juega(v);else v.pause();});},{rootMargin:'120px'});
  clips.forEach(function(v){io.observe(v);});
  if('MutationObserver' in window)new MutationObserver(function(){clips.forEach(function(v){if(v._visible)juega(v);});}).observe(R,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',function(){clips.forEach(function(v){if(document.hidden)v.pause();else if(v._visible)juega(v);});});
})();

/* Clip viewer: clicking a «Cómo funciona» clip (or Enter/Space on it) opens it centered and larger in a modal, with the
   step's text underneath like a video description. Closes with the button, a click on the backdrop or Esc; the same
   theme / quieto rules as the inline clips apply. */
(function(){
  var pasos=[].slice.call(document.querySelectorAll('.paso-como')); if(!pasos.length)return;
  var R=document.documentElement, reducido=matchMedia('(prefers-reduced-motion:reduce)');
  var en=/^en/i.test(R.lang||''), d=null, caja, video, desc, origen=null, clipOrigen=null;
  function quieto(){return reducido.matches||R.classList.contains('a11y-quieto');}
  function crea(tag,clase){var e=document.createElement(tag);if(clase)e.className=clase;return e;}
  function vacia(e){[].slice.call(e.children||[]).forEach(function(c){e.removeChild(c);});}
  function construye(){
    d=crea('dialog','clip-visor'); caja=d.appendChild(crea('div','clip-visor-caja'));
    var cerrar=caja.appendChild(crea('button','clip-visor-cerrar'));
    cerrar.setAttribute('type','button');cerrar.setAttribute('aria-label',en?'Close':'Cerrar');cerrar.textContent='×';
    cerrar.addEventListener('click',function(){d.close();});
    video=caja.appendChild(crea('div','clip-visor-pantalla')).appendChild(crea('video'));
    video.muted=true;video.loop=true;video.playsInline=true;video.setAttribute('muted','');video.setAttribute('playsinline','');
    desc=caja.appendChild(crea('div','clip-visor-desc'));
    d.addEventListener('click',function(e){if(e.target===d)d.close();});
    d.addEventListener('close',function(){
      video.pause();
      if(clipOrigen&&clipOrigen._visible&&!quieto()){var p=clipOrigen.play();if(p&&p.catch)p.catch(function(){});}
      if(origen)origen.focus();
    });
    document.body.appendChild(d);
  }
  function abre(fig,clip,texto){
    if(!d)construye();
    origen=fig;clipOrigen=clip;clip.pause();
    var b=clip.dataset.clip+temaClip(R);
    vacia(video);video.setAttribute('poster',b+'.webp');video.setAttribute('aria-label',clip.getAttribute('aria-label')||'');
    if(!quieto())['webm','mp4'].forEach(function(ext){var s=crea('source');s.setAttribute('src',b+'.'+ext);s.setAttribute('type','video/'+ext);video.appendChild(s);});
    video.load();
    vacia(desc);if(texto)desc.appendChild(texto.cloneNode(true));
    d.setAttribute('aria-label',clip.getAttribute('aria-label')||'');
    d.showModal();
    if(!quieto()){var p=video.play();if(p&&p.catch)p.catch(function(){});}
  }
  pasos.forEach(function(paso){
    var fig=paso.querySelector('.paso-clip'), clip=fig&&fig.querySelector('video[data-clip]'); if(!clip)return;
    var texto=paso.querySelector('.paso-texto');
    fig.setAttribute('role','button');fig.setAttribute('tabindex','0');fig.setAttribute('aria-haspopup','dialog');
    fig.setAttribute('aria-label',(en?'Enlarge: ':'Ampliar: ')+(clip.getAttribute('aria-label')||''));
    fig.addEventListener('click',function(){abre(fig,clip,texto);});
    fig.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();abre(fig,clip,texto);}});
  });
})();
