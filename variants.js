// 調整案。base は今のまま。E はゲームの中を読む関数
module.exports=E=>{E(`globalThis.__set=(()=>{const P={},F={},M={};for(const k in D)P[k]=D[k].pow;Object.assign(F,FX);for(const t of THEMES)M[t.id]={...t.m};
 return v=>{for(const k in P)D[k].pow=P[k];Object.assign(FX,F);for(const t of THEMES)t.m={...M[t.id]};
  const C=THEMES.find(t=>t.id==='carnival').m,num=()=>{D.roar.pow=3;D.ecstasy.pow=4;D.grimace.pow=4},swap=()=>{delete C.chidamari;C.fury=2};
  if(v==='A')num();
  else if(v==='B')swap();
  else if(v==='C'){num();swap()}
  else if(v==='D'){FX.roar=(G,m,o,c,oc,L)=>{if(oc&&oc.side===o&&altar(G,o).includes(oc))weaken(G,oc,2,L);G.F[m].passion+=2};FX.grimace=(G,m,o,c,oc,L)=>{G.F[m].nextPassion+=4;setSrc(G,m,'nextPassion')}}
  else if(v!=='base')throw new Error('案がない '+v)}})()`);return globalThis.__set};
