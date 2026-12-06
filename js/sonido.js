/* Optional sound (L59, L62). Off by default; the visitor turns it on with the speaker button (remembered in
   localStorage). A short bell-like tone plays when the mouse enters a card or a main button; each element keeps its own
   note from a major pentatonic scale, so the tones differ but always fit together. The tones are synthesized with Web
   Audio and softened with a short generated reverb. The background is a recorded track (audio/fondo.m4a, a 61 s
   seamless loop cut from the user's "Warm Sustained Tone"; a synthesized one sounded robotic). It is fetched only when
   sound is turned on and looped gaplessly with an AudioBufferSourceNode.
   Browsers only allow audio after a gesture, so a remembered "on" waits for the first click or key press.
   The quiet mode (a11y-quieto) silences it; a hidden tab pauses it. */
(function(){
  'use strict';
  var btn=document.getElementById('sonidoBtn'); if(!btn)return;
  var R=document.documentElement, en=R.lang==='en';
  var TXT=en?{on:'Turn sound on',off:'Turn sound off',espera:'Sound paused: click to resume'}:{on:'Activar sonido',off:'Desactivar sonido',espera:'Sonido en pausa: haz clic para reanudar'};
  var VOL_TONO=0.00428, VOL_FONDO=0.025; /* L65+L73: tones at 10% of 0.04, then +7%; L67: background at 10% of 0.25 */
  var PENTA=[261.63,293.66,329.63,392,440,523.25]; /* C major pentatonic, C4 to C5 (L68: higher notes were shrill) */
  var ctx=null, master=null, salida=null, activo=false, ultimo=0;
  var fondoBuf=null, fondoSrc=null, fondoGain=null, cargando=false, nivel=null;
  try{activo=localStorage.getItem('fut-sonido')==='1';}catch(_){}
  function quieto(){return R.classList.contains('a11y-quieto');}
  function pinta(){btn.setAttribute('aria-pressed',String(activo));btn.setAttribute('aria-label',btn.classList.contains('espera')?TXT.espera:activo?TXT.off:TXT.on);btn.title=btn.getAttribute('aria-label');}

  /* a short room: 1.6 s of decaying noise as the impulse response, mixed in at about a third */
  function sala(){
    var len=Math.floor(ctx.sampleRate*1.6), ir=ctx.createBuffer(2,len,ctx.sampleRate);
    for(var c=0;c<2;c++){var d=ir.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);}
    var conv=ctx.createConvolver(); conv.buffer=ir;
    var seco=ctx.createGain(), mojado=ctx.createGain(); seco.gain.value=0.75; mojado.gain.value=0.35;
    var entrada=ctx.createGain(); entrada.connect(seco); entrada.connect(conv); conv.connect(mojado);
    seco.connect(master); mojado.connect(master);
    return entrada;
  }
  function arranca(){
    if(!ctx){
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      master=ctx.createGain(); master.gain.value=0;
      nivel=ctx.createAnalyser(); nivel.fftSize=512; master.connect(nivel); /* read-only tap for the light dust */
      var comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      salida=sala();
    }
    if(ctx.state==='suspended')ctx.resume();
    return true;
  }
  function rampa(v,s){ if(!ctx)return; var t=ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.linearRampToValueAtTime(v,t+s); }
  /* the encoder pads the file with near-silence at both ends; loop only the audible part so the seam stays seamless */
  function bordes(buf){
    var d=buf.getChannelData(0), a=0, b=d.length-1, U=1e-4;
    while(a<b&&Math.abs(d[a])<U)a++; while(b>a&&Math.abs(d[b])<U)b--;
    return [a/buf.sampleRate,(b+1)/buf.sampleRate];
  }
  function suenaFondo(){
    if(!fondoBuf||fondoSrc||!activo||quieto())return;
    var lim=bordes(fondoBuf), t=ctx.currentTime;
    fondoSrc=ctx.createBufferSource(); fondoSrc.buffer=fondoBuf; fondoSrc.loop=true; fondoSrc.loopStart=lim[0]; fondoSrc.loopEnd=lim[1];
    fondoGain=ctx.createGain(); fondoGain.gain.setValueAtTime(0,t); fondoGain.gain.linearRampToValueAtTime(VOL_FONDO,t+3);
    fondoSrc.connect(fondoGain); fondoGain.connect(master); fondoSrc.start(t,lim[0]);
  }
  function callaFondo(){
    if(!fondoSrc)return; var src=fondoSrc, g=fondoGain, t=ctx.currentTime; fondoSrc=null; fondoGain=null;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value,t); g.gain.linearRampToValueAtTime(0,t+1); src.stop(t+1.05);
  }
  function cargaFondo(){
    if(fondoBuf){suenaFondo();return;} if(cargando)return; cargando=true;
    fetch('/audio/fondo.m4a').then(function(r){return r.arrayBuffer();}).then(function(ab){
      return new Promise(function(ok,mal){ctx.decodeAudioData(ab,ok,mal);});
    }).then(function(buf){fondoBuf=buf;cargando=false;suenaFondo();}).catch(function(){cargando=false;});
  }
  function enciende(){ if(quieto()||!arranca())return; rampa(1,0.3); cargaFondo(); polvo(true); }
  function apaga(){ callaFondo(); rampa(0,1.2); polvo(false); }

  function tono(f,dur){
    if(!activo||!ctx||ctx.state!=='running'||quieto())return;
    var ahora=performance.now(); if(ahora-ultimo<60)return; ultimo=ahora;
    var t=ctx.currentTime, g=ctx.createGain(), filtro=ctx.createBiquadFilter();
    filtro.type='lowpass'; filtro.frequency.value=1800;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(VOL_TONO,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    [[1,'sine',1],[2,'triangle',0.12]].forEach(function(p){
      var o=ctx.createOscillator(), og=ctx.createGain(); o.type=p[1]; o.frequency.value=f*p[0]; og.gain.value=p[2];
      o.connect(og); og.connect(filtro); o.start(t); o.stop(t+dur+0.05);
    });
    filtro.connect(g); g.connect(salida);
  }

  /* each card or main button keeps one note; buttons sound an octave lower and shorter */
  var hover=[].slice.call(document.querySelectorAll('.card,.btn.primary,.btn.wa'));
  hover.forEach(function(el,i){
    var boton=el.classList.contains('btn'), f=PENTA[i%PENTA.length]/(boton?2:1);
    el.addEventListener('pointerenter',function(e){ if(e.pointerType!=='mouse')return; tono(f,boton?0.35:0.7); });
  });

  btn.addEventListener('click',function(){
    if(soloReanuda){soloReanuda=false;return;}
    activo=!activo; try{localStorage.setItem('fut-sonido',activo?'1':'0');}catch(_){}
    pinta(); if(activo)enciende(); else apaga();
  });
  /* a remembered "on" needs a gesture before audio may start */
  /* while it waits, the speaker button pulses and says one click resumes it (scrolling does not count as a gesture) */
  var soloReanuda=false; /* a resume click on the speaker itself must not also toggle it off */
  function primerGesto(e){ removeEventListener('pointerdown',primerGesto,true); removeEventListener('keydown',primerGesto,true); soloReanuda=!!(e&&e.target&&btn.contains(e.target)); btn.classList.remove('espera'); pinta(); if(activo)enciende(); }
  if(activo){ addEventListener('pointerdown',primerGesto,true); addEventListener('keydown',primerGesto,true); btn.classList.add('espera'); }
  document.addEventListener('visibilitychange',function(){ if(!ctx)return; if(document.hidden)ctx.suspend(); else if(activo&&!quieto())ctx.resume(); });
  if('MutationObserver' in window)new MutationObserver(function(){ if(!ctx)return; if(quieto()){callaFondo();polvo(false);} else if(activo){suenaFondo();polvo(true);} }).observe(R,{attributes:true,attributeFilter:['class']});

  /* Light dust (L70): while sound is on, tiny 0s and 1s drift up behind the content and glow brighter with the real
     output level (analyser on the master). Off with reduced motion, the quiet mode and high contrast (CSS). */
  var lienzo=null, g2=null, motas=[], raf=0, brillo=0, dpr=1, apagando=0;
  var reducido=matchMedia('(prefers-reduced-motion: reduce)');
  function prepara(){
    if(lienzo)return;
    lienzo=document.createElement('canvas'); lienzo.className='polvo'; lienzo.setAttribute('aria-hidden','true');
    document.body.prepend(lienzo); g2=lienzo.getContext('2d'); mide(); addEventListener('resize',mide,{passive:true});
  }
  function mide(){
    if(!lienzo)return; dpr=Math.min(devicePixelRatio||1,2);
    lienzo.width=innerWidth*dpr; lienzo.height=innerHeight*dpr;
    reparte(Math.round(Math.min(70,innerWidth*innerHeight/22000)));
  }
  /* L71: pure randomness clumps. Start on a jittered grid (one particle per cell) and keep speeds close. */
  function reparte(n){
    var cols=Math.max(1,Math.round(Math.sqrt(n*innerWidth/innerHeight))), filas=Math.ceil(n/cols);
    var cw=innerWidth/cols, ch=innerHeight/filas; motas=[];
    for(var i=0;i<n;i++){
      var cx=i%cols, cy=Math.floor(i/cols);
      motas.push({x:(cx+.15+Math.random()*.7)*cw,y:(cy+.15+Math.random()*.7)*ch,v:9+Math.random()*4,s:10+Math.random()*5,
        f:Math.random()*Math.PI*2,a:.05+Math.random()*.12,d:Math.random()<.5?'0':'1',c:Math.random()<.5?0:1});
    }
  }
  /* respawn at the bottom where there is most room: best of 10 candidates, by distance to the nearest neighbour */
  function lejos(yo){
    var mejor=Math.random()*innerWidth, dist=-1;
    for(var k=0;k<10;k++){
      var x=Math.random()*innerWidth, y=innerHeight+20, m=1e9;
      for(var i=0;i<motas.length;i++){var q=motas[i]; if(q===yo)continue; var dx=q.x-x, dy=q.y-y, d=dx*dx+dy*dy; if(d<m)m=d;}
      if(m>dist){dist=m;mejor=x;}
    }
    return mejor;
  }
  function volumen(){
    if(!nivel)return 0; var buf=new Uint8Array(nivel.fftSize); nivel.getByteTimeDomainData(buf);
    var s=0; for(var i=0;i<buf.length;i++){var v=(buf[i]-128)/128;s+=v*v;} return Math.sqrt(s/buf.length);
  }
  var antes=0;
  function cuadro(t){
    raf=requestAnimationFrame(cuadro);
    var dt=Math.min((t-(antes||t))/1000,.05); antes=t;
    brillo+=(Math.min(volumen()*40,1)-brillo)*.05;
    var claro=R.classList.contains('a11y-claro'), col=claro?['216,74,40','124,58,237']:['46,211,221','183,140,255'];
    g2.setTransform(dpr,0,0,dpr,0,0); g2.clearRect(0,0,innerWidth,innerHeight); g2.textAlign='center';
    for(var i=0;i<motas.length;i++){
      var p=motas[i]; p.y-=p.v*dt; p.f+=dt*.6; if(p.y<-20){p.y=innerHeight+20;p.x=lejos(p);}
      if(Math.random()<.002)p.d=p.d==='0'?'1':'0';
      g2.font='500 '+p.s+'px ui-monospace,monospace';
      g2.fillStyle='rgba('+col[p.c]+','+Math.min(p.a*(1+brillo*2.5),.55).toFixed(3)+')';
      g2.fillText(p.d,p.x+Math.sin(p.f)*8,p.y);
    }
  }
  function polvo(on){
    if(on&&(reducido.matches||quieto()))on=false;
    if(on){ prepara(); clearTimeout(apagando); if(!raf){antes=0;raf=requestAnimationFrame(cuadro);} requestAnimationFrame(function(){lienzo.classList.add('on');}); }
    else if(lienzo){ lienzo.classList.remove('on'); clearTimeout(apagando); apagando=setTimeout(function(){cancelAnimationFrame(raf);raf=0;},2100); }
  }
  pinta();
})();
