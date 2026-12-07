(function(){
  'use strict';

  var root=document.documentElement;
  var panel=document.getElementById('demoA11yPanel');
  var trigger=document.getElementById('demoA11yButton');
  var storageKey='a11y-prefs';
  var classes=['a11y-contraste','a11y-claro','a11y-fuente','a11y-links','a11y-quieto'];
  var prefs={cls:[],txt:1};
  var localizedDemoPaths={
    '/demos/calendario/':'/',
    '/demos/expedientes/':'/',
    '/demos/revision/':'/',
    '/demos/qr/':'/',
    '/demos/calendar/':'/en/',
    '/demos/records/':'/en/',
    '/demos/inspection/':'/en/',
    '/demos/qr-en/':'/en/',
    '/demos/rag/':'/',
    '/demos/rag-en/':'/en/'
  };

  document.addEventListener('click',function(event){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var link=event.target.closest('a.demo-language');
    if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;
    var target=new URL(link.href,window.location.href);
    var home=localizedDemoPaths[target.pathname];
    if(target.origin!==window.location.origin||!home)return;
    event.preventDefault();
    window.location.assign(home+'?demo-handoff='+encodeURIComponent(target.pathname));
  });

  function readPrefs(){
    try{
      var saved=JSON.parse(window.localStorage.getItem(storageKey)||'null');
      if(saved&&typeof saved==='object'){
        prefs.cls=Array.isArray(saved.cls)?saved.cls.filter(function(name){return classes.indexOf(name)>-1;}):[];
        prefs.txt=[0,1,2].indexOf(saved.txt)>-1?saved.txt:1;
      }
    }catch(_){prefs={cls:[],txt:1};}
    if(prefs.cls.indexOf('a11y-contraste')>-1){prefs.cls=prefs.cls.filter(function(name){return name!=='a11y-claro';});}
  }

  function savePrefs(){
    try{window.localStorage.setItem(storageKey,JSON.stringify(prefs));}catch(_){}
  }

  function applyPrefs(){
    classes.forEach(function(name){root.classList.toggle(name,prefs.cls.indexOf(name)>-1);});
    root.classList.toggle('a11y-txt1',prefs.txt===1);
    root.classList.toggle('a11y-txt2',prefs.txt===2);
    panel.querySelectorAll('[data-pref-class]').forEach(function(button){
      button.setAttribute('aria-pressed',prefs.cls.indexOf(button.dataset.prefClass)>-1?'true':'false');
    });
    panel.querySelectorAll('[data-pref-size]').forEach(function(button){
      button.setAttribute('aria-pressed',Number(button.dataset.prefSize)===prefs.txt?'true':'false');
    });
  }

  function closePanel(restoreFocus){
    panel.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(restoreFocus)trigger.focus();
  }

  trigger.addEventListener('click',function(){
    var open=panel.hidden;
    panel.hidden=!open;
    trigger.setAttribute('aria-expanded',open?'true':'false');
    if(open)panel.querySelector('button').focus();
  });

  panel.addEventListener('click',function(event){
    var size=event.target.closest('[data-pref-size]');
    if(size){prefs.txt=Number(size.dataset.prefSize);savePrefs();applyPrefs();return;}
    var toggle=event.target.closest('[data-pref-class]');
    if(toggle){
      var name=toggle.dataset.prefClass;
      var index=prefs.cls.indexOf(name);
      if(index>-1){prefs.cls.splice(index,1);}
      else{
        if(name==='a11y-contraste'||name==='a11y-claro'){
          prefs.cls=prefs.cls.filter(function(value){return value!=='a11y-contraste'&&value!=='a11y-claro';});
        }
        prefs.cls.push(name);
      }
      savePrefs();applyPrefs();return;
    }
    if(event.target.closest('[data-pref-reset]')){prefs={cls:[],txt:1};savePrefs();applyPrefs();}
  });

  document.addEventListener('keydown',function(event){
    if(event.key==='Escape'&&!panel.hidden){event.preventDefault();closePanel(true);}
  });
  document.addEventListener('pointerdown',function(event){
    if(!panel.hidden&&!event.target.closest('.demo-tools,.demo-a11y-panel,.a11y-fab'))closePanel(false);
  });

  function loadPrefs(){
    readPrefs();
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches&&prefs.cls.indexOf('a11y-quieto')===-1){prefs.cls.push('a11y-quieto');}
    applyPrefs();
  }
  loadPrefs();
  /* Back/forward restores the page with the classes it had when you left: apply what other pages saved since. */
  window.addEventListener('pageshow',function(event){if(event.persisted)loadPrefs();});
})();
