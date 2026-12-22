// 金の地に描かれた絵（帯・翼の眼・札の裏）と、手・円盤・銅貨を浮き彫りにする。node ground.js 名前…
const fs=require('fs'),{cl,ss,mix,vn,fbm,blur,edt,dome,M,bake,field,put}=require('./lib.js');
const load=n=>{const [W,H]=fs.readFileSync(`tmp/${n}.dim`,'utf8').split(' ').map(Number);return{W,H,S:fs.readFileSync(`tmp/${n}.in`)}};
const lin=v=>Math.pow(cl(v),1.16);
// 帯：黒い人影・手・翼は盛り上がった黒い青銅、中の白い線は金の針金、地は擦れた金箔（ひびは彫りくぼむ）
function band(name,o){const {W,H,S}=load(name),n=W*H,z=()=>new Float32Array(n),lum=z(),rd=z(),dk=z(),gy=z();
  for(let k=0;k<n;k++){const r=S[k*4]/255,g=S[k*4+1]/255,b=S[k*4+2]/255;lum[k]=.3*r+.59*g+.11*b;rd[k]=ss(.08,.16,r-g*1.35)*ss(.28,.18,g);if(o.grey)gy[k]=ss(.17,.10,r-b)*(1-rd[k]);dk[k]=Math.max(ss(.36,.24,lum[k])*(1-rd[k]),gy[k])}
  const open=(m,r)=>{const e=edt(m,W,H),t=z();for(let k=0;k<n;k++)t[k]=e[k]>r?1:0;const q=edt(t,W,H,true),f=z();for(let k=0;k<n;k++)f[k]=q[k]<=r+1.5&&m[k]>.5?1:0;return f};
  const sm=z();for(let k=0;k<n;k++)sm[k]=Math.max(dk[k],rd[k]);let fig=open(sm,o.op);                      // 細いひびは落ち、太い形だけ残る
  const fo=edt(fig,W,H,true),ft=z();for(let k=0;k<n;k++)ft[k]=fo[k]<o.gap?1:0;const fe=edt(ft,W,H),sol=z();for(let k=0;k<n;k++)sol[k]=(fe[k]>o.gap+.5||fig[k]>.5)?1:0;
  const dS=edt(sol,W,H),dSo=edt(sol,W,H,true),wire=z();for(let k=0;k<n;k++)wire[k]=sol[k]>.5&&lum[k]>(o.grey?.60:.33)&&rd[k]<.4?1:0;const dW=edt(wire,W,H),rh=open(rd,2),dR=edt(rh,W,H),dL=edt(dk,W,H);
  let body=z();for(let k=0;k<n;k++)body[k]=sol[k]?dome(dS[k],o.R)*o.T:0;body=blur(body,W,H,2,2);const lm=blur(lum,W,H,o.u*2,2),F=field(W,H);
  for(let k=0;k<n;k++){const x=(k%W)/o.u,y=(k/W|0)/o.u;let a=1;if(o.cut)a=ss(o.rw+1,o.rw-1,sol[k]?0:dSo[k]);F.a[k]=a;if(a<=0)continue;
    const cr=cl((lm[k]-lum[k])*2.4,-.4,1)*(sol[k]?0:ss(2,8,dSo[k])),line=dk[k]>.5&&!sol[k]?1:0;
    {const v=mix(1,lm[k]/.72,.8)*mix(1,lum[k]/Math.max(.2,lm[k]),.5)*(.9+.35*(fbm(x*.09+30,y*.09)-.5));put(F,k,{c:[.70*v,.50*v,.225*v],m:.75,g:.6})};F.h[k]=-cr*o.u*.75+(fbm(x*.10,y*.10)-.5)*o.u*.9-line*dome(dL[k],o.u*.5)*o.u*.3;
    const dkn=ss(.1,.6,cr)*.7;F.r[k]*=1-dkn;F.g[k]*=1-dkn;F.b[k]*=1-dkn;if(line){put(F,k,M.dark,.85)}
    if(sol[k]){put(F,k,M.dark);F.gl[k]=.7;F.h[k]=o.u*.5+body[k];if(o.grey){const t=ss(.14,.34,lum[k])*(1-rd[k]);put(F,k,{c:[.36,.275,.185],m:.45,g:.7},t);F.h[k]+=cl((lum[k]-lm[k])*2.2,-.7,.4)*o.u}
      if(rh[k]>.5){put(F,k,M.red);F.r[k]*=.8;F.h[k]+=dome(dR[k],o.u*1.5)*o.u*.7}
      if(wire[k]){put(F,k,M.gold,ss(0,1.5,dW[k]));F.h[k]+=dome(dW[k],o.u*.5)*o.u*.75}}
    if(!o.cut||sol[k]){}const q=sol[k]?-dS[k]:dSo[k],t=1-Math.abs(q-o.rw*.3)/(o.rw*.72);if(o.rw&&t>0){put(F,k,M.gold,ss(.05,.4,t));F.h[k]=Math.max(F.h[k],Math.sqrt(1-(1-t)**2)*o.rw*.9+o.u*.7)}}
  bake(name,W,H,F,{u:o.u,N:o.N||2,wear:.9,grain:.03,amb:.34,key:1.2})}
