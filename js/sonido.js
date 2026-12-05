/* Optional sound (L59). Off by default; the visitor turns it on with the speaker button (remembered in localStorage).
   Everything is synthesized with Web Audio, so there are no audio files to download:
   - a warm ambient pad (a soft C major 9 chord in the middle register, each voice breathing slowly in volume,
     through a gently moving low-pass; no deep drone and no beating detune, which sounded like a horror score), and
   - a short bell-like tone when the mouse enters a card or a main button; each element keeps its own note from a
     major pentatonic scale of the same chord, so the tones differ but always fit together.
   Browsers only allow audio after a gesture, so a remembered "on" waits for the first click or key press.
   The quiet mode (a11y-quieto) silences it; a hidden tab pauses it. */
(function(){
  'use strict';
  var btn=document.getElementById('sonidoBtn'); if(!btn)return;
  var R=document.documentElement, en=R.lang==='en';
  var TXT=en?{on:'Turn sound on',off:'Turn sound off'}:{on:'Activar sonido',off:'Desactivar sonido'};
  var FONDO=[130.81,196,246.94,293.66,329.63], VOL_FONDO=0.035, VOL_TONO=0.04; /* C3 G3 B3 D4 E4 */
  var PENTA=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51]; /* C major pentatonic, C5 to E6 */
  var ctx=null, master=null, fondo=null, activo=false, ultimo=0;
  try{activo=localStorage.getItem('fut-sonido')==='1';}catch(_){}
  function quieto(){return R.classList.contains('a11y-quieto');}
  function pinta(){btn.setAttribute('aria-pressed',String(activo));btn.setAttribute('aria-label',activo?TXT.off:TXT.on);}

  function arranca(){
    if(!ctx){
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      master=ctx.createGain(); master.gain.value=0;
      var comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    }
    if(ctx.state==='suspended')ctx.resume();
    return true;
  }
  function creaFondo(){
    if(fondo)return;
    var filtro=ctx.createBiquadFilter(); filtro.type='lowpass'; filtro.frequency.value=1400; filtro.Q.value=0.5;
    var lfo=ctx.createOscillator(), lfoGain=ctx.createGain(); lfo.frequency.value=0.07; lfoGain.gain.value=300;
    lfo.connect(lfoGain); lfoGain.connect(filtro.frequency); lfo.start();
    var g=ctx.createGain(); g.gain.value=VOL_FONDO; filtro.connect(g); g.connect(master);
    var oscs=[lfo];
    FONDO.forEach(function(f,i){
      /* each voice breathes on its own slow cycle (respira), so the chord shimmers instead of humming */
      var o=ctx.createOscillator(); o.type=i%2?'triangle':'sine'; o.frequency.value=f;
      var voz=ctx.createGain(); voz.gain.value=0.22;
      var respira=ctx.createOscillator(), hondo=ctx.createGain(); respira.frequency.value=0.04+i*0.013; hondo.gain.value=0.12;
      respira.connect(hondo); hondo.connect(voz.gain);
      o.connect(voz); voz.connect(filtro); o.start(); respira.start(); oscs.push(o,respira);
    });
    fondo={oscs:oscs,gain:g};
  }
  function sube(){ if(!ctx)return; var t=ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.linearRampToValueAtTime(1,t+3); }
  function baja(){ if(!ctx)return; var t=ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.linearRampToValueAtTime(0,t+0.8); }

  function enciende(){ if(quieto()||!arranca())return; creaFondo(); sube(); }
  function apaga(){ baja(); }

  function tono(f,dur){
    if(!activo||!ctx||ctx.state!=='running'||quieto())return;
    var ahora=performance.now(); if(ahora-ultimo<60)return; ultimo=ahora;
    var t=ctx.currentTime, g=ctx.createGain(), filtro=ctx.createBiquadFilter();
    filtro.type='lowpass'; filtro.frequency.value=2600;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(VOL_TONO,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    [[1,'sine',1],[2,'triangle',0.25]].forEach(function(p){
      var o=ctx.createOscillator(), og=ctx.createGain(); o.type=p[1]; o.frequency.value=f*p[0]; og.gain.value=p[2];
      o.connect(og); og.connect(filtro); o.start(t); o.stop(t+dur+0.05);
    });
    filtro.connect(g); g.connect(master);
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
  if('MutationObserver' in window)new MutationObserver(function(){ if(!ctx)return; if(quieto())baja(); else if(activo)sube(); }).observe(R,{attributes:true,attributeFilter:['class']});
  pinta();
})();
