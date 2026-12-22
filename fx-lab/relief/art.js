// もとの絵（黒い形＋金の線＋赤）を浮き彫りにする。node art.js 名前…（前もって python prep.py）
const fs=require('fs'),{cl,ss,mix,vn,fbm,blur,edt,dome,M,bake,field,put}=require('./lib.js');
// u：絵の1単位（処理時のpx）。R：黒い形の丸みの幅、T：形の厚み、line：金の線の高さ、rim：縁を巡る針金（gold=金・copper=赤銅）、gap：形の中のすき間を金線で埋める幅
const J={
 flames:{u:11,R:46,T:34,line:11,rim:'gold',rw:15,gap:6,fatl:4,gb:1.4,N:3},raven:{u:7,R:32,T:22,line:7,rim:'gold',rw:8,gap:4,fatl:1.6,gb:1.4},chain:{u:7,R:15,T:11,line:8,rim:'gold',rw:7,gap:3,fatl:1.8,gb:1.45},
 eyeband:{u:7,R:34,T:18,line:8,rim:'gold',rw:8,rc:22,gap:4,fatl:2,gb:1.45},drips:{u:10,R:26,T:20,line:11,rim:'copper',rw:12,gap:5,fatl:3,gb:1.35,N:3},dagger:{u:15,R:40,T:26,line:13,rim:'copper',rw:22,gap:9,fatl:8,gb:2.1,N:4},
 thorn:{u:7,R:26,T:19,line:6,rim:'copper',rw:8,gap:4,fatl:1.5,gb:1.4},face:{u:13,R:20,T:18,line:13,rim:'gold',rw:20,gap:3,fatl:5,gb:1.5,N:4},diaeye:{u:16,R:36,T:22,line:19,rim:'gold',rw:24,gap:3,fatl:9,gb:1.5,N:4},
 heart:{u:16,R:36,T:22,line:17,rim:'gold',rw:22,rc:26,gap:3,fatl:8,gb:1.45,N:4},helm:{u:16,R:36,T:22,line:17,rim:'gold',rw:22,gap:3,fatl:8,gb:1.45,N:4},hood:{u:16,R:36,T:22,line:17,rim:'gold',rw:22,gap:3,fatl:8,gb:1.45,N:4},shield3:{u:16,R:36,T:22,line:17,rim:'gold',rw:22,gap:3,fatl:8,gb:1.45,N:4},
 'sc-pil':{u:10,R:34,T:26,line:9,rim:'gold',rw:11,gap:3,N:2,gb:1.25,fatl:2.5},'sc-beam':{u:10,R:34,T:26,line:9,rim:'gold',rw:11,gap:3,N:2,gb:1.25,fatl:2.5},'sc-pan':{u:10,R:90,T:46,line:9,rim:'gold',rw:9,gap:2,N:2,gb:1.25},'sc-panr':{u:10,R:90,T:46,line:9,rim:'gold',rw:9,gap:2,N:2,gb:1.25},'sc-pang':{u:10,R:90,T:46,line:9,rim:'gold',rw:9,gap:2,N:2,gb:1.25},
 dwide:{u:5,R:26,T:15,line:6,rim:'gold',rw:6,gap:4}};