const D={
 trans:()=>band('trans',{u:6,op:3.4,gap:2.6,R:26,T:17,rw:3}),hands2:()=>band('hands2',{u:6,grey:1,op:3,gap:2.5,R:26,T:17,rw:3.2}),icons:()=>band('icons',{u:6,op:3,gap:2.4,R:20,T:14,rw:2.8}),
 weye:()=>band('weye',{u:9,op:5,gap:8,R:26,T:20,rw:8,cut:1}),
 // 札の裏の眼：地の金箔と彫り込んだ輪はもとの絵のまま、まぶたを盛り上げ、虹彩を赤い玉にする
 back(){const {W,H,S}=load('back'),n=W*H,z=()=>new Float32Array(n),K=W/840,u=5,lum=z(),rd=z(),C=z(),alm=z();
  const cx=420*K,cy=414*K;for(let k=0;k<n;k++){const r=S[k*4]/255,g=S[k*4+1]/255,b=S[k*4+2]/255,x=((k%W)-cx)/K,y=((k/W|0)-cy)/K;lum[k]=.3*r+.59*g+.11*b;rd[k]=r-g*1.6>.14&&g<.2&&Math.hypot(x,y)<98?1:0;
    const X=Math.abs(x)/273,ed=X<1?132*(1-Math.pow(X,1.72)):-1;alm[k]=Math.abs(y)<ed+2?1:0}
  // まぶたの形は、もとの絵の暗い所から取り直す（上の式はおおまかな範囲）
  const dk=z();for(let k=0;k<n;k++)dk[k]=(alm[k]&&lum[k]<.36)?1:0;const o1=edt(dk,W,H,true),f=z();for(let k=0;k<n;k++)f[k]=o1[k]<9?1:0;const e=edt(f,W,H),sol=z();for(let k=0;k<n;k++)sol[k]=e[k]>9.5?1:0;
  const dS=edt(sol,W,H),w=z(),lm=blur(lum,W,H,10,2);for(let k=0;k<n;k++)w[k]=sol[k]&&dS[k]>3&&lum[k]>.33&&lum[k]>lm[k]+.05&&!rd[k]?1:0;const dW=edt(w,W,H),wo=edt(w,W,H,true);
  const ro=edt(rd,W,H,true),rf=z();for(let k=0;k<n;k++)rf[k]=0;const re=edt(rf,W,H),iris=z();for(let k=0;k<n;k++){const x=((k%W)-cx)/K,y=((k/W|0)-cy)/K;iris[k]=Math.hypot(x,y)<88&&Math.abs(y+1)<77*(1-(x/215)**2)?1:0}const dI=edt(iris,W,H),slit=z();for(let k=0;k<n;k++)slit[k]=iris[k]&&dI[k]>14&&lum[k]<.10&&Math.abs((k%W)-cx)<18*K?1:0;const dSl=edt(slit,W,H),sO=edt(slit,W,H,true);
  let body=z();for(let k=0;k<n;k++)body[k]=sol[k]?dome(dS[k],46)*26:0;body=blur(body,W,H,2,2);const F=field(W,H);
  for(let k=0;k<n;k++){const i=k%W,j=k/W|0,x=(i-cx)/K,y=(j-cy)/K,c=[lin(S[k*4]/255),lin(S[k*4+1]/255),lin(S[k*4+2]/255)];F.a[k]=1;
    const g=cl((lm[k]-lum[k])*2.6,-.3,1);put(F,k,{c:c.map(v=>v*.92),m:.5,g:.5});F.h[k]=sol[k]?0:-g*u*1.15+(fbm(i/40,j/40)-.5)*u*.8;
    if(sol[k]){const rf2=Math.hypot(x,y);put(F,k,{c:[c[0]*.9+.03,c[1]*.9+.022,c[2]*.9+.016],m:.3,g:.7});F.h[k]=4+body[k]+(lum[k]-lm[k])*u*1.5;
      const wt=ss(3,.6,w[k]?0:wo[k]);if(wt>0){put(F,k,M.gold,wt);F.h[k]+=w[k]?dome(dW[k],4)*u*1.0+u*.3:u*.3*wt}
      if(iris[k]){const R=97,q=cl(rf2/R),an=Math.atan2(y,x),fb=vn(an*15+40,rf2*.05)*.6+vn(an*34+90,rf2*.09)*.4,t=.62+.6*fb;put(F,k,{c:[mix(.56,.24,q*q)*t,mix(.075,.022,q)*t,mix(.045,.016,q)*t],m:0,g:1.5});F.h[k]=12+Math.sqrt(Math.max(0,1-q*q*.95))*62*ss(0,10,dI[k])+(fb-.5)*u*1.1;
        const st=ss(2.5,0,slit[k]?0:sO[k]);if(st>0){put(F,k,M.hole,st);F.h[k]-=slit[k]?ss(0,8,dSl[k])*16:0}
        const lip=1-Math.abs(dI[k]-3)/5;if(lip>0){put(F,k,M.bronze,ss(0,.5,lip)*.8);F.gl[k]=.7}}}}
  bake('back',W,H,F,{u,N:2,wear:.5,grain:.05,amb:.36,key:1.16})},
 // 光輪の円盤（タイトルと開幕の手の台）：縁の太い輪・朱の七宝・打ち出しの粒・刻んだ光線
 medal(){const W=1040,H=1040,u=8,F=field(W,H),c=W/2,R=W/2-8;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i-c+.5,y=j-c+.5,r=Math.hypot(x,y),q=r/R,an=Math.atan2(y,x);F.a[k]=ss(R+.8,R-.8,r);if(F.a[k]<=0)continue;put(F,k,M.gold);
   const tb=(a,w,h)=>{const t=(q-a)/w;return Math.abs(t)<1?Math.sqrt(1-t*t)*h:0};let h=10;
   if(q<.80){const ray=((an/(Math.PI*2)*48)%1+1)%1,d=Math.abs(ray-.5)*2,g=ss(.16,.02,Math.abs(d-.5))*ss(.12,.3,q);h=14+Math.sqrt(1-(q/.95)**2)*20-g*5+(d>.5?1:0)*2.2*ss(.12,.3,q);F.r[k]*=1-g*.35;F.g[k]*=1-g*.42;F.b[k]*=1-g*.42;const dk=mix(.34,1,ss(.42,.80,q));F.r[k]*=dk;F.g[k]*=dk*.94;F.b[k]*=dk*.9}   // 手の後ろは奥へ沈んだ暗い地にして、手を浮かせる
   const e=ss(.905,.898,q)*ss(.842,.849,q);if(e>0){put(F,k,M.red,e);F.r[k]*=1-.25*e;h=11}
   h=Math.max(h,10+tb(.955,.043,19),10+tb(.823,.017,13));{const bn=72,ba=Math.round(an/(Math.PI*2)*bn)/bn*Math.PI*2,bx=Math.cos(ba)*.773*R,by=Math.sin(ba)*.773*R,bd=Math.hypot(x-bx,y-by)/9;if(bd<1)h+=Math.sqrt(1-bd*bd)*8}
   F.h[k]=h+(fbm(i/60,j/60)-.5)*7}
  bake('medal',W,H,F,{u,N:2,wear:.7,grain:.06,gb:1.38})},
 // 青錆びた銅貨：高い所は擦れて赤銅がのぞき、低い所に緑青が溜まる
 coin(){const W=800,H=800,u=8,F=field(W,H),c=W/2,P=W/100;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=(i-c)/P+50,y=(j-c)/P+50,r=Math.hypot(x-50,y-50);F.a[k]=ss(48.6,48.3,r+(fbm(x*.25,y*.25)-.5)*1.6);if(F.a[k]<=0)continue;
   const tb=(d,w,h)=>{const t=d/w;return Math.abs(t)<1?Math.sqrt(1-t*t)*h:0};let h=1.6+(fbm(x*.12,y*.12)-.5)*1.4;h=Math.max(h,1.4+tb(r-44,4.4,5.6));
   {const a=Math.round(Math.atan2(y-50,x-50)/(Math.PI*2)*44)/44*Math.PI*2,d=Math.hypot(x-50-36.5*Math.cos(a),y-50-36.5*Math.sin(a));h=Math.max(h,1.8+tb(d,1.7,2.9))}
   const X=Math.abs(x-50)/31,ey=X<1?17.5*(1-X**1.75):-1,ed=(Math.abs(y-50)-ey)/Math.sqrt(1+(17.5*1.75*Math.pow(X,.75)/31)**2);if(X<1.05){if(ed<0)h=Math.max(h,2.6+2.2*dome(-ed,9));h=Math.max(h,2.4+tb(ed,1.9,4.4))}
   if(r<12.5){h=5+Math.sqrt(1-(r/13)**2)*5;h=Math.max(h,0);const sl=Math.abs(x-50)-2.7*Math.max(0,1-((y-50)/10.5)**2);if(sl<0)h-=5*ss(0,-1.6,sl)}h=Math.max(h,5+tb(r-12.6,1.3,2.2)*(r<14?1:0)*(r>11.2?1:0));
   for(const a of[-90,90,-40,-140,40,140]){const q=a*Math.PI/180,x1=50+25*Math.cos(q),y1=50+25*Math.sin(q),x2=50+31*Math.cos(q),y2=50+31*Math.sin(q),t=cl(((x-x1)*(x2-x1)+(y-y1)*(y2-y1))/36);h=Math.max(h,1.8+tb(Math.hypot(x-x1-t*(x2-x1),y-y1-t*(y2-y1)),1.3,1.7))}
   const pit=ss(.66,.78,fbm(x*.45+20,y*.45));F.h[k]=(h-pit*1.6)*P;const w=cl(ss(3.4,6.2,h)*1.05+(fbm(x*.16,y*.16+9)-.56)*1.1-pit*.8);const v=.8+.5*fbm(x*.3,y*.3);{const q=w<.5?w*.5:.25+(w-.5)*1.5;F.r[k]=mix(.10*v,.50,q);F.g[k]=mix(.33*v,.25,q);F.b[k]=mix(.265*v,.135,q)};F.m[k]=mix(.2,.95,w);F.gl[k]=.35}
  bake('coin',W,H,F,{u,N:2,wear:.8,grain:.13})},
 // 帯の菱形の留め具（縦長画面のタイトル）
 ros(){const W=320,H=320,u=8,F=field(W,H),c=160;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,d=(Math.abs(i-c+.5)+Math.abs(j-c+.5))/Math.SQRT2,q=108-d;F.a[k]=ss(-.7,.7,q);if(!F.a[k])continue;put(F,k,M.gold);F.h[k]=dome(q,17)*17-ss(20,32,q)*10;if(q>30){put(F,k,M.dark);F.h[k]=7}if(q>42){put(F,k,M.red);F.h[k]=8+dome(q-42,34)*24}}bake('ros',W,H,F,{u,N:4,wear:.7,grain:.06})},
 // 入口の場面の大きな輪：太い金の輪の間に、打ち出しの粒
 oring(){const W=1600,H=1600,u=9,F=field(W,H),c=800;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i-c+.5,y=j-c+.5,r=Math.hypot(x,y),q=r-770;if(Math.abs(q)>26)continue;const tb=(d,w)=>Math.abs(d)<w?Math.sqrt(1-(d/w)**2)*w:0;F.a[k]=ss(25,23.5,Math.abs(q));put(F,k,M.dark);F.h[k]=4;let h=Math.max(tb(q-18,6),tb(q+18,6));{const n=180,a=Math.round(Math.atan2(y,x)/(Math.PI*2)*n)/n*Math.PI*2;h=Math.max(h,tb(Math.hypot(x-770*Math.cos(a),y-770*Math.sin(a)),7))}if(h>0){put(F,k,M.gold,ss(0,2.5,h));F.h[k]=4+h*1.2}}bake('oring',W,H,F,{u,N:2,wear:.8,grain:.06,gb:1.2})},
 // 勝ちの窓の額縁：外と内の細い縁の間に、玉を連ねた金の枠（9つに切って使う。辺の柄は玉5つで一巡り）
 finf(){const B=80,P=80,W=B*2+P*5,H=W,u=9,F=field(W,H),tb=(d,w)=>Math.abs(d)<w?Math.sqrt(1-(d/w)**2)*w:0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,q=Math.min(i,j,W-1-i,H-1-j);if(q>=B)continue;F.a[k]=1;put(F,k,M.dark);let h=3,g=0;const e=Math.max(tb(q-9,9),tb(q-71,9));if(e>0){h=4+e*1.3;g=1}
   const hz=Math.min(j,H-1-j)<Math.min(i,W-1-i),t=(hz?i:j)-B,inC=Math.min(i,W-1-i)<B&&Math.min(j,H-1-j)<B;let d=99,cr=19;if(inC){d=Math.hypot(Math.min(i,W-1-i)-40,Math.min(j,H-1-j)-40);cr=21}else{const m=((t%P)+P)%P;d=Math.hypot(m-P/2,q-40);const l=Math.hypot(Math.min(m,P-m),q-40);if(l<8){h=Math.max(h,4+Math.sqrt(64-l*l)*1.2);g=1}}
   if(d<cr){const z=Math.sqrt(1-(d/cr)**2)*cr;if(z*.9+5>h){h=5+z*.9;g=1}}if(g)put(F,k,M.gold);F.h[k]=h;if(inC&&d<13){put(F,k,M.red);F.h[k]=20+Math.sqrt(169-d*d)*.8}}
  bake('finf',W,H,F,{u,N:2,wear:0,grain:.05,gb:1.12})},
 // 輪だけの光輪（天秤の後ろ）
 halo(){const P=10,W=140*P,H=W,F=field(W,H),c=W/2;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,r=Math.hypot(i-c,j-c)/P;let h=0;for(const [a,w] of[[64,1.5],[57,.95],[42,.95]]){const t=(r-a)/w;if(Math.abs(t)<1)h=Math.max(h,Math.sqrt(1-t*t)*w*1.2)}if(h>0){F.a[k]=ss(0,.35,h);put(F,k,M.gold);F.h[k]=h*P}}bake('halo',W,H,F,{u:10,N:2,wear:.8})}};
