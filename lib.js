const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.env.GAME||__dirname+'/game.html','utf8');
const COND='i<40&&(i<2||performance.now()-t0<until)';
exports.load=()=>{
  let src=html.match(/<script id="game">([\s\S]*?)<\/script>/)[1];
  if(src.split(COND).length!==2)throw new Error('読む回数の行が見つからない');
  // 時間ではなく回数で区切る（ITER=0 なら本物のまま）。__cnt は読んだ回数
  src=src.replace(COND,'(globalThis.__iter?i<globalThis.__iter[rounds][r]:'+COND+')&&(globalThis.__cnt[r]=(globalThis.__cnt[r]||0)+1)');
  // 画面のための小休止は、計測では要らない
  const nap=/await new Promise\(res=>\{const m=new MessageChannel\(\)[^\n]*?postMessage\(0\)\}\)/;
  if(!nap.test(src))throw new Error('小休止の行が見つからない');src=src.replace(nap,'0');
  const dummy=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:k===Symbol.iterator?function*(){}:dummy,set:()=>true,apply:()=>dummy,construct:()=>dummy,has:()=>true});
  const store=new Map(),g=globalThis,put=(k,v)=>Object.defineProperty(g,k,{value:v,writable:true,configurable:true});g.__cnt=[];g.__iter=null;
  Object.entries({setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
    document:dummy,navigator:dummy,location:dummy,history:dummy,matchMedia:()=>dummy,addEventListener(){},removeEventListener(){},getComputedStyle:()=>dummy,
    AudioContext:dummy,webkitAudioContext:dummy,Image:dummy,Audio:dummy,fetch:()=>Promise.resolve(dummy),innerWidth:1280,innerHeight:800,devicePixelRatio:1,screen:dummy,SFX:dummy,window:g,self:g}).forEach(([k,v])=>put(k,v));
  const end=src.lastIndexOf('}');
  vm.runInThisContext(src.slice(0,end)+'\n;globalThis.__ev=s=>eval(s);\n'+src.slice(end),{filename:'game'});return s=>g.__ev(s)};
exports.mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
