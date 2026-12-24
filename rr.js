// レベル4どうしの総当たり。途中で止めても、同じ命令で続きから再開できる。
const fs=require('fs'),os=require('os'),path=require('path'),{Worker,isMainThread,parentPort}=require('worker_threads');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:d};
const SEI=[0,9,11],pairs=[];for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)pairs.push([a,b]);
const SCHED={1:[40],2:[40,40],3:[27,40,40],4:[4,7,12,17]};
if(!isMainThread){const {load,mul}=require('./lib.js');console.error=()=>{};const E=load(),setV=require('./variants.js')(E);globalThis.__iter=SCHED;
 const [T,ids,ng,sr,rd,rs,jd,aj,sp,eff]=['THEMES','themeIds','newGame','startRound','roundDone','resolveStep','judge','afterJudge','strongPick','eff'].map(E),nop=()=>{};
 parentPort.on('message',async({v,pi,i})=>{setV(v);const [a,b]=pairs[pi],aP=i%2===0,side={p:aP?'A':'B',c:aP?'B':'A'},t0=Date.now();
  try{
   // 2戦（席の入れ替え）ごとに同じ配りの乱数。CPUの読みの乱数は別にする
   const k=pi*7919+(i>>1)*104729,gr=mul(k+11),cr=mul(k*3+i*31+77),game=f=>{Math.random=gr;return f()},think=async(g,s)=>{Math.random=cr;return sp(g,s,2000)};
   const TA=T[a],TB=T[b],g=game(()=>{const g=ng(ids(aP?TA:TB),ids(aP?TB:TA));g.bellyMax=200;sr(g,nop);return g});const rw=[];let turns=0;
   while(true){const pl={A:[],B:[]};
    while(!rd(g)){const x=await think(g,'p'),y=await think(g,'c');turns++;if(x)pl[side.p].push(x.id);if(y)pl[side.c].push(y.id);game(()=>rs(g,x,y,nop))}
    const pw={A:{},B:{}};for(const s of['p','c'])for(const c of g.S[s].altar){if(c.hid)continue;const o=pw[side[s]];o[c.id]=(o[c.id]||0)+eff(c)}
    const man=g.manifest,jr=game(()=>jd(g,nop));rw.push({m:man?1:0,w:jr.win?side[jr.win]:'T',amt:jr.amount,bal:g.bal*(aP?1:-1),pl,pw});
    if(game(()=>aj(g))==='end'||rw.length>80)break;game(()=>sr(g,nop))}
   const bal=g.bal*(aP?1:-1);parentPort.postMessage({t:'game',v,pi,i,a:TA.id,b:TB.id,first:aP?'A':'B',win:bal>0?'A':bal<0?'B':'T',bal,turns,sec:(Date.now()-t0)/1000,rw});
  }catch(e){parentPort.postMessage({t:'err',v,pi,i,msg:String(e&&e.stack||e).slice(0,500)})}
  parentPort.postMessage({t:'next'})});
}else{
 try{os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)}catch(e){}
 const N=+arg('n',10),J=+arg('jobs',4),OUT=path.join(__dirname,arg('out','rr.jsonl')),lim=+arg('limit',0);
 const done=new Set();if(fs.existsSync(OUT))for(const l of fs.readFileSync(OUT,'utf8').split('\n'))try{const r=JSON.parse(l);if(r.t==='game')done.add(r.v+'_'+r.pi+'_'+r.i)}catch(e){}
 let todo=[];const VS=arg('v','base').split(','),PM=+arg('pairs',66);for(const v of VS)for(let i=v==='base'?+arg('from',0):0;i<N;i++)for(let q=0;q<66;q++){const pi=q*29%66;if((PM<0?pairs[pi].some(x=>SEI.includes(x)):pi<PM)&&!done.has(v+'_'+pi+'_'+i))todo.push({v,pi,i})}const pick=arg('pick','');if(pick){const s=new Set(pick.split(','));todo=todo.filter(t=>s.has(t.pi+'_'+t.i))}
 const [sk,sn]=arg('shard','0/1').split('/').map(Number);todo=todo.filter((t,q)=>q%sn===sk);if(lim)todo.length=Math.min(lim,todo.length);if(!todo.length){console.log('この組の試合はない');process.exit(0)}
 const tot=todo.length,t0=Date.now();let n=0,err=0;console.log(`残り${tot}戦（済み${done.size}）`);
 for(let j=0;j<J;j++){const w=new Worker(__filename,{argv:process.argv.slice(2)}),next=()=>{const t=todo.shift();t?w.postMessage(t):w.terminate()};
  w.on('message',m=>{if(m.t==='next')return next();n++;if(m.t==='err'){err++;console.log('エラー',m.pi,m.i,m.msg)}else fs.appendFileSync(OUT,JSON.stringify(m)+'\n');
   if(n%33===0||n===tot){const s=(Date.now()-t0)/1000;console.log(`${n}/${tot} エラー${err} 経過${(s/60).toFixed(1)}分 残り約${(s/n*(tot-n)/60).toFixed(0)}分`)}});
  w.on('error',e=>console.log('worker',e));next()}}
