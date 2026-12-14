// 集計：/_res.jsonl を読み、まとめを JSON にして POST する
addEventListener('load',async()=>{
const E=s=>__ev(s),THEMES=E('THEMES'),D=E('D'),FAC=E('FAC'),PRIESTS=E('PRIESTS'),ASPECTS=E('ASPECTS'),themeIds=E('themeIds');
const txt=await (await fetch('/_res.jsonl')).text();
const recs=txt.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(Boolean);
const G=recs.filter(r=>r.t==='game'),errs=recs.filter(r=>r.t==='err');
const th=id=>THEMES.find(t=>t.id===id),tn=id=>th(id).name,tf=id=>th(id).f;
const ids=THEMES.map(t=>t.id);
const wil=(w,n)=>{if(!n)return[0,0];const z=1.96,p=w/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h]};
const S={};const mk=()=>({g:0,w:0,l:0,t:0,margin:0,first:{g:0,w:0},second:{g:0,w:0},pr:0,prW:0,noPrW:0,noPr:0,dy:0,dyW:0,ndy:0,ndyW:0,pf:{},cards:{},rounds:0});
for(const id of ids)S[id]=mk();
const M={};for(const a of ids){M[a]={};for(const b of ids)M[a][b]={g:0,w:0,t:0,m:0}}
let firstW=0,firstG=0,draws=0,ms=0,rounds=0,steps=0,manReached=0,flip=0,flipN=0,manTie=0,leadHeld=0;
const asp={},rlen={},margins=[],roundW={tie:0,n:0},amtLast=[],amtPrev=[];
for(const r of G){const side={A:r.a,B:r.b};ms+=r.ms;rounds+=r.rounds;steps+=r.steps;if(r.man)manReached++;
  rlen[r.rounds]=(rlen[r.rounds]||0)+1;margins.push(Math.abs(r.bal));
  if(r.win==='T')draws++;
  firstG++;if(r.win===r.first)firstW++;else if(r.win==='T')firstW+=.5;
  for(const k of ['A','B']){const id=side[k],o=side[k==='A'?'B':'A'],s=S[id],res=r.win===k?1:r.win==='T'?.5:0,mg=k==='A'?r.bal:-r.bal;
    s.g++;s.rounds+=r.rounds;if(res===1)s.w++;else if(res===0)s.l++;else s.t++;s.margin+=mg;
    const fs=r.first===k?s.first:s.second;fs.g++;fs.w+=res;
    if(r.pr[k].length){s.pr++;s.prW+=res;for(const f of r.pr[k])s.pf[f]=(s.pf[f]||0)+1}else{s.noPr++;s.noPrW+=res}
    if(r.dy[k]){s.dy++;s.dyW+=res}else{s.ndy++;s.ndyW+=res}
    for(const c in r.cards[k]){const e=s.cards[c]||(s.cards[c]={n:0,g:0,w:0});e.n+=r.cards[k][c];e.g++;e.w+=res}
    M[id][o].g++;M[id][o].w+=res;M[id][o].m+=mg}
  // 顕現の儀の前にリードしていた側と、最後の勝者
  let bal=0;for(const x of r.rw){if(x.m){const lead=bal>0?'A':bal<0?'B':'T';if(lead!=='T'&&r.win!=='T'){flipN++;if(lead!==r.win)flip++;else leadHeld++}
      const a=asp[r.aspect]||(asp[r.aspect]={n:0,amt:0,flip:0,fn:0});a.n++;a.amt+=x.amt;if(lead!=='T'&&r.win!=='T'){a.fn++;if(lead!==r.win)a.flip++}
      amtLast.push(x.amt);if(x.w==='T')manTie++}
    else{amtPrev.push(x.amt);roundW.n++;if(x.w==='T')roundW.tie++}
    bal+=x.w==='A'?x.amt:x.w==='B'?-x.amt:0}}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:0};
const theme=ids.map(id=>{const s=S[id],wr=(s.w+s.t/2)/s.g,ci=wil(s.w+s.t/2,s.g);
  const cards=Object.entries(s.cards).map(([c,e])=>({id:c,name:D[c]?D[c].name:c,g:D[c]&&D[c].g,per:e.n/s.g,pg:e.g/s.g,wr:e.w/e.g,n:e.g}));
  const inDeck=[...new Set(themeIds(th(id)))];const never=inDeck.filter(c=>!s.cards[c]).map(c=>D[c].name);
  const lowUse=cards.filter(c=>inDeck.includes(c.id)).sort((a,b)=>a.pg-b.pg).slice(0,4);
  const ok=cards.filter(c=>c.n>=Math.max(8,s.g*.15)&&c.n<=s.g*.95);
  const best=[...ok].sort((a,b)=>b.wr-a.wr).slice(0,4),worst=[...ok].sort((a,b)=>a.wr-b.wr).slice(0,4);
  const most=[...cards].sort((a,b)=>b.per-a.per).slice(0,5);
  return{id,name:tn(id),f:tf(id),fk:FAC[tf(id)].k,g:s.g,w:s.w,l:s.l,t:s.t,wr,ci,margin:s.margin/s.g,rounds:s.rounds/s.g,
    first:s.first.g?s.first.w/s.first.g:null,second:s.second.g?s.second.w/s.second.g:null,
    prRate:s.pr/s.g,prWR:s.pr?s.prW/s.pr:null,noPrWR:s.noPr?s.noPrW/s.noPr:null,pf:Object.entries(s.pf).map(([k,n])=>[PRIESTS[k]?PRIESTS[k].name:k,n]),
    dyRate:s.dy/s.g,dyWR:s.dy?s.dyW/s.dy:null,ndyWR:s.ndy?s.ndyW/s.ndy:null,best,worst,most,never,lowUse}}).sort((a,b)=>b.wr-a.wr);
const fac={};for(const t of theme){const f=fac[t.fk]||(fac[t.fk]={g:0,w:0});f.g+=t.g;f.w+=t.wr*t.g}
const mat=ids.map(a=>({id:a,name:tn(a),row:ids.map(b=>a===b?null:M[a][b].g?{wr:M[a][b].w/M[a][b].g,g:M[a][b].g,m:M[a][b].m/M[a][b].g}:null)}));
const out={t:'ana',n:G.length,errs:errs.length,errSample:errs.slice(0,3),avgMs:ms/G.length,avgRounds:rounds/G.length,avgSteps:steps/G.length,draws,firstWR:firstW/firstG,manReached,
  flip,flipN,leadHeld,manTie,asp:Object.entries(asp).map(([k,a])=>({name:ASPECTS[k]?ASPECTS[k].name:k,n:a.n,amt:a.amt/a.n,flip:a.fn?a.flip/a.fn:null})),
  rlen,marginAvg:avg(margins),marginMed:med(margins),closeGames:margins.filter(m=>m<=20).length,blowouts:margins.filter(m=>m>=150).length,
  roundTie:roundW.tie/roundW.n,amtPrev:avg(amtPrev),amtLast:avg(amtLast),
  fac:Object.entries(fac).map(([k,f])=>({k,wr:f.w/f.g,g:f.g})),theme,mat,order:ids.map(tn)};
await fetch('/log',{method:'POST',body:JSON.stringify(out)});
document.title='done';
});