// 手：色はもとの絵のまま、丸みと彫りの陰影だけを足す
for(const f of['sei','rou','byo','shi'])for(const s of['','-s'])D['hand-'+f+s]=()=>{const nm='hand-'+f+s,{W,H,S}=load(nm),n=W*H,z=()=>new Float32Array(n),A=z(),lum=z(),u=s?5:5;for(let k=0;k<n;k++){A[k]=S[k*4+3]/255;lum[k]=(.3*S[k*4]+.59*S[k*4+1]+.11*S[k*4+2])/255*A[k]}
  const d=edt(A,W,H),R=W*.045;let b=z();for(let k=0;k<n;k++)b[k]=dome(d[k],R)*R*.62;b=blur(b,W,H,W*.004,2);const l1=blur(lum,W,H,1,1),l2=blur(lum,W,H,W*.012,2),F=field(W,H);
  for(let k=0;k<n;k++){F.a[k]=A[k];if(!A[k])continue;F.r[k]=lin(S[k*4]/255)*1.02;F.g[k]=lin(S[k*4+1]/255)*1.02;F.b[k]=lin(S[k*4+2]/255)*1.02;F.gl[k]=.55;F.h[k]=b[k]+cl((l1[k]-l2[k])*1.3,-.4,.45)*u*.8*ss(1,8,d[k])}
  bake(nm,W,H,F,{u,N:2,grain:.02,amb:s?.52:.60,key:s?1.06:1.22,shadow:.35})};
for(const n of process.argv.slice(2)){D[n]();console.log(n)}
