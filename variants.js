// 調整案。base は今のまま。E はゲームの中を読む関数
// 激情の蓄え：儀式が終わったとき残っていた激情が貯まり、RAGE ごとに、このあと出す生のカードに＋1（0なら無し）
module.exports=E=>{globalThis.__RAGE=0;E(`{const sub=(f,a,b)=>{const s=f.toString();if(s.split(a).length!==2)throw new Error('差し込む場所がない');return s.replace(a,()=>b)};
 judge=eval('('+sub(judge,'Object.assign(G.F[s],{bandBuff:0,','G.F[s].rage=(G.F[s].rage||0)+G.F[s].passion;Object.assign(G.F[s],{bandBuff:0,')+')');
 placeOn=eval('('+sub(placeOn,"const sb=Math.floor(","const rg=globalThis.__RAGE&&D[c.id].f==='sei'?Math.floor((F.rage||0)/globalThis.__RAGE):0;if(rg){c.mod+=rg;addFx(c,'闘いの蓄え',rg,null)}const sb=Math.floor(")+')')}`);
 E(`globalThis.__set=(()=>{const P={},F={},M={};for(const k in D)P[k]=D[k].pow;Object.assign(F,FX);for(const t of THEMES)M[t.id]={...t.m};
 return v=>{for(const k in P)D[k].pow=P[k];Object.assign(FX,F);for(const t of THEMES)t.m={...M[t.id]};
  const C=THEMES.find(t=>t.id==='carnival').m,num=()=>{D.roar.pow=3;D.ecstasy.pow=4;D.grimace.pow=4},swap=()=>{delete C.chidamari;C.fury=2};
  globalThis.__RAGE=/^G/.test(v)?+v.slice(1):0;if(globalThis.__RAGE)return;
  if(v==='A')num();
  else if(v==='B')swap();
  else if(v==='C'){num();swap()}
  else if(v==='D'){FX.roar=(G,m,o,c,oc,L)=>{if(oc&&oc.side===o&&altar(G,o).includes(oc))weaken(G,oc,2,L);G.F[m].passion+=2};FX.grimace=(G,m,o,c,oc,L)=>{G.F[m].nextPassion+=4;setSrc(G,m,'nextPassion')}}
  else if(v!=='base')throw new Error('案がない '+v)}})()`);return globalThis.__set};
