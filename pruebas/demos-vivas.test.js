const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const pages=['calendario','calendar','expedientes','records','revision','inspection','qr','qr-en','rag','rag-en'];
const read=p=>fs.readFileSync(p,'utf8');
function facts(page,html){
  if(['calendario','calendar'].includes(page)){
    const tipos=html.match(/var TIPO=(\{[^;]+\});/)[1];
    const calls=html.match(/var evs=\[([\s\S]*?)\];/)[1];
    const data=vm.runInNewContext(`(function(){function mk(...args){return args};return [${calls}];})()`);
    return [data.length,Object.keys(vm.runInNewContext('('+tipos+')')).length,new Set(data.map(x=>x[4])).size,new Set(data.map(x=>x[5])).size].map(String);
  }
  if(['expedientes','records'].includes(page)){
    const source=html.match(/<script data-logica-expedientes>([\s\S]*?)<\/script>/)[1];
    const ctx={};vm.runInNewContext(source,ctx);
    return [String(ctx.expedientesLogic.documents.length),'2','3'];
  }
  if(['revision','inspection'].includes(page)){
    const source=html.match(/var SEC=(\[[\s\S]*?\n  \]);/)[1];
    const groups=vm.runInNewContext('('+source+')');const items=groups.flatMap(g=>g.items);
    return [String(items.length),String(items.filter(i=>i[1]).length),'2'];
  }
  if(['rag','rag-en'].includes(page)){
    // portafolio-ia S4: documents counted from the embedded real results; 0.40 (SIMILITUD_MINIMA default) and 115 offline
    // tests are rag-demo facts (store.py threshold, README «las 115 pruebas corren en menos de un segundo»).
    const data=JSON.parse(html.match(/var DATA=(\[[\s\S]*?\]), T=/)[1]);
    return [String(new Set(data.flatMap(r=>r.fuentes.map(f=>f.documento))).size),'0.40','115'];
  }
  const versions=html.match(/for\(var v=(\d+);v<=(\d+);v\+\+\)/);
  const masks=html.match(/for\(var k=0;k<(\d+);k\+\+\)\{var mm=apply/);
  const levels=[...html.matchAll(/data-ecl="([LMQH])"/g)].map(m=>m[1]);
  assert.deepEqual(levels,['L','M','Q','H']);
  assert.match(html,/codificador completo|whole encoder/);
  return [`${versions[1]}–${versions[2]}`,String(levels.length),masks[1],'0'];
}
for(const page of pages)test(`${page}: hero facts, grid and accessible section numbers`,()=>{
  const html=read(`demos/${page}/index.html`), header=html.match(/<header>([\s\S]*?)<\/header>/)[1];
  // portafolio-ia S4: the RAG demo shows real but precomputed results, so it says so instead of «Demo en vivo».
  assert.match(header,page.startsWith('rag')?/<[^>]+class="[^"]*demo-pill[^\"]*"[^>]*>(?:Resultados reales precalculados|Real precomputed results)</:/<[^>]+class="[^"]*demo-pill[^\"]*"[^>]*>(?:Demo en vivo|Live demo)</);
  const values=[...header.matchAll(/<[^>]+class="demo-figure-value"[^>]*>([^<]+)</g)].map(m=>m[1]);
  assert.deepEqual(values,facts(page,html));
  assert.match(html,/<canvas class="rejilla-viva" aria-hidden="true"><\/canvas>/);
  const nums=[...html.matchAll(/<span class="sec-num" aria-hidden="true">(\d\d)<\/span>/g)].map(m=>m[1]);
  assert.ok(nums.length>=2);assert.deepEqual(nums,nums.map((_,i)=>String(i+1).padStart(2,'0')));
});
test('sparkles stop and restart on motion, visibility and accessibility changes',()=>{
  const script='/* Grid glints'+read('demos/demo-tema.js').split('/* Grid glints')[1].split('/* Detect pointer')[0];
  const classes=new Set(), frames=new Map(), handlers={}, mediaHandlers={}; let next=0,observer, strokes=0, clears=0;
  const ctx={setTransform(){},clearRect(){clears++},createLinearGradient(){return {addColorStop(){}}},beginPath(){},moveTo(){},lineTo(){},stroke(){strokes++}};
  const canvas={getContext(){return ctx}},root={classList:{contains:c=>classes.has(c)}};
  const media={matches:false,addEventListener:(event,fn)=>mediaHandlers[event]=fn};
  const document={documentElement:root,hidden:false,querySelector:()=>canvas,addEventListener:(event,fn)=>handlers[event]=fn};
  const sandbox={document,window:{devicePixelRatio:2},innerWidth:800,innerHeight:600,matchMedia:()=>media,addEventListener(){},requestAnimationFrame:fn=>{frames.set(++next,fn);return next},cancelAnimationFrame:id=>frames.delete(id),MutationObserver:class{constructor(fn){observer=fn}observe(){}}};
  vm.runInNewContext(script,sandbox);assert.equal(frames.size,1);assert.equal(canvas.width,1600);
  const tick=ms=>{const [id,fn]=frames.entries().next().value;frames.delete(id);fn(ms)};
  tick(100);assert.equal(strokes,7);assert.equal(frames.size,1);
  for(const name of ['a11y-quieto','a11y-contraste']){classes.add(name);observer();assert.equal(frames.size,0);const prior=strokes;assert.equal(strokes,prior);classes.delete(name);observer();assert.equal(frames.size,1);}
  media.matches=true;mediaHandlers.change();assert.equal(frames.size,0);media.matches=false;mediaHandlers.change();assert.equal(frames.size,1);
  document.hidden=true;handlers.visibilitychange();assert.equal(frames.size,0);document.hidden=false;handlers.visibilitychange();assert.equal(frames.size,1);assert.ok(clears>=4);
});
test('sparkles have full canvas reset and all motion gates',()=>{
  const css=read('demos/demo-tema.css'),js=read('demos/demo-tema.js');
  const rule=css.match(/\.rejilla-viva\{([^}]+)\}/)[1];
  for(const part of ['position:fixed','pointer-events:none','width:100vw','height:100vh','max-width:none','background:transparent','border:0','border-radius:0'])assert.ok(rule.includes(part),part);
  for(const part of ['prefers-reduced-motion','a11y-quieto','a11y-contraste','MutationObserver','visibilitychange','devicePixelRatio'])assert.ok(js.includes(part),part);
});
