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
