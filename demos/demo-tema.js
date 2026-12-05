/* Cursor flashlight for the demo panels (demos-nueva-base S2), same light as the home: every visible panel near the
   cursor gets the cursor position relative to itself, so neighbouring borders light up too. Pointer only; off with
   reduced motion and the a11y "quieto" / "contraste" modes. */
(function(){
  var panels=[].slice.call(document.querySelectorAll('.panel')); if(!panels.length)return;
  var R=document.documentElement, fine=matchMedia('(pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion:reduce)'), x=0, y=0, pend=false, lit=[];
  var ALCANCE=parseFloat(getComputedStyle(R).getPropertyValue('--linterna-alcance'))||420;
  function apagada(){return !fine.matches||reduced.matches||R.classList.contains('a11y-quieto')||R.classList.contains('a11y-contraste');}
  function apaga(p){p.style.removeProperty('--mx');p.style.removeProperty('--my');p.classList.remove('luz','encima');}
  function pinta(){
    pend=false;
    if(apagada()){lit.forEach(apaga);lit=[];return;}
    var now=[];
    panels.forEach(function(p){
      var r=p.getBoundingClientRect();
      if(x>r.left-ALCANCE&&x<r.right+ALCANCE&&y>r.top-ALCANCE&&y<r.bottom+ALCANCE&&r.bottom>0&&r.top<innerHeight){
        p.style.setProperty('--mx',(x-r.left)+'px');p.style.setProperty('--my',(y-r.top)+'px');p.classList.add('luz');
        p.classList.toggle('encima',x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);now.push(p);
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
