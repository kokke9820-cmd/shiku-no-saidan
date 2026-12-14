// 総当たり（腹200）：12テーマ＋2テーマ混成66＝78デッキ。?job=J&jobs=M&n=N。両者レベル3（greedyRollPick 6世界・0.4秒まで）
addEventListener('load',async()=>{
const E=s=>__ev(s),q=new URLSearchParams(location.search),J=+q.get('job')||0,M=+q.get('jobs')||1,N=+q.get('n')||2,ONLY=q.get('pairs'),BELLY=+q.get('belly')||200;
const THEMES=E('THEMES'),deckOfThemes=E('deckOfThemes'),newGame=E('newGame'),startRound=E('startRound'),roundDone=E('roundDone'),resolveStep=E('resolveStep'),judge=E('judge'),afterJudge=E('afterJudge'),greedy=E('greedyRollPick'),total=E('total');
const post=o=>fetch('/log',{method:'POST',body:JSON.stringify(o)}).catch(()=>{});
const decks=[...THEMES.map(t=>[t.id])];for(let a=0;a<THEMES.length;a++)for(let b=a+1;b<THEMES.length;b++)decks.push([THEMES[a].id,THEMES[b].id]);
const key=d=>d.join('+');
const pairs=[];for(let a=0;a<decks.length;a++)for(let b=a+1;b<decks.length;b++)pairs.push([a,b]);
const mine=pairs.map((p,i)=>[p,i]).filter(([p,i])=>ONLY?ONLY.split(',').includes(String(i)):i%M===J);
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),nop=()=>{};
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R0=Math.random;
await post({t:'start',job:J,n:mine.length,decks:decks.length,belly:BELLY});
for(const [[a,b],pi] of mine)for(let i=0;i<N;i++){
  const t0=Date.now(),aP=i%2===0,DA=decks[a],DB=decks[b],side={p:aP?'A':'B',c:aP?'B':'A'},seed=(pi*7919+i*104729+J)>>>0;
  Math.random=mul(seed);
  try{
    const g=newGame(deckOfThemes(aP?DA:DB),deckOfThemes(aP?DB:DA));g.bellyMax=BELLY;
    const cards={A:{},B:{}},rw=[],minDeck={A:99,B:99},prM={A:null,B:null};let r=0,steps=0;
    startRound(g,nop);
    while(true){
      for(const s of ['p','c'])minDeck[side[s]]=Math.min(minDeck[side[s]],g.S[s].deck.length);
      if(g.manifest)for(const s of ['p','c'])prM[side[s]]=g.P[s].f||null;
      while(!roundDone(g)){const pc=greedy(g,'p',6,400),cc=greedy(g,'c',6,400);
        for(const [c,s] of [[pc,'p'],[cc,'c']])if(c){const k=side[s];cards[k][c.id]=(cards[k][c.id]||0)+1}
        resolveStep(g,pc,cc,nop);steps++;await sleep(0)}
      const man=g.manifest,tp=total(g,'p'),tc=total(g,'c'),bl=g.belly,jr=judge(g,nop);r++;
      rw.push({m:man?1:0,w:jr.win?side[jr.win]:'T',amt:jr.amount,A:aP?tp:tc,B:aP?tc:tp,bl});
      const x=afterJudge(g);if(x==='end'||r>80)break;startRound(g,nop)}
    const balA=g.bal*(aP?1:-1),dz={A:g.D[aP?'p':'c'],B:g.D[aP?'c':'p']};
    await post({t:'game',pair:pi,a:key(DA),b:key(DB),first:aP?'A':'B',win:balA>0?'A':balA<0?'B':'T',bal:balA,rounds:r,steps,aspect:g.aspect,seed,
      prM,minDeck,dy:{A:dz.A.used?1:0,B:dz.B.used?1:0},rw,cards,ms:Date.now()-t0});
  }catch(e){await post({t:'err',pair:pi,a:key(DA),b:key(DB),i,seed,msg:String(e&&e.stack||e)})}
  Math.random=R0;
}
await post({t:'done',job:J});
});
