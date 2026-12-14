// 総当たり：?job=J&jobs=M&n=N。12テーマの66組を M 本で分け、1組 N 試合（先後を交互）。両者レベル3（greedyRollPick 6世界・0.4秒まで）
addEventListener('load',async()=>{
const E=s=>__ev(s),q=new URLSearchParams(location.search),J=+q.get('job')||0,M=+q.get('jobs')||1,N=+q.get('n')||2,ONLY=q.get('pairs');
const THEMES=E('THEMES'),themeIds=E('themeIds'),newGame=E('newGame'),startRound=E('startRound'),roundDone=E('roundDone'),resolveStep=E('resolveStep'),judge=E('judge'),afterJudge=E('afterJudge'),greedy=E('greedyRollPick'),D=E('D'),total=E('total');
const post=o=>fetch('/log',{method:'POST',body:JSON.stringify(o)}).catch(()=>{});
const pairs=[];for(let a=0;a<THEMES.length;a++)for(let b=a+1;b<THEMES.length;b++)pairs.push([a,b]);
const mine=pairs.map((p,i)=>[p,i]).filter(([p,i])=>ONLY?ONLY.split(',').includes(String(i)):i%M===J);
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),nop=()=>{};
await post({t:'start',job:J,pairs:mine.map(x=>x[1])});
for(const [[a,b],pi] of mine)for(let i=0;i<N;i++){
  const t0=Date.now(),aP=i%2===0,TA=THEMES[a],TB=THEMES[b],side={p:aP?'A':'B',c:aP?'B':'A'};
  try{
    const g=newGame(themeIds(aP?TA:TB),themeIds(aP?TB:TA));
    const cards={A:{},B:{}},pr={A:[],B:[]},rw=[];let r=0,steps=0;
    startRound(g,nop);
    while(true){
      while(!roundDone(g)){const pc=greedy(g,'p',6,400),cc=greedy(g,'c',6,400);
        for(const [c,s] of [[pc,'p'],[cc,'c']])if(c){const k=side[s];cards[k][c.id]=(cards[k][c.id]||0)+1}
        resolveStep(g,pc,cc,nop);steps++;
        for(const s of ['p','c']){const f=g.P[s].f;if(f&&!pr[side[s]].includes(f))pr[side[s]].push(f)}
        await sleep(0)}
      const man=g.manifest,tp=total(g,'p'),tc=total(g,'c'),jr=judge(g,nop);r++;
      rw.push({m:man?1:0,w:jr.win?side[jr.win]:'T',amt:jr.amount,A:aP?tp:tc,B:aP?tc:tp});
      const x=afterJudge(g);if(x==='end'||r>80)break;startRound(g,nop)}
    const balA=g.bal*(aP?1:-1);
    const dz={A:g.D[aP?'p':'c'],B:g.D[aP?'c':'p']};
    await post({t:'game',pair:pi,a:TA.id,b:TB.id,first:aP?'A':'B',win:balA>0?'A':balA<0?'B':'T',bal:balA,rounds:r,steps,aspect:g.aspect,man:g.manifest?1:0,
      pr,dy:{A:dz.A.used?1:0,B:dz.B.used?1:0},rw,cards,ms:Date.now()-t0});
  }catch(e){await post({t:'err',pair:pi,a:TA.id,b:TB.id,i,msg:String(e&&e.stack||e)})}
}
await post({t:'done',job:J});
});
