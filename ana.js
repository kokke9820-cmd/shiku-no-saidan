const fs=require('fs');const html=fs.readFileSync(__dirname+'/game.html','utf8');
const nm={};for(const m of html.matchAll(/\{f:'(\w+)',id:'(\w+)',name:'([^']+)'/g))nm[m[2]]=m[3];
const R=fs.readFileSync(process.argv[2]||'rr.jsonl','utf8').split('\n').filter(Boolean).map(JSON.parse).filter(r=>r.t==='game');
const T={},M={};let first=0,rounds=0,turns=0,rev=0,revn=0;const sc=(r,s)=>r.win===s?1:r.win==='T'?.5:0;
for(const r of R){first+=sc(r,r.first);rounds+=r.rw.length;turns+=r.turns;for(const [s,x,y] of [['A',r.a,r.b],['B',r.b,r.a]]){const t=T[x]||(T[x]={n:0,w:0});t.n++;t.w+=sc(r,s);const k=x+'|'+y,q=M[k]||(M[k]={n:0,w:0});q.n++;q.w+=sc(r,s)}
 const mi=r.rw.findIndex(x=>x.m);const b=mi>0?r.rw[mi-1].bal:0;if(b){revn++;if(b*r.bal<0)rev++}}
const ids=Object.keys(T).sort((a,b)=>T[b].w/T[b].n-T[a].w/T[a].n);
console.log('試合',R.length,'席p勝率',(first/R.length*100).toFixed(1),'平均儀式',(rounds/R.length).toFixed(1),'顕現での逆転',rev+'/'+revn);
for(const i of ids){const t=T[i],p=t.w/t.n;console.log(nm[i],(p*100).toFixed(1)+'%','±'+(196*Math.sqrt(p*(1-p)/t.n)).toFixed(0),t.w+'/'+t.n)}
console.log('対戦表(勝ち/試合)');for(const a of ids)console.log(nm[a].padEnd(8,'　'),ids.map(b=>a===b?' -- ':((M[a+'|'+b]||{w:0}).w+'').padStart(4)).join(' '));
