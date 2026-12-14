addEventListener('load',async()=>{
const E=s=>__ev(s),THEMES=E('THEMES'),FAC=E('FAC'),ASPECTS=E('ASPECTS');
const txt=await (await fetch('/_res2.jsonl')).text();
const recs=txt.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(Boolean);
const G=recs.filter(r=>r.t==='game'),errs=recs.filter(r=>r.t==='err');
const th=id=>THEMES.find(t=>t.id===id),nm=k=>k.split('+').map(x=>th(x).name).join('×');
const cols=k=>[...new Set(k.split('+').map(x=>th(x).f))].sort((a,b)=>'seiroubyoshi'.indexOf(a)-'seiroubyoshi'.indexOf(b));
const ck=k=>cols(k).map(f=>FAC[f].k).join('');
const wil=(w,n)=>{if(!n)return[0,0];const z=1.96,p=w/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h]};
const S={},add=(o,k)=>o[k]||(o[k]={g:0,w:0,m:0,first:0,fw:0});
let rounds=0,flip=0,flipN=0,blow=0,share=0,firstW=0,draws=0,cap=0,deckOut=0,prMan=0,prManN=0,dy=0,ms=0;const rlen={},asp={},colS={},thS={},sizeS={};
for(const r of G){rounds+=r.rounds;rlen[r.rounds]=(rlen[r.rounds]||0)+1;ms+=r.ms;if(r.win==='T')draws++;firstW+=r.win===r.first?1:r.win==='T'?.5:0;
  if(r.rounds>=21)cap++;
  let bal=0,tot=0,man=0;for(const x of r.rw){tot+=x.amt;if(x.m){man+=x.amt;const lead=bal>0?'A':bal<0?'B':'T';if(lead!=='T'&&r.win!=='T'){flipN++;if(lead!==r.win)flip++;const a=asp[r.aspect]||(asp[r.aspect]={n:0,f:0,amt:0});a.n++;a.amt+=x.amt;if(lead!==r.win)a.f++}}bal+=x.w==='A'?x.amt:x.w==='B'?-x.amt:0}
  share+=tot?man/tot:0;if(tot&&Math.abs(r.bal)>=tot/2)blow++;
  for(const k of ['A','B']){const id=k==='A'?r.a:r.b,res=r.win===k?1:r.win==='T'?.5:0,mg=k==='A'?r.bal:-r.bal;
    for(const [o,kk] of [[S,id],[colS,ck(id)],[sizeS,id.includes('+')?(cols(id).length===2?'2色（2テーマ）':'1色（2テーマ）'):'1色（1テーマ）']]){const s=add(o,kk);s.g++;s.w+=res;s.m+=mg;if(r.first===k){s.first++;s.fw+=res}}
    for(const t of new Set(id.split('+'))){const s=add(thS,t);s.g++;s.w+=res}
    if(r.minDeck&&r.minDeck[k]===0)deckOut++;if(r.prM){prManN++;if(r.prM[k])prMan++}dy+=r.dy[k]?1:0}}
const fin=(o,f)=>Object.entries(o).map(([k,s])=>({k,name:f?f(k):k,g:s.g,wr:s.w/s.g,ci:wil(s.w,s.g),m:s.m/s.g})).sort((a,b)=>b.wr-a.wr);
const decks=fin(S,nm);
const single=Object.fromEntries(decks.filter(d=>!d.k.includes('+')).map(d=>[d.k,d.wr]));
const syn=decks.filter(d=>d.k.includes('+')).map(d=>{const [x,y]=d.k.split('+');return{...d,exp:(single[x]+single[y])/2,diff:d.wr-(single[x]+single[y])/2}}).sort((a,b)=>b.diff-a.diff);
const out={t:'ana2',n:G.length,errs:errs.length,errSample:errs.slice(0,3).map(e=>e.msg.slice(0,300)),avgRounds:rounds/G.length,rlen,avgMs:ms/G.length,draws,firstWR:firstW/G.length,
 flip,flipN,blow,blowR:blow/G.length,share:share/G.length,cap,deckOutR:deckOut/(2*G.length),prManR:prMan/(prManN*2),dyR:dy/(2*G.length),
 asp:Object.entries(asp).map(([k,a])=>({name:ASPECTS[k].name,n:a.n,flip:a.f/a.n,amt:a.amt/a.n})),
 size:fin(sizeS),col:fin(colS),theme:fin(thS,k=>th(k).name),top:decks.slice(0,15),bottom:decks.slice(-15),singles:decks.filter(d=>!d.k.includes('+')),
 synTop:syn.slice(0,8),synBot:syn.slice(-8),spread:{p10:decks[Math.floor(decks.length*.1)].wr,p90:decks[Math.floor(decks.length*.9)].wr,in4060:decks.filter(d=>d.wr>=.4&&d.wr<=.6).length,n:decks.length}};
await fetch('/log',{method:'POST',body:JSON.stringify(out)});document.title='done'});
