// 浮き彫りを焼く共通の部品：高さの地図を、左上の灯り（悪神の眼 fx-lab/eye-relief と同じ向き）で照らす
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1)*.27+vn(x*4.3,y*4.3+3)*.15+vn(x*9,y*9)*.08;
function blur(a,W,H,r,n=2){r=Math.max(1,Math.round(r));let s=a;for(let k=0;k<n;k++){const t=new Float32Array(W*H),o=new Float32Array(W*H);
  for(let y=0;y<H;y++){let c=0;for(let x=-r;x<=r;x++)c+=s[y*W+cl(x,0,W-1)];for(let x=0;x<W;x++){t[y*W+x]=c/(2*r+1);c+=s[y*W+Math.min(W-1,x+r+1)]-s[y*W+Math.max(0,x-r)]}}
  for(let x=0;x<W;x++){let c=0;for(let y=-r;y<=r;y++)c+=t[cl(y,0,H-1)*W+x];for(let y=0;y<H;y++){o[y*W+x]=c/(2*r+1);c+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}s=o}return s}
// 覆い m（0〜1）の内側で、縁までの距離（px）。縁のなめらかさは m の中間値で補う
function edt(m,W,H,inv){const INF=1e12,f=new Float64Array(W*H);for(let i=0;i<W*H;i++)f[i]=((inv?1-m[i]:m[i])>.5)?INF:0;
  const n=Math.max(W,H),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);
  const one=(L)=>{let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<L;q++){let s;do{const p=v[k];s=((g[q]+q*q)-(g[p]+p*p))/(2*q-2*p)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<L;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+g[v[k]]}};
  for(let x=0;x<W;x++){for(let y=0;y<H;y++)g[y]=f[y*W+x];one(H);for(let y=0;y<H;y++)f[y*W+x]=d[y]}
  for(let y=0;y<H;y++){for(let x=0;x<W;x++)g[x]=f[y*W+x];one(W);for(let x=0;x<W;x++)f[y*W+x]=d[x]}
  const o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=Math.min(4000,Math.sqrt(f[i]));return o}
const dome=(d,R)=>{const t=cl(d/R);return Math.sqrt(t*(2-t))}; // 縁で立ち上がり、R で平らになる丸み
const nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},Ld=nrm([-.58,-.66,.62]),Hv=nrm([Ld[0],Ld[1],Ld[2]+1]),LH=Math.hypot(Ld[0],Ld[1]);
const M={gold:{c:[.60,.44,.215],m:1},copper:{c:[.46,.17,.09],m:1},dark:{c:[.10,.078,.060],m:.3},bronze:{c:[.26,.20,.145],m:.35},red:{c:[.50,.038,.024],m:0,g:1.5},hole:{c:[.012,.007,.006],m:0,g:.1}};
// F：h 高さ（px）、a 不透明度、r,g,b 地の色、m 金属らしさ（0〜1）、gl つや。u：1単位あたりのpx（細かい粒・影の広さの基準）。N：縮める倍率
function bake(file,W,H,F,o={}){const u=o.u||4,N=o.N||2,h=F.h,gr=o.grain??.1;const hh=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;hh[k]=h[k]+(F.a[k]>0?(fbm(i/u*1.6,j/u*1.6)-.5)*gr*u*(F.m[k]>.8?1:.6):0)}
  const s=blur(hh,W,H,Math.max(1,u/6),1),b1=blur(h,W,H,u*1.6),b2=blur(h,W,H,u*4.5),out=new Float32Array(W*H*4),amb=o.amb??.30,key=o.key??1.28,sS=o.shadow??.72;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(F.a[k]<=0)continue;const x1=s[j*W+Math.min(W-1,i+1)],x0=s[j*W+Math.max(0,i-1)],y1=s[Math.min(H-1,j+1)*W+i],y0=s[Math.max(0,j-1)*W+i];
    const n=nrm([-(x1-x0)*.5,-(y1-y0)*.5,1]);let sh=1;for(let t=u*.5;t<u*8;t+=u*.5){const a=Math.round(i+Ld[0]*t/LH),b=Math.round(j+Ld[1]*t/LH);if(a<0||b<0||a>=W||b>=H)break;const q=(s[b*W+a]-s[k]-t*Ld[2]/LH)/u;if(q>0)sh=Math.min(sh,1-cl(q*1.1)*sS)}
    const mt=F.m[k],gl=F.gl[k],cv=(s[k]-b1[k])/u,cw=(s[k]-b2[k])/u,ao=cl(1+cv*.20+cw*.05,.28,1.25),df=Math.max(0,n[0]*Ld[0]+n[1]*Ld[1]+n[2]*Ld[2]),nh=Math.max(0,n[0]*Hv[0]+n[1]*Hv[1]+n[2]*Hv[2]);
    const wear=fbm(i/u*.22+3,j/u*.22),dirt=mix(1,cl(.68+cv*.26+(wear-.5)*(o.wear??1.2),.28,1.15),mt>.8?1:0),sp=(mt>.8?Math.pow(nh,26)*.62*dirt:(gl>1.2?Math.pow(nh,60)*.75+Math.pow(nh,14)*.10:Math.pow(nh,16)*gl*.38))*sh,rm=Math.pow(1-n[2],2)*.10*Math.max(0,n[0]*.6+n[1]*.7);
    const li=(amb+key*df*sh)*ao*dirt*(o.gb&&mt>.8?o.gb:1),sc=mt>.8?[1,.86,.55]:gl>1.2?[1,.78,.66]:[.8,.68,.5],C=[F.r[k],F.g[k],F.b[k]];
    for(let c=0;c<3;c++){let v=C[c]*li+sp*sc[c]+rm*[1,.35,.2][c];v=v/(1+Math.max(0,v-.75)*.6);out[k*4+c]=Math.pow(cl(v),.86)}out[k*4+3]=cl(F.a[k])}
  const w=Math.floor(W/N),hh2=Math.floor(H/N),B=Buffer.alloc(w*hh2*4);
  for(let j=0;j<hh2;j++)for(let i=0;i<w;i++){let r=0,g=0,b=0,a=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=((j*N+y)*W+i*N+x)*4,q=out[k+3];r+=out[k]*q;g+=out[k+1]*q;b+=out[k+2]*q;a+=q}const k=(j*w+i)*4;if(a>0){B[k]=r/a*255;B[k+1]=g/a*255;B[k+2]=b/a*255}B[k+3]=a/(N*N)*255}
  require('fs').writeFileSync(__dirname+'/tmp/'+file+'.out',B);require('fs').writeFileSync(__dirname+'/tmp/'+file+'.odim',w+' '+hh2)}
const field=(W,H)=>{const n=W*H,z=()=>new Float32Array(n);return{h:z(),a:z(),r:z(),g:z(),b:z(),m:z(),gl:z()}};
const put=(F,k,mt,t=1)=>{F.r[k]=mix(F.r[k],mt.c[0],t);F.g[k]=mix(F.g[k],mt.c[1],t);F.b[k]=mix(F.b[k],mt.c[2],t);F.m[k]=mix(F.m[k],mt.m,t);F.gl[k]=mix(F.gl[k],mt.g??.5,t)};
module.exports={cl,ss,mix,vn,fbm,blur,edt,dome,M,bake,field,put,nrm};