for(const name of process.argv.slice(2)){const c=J[name.replace(/-m$/,'')],[W,H]=fs.readFileSync(`tmp/${name}.dim`,'utf8').split(' ').map(Number),S=fs.readFileSync(`tmp/${name}.in`),n=W*H,z=()=>new Float32Array(n);
  let A=z(),gd=z(),rd=z(),lum=z();
  for(let k=0;k<n;k++){const r=S[k*4]/255,g=S[k*4+1]/255,b=S[k*4+2]/255,a=S[k*4+3]/255;A[k]=ss(.3,.7,a);lum[k]=.3*r+.59*g+.11*b;
    gd[k]=ss(.27,.45,g)*A[k];rd[k]=ss(.065,.135,r-g*1.3)*ss(.26,.17,g)*A[k]}
  A=blur(A,W,H,1,1);gd=blur(gd,W,H,1,1);rd=blur(rd,W,H,2,1);
  // 金の線は、灯りを受ける幅が出るよう少しだけ太らせる
  {const o=edt(gd,W,H,true),w=c.fatl??c.u*.22;for(let k=0;k<n;k++)if(gd[k]<=.5&&A[k]>.5)gd[k]=Math.max(gd[k],ss(w+.9,w-.5,o[k]));}
  // しずくの中の金色の照りは、別の金具ではなく玉のつやなので、赤に含める
  if(c.rc){const o=edt(rd,W,H,true),f=z();for(let k=0;k<n;k++)f[k]=o[k]<c.rc?1:0;const e=edt(f,W,H);for(let k=0;k<n;k++)if(e[k]>c.rc-1&&A[k]>.5){rd[k]=1;gd[k]=0}rd=blur(rd,W,H,2,1);gd=blur(gd,W,H,1,1)}
  // すき間：形をいったん太らせて戻し、細い切れ目だけを金線にする
  const dO=edt(A,W,H,true),fat=z();for(let k=0;k<n;k++)fat[k]=dO[k]<c.gap?1:0;const dF=edt(fat,W,H),gap=z();for(let k=0;k<n;k++)gap[k]=dF[k]>c.gap+.5&&A[k]<.5?1:0;
  const solid=z();for(let k=0;k<n;k++)solid[k]=Math.max(A[k],gap[k]);
  const dS=edt(solid,W,H),dOut=edt(solid,W,H,true),dG=edt(gd,W,H),dR=edt(rd,W,H),dGap=edt(gap,W,H);
  let body=z();for(let k=0;k<n;k++)body[k]=solid[k]>.5?dome(dS[k],c.R)*c.T:0;body=blur(body,W,H,2,2);
  // 炎と盾の眼：小さくいびつに写っていた瞳を、同じ場所・同じ大きさの丸い玉に整える
  const EY={flames:[[92,240,7.6],[867,240,7.6],[480,257,11]],drips:[[96,82,14],[861,82,14],...[255,366,479,590,702].map(x=>[x,88,10])]}[name];if(EY){const P=name==='flames'?.975:.985,ox=W/8*(1-P),oy=name==='drips'?4:H/8*(1-P);for(const [ex0,ey0,er] of EY){const ex=ex0*P+ox,ey=ey0*P+oy;for(let j=(ey-er-4)*4|0;j<(ey+er+4)*4;j++)for(let i=(ex-er-4)*4|0;i<(ex+er+4)*4;i++){const k=j*W+i;if(gd[k]<.5)rd[k]=ss(er+.3,er-.3,Math.hypot(i/4-ex,j/4-ey))}}dR.set(edt(rd,W,H))}
  // 赤い玉は、かたまりごとの太さに合わせて丸くふくらませる
  const mR=z(),seen=new Uint8Array(n),st=new Int32Array(n);for(let q=0;q<n;q++)if(!seen[q]&&rd[q]>.5){let a=0,e=0,mx=0;st[e++]=q;seen[q]=1;while(a<e){const k=st[a++],x=k%W;mx=Math.max(mx,dR[k]);for(const j of[x?k-1:k,x<W-1?k+1:k,k>=W?k-W:k,k<n-W?k+W:k])if(!seen[j]&&rd[j]>.5){seen[j]=1;st[e++]=j}}for(let i=0;i<e;i++)mR[st[i]]=mx}
  let gh=z(),rh=z();for(let k=0;k<n;k++){gh[k]=dome(dG[k],c.u*1.1)*c.line*Math.min(1,.45+dG[k]/(c.u*.8));rh[k]=rd[k]>.5?dome(dR[k],Math.max(c.u*1.2,mR[k]))*Math.min(c.u*5,mR[k]*.8+c.u*.6):0}gh=blur(gh,W,H,1,1);rh=blur(rh,W,H,2,1);
  const F=field(W,H),rm=M[c.rim];
  for(let k=0;k<n;k++){const out=solid[k]<.5?dOut[k]:0,rimD=out>0?out:solid[k]<=1?0:0;let al=solid[k]>.5?1:ss(c.rw+.8,c.rw-.8,out);if(al<=0)continue;F.a[k]=al;
    put(F,k,M.dark);F.gl[k]=.62;F.h[k]=body[k]+(fbm((k%W)/c.u*.5,(k/W|0)/c.u*.5)-.5)*c.u*.12+(fbm(((k%W)*.8+(k/W|0)*.6)/c.u*.045+5,((k/W|0)*.8-(k%W)*.6)/c.u*.045)-.5)*c.u*1.7;
    // 黒い形の中のわずかな明暗も、浅い起伏として拾う
    F.h[k]+=cl((lum[k]-.1)*8,-.6,.8)*(1-gd[k])*(1-rd[k])*c.u*.12;
    if(rd[k]>.02){const t=ss(.25,.6,rd[k]);put(F,k,M.red,t);const q=cl(dR[k]/Math.max(1,mR[k]));F.r[k]*=mix(1,mix(.55,1.15,q),t);F.h[k]+=rh[k]*t}
    if(gd[k]>.02){const t=ss(.3,.62,gd[k]);put(F,k,M.gold,t);F.h[k]+=gh[k]}
    // 縁の針金：形の外側 rw と内側少しにまたがる丸い棒
    const q=solid[k]>.5?-dS[k]:out,ct=c.rw*.35,hw=c.rw*.75,t=1-Math.abs(q-ct)/hw;if(t>0){const hw2=Math.sqrt(1-(1-t)**2)*c.rw*.95+c.T*.30,w=ss(.05,.4,t);if(hw2>F.h[k]*.6){put(F,k,rm,w);F.h[k]=mix(F.h[k],Math.max(hw2,F.h[k]*.8),w)}}
    if(gap[k]>.5){put(F,k,rm);F.h[k]=c.T*.62+dome(dGap[k],c.gap)*c.gap*1.15}}
  bake(name,W,H,F,{u:c.u,N:c.N||2,wear:c.gb?.6:1.1,grain:c.gb?.05:.085,gb:c.gb});console.log(name,W,H)}
