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
  var TXT=en?{on:'Turn sound on',off:'Turn sound off'}:{on:'Activar sonido',off:'Desactivar sonido'};
  var VOL_TONO=0.004, VOL_FONDO=0.025; /* L65: tones at 10% of 0.04; L67: background at 10% of 0.25 */
  var PENTA=[261.63,293.66,329.63,392,440,523.25]; /* C major pentatonic, C4 to C5 (L68: higher notes were shrill) */
  var ctx=null, master=null, salida=null, activo=false, ultimo=0;
  var fondoBuf=null, fondoSrc=null, fondoGain=null, cargando=false;
  try{activo=localStorage.getItem('fut-sonido')==='1';}catch(_){}
  function quieto(){return R.classList.contains('a11y-quieto');}
  function pinta(){btn.setAttribute('aria-pressed',String(activo));btn.setAttribute('aria-label',activo?TXT.off:TXT.on);}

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
  function enciende(){ if(quieto()||!arranca())return; rampa(1,0.3); cargaFondo(); }
  function apaga(){ callaFondo(); rampa(0,1.2); }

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
    activo=!activo; try{localStorage.setItem('fut-sonido',activo?'1':'0');}catch(_){}
    pinta(); if(activo)enciende(); else apaga();
  });
  /* a remembered "on" needs a gesture before audio may start */
  function primerGesto(){ removeEventListener('pointerdown',primerGesto,true); removeEventListener('keydown',primerGesto,true); if(activo)enciende(); }
  if(activo){ addEventListener('pointerdown',primerGesto,true); addEventListener('keydown',primerGesto,true); }
  document.addEventListener('visibilitychange',function(){ if(!ctx)return; if(document.hidden)ctx.suspend(); else if(activo&&!quieto())ctx.resume(); });
  if('MutationObserver' in window)new MutationObserver(function(){ if(!ctx)return; if(quieto())callaFondo(); else if(activo)suenaFondo(); }).observe(R,{attributes:true,attributeFilter:['class']});
  pinta();
})();
